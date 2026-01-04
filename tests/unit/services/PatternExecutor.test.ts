/**
 * Pattern executor unit tests.
 *
 * @module tests/unit/services/PatternExecutor
 */

import { describe, it, expect, beforeEach, vi } from 'vitest'
import { PatternExecutor } from '../../../src/renderer/src/services/PatternExecutor'
import type { Pattern } from '../../../src/renderer/src/services/PatternService'
import type { MotionConfig } from '../../../src/renderer/src/types/motion'
import { EventBus } from '../../../src/renderer/src/services/EventBus'

const createMockPattern = (overrides: Partial<Pattern['data']> = {}): Pattern => ({
  id: 'test-pattern',
  projectId: 'test-project',
  name: 'Test Pattern',
  createdAt: Date.now(),
  updatedAt: Date.now(),
  data: {
    duration: 5000,
    looping: false,
    emitters: [
      {
        type: 'radial',
        bulletCount: 8,
        bulletSpeed: 200,
        fireRate: 2,
        startAngle: 0,
        endAngle: 360,
        spreadAngle: 360,
        rotationSpeed: 0,
        aimAtPlayer: false,
        motion: {
          type: 'linear',
          speedCurve: 'constant',
          acceleration: 0,
          curvature: 0,
          waveAmplitude: 0,
          waveFrequency: 0,
          spiralExpansion: 0,
          initialSpeed: 200,
          finalSpeed: 200,
          rotationSpeed: 0,
          inheritAngle: true,
        },
        symmetry: {
          enabled: false,
          type: 'radial',
          count: 2,
        },
      },
    ],
    ...overrides,
  },
})

