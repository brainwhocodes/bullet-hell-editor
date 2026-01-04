/**
 * Enemy validation utilities.
 *
 * Provides validation and clamping functions for enemy configuration values.
 *
 * @module utils/enemyValidation
 */

import type {
  EnemyConfig,
  HitboxConfig,
  MovementConfig,
  PatternAssignment,
  EnemyValidationResult,
} from '../types/enemy'

// Validation constants
export const ENEMY_LIMITS = {
  name: { minLength: 1, maxLength: 64 },
  health: { min: 1, max: 999999 },
  scoreValue: { min: 0, max: 9999999 },
  contactDamageValue: { min: 0, max: 9999 },
} as const

export const HITBOX_LIMITS = {
  radius: { min: 1, max: 500 },
  width: { min: 1, max: 500 },
  height: { min: 1, max: 500 },
  offsetX: { min: -500, max: 500 },
  offsetY: { min: -500, max: 500 },
} as const

export const MOVEMENT_LIMITS = {
  speed: { min: 0, max: 2000 },
  initialAngle: { min: 0, max: 360 },
  orbitRadius: { min: 10, max: 1000 },
  orbitSpeed: { min: -720, max: 720 },
  followStrength: { min: 0, max: 1 },
  waypointCoord: { min: -5000, max: 5000 },
  maxWaypoints: 50,
} as const

export const PATTERN_ASSIGNMENT_LIMITS = {
  startDelay: { min: 0, max: 300 },
  triggerValue: { min: 0, max: 10000 },
  healthPercent: { min: 0, max: 100 },
  maxPatterns: 20,
} as const

/**
 * Validates an enemy configuration.
 *
 * @param config - The enemy configuration to validate
 * @returns Validation result with errors and warnings
 */
export function validateEnemyConfig(config: EnemyConfig): EnemyValidationResult {
  const errors: string[] = []
  const warnings: string[] = []

  // Validate name
  if (!config.name || config.name.trim().length === 0) {
    errors.push('Enemy name cannot be empty')
  } else if (config.name.length > ENEMY_LIMITS.name.maxLength) {
    errors.push(`Enemy name cannot exceed ${ENEMY_LIMITS.name.maxLength} characters`)
  }

  // Validate health
  if (config.health < ENEMY_LIMITS.health.min) {
    errors.push(`Health must be at least ${ENEMY_LIMITS.health.min}`)
  } else if (config.health > ENEMY_LIMITS.health.max) {
    errors.push(`Health cannot exceed ${ENEMY_LIMITS.health.max}`)
  }

  // Validate score value
  if (config.scoreValue < ENEMY_LIMITS.scoreValue.min) {
    errors.push(`Score value cannot be negative`)
  } else if (config.scoreValue > ENEMY_LIMITS.scoreValue.max) {
    warnings.push(`Score value is very high (${config.scoreValue})`)
  }

  // Validate contact damage
  if (config.contactDamage && config.contactDamageValue < 0) {
    errors.push('Contact damage value cannot be negative')
  }

  // Validate hitbox
  const hitboxResult = validateHitboxConfig(config.hitbox)
  errors.push(...hitboxResult.errors)
  warnings.push(...hitboxResult.warnings)

  // Validate movement
  const movementResult = validateMovementConfig(config.movement)
  errors.push(...movementResult.errors)
  warnings.push(...movementResult.warnings)

  // Validate patterns
  if (config.patterns.length > PATTERN_ASSIGNMENT_LIMITS.maxPatterns) {
    warnings.push(`Enemy has many patterns (${config.patterns.length})`)
  }
  for (let i = 0; i < config.patterns.length; i++) {
    const patternResult = validatePatternAssignment(config.patterns[i], i)
    errors.push(...patternResult.errors)
    warnings.push(...patternResult.warnings)
  }

  // Check for invulnerable enemy with no patterns
  if (config.invulnerable && config.patterns.length === 0) {
    warnings.push('Invulnerable enemy has no attack patterns')
  }

  return {
    valid: errors.length === 0,
    errors,
    warnings,
  }
}

/**
 * Validates a hitbox configuration.
 *
 * @param config - The hitbox configuration to validate
 * @returns Validation result with errors and warnings
 */
