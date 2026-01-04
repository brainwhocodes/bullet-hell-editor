/**
 * Player validation utilities.
 *
 * Provides validation and clamping functions for player configuration values.
 *
 * @module utils/playerValidation
 */

import type {
  PlayerConfig,
  WeaponConfig,
  ShotStream,
  AbilityConfig,
  PlayerMovementConfig,
  DeathPenaltyConfig,
  PowerUpEffect,
} from '../types/player'
import type { PlayerValidationResult } from '../types/player'

// Validation constants
export const PLAYER_LIMITS = {
  name: { minLength: 1, maxLength: 64 },
  description: { maxLength: 500 },
  lives: { min: 1, max: 99 },
  power: { min: 0, max: 99 },
  grazeBonus: { min: 0, max: 10000 },
  grazeRadius: { min: 0, max: 200 },
  hitboxRadius: { min: 1, max: 50 },
  maxWeapons: 10,
  maxAbilities: 10,
} as const

export const MOVEMENT_LIMITS = {
  speed: { min: 0, max: 2000 },
  acceleration: { min: 0, max: 10000 },
  deceleration: { min: 0, max: 10000 },
} as const

export const WEAPON_LIMITS = {
  name: { minLength: 1, maxLength: 64 },
  powerRequired: { min: 0, max: 99 },
  cooldown: { min: 0, max: 60 },
  maxStreams: 20,
} as const

export const STREAM_LIMITS = {
  damage: { min: 0, max: 10000 },
  fireRate: { min: 0, max: 100 },
  bulletSpeed: { min: 0, max: 5000 },
  offset: { min: -500, max: 500 },
  angle: { min: -360, max: 360 },
  spreadCount: { min: 1, max: 50 },
  spreadAngle: { min: 0, max: 360 },
  homingStrength: { min: 0, max: 1000 },
} as const

export const ABILITY_LIMITS = {
  name: { minLength: 1, maxLength: 64 },
  stock: { min: 0, max: 99 },
  duration: { min: 0, max: 60 },
  cooldown: { min: 0, max: 120 },
  damage: { min: 0, max: 100000 },
  radius: { min: 0, max: 2000 },
  invincibilityDuration: { min: 0, max: 30 },
} as const

export const DEATH_PENALTY_LIMITS = {
  powerLoss: { min: 0, max: 99 },
  scoreLoss: { min: 0, max: 1 },
  respawnInvincibility: { min: 0, max: 30 },
} as const

export const POWERUP_LIMITS = {
  powerGain: { min: -10, max: 99 },
  scoreGain: { min: 0, max: 1000000 },
  bombGain: { min: 0, max: 99 },
  lifeGain: { min: 0, max: 99 },
  multiplier: { min: 0, max: 10 },
  duration: { min: 0, max: 120 },
} as const

/**
 * Validates a player configuration.
 *
 * @param config - The player configuration to validate
 * @returns Validation result with errors and warnings
 */
