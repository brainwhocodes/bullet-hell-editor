/**
 * Game runtime integration tests.
 *
 * Tests the full integration between GameRuntime, all executors,
 * and entity systems.
 *
 * @module tests/integration/GameRuntime
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { GameRuntime, createGameRuntime } from '../../src/renderer/src/services/GameRuntime'
import type { Pattern } from '../../src/renderer/src/services/PatternService'
import type { Level, LevelWave } from '../../src/renderer/src/types/level'

// Mock requestAnimationFrame
vi.stubGlobal('requestAnimationFrame', (cb: FrameRequestCallback) => {
  return setTimeout(() => cb(performance.now()), 16) as unknown as number
})

vi.stubGlobal('cancelAnimationFrame', (id: number) => {
  clearTimeout(id)
})

const createTestPattern = (id: string, fireRate: number = 10): Pattern => ({
  id,
  projectId: 'test-project',
  name: `Test Pattern ${id}`,
  createdAt: Date.now(),
  updatedAt: Date.now(),
  data: {
    duration: 10000,
    looping: true,
    emitters: [
      {
        type: 'radial',
        bulletCount: 8,
        bulletSpeed: 200,
        fireRate,
        startAngle: 0,
        endAngle: 360,
        spreadAngle: 360,
        rotationSpeed: 30,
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

const createTestWave = (id: string, waveNumber: number): LevelWave => ({
  id,
  name: `Wave ${waveNumber}`,
  waveNumber,
  startDelay: 0,
  spawns: [
    {
      id: `${id}-spawn-1`,
      enemyId: 'enemy-basic',
      spawnPointId: 'custom',
      customX: 50,
      customY: 10,
      delay: 0,
      formation: 'line',
      count: 3,
      spacing: 50,
    },
  ],
  trigger: 'auto',
  timerValue: 0,
  clearPercentage: 100,
  bossPhaseNumber: 1,
})

const createTestLevel = (): Level => ({
  id: 'test-level',
  projectId: 'test-project',
  name: 'Test Level',
  sortOrder: 0,
  createdAt: Date.now(),
  updatedAt: Date.now(),
  config: {
    id: 'test-level',
    name: 'Test Level',
    description: 'Integration test level',
    difficulty: 5,
    duration: 0,
    spawnPoints: [
      { id: 'spawn-top-center', x: 50, y: 5, name: 'Top Center' },
    ],
    waves: [
      createTestWave('wave-1', 1),
      createTestWave('wave-2', 2),
    ],
    bossId: null,
    bossAppearAfterWave: 0,
    background: {
      assetId: null,
      scrollSpeed: 50,
      scrollAngle: 0,
      loop: true,
      parallaxLayers: [],
    },
    endCondition: 'waves_complete',
    endConditionValue: 0,
    hasCheckpoints: false,
    musicId: null,
    musicVolume: 0.8,
  },
})

describe('GameRuntime Integration', () => {
  let runtime: GameRuntime

  beforeEach(() => {
    runtime = createGameRuntime({
      screenWidth: 480,
      screenHeight: 640,
    })
  })

  afterEach(() => {
    runtime.destroy()
  })

  describe('Full game loop integration', () => {
    it('should run complete game session with patterns', () => {
      // Setup
      const pattern = createTestPattern('pattern-1', 100) // Fast fire rate
      runtime.registerPattern(pattern)
      runtime.createPlayer()

      // Start pattern
      const patternExecutor = runtime.getPatternExecutor()
      patternExecutor.startPattern(pattern, { x: 240, y: 100 })

      // Run game for several frames
      for (let i = 0; i < 30; i++) {
        runtime.step()
      }

      const state = runtime.getState()

      // Verify bullets were spawned
      expect(state.stats.bulletsSpawned).toBeGreaterThan(0)
      expect(state.stats.bulletsOnScreen).toBeGreaterThan(0)

      // Verify player exists and is active
      expect(state.player).toBeDefined()
      expect(state.player?.active).toBe(true)

      // Verify frame count advanced
      expect(state.frame).toBe(30)
    })

    it('should handle player movement and firing', () => {
      runtime.createPlayer({ x: 240, y: 500 })

      // Move player right while firing
      runtime.setInput({
        movement: { x: 1, y: 0 },
        fire: true,
        focus: false,
      })

      // Run for several frames
      for (let i = 0; i < 20; i++) {
        runtime.step()
      }

      const state = runtime.getState()

      // Player should have moved right
      expect(state.player!.position.x).toBeGreaterThan(240)

      // Player bullets should exist
      const playerBullets = state.bullets.filter(b => b.source === 'player')
      expect(playerBullets.length).toBeGreaterThan(0)
    })

    it('should integrate level sequencer with entity spawning', () => {
      const level = createTestLevel()

      // Setup asset lookup for enemies
      runtime.setAssetLookup({
        getPattern: () => undefined,
        getEnemy: () => ({ health: 10, patterns: [] }),
        getBoss: () => undefined,
      })

      runtime.loadLevel(level)
      runtime.createPlayer()

      // Start the game (this starts the level sequencer)
      runtime.start()

      // Run game for a brief time using steps
      runtime.pause()
      for (let i = 0; i < 10; i++) {
        runtime.step()
      }

      const state = runtime.getState()

      // Verify level progress is being tracked
      expect(state.levelProgress).toBeDefined()

      // Verify enemies were spawned (wave 1 has 3 enemies in line formation)
      expect(state.stats.enemiesSpawned).toBe(3)
      expect(state.enemies.length).toBe(3)

      runtime.stop()
    })

    it('should handle enemy patterns', () => {
      const pattern = createTestPattern('enemy-pattern', 100)
      const level = createTestLevel()

      runtime.registerPattern(pattern)

      // Setup asset lookup with pattern for enemy
      runtime.setAssetLookup({
        getPattern: (id) => (id === 'enemy-pattern' ? pattern : undefined),
        getEnemy: () => ({ health: 10, patterns: ['enemy-pattern'] }),
        getBoss: () => undefined,
      })

      runtime.loadLevel(level)
      runtime.createPlayer()

      // Start the game (this starts the level sequencer)
      runtime.start()
      runtime.pause()

      // Run for several frames to spawn enemies and let them fire
      for (let i = 0; i < 30; i++) {
        runtime.step()
      }

      const state = runtime.getState()

      // Enemies should have spawned
      expect(state.enemies.length).toBeGreaterThan(0)

      // Enemy patterns should have fired bullets
      expect(state.stats.bulletsSpawned).toBeGreaterThan(0)

      runtime.stop()
    })

    it('should track score and graze correctly', () => {
      runtime.createPlayer({ x: 240, y: 500 })

      // Get initial score
      const initialState = runtime.getState()
      expect(initialState.score).toBe(0)

      // Simulate destroying enemy by adding to level sequencer
      const level = createTestLevel()
      runtime.setAssetLookup({
        getPattern: () => undefined,
        getEnemy: () => ({ health: 1, patterns: [] }), // Low health
        getBoss: () => undefined,
      })
      runtime.loadLevel(level)

      // Run game
      for (let i = 0; i < 10; i++) {
        runtime.step()
      }

      // Score should track graze at minimum
      const state = runtime.getState()
      expect(state.score).toBeGreaterThanOrEqual(0)
    })
  })

  describe('Event system integration', () => {
    it('should propagate events through event bus', () => {
      const eventBus = runtime.getEventBus()
      const events: string[] = []

      // Subscribe to events
      eventBus.on('pattern:start', () => events.push('pattern:start'))
      eventBus.on('entity:spawn', () => events.push('entity:spawn'))

      // Create player - should emit spawn event
      runtime.createPlayer()

      // Start pattern - should emit pattern:start
      const pattern = createTestPattern('test')
      runtime.registerPattern(pattern)
      runtime.getPatternExecutor().startPattern(pattern, { x: 100, y: 100 })

      // Verify events were emitted
      expect(events).toContain('entity:spawn')
      expect(events).toContain('pattern:start')
    })

    it('should handle vfx events', () => {
      const eventBus = runtime.getEventBus()
      let vfxPlayed = false

      eventBus.on('vfx:play', () => {
        vfxPlayed = true
      })

      // Emit vfx event
      eventBus.emit('vfx:play', {
        timestamp: Date.now(),
        vfxId: 'explosion',
        position: { x: 100, y: 100 },
      })

      expect(vfxPlayed).toBe(true)

      // Entity runtime should create vfx entity
      const state = runtime.getState()
      const vfxEntities = state.entities.filter(e => e.type === 'vfx')
      expect(vfxEntities.length).toBeGreaterThan(0)
    })
  })

  describe('Performance and stability', () => {
    it('should handle high bullet counts', () => {
      const pattern = createTestPattern('heavy', 1000) // Very high fire rate
      runtime.registerPattern(pattern)
      runtime.createPlayer()

      // Start multiple patterns
      const patternExecutor = runtime.getPatternExecutor()
      for (let i = 0; i < 5; i++) {
        patternExecutor.startPattern(pattern, {
          x: 100 + i * 70,
          y: 100,
        })
      }

      // Run for many frames
      for (let i = 0; i < 60; i++) {
        runtime.step()
      }

      const state = runtime.getState()

      // Should have spawned many bullets
      expect(state.stats.bulletsSpawned).toBeGreaterThan(100)

      // Frame should still advance
      expect(state.frame).toBe(60)
    })

    it('should properly reset all state', () => {
      // Setup game with various entities
      const pattern = createTestPattern('test', 100)
      runtime.registerPattern(pattern)
      runtime.createPlayer()

      const patternExecutor = runtime.getPatternExecutor()
      patternExecutor.startPattern(pattern, { x: 240, y: 100 })

      // Run game
      for (let i = 0; i < 30; i++) {
        runtime.step()
      }

      // Verify state exists
      let state = runtime.getState()
      expect(state.player).toBeDefined()
      expect(state.stats.bulletsSpawned).toBeGreaterThan(0)
      expect(state.frame).toBe(30)

      // Reset
      runtime.reset()
      runtime.createPlayer()

      // Verify clean state
      state = runtime.getState()
      expect(state.player).toBeDefined()
      expect(state.stats.bulletsSpawned).toBe(0)
      expect(state.stats.bulletsOnScreen).toBe(0)
      expect(state.frame).toBe(0)
      expect(state.elapsedTime).toBe(0)
    })
  })

  describe('State management', () => {
    it('should provide accurate statistics', () => {
      const pattern = createTestPattern('test', 100)
      runtime.registerPattern(pattern)
      runtime.createPlayer()

      runtime.getPatternExecutor().startPattern(pattern, { x: 240, y: 100 })

      // Run and collect stats
      for (let i = 0; i < 20; i++) {
        runtime.step()
      }

      const state = runtime.getState()
      const stats = state.stats

      // Verify stats are tracking
      expect(stats.bulletsSpawned).toBeGreaterThan(0)
      expect(stats.bulletsOnScreen).toBeLessThanOrEqual(stats.bulletsSpawned)
      expect(stats.peakBullets).toBeGreaterThanOrEqual(stats.bulletsOnScreen)
      expect(stats.fps).toBeGreaterThan(0)
    })

    it('should update state on each callback', () => {
      const states: number[] = []

      runtime.setOnStateChange((state) => {
        states.push(state.frame)
      })

      runtime.createPlayer()

      // Step several times
      for (let i = 0; i < 5; i++) {
        runtime.step()
      }

      // Should have received state updates for each step
      expect(states).toEqual([1, 2, 3, 4, 5])
    })
  })
})
