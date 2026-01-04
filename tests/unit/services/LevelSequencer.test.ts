/**
 * Level sequencer unit tests.
 *
 * @module tests/unit/services/LevelSequencer
 */

import { describe, it, expect, beforeEach, vi } from 'vitest'
import { LevelSequencer } from '../../../src/renderer/src/services/LevelSequencer'
import type { Level, LevelConfig, LevelWave } from '../../../src/renderer/src/types/level'
import { EventBus } from '../../../src/renderer/src/services/EventBus'

const createMockWave = (id: string, waveNumber: number): LevelWave => ({
  id,
  name: `Wave ${waveNumber}`,
  waveNumber,
  startDelay: 0,
  spawns: [
    {
      id: `${id}-spawn-1`,
      enemyId: 'enemy-basic',
      spawnPointId: 'spawn-top-center',
      customX: 50,
      customY: 10,
      delay: 0,
      formation: 'single',
      count: 1,
      spacing: 50,
    },
  ],
  trigger: 'auto',
  timerValue: 0,
  clearPercentage: 100,
  bossPhaseNumber: 1,
})

const createMockLevel = (overrides: Partial<LevelConfig> = {}): Level => ({
  id: 'test-level',
  projectId: 'test-project',
  name: 'Test Level',
  sortOrder: 0,
  createdAt: Date.now(),
  updatedAt: Date.now(),
  config: {
    id: 'test-level',
    name: 'Test Level',
    description: 'A test level',
    difficulty: 5,
    duration: 0,
    spawnPoints: [
      { id: 'spawn-top-center', x: 50, y: 5, name: 'Top Center' },
      { id: 'spawn-top-left', x: 20, y: 5, name: 'Top Left' },
    ],
    waves: [createMockWave('wave-1', 1)],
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
    ...overrides,
  },
})