export function validatePlayerConfig(config: PlayerConfig): PlayerValidationResult {
  const errors: string[] = []
  const warnings: string[] = []

  // Validate name
  if (!config.name || config.name.trim().length === 0) {
    errors.push('Player name cannot be empty')
  } else if (config.name.length > PLAYER_LIMITS.name.maxLength) {
    errors.push(`Player name cannot exceed ${PLAYER_LIMITS.name.maxLength} characters`)
  }

  // Validate description
  if (config.description.length > PLAYER_LIMITS.description.maxLength) {
    warnings.push(`Description is very long (${config.description.length} chars)`)
  }

  // Validate lives
  if (config.startingLives < PLAYER_LIMITS.lives.min) {
    errors.push(`Starting lives must be at least ${PLAYER_LIMITS.lives.min}`)
  } else if (config.startingLives > config.maxLives) {
    errors.push('Starting lives cannot exceed max lives')
  }

  if (config.maxLives < PLAYER_LIMITS.lives.min) {
    errors.push(`Max lives must be at least ${PLAYER_LIMITS.lives.min}`)
  } else if (config.maxLives > PLAYER_LIMITS.lives.max) {
    warnings.push(`Max lives is very high (${config.maxLives})`)
  }

  // Validate power
  if (config.startingPower < PLAYER_LIMITS.power.min) {
    errors.push(`Starting power must be at least ${PLAYER_LIMITS.power.min}`)
  } else if (config.startingPower > config.maxPower) {
    errors.push('Starting power cannot exceed max power')
  }

  if (config.maxPower < 1) {
    errors.push('Max power must be at least 1')
  } else if (config.maxPower > PLAYER_LIMITS.power.max) {
    warnings.push(`Max power is very high (${config.maxPower})`)
  }

  // Validate hitbox
  if (config.hitbox.radius < PLAYER_LIMITS.hitboxRadius.min) {
    errors.push(`Hitbox radius must be at least ${PLAYER_LIMITS.hitboxRadius.min}`)
  } else if (config.hitbox.radius > PLAYER_LIMITS.hitboxRadius.max) {
    warnings.push(`Hitbox radius is very large (${config.hitbox.radius})`)
  }

  // Validate graze
  if (config.grazeRadius < 0) {
    errors.push('Graze radius cannot be negative')
  }
  if (config.grazeBonus < 0) {
    errors.push('Graze bonus cannot be negative')
  }

  // Validate weapons
  if (config.weapons.length === 0) {
    warnings.push('Player has no weapons configured')
  } else if (config.weapons.length > PLAYER_LIMITS.maxWeapons) {
    warnings.push(`Player has many weapons (${config.weapons.length})`)
  }

  const primaryWeapons = config.weapons.filter((w) => w.isPrimary)
  if (config.weapons.length > 0 && primaryWeapons.length === 0) {
    warnings.push('No primary weapon designated')
  } else if (primaryWeapons.length > 1) {
    warnings.push('Multiple primary weapons designated')
  }

  // Validate each weapon
  for (let i = 0; i < config.weapons.length; i++) {
    const weaponResult = validateWeaponConfig(config.weapons[i], i)
    errors.push(...weaponResult.errors)
    warnings.push(...weaponResult.warnings)
  }

  // Validate abilities
  if (config.abilities.length === 0) {
    warnings.push('Player has no abilities configured')
  } else if (config.abilities.length > PLAYER_LIMITS.maxAbilities) {
    warnings.push(`Player has many abilities (${config.abilities.length})`)
  }

  // Validate each ability
  for (let i = 0; i < config.abilities.length; i++) {
    const abilityResult = validateAbilityConfig(config.abilities[i], i)
    errors.push(...abilityResult.errors)
    warnings.push(...abilityResult.warnings)
  }

  // Validate movement
  const movementResult = validateMovementConfig(config.movement)
  errors.push(...movementResult.errors)
  warnings.push(...movementResult.warnings)

  // Validate death penalty
  const deathResult = validateDeathPenaltyConfig(config.deathPenalty)
  errors.push(...deathResult.errors)
  warnings.push(...deathResult.warnings)

  // Validate power-up effect
  const powerUpResult = validatePowerUpEffect(config.powerUpEffect)
  errors.push(...powerUpResult.errors)
  warnings.push(...powerUpResult.warnings)

  return {
    valid: errors.length === 0,
    errors,
    warnings,
  }
}

/**
 * Validates a weapon configuration.
 *
 * @param config - The weapon configuration to validate
 * @param index - The weapon index (for error messages)
 * @returns Validation result with errors and warnings
 */
