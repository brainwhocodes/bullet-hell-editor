/**
 * Boss validation utilities.
 *
 * Provides validation and clamping functions for boss configuration values.
 *
 * @module utils/bossValidation
 */

import type {
  BossConfig,
  BossPhaseConfig,
  BossValidationResult,
} from '../types/boss'
import {
  validateHitboxConfig,
  validateMovementConfig,
  validatePatternAssignment,
  clampHitboxConfig,
  clampMovementConfig,
  PATTERN_ASSIGNMENT_LIMITS,
} from './enemyValidation'

// Validation constants
export const BOSS_LIMITS = {
  name: { minLength: 1, maxLength: 64 },
  totalHealth: { min: 1, max: 99999999 },
  scoreValue: { min: 0, max: 99999999 },
  introDuration: { min: 0, max: 30 },
  defeatDuration: { min: 0, max: 30 },
  maxPhases: 10,
} as const

export const PHASE_LIMITS = {
  name: { minLength: 1, maxLength: 64 },
  healthThreshold: { min: 0, max: 100 },
  duration: { min: 0, max: 600 },
  maxPatterns: 20,
} as const

/**
 * Validates a boss configuration.
 *
 * @param config - The boss configuration to validate
 * @returns Validation result with errors and warnings
 */
export function validateBossConfig(config: BossConfig): BossValidationResult {
  const errors: string[] = []
  const warnings: string[] = []

  // Validate name
  if (!config.name || config.name.trim().length === 0) {
    errors.push('Boss name cannot be empty')
  } else if (config.name.length > BOSS_LIMITS.name.maxLength) {
    errors.push(`Boss name cannot exceed ${BOSS_LIMITS.name.maxLength} characters`)
  }

  // Validate total health
  if (config.totalHealth < BOSS_LIMITS.totalHealth.min) {
    errors.push(`Total health must be at least ${BOSS_LIMITS.totalHealth.min}`)
  } else if (config.totalHealth > BOSS_LIMITS.totalHealth.max) {
    errors.push(`Total health cannot exceed ${BOSS_LIMITS.totalHealth.max}`)
  }

  // Validate score value
  if (config.scoreValue < BOSS_LIMITS.scoreValue.min) {
    errors.push('Score value cannot be negative')
  } else if (config.scoreValue > BOSS_LIMITS.scoreValue.max) {
    warnings.push(`Score value is very high (${config.scoreValue})`)
  }

  // Validate intro duration
  if (config.introDuration < BOSS_LIMITS.introDuration.min) {
    errors.push('Intro duration cannot be negative')
  } else if (config.introDuration > BOSS_LIMITS.introDuration.max) {
    warnings.push(`Intro duration is very long (${config.introDuration}s)`)
  }

  // Validate defeat duration
  if (config.defeatDuration < BOSS_LIMITS.defeatDuration.min) {
    errors.push('Defeat duration cannot be negative')
  } else if (config.defeatDuration > BOSS_LIMITS.defeatDuration.max) {
    warnings.push(`Defeat duration is very long (${config.defeatDuration}s)`)
  }

  // Validate hitbox
  const hitboxResult = validateHitboxConfig(config.hitbox)
  errors.push(...hitboxResult.errors)
  warnings.push(...hitboxResult.warnings)

  // Validate phases
  if (config.phases.length === 0) {
    errors.push('Boss must have at least one phase')
  } else if (config.phases.length > BOSS_LIMITS.maxPhases) {
    warnings.push(`Boss has many phases (${config.phases.length})`)
  }

  // Validate each phase
  for (let i = 0; i < config.phases.length; i++) {
    const phaseResult = validatePhaseConfig(config.phases[i], i)
    errors.push(...phaseResult.errors)
    warnings.push(...phaseResult.warnings)
  }

  // Check phase health thresholds are in descending order
  const thresholds = config.phases.map((p) => p.healthThreshold)
  for (let i = 1; i < thresholds.length; i++) {
    if (thresholds[i] >= thresholds[i - 1]) {
      warnings.push(`Phase ${i + 1} health threshold should be lower than phase ${i}`)
    }
  }

  // Check for phases without patterns
  const phasesWithoutPatterns = config.phases.filter((p) => p.patterns.length === 0)
  if (phasesWithoutPatterns.length > 0) {
    warnings.push(`${phasesWithoutPatterns.length} phase(s) have no attack patterns`)
  }

  // Check if health bar is shown but has invalid color
  if (config.showHealthBar && !isValidHexColor(config.healthBarColor)) {
    warnings.push('Health bar color is not a valid hex color')
  }

  return {
    valid: errors.length === 0,
    errors,
    warnings,
  }
}