describe('LevelSequencer', () => {
  let sequencer: LevelSequencer
  let eventBus: EventBus

  beforeEach(() => {
    eventBus = new EventBus()
    sequencer = new LevelSequencer(eventBus)
    sequencer.setScreenDimensions(480, 640)
  })

  describe('loadLevel', () => {
    it('should load a level', () => {
      const level = createMockLevel()
      sequencer.loadLevel(level)

      expect(sequencer.getLevel()).toBe(level)
      expect(sequencer.getState()).toBe('idle')
    })

    it('should reset state when loading a level', () => {
      const level1 = createMockLevel()
      sequencer.loadLevel(level1)
      sequencer.start()

      const level2 = createMockLevel({ name: 'Level 2' })
      sequencer.loadLevel(level2)

      expect(sequencer.getState()).toBe('idle')
      expect(sequencer.getCurrentWaveIndex()).toBe(-1)
    })
  })

  describe('start', () => {
    it('should start level execution', () => {
      const level = createMockLevel()
      sequencer.loadLevel(level)
      sequencer.start()

      expect(sequencer.getState()).toBe('playing')
    })

    it('should emit level:start event', () => {
      const listener = vi.fn()
      eventBus.on('level:start', listener)

      const level = createMockLevel()
      sequencer.loadLevel(level)
      sequencer.start()

      expect(listener).toHaveBeenCalled()
    })

    it('should emit audio:play when music is configured', () => {
      const listener = vi.fn()
      eventBus.on('audio:play', listener)

      const level = createMockLevel({ musicId: 'bgm-level1' })
      sequencer.loadLevel(level)
      sequencer.start()

      expect(listener).toHaveBeenCalled()
    })
  })

  describe('pause/resume', () => {
    it('should pause and resume level', () => {
      const level = createMockLevel()
      sequencer.loadLevel(level)
      sequencer.start()

      sequencer.pause()
      expect(sequencer.getState()).toBe('paused')

      sequencer.resume()
      expect(sequencer.getState()).toBe('playing')
    })

    it('should emit game:pause event', () => {
      const listener = vi.fn()
      eventBus.on('game:pause', listener)

      const level = createMockLevel()
      sequencer.loadLevel(level)
      sequencer.start()
      sequencer.pause()

      expect(listener).toHaveBeenCalled()
    })
  })

  describe('stop', () => {
    it('should stop level execution', () => {
      const level = createMockLevel()
      sequencer.loadLevel(level)
      sequencer.start()

      sequencer.stop()

      expect(sequencer.getState()).toBe('idle')
    })

    it('should emit game:stop event', () => {
      const listener = vi.fn()
      eventBus.on('game:stop', listener)

      const level = createMockLevel()
      sequencer.loadLevel(level)
      sequencer.start()
      sequencer.stop()

      expect(listener).toHaveBeenCalled()
    })
  })

  describe('update', () => {
    it('should not spawn when not playing', () => {
      const level = createMockLevel()
      sequencer.loadLevel(level)

      const spawns = sequencer.update(100)

      expect(spawns).toHaveLength(0)
    })

    it('should spawn enemies from wave', () => {
      const level = createMockLevel({
        waves: [
          {
            id: 'wave-1',
            name: 'Wave 1',
            waveNumber: 1,
            startDelay: 0,
            spawns: [
              {
                id: 'spawn-1',
                enemyId: 'enemy-basic',
                spawnPointId: 'spawn-top-center',
                customX: 50,
                customY: 10,
                delay: 0,
                formation: 'single',
                count: 1,
                spacing: 50,
              },
            ],
            trigger: 'auto',
            timerValue: 0,
            clearPercentage: 100,
            bossPhaseNumber: 1,
          },
        ],
      })

      sequencer.loadLevel(level)
      sequencer.start()

      const spawns = sequencer.update(100)

      expect(spawns.length).toBeGreaterThan(0)
      expect(spawns[0].enemyId).toBe('enemy-basic')
    })

    it('should respect spawn delay', () => {
      const level = createMockLevel({
        waves: [
          {
            id: 'wave-1',
            name: 'Wave 1',
            waveNumber: 1,
            startDelay: 0,
            spawns: [
              {
                id: 'spawn-1',
                enemyId: 'enemy-basic',
                spawnPointId: 'spawn-top-center',
                customX: 50,
                customY: 10,
                delay: 2, // 2 second delay
                formation: 'single',
                count: 1,
                spacing: 50,
              },
            ],
            trigger: 'auto',
            timerValue: 0,
            clearPercentage: 100,
            bossPhaseNumber: 1,
          },
        ],
      })

      sequencer.loadLevel(level)
      sequencer.start()

      // Before delay
      const spawns1 = sequencer.update(1000)
      expect(spawns1).toHaveLength(0)

      // After delay
      const spawns2 = sequencer.update(2000)
      expect(spawns2.length).toBeGreaterThan(0)
    })

    it('should not update when paused', () => {
      const level = createMockLevel()
      sequencer.loadLevel(level)
      sequencer.start()
      sequencer.pause()

      const spawns = sequencer.update(1000)

      expect(spawns).toHaveLength(0)
    })
  })

  describe('formations', () => {
    const createFormationLevel = (
      formation: 'single' | 'line' | 'v-shape' | 'circle' | 'random',
      count: number
    ): Level => createMockLevel({
      waves: [
        {
          id: 'wave-1',
          name: 'Wave 1',
          waveNumber: 1,
          startDelay: 0,
          spawns: [
            {
              id: 'spawn-1',
              enemyId: 'enemy-basic',
              spawnPointId: 'spawn-top-center',
              customX: 50,
              customY: 10,
              delay: 0,
              formation,
              count,
              spacing: 50,
            },
          ],
          trigger: 'auto',
          timerValue: 0,
          clearPercentage: 100,
          bossPhaseNumber: 1,
        },
      ],
    })

    it('should spawn single enemy for single formation', () => {
      const level = createFormationLevel('single', 1)
      sequencer.loadLevel(level)
      sequencer.start()

      const spawns = sequencer.update(100)

      expect(spawns).toHaveLength(1)
    })

    it('should spawn enemies in line formation', () => {
      const level = createFormationLevel('line', 5)
      sequencer.loadLevel(level)
      sequencer.start()

      const spawns = sequencer.update(100)

      expect(spawns).toHaveLength(5)
      // All at same Y position
      const y = spawns[0].position.y
      expect(spawns.every(s => s.position.y === y)).toBe(true)
    })

    it('should spawn enemies in v-shape formation', () => {
      const level = createFormationLevel('v-shape', 5)
      sequencer.loadLevel(level)
      sequencer.start()

      const spawns = sequencer.update(100)

      expect(spawns).toHaveLength(5)
    })

    it('should spawn enemies in circle formation', () => {
      const level = createFormationLevel('circle', 8)
      sequencer.loadLevel(level)
      sequencer.start()

      const spawns = sequencer.update(100)

      expect(spawns).toHaveLength(8)
    })

    it('should spawn enemies in random formation', () => {
      const level = createFormationLevel('random', 3)
      sequencer.loadLevel(level)
      sequencer.start()

      const spawns = sequencer.update(100)

      expect(spawns).toHaveLength(3)
    })
  })

  describe('wave triggers', () => {
    it('should auto-trigger waves', () => {
      const level = createMockLevel({
        waves: [
          {
            id: 'wave-1',
            name: 'Wave 1',
            waveNumber: 1,
            startDelay: 0,
            spawns: [
              {
                id: 'spawn-1',
                enemyId: 'enemy-basic',
                spawnPointId: 'custom',
                customX: 50,
                customY: 10,
                delay: 0,
                formation: 'single',
                count: 1,
                spacing: 50,
              },
            ],
            trigger: 'auto',
            timerValue: 0,
            clearPercentage: 100,
            bossPhaseNumber: 1,
          },
        ],
      })

      sequencer.loadLevel(level)
      sequencer.start()

      const spawns = sequencer.update(100)
      expect(spawns.length).toBeGreaterThan(0)
    })
  })

  describe('notifyEnemyDestroyed', () => {
    it('should add points to score', () => {
      const level = createMockLevel()
      sequencer.loadLevel(level)
      sequencer.start()

      sequencer.notifyEnemyDestroyed('wave-1', 100)

      expect(sequencer.getScore()).toBe(100)
    })

    it('should emit score:add event', () => {
      const listener = vi.fn()
      eventBus.on('score:add', listener)

      const level = createMockLevel()
      sequencer.loadLevel(level)
      sequencer.start()
      sequencer.notifyEnemyDestroyed('wave-1', 100)

      expect(listener).toHaveBeenCalled()
    })
  })

  describe('getProgress', () => {
    it('should return current progress', () => {
      const level = createMockLevel()
      sequencer.loadLevel(level)
      sequencer.start()
      sequencer.update(1000)

      const progress = sequencer.getProgress()

      expect(progress.state).toBe('playing')
      expect(progress.totalWaves).toBe(1)
      expect(progress.elapsedTime).toBe(1000)
    })
  })

  describe('addScore', () => {
    it('should add points directly', () => {
      const level = createMockLevel()
      sequencer.loadLevel(level)
      sequencer.start()

      sequencer.addScore(500)

      expect(sequencer.getScore()).toBe(500)
    })
  })

  describe('reset', () => {
    it('should reset all state', () => {
      const level = createMockLevel()
      sequencer.loadLevel(level)
      sequencer.start()
      sequencer.update(1000)
      sequencer.addScore(500)

      sequencer.reset()

      expect(sequencer.getLevel()).toBeNull()
      expect(sequencer.getState()).toBe('idle')
      expect(sequencer.getScore()).toBe(0)
    })
  })
})