export function validateWeaponConfig(config: WeaponConfig, index: number): PlayerValidationResult {
  const errors: string[] = []
  const warnings: string[] = []
  const prefix = `Weapon ${index + 1}:`

  // Validate name
  if (!config.name || config.name.trim().length === 0) {
    errors.push(`${prefix} Name cannot be empty`)
  } else if (config.name.length > WEAPON_LIMITS.name.maxLength) {
    errors.push(`${prefix} Name cannot exceed ${WEAPON_LIMITS.name.maxLength} characters`)
  }

  // Validate power required
  if (config.powerRequired < WEAPON_LIMITS.powerRequired.min) {
    errors.push(`${prefix} Power required cannot be negative`)
  }

  // Validate cooldown
  if (config.cooldown < WEAPON_LIMITS.cooldown.min) {
    errors.push(`${prefix} Cooldown cannot be negative`)
  }

  // Validate streams
  if (config.streams.length === 0) {
    warnings.push(`${prefix} Has no shot streams`)
  } else if (config.streams.length > WEAPON_LIMITS.maxStreams) {
    warnings.push(`${prefix} Has many streams (${config.streams.length})`)
  }

  // Validate each stream
  for (let i = 0; i < config.streams.length; i++) {
    const streamResult = validateShotStream(config.streams[i], index, i)
    errors.push(...streamResult.errors)
    warnings.push(...streamResult.warnings)
  }

  return {
    valid: errors.length === 0,
    errors,
    warnings,
  }
}

/**
 * Validates a shot stream.
 *
 * @param stream - The shot stream to validate
 * @param weaponIndex - The weapon index
 * @param streamIndex - The stream index within the weapon
 * @returns Validation result with errors and warnings
 */
export function validateShotStream(
  stream: ShotStream,
  weaponIndex: number,
  streamIndex: number
): PlayerValidationResult {
  const errors: string[] = []
  const warnings: string[] = []
  const prefix = `Weapon ${weaponIndex + 1} Stream ${streamIndex + 1}:`

  // Validate damage
  if (stream.damage < STREAM_LIMITS.damage.min) {
    errors.push(`${prefix} Damage cannot be negative`)
  }

  // Validate fire rate
  if (stream.fireRate < STREAM_LIMITS.fireRate.min) {
    errors.push(`${prefix} Fire rate cannot be negative`)
  } else if (stream.fireRate === 0) {
    warnings.push(`${prefix} Fire rate is zero (weapon won't fire)`)
  }

  // Validate bullet speed
  if (stream.bulletSpeed < STREAM_LIMITS.bulletSpeed.min) {
    errors.push(`${prefix} Bullet speed cannot be negative`)
  } else if (stream.bulletSpeed === 0) {
    warnings.push(`${prefix} Bullet speed is zero`)
  }

  // Validate spread settings
  if (stream.type === 'spread') {
    if (stream.spreadCount < STREAM_LIMITS.spreadCount.min) {
      errors.push(`${prefix} Spread count must be at least 1`)
    }
    if (stream.spreadAngle < 0) {
      errors.push(`${prefix} Spread angle cannot be negative`)
    }
  }

  // Validate homing settings
  if (stream.type === 'homing') {
    if (stream.homingStrength < 0) {
      errors.push(`${prefix} Homing strength cannot be negative`)
    } else if (stream.homingStrength === 0) {
      warnings.push(`${prefix} Homing strength is zero (bullets won't track)`)
    }
  }

  return {
    valid: errors.length === 0,
    errors,
    warnings,
  }
}

/**
 * Validates an ability configuration.
 *
 * @param config - The ability configuration to validate
 * @param index - The ability index (for error messages)
 * @returns Validation result with errors and warnings
 */