/**
 * Validates a boss phase configuration.
 *
 * @param config - The phase configuration to validate
 * @param index - The phase index (for error messages)
 * @returns Validation result with errors and warnings
 */
export function validatePhaseConfig(
  config: BossPhaseConfig,
  index: number
): BossValidationResult {
  const errors: string[] = []
  const warnings: string[] = []
  const prefix = `Phase ${index + 1}:`

  // Validate name
  if (!config.name || config.name.trim().length === 0) {
    errors.push(`${prefix} Name cannot be empty`)
  } else if (config.name.length > PHASE_LIMITS.name.maxLength) {
    errors.push(`${prefix} Name cannot exceed ${PHASE_LIMITS.name.maxLength} characters`)
  }

  // Validate health threshold
  if (config.healthThreshold < PHASE_LIMITS.healthThreshold.min) {
    errors.push(`${prefix} Health threshold cannot be negative`)
  } else if (config.healthThreshold > PHASE_LIMITS.healthThreshold.max) {
    errors.push(`${prefix} Health threshold cannot exceed 100%`)
  }

  // Validate duration for time-based transitions
  if (config.transitionTrigger === 'time') {
    if (config.duration <= 0) {
      errors.push(`${prefix} Time-based transition requires duration > 0`)
    } else if (config.duration > PHASE_LIMITS.duration.max) {
      warnings.push(`${prefix} Duration is very long (${config.duration}s)`)
    }
  }

  // Validate movement
  const movementResult = validateMovementConfig(config.movement)
  errors.push(...movementResult.errors.map((e) => `${prefix} ${e}`))
  warnings.push(...movementResult.warnings.map((w) => `${prefix} ${w}`))

  // Validate patterns
  if (config.patterns.length > PHASE_LIMITS.maxPatterns) {
    warnings.push(`${prefix} Has many patterns (${config.patterns.length})`)
  }

  for (let i = 0; i < config.patterns.length; i++) {
    const patternResult = validatePatternAssignment(config.patterns[i], i)
    errors.push(...patternResult.errors.map((e) => `${prefix} ${e}`))
    warnings.push(...patternResult.warnings.map((w) => `${prefix} ${w}`))
  }

  // Warn about invulnerable phase with no patterns
  if (config.invulnerable && config.patterns.length === 0) {
    warnings.push(`${prefix} Invulnerable with no attack patterns`)
  }

  return {
    valid: errors.length === 0,
    errors,
    warnings,
  }
}

/**
 * Clamps a boss configuration to valid ranges.
 *
 * @param config - The boss configuration to clamp
 * @returns A new clamped configuration
 */
