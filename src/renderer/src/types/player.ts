/**
 * Player type definitions for the bullet hell editor.
 *
 * Defines interfaces for player configuration, weapons, and abilities.
 * Players have customizable movement, weapons, and special abilities.
 *
 * @module types/player
 */

import type { HitboxConfig } from './enemy'
import { createDefaultHitboxConfig } from './enemy'

/**
 * Player movement configuration.
 */
export interface PlayerMovementConfig {
  /** Base movement speed (pixels per second) */
  baseSpeed: number
  /** Focused/slow movement speed */
  focusedSpeed: number
  /** Acceleration rate */
  acceleration: number
  /** Deceleration rate */
  deceleration: number
  /** Whether player can move diagonally at full speed */
  diagonalCorrection: boolean
}

/**
 * Creates a default player movement configuration.
 */
export function createDefaultPlayerMovementConfig(): PlayerMovementConfig {
  return {
    baseSpeed: 400,
    focusedSpeed: 150,
    acceleration: 2000,
    deceleration: 2000,
    diagonalCorrection: true,
  }
}

/**
 * Shot type for player weapons.
 */
export type ShotType = 'straight' | 'spread' | 'homing' | 'laser' | 'wave'

/**
 * A single shot stream in a weapon.
 */
export interface ShotStream {
  /** Unique identifier */
  id: string
  /** Pattern ID for bullet visuals/behavior */
  patternId: string | null
  /** Offset from player center (X) */
  offsetX: number
  /** Offset from player center (Y) */
  offsetY: number
  /** Shot angle relative to player facing (degrees) */
  angle: number
  /** Shot type */
  type: ShotType
  /** Damage per hit */
  damage: number
  /** Shots per second */
  fireRate: number
  /** Bullet speed (pixels per second) */
  bulletSpeed: number
  /** For spread: number of bullets */
  spreadCount: number
  /** For spread: angle between bullets */
  spreadAngle: number
  /** For homing: turn rate (degrees per second) */
  homingStrength: number
}

/**
 * Creates a default shot stream.
 */
export function createDefaultShotStream(id: string): ShotStream {
  return {
    id,
    patternId: null,
    offsetX: 0,
    offsetY: -20,
    angle: -90, // Straight up
    type: 'straight',
    damage: 10,
    fireRate: 10,
    bulletSpeed: 800,
    spreadCount: 1,
    spreadAngle: 15,
    homingStrength: 180,
  }
}

/**
 * A weapon configuration (can have multiple shot streams).
 */
export interface WeaponConfig {
  /** Unique identifier */
  id: string
  /** Display name */
  name: string
  /** Shot streams in this weapon */
  streams: ShotStream[]
  /** Whether this is the primary weapon */
  isPrimary: boolean
  /** Power level required to unlock (0 = always available) */
  powerRequired: number
  /** Cooldown between shots (seconds, 0 = continuous fire) */
  cooldown: number
}

/**
 * Creates a default weapon configuration.
 */
export function createDefaultWeaponConfig(id: string, name: string): WeaponConfig {
  return {
    id,
    name,
    streams: [createDefaultShotStream(`${id}-stream-1`)],
    isPrimary: true,
    powerRequired: 0,
    cooldown: 0,
  }
}

/**
 * Special ability types.
 */
export type AbilityType = 'bomb' | 'shield' | 'slowmo' | 'dash' | 'absorb'

/**
 * Special ability configuration.
 */
export interface AbilityConfig {
  /** Unique identifier */
  id: string
  /** Display name */
  name: string
  /** Ability type */
  type: AbilityType
  /** Starting stock count */
  startingStock: number
  /** Maximum stock */
  maxStock: number
  /** Duration in seconds (0 = instant) */
  duration: number
  /** Cooldown after use (seconds) */
  cooldown: number
  /** Damage dealt (for bomb-type) */
  damage: number
  /** Effect radius (pixels) */
  radius: number
  /** Whether it clears bullets on screen */
  clearsBullets: boolean
  /** Whether player is invincible during ability */
  grantsInvincibility: boolean
  /** Invincibility duration (seconds) */
  invincibilityDuration: number
}

/**
 * Creates a default bomb ability.
 */
export function createDefaultBombAbility(id: string): AbilityConfig {
  return {
    id,
    name: 'Bomb',
    type: 'bomb',
    startingStock: 3,
    maxStock: 6,
    duration: 1.5,
    cooldown: 0,
    damage: 100,
    radius: 300,
    clearsBullets: true,
    grantsInvincibility: true,
    invincibilityDuration: 2,
  }
}

/**
 * Creates a default shield ability.
 */