export function validateAbilityConfig(config: AbilityConfig, index: number): PlayerValidationResult {
  const errors: string[] = []
  const warnings: string[] = []
  const prefix = `Ability ${index + 1}:`

  // Validate name
  if (!config.name || config.name.trim().length === 0) {
    errors.push(`${prefix} Name cannot be empty`)
  } else if (config.name.length > ABILITY_LIMITS.name.maxLength) {
    errors.push(`${prefix} Name cannot exceed ${ABILITY_LIMITS.name.maxLength} characters`)
  }

  // Validate stock
  if (config.startingStock < ABILITY_LIMITS.stock.min) {
    errors.push(`${prefix} Starting stock cannot be negative`)
  } else if (config.startingStock > config.maxStock) {
    errors.push(`${prefix} Starting stock cannot exceed max stock`)
  }

  if (config.maxStock < 1) {
    errors.push(`${prefix} Max stock must be at least 1`)
  }

  // Validate timing
  if (config.duration < 0) {
    errors.push(`${prefix} Duration cannot be negative`)
  }
  if (config.cooldown < 0) {
    errors.push(`${prefix} Cooldown cannot be negative`)
  }

  // Validate effects
  if (config.damage < 0) {
    errors.push(`${prefix} Damage cannot be negative`)
  }
  if (config.radius < 0) {
    errors.push(`${prefix} Radius cannot be negative`)
  }

  // Validate invincibility
  if (config.grantsInvincibility && config.invincibilityDuration <= 0) {
    warnings.push(`${prefix} Grants invincibility but duration is zero`)
  }

  // Type-specific warnings
  if (config.type === 'bomb' && config.damage === 0) {
    warnings.push(`${prefix} Bomb type has zero damage`)
  }

  return {
    valid: errors.length === 0,
    errors,
    warnings,
  }
}

/**
 * Validates movement configuration.
 *
 * @param config - The movement configuration to validate
 * @returns Validation result with errors and warnings
 */
export function validateMovementConfig(config: PlayerMovementConfig): PlayerValidationResult {
  const errors: string[] = []
  const warnings: string[] = []

  if (config.baseSpeed < 0) {
    errors.push('Base speed cannot be negative')
  } else if (config.baseSpeed === 0) {
    warnings.push('Base speed is zero (player cannot move)')
  }

  if (config.focusedSpeed < 0) {
    errors.push('Focused speed cannot be negative')
  }

  if (config.focusedSpeed > config.baseSpeed) {
    warnings.push('Focused speed is faster than base speed')
  }

  if (config.acceleration < 0) {
    errors.push('Acceleration cannot be negative')
  }

  if (config.deceleration < 0) {
    errors.push('Deceleration cannot be negative')
  }

  return {
    valid: errors.length === 0,
    errors,
    warnings,
  }
}

/**
 * Validates death penalty configuration.
 *
 * @param config - The death penalty configuration to validate
 * @returns Validation result with errors and warnings
 */
export function validateDeathPenaltyConfig(config: DeathPenaltyConfig): PlayerValidationResult {
  const errors: string[] = []
  const warnings: string[] = []

  if (config.powerLoss < 0) {
    errors.push('Power loss cannot be negative')
  }

  if (config.scoreLoss < 0 || config.scoreLoss > 1) {
    errors.push('Score loss must be between 0 and 1')
  }

  if (config.respawnInvincibility < 0) {
    errors.push('Respawn invincibility cannot be negative')
  } else if (config.respawnInvincibility === 0) {
    warnings.push('No respawn invincibility (player vulnerable immediately)')
  }

  return {
    valid: errors.length === 0,
    errors,
    warnings,
  }
}

/**
 * Validates power-up effect configuration.
 *
 * @param config - The power-up effect configuration to validate
 * @returns Validation result with errors and warnings
 */
export function validatePowerUpEffect(config: PowerUpEffect): PlayerValidationResult {
  const errors: string[] = []
  const warnings: string[] = []

  if (config.speedMultiplier < 0) {
    errors.push('Speed multiplier cannot be negative')
  }

  if (config.damageMultiplier < 0) {
    errors.push('Damage multiplier cannot be negative')
  }

  if (config.effectDuration < 0) {
    errors.push('Effect duration cannot be negative')
  }

  // Warn if no effects
  if (
    config.powerGain === 0 &&
    config.scoreGain === 0 &&
    config.bombGain === 0 &&
    config.lifeGain === 0 &&
    config.speedMultiplier === 1 &&
    config.damageMultiplier === 1
  ) {
    warnings.push('Power-up has no effects')
  }

  return {
    valid: errors.length === 0,
    errors,
    warnings,
  }
}