export function clampBossConfig(config: BossConfig): BossConfig {
  return {
    ...config,
    name: config.name.slice(0, BOSS_LIMITS.name.maxLength),
    totalHealth: Math.max(
      BOSS_LIMITS.totalHealth.min,
      Math.min(BOSS_LIMITS.totalHealth.max, config.totalHealth)
    ),
    scoreValue: Math.max(
      BOSS_LIMITS.scoreValue.min,
      Math.min(BOSS_LIMITS.scoreValue.max, config.scoreValue)
    ),
    introDuration: Math.max(
      BOSS_LIMITS.introDuration.min,
      Math.min(BOSS_LIMITS.introDuration.max, config.introDuration)
    ),
    defeatDuration: Math.max(
      BOSS_LIMITS.defeatDuration.min,
      Math.min(BOSS_LIMITS.defeatDuration.max, config.defeatDuration)
    ),
    hitbox: clampHitboxConfig(config.hitbox),
    phases: config.phases.slice(0, BOSS_LIMITS.maxPhases).map((p, i) => clampPhaseConfig(p, i)),
  }
}

/**
 * Clamps a boss phase configuration to valid ranges.
 *
 * @param config - The phase configuration to clamp
 * @param index - The phase index (for phase number)
 * @returns A new clamped configuration
 */
export function clampPhaseConfig(config: BossPhaseConfig, index: number): BossPhaseConfig {
  return {
    ...config,
    name: config.name.slice(0, PHASE_LIMITS.name.maxLength),
    phaseNumber: index + 1,
    healthThreshold: Math.max(
      PHASE_LIMITS.healthThreshold.min,
      Math.min(PHASE_LIMITS.healthThreshold.max, config.healthThreshold)
    ),
    duration: Math.max(
      PHASE_LIMITS.duration.min,
      Math.min(PHASE_LIMITS.duration.max, config.duration)
    ),
    movement: clampMovementConfig(config.movement),
    patterns: config.patterns.slice(0, PHASE_LIMITS.maxPatterns),
  }
}

/**
 * Checks if a boss configuration is valid.
 *
 * @param config - The boss configuration to check
 * @returns True if the configuration is valid
 */
export function isValidBossConfig(config: BossConfig): boolean {
  return validateBossConfig(config).valid
}

/**
 * Checks if a string is a valid hex color.
 *
 * @param color - The color string to check
 * @returns True if valid hex color
 */
function isValidHexColor(color: string): boolean {
  return /^#([0-9A-Fa-f]{3}){1,2}$/.test(color)
}

/**
 * Calculates recommended health thresholds for a given number of phases.
 *
 * @param phaseCount - Number of phases
 * @returns Array of recommended health thresholds (descending)
 */
export function calculateRecommendedThresholds(phaseCount: number): number[] {
  if (phaseCount <= 0) return []
  if (phaseCount === 1) return [100]

  const thresholds: number[] = []
  const step = 100 / phaseCount

  for (let i = 0; i < phaseCount; i++) {
    thresholds.push(Math.round(100 - i * step))
  }

  return thresholds
}

/**
 * Calculates the total pattern count across all phases.
 *
 * @param config - The boss configuration
 * @returns Total number of patterns
 */
export function getTotalPatternCount(config: BossConfig): number {
  return config.phases.reduce((sum, phase) => sum + phase.patterns.length, 0)
}

/**
 * Gets a summary of boss complexity.
 *
 * @param config - The boss configuration
 * @returns Complexity summary object
 */
export function getBossComplexity(config: BossConfig): {
  phaseCount: number
  patternCount: number
  hasInvulnerablePhases: boolean
  hasTimedPhases: boolean
  complexity: 'simple' | 'moderate' | 'complex'
} {
  const phaseCount = config.phases.length
  const patternCount = getTotalPatternCount(config)
  const hasInvulnerablePhases = config.phases.some((p) => p.invulnerable)
  const hasTimedPhases = config.phases.some((p) => p.transitionTrigger === 'time')

  let complexity: 'simple' | 'moderate' | 'complex' = 'simple'

  if (phaseCount >= 4 || patternCount >= 10) {
    complexity = 'complex'
  } else if (phaseCount >= 2 || patternCount >= 5) {
    complexity = 'moderate'
  }

  return {
    phaseCount,
    patternCount,
    hasInvulnerablePhases,
    hasTimedPhases,
    complexity,
  }
}
