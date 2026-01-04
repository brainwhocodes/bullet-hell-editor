/**
 * Timeline executor for running timeline events in preview.
 *
 * Processes timeline tracks and events, dispatching game events
 * through the event bus.
 *
 * @module services/TimelineExecutor
 */

import type {
  Timeline,
  Track,
  TimelineEvent,
  Keyframe,
  EasingType,
  KeyframeValue,
} from '../types/timeline'
import {
  EventBus,
  type TimelineEventData,
  type SpawnEventData,
  type PatternEventData,
  type AudioEventData,
  type VfxEventData,
  type CameraEventData,
  type ScriptEventData,
} from './EventBus'

/**
 * State for timeline execution.
 */
export interface TimelineExecutionState {
  /** Timeline ID */
  timelineId: string
  /** Current playback time in ms */
  currentTime: number
  /** Whether timeline is playing */
  isPlaying: boolean
  /** Whether timeline is paused */
  isPaused: boolean
  /** Playback speed multiplier */
  speed: number
  /** Loop enabled */
  looping: boolean
  /** Last processed event index per track */
  trackEventIndices: Map<string, number>
  /** Interpolated keyframe values per track */
  keyframeValues: Map<string, KeyframeValue>
}

/**
 * Timeline executor class.
 */
export class TimelineExecutor {
  private timeline: Timeline | null = null
  private state: TimelineExecutionState | null = null
  private eventBus?: EventBus

  constructor(eventBus?: EventBus) {
    this.eventBus = eventBus
  }

  /**
   * Sets the event bus for dispatching events.
   */
  setEventBus(eventBus: EventBus): void {
    this.eventBus = eventBus
  }

  /**
   * Loads a timeline for execution.
   */
  loadTimeline(timeline: Timeline): void {
    this.timeline = timeline
    this.state = {
      timelineId: timeline.id,
      currentTime: 0,
      isPlaying: false,
      isPaused: false,
      speed: 1,
      looping: timeline.loop,
      trackEventIndices: new Map(),
      keyframeValues: new Map(),
    }

    // Initialize track event indices
    for (const track of timeline.tracks) {
      this.state.trackEventIndices.set(track.id, 0)
    }
  }

  /**
   * Unloads the current timeline.
   */
  unloadTimeline(): void {
    if (this.state?.isPlaying) {
      this.stop()
    }
    this.timeline = null
    this.state = null
  }

  /**
   * Starts timeline playback.
   */
  play(): void {
    if (!this.timeline || !this.state) return

    this.state.isPlaying = true
    this.state.isPaused = false

    this.eventBus?.emit('timeline:start', {
      timestamp: Date.now(),
      timelineId: this.timeline.id,
      time: this.state.currentTime,
      source: 'TimelineExecutor',
    } as TimelineEventData)
  }

  /**
   * Pauses timeline playback.
   */
  pause(): void {
    if (!this.state) return

    this.state.isPaused = true
    this.state.isPlaying = false

    this.eventBus?.emit('timeline:pause', {
      timestamp: Date.now(),
      timelineId: this.timeline?.id ?? '',
      time: this.state.currentTime,
      source: 'TimelineExecutor',
    } as TimelineEventData)
  }

  /**
   * Resumes paused playback.
   */
  resume(): void {
    if (!this.state) return

    this.state.isPaused = false
    this.state.isPlaying = true

    this.eventBus?.emit('timeline:resume', {
      timestamp: Date.now(),
      timelineId: this.timeline?.id ?? '',
      time: this.state.currentTime,
      source: 'TimelineExecutor',
    } as TimelineEventData)
  }

  /**
   * Stops timeline and resets to beginning.
   */
  stop(): void {
    if (!this.state) return

    this.state.isPlaying = false
    this.state.isPaused = false
    this.state.currentTime = 0

    // Reset track indices
    for (const [trackId] of this.state.trackEventIndices) {
      this.state.trackEventIndices.set(trackId, 0)
    }

    this.eventBus?.emit('timeline:stop', {
      timestamp: Date.now(),
      timelineId: this.timeline?.id ?? '',
      time: 0,
      source: 'TimelineExecutor',
    } as TimelineEventData)
  }

