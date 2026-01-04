/**
 * Power-up type definitions for the bullet hell editor.
 *
 * Defines interfaces for power-up configuration, effects, and stacking behavior.
 *
 * @module types/powerup
 */

/**
 * Power-up category types.
 */
export type PowerUpCategory = 'weapon' | 'defense' | 'mobility' | 'utility' | 'score'

/**
 * Power-up rarity levels affecting drop rates and effect strength.
 */
export type PowerUpRarity = 'common' | 'uncommon' | 'rare' | 'legendary'

/**
 * How power-ups stack when collected multiple times.
 */
export type StackingBehavior = 'replace' | 'stack' | 'refresh' | 'ignore'

/**
 * Visual effect types for power-up collection.
 */
export type CollectionEffectType = 'none' | 'flash' | 'particles' | 'aura' | 'custom'

/**
 * Stat modifier types that power-ups can affect.
 */
export type StatModifierType =
  | 'damage'
  | 'fire_rate'
  | 'bullet_speed'
  | 'bullet_size'
  | 'spread'
  | 'health'
  | 'shield'
  | 'speed'
  | 'hitbox_size'
  | 'score_multiplier'
  | 'bomb_count'
  | 'lives'
  | 'invincibility'

/**
 * How the stat modifier is applied.
 */
export type ModifierOperation = 'add' | 'multiply' | 'set'

/**
 * A single stat modifier configuration.
 */
export interface StatModifier {
  /** The stat being modified */
  stat: StatModifierType
  /** How the modifier is applied */
  operation: ModifierOperation
  /** The value to apply */
  value: number
}

/**
 * Creates a default stat modifier.
 */
export function createDefaultStatModifier(): StatModifier {
  return {
    stat: 'damage',
    operation: 'multiply',
    value: 1.5,
  }
}

/**
 * Visual configuration for power-up appearance.
 */
export interface PowerUpVisual {
  /** Sprite asset ID */
  spriteId: string | null
  /** Preview color for editor (hex) */
  color: string
  /** Size in pixels */
  size: number
  /** Whether the power-up rotates */
  rotating: boolean
  /** Rotation speed in degrees per second */
  rotationSpeed: number
  /** Whether the power-up bobs up and down */
  bobbing: boolean
  /** Bobbing amplitude in pixels */
  bobbingAmplitude: number
  /** Bobbing speed */
  bobbingSpeed: number
  /** Glow effect enabled */
  glowEnabled: boolean
  /** Glow color (hex) */
  glowColor: string
}

/**
 * Creates a default power-up visual configuration.
 */
export function createDefaultPowerUpVisual(): PowerUpVisual {
  return {
    spriteId: null,
    color: '#a6e3a1',
    size: 24,
    rotating: true,
    rotationSpeed: 90,
    bobbing: true,
    bobbingAmplitude: 4,
    bobbingSpeed: 2,
    glowEnabled: true,
    glowColor: '#a6e3a1',
  }
}

/**
 * Audio configuration for power-up events.
 */
export interface PowerUpAudio {
  /** Sound effect on collection */
  collectSoundId: string | null
  /** Sound effect when power-up expires */
  expireSoundId: string | null
  /** Volume multiplier (0-1) */
  volume: number
}

/**
 * Creates a default power-up audio configuration.
 */
export function createDefaultPowerUpAudio(): PowerUpAudio {
  return {
    collectSoundId: null,
    expireSoundId: null,
    volume: 1.0,
  }
}

/**
 * Collection effect configuration.
 */
export interface CollectionEffect {
  /** Type of visual effect */
  type: CollectionEffectType
  /** Duration of effect in seconds */
  duration: number
  /** Color of effect (hex) */
  color: string
  /** VFX asset ID for custom effect */
  vfxId: string | null
}

/**
 * Creates a default collection effect.
 */
export function createDefaultCollectionEffect(): CollectionEffect {
  return {
    type: 'flash',
    duration: 0.2,
    color: '#ffffff',
    vfxId: null,
  }
}

/**
 * Complete power-up configuration.
 */
export interface PowerUpConfig {
  /** Unique identifier */
  id: string
  /** Display name */
  name: string
  /** Description shown to player */
  description: string
  /** Category of power-up */
  category: PowerUpCategory
  /** Rarity level */
  rarity: PowerUpRarity
  /** Duration in seconds (0 = instant/permanent) */
  duration: number
  /** Whether the power-up is a permanent upgrade */
  permanent: boolean
  /** Stat modifiers applied by this power-up */
  modifiers: StatModifier[]
  /** How this power-up stacks with itself */
  stackingBehavior: StackingBehavior
  /** Maximum stack count (for 'stack' behavior) */
  maxStacks: number
  /** Visual configuration */
  visual: PowerUpVisual
  /** Audio configuration */
  audio: PowerUpAudio
  /** Collection effect configuration */
  collectionEffect: CollectionEffect
  /** Drop weight for random selection */
  dropWeight: number
  /** Whether this power-up can spawn naturally */
  naturalSpawn: boolean
  /** Score bonus on collection */
  scoreBonus: number
}

/**
 * Creates a default power-up configuration.
 */
export function createDefaultPowerUpConfig(id: string): PowerUpConfig {
  return {
    id,
    name: 'New Power-Up',
    description: 'A new power-up',
    category: 'weapon',
    rarity: 'common',
    duration: 10,
    permanent: false,
    modifiers: [],
    stackingBehavior: 'refresh',
    maxStacks: 3,
    visual: createDefaultPowerUpVisual(),
    audio: createDefaultPowerUpAudio(),
    collectionEffect: createDefaultCollectionEffect(),
    dropWeight: 1.0,
    naturalSpawn: true,
    scoreBonus: 100,
  }
}

/**
 * Power-up entity as stored in the database.
 */
export interface PowerUp {
  /** Unique identifier */
  id: string
  /** Project this power-up belongs to */
  projectId: string
  /** Display name */
  name: string
  /** Full configuration data */
  config: PowerUpConfig
  /** Creation timestamp */
  createdAt: number
  /** Last update timestamp */
  updatedAt: number
}

/**
 * Validation result for power-up configuration.
 */
export interface PowerUpValidationResult {
  /** Whether configuration is valid */
  valid: boolean
  /** List of validation errors */
  errors: string[]
  /** List of validation warnings */
  warnings: string[]
}

/**
 * Active power-up state during gameplay.
 */
export interface ActivePowerUp {
  /** Power-up configuration ID */
  powerUpId: string
  /** Time remaining in seconds */
  timeRemaining: number
  /** Current stack count */
  stacks: number
}

/**
 * Rarity color mapping for UI.
 */
export const RARITY_COLORS: Record<PowerUpRarity, string> = {
  common: '#9ca3af',
  uncommon: '#22c55e',
  rare: '#3b82f6',
  legendary: '#f59e0b',
}

/**
 * Category icon mapping for UI.
 */
export const CATEGORY_ICONS: Record<PowerUpCategory, string> = {
  weapon: '⚔️',
  defense: '🛡️',
  mobility: '💨',
  utility: '🔧',
  score: '⭐',
}
