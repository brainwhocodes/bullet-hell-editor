/**
 * Input validation utilities for pattern editor configuration values.
 *
 * @module utils/patternValidation
 */

import type { EmitterConfig, PatternData } from '../services/PatternService'
import type { MotionConfig } from '../types/motion'
import type { SymmetryConfig } from '../types/symmetry'

/**
 * Result of a validation operation.
 */
export interface ValidationResult {
  /** Whether the configuration is valid */
  isValid: boolean
  /** Array of validation error messages */
  errors: string[]
}

// ============================================================================
// Validation Constants
// ============================================================================

/** Minimum bullet count per emitter */
export const MIN_BULLET_COUNT = 1
/** Maximum bullet count per emitter */
export const MAX_BULLET_COUNT = 100

/** Minimum spread angle in degrees */
export const MIN_SPREAD_ANGLE = 0
/** Maximum spread angle in degrees */
export const MAX_SPREAD_ANGLE = 360

/** Minimum fire rate in bullets per second */
export const MIN_FIRE_RATE = 0.1
/** Maximum fire rate in bullets per second */
export const MAX_FIRE_RATE = 60

/** Minimum bullet speed in pixels per second */
export const MIN_BULLET_SPEED = 1
/** Maximum bullet speed in pixels per second */
export const MAX_BULLET_SPEED = 2000

/** Minimum speed value (initial/final) in pixels per second */
export const MIN_SPEED = 0
/** Maximum speed value (initial/final) in pixels per second */
export const MAX_SPEED = 2000

/** Minimum acceleration in pixels per second squared */
export const MIN_ACCELERATION = -1000
/** Maximum acceleration in pixels per second squared */
export const MAX_ACCELERATION = 1000

/** Minimum rotation speed in degrees per second */
export const MIN_ROTATION_SPEED = -720
/** Maximum rotation speed in degrees per second */
export const MAX_ROTATION_SPEED = 720

/** Minimum curvature in degrees per second */
export const MIN_CURVATURE = -360
/** Maximum curvature in degrees per second */
export const MAX_CURVATURE = 360

/** Minimum homing strength (0 = no homing) */
export const MIN_HOMING_STRENGTH = 0
/** Maximum homing strength (1 = instant tracking) */
export const MAX_HOMING_STRENGTH = 1

/** Minimum wave amplitude in pixels */
export const MIN_WAVE_AMPLITUDE = 0
/** Maximum wave amplitude in pixels */
export const MAX_WAVE_AMPLITUDE = 500

/** Minimum wave frequency in cycles per second */
export const MIN_WAVE_FREQUENCY = 0.1
/** Maximum wave frequency in cycles per second */
export const MAX_WAVE_FREQUENCY = 20

/** Minimum spiral expansion rate in pixels per second */
export const MIN_SPIRAL_EXPANSION = -500
/** Maximum spiral expansion rate in pixels per second */
export const MAX_SPIRAL_EXPANSION = 500

/** Minimum symmetry count */
export const MIN_SYMMETRY_COUNT = 2
/** Maximum symmetry count */
export const MAX_SYMMETRY_COUNT = 16

/** Minimum angle offset in degrees */
export const MIN_ANGLE_OFFSET = 0
/** Maximum angle offset in degrees */
export const MAX_ANGLE_OFFSET = 360

/** Minimum center coordinate */
export const MIN_CENTER = -1000
/** Maximum center coordinate */
export const MAX_CENTER = 1000

/** Minimum angle in degrees */
export const MIN_ANGLE = 0
/** Maximum angle in degrees */
export const MAX_ANGLE = 360

// ============================================================================
// Helper Functions
// ============================================================================

/**
 * Clamps a number to the specified range.
 *
 * @param value - The value to clamp
 * @param min - Minimum allowed value
 * @param max - Maximum allowed value
 * @returns The clamped value
 */
export function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value))
}

/**
 * Checks if a value is a valid number (not NaN or Infinity).
 *
 * @param value - The value to check
 * @returns True if the value is a finite number
 */
function isValidNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value)
}

