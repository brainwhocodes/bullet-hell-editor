/**
 * Enemy type definitions for the bullet hell editor.
 *
 * Defines interfaces for enemy configuration, behaviors, and movement.
 *
 * @module types/enemy
 */

/**
 * Available enemy visual types.
 */
export type EnemyVisualType = 'basic' | 'elite' | 'boss' | 'miniboss' | 'turret'

/**
 * Available enemy size categories.
 */
export type EnemySizeCategory = 'small' | 'medium' | 'large' | 'huge'

/**
 * Hitbox shape types.
 */
export type HitboxShape = 'circle' | 'rectangle' | 'polygon'

/**
 * Movement behavior types.
 */
export type MovementType = 'static' | 'linear' | 'patrol' | 'follow' | 'orbit' | 'custom'

/**
 * Hitbox configuration for collision detection.
 */
export interface HitboxConfig {
  /** Shape of the hitbox */
  shape: HitboxShape
  /** Width of the hitbox (for rectangle) */
  width: number
  /** Height of the hitbox (for rectangle) */
  height: number
  /** Radius of the hitbox (for circle) */
  radius: number
  /** Offset from enemy center X */
  offsetX: number
  /** Offset from enemy center Y */
  offsetY: number
}

/**
 * Creates a default hitbox configuration.
 */
export function createDefaultHitboxConfig(): HitboxConfig {
  return {
    shape: 'circle',
    width: 32,
    height: 32,
    radius: 16,
    offsetX: 0,
    offsetY: 0,
  }
}

/**
 * Movement configuration for enemy behavior.
 */
export interface MovementConfig {
  /** Type of movement pattern */
  type: MovementType
  /** Movement speed in pixels per second */
  speed: number
  /** Whether to face movement direction */
  faceDirection: boolean
  /** Initial angle in degrees */
  initialAngle: number
  /** For patrol: waypoints as [x, y] pairs */
  waypoints: [number, number][]
  /** For orbit: radius of orbit */
  orbitRadius: number
  /** For orbit: rotation speed in degrees per second */
  orbitSpeed: number
  /** For follow: tracking strength (0-1) */
  followStrength: number
}

/**
 * Creates a default movement configuration.
 */
export function createDefaultMovementConfig(): MovementConfig {
  return {
    type: 'static',
    speed: 100,
    faceDirection: true,
    initialAngle: 0,
    waypoints: [],
    orbitRadius: 100,
    orbitSpeed: 45,
    followStrength: 0.5,
  }
}

/**
 * Pattern assignment for enemy attacks.
 */
export interface PatternAssignment {
  /** Reference to the pattern ID */
  patternId: string
  /** Delay before pattern starts (seconds) */
  startDelay: number
  /** Whether pattern repeats */
  loop: boolean
  /** Condition to trigger pattern */
  trigger: 'spawn' | 'health' | 'timer' | 'proximity'
  /** Value for condition (health %, timer seconds, distance pixels) */
  triggerValue: number
}

/**
 * Creates a default pattern assignment.
 */
export function createDefaultPatternAssignment(): PatternAssignment {
  return {
    patternId: '',
    startDelay: 0,
    loop: true,
    trigger: 'spawn',
    triggerValue: 0,
  }
}

/**
 * Complete enemy configuration.
 */
export interface EnemyConfig {
  /** Unique identifier */
  id: string
  /** Display name */
  name: string
  /** Visual type category */
  visualType: EnemyVisualType
  /** Size category */
  size: EnemySizeCategory
  /** Maximum health points */
  health: number
  /** Points awarded when defeated */
  scoreValue: number
  /** Sprite asset ID reference */
  spriteId: string | null
  /** Hitbox configuration */
  hitbox: HitboxConfig
  /** Movement configuration */
  movement: MovementConfig
  /** Assigned attack patterns */
  patterns: PatternAssignment[]
  /** Whether enemy can be damaged */
  invulnerable: boolean
  /** Whether enemy damages player on contact */
  contactDamage: boolean
  /** Contact damage amount */
  contactDamageValue: number
  /** Color tint for preview (hex) */
  previewColor: string
}

/**
 * Creates a default enemy configuration.
 */
export function createDefaultEnemyConfig(id: string): EnemyConfig {
  return {
    id,
    name: 'New Enemy',
    visualType: 'basic',
    size: 'medium',
    health: 100,
    scoreValue: 100,
    spriteId: null,
    hitbox: createDefaultHitboxConfig(),
    movement: createDefaultMovementConfig(),
    patterns: [],
    invulnerable: false,
    contactDamage: true,
    contactDamageValue: 10,
    previewColor: '#89b4fa',
  }
}

/**
 * Enemy entity as stored in the database.
 */
export interface Enemy {
  /** Unique identifier */
  id: string
  /** Project this enemy belongs to */
  projectId: string
  /** Display name */
  name: string
  /** Full configuration data */
  config: EnemyConfig
  /** Creation timestamp */
  createdAt: number
  /** Last update timestamp */
  updatedAt: number
}

/**
 * Validation result for enemy configuration.
 */
export interface EnemyValidationResult {
  /** Whether configuration is valid */
  valid: boolean
  /** List of validation errors */
  errors: string[]
  /** List of validation warnings */
  warnings: string[]
}
