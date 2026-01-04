/**
 * Unit tests for boss validation utilities.
 */

import { describe, it, expect } from 'vitest'
import {
  validateBossConfig,
  validatePhaseConfig,
  clampBossConfig,
  clampPhaseConfig,
  isValidBossConfig,
  calculateRecommendedThresholds,
  getTotalPatternCount,
  getBossComplexity,
  BOSS_LIMITS,
  PHASE_LIMITS,
} from '../../../src/renderer/src/utils/bossValidation'
import type { BossConfig, BossPhaseConfig } from '../../../src/renderer/src/types/boss'
import { createDefaultBossConfig, createDefaultBossPhaseConfig } from '../../../src/renderer/src/types/boss'
import { createDefaultPatternAssignment } from '../../../src/renderer/src/types/enemy'

describe('bossValidation', () => {
  describe('validateBossConfig', () => {
    it('should validate a valid boss config', () => {
      const config = createDefaultBossConfig('test-boss')
      const result = validateBossConfig(config)

      expect(result.valid).toBe(true)
      expect(result.errors).toHaveLength(0)
    })

    it('should error on empty name', () => {
      const config = createDefaultBossConfig('test-boss')
      config.name = ''

      const result = validateBossConfig(config)

      expect(result.valid).toBe(false)
      expect(result.errors).toContain('Boss name cannot be empty')
    })

    it('should error on whitespace-only name', () => {
      const config = createDefaultBossConfig('test-boss')
      config.name = '   '

      const result = validateBossConfig(config)

      expect(result.valid).toBe(false)
      expect(result.errors).toContain('Boss name cannot be empty')
    })

    it('should error on name exceeding max length', () => {
      const config = createDefaultBossConfig('test-boss')
      config.name = 'a'.repeat(BOSS_LIMITS.name.maxLength + 1)

      const result = validateBossConfig(config)

      expect(result.valid).toBe(false)
      expect(result.errors).toContain(`Boss name cannot exceed ${BOSS_LIMITS.name.maxLength} characters`)
    })

    it('should error on zero health', () => {
      const config = createDefaultBossConfig('test-boss')
      config.totalHealth = 0

      const result = validateBossConfig(config)

      expect(result.valid).toBe(false)
      expect(result.errors).toContain(`Total health must be at least ${BOSS_LIMITS.totalHealth.min}`)
    })

    it('should error on negative health', () => {
      const config = createDefaultBossConfig('test-boss')
      config.totalHealth = -100

      const result = validateBossConfig(config)

      expect(result.valid).toBe(false)
      expect(result.errors).toContain(`Total health must be at least ${BOSS_LIMITS.totalHealth.min}`)
    })

    it('should error on health exceeding max', () => {
      const config = createDefaultBossConfig('test-boss')
      config.totalHealth = BOSS_LIMITS.totalHealth.max + 1

      const result = validateBossConfig(config)

      expect(result.valid).toBe(false)
      expect(result.errors).toContain(`Total health cannot exceed ${BOSS_LIMITS.totalHealth.max}`)
    })

    it('should error on negative score value', () => {
      const config = createDefaultBossConfig('test-boss')
      config.scoreValue = -100

      const result = validateBossConfig(config)

      expect(result.valid).toBe(false)
      expect(result.errors).toContain('Score value cannot be negative')
    })

    it('should warn on very high score value', () => {
      const config = createDefaultBossConfig('test-boss')
      config.scoreValue = BOSS_LIMITS.scoreValue.max + 1

      const result = validateBossConfig(config)

      expect(result.warnings).toContainEqual(expect.stringContaining('Score value is very high'))
    })

    it('should error on negative intro duration', () => {
      const config = createDefaultBossConfig('test-boss')
      config.introDuration = -1

      const result = validateBossConfig(config)

      expect(result.valid).toBe(false)
      expect(result.errors).toContain('Intro duration cannot be negative')
    })

    it('should warn on long intro duration', () => {
      const config = createDefaultBossConfig('test-boss')
      config.introDuration = BOSS_LIMITS.introDuration.max + 1

      const result = validateBossConfig(config)

      expect(result.warnings).toContainEqual(expect.stringContaining('Intro duration is very long'))
    })

    it('should error on negative defeat duration', () => {
      const config = createDefaultBossConfig('test-boss')
      config.defeatDuration = -1

      const result = validateBossConfig(config)

      expect(result.valid).toBe(false)
      expect(result.errors).toContain('Defeat duration cannot be negative')
    })

    it('should warn on long defeat duration', () => {
      const config = createDefaultBossConfig('test-boss')
      config.defeatDuration = BOSS_LIMITS.defeatDuration.max + 1

      const result = validateBossConfig(config)

      expect(result.warnings).toContainEqual(expect.stringContaining('Defeat duration is very long'))
    })

    it('should error on no phases', () => {
      const config = createDefaultBossConfig('test-boss')
      config.phases = []

      const result = validateBossConfig(config)

      expect(result.valid).toBe(false)
      expect(result.errors).toContain('Boss must have at least one phase')
    })

    it('should warn on many phases', () => {
      const config = createDefaultBossConfig('test-boss')
      config.phases = Array.from({ length: BOSS_LIMITS.maxPhases + 1 }, (_, i) =>
        createDefaultBossPhaseConfig(`phase-${i}`, i + 1)
      )

      const result = validateBossConfig(config)

      expect(result.warnings).toContainEqual(expect.stringContaining('Boss has many phases'))
    })

    it('should warn on non-descending health thresholds', () => {
      const config = createDefaultBossConfig('test-boss')
      config.phases = [
        { ...createDefaultBossPhaseConfig('p1', 1), healthThreshold: 100 },
        { ...createDefaultBossPhaseConfig('p2', 2), healthThreshold: 100 },
      ]

      const result = validateBossConfig(config)

      expect(result.warnings).toContainEqual(
        expect.stringContaining('Phase 2 health threshold should be lower than phase 1')
      )
    })

    it('should warn on phases without patterns', () => {
      const config = createDefaultBossConfig('test-boss')
      config.phases = [
        { ...createDefaultBossPhaseConfig('p1', 1), patterns: [] },
        { ...createDefaultBossPhaseConfig('p2', 2), patterns: [] },
      ]

      const result = validateBossConfig(config)

      expect(result.warnings).toContainEqual(expect.stringContaining('2 phase(s) have no attack patterns'))
    })

    it('should warn on invalid health bar color', () => {
      const config = createDefaultBossConfig('test-boss')
      config.showHealthBar = true
      config.healthBarColor = 'invalid'

      const result = validateBossConfig(config)

      expect(result.warnings).toContainEqual(expect.stringContaining('Health bar color is not a valid hex color'))
    })

    it('should accept valid hex colors', () => {
      const config = createDefaultBossConfig('test-boss')
      config.showHealthBar = true
      config.healthBarColor = '#f38ba8'

      const result = validateBossConfig(config)

      expect(result.warnings).not.toContainEqual(
        expect.stringContaining('Health bar color is not a valid hex color')
      )
    })

    it('should accept short hex colors', () => {
      const config = createDefaultBossConfig('test-boss')
      config.showHealthBar = true
      config.healthBarColor = '#f00'

      const result = validateBossConfig(config)

      expect(result.warnings).not.toContainEqual(
        expect.stringContaining('Health bar color is not a valid hex color')
      )
    })
  })

  describe('validatePhaseConfig', () => {
    it('should validate a valid phase config', () => {
      const config = createDefaultBossPhaseConfig('test-phase', 1)
      const result = validatePhaseConfig(config, 0)

      expect(result.valid).toBe(true)
      expect(result.errors).toHaveLength(0)
    })

    it('should error on empty phase name', () => {
      const config = createDefaultBossPhaseConfig('test-phase', 1)
      config.name = ''

      const result = validatePhaseConfig(config, 0)

      expect(result.valid).toBe(false)
      expect(result.errors).toContainEqual(expect.stringContaining('Name cannot be empty'))
    })

    it('should error on phase name exceeding max length', () => {
      const config = createDefaultBossPhaseConfig('test-phase', 1)
      config.name = 'a'.repeat(PHASE_LIMITS.name.maxLength + 1)

      const result = validatePhaseConfig(config, 0)

      expect(result.valid).toBe(false)
      expect(result.errors).toContainEqual(
        expect.stringContaining(`Name cannot exceed ${PHASE_LIMITS.name.maxLength} characters`)
      )
    })

    it('should error on negative health threshold', () => {
      const config = createDefaultBossPhaseConfig('test-phase', 1)
      config.healthThreshold = -10

      const result = validatePhaseConfig(config, 0)

      expect(result.valid).toBe(false)
      expect(result.errors).toContainEqual(expect.stringContaining('Health threshold cannot be negative'))
    })

    it('should error on health threshold over 100', () => {
      const config = createDefaultBossPhaseConfig('test-phase', 1)
      config.healthThreshold = 150

      const result = validatePhaseConfig(config, 0)

      expect(result.valid).toBe(false)
      expect(result.errors).toContainEqual(expect.stringContaining('Health threshold cannot exceed 100%'))
    })

    it('should error on time-based transition with zero duration', () => {
      const config = createDefaultBossPhaseConfig('test-phase', 1)
      config.transitionTrigger = 'time'
      config.duration = 0

      const result = validatePhaseConfig(config, 0)

      expect(result.valid).toBe(false)
      expect(result.errors).toContainEqual(
        expect.stringContaining('Time-based transition requires duration > 0')
      )
    })

    it('should warn on very long duration', () => {
      const config = createDefaultBossPhaseConfig('test-phase', 1)
      config.transitionTrigger = 'time'
      config.duration = PHASE_LIMITS.duration.max + 1

      const result = validatePhaseConfig(config, 0)

      expect(result.warnings).toContainEqual(expect.stringContaining('Duration is very long'))
    })

    it('should warn on many patterns', () => {
      const config = createDefaultBossPhaseConfig('test-phase', 1)
      config.patterns = Array.from({ length: PHASE_LIMITS.maxPatterns + 1 }, () =>
        createDefaultPatternAssignment()
      )

      const result = validatePhaseConfig(config, 0)

      expect(result.warnings).toContainEqual(expect.stringContaining('Has many patterns'))
    })

    it('should warn on invulnerable phase with no patterns', () => {
      const config = createDefaultBossPhaseConfig('test-phase', 1)
      config.invulnerable = true
      config.patterns = []

      const result = validatePhaseConfig(config, 0)

      expect(result.warnings).toContainEqual(expect.stringContaining('Invulnerable with no attack patterns'))
    })

    it('should include phase number in error messages', () => {
      const config = createDefaultBossPhaseConfig('test-phase', 3)
      config.name = ''

      const result = validatePhaseConfig(config, 2)

      expect(result.errors[0]).toMatch(/^Phase 3:/)
    })
  })

  describe('clampBossConfig', () => {
    it('should clamp name to max length', () => {
      const config = createDefaultBossConfig('test-boss')
      config.name = 'a'.repeat(100)

      const clamped = clampBossConfig(config)

      expect(clamped.name.length).toBe(BOSS_LIMITS.name.maxLength)
    })

    it('should clamp health to valid range', () => {
      const config = createDefaultBossConfig('test-boss')
      config.totalHealth = -100

      const clamped = clampBossConfig(config)

      expect(clamped.totalHealth).toBe(BOSS_LIMITS.totalHealth.min)
    })

    it('should clamp health max', () => {
      const config = createDefaultBossConfig('test-boss')
      config.totalHealth = 999999999

      const clamped = clampBossConfig(config)

      expect(clamped.totalHealth).toBe(BOSS_LIMITS.totalHealth.max)
    })

    it('should clamp score to valid range', () => {
      const config = createDefaultBossConfig('test-boss')
      config.scoreValue = -100

      const clamped = clampBossConfig(config)

      expect(clamped.scoreValue).toBe(BOSS_LIMITS.scoreValue.min)
    })

    it('should clamp intro duration', () => {
      const config = createDefaultBossConfig('test-boss')
      config.introDuration = 100

      const clamped = clampBossConfig(config)

      expect(clamped.introDuration).toBe(BOSS_LIMITS.introDuration.max)
    })

    it('should clamp defeat duration', () => {
      const config = createDefaultBossConfig('test-boss')
      config.defeatDuration = -5

      const clamped = clampBossConfig(config)

      expect(clamped.defeatDuration).toBe(BOSS_LIMITS.defeatDuration.min)
    })

    it('should limit number of phases', () => {
      const config = createDefaultBossConfig('test-boss')
      config.phases = Array.from({ length: 15 }, (_, i) =>
        createDefaultBossPhaseConfig(`phase-${i}`, i + 1)
      )

      const clamped = clampBossConfig(config)

      expect(clamped.phases.length).toBe(BOSS_LIMITS.maxPhases)
    })

    it('should clamp each phase', () => {
      const config = createDefaultBossConfig('test-boss')
      config.phases[0].healthThreshold = 150

      const clamped = clampBossConfig(config)

      expect(clamped.phases[0].healthThreshold).toBe(PHASE_LIMITS.healthThreshold.max)
    })
  })

  describe('clampPhaseConfig', () => {
    it('should clamp phase name to max length', () => {
      const config = createDefaultBossPhaseConfig('test-phase', 1)
      config.name = 'a'.repeat(100)

      const clamped = clampPhaseConfig(config, 0)

      expect(clamped.name.length).toBe(PHASE_LIMITS.name.maxLength)
    })

    it('should set phase number based on index', () => {
      const config = createDefaultBossPhaseConfig('test-phase', 1)

      const clamped = clampPhaseConfig(config, 3)

      expect(clamped.phaseNumber).toBe(4)
    })

    it('should clamp health threshold to valid range', () => {
      const config = createDefaultBossPhaseConfig('test-phase', 1)
      config.healthThreshold = -50

      const clamped = clampPhaseConfig(config, 0)

      expect(clamped.healthThreshold).toBe(PHASE_LIMITS.healthThreshold.min)
    })

    it('should clamp health threshold max', () => {
      const config = createDefaultBossPhaseConfig('test-phase', 1)
      config.healthThreshold = 150

      const clamped = clampPhaseConfig(config, 0)

      expect(clamped.healthThreshold).toBe(PHASE_LIMITS.healthThreshold.max)
    })

    it('should clamp duration to valid range', () => {
      const config = createDefaultBossPhaseConfig('test-phase', 1)
      config.duration = -10

      const clamped = clampPhaseConfig(config, 0)

      expect(clamped.duration).toBe(PHASE_LIMITS.duration.min)
    })

    it('should clamp duration max', () => {
      const config = createDefaultBossPhaseConfig('test-phase', 1)
      config.duration = 1000

      const clamped = clampPhaseConfig(config, 0)

      expect(clamped.duration).toBe(PHASE_LIMITS.duration.max)
    })

    it('should limit number of patterns', () => {
      const config = createDefaultBossPhaseConfig('test-phase', 1)
      config.patterns = Array.from({ length: 30 }, () => createDefaultPatternAssignment())

      const clamped = clampPhaseConfig(config, 0)

      expect(clamped.patterns.length).toBe(PHASE_LIMITS.maxPatterns)
    })
  })

  describe('isValidBossConfig', () => {
    it('should return true for valid config', () => {
      const config = createDefaultBossConfig('test-boss')
      expect(isValidBossConfig(config)).toBe(true)
    })

    it('should return false for invalid config', () => {
      const config = createDefaultBossConfig('test-boss')
      config.name = ''
      expect(isValidBossConfig(config)).toBe(false)
    })
  })

  describe('calculateRecommendedThresholds', () => {
    it('should return empty array for 0 phases', () => {
      expect(calculateRecommendedThresholds(0)).toEqual([])
    })

    it('should return [100] for 1 phase', () => {
      expect(calculateRecommendedThresholds(1)).toEqual([100])
    })

    it('should return descending thresholds for 2 phases', () => {
      const thresholds = calculateRecommendedThresholds(2)
      expect(thresholds).toEqual([100, 50])
    })

    it('should return descending thresholds for 4 phases', () => {
      const thresholds = calculateRecommendedThresholds(4)
      expect(thresholds).toEqual([100, 75, 50, 25])
    })

    it('should return descending thresholds for 5 phases', () => {
      const thresholds = calculateRecommendedThresholds(5)
      expect(thresholds).toEqual([100, 80, 60, 40, 20])
    })
  })

  describe('getTotalPatternCount', () => {
    it('should return 0 for boss with no patterns', () => {
      const config = createDefaultBossConfig('test-boss')
      config.phases = [createDefaultBossPhaseConfig('p1', 1)]
      config.phases[0].patterns = []

      expect(getTotalPatternCount(config)).toBe(0)
    })

    it('should count patterns across all phases', () => {
      const config = createDefaultBossConfig('test-boss')
      config.phases = [
        { ...createDefaultBossPhaseConfig('p1', 1), patterns: [createDefaultPatternAssignment(), createDefaultPatternAssignment()] },
        { ...createDefaultBossPhaseConfig('p2', 2), patterns: [createDefaultPatternAssignment()] },
        { ...createDefaultBossPhaseConfig('p3', 3), patterns: [createDefaultPatternAssignment(), createDefaultPatternAssignment(), createDefaultPatternAssignment()] },
      ]

      expect(getTotalPatternCount(config)).toBe(6)
    })
  })

  describe('getBossComplexity', () => {
    it('should return simple for basic boss', () => {
      const config = createDefaultBossConfig('test-boss')
      config.phases = [createDefaultBossPhaseConfig('p1', 1)]
      config.phases[0].patterns = []

      const result = getBossComplexity(config)

      expect(result.complexity).toBe('simple')
      expect(result.phaseCount).toBe(1)
      expect(result.patternCount).toBe(0)
    })

    it('should return moderate for 2 phases', () => {
      const config = createDefaultBossConfig('test-boss')
      config.phases = [
        createDefaultBossPhaseConfig('p1', 1),
        createDefaultBossPhaseConfig('p2', 2),
      ]

      const result = getBossComplexity(config)

      expect(result.complexity).toBe('moderate')
    })

    it('should return moderate for 5 patterns', () => {
      const config = createDefaultBossConfig('test-boss')
      config.phases = [
        {
          ...createDefaultBossPhaseConfig('p1', 1),
          patterns: Array.from({ length: 5 }, () => createDefaultPatternAssignment()),
        },
      ]

      const result = getBossComplexity(config)

      expect(result.complexity).toBe('moderate')
    })

    it('should return complex for 4+ phases', () => {
      const config = createDefaultBossConfig('test-boss')
      config.phases = [
        createDefaultBossPhaseConfig('p1', 1),
        createDefaultBossPhaseConfig('p2', 2),
        createDefaultBossPhaseConfig('p3', 3),
        createDefaultBossPhaseConfig('p4', 4),
      ]

      const result = getBossComplexity(config)

      expect(result.complexity).toBe('complex')
    })

    it('should return complex for 10+ patterns', () => {
      const config = createDefaultBossConfig('test-boss')
      config.phases = [
        {
          ...createDefaultBossPhaseConfig('p1', 1),
          patterns: Array.from({ length: 10 }, () => createDefaultPatternAssignment()),
        },
      ]

      const result = getBossComplexity(config)

      expect(result.complexity).toBe('complex')
    })

    it('should detect invulnerable phases', () => {
      const config = createDefaultBossConfig('test-boss')
      config.phases = [
        { ...createDefaultBossPhaseConfig('p1', 1), invulnerable: true },
      ]

      const result = getBossComplexity(config)

      expect(result.hasInvulnerablePhases).toBe(true)
    })

    it('should detect timed phases', () => {
      const config = createDefaultBossConfig('test-boss')
      config.phases = [
        { ...createDefaultBossPhaseConfig('p1', 1), transitionTrigger: 'time' },
      ]

      const result = getBossComplexity(config)

      expect(result.hasTimedPhases).toBe(true)
    })
  })
})