/**
 * Validates that a number is within the specified range.
 *
 * @param value - The value to validate
 * @param min - Minimum allowed value
 * @param max - Maximum allowed value
 * @param fieldName - Name of the field for error messages
 * @param errors - Array to push error messages to
 */
function validateRange(
  value: unknown,
  min: number,
  max: number,
  fieldName: string,
  errors: string[]
): void {
  if (!isValidNumber(value)) {
    errors.push(`${fieldName} must be a valid number`)
  } else if (value < min || value > max) {
    errors.push(`${fieldName} must be between ${min} and ${max}`)
  }
}

// ============================================================================
// Emitter Validation
// ============================================================================

/**
 * Valid emitter types.
 */
const VALID_EMITTER_TYPES = ['radial', 'arc', 'aimed', 'ring', 'spiral'] as const

/**
 * Validates an emitter configuration.
 *
 * @param config - The emitter configuration to validate
 * @returns Validation result with isValid flag and array of error messages
 */
export function validateEmitterConfig(config: EmitterConfig): ValidationResult {
  const errors: string[] = []

  // Validate id
  if (!config.id || typeof config.id !== 'string' || config.id.trim().length === 0) {
    errors.push('Emitter ID is required and must be a non-empty string')
  }

  // Validate type
  if (!VALID_EMITTER_TYPES.includes(config.type as (typeof VALID_EMITTER_TYPES)[number])) {
    errors.push(`Emitter type must be one of: ${VALID_EMITTER_TYPES.join(', ')}`)
  }

  // Validate numeric fields
  validateRange(config.bulletCount, MIN_BULLET_COUNT, MAX_BULLET_COUNT, 'Bullet count', errors)
  validateRange(config.spreadAngle, MIN_SPREAD_ANGLE, MAX_SPREAD_ANGLE, 'Spread angle', errors)
  validateRange(config.fireRate, MIN_FIRE_RATE, MAX_FIRE_RATE, 'Fire rate', errors)
  validateRange(config.bulletSpeed, MIN_BULLET_SPEED, MAX_BULLET_SPEED, 'Bullet speed', errors)
  validateRange(config.startAngle, MIN_ANGLE, MAX_ANGLE, 'Start angle', errors)
  validateRange(config.endAngle, MIN_ANGLE, MAX_ANGLE, 'End angle', errors)
  validateRange(config.rotationSpeed, MIN_ROTATION_SPEED, MAX_ROTATION_SPEED, 'Rotation speed', errors)

  // Validate nested configs
  const motionResult = validateMotionConfig(config.motion)
  errors.push(...motionResult.errors.map((err) => `Motion: ${err}`))

  const symmetryResult = validateSymmetryConfig(config.symmetry)
  errors.push(...symmetryResult.errors.map((err) => `Symmetry: ${err}`))

  return {
    isValid: errors.length === 0,
    errors,
  }
}

/**
 * Clamps all emitter configuration values to valid ranges.
 *
 * @param config - The emitter configuration to clamp
 * @returns A new EmitterConfig with all values clamped to valid ranges
 */
export function clampEmitterConfig(config: EmitterConfig): EmitterConfig {
  return {
    ...config,
    bulletCount: Math.round(clamp(config.bulletCount, MIN_BULLET_COUNT, MAX_BULLET_COUNT)),
    spreadAngle: clamp(config.spreadAngle, MIN_SPREAD_ANGLE, MAX_SPREAD_ANGLE),
    fireRate: clamp(config.fireRate, MIN_FIRE_RATE, MAX_FIRE_RATE),
    bulletSpeed: clamp(config.bulletSpeed, MIN_BULLET_SPEED, MAX_BULLET_SPEED),
    startAngle: clamp(config.startAngle, MIN_ANGLE, MAX_ANGLE),
    endAngle: clamp(config.endAngle, MIN_ANGLE, MAX_ANGLE),
    rotationSpeed: clamp(config.rotationSpeed, MIN_ROTATION_SPEED, MAX_ROTATION_SPEED),
    motion: clampMotionConfig(config.motion),
    symmetry: clampSymmetryConfig(config.symmetry),
  }
}

// ============================================================================
// Motion Validation
// ============================================================================

/**
 * Valid motion types.
 */
const VALID_MOTION_TYPES = ['linear', 'curved', 'homing', 'wave', 'spiral'] as const