  /**
   * Seeks to a specific time.
   */
  seek(time: number): void {
    if (!this.timeline || !this.state) return

    const clampedTime = Math.max(0, Math.min(time, this.timeline.duration))
    const previousTime = this.state.currentTime
    this.state.currentTime = clampedTime

    // Update track indices based on new time
    for (const track of this.timeline.tracks) {
      const events = track.events.filter((e) => e.enabled)
      let newIndex = 0
      for (let i = 0; i < events.length; i++) {
        if (events[i].time <= clampedTime) {
          newIndex = i + 1
        } else {
          break
        }
      }
      this.state.trackEventIndices.set(track.id, newIndex)
    }

    this.eventBus?.emit('timeline:seek', {
      timestamp: Date.now(),
      timelineId: this.timeline.id,
      time: clampedTime,
      source: 'TimelineExecutor',
    } as TimelineEventData)
  }

  /**
   * Sets playback speed.
   */
  setSpeed(speed: number): void {
    if (this.state) {
      this.state.speed = Math.max(0.1, Math.min(10, speed))
    }
  }

  /**
   * Sets looping mode.
   */
  setLooping(looping: boolean): void {
    if (this.state) {
      this.state.looping = looping
    }
  }

  /**
   * Updates the timeline executor.
   * Returns events that were triggered.
   */
  update(deltaTime: number): TimelineEvent[] {
    if (!this.timeline || !this.state || !this.state.isPlaying) {
      return []
    }

    const previousTime = this.state.currentTime
    this.state.currentTime += deltaTime * this.state.speed

    // Check for loop or end
    if (this.state.currentTime >= this.timeline.duration) {
      if (this.state.looping) {
        // Handle loop region
        const loopStart = this.timeline.loopStart
        const loopEnd = this.timeline.loopEnd || this.timeline.duration

        if (this.state.currentTime >= loopEnd) {
          const overflow = this.state.currentTime - loopEnd
          this.state.currentTime = loopStart + overflow

          // Reset track indices for looped region
          for (const track of this.timeline.tracks) {
            const events = track.events.filter((e) => e.enabled)
            let newIndex = 0
            for (let i = 0; i < events.length; i++) {
              if (events[i].time < loopStart) {
                newIndex = i + 1
              } else {
                break
              }
            }
            this.state.trackEventIndices.set(track.id, newIndex)
          }
        }
      } else {
        // Stop at end
        this.state.currentTime = this.timeline.duration
        this.state.isPlaying = false

        this.eventBus?.emit('timeline:stop', {
          timestamp: Date.now(),
          timelineId: this.timeline.id,
          time: this.state.currentTime,
          source: 'TimelineExecutor',
        } as TimelineEventData)
      }
    }

    // Process tracks
    const triggeredEvents: TimelineEvent[] = []

    for (const track of this.timeline.tracks) {
      if (track.muted) continue

      // Process events
      const trackEvents = this.processTrackEvents(track, previousTime, this.state.currentTime)
      triggeredEvents.push(...trackEvents)

      // Update keyframe values
      if (track.keyframes.length > 0) {
        const value = this.interpolateKeyframes(
          track.keyframes,
          this.state.currentTime
        )
        if (value !== undefined) {
          this.state.keyframeValues.set(track.id, value)
        }
      }
    }

    // Check for markers
    for (const marker of this.timeline.markers) {
      if (previousTime < marker.time && this.state.currentTime >= marker.time) {
        this.eventBus?.emit('timeline:marker', {
          timestamp: Date.now(),
          timelineId: this.timeline.id,
          time: marker.time,
          markerId: marker.id,
          markerLabel: marker.label,
          source: 'TimelineExecutor',
        } as TimelineEventData)
      }
    }

    return triggeredEvents
  }

  /**
   * Processes events in a track.
   */
  private processTrackEvents(
    track: Track,
    previousTime: number,
    currentTime: number
  ): TimelineEvent[] {
    const triggeredEvents: TimelineEvent[] = []
    const events = track.events.filter((e) => e.enabled).sort((a, b) => a.time - b.time)
    const eventIndex = this.state!.trackEventIndices.get(track.id) ?? 0

    // Find events that should trigger
    for (let i = eventIndex; i < events.length; i++) {
      const event = events[i]

      if (event.time > currentTime) {
        break
      }

      if (event.time > previousTime && event.time <= currentTime) {
        triggeredEvents.push(event)
        this.dispatchTrackEvent(track, event)
        this.state!.trackEventIndices.set(track.id, i + 1)
      }
    }

    return triggeredEvents
  }

