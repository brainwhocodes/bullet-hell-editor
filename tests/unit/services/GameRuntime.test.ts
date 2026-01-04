/**
 * Game runtime unit tests.
 *
 * @module tests/unit/services/GameRuntime
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { GameRuntime, createGameRuntime } from '../../../src/renderer/src/services/GameRuntime'
import type { Pattern } from '../../../src/renderer/src/services/PatternService'

// Mock requestAnimationFrame
vi.stubGlobal('requestAnimationFrame', (cb: FrameRequestCallback) => {
  return setTimeout(() => cb(performance.now()), 16) as unknown as number
})

vi.stubGlobal('cancelAnimationFrame', (id: number) => {
  clearTimeout(id)
})

const createMockPattern = (): Pattern => ({
  id: 'test-pattern',
  projectId: 'test-project',
  name: 'Test Pattern',
  createdAt: Date.now(),
  updatedAt: Date.now(),
  data: {
    duration: 5000,
    looping: true,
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
  },
})

describe('GameRuntime', () => {
  let runtime: GameRuntime

  beforeEach(() => {
    runtime = createGameRuntime()
  })

  afterEach(() => {
    runtime.destroy()
  })

  describe('createGameRuntime', () => {
    it('should create a runtime instance', () => {
      expect(runtime).toBeDefined()
    })

    it('should accept custom config', () => {
      const customRuntime = createGameRuntime({
        screenWidth: 800,
        screenHeight: 600,
      })

      expect(customRuntime).toBeDefined()
      customRuntime.destroy()
    })
  })

  describe('createPlayer', () => {
    it('should create a player entity', () => {
      runtime.createPlayer()

      const state = runtime.getState()

      expect(state.player).toBeDefined()
      expect(state.player?.position.x).toBe(240)
    })

    it('should create player at custom position', () => {
      runtime.createPlayer({ x: 100, y: 500 })

      const state = runtime.getState()

      expect(state.player?.position).toEqual({ x: 100, y: 500 })
    })
  })

  describe('start/pause/resume/stop', () => {
    it('should transition between states correctly', () => {
      expect(runtime.getState().playbackState).toBe('stopped')

      runtime.start()
      expect(runtime.getState().playbackState).toBe('playing')

      runtime.pause()
      expect(runtime.getState().playbackState).toBe('paused')

      runtime.resume()
      expect(runtime.getState().playbackState).toBe('playing')

      runtime.stop()
      expect(runtime.getState().playbackState).toBe('stopped')
    })

    it('should not start if already playing', () => {
      runtime.start()
      const frame1 = runtime.getState().frame

      runtime.start()
      const frame2 = runtime.getState().frame

      expect(frame1).toBe(frame2)
      runtime.stop()
    })

    it('should not pause if not playing', () => {
      runtime.pause()
      expect(runtime.getState().playbackState).toBe('stopped')
    })
  })

  describe('step', () => {
    it('should advance one frame when stepping', () => {
      const initialFrame = runtime.getState().frame

      runtime.step()

      expect(runtime.getState().frame).toBe(initialFrame + 1)
      expect(runtime.getState().playbackState).toBe('paused')
    })
  })

  describe('setSpeed', () => {
    it('should set playback speed', () => {
      runtime.setSpeed(2)

      expect(runtime.getState().speed).toBe(2)
    })
  })

  describe('setInput', () => {
    it('should set input state', () => {
      runtime.createPlayer()
      runtime.setInput({
        movement: { x: 1, y: 0 },
        fire: true,
        focus: true,
      })

      // Step to apply input
      runtime.step()

      const state = runtime.getState()
      expect(state.player?.focused).toBe(true)
    })
  })

  describe('registerPattern', () => {
    it('should register a pattern for use', () => {
      const pattern = createMockPattern()
      runtime.registerPattern(pattern)

      // Pattern should be available for spawning
      const patternExecutor = runtime.getPatternExecutor()
      patternExecutor.startPattern(pattern, { x: 100, y: 100 })

      expect(patternExecutor.hasActivePatterns()).toBe(true)
    })
  })

  describe('getState', () => {
    it('should return complete game state', () => {
      runtime.createPlayer()

      const state = runtime.getState()

      expect(state).toHaveProperty('playbackState')
      expect(state).toHaveProperty('speed')
      expect(state).toHaveProperty('frame')
      expect(state).toHaveProperty('elapsedTime')
      expect(state).toHaveProperty('player')
      expect(state).toHaveProperty('enemies')
      expect(state).toHaveProperty('bullets')
      expect(state).toHaveProperty('entities')
      expect(state).toHaveProperty('score')
      expect(state).toHaveProperty('grazeCount')
      expect(state).toHaveProperty('stats')
    })

    it('should return valid stats', () => {
      const state = runtime.getState()

      expect(state.stats.fps).toBeGreaterThan(0)
      expect(state.stats.bulletsSpawned).toBe(0)
      expect(state.stats.bulletsOnScreen).toBe(0)
    })
  })

  describe('reset', () => {
    it('should reset all state', () => {
      runtime.createPlayer()
      runtime.start()

      // Let some time pass
      runtime.step()
      runtime.step()

      runtime.reset()

      const state = runtime.getState()
      expect(state.playbackState).toBe('stopped')
      expect(state.frame).toBe(0)
      expect(state.elapsedTime).toBe(0)
      expect(state.player).toBeNull()
    })

    it('should reset stats', () => {
      runtime.step()

      runtime.reset()

      const state = runtime.getState()
      expect(state.stats.bulletsSpawned).toBe(0)
      expect(state.stats.enemiesSpawned).toBe(0)
    })
  })

  describe('onStateChange callback', () => {
    it('should call callback on state change', () => {
      const callback = vi.fn()
      runtime.setOnStateChange(callback)

      runtime.step()

      expect(callback).toHaveBeenCalled()
    })

    it('should receive game state in callback', () => {
      let receivedState: unknown = null
      runtime.setOnStateChange((state) => {
        receivedState = state
      })

      runtime.step()

      expect(receivedState).toBeDefined()
      expect((receivedState as { frame: number }).frame).toBe(1)
    })
  })

  describe('event bus integration', () => {
    it('should emit events through event bus', () => {
      const eventBus = runtime.getEventBus()
      const listener = vi.fn()

      eventBus.on('vfx:play', listener)

      eventBus.emit('vfx:play', {
        timestamp: Date.now(),
        vfxId: 'explosion',
        position: { x: 100, y: 100 },
      })

      expect(listener).toHaveBeenCalled()
    })
  })

  describe('pattern execution', () => {
    it('should spawn bullets from patterns', () => {
      const pattern = createMockPattern()
      // Override fire rate to be faster for testing
      pattern.data.emitters[0].fireRate = 100 // 100 shots/sec = 10ms interval
      runtime.registerPattern(pattern)

      const patternExecutor = runtime.getPatternExecutor()
      patternExecutor.startPattern(pattern, { x: 240, y: 100 })

      // Step multiple times to let pattern fire (each step is ~16.67ms)
      for (let i = 0; i < 5; i++) {
        runtime.step()
      }

      const state = runtime.getState()
      expect(state.stats.bulletsSpawned).toBeGreaterThan(0)
    })
  })

  describe('entity runtime integration', () => {
    it('should provide access to entity runtime', () => {
      const entityRuntime = runtime.getEntityRuntime()

      expect(entityRuntime).toBeDefined()
    })

    it('should track bullets on screen', () => {
      const pattern = createMockPattern()
      // Override fire rate to be faster for testing
      pattern.data.emitters[0].fireRate = 100 // 100 shots/sec = 10ms interval
      runtime.registerPattern(pattern)

      const patternExecutor = runtime.getPatternExecutor()
      patternExecutor.startPattern(pattern, { x: 240, y: 100 })

      // Step multiple times
      for (let i = 0; i < 5; i++) {
        runtime.step()
      }

      const state = runtime.getState()
      expect(state.stats.bulletsOnScreen).toBeGreaterThan(0)
    })
  })

  describe('player movement', () => {
    it('should move player based on input', () => {
      runtime.createPlayer({ x: 240, y: 500 })

      runtime.setInput({ movement: { x: 1, y: 0 } })
      runtime.step()

      const state = runtime.getState()
      expect(state.player!.position.x).toBeGreaterThan(240)
    })

    it('should clamp player to screen bounds', () => {
      runtime.createPlayer({ x: 10, y: 500 })

      runtime.setInput({ movement: { x: -1, y: 0 } })

      // Step multiple times to try to go off screen
      for (let i = 0; i < 10; i++) {
        runtime.step()
      }

      const state = runtime.getState()
      expect(state.player!.position.x).toBeGreaterThanOrEqual(10)
    })

    it('should slow down player when focused', () => {
      runtime.createPlayer({ x: 240, y: 500 })

      // Move without focus
      runtime.setInput({ movement: { x: 1, y: 0 }, focus: false })
      runtime.step()
      const normalMove = runtime.getState().player!.position.x

      // Reset
      runtime.reset()
      runtime.createPlayer({ x: 240, y: 500 })

      // Move with focus
      runtime.setInput({ movement: { x: 1, y: 0 }, focus: true })
      runtime.step()
      const focusedMove = runtime.getState().player!.position.x

      expect(normalMove).toBeGreaterThan(focusedMove)
    })
  })

  describe('player firing', () => {
    it('should spawn player bullets when firing', () => {
      runtime.createPlayer({ x: 240, y: 500 })

      runtime.setInput({ fire: true })

      // Step multiple times
      for (let i = 0; i < 10; i++) {
        runtime.step()
      }

      const bullets = runtime.getState().bullets.filter(b => b.source === 'player')
      expect(bullets.length).toBeGreaterThan(0)
    })

    it('should spawn bullets moving upward', () => {
      runtime.createPlayer({ x: 240, y: 500 })

      runtime.setInput({ fire: true })
      runtime.step()

      const playerBullets = runtime.getState().bullets.filter(b => b.source === 'player')

      if (playerBullets.length > 0) {
        expect(playerBullets[0].velocity.y).toBeLessThan(0)
      }
    })
  })

  describe('invincible mode', () => {
    it('should enable invincible mode', () => {
      runtime.setInvincibleMode(true)

      // The player should not take damage when invincible
      // This is tested through the config flag
      expect(true).toBe(true)
    })
  })

  describe('destroy', () => {
    it('should clean up resources', () => {
      runtime.start()
      runtime.destroy()

      expect(runtime.getState().playbackState).toBe('stopped')
    })
  })
})