describe('PatternExecutor', () => {
  let executor: PatternExecutor
  let eventBus: EventBus

  beforeEach(() => {
    eventBus = new EventBus()
    executor = new PatternExecutor(eventBus)
  })

  describe('startPattern', () => {
    it('should start a pattern and return instance ID', () => {
      const pattern = createMockPattern()
      const instanceId = executor.startPattern(pattern, { x: 100, y: 100 })

      expect(instanceId).toBeDefined()
      expect(instanceId).toContain('pattern-')
    })

    it('should emit pattern:start event', () => {
      const listener = vi.fn()
      eventBus.on('pattern:start', listener)

      const pattern = createMockPattern()
      executor.startPattern(pattern, { x: 100, y: 100 })

      expect(listener).toHaveBeenCalled()
    })

    it('should use provided options', () => {
      const pattern = createMockPattern()
      const instanceId = executor.startPattern(pattern, { x: 100, y: 100 }, {
        rotation: 45,
        speedMultiplier: 2,
        looping: true,
      })

      const activePattern = executor.getPattern(instanceId)
      expect(activePattern?.rotation).toBe(45)
      expect(activePattern?.speedMultiplier).toBe(2)
      expect(activePattern?.looping).toBe(true)
    })
  })

  describe('stopPattern', () => {
    it('should stop an active pattern', () => {
      const pattern = createMockPattern()
      const instanceId = executor.startPattern(pattern, { x: 100, y: 100 })

      const stopped = executor.stopPattern(instanceId)

      expect(stopped).toBe(true)
      expect(executor.getPattern(instanceId)).toBeUndefined()
    })

    it('should return false for non-existent pattern', () => {
      const stopped = executor.stopPattern('non-existent')
      expect(stopped).toBe(false)
    })

    it('should emit pattern:stop event', () => {
      const listener = vi.fn()
      eventBus.on('pattern:stop', listener)

      const pattern = createMockPattern()
      const instanceId = executor.startPattern(pattern, { x: 100, y: 100 })
      executor.stopPattern(instanceId)

      expect(listener).toHaveBeenCalled()
    })
  })

  describe('stopAllPatterns', () => {
    it('should stop all active patterns', () => {
      const pattern = createMockPattern()
      executor.startPattern(pattern, { x: 100, y: 100 })
      executor.startPattern(pattern, { x: 200, y: 200 })

      executor.stopAllPatterns()

      expect(executor.hasActivePatterns()).toBe(false)
    })
  })

  describe('pausePattern', () => {
    it('should pause an active pattern', () => {
      const pattern = createMockPattern()
      const instanceId = executor.startPattern(pattern, { x: 100, y: 100 })

      const paused = executor.pausePattern(instanceId)

      expect(paused).toBe(true)
      expect(executor.getPattern(instanceId)?.paused).toBe(true)
    })

    it('should emit pattern:pause event', () => {
      const listener = vi.fn()
      eventBus.on('pattern:pause', listener)

      const pattern = createMockPattern()
      const instanceId = executor.startPattern(pattern, { x: 100, y: 100 })
      executor.pausePattern(instanceId)

      expect(listener).toHaveBeenCalled()
    })
  })

  describe('resumePattern', () => {
    it('should resume a paused pattern', () => {
      const pattern = createMockPattern()
      const instanceId = executor.startPattern(pattern, { x: 100, y: 100 })
      executor.pausePattern(instanceId)

      const resumed = executor.resumePattern(instanceId)

      expect(resumed).toBe(true)
      expect(executor.getPattern(instanceId)?.paused).toBe(false)
    })
  })

  describe('updatePatternPosition', () => {
    it('should update pattern position', () => {
      const pattern = createMockPattern()
      const instanceId = executor.startPattern(pattern, { x: 100, y: 100 })

      executor.updatePatternPosition(instanceId, { x: 200, y: 300 })

      const activePattern = executor.getPattern(instanceId)
      expect(activePattern?.position).toEqual({ x: 200, y: 300 })
    })
  })

  describe('update', () => {
    it('should spawn bullets when fire rate is met', () => {
      const pattern = createMockPattern({
        emitters: [{
          type: 'radial',
          bulletCount: 4,
          bulletSpeed: 200,
          fireRate: 10, // 10 shots per second = 100ms interval
          startAngle: 0,
          endAngle: 360,
          spreadAngle: 360,
          rotationSpeed: 0,
          aimAtPlayer: false,
          motion: {
            type: 'linear',
            speedCurve: 'constant',
            acceleration: 0,
            curvature: 0,
            waveAmplitude: 0,
            waveFrequency: 0,
            spiralExpansion: 0,
            initialSpeed: 200,
            finalSpeed: 200,
            rotationSpeed: 0,
            inheritAngle: true,
          },
          symmetry: { enabled: false, type: 'radial', count: 2 },
        }],
      })

      executor.startPattern(pattern, { x: 100, y: 100 })
      const result = executor.update(200) // 200ms should trigger 2 fires

      expect(result.bullets.length).toBeGreaterThan(0)
    })

    it('should not spawn bullets when paused', () => {
      const pattern = createMockPattern()
      const instanceId = executor.startPattern(pattern, { x: 100, y: 100 })
      executor.pausePattern(instanceId)

      const result = executor.update(1000)

      expect(result.bullets.length).toBe(0)
    })

    it('should complete non-looping patterns after duration', () => {
      const pattern = createMockPattern({ duration: 100 })
      executor.startPattern(pattern, { x: 100, y: 100 })

      const result = executor.update(200)

      expect(result.patternsCompleted.length).toBe(1)
    })

    it('should loop patterns when looping is true', () => {
      const pattern = createMockPattern({ duration: 100, looping: true })
      const instanceId = executor.startPattern(pattern, { x: 100, y: 100 })

      executor.update(200)

      expect(executor.getPattern(instanceId)).toBeDefined()
    })
  })

  describe('getActivePatterns', () => {
    it('should return all active patterns', () => {
      const pattern = createMockPattern()
      executor.startPattern(pattern, { x: 100, y: 100 })
      executor.startPattern(pattern, { x: 200, y: 200 })

      const patterns = executor.getActivePatterns()

      expect(patterns).toHaveLength(2)
    })
  })

  describe('hasActivePatterns', () => {
    it('should return true when patterns are active', () => {
      const pattern = createMockPattern()
      executor.startPattern(pattern, { x: 100, y: 100 })

      expect(executor.hasActivePatterns()).toBe(true)
    })

    it('should return false when no patterns are active', () => {
      expect(executor.hasActivePatterns()).toBe(false)
    })
  })

  describe('reset', () => {
    it('should clear all patterns and reset counter', () => {
      const pattern = createMockPattern()
      executor.startPattern(pattern, { x: 100, y: 100 })

      executor.reset()

      expect(executor.hasActivePatterns()).toBe(false)
    })
  })

  describe('emitter types', () => {
    it('should handle radial emitter', () => {
      const pattern = createMockPattern({
        emitters: [{
          type: 'radial',
          bulletCount: 8,
          bulletSpeed: 200,
          fireRate: 100, // 10ms interval
          startAngle: 0,
          endAngle: 360,
          spreadAngle: 360,
          rotationSpeed: 0,
          aimAtPlayer: false,
          motion: {
            type: 'linear',
            speedCurve: 'constant',
            acceleration: 0,
            curvature: 0,
            waveAmplitude: 0,
            waveFrequency: 0,
            spiralExpansion: 0,
            initialSpeed: 200,
            finalSpeed: 200,
            rotationSpeed: 0,
            inheritAngle: true,
          },
          symmetry: { enabled: false, type: 'radial', count: 2 },
        }],
      })

      executor.startPattern(pattern, { x: 100, y: 100 })
      // 15ms ensures exactly one fire
      const result = executor.update(15)

      expect(result.bullets.length).toBe(8)
    })

    it('should handle arc emitter', () => {
      const pattern = createMockPattern({
        emitters: [{
          type: 'arc',
          bulletCount: 5,
          bulletSpeed: 200,
          fireRate: 100,
          startAngle: -45,
          endAngle: 45,
          spreadAngle: 90,
          rotationSpeed: 0,
          aimAtPlayer: false,
          motion: {
            type: 'linear',
            speedCurve: 'constant',
            acceleration: 0,
            curvature: 0,
            waveAmplitude: 0,
            waveFrequency: 0,
            spiralExpansion: 0,
            initialSpeed: 200,
            finalSpeed: 200,
            rotationSpeed: 0,
            inheritAngle: true,
          },
          symmetry: { enabled: false, type: 'radial', count: 2 },
        }],
      })

      executor.startPattern(pattern, { x: 100, y: 100 })
      const result = executor.update(15)

      expect(result.bullets.length).toBe(5)
    })

    it('should handle aimed emitter with player position', () => {
      const pattern = createMockPattern({
        emitters: [{
          type: 'aimed',
          bulletCount: 1,
          bulletSpeed: 200,
          fireRate: 100,
          startAngle: 0,
          endAngle: 360,
          spreadAngle: 0,
          rotationSpeed: 0,
          aimAtPlayer: true,
          motion: {
            type: 'linear',
            speedCurve: 'constant',
            acceleration: 0,
            curvature: 0,
            waveAmplitude: 0,
            waveFrequency: 0,
            spiralExpansion: 0,
            initialSpeed: 200,
            finalSpeed: 200,
            rotationSpeed: 0,
            inheritAngle: true,
          },
          symmetry: { enabled: false, type: 'radial', count: 2 },
        }],
      })

      executor.startPattern(pattern, { x: 100, y: 100 })
      const result = executor.update(15, { x: 100, y: 500 })

      expect(result.bullets.length).toBe(1)
      // Bullet should be aimed at player (downward)
      expect(result.bullets[0].velocity.y).toBeGreaterThan(0)
    })

    it('should handle ring emitter', () => {
      const pattern = createMockPattern({
        emitters: [{
          type: 'ring',
          bulletCount: 12,
          bulletSpeed: 200,
          fireRate: 100,
          startAngle: 0,
          endAngle: 360,
          spreadAngle: 360,
          rotationSpeed: 0,
          aimAtPlayer: false,
          motion: {
            type: 'linear',
            speedCurve: 'constant',
            acceleration: 0,
            curvature: 0,
            waveAmplitude: 0,
            waveFrequency: 0,
            spiralExpansion: 0,
            initialSpeed: 200,
            finalSpeed: 200,
            rotationSpeed: 0,
            inheritAngle: true,
          },
          symmetry: { enabled: false, type: 'radial', count: 2 },
        }],
      })

      executor.startPattern(pattern, { x: 100, y: 100 })
      const result = executor.update(15)

      expect(result.bullets.length).toBe(12)
    })
  })

  describe('symmetry', () => {
    it('should apply radial symmetry', () => {
      const pattern = createMockPattern({
        emitters: [{
          type: 'arc',
          bulletCount: 1,
          bulletSpeed: 200,
          fireRate: 100, // 10ms interval, so one fire in 5ms
          startAngle: 0,
          endAngle: 0,
          spreadAngle: 0,
          rotationSpeed: 0,
          aimAtPlayer: false,
          motion: {
            type: 'linear',
            speedCurve: 'constant',
            acceleration: 0,
            curvature: 0,
            waveAmplitude: 0,
            waveFrequency: 0,
            spiralExpansion: 0,
            initialSpeed: 200,
            finalSpeed: 200,
            rotationSpeed: 0,
            inheritAngle: true,
          },
          symmetry: { enabled: true, type: 'radial', count: 4 },
        }],
      })

      executor.startPattern(pattern, { x: 100, y: 100 })
      // 15ms update ensures exactly one fire (interval is 10ms)
      const result = executor.update(15)

      expect(result.bullets.length).toBe(4)
    })

    it('should apply mirror symmetry', () => {
      const pattern = createMockPattern({
        emitters: [{
          type: 'arc',
          bulletCount: 1,
          bulletSpeed: 200,
          fireRate: 100, // 10ms interval
          startAngle: 45,
          endAngle: 45,
          spreadAngle: 0,
          rotationSpeed: 0,
          aimAtPlayer: false,
          motion: {
            type: 'linear',
            speedCurve: 'constant',
            acceleration: 0,
            curvature: 0,
            waveAmplitude: 0,
            waveFrequency: 0,
            spiralExpansion: 0,
            initialSpeed: 200,
            finalSpeed: 200,
            rotationSpeed: 0,
            inheritAngle: true,
          },
          symmetry: { enabled: true, type: 'mirror', count: 2 },
        }],
      })

      executor.startPattern(pattern, { x: 100, y: 100 })
      // 15ms update ensures exactly one fire
      const result = executor.update(15)

      expect(result.bullets.length).toBe(2)
    })
  })
})
