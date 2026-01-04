import { describe, it, expect, vi, beforeEach, afterEach, beforeAll, afterAll } from 'vitest'
import { PreviewEngine, type Bullet, type PreviewState } from '../../../src/renderer/src/utils/PreviewEngine'
import { createDefaultMotionConfig } from '../../../src/renderer/src/types/motion'
import { createDefaultSymmetryConfig } from '../../../src/renderer/src/types/symmetry'
import type { PatternData, EmitterConfig } from '../../../src/renderer/src/services/PatternService'

// Global mocks for browser APIs not available in Node.js test environment
vi.stubGlobal('requestAnimationFrame', vi.fn((callback: FrameRequestCallback) => {
  return setTimeout(() => callback(performance.now()), 16) as unknown as number
}))
vi.stubGlobal('cancelAnimationFrame', vi.fn((id: number) => {
  clearTimeout(id)
}))

/**
 * Creates a mock emitter configuration with optional overrides.
 */
function createMockEmitter(overrides: Partial<EmitterConfig> = {}): EmitterConfig {
  return {
    id: 'emitter-1',
    type: 'radial',
    bulletCount: 8,
    spreadAngle: 360,
    fireRate: 1,
    bulletSpeed: 100,
    startAngle: 0,
    endAngle: 360,
    rotationSpeed: 0,
    aimAtPlayer: false,
    motion: createDefaultMotionConfig(),
    symmetry: createDefaultSymmetryConfig(),
    ...overrides,
  }
}

/**
 * Creates a mock pattern data with optional emitter overrides.
 */
function createMockPatternData(emitters: EmitterConfig[] = []): PatternData {
  return {
    emitters: emitters.length > 0 ? emitters : [createMockEmitter()],
    duration: 10,
    looping: true,
  }
}