export function validateHitboxConfig(config: HitboxConfig): EnemyValidationResult {
  const errors: string[] = []
  const warnings: string[] = []

  if (config.shape === 'circle') {
    if (config.radius < HITBOX_LIMITS.radius.min) {
      errors.push(`Hitbox radius must be at least ${HITBOX_LIMITS.radius.min}`)
    } else if (config.radius > HITBOX_LIMITS.radius.max) {
      errors.push(`Hitbox radius cannot exceed ${HITBOX_LIMITS.radius.max}`)
    }
  } else if (config.shape === 'rectangle') {
    if (config.width < HITBOX_LIMITS.width.min) {
      errors.push(`Hitbox width must be at least ${HITBOX_LIMITS.width.min}`)
    } else if (config.width > HITBOX_LIMITS.width.max) {
      errors.push(`Hitbox width cannot exceed ${HITBOX_LIMITS.width.max}`)
    }
    if (config.height < HITBOX_LIMITS.height.min) {
      errors.push(`Hitbox height must be at least ${HITBOX_LIMITS.height.min}`)
    } else if (config.height > HITBOX_LIMITS.height.max) {
      errors.push(`Hitbox height cannot exceed ${HITBOX_LIMITS.height.max}`)
    }
  }

  if (Math.abs(config.offsetX) > HITBOX_LIMITS.offsetX.max) {
    warnings.push('Hitbox offset X is very large')
  }
  if (Math.abs(config.offsetY) > HITBOX_LIMITS.offsetY.max) {
    warnings.push('Hitbox offset Y is very large')
  }

  return { valid: errors.length === 0, errors, warnings }
}

/**
 * Validates a movement configuration.
 *
 * @param config - The movement configuration to validate
 * @returns Validation result with errors and warnings
 */
export function validateMovementConfig(config: MovementConfig): EnemyValidationResult {
  const errors: string[] = []
  const warnings: string[] = []

  if (config.type !== 'static') {
    if (config.speed < MOVEMENT_LIMITS.speed.min) {
      errors.push('Movement speed cannot be negative')
    } else if (config.speed > MOVEMENT_LIMITS.speed.max) {
      errors.push(`Movement speed cannot exceed ${MOVEMENT_LIMITS.speed.max}`)
    } else if (config.speed === 0) {
      warnings.push('Movement speed is 0 (enemy will not move)')
    }
  }

  if (config.type === 'patrol') {
    if (config.waypoints.length === 0) {
      warnings.push('Patrol movement has no waypoints')
    } else if (config.waypoints.length > MOVEMENT_LIMITS.maxWaypoints) {
      warnings.push(`Patrol has many waypoints (${config.waypoints.length})`)
    }
    for (let i = 0; i < config.waypoints.length; i++) {
      const [x, y] = config.waypoints[i]
      if (x < MOVEMENT_LIMITS.waypointCoord.min || x > MOVEMENT_LIMITS.waypointCoord.max) {
        errors.push(`Waypoint ${i + 1} X is out of bounds`)
      }
      if (y < MOVEMENT_LIMITS.waypointCoord.min || y > MOVEMENT_LIMITS.waypointCoord.max) {
        errors.push(`Waypoint ${i + 1} Y is out of bounds`)
      }
    }
  }

  if (config.type === 'follow') {
    if (config.followStrength < MOVEMENT_LIMITS.followStrength.min ||
        config.followStrength > MOVEMENT_LIMITS.followStrength.max) {
      errors.push('Follow strength must be between 0 and 1')
    }
  }

  if (config.type === 'orbit') {
    if (config.orbitRadius < MOVEMENT_LIMITS.orbitRadius.min) {
      errors.push(`Orbit radius must be at least ${MOVEMENT_LIMITS.orbitRadius.min}`)
    } else if (config.orbitRadius > MOVEMENT_LIMITS.orbitRadius.max) {
      errors.push(`Orbit radius cannot exceed ${MOVEMENT_LIMITS.orbitRadius.max}`)
    }
    if (Math.abs(config.orbitSpeed) > MOVEMENT_LIMITS.orbitSpeed.max) {
      warnings.push('Orbit speed is very high')
    }
  }

  return { valid: errors.length === 0, errors, warnings }
}

/**
 * Validates a pattern assignment.
 *
 * @param assignment - The pattern assignment to validate
 * @param index - The index of this assignment (for error messages)
 * @returns Validation result with errors and warnings
 */
