/**
 * Timeline service for managing timeline data.
 *
 * Provides CRUD operations for timelines, tracks, events, and keyframes.
 *
 * @module services/TimelineService
 */

import type {
  Timeline,
  Track,
  TrackType,
  TimelineEvent,
  Keyframe,
  TimelineMarker,
  KeyframeValue,
  EasingType,
} from '../types/timeline'
import {
  createDefaultTimeline,
  createDefaultTrack,
  createDefaultEvent,
  createDefaultKeyframe,
  createDefaultMarker,
} from '../types/timeline'

const STORAGE_KEY_PREFIX = 'bullet-editor-timelines'

/**
 * Gets storage key for a project's timelines.
 */
function getStorageKey(projectId: string): string {
  return `${STORAGE_KEY_PREFIX}-${projectId}`
}

/**
 * Gets all timelines from storage.
 */
function getTimelinesFromStorage(projectId: string): Timeline[] {
  try {
    const data = localStorage.getItem(getStorageKey(projectId))
    if (data) {
      return JSON.parse(data)
    }
  } catch {
    console.error('Failed to parse timelines from storage')
  }
  return []
}

/**
 * Saves timelines to storage.
 */
function saveTimelinesToStorage(projectId: string, timelines: Timeline[]): void {
  localStorage.setItem(getStorageKey(projectId), JSON.stringify(timelines))
}

/**
 * Timeline service for CRUD operations.
 */