export function createDefaultShieldAbility(id: string): AbilityConfig {
  return {
    id,
    name: 'Shield',
    type: 'shield',
    startingStock: 2,
    maxStock: 4,
    duration: 3,
    cooldown: 1,
    damage: 0,
    radius: 50,
    clearsBullets: false,
    grantsInvincibility: true,
    invincibilityDuration: 3,
  }
}

/**
 * Power-up effect when collected.
 */
export interface PowerUpEffect {
  /** Effect on power level */
  powerGain: number
  /** Effect on score */
  scoreGain: number
  /** Effect on bomb stock */
  bombGain: number
  /** Effect on lives */
  lifeGain: number
  /** Temporary speed multiplier */
  speedMultiplier: number
  /** Temporary damage multiplier */
  damageMultiplier: number
  /** Effect duration (seconds, 0 = permanent) */
  effectDuration: number
}

/**
 * Creates default power-up effects.
 */
export function createDefaultPowerUpEffect(): PowerUpEffect {
  return {
    powerGain: 1,
    scoreGain: 100,
    bombGain: 0,
    lifeGain: 0,
    speedMultiplier: 1,
    damageMultiplier: 1,
    effectDuration: 0,
  }
}

/**
 * Death penalty configuration.
 */
export interface DeathPenaltyConfig {
  /** Power levels lost on death */
  powerLoss: number
  /** Whether to lose all power on death */
  losesAllPower: boolean
  /** Score multiplier lost (0-1) */
  scoreLoss: number
  /** Respawn invincibility duration (seconds) */
  respawnInvincibility: number
  /** Respawn position ('center' | 'death' | 'bottom') */
  respawnPosition: 'center' | 'death' | 'bottom'
}

/**
 * Creates default death penalty configuration.
 */
export function createDefaultDeathPenaltyConfig(): DeathPenaltyConfig {
  return {
    powerLoss: 2,
    losesAllPower: false,
    scoreLoss: 0,
    respawnInvincibility: 3,
    respawnPosition: 'bottom',
  }
}

/**
 * Complete player configuration.
 */
export interface PlayerConfig {
  /** Unique identifier */
  id: string
  /** Display name */
  name: string
  /** Character description */
  description: string
  /** Sprite asset ID */
  spriteId: string | null
  /** Hitbox configuration */
  hitbox: HitboxConfig
  /** Movement configuration */
  movement: PlayerMovementConfig
  /** Starting lives */
  startingLives: number
  /** Maximum lives */
  maxLives: number
  /** Starting power level */
  startingPower: number
  /** Maximum power level */
  maxPower: number
  /** Weapons available to player */
  weapons: WeaponConfig[]
  /** Special abilities */
  abilities: AbilityConfig[]
  /** Power-up configuration */
  powerUpEffect: PowerUpEffect
  /** Death penalty */
  deathPenalty: DeathPenaltyConfig
  /** Graze bonus points (when bullet passes close) */
  grazeBonus: number
  /** Graze radius (pixels from hitbox) */
  grazeRadius: number
  /** Preview color (hex) */
  previewColor: string
}

/**
 * Creates a default player configuration.
 */
export function createDefaultPlayerConfig(id: string): PlayerConfig {
  const hitbox = createDefaultHitboxConfig()
  hitbox.shape = 'circle'
  hitbox.radius = 3 // Small hitbox for bullet hell

  return {
    id,
    name: 'New Player',
    description: '',
    spriteId: null,
    hitbox,
    movement: createDefaultPlayerMovementConfig(),
    startingLives: 3,
    maxLives: 9,
    startingPower: 0,
    maxPower: 8,
    weapons: [createDefaultWeaponConfig(`${id}-weapon-1`, 'Primary Shot')],
    abilities: [createDefaultBombAbility(`${id}-bomb`)],
    powerUpEffect: createDefaultPowerUpEffect(),
    deathPenalty: createDefaultDeathPenaltyConfig(),
    grazeBonus: 10,
    grazeRadius: 20,
    previewColor: '#89b4fa',
  }
}

/**
 * Player entity as stored in the database.
 */
export interface Player {
  /** Unique identifier */
  id: string
  /** Project this player belongs to */
  projectId: string
  /** Display name */
  name: string
  /** Full configuration data */
  config: PlayerConfig
  /** Creation timestamp */
  createdAt: number
  /** Last update timestamp */
  updatedAt: number
}

/**
 * Validation result for player configuration.
 */
export interface PlayerValidationResult {
  /** Whether configuration is valid */
  valid: boolean
  /** List of validation errors */
  errors: string[]
  /** List of validation warnings */
  warnings: string[]
}