export function validatePatternAssignment(
  assignment: PatternAssignment,
  index: number
): EnemyValidationResult {
  const errors: string[] = []
  const warnings: string[] = []
  const prefix = `Pattern ${index + 1}:`

  if (!assignment.patternId) {
    errors.push(`${prefix} No pattern selected`)
  }

  if (assignment.startDelay < PATTERN_ASSIGNMENT_LIMITS.startDelay.min) {
    errors.push(`${prefix} Start delay cannot be negative`)
  } else if (assignment.startDelay > PATTERN_ASSIGNMENT_LIMITS.startDelay.max) {
    warnings.push(`${prefix} Start delay is very long`)
  }

  if (assignment.trigger === 'health') {
    if (assignment.triggerValue < 0 || assignment.triggerValue > 100) {
      errors.push(`${prefix} Health trigger must be between 0% and 100%`)
    }
  }

  if (assignment.trigger === 'proximity') {
    if (assignment.triggerValue <= 0) {
      errors.push(`${prefix} Proximity distance must be positive`)
    }
  }

  return { valid: errors.length === 0, errors, warnings }
}

/**
 * Clamps an enemy configuration to valid ranges.
 *
 * @param config - The enemy configuration to clamp
 * @returns A new clamped configuration
 */
export function clampEnemyConfig(config: EnemyConfig): EnemyConfig {
  return {
    ...config,
    name: config.name.slice(0, ENEMY_LIMITS.name.maxLength),
    health: Math.max(ENEMY_LIMITS.health.min, Math.min(ENEMY_LIMITS.health.max, config.health)),
    scoreValue: Math.max(ENEMY_LIMITS.scoreValue.min, Math.min(ENEMY_LIMITS.scoreValue.max, config.scoreValue)),
    contactDamageValue: Math.max(0, Math.min(ENEMY_LIMITS.contactDamageValue.max, config.contactDamageValue)),
    hitbox: clampHitboxConfig(config.hitbox),
    movement: clampMovementConfig(config.movement),
  }
}

/**
 * Clamps a hitbox configuration to valid ranges.
 *
 * @param config - The hitbox configuration to clamp
 * @returns A new clamped configuration
 */
export function clampHitboxConfig(config: HitboxConfig): HitboxConfig {
  return {
    ...config,
    radius: Math.max(HITBOX_LIMITS.radius.min, Math.min(HITBOX_LIMITS.radius.max, config.radius)),
    width: Math.max(HITBOX_LIMITS.width.min, Math.min(HITBOX_LIMITS.width.max, config.width)),
    height: Math.max(HITBOX_LIMITS.height.min, Math.min(HITBOX_LIMITS.height.max, config.height)),
    offsetX: Math.max(HITBOX_LIMITS.offsetX.min, Math.min(HITBOX_LIMITS.offsetX.max, config.offsetX)),
    offsetY: Math.max(HITBOX_LIMITS.offsetY.min, Math.min(HITBOX_LIMITS.offsetY.max, config.offsetY)),
  }
}

/**
 * Clamps a movement configuration to valid ranges.
 *
 * @param config - The movement configuration to clamp
 * @returns A new clamped configuration
 */
export function clampMovementConfig(config: MovementConfig): MovementConfig {
  return {
    ...config,
    speed: Math.max(MOVEMENT_LIMITS.speed.min, Math.min(MOVEMENT_LIMITS.speed.max, config.speed)),
    initialAngle: ((config.initialAngle % 360) + 360) % 360, // Normalize to 0-360
    orbitRadius: Math.max(MOVEMENT_LIMITS.orbitRadius.min, Math.min(MOVEMENT_LIMITS.orbitRadius.max, config.orbitRadius)),
    orbitSpeed: Math.max(-MOVEMENT_LIMITS.orbitSpeed.max, Math.min(MOVEMENT_LIMITS.orbitSpeed.max, config.orbitSpeed)),
    followStrength: Math.max(MOVEMENT_LIMITS.followStrength.min, Math.min(MOVEMENT_LIMITS.followStrength.max, config.followStrength)),
    waypoints: config.waypoints.slice(0, MOVEMENT_LIMITS.maxWaypoints).map((wp) => [
      Math.max(MOVEMENT_LIMITS.waypointCoord.min, Math.min(MOVEMENT_LIMITS.waypointCoord.max, wp[0])),
      Math.max(MOVEMENT_LIMITS.waypointCoord.min, Math.min(MOVEMENT_LIMITS.waypointCoord.max, wp[1])),
    ] as [number, number]),
  }
}

/**
 * Checks if an enemy configuration is valid.
 *
 * @param config - The enemy configuration to check
 * @returns True if the configuration is valid
 */
export function isValidEnemyConfig(config: EnemyConfig): boolean {
  return validateEnemyConfig(config).valid
}