  /**
   * Dispatches an event through the event bus based on track type.
   */
  private dispatchTrackEvent(track: Track, event: TimelineEvent): void {
    if (!this.eventBus) return

    const timestamp = Date.now()

    switch (track.type) {
      case 'spawn': {
        const data = event.data as {
          entityType?: string
          entityId?: string
          position?: { x: number; y: number }
          count?: number
          formation?: string
        }
        this.eventBus.emit('spawn:enemy', {
          timestamp,
          entityType: (data.entityType as SpawnEventData['entityType']) ?? 'enemy',
          entityId: data.entityId ?? '',
          position: data.position ?? { x: 240, y: 100 },
          count: data.count,
          formation: data.formation as SpawnEventData['formation'],
          source: 'TimelineExecutor',
        } as SpawnEventData)
        break
      }

      case 'pattern': {
        const data = event.data as {
          patternId?: string
          position?: { x: number; y: number }
          rotation?: number
          loop?: boolean
        }
        this.eventBus.emit('spawn:pattern', {
          timestamp,
          patternId: data.patternId ?? '',
          position: data.position ?? { x: 240, y: 100 },
          rotation: data.rotation,
          loop: data.loop,
          source: 'TimelineExecutor',
        } as PatternEventData)
        break
      }

      case 'audio': {
        const data = event.data as {
          audioId?: string
          action?: string
          volume?: number
          loop?: boolean
          fadeDuration?: number
        }
        this.eventBus.emit('audio:play', {
          timestamp,
          audioId: data.audioId ?? '',
          action: (data.action as AudioEventData['action']) ?? 'play',
          volume: data.volume,
          loop: data.loop,
          fadeDuration: data.fadeDuration,
          source: 'TimelineExecutor',
        } as AudioEventData)
        break
      }

      case 'vfx': {
        const data = event.data as {
          vfxId?: string
          position?: { x: number; y: number }
          scale?: number
          attachToEntity?: string
        }
        this.eventBus.emit('vfx:play', {
          timestamp,
          vfxId: data.vfxId ?? '',
          position: data.position ?? { x: 240, y: 320 },
          scale: data.scale,
          attachTo: data.attachToEntity,
          source: 'TimelineExecutor',
        } as VfxEventData)
        break
      }

      case 'camera': {
        const data = event.data as {
          action?: string
          position?: { x: number; y: number }
          zoom?: number
          intensity?: number
          shakeDuration?: number
        }
        this.eventBus.emit(`camera:${data.action ?? 'shake'}`, {
          timestamp,
          action: (data.action as CameraEventData['action']) ?? 'shake',
          position: data.position,
          zoom: data.zoom,
          intensity: data.intensity,
          duration: data.shakeDuration,
          source: 'TimelineExecutor',
        } as CameraEventData)
        break
      }

      case 'script': {
        const data = event.data as {
          scriptId?: string
          parameters?: Record<string, unknown>
        }
        this.eventBus.emit('script:execute', {
          timestamp,
          scriptId: data.scriptId ?? '',
          parameters: data.parameters,
          source: 'TimelineExecutor',
        } as ScriptEventData)
        break
      }

      case 'property': {
        // Property animation is handled via keyframes, not events
        break
      }

      case 'marker': {
        // Markers are handled separately
        break
      }
    }
  }

  /**
   * Interpolates keyframe values at a given time.
   */
  private interpolateKeyframes(
    keyframes: Keyframe[],
    time: number
  ): KeyframeValue | undefined {
    if (keyframes.length === 0) return undefined

    const sorted = [...keyframes].sort((a, b) => a.time - b.time)

    // Before first keyframe
    if (time <= sorted[0].time) {
      return sorted[0].value
    }

    // After last keyframe
    if (time >= sorted[sorted.length - 1].time) {
      return sorted[sorted.length - 1].value
    }

    // Find surrounding keyframes
    for (let i = 0; i < sorted.length - 1; i++) {
      const kf1 = sorted[i]
      const kf2 = sorted[i + 1]

      if (time >= kf1.time && time <= kf2.time) {
        const t = (time - kf1.time) / (kf2.time - kf1.time)
        const easedT = this.applyEasing(t, kf1.easing)
        return this.interpolateValues(kf1.value, kf2.value, easedT)
      }
    }

    return sorted[sorted.length - 1].value
  }