/**
 * Clamps a player configuration to valid ranges.
 *
 * @param config - The player configuration to clamp
 * @returns A new clamped configuration
 */
export function clampPlayerConfig(config: PlayerConfig): PlayerConfig {
  const clampedMaxLives = Math.max(PLAYER_LIMITS.lives.min, Math.min(PLAYER_LIMITS.lives.max, config.maxLives))
  const clampedMaxPower = Math.max(1, Math.min(PLAYER_LIMITS.power.max, config.maxPower))

  return {
    ...config,
    name: config.name.slice(0, PLAYER_LIMITS.name.maxLength),
    description: config.description.slice(0, PLAYER_LIMITS.description.maxLength),
    startingLives: Math.max(
      PLAYER_LIMITS.lives.min,
      Math.min(clampedMaxLives, config.startingLives)
    ),
    maxLives: clampedMaxLives,
    startingPower: Math.max(
      PLAYER_LIMITS.power.min,
      Math.min(clampedMaxPower, config.startingPower)
    ),
    maxPower: clampedMaxPower,
    hitbox: {
      ...config.hitbox,
      radius: Math.max(
        PLAYER_LIMITS.hitboxRadius.min,
        Math.min(PLAYER_LIMITS.hitboxRadius.max, config.hitbox.radius)
      ),
    },
    grazeBonus: Math.max(
      PLAYER_LIMITS.grazeBonus.min,
      Math.min(PLAYER_LIMITS.grazeBonus.max, config.grazeBonus)
    ),
    grazeRadius: Math.max(
      PLAYER_LIMITS.grazeRadius.min,
      Math.min(PLAYER_LIMITS.grazeRadius.max, config.grazeRadius)
    ),
    weapons: config.weapons.slice(0, PLAYER_LIMITS.maxWeapons).map((w, i) => clampWeaponConfig(w)),
    abilities: config.abilities
      .slice(0, PLAYER_LIMITS.maxAbilities)
      .map((a) => clampAbilityConfig(a)),
    movement: clampMovementConfig(config.movement),
    deathPenalty: clampDeathPenaltyConfig(config.deathPenalty),
    powerUpEffect: clampPowerUpEffect(config.powerUpEffect),
  }
}

/**
 * Clamps a weapon configuration to valid ranges.
 *
 * @param config - The weapon configuration to clamp
 * @returns A new clamped configuration
 */
export function clampWeaponConfig(config: WeaponConfig): WeaponConfig {
  return {
    ...config,
    name: config.name.slice(0, WEAPON_LIMITS.name.maxLength),
    powerRequired: Math.max(
      WEAPON_LIMITS.powerRequired.min,
      Math.min(WEAPON_LIMITS.powerRequired.max, config.powerRequired)
    ),
    cooldown: Math.max(
      WEAPON_LIMITS.cooldown.min,
      Math.min(WEAPON_LIMITS.cooldown.max, config.cooldown)
    ),
    streams: config.streams.slice(0, WEAPON_LIMITS.maxStreams).map((s) => clampShotStream(s)),
  }
}

/**
 * Clamps a shot stream to valid ranges.
 *
 * @param stream - The shot stream to clamp
 * @returns A new clamped stream
 */
