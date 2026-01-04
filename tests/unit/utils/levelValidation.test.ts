/**
 * Unit tests for level validation utilities.
 */

import { describe, it, expect } from 'vitest'
import {
  validateLevelConfig,
  validateWaveConfig,
  validateEnemySpawn,
  validateSpawnPoint,
  clampLevelConfig,
  clampWaveConfig,
  clampEnemySpawn,
  clampSpawnPoint,
  isValidLevelConfig,
  getLevelStats,
  LEVEL_LIMITS,
  WAVE_LIMITS,
  SPAWN_LIMITS,
  SPAWN_POINT_LIMITS,
} from '../../../src/renderer/src/utils/levelValidation'
import {
  createDefaultLevelConfig,
  createDefaultLevelWave,
  createDefaultEnemySpawn,
  createDefaultSpawnPoint,
} from '../../../src/renderer/src/types/level'

describe('levelValidation', () => {
  describe('validateLevelConfig', () => {
    it('should validate a valid level config', () => {
      const config = createDefaultLevelConfig('test-level')
      const result = validateLevelConfig(config)

      expect(result.valid).toBe(true)
      expect(result.errors).toHaveLength(0)
    })

    it('should error on empty name', () => {
      const config = createDefaultLevelConfig('test-level')
      config.name = ''

      const result = validateLevelConfig(config)

      expect(result.valid).toBe(false)
      expect(result.errors).toContain('Level name cannot be empty')
    })

    it('should error on name exceeding max length', () => {
      const config = createDefaultLevelConfig('test-level')
      config.name = 'a'.repeat(LEVEL_LIMITS.name.maxLength + 1)

      const result = validateLevelConfig(config)

      expect(result.valid).toBe(false)
      expect(result.errors).toContainEqual(
        expect.stringContaining('Level name cannot exceed')
      )
    })

    it('should warn on very long description', () => {
      const config = createDefaultLevelConfig('test-level')
      config.description = 'a'.repeat(LEVEL_LIMITS.description.maxLength + 1)

      const result = validateLevelConfig(config)

      expect(result.warnings).toContainEqual(expect.stringContaining('Description is very long'))
    })

    it('should error on difficulty below minimum', () => {
      const config = createDefaultLevelConfig('test-level')
      config.difficulty = 0

      const result = validateLevelConfig(config)

      expect(result.valid).toBe(false)
      expect(result.errors).toContainEqual(expect.stringContaining('Difficulty must be at least'))
    })

    it('should error on difficulty above maximum', () => {
      const config = createDefaultLevelConfig('test-level')
      config.difficulty = 15

      const result = validateLevelConfig(config)

      expect(result.valid).toBe(false)
      expect(result.errors).toContainEqual(expect.stringContaining('Difficulty cannot exceed'))
    })

    it('should error on no waves', () => {
      const config = createDefaultLevelConfig('test-level')
      config.waves = []

      const result = validateLevelConfig(config)

      expect(result.valid).toBe(false)
      expect(result.errors).toContain('Level must have at least one wave')
    })

    it('should warn on many waves', () => {
      const config = createDefaultLevelConfig('test-level')
      config.waves = Array.from({ length: LEVEL_LIMITS.maxWaves + 1 }, (_, i) =>
        createDefaultLevelWave(`wave-${i}`, i + 1)
      )

      const result = validateLevelConfig(config)

      expect(result.warnings).toContainEqual(expect.stringContaining('Level has many waves'))
    })

    it('should error on boss_defeated condition without boss', () => {
      const config = createDefaultLevelConfig('test-level')
      config.endCondition = 'boss_defeated'
      config.bossId = null

      const result = validateLevelConfig(config)

      expect(result.valid).toBe(false)
      expect(result.errors).toContainEqual(
        expect.stringContaining('no boss is assigned')
      )
    })

    it('should error on timer condition without value', () => {
      const config = createDefaultLevelConfig('test-level')
      config.endCondition = 'timer'
      config.endConditionValue = 0

      const result = validateLevelConfig(config)

      expect(result.valid).toBe(false)
      expect(result.errors).toContainEqual(
        expect.stringContaining('Time-based end condition requires')
      )
    })

    it('should warn on waves without spawns', () => {
      const config = createDefaultLevelConfig('test-level')
      config.waves = [
        { ...createDefaultLevelWave('w1', 1), spawns: [] },
        { ...createDefaultLevelWave('w2', 2), spawns: [] },
      ]

      const result = validateLevelConfig(config)

      expect(result.warnings).toContainEqual(expect.stringContaining('have no enemy spawns'))
    })

    it('should warn on spawns without enemy assigned', () => {
      const config = createDefaultLevelConfig('test-level')
      config.waves[0].spawns = [
        { ...createDefaultEnemySpawn('s1'), enemyId: '' },
        { ...createDefaultEnemySpawn('s2'), enemyId: '' },
      ]

      const result = validateLevelConfig(config)

      expect(result.warnings).toContainEqual(expect.stringContaining('have no enemy assigned'))
    })

    it('should error on invalid music volume', () => {
      const config = createDefaultLevelConfig('test-level')
      config.musicVolume = 1.5

      const result = validateLevelConfig(config)

      expect(result.valid).toBe(false)
      expect(result.errors).toContain('Music volume must be between 0 and 1')
    })
  })

  describe('validateWaveConfig', () => {
    it('should validate a valid wave config', () => {
      const config = createDefaultLevelWave('test-wave', 1)
      const result = validateWaveConfig(config, 0)

      expect(result.valid).toBe(true)
      expect(result.errors).toHaveLength(0)
    })

    it('should error on empty name', () => {
      const config = createDefaultLevelWave('test-wave', 1)
      config.name = ''

      const result = validateWaveConfig(config, 0)

      expect(result.valid).toBe(false)
      expect(result.errors).toContainEqual(expect.stringContaining('Name cannot be empty'))
    })

    it('should error on negative start delay', () => {
      const config = createDefaultLevelWave('test-wave', 1)
      config.startDelay = -5

      const result = validateWaveConfig(config, 0)

      expect(result.valid).toBe(false)
      expect(result.errors).toContainEqual(expect.stringContaining('Start delay cannot be negative'))
    })

    it('should error on timer trigger with zero value', () => {
      const config = createDefaultLevelWave('test-wave', 1)
      config.trigger = 'timer'
      config.timerValue = 0

      const result = validateWaveConfig(config, 0)

      expect(result.valid).toBe(false)
      expect(result.errors).toContainEqual(
        expect.stringContaining('Timer trigger requires a positive value')
      )
    })

    it('should error on invalid clear percentage', () => {
      const config = createDefaultLevelWave('test-wave', 1)
      config.trigger = 'enemies_cleared'
      config.clearPercentage = 150

      const result = validateWaveConfig(config, 0)

      expect(result.valid).toBe(false)
      expect(result.errors).toContainEqual(
        expect.stringContaining('Clear percentage must be between 0 and 100')
      )
    })

    it('should include wave number in error messages', () => {
      const config = createDefaultLevelWave('test-wave', 3)
      config.name = ''

      const result = validateWaveConfig(config, 2)

      expect(result.errors[0]).toMatch(/^Wave 3:/)
    })
  })

  describe('validateEnemySpawn', () => {
    it('should warn on no enemy assigned', () => {
      const spawn = createDefaultEnemySpawn('spawn-1')
      spawn.enemyId = ''

      const result = validateEnemySpawn(spawn, 0, 0)

      expect(result.warnings).toContainEqual(expect.stringContaining('No enemy assigned'))
    })

    it('should error on negative delay', () => {
      const spawn = createDefaultEnemySpawn('spawn-1')
      spawn.delay = -1

      const result = validateEnemySpawn(spawn, 0, 0)

      expect(result.valid).toBe(false)
      expect(result.errors).toContainEqual(expect.stringContaining('Delay cannot be negative'))
    })

    it('should error on formation count below minimum', () => {
      const spawn = createDefaultEnemySpawn('spawn-1')
      spawn.formation = 'line'
      spawn.count = 0

      const result = validateEnemySpawn(spawn, 0, 0)

      expect(result.valid).toBe(false)
      expect(result.errors).toContainEqual(
        expect.stringContaining('Formation count must be at least 1')
      )
    })

    it('should error on invalid custom position', () => {
      const spawn = createDefaultEnemySpawn('spawn-1')
      spawn.spawnPointId = 'custom'
      spawn.customX = 150
      spawn.customY = -10

      const result = validateEnemySpawn(spawn, 0, 0)

      expect(result.valid).toBe(false)
      expect(result.errors).toContainEqual(expect.stringContaining('Custom X must be between'))
      expect(result.errors).toContainEqual(expect.stringContaining('Custom Y must be between'))
    })
  })

  describe('validateSpawnPoint', () => {
    it('should validate a valid spawn point', () => {
      const sp = createDefaultSpawnPoint('sp-1', 50, 10)
      const result = validateSpawnPoint(sp, 0)

      expect(result.valid).toBe(true)
    })

    it('should error on empty name', () => {
      const sp = createDefaultSpawnPoint('sp-1', 50, 10)
      sp.name = ''

      const result = validateSpawnPoint(sp, 0)

      expect(result.valid).toBe(false)
      expect(result.errors).toContainEqual(expect.stringContaining('Name cannot be empty'))
    })

    it('should error on position out of range', () => {
      const sp = createDefaultSpawnPoint('sp-1', 150, -10)

      const result = validateSpawnPoint(sp, 0)

      expect(result.valid).toBe(false)
      expect(result.errors).toContainEqual(expect.stringContaining('X must be between'))
      expect(result.errors).toContainEqual(expect.stringContaining('Y must be between'))
    })
  })

  describe('clampLevelConfig', () => {
    it('should clamp name to max length', () => {
      const config = createDefaultLevelConfig('test-level')
      config.name = 'a'.repeat(100)

      const clamped = clampLevelConfig(config)

      expect(clamped.name.length).toBe(LEVEL_LIMITS.name.maxLength)
    })

    it('should clamp difficulty to valid range', () => {
      const config = createDefaultLevelConfig('test-level')
      config.difficulty = 15

      const clamped = clampLevelConfig(config)

      expect(clamped.difficulty).toBe(LEVEL_LIMITS.difficulty.max)
    })

    it('should clamp music volume', () => {
      const config = createDefaultLevelConfig('test-level')
      config.musicVolume = 1.5

      const clamped = clampLevelConfig(config)

      expect(clamped.musicVolume).toBe(1)
    })

    it('should limit number of waves', () => {
      const config = createDefaultLevelConfig('test-level')
      config.waves = Array.from({ length: 60 }, (_, i) =>
        createDefaultLevelWave(`wave-${i}`, i + 1)
      )

      const clamped = clampLevelConfig(config)

      expect(clamped.waves.length).toBe(LEVEL_LIMITS.maxWaves)
    })
  })

  describe('clampWaveConfig', () => {
    it('should clamp start delay', () => {
      const wave = createDefaultLevelWave('wave-1', 1)
      wave.startDelay = 500

      const clamped = clampWaveConfig(wave, 0)

      expect(clamped.startDelay).toBe(WAVE_LIMITS.startDelay.max)
    })

    it('should set wave number from index', () => {
      const wave = createDefaultLevelWave('wave-1', 1)

      const clamped = clampWaveConfig(wave, 4)

      expect(clamped.waveNumber).toBe(5)
    })
  })

  describe('clampEnemySpawn', () => {
    it('should clamp delay', () => {
      const spawn = createDefaultEnemySpawn('spawn-1')
      spawn.delay = 100

      const clamped = clampEnemySpawn(spawn)

      expect(clamped.delay).toBe(SPAWN_LIMITS.delay.max)
    })

    it('should clamp count', () => {
      const spawn = createDefaultEnemySpawn('spawn-1')
      spawn.count = 100

      const clamped = clampEnemySpawn(spawn)

      expect(clamped.count).toBe(SPAWN_LIMITS.count.max)
    })

    it('should clamp custom position', () => {
      const spawn = createDefaultEnemySpawn('spawn-1')
      spawn.customX = 150
      spawn.customY = -10

      const clamped = clampEnemySpawn(spawn)

      expect(clamped.customX).toBe(100)
      expect(clamped.customY).toBe(0)
    })
  })

  describe('clampSpawnPoint', () => {
    it('should clamp name to max length', () => {
      const sp = createDefaultSpawnPoint('sp-1', 50, 10)
      sp.name = 'a'.repeat(50)

      const clamped = clampSpawnPoint(sp)

      expect(clamped.name.length).toBe(SPAWN_POINT_LIMITS.name.maxLength)
    })

    it('should clamp position', () => {
      const sp = createDefaultSpawnPoint('sp-1', 150, -10)

      const clamped = clampSpawnPoint(sp)

      expect(clamped.x).toBe(100)
      expect(clamped.y).toBe(0)
    })
  })

  describe('isValidLevelConfig', () => {
    it('should return true for valid config', () => {
      const config = createDefaultLevelConfig('test-level')
      expect(isValidLevelConfig(config)).toBe(true)
    })

    it('should return false for invalid config', () => {
      const config = createDefaultLevelConfig('test-level')
      config.name = ''
      expect(isValidLevelConfig(config)).toBe(false)
    })
  })

  describe('getLevelStats', () => {
    it('should calculate basic stats', () => {
      const config = createDefaultLevelConfig('test-level')
      config.waves = [createDefaultLevelWave('w1', 1)]
      config.waves[0].spawns = []

      const stats = getLevelStats(config)

      expect(stats.waveCount).toBe(1)
      expect(stats.totalEnemies).toBe(0)
      expect(stats.spawnPointCount).toBe(5)
      expect(stats.hasBoss).toBe(false)
    })

    it('should count total enemies correctly', () => {
      const config = createDefaultLevelConfig('test-level')
      config.waves = [
        {
          ...createDefaultLevelWave('w1', 1),
          spawns: [
            { ...createDefaultEnemySpawn('s1'), count: 5 },
            { ...createDefaultEnemySpawn('s2'), count: 3 },
          ],
        },
        {
          ...createDefaultLevelWave('w2', 2),
          spawns: [{ ...createDefaultEnemySpawn('s3'), count: 2 }],
        },
      ]

      const stats = getLevelStats(config)

      expect(stats.totalEnemies).toBe(10)
    })

    it('should count unique enemy types', () => {
      const config = createDefaultLevelConfig('test-level')
      config.waves = [
        {
          ...createDefaultLevelWave('w1', 1),
          spawns: [
            { ...createDefaultEnemySpawn('s1'), enemyId: 'enemy-1' },
            { ...createDefaultEnemySpawn('s2'), enemyId: 'enemy-2' },
            { ...createDefaultEnemySpawn('s3'), enemyId: 'enemy-1' },
          ],
        },
      ]

      const stats = getLevelStats(config)

      expect(stats.uniqueEnemyTypes).toBe(2)
    })

    it('should detect boss presence', () => {
      const config = createDefaultLevelConfig('test-level')
      config.bossId = 'boss-1'

      const stats = getLevelStats(config)

      expect(stats.hasBoss).toBe(true)
    })

    it('should return simple complexity for basic level', () => {
      const config = createDefaultLevelConfig('test-level')
      config.waves = [createDefaultLevelWave('w1', 1)]

      const stats = getLevelStats(config)

      expect(stats.complexity).toBe('simple')
    })

    it('should return moderate complexity for medium level', () => {
      const config = createDefaultLevelConfig('test-level')
      config.waves = Array.from({ length: 5 }, (_, i) => createDefaultLevelWave(`w${i}`, i + 1))

      const stats = getLevelStats(config)

      expect(stats.complexity).toBe('moderate')
    })

    it('should return complex for level with boss', () => {
      const config = createDefaultLevelConfig('test-level')
      config.bossId = 'boss-1'

      const stats = getLevelStats(config)

      expect(stats.complexity).toBe('complex')
    })

    it('should return complex for many waves', () => {
      const config = createDefaultLevelConfig('test-level')
      config.waves = Array.from({ length: 12 }, (_, i) => createDefaultLevelWave(`w${i}`, i + 1))

      const stats = getLevelStats(config)

      expect(stats.complexity).toBe('complex')
    })
  })
})