/**
 * Valid speed curve types.
 */
const VALID_SPEED_CURVES = [
  'constant',
  'accelerating',
  'decelerating',
  'easeIn',
  'easeOut',
  'easeInOut',
] as const

/**
 * Validates a motion configuration.
 *
 * @param config - The motion configuration to validate
 * @returns Validation result with isValid flag and array of error messages
 */
export function validateMotionConfig(config: MotionConfig): ValidationResult {
  const errors: string[] = []

  // Validate type
  if (!VALID_MOTION_TYPES.includes(config.type as (typeof VALID_MOTION_TYPES)[number])) {
    errors.push(`Motion type must be one of: ${VALID_MOTION_TYPES.join(', ')}`)
  }

  // Validate speed curve
  if (!VALID_SPEED_CURVES.includes(config.speedCurve as (typeof VALID_SPEED_CURVES)[number])) {
    errors.push(`Speed curve must be one of: ${VALID_SPEED_CURVES.join(', ')}`)
  }

  // Validate numeric fields
  validateRange(config.initialSpeed, MIN_SPEED, MAX_SPEED, 'Initial speed', errors)
  validateRange(config.finalSpeed, MIN_SPEED, MAX_SPEED, 'Final speed', errors)
  validateRange(config.acceleration, MIN_ACCELERATION, MAX_ACCELERATION, 'Acceleration', errors)
  validateRange(config.curvature, MIN_CURVATURE, MAX_CURVATURE, 'Curvature', errors)
  validateRange(config.homingStrength, MIN_HOMING_STRENGTH, MAX_HOMING_STRENGTH, 'Homing strength', errors)
  validateRange(config.waveAmplitude, MIN_WAVE_AMPLITUDE, MAX_WAVE_AMPLITUDE, 'Wave amplitude', errors)
  validateRange(config.waveFrequency, MIN_WAVE_FREQUENCY, MAX_WAVE_FREQUENCY, 'Wave frequency', errors)
  validateRange(config.spiralExpansion, MIN_SPIRAL_EXPANSION, MAX_SPIRAL_EXPANSION, 'Spiral expansion', errors)
  validateRange(config.rotationSpeed, MIN_ROTATION_SPEED, MAX_ROTATION_SPEED, 'Rotation speed', errors)

  // Validate boolean
  if (typeof config.inheritAngle !== 'boolean') {
    errors.push('Inherit angle must be a boolean')
  }

  return {
    isValid: errors.length === 0,
    errors,
  }
}

/**
 * Clamps all motion configuration values to valid ranges.
 *
 * @param config - The motion configuration to clamp
 * @returns A new MotionConfig with all values clamped to valid ranges
 */
export function clampMotionConfig(config: MotionConfig): MotionConfig {
  return {
    ...config,
    initialSpeed: clamp(config.initialSpeed, MIN_SPEED, MAX_SPEED),
    finalSpeed: clamp(config.finalSpeed, MIN_SPEED, MAX_SPEED),
    acceleration: clamp(config.acceleration, MIN_ACCELERATION, MAX_ACCELERATION),
    curvature: clamp(config.curvature, MIN_CURVATURE, MAX_CURVATURE),
    homingStrength: clamp(config.homingStrength, MIN_HOMING_STRENGTH, MAX_HOMING_STRENGTH),
    waveAmplitude: clamp(config.waveAmplitude, MIN_WAVE_AMPLITUDE, MAX_WAVE_AMPLITUDE),
    waveFrequency: clamp(config.waveFrequency, MIN_WAVE_FREQUENCY, MAX_WAVE_FREQUENCY),
    spiralExpansion: clamp(config.spiralExpansion, MIN_SPIRAL_EXPANSION, MAX_SPIRAL_EXPANSION),
    rotationSpeed: clamp(config.rotationSpeed, MIN_ROTATION_SPEED, MAX_ROTATION_SPEED),
  }
}

// ============================================================================
// Symmetry Validation
// ============================================================================

/**
 * Valid symmetry types.
 */
const VALID_SYMMETRY_TYPES = ['none', 'rotational', 'mirror', 'point'] as const