export function clampShotStream(stream: ShotStream): ShotStream {
  return {
    ...stream,
    damage: Math.max(STREAM_LIMITS.damage.min, Math.min(STREAM_LIMITS.damage.max, stream.damage)),
    fireRate: Math.max(
      STREAM_LIMITS.fireRate.min,
      Math.min(STREAM_LIMITS.fireRate.max, stream.fireRate)
    ),
    bulletSpeed: Math.max(
      STREAM_LIMITS.bulletSpeed.min,
      Math.min(STREAM_LIMITS.bulletSpeed.max, stream.bulletSpeed)
    ),
    offsetX: Math.max(STREAM_LIMITS.offset.min, Math.min(STREAM_LIMITS.offset.max, stream.offsetX)),
    offsetY: Math.max(STREAM_LIMITS.offset.min, Math.min(STREAM_LIMITS.offset.max, stream.offsetY)),
    angle: Math.max(STREAM_LIMITS.angle.min, Math.min(STREAM_LIMITS.angle.max, stream.angle)),
    spreadCount: Math.max(
      STREAM_LIMITS.spreadCount.min,
      Math.min(STREAM_LIMITS.spreadCount.max, stream.spreadCount)
    ),
    spreadAngle: Math.max(
      STREAM_LIMITS.spreadAngle.min,
      Math.min(STREAM_LIMITS.spreadAngle.max, stream.spreadAngle)
    ),
    homingStrength: Math.max(
      STREAM_LIMITS.homingStrength.min,
      Math.min(STREAM_LIMITS.homingStrength.max, stream.homingStrength)
    ),
  }
}

/**
 * Clamps an ability configuration to valid ranges.
 *
 * @param config - The ability configuration to clamp
 * @returns A new clamped configuration
 */
export function clampAbilityConfig(config: AbilityConfig): AbilityConfig {
  const clampedMaxStock = Math.max(1, Math.min(ABILITY_LIMITS.stock.max, config.maxStock))

  return {
    ...config,
    name: config.name.slice(0, ABILITY_LIMITS.name.maxLength),
    startingStock: Math.max(
      ABILITY_LIMITS.stock.min,
      Math.min(clampedMaxStock, config.startingStock)
    ),
    maxStock: clampedMaxStock,
    duration: Math.max(
      ABILITY_LIMITS.duration.min,
      Math.min(ABILITY_LIMITS.duration.max, config.duration)
    ),
    cooldown: Math.max(
      ABILITY_LIMITS.cooldown.min,
      Math.min(ABILITY_LIMITS.cooldown.max, config.cooldown)
    ),
    damage: Math.max(
      ABILITY_LIMITS.damage.min,
      Math.min(ABILITY_LIMITS.damage.max, config.damage)
    ),
    radius: Math.max(
      ABILITY_LIMITS.radius.min,
      Math.min(ABILITY_LIMITS.radius.max, config.radius)
    ),
    invincibilityDuration: Math.max(
      ABILITY_LIMITS.invincibilityDuration.min,
      Math.min(ABILITY_LIMITS.invincibilityDuration.max, config.invincibilityDuration)
    ),
  }
}

/**
 * Clamps movement configuration to valid ranges.
 *
 * @param config - The movement configuration to clamp
 * @returns A new clamped configuration
 */
export function clampMovementConfig(config: PlayerMovementConfig): PlayerMovementConfig {
  return {
    ...config,
    baseSpeed: Math.max(
      MOVEMENT_LIMITS.speed.min,
      Math.min(MOVEMENT_LIMITS.speed.max, config.baseSpeed)
    ),
    focusedSpeed: Math.max(
      MOVEMENT_LIMITS.speed.min,
      Math.min(MOVEMENT_LIMITS.speed.max, config.focusedSpeed)
    ),
    acceleration: Math.max(
      MOVEMENT_LIMITS.acceleration.min,
      Math.min(MOVEMENT_LIMITS.acceleration.max, config.acceleration)
    ),
    deceleration: Math.max(
      MOVEMENT_LIMITS.deceleration.min,
      Math.min(MOVEMENT_LIMITS.deceleration.max, config.deceleration)
    ),
  }
}

/**
 * Clamps death penalty configuration to valid ranges.
 *
 * @param config - The death penalty configuration to clamp
 * @returns A new clamped configuration
 */