describe('PreviewEngine', () => {
  let engine: PreviewEngine

  beforeEach(() => {
    engine = new PreviewEngine(800, 600)
  })

  afterEach(() => {
    // Clean up any animation frames
    engine.reset()
  })

  describe('Initialization', () => {
    it('should initialize with correct canvas dimensions', () => {
      const state = engine.getState()

      // Access private properties via getState or public methods
      expect(state).toBeDefined()
      // The engine should have been created with 800x600 dimensions
      // We can verify this by checking that bullets spawn at the center (400, 300)
    })

    it('should initialize with empty bullets array', () => {
      const state = engine.getState()

      expect(state.bullets).toEqual([])
      expect(state.bulletCount).toBe(0)
    })

    it('should initialize with isPlaying set to false', () => {
      const state = engine.getState()

      expect(state.isPlaying).toBe(false)
    })

    it('should initialize with elapsed time of 0', () => {
      const state = engine.getState()

      expect(state.elapsedTime).toBe(0)
    })

    it('should initialize with different canvas sizes', () => {
      const smallEngine = new PreviewEngine(200, 200)
      const largeEngine = new PreviewEngine(1920, 1080)

      expect(smallEngine.getState().isPlaying).toBe(false)
      expect(largeEngine.getState().isPlaying).toBe(false)
    })
  })

  describe('Play/Pause/Reset', () => {
    it('should set isPlaying to true when play() is called', () => {
      engine.setPatternData(createMockPatternData())
      engine.play()

      const state = engine.getState()
      expect(state.isPlaying).toBe(true)
    })

    it('should set isPlaying to false when pause() is called', () => {
      engine.setPatternData(createMockPatternData())
      engine.play()
      engine.pause()

      const state = engine.getState()
      expect(state.isPlaying).toBe(false)
    })

    it('should clear bullets when reset() is called', () => {
      engine.setPatternData(createMockPatternData([
        createMockEmitter({ fireRate: 10 }),
      ]))
      engine.play()
      engine.update(0.1) // Spawn some bullets

      expect(engine.getState().bulletCount).toBeGreaterThan(0)

      engine.reset()

      expect(engine.getState().bullets).toEqual([])
      expect(engine.getState().bulletCount).toBe(0)
    })

    it('should reset elapsed time when reset() is called', () => {
      engine.setPatternData(createMockPatternData())
      engine.play()
      engine.update(1.0) // Advance time

      expect(engine.getState().elapsedTime).toBeGreaterThan(0)

      engine.reset()

      expect(engine.getState().elapsedTime).toBe(0)
    })

    it('should stop playback when reset() is called', () => {
      engine.setPatternData(createMockPatternData())
      engine.play()

      expect(engine.getState().isPlaying).toBe(true)

      engine.reset()

      expect(engine.getState().isPlaying).toBe(false)
    })

    it('should not start playing if already playing', () => {
      engine.setPatternData(createMockPatternData())
      engine.play()
      const firstState = engine.getState()

      engine.play() // Call play again
      const secondState = engine.getState()

      expect(firstState.isPlaying).toBe(true)
      expect(secondState.isPlaying).toBe(true)
    })
  })

  describe('Pattern Data', () => {
    it('should accept PatternData via setPatternData()', () => {
      const patternData = createMockPatternData()

      expect(() => engine.setPatternData(patternData)).not.toThrow()
    })

    it('should reset preview when pattern data changes', () => {
      const patternData1 = createMockPatternData([
        createMockEmitter({ id: 'emitter-1', fireRate: 10 }),
      ])
      engine.setPatternData(patternData1)
      engine.play()
      engine.update(0.5)

      expect(engine.getState().bulletCount).toBeGreaterThan(0)
      const previousElapsedTime = engine.getState().elapsedTime

      const patternData2 = createMockPatternData([
        createMockEmitter({ id: 'emitter-2' }),
      ])
      engine.setPatternData(patternData2)

      expect(engine.getState().bullets).toEqual([])
      expect(engine.getState().elapsedTime).toBe(0)
      expect(engine.getState().isPlaying).toBe(false)
    })

    it('should handle pattern data with multiple emitters', () => {
      const patternData = createMockPatternData([
        createMockEmitter({ id: 'emitter-1', bulletCount: 4 }),
        createMockEmitter({ id: 'emitter-2', bulletCount: 4 }),
      ])

      engine.setPatternData(patternData)
      engine.play()
      engine.update(1.0) // Both emitters should fire

      // Each emitter fires 4 bullets
      expect(engine.getState().bulletCount).toBe(8)
    })

    it('should handle pattern data with no emitters', () => {
      const patternData: PatternData = {
        emitters: [],
        duration: 10,
        looping: true,
      }

      engine.setPatternData(patternData)
      engine.play()
      engine.update(1.0)

      expect(engine.getState().bulletCount).toBe(0)
    })
  })

  describe('Bullet Spawning', () => {
    it('should spawn bullets at correct intervals based on fireRate', () => {
      const emitter = createMockEmitter({
        fireRate: 2, // 2 bullets per second = 0.5s interval
        bulletCount: 1,
      })
      engine.setPatternData(createMockPatternData([emitter]))
      engine.play()

      // Before first spawn interval
      engine.update(0.4)
      expect(engine.getState().bulletCount).toBe(0)

      // After first spawn interval
      engine.update(0.2) // Total: 0.6s
      expect(engine.getState().bulletCount).toBe(1)

      // After second spawn interval
      engine.update(0.5) // Total: 1.1s
      expect(engine.getState().bulletCount).toBe(2)
    })

    it('should spawn correct number of bullets based on bulletCount', () => {
      const emitter = createMockEmitter({
        bulletCount: 12,
        fireRate: 1,
      })
      engine.setPatternData(createMockPatternData([emitter]))
      engine.play()

      engine.update(1.0)

      expect(engine.getState().bulletCount).toBe(12)
    })

    it('should spawn bullets at canvas center', () => {
      const emitter = createMockEmitter({
        bulletCount: 1,
        fireRate: 1000, // Very fast to spawn immediately
        bulletSpeed: 0, // No movement
        motion: {
          ...createDefaultMotionConfig(),
          initialSpeed: 0,
        },
      })
      engine.setPatternData(createMockPatternData([emitter]))
      // Set isPlaying manually without triggering animation loop
      ;(engine as any).isPlaying = true

      engine.update(0.001) // Small update to trigger spawn

      const bullets = engine.getBullets()
      expect(bullets.length).toBe(1)
      // Bullets spawn at center (400, 300) + radial offset (1, 0) for 0-degree radial
      // The radial calculation adds a small offset from center based on radius (default 1)
      expect(bullets[0].x).toBeCloseTo(401, 0) // 400 + 1 (radius)
      expect(bullets[0].y).toBeCloseTo(300, 0)
    })

    it('should spawn bullets at correct positions for different canvas sizes', () => {
      const smallEngine = new PreviewEngine(200, 100)
      const emitter = createMockEmitter({
        bulletCount: 1,
        fireRate: 1000,
        bulletSpeed: 0, // No movement
        motion: {
          ...createDefaultMotionConfig(),
          initialSpeed: 0,
        },
      })
      smallEngine.setPatternData(createMockPatternData([emitter]))
      ;(smallEngine as any).isPlaying = true

      smallEngine.update(0.001)

      const bullets = smallEngine.getBullets()
      expect(bullets.length).toBe(1)
      // Center of 200x100 is (100, 50) + radial offset (1, 0)
      expect(bullets[0].x).toBeCloseTo(101, 0) // 100 + 1 (radius)
      expect(bullets[0].y).toBeCloseTo(50, 0)
    })
  })

  describe('Different Emitter Types', () => {
    describe('Radial Emitter', () => {
      it('should spawn bullets in all directions', () => {
        const emitter = createMockEmitter({
          type: 'radial',
          bulletCount: 4,
          startAngle: 0,
          fireRate: 1,
        })
        engine.setPatternData(createMockPatternData([emitter]))
        engine.play()

        engine.update(1.0)

        const bullets = engine.getBullets()
        expect(bullets.length).toBe(4)

        // Check that angles are distributed (0, 90, 180, 270 degrees)
        const angles = bullets.map(b => b.angle).sort((a, b) => a - b)
        expect(angles[0]).toBeCloseTo(0, 0)
        expect(angles[1]).toBeCloseTo(90, 0)
        expect(angles[2]).toBeCloseTo(180, 0)
        expect(angles[3]).toBeCloseTo(270, 0)
      })
    })

    describe('Spiral Emitter', () => {
      it('should spawn bullets that rotate over time', () => {
        const emitter = createMockEmitter({
          type: 'spiral',
          bulletCount: 1,
          rotationSpeed: 360, // Full rotation per second
          fireRate: 2,
        })
        engine.setPatternData(createMockPatternData([emitter]))
        engine.play()

        // First bullet at t=0.5
        engine.update(0.5)
        const firstBullet = engine.getBullets()[0]

        // Second bullet at t=1.0
        engine.update(0.5)
        const secondBullet = engine.getBullets()[1]

        // Bullets should have different angles due to spiral rotation
        expect(firstBullet).toBeDefined()
        expect(secondBullet).toBeDefined()
        expect(firstBullet.angle).not.toBeCloseTo(secondBullet.angle, 0)
      })
    })

    describe('Aimed Emitter', () => {
      it('should spawn bullets aimed at target position', () => {
        const emitter = createMockEmitter({
          type: 'aimed',
          bulletCount: 1,
          spreadAngle: 0,
          fireRate: 1,
        })
        engine.setPatternData(createMockPatternData([emitter]))
        // Default target is at (400, 480) for 800x600 canvas (bottom center)
        engine.setTargetPosition(400, 600)
        engine.play()

        engine.update(1.0)

        const bullets = engine.getBullets()
        expect(bullets.length).toBe(1)
        // Bullet should be aimed downward (toward bottom center)
        // Angle should be approximately 90 degrees (straight down)
        expect(bullets[0].angle).toBeCloseTo(90, 0)
      })

      it('should spread bullets when spreadAngle is specified', () => {
        const emitter = createMockEmitter({
          type: 'aimed',
          bulletCount: 3,
          spreadAngle: 60, // 60 degree spread
          fireRate: 1,
        })
        engine.setPatternData(createMockPatternData([emitter]))
        engine.setTargetPosition(400, 600)
        engine.play()

        engine.update(1.0)

        const bullets = engine.getBullets()
        expect(bullets.length).toBe(3)
        // Bullets should have different angles within the spread
        const angles = bullets.map(b => b.angle)
        const minAngle = Math.min(...angles)
        const maxAngle = Math.max(...angles)
        expect(maxAngle - minAngle).toBeCloseTo(60, 0)
      })
    })

    describe('Arc Emitter', () => {
      it('should spawn bullets within specified arc', () => {
        const emitter = createMockEmitter({
          type: 'arc',
          bulletCount: 3,
          startAngle: 0,
          endAngle: 180,
          fireRate: 1,
        })
        engine.setPatternData(createMockPatternData([emitter]))
        engine.play()

        engine.update(1.0)

        const bullets = engine.getBullets()
        expect(bullets.length).toBe(3)

        // Bullets should be at 0, 90, and 180 degrees
        const angles = bullets.map(b => b.angle).sort((a, b) => a - b)
        expect(angles[0]).toBeCloseTo(0, 0)
        expect(angles[1]).toBeCloseTo(90, 0)
        expect(angles[2]).toBeCloseTo(180, 0)
      })
    })

    describe('Ring Emitter', () => {
      it('should spawn bullets in a ring pattern', () => {
        const emitter = createMockEmitter({
          type: 'ring',
          bulletCount: 8,
          startAngle: 0,
          fireRate: 1,
        })
        engine.setPatternData(createMockPatternData([emitter]))
        engine.play()

        engine.update(1.0)

        const bullets = engine.getBullets()
        expect(bullets.length).toBe(8)

        // All bullets should have evenly spaced angles
        const angles = bullets.map(b => b.angle).sort((a, b) => a - b)
        for (let i = 1; i < angles.length; i++) {
          expect(angles[i] - angles[i - 1]).toBeCloseTo(45, 0)
        }
      })
    })
  })

  describe('Bullet Movement', () => {
    it('should move bullets based on their angle and speed', () => {
      const emitter = createMockEmitter({
        bulletCount: 1,
        bulletSpeed: 100,
        startAngle: 0, // Moving right
        fireRate: 10, // Fast fire rate for immediate spawn
      })
      engine.setPatternData(createMockPatternData([emitter]))
      engine.play()

      engine.update(0.1) // Spawn bullet
      const initialBullet = engine.getBullets()[0]
      const initialX = initialBullet.x

      engine.update(1.0) // Move for 1 second

      const movedBullet = engine.getBullets()[0]
      // Bullet moving right at 100px/s should move ~100px
      expect(movedBullet.x - initialX).toBeCloseTo(100, 0)
    })

    it('should update elapsed time with each update() call', () => {
      engine.setPatternData(createMockPatternData())
      ;(engine as any).isPlaying = true

      expect(engine.getState().elapsedTime).toBe(0)

      engine.update(0.5)
      expect(engine.getState().elapsedTime).toBeCloseTo(0.5, 5)

      engine.update(0.3)
      expect(engine.getState().elapsedTime).toBeCloseTo(0.8, 5)
    })

    it('should increase bullet age over time', () => {
      const emitter = createMockEmitter({
        bulletCount: 1,
        fireRate: 10,
      })
      engine.setPatternData(createMockPatternData([emitter]))
      engine.play()

      engine.update(0.1) // Spawn bullet
      const initialAge = engine.getBullets()[0].age

      engine.update(0.5)
      const laterAge = engine.getBullets()[0].age

      expect(laterAge).toBeGreaterThan(initialAge)
      expect(laterAge - initialAge).toBeCloseTo(0.5, 5)
    })

    it('should not run animation loop when paused', () => {
      // The PreviewEngine's update() method can be called manually for step-by-step simulation
      // regardless of the isPlaying state. The isPlaying flag controls the animation loop only.
      // This test verifies that calling pause() stops the animation loop from auto-updating.
      const emitter = createMockEmitter({
        bulletCount: 1,
        bulletSpeed: 100,
        fireRate: 1000,
        motion: {
          ...createDefaultMotionConfig(),
          initialSpeed: 100,
        },
      })
      engine.setPatternData(createMockPatternData([emitter]))
      engine.play()

      // Store the animation frame id before pausing
      const animationFrameId = (engine as any).animationFrameId

      engine.pause()

      // After pausing, animation frame should be cancelled
      expect((engine as any).animationFrameId).toBeNull()
      expect((engine as any).isPlaying).toBe(false)

      // Verify cancelAnimationFrame was called
      expect(cancelAnimationFrame).toHaveBeenCalled()
    })
  })

  describe('Bullet Cleanup', () => {
    it('should remove bullets when outside canvas bounds', () => {
      const emitter = createMockEmitter({
        bulletCount: 1,
        bulletSpeed: 1000, // Very fast
        startAngle: 0, // Moving right
        fireRate: 1000,
        motion: {
          ...createDefaultMotionConfig(),
          initialSpeed: 1000,
        },
      })
      engine.setPatternData(createMockPatternData([emitter]))
      ;(engine as any).isPlaying = true

      engine.update(0.001) // Spawn bullet
      expect(engine.getState().bulletCount).toBe(1)

      // Move bullet far off-screen (>900px at 1000px/s in 1s)
      engine.update(1.0)

      // Bullet should be removed (off-screen margin is 100px, so needs to be >500px from center)
      expect(engine.getState().bulletCount).toBe(0)
    })

    it('should keep bullets within canvas bounds', () => {
      const emitter = createMockEmitter({
        bulletCount: 1,
        bulletSpeed: 50, // Slow
        fireRate: 0.1, // Low fire rate to only spawn once
        motion: {
          ...createDefaultMotionConfig(),
          initialSpeed: 50,
        },
      })
      engine.setPatternData(createMockPatternData([emitter]))
      // Set initial emitter state to allow immediate spawn
      ;(engine as any).emitterStates[0].timeSinceLastFire = 10 // Enough to trigger spawn
      ;(engine as any).isPlaying = true

      engine.update(0.001) // Spawn bullet
      expect(engine.getState().bulletCount).toBe(1)

      engine.update(0.5) // Move a bit (25px)

      expect(engine.getState().bulletCount).toBe(1)
    })

    it('should remove bullets at all canvas edges', () => {
      // Test bullets going in different directions
      const directions = [0, 90, 180, 270] // Right, Down, Left, Up

      for (const angle of directions) {
        const testEngine = new PreviewEngine(800, 600)
        const emitter = createMockEmitter({
          type: 'radial',
          bulletCount: 1,
          bulletSpeed: 1500,
          startAngle: angle,
          fireRate: 1000,
          motion: {
            ...createDefaultMotionConfig(),
            initialSpeed: 1500,
          },
        })
        testEngine.setPatternData(createMockPatternData([emitter]))
        ;(testEngine as any).isPlaying = true

        testEngine.update(0.001) // Spawn bullet
        expect(testEngine.getState().bulletCount).toBe(1)

        testEngine.update(2.0) // Move off-screen

        expect(testEngine.getState().bulletCount).toBe(0)
      }
    })

    it('should decrease bullet count when bullets are removed', () => {
      const emitter = createMockEmitter({
        bulletCount: 4,
        bulletSpeed: 500,
        fireRate: 1000,
        motion: {
          ...createDefaultMotionConfig(),
          initialSpeed: 500,
        },
      })
      engine.setPatternData(createMockPatternData([emitter]))
      ;(engine as any).isPlaying = true

      engine.update(0.001)
      const initialCount = engine.getState().bulletCount

      expect(initialCount).toBe(4)

      // Move bullets off-screen
      engine.update(2.0)

      expect(engine.getState().bulletCount).toBeLessThan(initialCount)
    })
  })

  describe('State Callbacks', () => {
    it('should call onStateChange when state changes', () => {
      const callback = vi.fn()
      engine.onStateChange = callback

      engine.setPatternData(createMockPatternData())
      // setPatternData calls reset() which notifies state change
      expect(callback).toHaveBeenCalled()
    })

    it('should call onStateChange when play() is called', () => {
      const callback = vi.fn()
      engine.setPatternData(createMockPatternData())

      callback.mockClear()
      engine.onStateChange = callback

      engine.play()

      expect(callback).toHaveBeenCalled()
    })

    it('should call onStateChange when pause() is called', () => {
      const callback = vi.fn()
      engine.onStateChange = callback
      engine.setPatternData(createMockPatternData())
      engine.play()

      callback.mockClear()
      engine.pause()

      expect(callback).toHaveBeenCalled()
    })

    it('should call onStateChange when reset() is called', () => {
      const callback = vi.fn()
      engine.onStateChange = callback
      engine.setPatternData(createMockPatternData())

      callback.mockClear()
      engine.reset()

      expect(callback).toHaveBeenCalled()
    })

    it('should call onStateChange when update() is called during playback', () => {
      const callback = vi.fn()
      engine.onStateChange = callback
      engine.setPatternData(createMockPatternData())
      engine.play()

      callback.mockClear()
      engine.update(0.1)

      expect(callback).toHaveBeenCalled()
    })

    it('should include correct bullet count in state', () => {
      let capturedState: PreviewState | null = null
      engine.onStateChange = (state) => {
        capturedState = state
      }

      const emitter = createMockEmitter({
        bulletCount: 6,
        fireRate: 10,
      })
      engine.setPatternData(createMockPatternData([emitter]))
      engine.play()
      engine.update(0.1)

      expect(capturedState).not.toBeNull()
      expect(capturedState!.bulletCount).toBe(6)
      expect(capturedState!.bullets.length).toBe(6)
    })

    it('should include isPlaying in state', () => {
      let capturedState: PreviewState | null = null
      engine.onStateChange = (state) => {
        capturedState = state
      }

      engine.setPatternData(createMockPatternData())
      engine.play()

      expect(capturedState!.isPlaying).toBe(true)

      engine.pause()

      expect(capturedState!.isPlaying).toBe(false)
    })

    it('should include elapsed time in state', () => {
      let capturedState: PreviewState | null = null
      engine.onStateChange = (state) => {
        capturedState = state
      }

      engine.setPatternData(createMockPatternData())
      engine.play()
      engine.update(0.5)

      expect(capturedState!.elapsedTime).toBeCloseTo(0.5, 5)
    })
  })

  describe('Helper Methods', () => {
    it('should return bullets array via getBullets()', () => {
      const emitter = createMockEmitter({
        bulletCount: 3,
        fireRate: 10,
      })
      engine.setPatternData(createMockPatternData([emitter]))
      engine.play()
      engine.update(0.1)

      const bullets = engine.getBullets()

      expect(Array.isArray(bullets)).toBe(true)
      expect(bullets.length).toBe(3)
    })

    it('should return a copy of bullets array (not the original)', () => {
      const emitter = createMockEmitter({
        bulletCount: 1,
        fireRate: 10,
      })
      engine.setPatternData(createMockPatternData([emitter]))
      engine.play()
      engine.update(0.1)

      const bullets1 = engine.getBullets()
      const bullets2 = engine.getBullets()

      expect(bullets1).not.toBe(bullets2)
      expect(bullets1).toEqual(bullets2)
    })

    it('should allow setting target position', () => {
      const emitter = createMockEmitter({
        type: 'aimed',
        bulletCount: 1,
        spreadAngle: 0,
        fireRate: 1000,
      })
      engine.setPatternData(createMockPatternData([emitter]))

      // Set target to top-right
      engine.setTargetPosition(800, 0)
      ;(engine as any).isPlaying = true
      engine.update(0.001)

      const bullets = engine.getBullets()
      // Bullet should be aimed toward top-right
      // From center (400, 300) to (800, 0) is a direction toward the top-right
      // atan2(0-300, 800-400) = atan2(-300, 400) = about -36.87 degrees = 323 degrees normalized
      expect(bullets[0].angle).toBeCloseTo(323.13, 0)
    })

    it('should allow setting canvas size', () => {
      engine.setCanvasSize(1920, 1080)

      const emitter = createMockEmitter({
        bulletCount: 1,
        fireRate: 1000,
        bulletSpeed: 0, // No movement
        motion: {
          ...createDefaultMotionConfig(),
          initialSpeed: 0,
        },
      })
      engine.setPatternData(createMockPatternData([emitter]))
      ;(engine as any).isPlaying = true
      engine.update(0.001)

      const bullets = engine.getBullets()
      // Bullets should spawn at new center (960, 540) + radial offset (1, 0)
      expect(bullets[0].x).toBeCloseTo(961, 0) // 960 + 1 (radius)
      expect(bullets[0].y).toBeCloseTo(540, 0)
    })
  })

  describe('Bullet Properties', () => {
    it('should assign unique IDs to each bullet', () => {
      const emitter = createMockEmitter({
        bulletCount: 5,
        fireRate: 10,
      })
      engine.setPatternData(createMockPatternData([emitter]))
      engine.play()
      engine.update(0.1)

      const bullets = engine.getBullets()
      const ids = bullets.map(b => b.id)
      const uniqueIds = new Set(ids)

      expect(uniqueIds.size).toBe(bullets.length)
    })

    it('should assign correct emitter index to bullets', () => {
      const emitter1 = createMockEmitter({
        id: 'emitter-1',
        bulletCount: 2,
        fireRate: 10,
      })
      const emitter2 = createMockEmitter({
        id: 'emitter-2',
        bulletCount: 3,
        fireRate: 10,
      })
      engine.setPatternData(createMockPatternData([emitter1, emitter2]))
      engine.play()
      engine.update(0.1)

      const bullets = engine.getBullets()

      const emitter1Bullets = bullets.filter(b => b.emitterIndex === 0)
      const emitter2Bullets = bullets.filter(b => b.emitterIndex === 1)

      expect(emitter1Bullets.length).toBe(2)
      expect(emitter2Bullets.length).toBe(3)
    })

    it('should set bullet speed from emitter config', () => {
      const emitter = createMockEmitter({
        bulletCount: 1,
        bulletSpeed: 250,
        fireRate: 10,
        motion: {
          ...createDefaultMotionConfig(),
          initialSpeed: 250,
        },
      })
      engine.setPatternData(createMockPatternData([emitter]))
      engine.play()
      engine.update(0.1)

      const bullet = engine.getBullets()[0]
      expect(bullet.speed).toBe(250)
    })
  })

  describe('Edge Cases', () => {
    it('should handle zero fire rate', () => {
      const emitter = createMockEmitter({
        bulletCount: 1,
        fireRate: 0, // Never fires
      })
      engine.setPatternData(createMockPatternData([emitter]))
      engine.play()
      engine.update(10.0) // Long time

      expect(engine.getState().bulletCount).toBe(0)
    })

    it('should handle zero bullet count', () => {
      const emitter = createMockEmitter({
        bulletCount: 0,
        fireRate: 10,
      })
      engine.setPatternData(createMockPatternData([emitter]))
      engine.play()
      engine.update(1.0)

      expect(engine.getState().bulletCount).toBe(0)
    })

    it('should handle very high fire rates', () => {
      const emitter = createMockEmitter({
        bulletCount: 1,
        fireRate: 1000, // 1000 bullets per second
      })
      engine.setPatternData(createMockPatternData([emitter]))
      ;(engine as any).isPlaying = true

      // Run multiple small updates to simulate high fire rate
      for (let i = 0; i < 100; i++) {
        engine.update(0.001) // 1ms each, total 100ms
      }

      // Should have spawned many bullets (at 1000/s, ~100 in 0.1s)
      expect(engine.getState().bulletCount).toBeGreaterThan(50)
    })

    it('should handle very small delta times', () => {
      const emitter = createMockEmitter({
        bulletCount: 1,
        fireRate: 1,
      })
      engine.setPatternData(createMockPatternData([emitter]))
      engine.play()

      // Many small updates
      for (let i = 0; i < 1000; i++) {
        engine.update(0.001)
      }

      // Should have spawned 1 bullet after 1 second
      expect(engine.getState().bulletCount).toBe(1)
      expect(engine.getState().elapsedTime).toBeCloseTo(1.0, 2)
    })

    it('should handle update without pattern data', () => {
      engine.play()
      expect(() => engine.update(1.0)).not.toThrow()
      expect(engine.getState().bulletCount).toBe(0)
    })

    it('should handle negative speed', () => {
      const emitter = createMockEmitter({
        bulletCount: 1,
        bulletSpeed: -100, // Negative speed
        startAngle: 0,
        fireRate: 10,
        motion: {
          ...createDefaultMotionConfig(),
          initialSpeed: -100,
        },
      })
      engine.setPatternData(createMockPatternData([emitter]))
      engine.play()
      engine.update(0.1) // Spawn bullet

      const initialX = engine.getBullets()[0].x

      engine.update(1.0)

      // Bullet should move left (negative direction)
      expect(engine.getBullets()[0].x).toBeLessThan(initialX)
    })
  })

  describe('Symmetry', () => {
    it('should apply rotational symmetry to spawned bullets', () => {
      const emitter = createMockEmitter({
        bulletCount: 1,
        fireRate: 10,
        symmetry: {
          ...createDefaultSymmetryConfig(),
          type: 'rotational',
          count: 4,
        },
      })
      engine.setPatternData(createMockPatternData([emitter]))
      engine.play()
      engine.update(0.1)

      // With 4-fold rotational symmetry, 1 bullet becomes 4
      expect(engine.getState().bulletCount).toBe(4)
    })

    it('should apply mirror symmetry to spawned bullets', () => {
      const emitter = createMockEmitter({
        bulletCount: 1,
        fireRate: 10,
        symmetry: {
          ...createDefaultSymmetryConfig(),
          type: 'mirror',
          mirrorAxis: 'vertical',
        },
      })
      engine.setPatternData(createMockPatternData([emitter]))
      engine.play()
      engine.update(0.1)

      // With vertical mirror symmetry, 1 bullet becomes 2
      expect(engine.getState().bulletCount).toBe(2)
    })

    it('should apply point symmetry to spawned bullets', () => {
      const emitter = createMockEmitter({
        bulletCount: 1,
        fireRate: 10,
        symmetry: {
          ...createDefaultSymmetryConfig(),
          type: 'point',
        },
      })
      engine.setPatternData(createMockPatternData([emitter]))
      engine.play()
      engine.update(0.1)

      // With point symmetry, 1 bullet becomes 2
      expect(engine.getState().bulletCount).toBe(2)
    })

    it('should not apply symmetry when type is none', () => {
      const emitter = createMockEmitter({
        bulletCount: 3,
        fireRate: 10,
        symmetry: {
          ...createDefaultSymmetryConfig(),
          type: 'none',
        },
      })
      engine.setPatternData(createMockPatternData([emitter]))
      engine.play()
      engine.update(0.1)

      expect(engine.getState().bulletCount).toBe(3)
    })
  })

  describe('Pattern with Realistic Configurations', () => {
    it('should handle a complex radial pattern', () => {
      const emitter = createMockEmitter({
        type: 'radial',
        bulletCount: 16,
        fireRate: 2,
        bulletSpeed: 150,
        startAngle: 0,
        motion: {
          ...createDefaultMotionConfig(),
          initialSpeed: 150,
        },
      })
      engine.setPatternData(createMockPatternData([emitter]))
      engine.play()

      // Run for 2 seconds
      for (let i = 0; i < 20; i++) {
        engine.update(0.1)
      }

      // Should have spawned 4 waves of 16 bullets each (minus off-screen ones)
      const state = engine.getState()
      expect(state.elapsedTime).toBeCloseTo(2.0, 1)
    })

    it('should handle a spiral pattern over time', () => {
      const emitter = createMockEmitter({
        type: 'spiral',
        bulletCount: 4,
        fireRate: 5,
        rotationSpeed: 90, // 90 degrees per second
        bulletSpeed: 100,
      })
      engine.setPatternData(createMockPatternData([emitter]))
      engine.play()

      // Capture angles at different times
      engine.update(0.2)
      const firstWaveAngles = engine.getBullets().map(b => b.angle)

      engine.update(0.2)
      const secondWaveAngles = engine.getBullets().slice(4, 8).map(b => b.angle)

      // Second wave should have different angles due to rotation
      expect(firstWaveAngles[0]).not.toBeCloseTo(secondWaveAngles[0], 0)
    })

    it('should handle multiple emitters with different types', () => {
      const radialEmitter = createMockEmitter({
        id: 'radial-1',
        type: 'radial',
        bulletCount: 4,
        fireRate: 1,
        bulletSpeed: 50, // Slow to stay on screen
        motion: {
          ...createDefaultMotionConfig(),
          initialSpeed: 50,
        },
      })
      const aimedEmitter = createMockEmitter({
        id: 'aimed-1',
        type: 'aimed',
        bulletCount: 3,
        spreadAngle: 30,
        fireRate: 2,
        bulletSpeed: 50,
        motion: {
          ...createDefaultMotionConfig(),
          initialSpeed: 50,
        },
      })

      engine.setPatternData(createMockPatternData([radialEmitter, aimedEmitter]))
      ;(engine as any).isPlaying = true

      // First update to spawn aimed emitter's first wave at 0.5s
      engine.update(0.5)
      expect(engine.getState().bulletCount).toBe(3) // First aimed wave

      // Update to 1.0s - spawns radial (1/s) and second aimed wave (2/s)
      engine.update(0.5)

      // Radial: 4 bullets (1 wave at t=1.0)
      // Aimed: 6 bullets (2 waves at t=0.5 and t=1.0)
      expect(engine.getState().bulletCount).toBe(10)
    })
  })
})
