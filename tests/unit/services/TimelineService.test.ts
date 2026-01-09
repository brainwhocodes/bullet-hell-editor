/**
 * Timeline service unit tests.
 *
 * @module tests/unit/services/TimelineService
 */

import { describe, it, expect, beforeEach, afterEach } from 'vitest'
import { TimelineService } from '../../../src/renderer/src/services/TimelineService'
import {
  createDefaultTimeline,
  createDefaultTrack,
  createDefaultEvent,
  createDefaultKeyframe,
  createDefaultMarker,
} from '../../../src/renderer/src/types/timeline'

describe('TimelineService', () => {
  const projectId = 'test-project'

  beforeEach(() => {
    localStorage.clear()
  })

  afterEach(() => {
    localStorage.clear()
  })

  describe('getAll', () => {
    it('should return empty array when no timelines exist', () => {
      const timelines = TimelineService.getAll(projectId)
      expect(timelines).toEqual([])
    })

    it('should return all timelines for a project', () => {
      TimelineService.create(projectId, 'Timeline 1')
      TimelineService.create(projectId, 'Timeline 2')

      const timelines = TimelineService.getAll(projectId)

      expect(timelines).toHaveLength(2)
      expect(timelines.map((t) => t.name)).toContain('Timeline 1')
      expect(timelines.map((t) => t.name)).toContain('Timeline 2')
    })
  })

  describe('getById', () => {
    it('should return undefined for non-existent timeline', () => {
      const timeline = TimelineService.getById(projectId, 'non-existent')
      expect(timeline).toBeUndefined()
    })

    it('should return the correct timeline', () => {
      const created = TimelineService.create(projectId, 'Test Timeline')
      const retrieved = TimelineService.getById(projectId, created.id)

      expect(retrieved).toBeDefined()
      expect(retrieved?.name).toBe('Test Timeline')
    })
  })

  describe('create', () => {
    it('should create a new timeline with default values', () => {
      const timeline = TimelineService.create(projectId, 'New Timeline')

      expect(timeline.id).toBeDefined()
      expect(timeline.name).toBe('New Timeline')
      expect(timeline.duration).toBe(60000)
      expect(timeline.fps).toBe(60)
      expect(timeline.loop).toBe(false)
      expect(timeline.tracks).toEqual([])
      expect(timeline.markers).toEqual([])
    })

    it('should persist the timeline', () => {
      const created = TimelineService.create(projectId, 'Persisted Timeline')
      const retrieved = TimelineService.getAll(projectId)

      expect(retrieved).toHaveLength(1)
      expect(retrieved[0].id).toBe(created.id)
    })
  })

  describe('update', () => {
    it('should update timeline properties', () => {
      const timeline = TimelineService.create(projectId, 'Original')
      const updated = TimelineService.update(projectId, timeline.id, {
        name: 'Updated',
        duration: 120000,
      })

      expect(updated?.name).toBe('Updated')
      expect(updated?.duration).toBe(120000)
    })

    it('should set the updatedAt timestamp', () => {
      const timeline = TimelineService.create(projectId, 'Test')

      const updated = TimelineService.update(projectId, timeline.id, {
        name: 'Modified',
      })

      // Just verify updatedAt is a valid ISO string
      expect(updated?.updatedAt).toBeDefined()
      expect(new Date(updated!.updatedAt).getTime()).toBeGreaterThan(0)
    })

    it('should return undefined for non-existent timeline', () => {
      const updated = TimelineService.update(projectId, 'non-existent', {
        name: 'Test',
      })
      expect(updated).toBeUndefined()
    })
  })

  describe('delete', () => {
    it('should delete a timeline', () => {
      const timeline = TimelineService.create(projectId, 'To Delete')
      const deleted = TimelineService.delete(projectId, timeline.id)

      expect(deleted).toBe(true)
      expect(TimelineService.getById(projectId, timeline.id)).toBeUndefined()
    })

    it('should return false for non-existent timeline', () => {
      const deleted = TimelineService.delete(projectId, 'non-existent')
      expect(deleted).toBe(false)
    })
  })

  describe('duplicate', () => {
    it('should duplicate a timeline with new ID', () => {
      const original = TimelineService.create(projectId, 'Original')
      const duplicate = TimelineService.duplicate(projectId, original.id)

      expect(duplicate).toBeDefined()
      expect(duplicate?.id).not.toBe(original.id)
      expect(duplicate?.name).toBe('Original (Copy)')
    })

    it('should return undefined for non-existent timeline', () => {
      const duplicate = TimelineService.duplicate(projectId, 'non-existent')
      expect(duplicate).toBeUndefined()
    })
  })

  describe('addTrack', () => {
    it('should add a track to the timeline', () => {
      const timeline = TimelineService.create(projectId, 'Test')
      const track = TimelineService.addTrack(
        projectId,
        timeline.id,
        'New Track',
        'spawn'
      )

      expect(track).toBeDefined()
      expect(track?.name).toBe('New Track')
      expect(track?.type).toBe('spawn')

      const updated = TimelineService.getById(projectId, timeline.id)
      expect(updated?.tracks).toHaveLength(1)
    })

    it('should return undefined for non-existent timeline', () => {
      const track = TimelineService.addTrack(
        projectId,
        'non-existent',
        'Track',
        'spawn'
      )
      expect(track).toBeUndefined()
    })
  })

  describe('updateTrack', () => {
    it('should update track properties', () => {
      const timeline = TimelineService.create(projectId, 'Test')
      const track = TimelineService.addTrack(
        projectId,
        timeline.id,
        'Original',
        'spawn'
      )

      const updated = TimelineService.updateTrack(
        projectId,
        timeline.id,
        track!.id,
        { name: 'Updated', muted: true }
      )

      expect(updated?.name).toBe('Updated')
      expect(updated?.muted).toBe(true)
    })
  })

  describe('deleteTrack', () => {
    it('should delete a track', () => {
      const timeline = TimelineService.create(projectId, 'Test')
      const track = TimelineService.addTrack(
        projectId,
        timeline.id,
        'To Delete',
        'spawn'
      )

      const deleted = TimelineService.deleteTrack(
        projectId,
        timeline.id,
        track!.id
      )

      expect(deleted).toBe(true)

      const updated = TimelineService.getById(projectId, timeline.id)
      expect(updated?.tracks).toHaveLength(0)
    })
  })

  describe('reorderTracks', () => {
    it('should reorder tracks', () => {
      const timeline = TimelineService.create(projectId, 'Test')
      const track1 = TimelineService.addTrack(
        projectId,
        timeline.id,
        'Track 1',
        'spawn'
      )
      const track2 = TimelineService.addTrack(
        projectId,
        timeline.id,
        'Track 2',
        'audio'
      )

      const reordered = TimelineService.reorderTracks(
        projectId,
        timeline.id,
        0,
        1
      )

      expect(reordered).toBe(true)

      const updated = TimelineService.getById(projectId, timeline.id)
      expect(updated?.tracks[0].name).toBe('Track 2')
      expect(updated?.tracks[1].name).toBe('Track 1')
    })
  })

  describe('addEvent', () => {
    it('should add an event to a track', () => {
      const timeline = TimelineService.create(projectId, 'Test')
      const track = TimelineService.addTrack(
        projectId,
        timeline.id,
        'Events',
        'spawn'
      )

      const event = TimelineService.addEvent(
        projectId,
        timeline.id,
        track!.id,
        'spawn',
        1000,
        { entityType: 'enemy' }
      )

      expect(event).toBeDefined()
      expect(event?.time).toBe(1000)

      const updated = TimelineService.getById(projectId, timeline.id)
      expect(updated?.tracks[0].events).toHaveLength(1)
    })
  })

  describe('updateEvent', () => {
    it('should update event properties', () => {
      const timeline = TimelineService.create(projectId, 'Test')
      const track = TimelineService.addTrack(
        projectId,
        timeline.id,
        'Events',
        'spawn'
      )
      const event = TimelineService.addEvent(
        projectId,
        timeline.id,
        track!.id,
        'spawn',
        1000
      )

      const updated = TimelineService.updateEvent(
        projectId,
        timeline.id,
        track!.id,
        event!.id,
        { time: 2000, duration: 500 }
      )

      expect(updated?.time).toBe(2000)
      expect(updated?.duration).toBe(500)
    })
  })

  describe('deleteEvent', () => {
    it('should delete an event', () => {
      const timeline = TimelineService.create(projectId, 'Test')
      const track = TimelineService.addTrack(
        projectId,
        timeline.id,
        'Events',
        'spawn'
      )
      const event = TimelineService.addEvent(
        projectId,
        timeline.id,
        track!.id,
        'spawn',
        1000
      )

      const deleted = TimelineService.deleteEvent(
        projectId,
        timeline.id,
        track!.id,
        event!.id
      )

      expect(deleted).toBe(true)

      const updated = TimelineService.getById(projectId, timeline.id)
      expect(updated?.tracks[0].events).toHaveLength(0)
    })
  })

  describe('addKeyframe', () => {
    it('should add a keyframe to a track', () => {
      const timeline = TimelineService.create(projectId, 'Test')
      const track = TimelineService.addTrack(
        projectId,
        timeline.id,
        'Keyframes',
        'property'
      )

      const keyframe = TimelineService.addKeyframe(
        projectId,
        timeline.id,
        track!.id,
        1000,
        0.5
      )

      expect(keyframe).toBeDefined()
      expect(keyframe?.time).toBe(1000)
      expect(keyframe?.value).toBe(0.5)

      const updated = TimelineService.getById(projectId, timeline.id)
      expect(updated?.tracks[0].keyframes).toHaveLength(1)
    })
  })

  describe('updateKeyframe', () => {
    it('should update keyframe properties', () => {
      const timeline = TimelineService.create(projectId, 'Test')
      const track = TimelineService.addTrack(
        projectId,
        timeline.id,
        'Keyframes',
        'property'
      )
      const keyframe = TimelineService.addKeyframe(
        projectId,
        timeline.id,
        track!.id,
        1000,
        0.5
      )

      const updated = TimelineService.updateKeyframe(
        projectId,
        timeline.id,
        track!.id,
        keyframe!.id,
        { time: 2000, value: 1.0, easing: 'easeInOut' }
      )

      expect(updated?.time).toBe(2000)
      expect(updated?.value).toBe(1.0)
      expect(updated?.easing).toBe('easeInOut')
    })
  })

  describe('deleteKeyframe', () => {
    it('should delete a keyframe', () => {
      const timeline = TimelineService.create(projectId, 'Test')
      const track = TimelineService.addTrack(
        projectId,
        timeline.id,
        'Keyframes',
        'property'
      )
      const keyframe = TimelineService.addKeyframe(
        projectId,
        timeline.id,
        track!.id,
        1000,
        0.5
      )

      const deleted = TimelineService.deleteKeyframe(
        projectId,
        timeline.id,
        track!.id,
        keyframe!.id
      )

      expect(deleted).toBe(true)

      const updated = TimelineService.getById(projectId, timeline.id)
      expect(updated?.tracks[0].keyframes).toHaveLength(0)
    })
  })

  describe('addMarker', () => {
    it('should add a marker to the timeline', () => {
      const timeline = TimelineService.create(projectId, 'Test')

      const marker = TimelineService.addMarker(
        projectId,
        timeline.id,
        5000,
        'Section A'
      )

      expect(marker).toBeDefined()
      expect(marker?.time).toBe(5000)
      expect(marker?.label).toBe('Section A')

      const updated = TimelineService.getById(projectId, timeline.id)
      expect(updated?.markers).toHaveLength(1)
    })
  })

  describe('updateMarker', () => {
    it('should update marker properties', () => {
      const timeline = TimelineService.create(projectId, 'Test')
      const marker = TimelineService.addMarker(
        projectId,
        timeline.id,
        5000,
        'Original'
      )

      const updated = TimelineService.updateMarker(
        projectId,
        timeline.id,
        marker!.id,
        { label: 'Updated', time: 10000 }
      )

      expect(updated?.label).toBe('Updated')
      expect(updated?.time).toBe(10000)
    })
  })

  describe('deleteMarker', () => {
    it('should delete a marker', () => {
      const timeline = TimelineService.create(projectId, 'Test')
      const marker = TimelineService.addMarker(
        projectId,
        timeline.id,
        5000,
        'To Remove'
      )

      const deleted = TimelineService.deleteMarker(
        projectId,
        timeline.id,
        marker!.id
      )

      expect(deleted).toBe(true)

      const updated = TimelineService.getById(projectId, timeline.id)
      expect(updated?.markers).toHaveLength(0)
    })
  })

  describe('Level Integration', () => {
    it('should create timeline suitable for level assignment', () => {
      const timeline = TimelineService.create(projectId, 'Level 1 Timeline')

      expect(timeline.id).toBeDefined()
      expect(timeline.id.length).toBeGreaterThan(0)
      expect(timeline.name).toBe('Level 1 Timeline')
    })

    it('should retrieve timeline by ID for level loading', () => {
      const created = TimelineService.create(projectId, 'Level Timeline')
      const timelineId = created.id

      const retrieved = TimelineService.getById(projectId, timelineId)

      expect(retrieved).toBeDefined()
      expect(retrieved?.id).toBe(timelineId)
    })

    it('should return undefined for invalid timeline ID (level has stale reference)', () => {
      const retrieved = TimelineService.getById(projectId, 'deleted-timeline-id')

      expect(retrieved).toBeUndefined()
    })

    it('should delete timeline and allow level to detect missing reference', () => {
      const timeline = TimelineService.create(projectId, 'To Be Deleted')
      const timelineId = timeline.id

      TimelineService.delete(projectId, timelineId)

      const retrieved = TimelineService.getById(projectId, timelineId)
      expect(retrieved).toBeUndefined()
    })

    it('should provide timeline with tracks for level events', () => {
      const timeline = TimelineService.create(projectId, 'Level Timeline')
      TimelineService.addTrack(projectId, timeline.id, 'Spawn Track', 'spawn')
      TimelineService.addTrack(projectId, timeline.id, 'Audio Track', 'audio')

      const retrieved = TimelineService.getById(projectId, timeline.id)

      expect(retrieved?.tracks).toHaveLength(2)
      expect(retrieved?.tracks[0].type).toBe('spawn')
      expect(retrieved?.tracks[1].type).toBe('audio')
    })

    it('should allow adding spawn events for level entity spawning', () => {
      const timeline = TimelineService.create(projectId, 'Level Timeline')
      const track = TimelineService.addTrack(projectId, timeline.id, 'Enemies', 'spawn')

      const event = TimelineService.addEvent(
        projectId,
        timeline.id,
        track!.id,
        'spawn',
        5000,
        { enemyId: 'enemy-basic', count: 3, spawnPointId: 'spawn-1' }
      )

      expect(event).toBeDefined()
      expect(event?.data).toEqual({
        enemyId: 'enemy-basic',
        count: 3,
        spawnPointId: 'spawn-1',
      })
    })

    it('should maintain timeline state across multiple operations', () => {
      const timeline = TimelineService.create(projectId, 'Complex Timeline')

      // Add multiple tracks
      const spawnTrack = TimelineService.addTrack(projectId, timeline.id, 'Spawns', 'spawn')
      const audioTrack = TimelineService.addTrack(projectId, timeline.id, 'Audio', 'audio')
      const vfxTrack = TimelineService.addTrack(projectId, timeline.id, 'VFX', 'vfx')

      // Add events to spawn track
      TimelineService.addEvent(projectId, timeline.id, spawnTrack!.id, 'spawn', 0)
      TimelineService.addEvent(projectId, timeline.id, spawnTrack!.id, 'spawn', 5000)
      TimelineService.addEvent(projectId, timeline.id, spawnTrack!.id, 'spawn', 10000)

      // Add markers
      TimelineService.addMarker(projectId, timeline.id, 0, 'Start')
      TimelineService.addMarker(projectId, timeline.id, 30000, 'Mid Point')
      TimelineService.addMarker(projectId, timeline.id, 60000, 'End')

      // Retrieve and verify
      const retrieved = TimelineService.getById(projectId, timeline.id)

      expect(retrieved?.tracks).toHaveLength(3)
      expect(retrieved?.tracks[0].events).toHaveLength(3)
      expect(retrieved?.markers).toHaveLength(3)
    })
  })
})