export const TimelineService = {
  // ==================== Timeline CRUD ====================

  /**
   * Gets all timelines for a project.
   */
  getAll(projectId: string): Timeline[] {
    return getTimelinesFromStorage(projectId)
  },

  /**
   * Gets a timeline by ID.
   */
  getById(projectId: string, timelineId: string): Timeline | undefined {
    const timelines = getTimelinesFromStorage(projectId)
    return timelines.find((t) => t.id === timelineId)
  },

  /**
   * Creates a new timeline.
   */
  create(projectId: string, name: string = 'New Timeline'): Timeline {
    const timelines = getTimelinesFromStorage(projectId)
    const timeline = createDefaultTimeline(name)
    timelines.push(timeline)
    saveTimelinesToStorage(projectId, timelines)
    return timeline
  },

  /**
   * Updates a timeline.
   */
  update(projectId: string, timelineId: string, updates: Partial<Timeline>): Timeline | undefined {
    const timelines = getTimelinesFromStorage(projectId)
    const index = timelines.findIndex((t) => t.id === timelineId)
    if (index === -1) return undefined

    timelines[index] = {
      ...timelines[index],
      ...updates,
      updatedAt: new Date().toISOString(),
    }
    saveTimelinesToStorage(projectId, timelines)
    return timelines[index]
  },

  /**
   * Deletes a timeline.
   */
  delete(projectId: string, timelineId: string): boolean {
    const timelines = getTimelinesFromStorage(projectId)
    const index = timelines.findIndex((t) => t.id === timelineId)
    if (index === -1) return false

    timelines.splice(index, 1)
    saveTimelinesToStorage(projectId, timelines)
    return true
  },

  /**
   * Duplicates a timeline.
   */
  duplicate(projectId: string, timelineId: string): Timeline | undefined {
    const timeline = this.getById(projectId, timelineId)
    if (!timeline) return undefined

    const duplicate: Timeline = {
      ...JSON.parse(JSON.stringify(timeline)),
      id: crypto.randomUUID(),
      name: `${timeline.name} (Copy)`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }

    // Generate new IDs for all nested items
    duplicate.tracks = duplicate.tracks.map((track) => ({
      ...track,
      id: crypto.randomUUID(),
      events: track.events.map((e) => ({ ...e, id: crypto.randomUUID() })),
      keyframes: track.keyframes.map((k) => ({ ...k, id: crypto.randomUUID() })),
    }))
    duplicate.markers = duplicate.markers.map((m) => ({
      ...m,
      id: crypto.randomUUID(),
    }))

    const timelines = getTimelinesFromStorage(projectId)
    timelines.push(duplicate)
    saveTimelinesToStorage(projectId, timelines)
    return duplicate
  },

  // ==================== Track CRUD ====================

  /**
   * Adds a track to a timeline.
   */
  addTrack(
    projectId: string,
    timelineId: string,
    name: string,
    type: TrackType,
    color?: string
  ): Track | undefined {
    const timelines = getTimelinesFromStorage(projectId)
    const timeline = timelines.find((t) => t.id === timelineId)
    if (!timeline) return undefined

    const track = createDefaultTrack(name, type, color)
    timeline.tracks.push(track)
    timeline.updatedAt = new Date().toISOString()
    saveTimelinesToStorage(projectId, timelines)
    return track
  },

  /**
   * Updates a track.
   */
  updateTrack(
    projectId: string,
    timelineId: string,
    trackId: string,
    updates: Partial<Track>
  ): Track | undefined {
    const timelines = getTimelinesFromStorage(projectId)
    const timeline = timelines.find((t) => t.id === timelineId)
    if (!timeline) return undefined

    const trackIndex = timeline.tracks.findIndex((t) => t.id === trackId)
    if (trackIndex === -1) return undefined

    timeline.tracks[trackIndex] = {
      ...timeline.tracks[trackIndex],
      ...updates,
    }
    timeline.updatedAt = new Date().toISOString()
    saveTimelinesToStorage(projectId, timelines)
    return timeline.tracks[trackIndex]
  },

  /**
   * Deletes a track.
   */
  deleteTrack(projectId: string, timelineId: string, trackId: string): boolean {
    const timelines = getTimelinesFromStorage(projectId)
    const timeline = timelines.find((t) => t.id === timelineId)
    if (!timeline) return false

    const index = timeline.tracks.findIndex((t) => t.id === trackId)
    if (index === -1) return false

    timeline.tracks.splice(index, 1)
    timeline.updatedAt = new Date().toISOString()
    saveTimelinesToStorage(projectId, timelines)
    return true
  },

  /**
   * Reorders tracks.
   */
  reorderTracks(
    projectId: string,
    timelineId: string,
    fromIndex: number,
    toIndex: number
  ): boolean {
    const timelines = getTimelinesFromStorage(projectId)
    const timeline = timelines.find((t) => t.id === timelineId)
    if (!timeline) return false

    if (fromIndex < 0 || fromIndex >= timeline.tracks.length) return false
    if (toIndex < 0 || toIndex >= timeline.tracks.length) return false

    const [track] = timeline.tracks.splice(fromIndex, 1)
    timeline.tracks.splice(toIndex, 0, track)
    timeline.updatedAt = new Date().toISOString()
    saveTimelinesToStorage(projectId, timelines)
    return true
  },

  // ==================== Event CRUD ====================

  /**
   * Adds an event to a track.
   */
  addEvent(
    projectId: string,
    timelineId: string,
    trackId: string,
    type: string,
    time: number,
    data: Record<string, unknown> = {}
  ): TimelineEvent | undefined {
    const timelines = getTimelinesFromStorage(projectId)
    const timeline = timelines.find((t) => t.id === timelineId)
    if (!timeline) return undefined

    const track = timeline.tracks.find((t) => t.id === trackId)
    if (!track) return undefined

    const event = createDefaultEvent(type, time, data)
    track.events.push(event)
    track.events.sort((a, b) => a.time - b.time)
    timeline.updatedAt = new Date().toISOString()
    saveTimelinesToStorage(projectId, timelines)
    return event
  },

  /**
   * Updates an event.
   */
  updateEvent(
    projectId: string,
    timelineId: string,
    trackId: string,
    eventId: string,
    updates: Partial<TimelineEvent>
  ): TimelineEvent | undefined {
    const timelines = getTimelinesFromStorage(projectId)
    const timeline = timelines.find((t) => t.id === timelineId)
    if (!timeline) return undefined

    const track = timeline.tracks.find((t) => t.id === trackId)
    if (!track) return undefined

    const eventIndex = track.events.findIndex((e) => e.id === eventId)
    if (eventIndex === -1) return undefined

    track.events[eventIndex] = {
      ...track.events[eventIndex],
      ...updates,
    }

    // Re-sort if time changed
    if (updates.time !== undefined) {
      track.events.sort((a, b) => a.time - b.time)
    }

    timeline.updatedAt = new Date().toISOString()
    saveTimelinesToStorage(projectId, timelines)
    return track.events.find((e) => e.id === eventId)
  },

  /**
   * Deletes an event.
   */
  deleteEvent(
    projectId: string,
    timelineId: string,
    trackId: string,
    eventId: string
  ): boolean {
    const timelines = getTimelinesFromStorage(projectId)
    const timeline = timelines.find((t) => t.id === timelineId)
    if (!timeline) return false

    const track = timeline.tracks.find((t) => t.id === trackId)
    if (!track) return false

    const index = track.events.findIndex((e) => e.id === eventId)
    if (index === -1) return false

    track.events.splice(index, 1)
    timeline.updatedAt = new Date().toISOString()
    saveTimelinesToStorage(projectId, timelines)
    return true
  },

  // ==================== Keyframe CRUD ====================

  /**
   * Adds a keyframe to a track.
   */
  addKeyframe(
    projectId: string,
    timelineId: string,
    trackId: string,
    time: number,
    value: KeyframeValue,
    easing: EasingType = 'linear'
  ): Keyframe | undefined {
    const timelines = getTimelinesFromStorage(projectId)
    const timeline = timelines.find((t) => t.id === timelineId)
    if (!timeline) return undefined

    const track = timeline.tracks.find((t) => t.id === trackId)
    if (!track) return undefined

    const keyframe = { ...createDefaultKeyframe(time, value), easing }
    track.keyframes.push(keyframe)
    track.keyframes.sort((a, b) => a.time - b.time)
    timeline.updatedAt = new Date().toISOString()
    saveTimelinesToStorage(projectId, timelines)
    return keyframe
  },

  /**
   * Updates a keyframe.
   */
  updateKeyframe(
    projectId: string,
    timelineId: string,
    trackId: string,
    keyframeId: string,
    updates: Partial<Keyframe>
  ): Keyframe | undefined {
    const timelines = getTimelinesFromStorage(projectId)
    const timeline = timelines.find((t) => t.id === timelineId)
    if (!timeline) return undefined

    const track = timeline.tracks.find((t) => t.id === trackId)
    if (!track) return undefined

    const keyframeIndex = track.keyframes.findIndex((k) => k.id === keyframeId)
    if (keyframeIndex === -1) return undefined

    track.keyframes[keyframeIndex] = {
      ...track.keyframes[keyframeIndex],
      ...updates,
    }

    // Re-sort if time changed
    if (updates.time !== undefined) {
      track.keyframes.sort((a, b) => a.time - b.time)
    }

    timeline.updatedAt = new Date().toISOString()
    saveTimelinesToStorage(projectId, timelines)
    return track.keyframes.find((k) => k.id === keyframeId)
  },

  /**
   * Deletes a keyframe.
   */
  deleteKeyframe(
    projectId: string,
    timelineId: string,
    trackId: string,
    keyframeId: string
  ): boolean {
    const timelines = getTimelinesFromStorage(projectId)
    const timeline = timelines.find((t) => t.id === timelineId)
    if (!timeline) return false

    const track = timeline.tracks.find((t) => t.id === trackId)
    if (!track) return false

    const index = track.keyframes.findIndex((k) => k.id === keyframeId)
    if (index === -1) return false

    track.keyframes.splice(index, 1)
    timeline.updatedAt = new Date().toISOString()
    saveTimelinesToStorage(projectId, timelines)
    return true
  },

  // ==================== Marker CRUD ====================

  /**
   * Adds a marker to a timeline.
   */
  addMarker(
    projectId: string,
    timelineId: string,
    time: number,
    label: string,
    color?: string
  ): TimelineMarker | undefined {
    const timelines = getTimelinesFromStorage(projectId)
    const timeline = timelines.find((t) => t.id === timelineId)
    if (!timeline) return undefined

    const marker = createDefaultMarker(time, label)
    if (color) marker.color = color
    timeline.markers.push(marker)
    timeline.markers.sort((a, b) => a.time - b.time)
    timeline.updatedAt = new Date().toISOString()
    saveTimelinesToStorage(projectId, timelines)
    return marker
  },

  /**
   * Updates a marker.
   */
  updateMarker(
    projectId: string,
    timelineId: string,
    markerId: string,
    updates: Partial<TimelineMarker>
  ): TimelineMarker | undefined {
    const timelines = getTimelinesFromStorage(projectId)
    const timeline = timelines.find((t) => t.id === timelineId)
    if (!timeline) return undefined

    const markerIndex = timeline.markers.findIndex((m) => m.id === markerId)
    if (markerIndex === -1) return undefined

    timeline.markers[markerIndex] = {
      ...timeline.markers[markerIndex],
      ...updates,
    }

    // Re-sort if time changed
    if (updates.time !== undefined) {
      timeline.markers.sort((a, b) => a.time - b.time)
    }

    timeline.updatedAt = new Date().toISOString()
    saveTimelinesToStorage(projectId, timelines)
    return timeline.markers[markerIndex]
  },

  /**
   * Deletes a marker.
   */
  deleteMarker(projectId: string, timelineId: string, markerId: string): boolean {
    const timelines = getTimelinesFromStorage(projectId)
    const timeline = timelines.find((t) => t.id === timelineId)
    if (!timeline) return false

    const index = timeline.markers.findIndex((m) => m.id === markerId)
    if (index === -1) return false

    timeline.markers.splice(index, 1)
    timeline.updatedAt = new Date().toISOString()
    saveTimelinesToStorage(projectId, timelines)
    return true
  },

  // ==================== Utility Methods ====================

  /**
   * Gets events at a specific time.
   */
  getEventsAtTime(
    projectId: string,
    timelineId: string,
    time: number,
    tolerance: number = 0
  ): Array<{ track: Track; event: TimelineEvent }> {
    const timeline = this.getById(projectId, timelineId)
    if (!timeline) return []

    const results: Array<{ track: Track; event: TimelineEvent }> = []

    for (const track of timeline.tracks) {
      if (track.muted) continue

      for (const event of track.events) {
        if (!event.enabled) continue

        const eventEnd = event.time + event.duration
        if (time >= event.time - tolerance && time <= eventEnd + tolerance) {
          results.push({ track, event })
        }
      }
    }

    return results
  },

  /**
   * Interpolates keyframe value at a specific time.
   */
  interpolateValue(
    track: Track,
    time: number
  ): KeyframeValue | undefined {
    if (track.keyframes.length === 0) return undefined
    if (track.keyframes.length === 1) return track.keyframes[0].value

    // Find surrounding keyframes
    let prevKeyframe: Keyframe | undefined
    let nextKeyframe: Keyframe | undefined

    for (let i = 0; i < track.keyframes.length; i++) {
      const kf = track.keyframes[i]
      if (kf.time <= time) {
        prevKeyframe = kf
      }
      if (kf.time >= time && !nextKeyframe) {
        nextKeyframe = kf
        break
      }
    }

    // Return edge values if outside range
    if (!prevKeyframe) return track.keyframes[0].value
    if (!nextKeyframe) return track.keyframes[track.keyframes.length - 1].value
    if (prevKeyframe === nextKeyframe) return prevKeyframe.value

    // Calculate interpolation factor
    const duration = nextKeyframe.time - prevKeyframe.time
    const elapsed = time - prevKeyframe.time
    const t = this.applyEasing(elapsed / duration, prevKeyframe.easing)

    // Interpolate based on value type
    return this.lerpValue(prevKeyframe.value, nextKeyframe.value, t)
  },

  /**
   * Applies easing function to interpolation factor.
   */
  applyEasing(t: number, easing: EasingType): number {
    switch (easing) {
      case 'linear':
        return t
      case 'easeIn':
      case 'easeInQuad':
        return t * t
      case 'easeOut':
      case 'easeOutQuad':
        return t * (2 - t)
      case 'easeInOut':
      case 'easeInOutQuad':
        return t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t
      case 'easeInCubic':
        return t * t * t
      case 'easeOutCubic':
        return (--t) * t * t + 1
      case 'easeInOutCubic':
        return t < 0.5 ? 4 * t * t * t : (t - 1) * (2 * t - 2) * (2 * t - 2) + 1
      case 'easeInElastic':
        return t === 0 ? 0 : t === 1 ? 1 :
          -Math.pow(2, 10 * t - 10) * Math.sin((t * 10 - 10.75) * ((2 * Math.PI) / 3))
      case 'easeOutElastic':
        return t === 0 ? 0 : t === 1 ? 1 :
          Math.pow(2, -10 * t) * Math.sin((t * 10 - 0.75) * ((2 * Math.PI) / 3)) + 1
      case 'easeInOutElastic':
        if (t === 0) return 0
        if (t === 1) return 1
        if (t < 0.5) {
          return -(Math.pow(2, 20 * t - 10) * Math.sin((20 * t - 11.125) * ((2 * Math.PI) / 4.5))) / 2
        }
        return (Math.pow(2, -20 * t + 10) * Math.sin((20 * t - 11.125) * ((2 * Math.PI) / 4.5))) / 2 + 1
      case 'easeInBounce':
        return 1 - this.applyEasing(1 - t, 'easeOutBounce')
      case 'easeOutBounce':
        if (t < 1 / 2.75) {
          return 7.5625 * t * t
        } else if (t < 2 / 2.75) {
          return 7.5625 * (t -= 1.5 / 2.75) * t + 0.75
        } else if (t < 2.5 / 2.75) {
          return 7.5625 * (t -= 2.25 / 2.75) * t + 0.9375
        } else {
          return 7.5625 * (t -= 2.625 / 2.75) * t + 0.984375
        }
      default:
        return t
    }
  },

  /**
   * Linearly interpolates between two values.
   */
  lerpValue(a: KeyframeValue, b: KeyframeValue, t: number): KeyframeValue {
    if (typeof a === 'number' && typeof b === 'number') {
      return a + (b - a) * t
    }

    if (typeof a === 'object' && typeof b === 'object' && 'x' in a && 'x' in b) {
      return {
        x: a.x + (b.x - a.x) * t,
        y: a.y + (b.y - a.y) * t,
      }
    }

    // For non-interpolatable values, return b after midpoint
    return t < 0.5 ? a : b
  },

  /**
   * Clears all timelines for a project.
   */
  clearAll(projectId: string): void {
    saveTimelinesToStorage(projectId, [])
  },
}

export default TimelineService
