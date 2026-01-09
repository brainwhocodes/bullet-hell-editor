/**
 * Timeline executor unit tests.
 *
 * @module tests/unit/services/TimelineExecutor
 */

import { describe, it, expect, beforeEach, vi } from 'vitest'
import { TimelineExecutor } from '../../../src/renderer/src/services/TimelineExecutor'
import { EventBus } from '../../../src/renderer/src/services/EventBus'
import { createDefaultTimeline, createDefaultTrack, createDefaultEvent } from '../../../src/renderer/src/types/timeline'
import type { Timeline, Track, TimelineEvent } from '../../../src/renderer/src/types/timeline'

describe('TimelineExecutor', () => {
  let executor: TimelineExecutor
  let eventBus: EventBus

  beforeEach(() => {
    eventBus = new EventBus()
    executor = new TimelineExecutor(eventBus)
  })

  describe('loadTimeline', () => {
    it('should load a timeline', () => {
      const timeline = createDefaultTimeline('Test Timeline')

      executor.loadTimeline(timeline)

      expect(executor.getTimeline()).toBe(timeline)
      expect(executor.getState()).not.toBeNull()
      expect(executor.getState()?.timelineId).toBe(timeline.id)
    })

    it('should initialize execution state', () => {
      const timeline = createDefaultTimeline('Test Timeline')

      executor.loadTimeline(timeline)

      const state = executor.getState()
      expect(state?.currentTime).toBe(0)
      expect(state?.isPlaying).toBe(false)
      expect(state?.isPaused).toBe(false)
      expect(state?.speed).toBe(1)
    })
  })

  describe('play/pause/stop', () => {
    it('should start playback', () => {
      const timeline = createDefaultTimeline('Test Timeline')
      executor.loadTimeline(timeline)

      executor.play()

      expect(executor.isPlaying()).toBe(true)
    })

    it('should emit timeline:start event', () => {
      const timeline = createDefaultTimeline('Test Timeline')
      executor.loadTimeline(timeline)
      const listener = vi.fn()
      eventBus.on('timeline:start', listener)

      executor.play()

      expect(listener).toHaveBeenCalled()
    })

    it('should pause playback', () => {
      const timeline = createDefaultTimeline('Test Timeline')
      executor.loadTimeline(timeline)
      executor.play()

      executor.pause()

      expect(executor.isPlaying()).toBe(false)
    })

    it('should stop and reset to beginning', () => {
      const timeline = createDefaultTimeline('Test Timeline')
      executor.loadTimeline(timeline)
      executor.play()
      executor.update(1000) // Advance 1 second

      executor.stop()

      expect(executor.isPlaying()).toBe(false)
      expect(executor.getCurrentTime()).toBe(0)
    })
  })

  describe('update', () => {
    it('should advance time when playing', () => {
      const timeline = createDefaultTimeline('Test Timeline')
      executor.loadTimeline(timeline)
      executor.play()

      executor.update(500) // 500ms delta

      expect(executor.getCurrentTime()).toBe(500)
    })

    it('should not advance time when paused', () => {
      const timeline = createDefaultTimeline('Test Timeline')
      executor.loadTimeline(timeline)
      executor.play()
      executor.pause()

      executor.update(500)

      expect(executor.getCurrentTime()).toBe(0)
    })

    it('should stop at end when not looping', () => {
      const timeline: Timeline = {
        ...createDefaultTimeline('Test Timeline'),
        duration: 1000,
        loop: false,
      }
      executor.loadTimeline(timeline)
      executor.play()

      executor.update(1500) // Advance past duration

      expect(executor.isPlaying()).toBe(false)
      expect(executor.getCurrentTime()).toBe(1000)
    })
  })

  describe('spawn event dispatch', () => {
    it('should dispatch spawn:enemy event for spawn track events', () => {
      const spawnTrack = createDefaultTrack('Spawns', 'spawn')
      const spawnEvent: TimelineEvent = {
        ...createDefaultEvent('spawn', 500),
        data: {
          entityType: 'enemy',
          entityId: 'enemy-1',
          position: { x: 200, y: 100 },
          count: 3,
          formation: 'v-shape',
        },
      }
      spawnTrack.events = [spawnEvent]

      const timeline: Timeline = {
        ...createDefaultTimeline('Test Timeline'),
        tracks: [spawnTrack],
      }

      executor.loadTimeline(timeline)
      const listener = vi.fn()
      eventBus.on('spawn:enemy', listener)

      executor.play()
      executor.update(600) // Advance past event time

      expect(listener).toHaveBeenCalledWith(
        expect.objectContaining({
          entityType: 'enemy',
          entityId: 'enemy-1',
          position: { x: 200, y: 100 },
          count: 3,
          formation: 'v-shape',
          source: 'TimelineExecutor',
        })
      )
    })

    it('should trigger events in order', () => {
      const spawnTrack = createDefaultTrack('Spawns', 'spawn')
      spawnTrack.events = [
        { ...createDefaultEvent('spawn', 500), data: { entityId: 'first' } },
        { ...createDefaultEvent('spawn', 1000), data: { entityId: 'second' } },
        { ...createDefaultEvent('spawn', 1500), data: { entityId: 'third' } },
      ]

      const timeline: Timeline = {
        ...createDefaultTimeline('Test Timeline'),
        tracks: [spawnTrack],
        duration: 5000,
      }

      executor.loadTimeline(timeline)
      const triggered: string[] = []
      eventBus.on('spawn:enemy', (data) => {
        triggered.push(data.entityId || '')
      })

      executor.play()
      executor.update(600) // Trigger first
      executor.update(600) // Trigger second
      executor.update(600) // Trigger third

      expect(triggered).toEqual(['first', 'second', 'third'])
    })

    it('should not trigger disabled events', () => {
      const spawnTrack = createDefaultTrack('Spawns', 'spawn')
      spawnTrack.events = [
        { ...createDefaultEvent('spawn', 500), data: { entityId: 'enabled' } },
        { ...createDefaultEvent('spawn', 600), enabled: false, data: { entityId: 'disabled' } },
      ]

      const timeline: Timeline = {
        ...createDefaultTimeline('Test Timeline'),
        tracks: [spawnTrack],
        duration: 5000,
      }

      executor.loadTimeline(timeline)
      const triggered: string[] = []
      eventBus.on('spawn:enemy', (data) => {
        triggered.push(data.entityId || '')
      })

      executor.play()
      executor.update(1000) // Trigger both event times

      expect(triggered).toEqual(['enabled'])
    })

    it('should not trigger events on muted tracks', () => {
      const spawnTrack: Track = {
        ...createDefaultTrack('Spawns', 'spawn'),
        muted: true,
        events: [
          { ...createDefaultEvent('spawn', 500), data: { entityId: 'muted' } },
        ],
      }

      const timeline: Timeline = {
        ...createDefaultTimeline('Test Timeline'),
        tracks: [spawnTrack],
      }

      executor.loadTimeline(timeline)
      const listener = vi.fn()
      eventBus.on('spawn:enemy', listener)

      executor.play()
      executor.update(1000)

      expect(listener).not.toHaveBeenCalled()
    })

    it('should use default values for missing spawn data', () => {
      const spawnTrack = createDefaultTrack('Spawns', 'spawn')
      spawnTrack.events = [
        { ...createDefaultEvent('spawn', 500), data: {} },
      ]

      const timeline: Timeline = {
        ...createDefaultTimeline('Test Timeline'),
        tracks: [spawnTrack],
      }

      executor.loadTimeline(timeline)
      const listener = vi.fn()
      eventBus.on('spawn:enemy', listener)

      executor.play()
      executor.update(600)

      expect(listener).toHaveBeenCalledWith(
        expect.objectContaining({
          entityType: 'enemy',
          entityId: '',
          position: { x: 240, y: 100 },
        })
      )
    })
  })

  describe('seek', () => {
    it('should jump to specified time', () => {
      const timeline = createDefaultTimeline('Test Timeline')
      executor.loadTimeline(timeline)

      executor.seek(5000)

      expect(executor.getCurrentTime()).toBe(5000)
    })

    it('should clamp to timeline duration', () => {
      const timeline: Timeline = {
        ...createDefaultTimeline('Test Timeline'),
        duration: 10000,
      }
      executor.loadTimeline(timeline)

      executor.seek(15000)

      expect(executor.getCurrentTime()).toBe(10000)
    })

    it('should update track event indices', () => {
      const spawnTrack = createDefaultTrack('Spawns', 'spawn')
      spawnTrack.events = [
        { ...createDefaultEvent('spawn', 500), data: { entityId: 'first' } },
        { ...createDefaultEvent('spawn', 1000), data: { entityId: 'second' } },
        { ...createDefaultEvent('spawn', 5000), data: { entityId: 'third' } },
      ]

      const timeline: Timeline = {
        ...createDefaultTimeline('Test Timeline'),
        tracks: [spawnTrack],
        duration: 10000,
      }

      executor.loadTimeline(timeline)
      const listener = vi.fn()
      eventBus.on('spawn:enemy', listener)

      // Seek to 3000ms (past first two events)
      executor.seek(3000)
      executor.play()
      executor.update(3000) // Advance to 6000ms, should only trigger third event

      expect(listener).toHaveBeenCalledTimes(1)
      expect(listener).toHaveBeenCalledWith(
        expect.objectContaining({ entityId: 'third' })
      )
    })
  })

  describe('speed control', () => {
    it('should apply speed multiplier to time advancement', () => {
      const timeline = createDefaultTimeline('Test Timeline')
      executor.loadTimeline(timeline)
      executor.setSpeed(2)
      executor.play()

      executor.update(500)

      expect(executor.getCurrentTime()).toBe(1000) // 500 * 2
    })

    it('should clamp speed to valid range', () => {
      const timeline = createDefaultTimeline('Test Timeline')
      executor.loadTimeline(timeline)

      executor.setSpeed(0.01) // Below minimum
      expect(executor.getState()?.speed).toBe(0.1)

      executor.setSpeed(20) // Above maximum
      expect(executor.getState()?.speed).toBe(10)
    })
  })

  describe('looping', () => {
    it('should loop back to start when looping is enabled', () => {
      const timeline: Timeline = {
        ...createDefaultTimeline('Test Timeline'),
        duration: 1000,
        loop: true,
        loopStart: 0,
        loopEnd: 1000,
      }
      executor.loadTimeline(timeline)
      executor.setLooping(true)
      executor.play()

      executor.update(1200) // Advance past duration

      // Should loop back
      expect(executor.isPlaying()).toBe(true)
      expect(executor.getCurrentTime()).toBe(200) // 1200 - 1000
    })
  })

  describe('markers', () => {
    it('should emit timeline:marker event when passing a marker', () => {
      const timeline: Timeline = {
        ...createDefaultTimeline('Test Timeline'),
        markers: [
          { id: 'marker-1', time: 500, label: 'Section A', color: '#ff0000' },
        ],
      }

      executor.loadTimeline(timeline)
      const listener = vi.fn()
      eventBus.on('timeline:marker', listener)

      executor.play()
      executor.update(600)

      expect(listener).toHaveBeenCalledWith(
        expect.objectContaining({
          markerId: 'marker-1',
          markerLabel: 'Section A',
          time: 500,
        })
      )
    })
  })
})