/**
 * Valid mirror axis types.
 */
const VALID_MIRROR_AXES = ['horizontal', 'vertical', 'both'] as const

/**
 * Validates a symmetry configuration.
 *
 * @param config - The symmetry configuration to validate
 * @returns Validation result with isValid flag and array of error messages
 */
export function validateSymmetryConfig(config: SymmetryConfig): ValidationResult {
  const errors: string[] = []

  // Validate type
  if (!VALID_SYMMETRY_TYPES.includes(config.type as (typeof VALID_SYMMETRY_TYPES)[number])) {
    errors.push(`Symmetry type must be one of: ${VALID_SYMMETRY_TYPES.join(', ')}`)
  }

  // Validate mirror axis
  if (!VALID_MIRROR_AXES.includes(config.mirrorAxis as (typeof VALID_MIRROR_AXES)[number])) {
    errors.push(`Mirror axis must be one of: ${VALID_MIRROR_AXES.join(', ')}`)
  }

  // Validate numeric fields
  validateRange(config.count, MIN_SYMMETRY_COUNT, MAX_SYMMETRY_COUNT, 'Symmetry count', errors)
  validateRange(config.angleOffset, MIN_ANGLE_OFFSET, MAX_ANGLE_OFFSET, 'Angle offset', errors)
  validateRange(config.centerX, MIN_CENTER, MAX_CENTER, 'Center X', errors)
  validateRange(config.centerY, MIN_CENTER, MAX_CENTER, 'Center Y', errors)

  return {
    isValid: errors.length === 0,
    errors,
  }
}

/**
 * Clamps all symmetry configuration values to valid ranges.
 *
 * @param config - The symmetry configuration to clamp
 * @returns A new SymmetryConfig with all values clamped to valid ranges
 */
export function clampSymmetryConfig(config: SymmetryConfig): SymmetryConfig {
  return {
    ...config,
    count: Math.round(clamp(config.count, MIN_SYMMETRY_COUNT, MAX_SYMMETRY_COUNT)),
    angleOffset: clamp(config.angleOffset, MIN_ANGLE_OFFSET, MAX_ANGLE_OFFSET),
    centerX: clamp(config.centerX, MIN_CENTER, MAX_CENTER),
    centerY: clamp(config.centerY, MIN_CENTER, MAX_CENTER),
  }
}

// ============================================================================
// Pattern Validation
// ============================================================================

/**
 * Validates complete pattern data.
 *
 * @param data - The pattern data to validate
 * @returns Validation result with isValid flag and array of error messages
 */
export function validatePatternData(data: PatternData): ValidationResult {
  const errors: string[] = []

  // Validate emitters array
  if (!Array.isArray(data.emitters)) {
    errors.push('Emitters must be an array')
  } else {
    // Validate each emitter
    data.emitters.forEach((emitter, index) => {
      const emitterResult = validateEmitterConfig(emitter)
      errors.push(...emitterResult.errors.map((err) => `Emitter ${index + 1}: ${err}`))
    })

    // Check for duplicate emitter IDs
    const ids = data.emitters.map((e) => e.id)
    const duplicateIds = ids.filter((id, index) => ids.indexOf(id) !== index)
    if (duplicateIds.length > 0) {
      const uniqueDuplicates = Array.from(new Set(duplicateIds))
      errors.push(`Duplicate emitter IDs found: ${uniqueDuplicates.join(', ')}`)
    }
  }

  // Validate duration
  if (!isValidNumber(data.duration)) {
    errors.push('Duration must be a valid number')
  } else if (data.duration < 0) {
    errors.push('Duration cannot be negative')
  }

  // Validate looping
  if (typeof data.looping !== 'boolean') {
    errors.push('Looping must be a boolean')
  }

  return {
    isValid: errors.length === 0,
    errors,
  }
}

/**
 * Clamps all pattern data values to valid ranges.
 *
 * @param data - The pattern data to clamp
 * @returns A new PatternData with all values clamped to valid ranges
 */
export function clampPatternData(data: PatternData): PatternData {
  return {
    ...data,
    emitters: data.emitters.map(clampEmitterConfig),
    duration: Math.max(0, data.duration),
  }
}