  /**
   * Applies easing function to a normalized time value.
   */
  private applyEasing(t: number, easing: EasingType): number {
    switch (easing) {
      case 'linear':
        return t
      case 'easeIn':
        return t * t
      case 'easeOut':
        return 1 - (1 - t) * (1 - t)
      case 'easeInOut':
        return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2
      case 'easeInQuad':
        return t * t
      case 'easeOutQuad':
        return 1 - (1 - t) * (1 - t)
      case 'easeInOutQuad':
        return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2
      case 'easeInCubic':
        return t * t * t
      case 'easeOutCubic':
        return 1 - Math.pow(1 - t, 3)
      case 'easeInOutCubic':
        return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2
      case 'easeInElastic': {
        const c4 = (2 * Math.PI) / 3
        return t === 0 ? 0 : t === 1 ? 1 : -Math.pow(2, 10 * t - 10) * Math.sin((t * 10 - 10.75) * c4)
      }
      case 'easeOutElastic': {
        const c4 = (2 * Math.PI) / 3
        return t === 0 ? 0 : t === 1 ? 1 : Math.pow(2, -10 * t) * Math.sin((t * 10 - 0.75) * c4) + 1
      }
      case 'easeInOutElastic': {
        const c5 = (2 * Math.PI) / 4.5
        return t === 0
          ? 0
          : t === 1
            ? 1
            : t < 0.5
              ? -(Math.pow(2, 20 * t - 10) * Math.sin((20 * t - 11.125) * c5)) / 2
              : (Math.pow(2, -20 * t + 10) * Math.sin((20 * t - 11.125) * c5)) / 2 + 1
      }
      case 'easeInBounce':
        return 1 - this.easeOutBounce(1 - t)
      case 'easeOutBounce':
        return this.easeOutBounce(t)
      default:
        return t
    }
  }

  private easeOutBounce(t: number): number {
    const n1 = 7.5625
    const d1 = 2.75

    if (t < 1 / d1) {
      return n1 * t * t
    } else if (t < 2 / d1) {
      return n1 * (t -= 1.5 / d1) * t + 0.75
    } else if (t < 2.5 / d1) {
      return n1 * (t -= 2.25 / d1) * t + 0.9375
    } else {
      return n1 * (t -= 2.625 / d1) * t + 0.984375
    }
  }

  /**
   * Interpolates between two keyframe values.
   */
  private interpolateValues(
    v1: KeyframeValue,
    v2: KeyframeValue,
    t: number
  ): KeyframeValue {
    // Number interpolation
    if (typeof v1 === 'number' && typeof v2 === 'number') {
      return v1 + (v2 - v1) * t
    }

    // Vector2 interpolation
    if (
      typeof v1 === 'object' &&
      v1 !== null &&
      'x' in v1 &&
      'y' in v1 &&
      typeof v2 === 'object' &&
      v2 !== null &&
      'x' in v2 &&
      'y' in v2
    ) {
      return {
        x: v1.x + (v2.x - v1.x) * t,
        y: v1.y + (v2.y - v1.y) * t,
      }
    }

    // Boolean - snap at midpoint
    if (typeof v1 === 'boolean' && typeof v2 === 'boolean') {
      return t < 0.5 ? v1 : v2
    }

    // String - snap at midpoint
    if (typeof v1 === 'string' && typeof v2 === 'string') {
      return t < 0.5 ? v1 : v2
    }

    // Default - return first value
    return v1
  }

  /**
   * Gets the current execution state.
   */
  getState(): TimelineExecutionState | null {
    return this.state
  }

  /**
   * Gets interpolated keyframe value for a track.
   */
  getKeyframeValue(trackId: string): KeyframeValue | undefined {
    return this.state?.keyframeValues.get(trackId)
  }

  /**
   * Gets the loaded timeline.
   */
  getTimeline(): Timeline | null {
    return this.timeline
  }

  /**
   * Checks if timeline is playing.
   */
  isPlaying(): boolean {
    return this.state?.isPlaying ?? false
  }

  /**
   * Gets current playback time.
   */
  getCurrentTime(): number {
    return this.state?.currentTime ?? 0
  }

  /**
   * Resets the executor to initial state.
   */
  reset(): void {
    this.stop()
    this.timeline = null
    this.state = null
  }
}

/**
 * Global timeline executor instance.
 */
export const globalTimelineExecutor = new TimelineExecutor()

export default TimelineExecutor