describe('Timeline Types', () => {
  describe('createDefaultTimeline', () => {
    it('should create a timeline with unique ID', () => {
      const t1 = createDefaultTimeline()
      const t2 = createDefaultTimeline()
      expect(t1.id).not.toBe(t2.id)
    })

    it('should use provided name', () => {
      const timeline = createDefaultTimeline('My Timeline')
      expect(timeline.name).toBe('My Timeline')
    })

    it('should have default duration of 1 minute', () => {
      const timeline = createDefaultTimeline()
      expect(timeline.duration).toBe(60000)
    })
  })

  describe('createDefaultTrack', () => {
    it('should create a track with correct type', () => {
      const track = createDefaultTrack('Audio Track', 'audio')
      expect(track.type).toBe('audio')
    })

    it('should use default color for track type', () => {
      const spawnTrack = createDefaultTrack('Spawn', 'spawn')
      const audioTrack = createDefaultTrack('Audio', 'audio')
      expect(spawnTrack.color).toBe('#f38ba8')
      expect(audioTrack.color).toBe('#a6e3a1')
    })
  })

  describe('createDefaultEvent', () => {
    it('should create an event with specified type and time', () => {
      const event = createDefaultEvent('spawn', 5000)
      expect(event.type).toBe('spawn')
      expect(event.time).toBe(5000)
      expect(event.enabled).toBe(true)
    })
  })

  describe('createDefaultKeyframe', () => {
    it('should create a keyframe with specified time and value', () => {
      const keyframe = createDefaultKeyframe(1000, 50)
      expect(keyframe.time).toBe(1000)
      expect(keyframe.value).toBe(50)
      expect(keyframe.easing).toBe('linear')
    })
  })

  describe('createDefaultMarker', () => {
    it('should create a marker with specified time and label', () => {
      const marker = createDefaultMarker(3000, 'Boss Fight')
      expect(marker.time).toBe(3000)
      expect(marker.label).toBe('Boss Fight')
    })
  })
})