export function clampDeathPenaltyConfig(config: DeathPenaltyConfig): DeathPenaltyConfig {
  return {
    ...config,
    powerLoss: Math.max(
      DEATH_PENALTY_LIMITS.powerLoss.min,
      Math.min(DEATH_PENALTY_LIMITS.powerLoss.max, config.powerLoss)
    ),
    scoreLoss: Math.max(
      DEATH_PENALTY_LIMITS.scoreLoss.min,
      Math.min(DEATH_PENALTY_LIMITS.scoreLoss.max, config.scoreLoss)
    ),
    respawnInvincibility: Math.max(
      DEATH_PENALTY_LIMITS.respawnInvincibility.min,
      Math.min(DEATH_PENALTY_LIMITS.respawnInvincibility.max, config.respawnInvincibility)
    ),
  }
}

/**
 * Clamps power-up effect configuration to valid ranges.
 *
 * @param config - The power-up effect configuration to clamp
 * @returns A new clamped configuration
 */
export function clampPowerUpEffect(config: PowerUpEffect): PowerUpEffect {
  return {
    ...config,
    powerGain: Math.max(
      POWERUP_LIMITS.powerGain.min,
      Math.min(POWERUP_LIMITS.powerGain.max, config.powerGain)
    ),
    scoreGain: Math.max(
      POWERUP_LIMITS.scoreGain.min,
      Math.min(POWERUP_LIMITS.scoreGain.max, config.scoreGain)
    ),
    bombGain: Math.max(
      POWERUP_LIMITS.bombGain.min,
      Math.min(POWERUP_LIMITS.bombGain.max, config.bombGain)
    ),
    lifeGain: Math.max(
      POWERUP_LIMITS.lifeGain.min,
      Math.min(POWERUP_LIMITS.lifeGain.max, config.lifeGain)
    ),
    speedMultiplier: Math.max(
      POWERUP_LIMITS.multiplier.min,
      Math.min(POWERUP_LIMITS.multiplier.max, config.speedMultiplier)
    ),
    damageMultiplier: Math.max(
      POWERUP_LIMITS.multiplier.min,
      Math.min(POWERUP_LIMITS.multiplier.max, config.damageMultiplier)
    ),
    effectDuration: Math.max(
      POWERUP_LIMITS.duration.min,
      Math.min(POWERUP_LIMITS.duration.max, config.effectDuration)
    ),
  }
}

/**
 * Checks if a player configuration is valid.
 *
 * @param config - The player configuration to check
 * @returns True if the configuration is valid
 */
export function isValidPlayerConfig(config: PlayerConfig): boolean {
  return validatePlayerConfig(config).valid
}

/**
 * Calculates player statistics.
 *
 * @param config - The player configuration
 * @returns Player statistics
 */
export function getPlayerStats(config: PlayerConfig): {
  weaponCount: number
  totalStreams: number
  abilityCount: number
  totalDPS: number
  hasHoming: boolean
  hasSpread: boolean
  complexity: 'simple' | 'moderate' | 'complex'
} {
  const weaponCount = config.weapons.length
  const totalStreams = config.weapons.reduce((sum, w) => sum + w.streams.length, 0)
  const abilityCount = config.abilities.length

  // Calculate total DPS (damage per second)
  let totalDPS = 0
  for (const weapon of config.weapons) {
    for (const stream of weapon.streams) {
      const shotsPerSecond = stream.fireRate
      const damagePerShot = stream.damage * (stream.type === 'spread' ? stream.spreadCount : 1)
      totalDPS += shotsPerSecond * damagePerShot
    }
  }

  // Check for special shot types
  const hasHoming = config.weapons.some((w) => w.streams.some((s) => s.type === 'homing'))
  const hasSpread = config.weapons.some((w) => w.streams.some((s) => s.type === 'spread'))

  // Calculate complexity
  let complexity: 'simple' | 'moderate' | 'complex' = 'simple'
  if (weaponCount >= 3 || totalStreams >= 8 || abilityCount >= 3) {
    complexity = 'complex'
  } else if (weaponCount >= 2 || totalStreams >= 4 || abilityCount >= 2) {
    complexity = 'moderate'
  }

  return {
    weaponCount,
    totalStreams,
    abilityCount,
    totalDPS: Math.round(totalDPS),
    hasHoming,
    hasSpread,
    complexity,
  }
}
