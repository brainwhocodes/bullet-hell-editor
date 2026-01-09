/**
 * Preview system type definitions.
 *
 * Defines interfaces for game preview, playback control,
 * and debug visualization.
 *
 * @module types/preview
 */

/**
 * Preview playback state.
 */
export type PlaybackState = 'stopped' | 'playing' | 'paused' | 'stepping'

/**
 * Preview speed presets.
 */
export type SpeedPreset = 0.25 | 0.5 | 1 | 2 | 4

/**
 * Debug overlay options.
 */
export interface DebugOverlayOptions {
  /** Show hitboxes/collision bounds */
  showHitboxes: boolean
  /** Show bullet trajectories */
  showTrajectories: boolean
  /** Show spawn points */
  showSpawnPoints: boolean
  /** Show grid overlay */
  showGrid: boolean
  /** Show FPS counter */
  showFps: boolean
  /** Show entity count */
  showEntityCount: boolean
  /** Show pattern timing */
  showPatternTiming: boolean
  /** Highlight dangerous zones */
  showDangerZones: boolean
}

/**
 * Creates default debug overlay options.
 */
export function createDefaultDebugOptions(): DebugOverlayOptions {
  return {
    showHitboxes: false,
    showTrajectories: false,
    showSpawnPoints: false,
    showGrid: false,
    showFps: true,
    showEntityCount: true,
    showPatternTiming: false,
    showDangerZones: false,
  }
}

/**
 * Preview viewport configuration.
 */
export interface ViewportConfig {
  /** Viewport width */
  width: number
  /** Viewport height */
  height: number
  /** Zoom level (1 = 100%) */
  zoom: number
  /** Pan offset X */
  offsetX: number
  /** Pan offset Y */
  offsetY: number
  /** Background color */
  backgroundColor: string
}

/**
 * Creates default viewport configuration.
 */
export function createDefaultViewport(): ViewportConfig {
  return {
    width: 480,
    height: 640,
    zoom: 1,
    offsetX: 0,
    offsetY: 0,
    backgroundColor: '#11111b',
  }
}

/**
 * 2D Vector.
 */
export interface Vector2 {
  x: number
  y: number
}

/**
 * Entity base interface.
 */
export interface Entity {
  /** Unique entity ID */
  id: string
  /** Entity type */
  type: 'player' | 'enemy' | 'bullet' | 'pickup' | 'effect'
  /** Position */
  position: Vector2
  /** Velocity */
  velocity: Vector2
  /** Rotation in radians */
  rotation: number
  /** Scale */
  scale: number
  /** Whether entity is active */
  active: boolean
  /** Time since spawn in ms */
  age: number
}

/**
 * Player entity.
 */
export interface PlayerEntity extends Entity {
  type: 'player'
  /** Health remaining */
  health: number
  /** Maximum health */
  maxHealth: number
  /** Invincibility frames remaining */
  invincibilityFrames: number
  /** Is firing */
  firing: boolean
  /** Is focused (slow movement) */
  focused: boolean
  /** Hitbox radius */
  hitboxRadius: number
  /** Graze radius */
  grazeRadius: number
  /** Lives remaining */
  lives?: number
  /** Bomb count */
  bombs?: number
  /** Power level */
  power?: number
  /** Invulnerable time remaining in ms */
  invulnerableTime?: number
}

/**
 * Bullet entity.
 */
export interface BulletEntity extends Entity {
  type: 'bullet'
  /** Bullet source (player or enemy) */
  source: 'player' | 'enemy'
  /** Damage value */
  damage: number
  /** Hitbox radius */
  hitboxRadius: number
  /** Visual radius */
  visualRadius: number
  /** Color */
  color: string
  /** Pattern ID that spawned this */
  patternId?: string
  /** Grazed by player */
  grazed: boolean
  /** Motion configuration for bullet behavior */
  motion?: import('./motion').MotionConfig
}

/**
 * Enemy entity.
 */
export interface EnemyEntity extends Entity {
  type: 'enemy'
  /** Enemy type ID */
  enemyTypeId: string
  /** Health remaining */
  health: number
  /** Maximum health */
  maxHealth: number
  /** Hitbox radius */
  hitboxRadius: number
  /** Current pattern index */
  currentPatternIndex: number
  /** Pattern timer */
  patternTimer: number
}

/**
 * Effect entity (visual only).
 */
export interface EffectEntity extends Entity {
  type: 'effect'
  /** Effect type */
  effectType: string
  /** Duration in ms */
  duration: number
  /** Color */
  color: string
}

/**
 * Preview session state.
 */
export interface PreviewState {
  /** Playback state */
  playbackState: PlaybackState
  /** Playback speed multiplier */
  speed: SpeedPreset
  /** Current frame number */
  frame: number
  /** Elapsed time in ms */
  elapsedTime: number
  /** Delta time for current frame */
  deltaTime: number
  /** Player entity */
  player: PlayerEntity | null
  /** Enemy entities */
  enemies: EnemyEntity[]
  /** Bullet entities */
  bullets: BulletEntity[]
  /** Effect entities */
  effects: EffectEntity[]
  /** Score */
  score: number
  /** Graze count */
  grazeCount: number
  /** Debug options */
  debugOptions: DebugOverlayOptions
  /** Viewport configuration */
  viewport: ViewportConfig
  /** Is player invincible (debug mode) */
  invincibleMode: boolean
  /** Show player */
  showPlayer: boolean
}

/**
 * Creates default preview state.
 */
export function createDefaultPreviewState(): PreviewState {
  return {
    playbackState: 'stopped',
    speed: 1,
    frame: 0,
    elapsedTime: 0,
    deltaTime: 0,
    player: null,
    enemies: [],
    bullets: [],
    effects: [],
    score: 0,
    grazeCount: 0,
    debugOptions: createDefaultDebugOptions(),
    viewport: createDefaultViewport(),
    invincibleMode: false,
    showPlayer: true,
  }
}

/**
 * Creates default player entity.
 */
export function createDefaultPlayer(): PlayerEntity {
  return {
    id: 'player-1',
    type: 'player',
    position: { x: 240, y: 560 },
    velocity: { x: 0, y: 0 },
    rotation: 0,
    scale: 1,
    active: true,
    age: 0,
    health: 3,
    maxHealth: 3,
    invincibilityFrames: 0,
    firing: false,
    focused: false,
    hitboxRadius: 3,
    grazeRadius: 24,
  }
}

/**
 * Preview input state.
 */
export interface PreviewInput {
  /** Movement direction */
  movement: Vector2
  /** Fire button pressed */
  fire: boolean
  /** Focus button pressed (slow movement) */
  focus: boolean
  /** Bomb button pressed */
  bomb: boolean
}

/**
 * Creates default input state.
 */
export function createDefaultInput(): PreviewInput {
  return {
    movement: { x: 0, y: 0 },
    fire: false,
    focus: false,
    bomb: false,
  }
}

/**
 * Preview statistics.
 */
export interface PreviewStats {
  /** Frames per second */
  fps: number
  /** Frame time in ms */
  frameTime: number
  /** Total bullets spawned */
  bulletsSpawned: number
  /** Total bullets on screen */
  bulletsOnScreen: number
  /** Peak bullets on screen */
  peakBullets: number
  /** Total enemies spawned */
  enemiesSpawned: number
  /** Enemies destroyed */
  enemiesDestroyed: number
  /** Player deaths */
  playerDeaths: number
  /** Total graze count */
  totalGraze: number
}

/**
 * Creates default stats.
 */
export function createDefaultStats(): PreviewStats {
  return {
    fps: 60,
    frameTime: 16.67,
    bulletsSpawned: 0,
    bulletsOnScreen: 0,
    peakBullets: 0,
    enemiesSpawned: 0,
    enemiesDestroyed: 0,
    playerDeaths: 0,
    totalGraze: 0,
  }
}

/**
 * Preview context for what's being previewed.
 */
export interface PreviewContext {
  /** Preview mode */
  mode: 'pattern' | 'enemy' | 'boss' | 'level'
  /** ID of the item being previewed */
  targetId: string
  /** Target name for display */
  targetName: string
}

/**
 * Bullet visual styles.
 */
export const BULLET_STYLES = {
  circle: { shape: 'circle', name: 'Circle' },
  oval: { shape: 'oval', name: 'Oval' },
  rice: { shape: 'rice', name: 'Rice' },
  kunai: { shape: 'kunai', name: 'Kunai' },
  arrow: { shape: 'arrow', name: 'Arrow' },
  star: { shape: 'star', name: 'Star' },
  heart: { shape: 'heart', name: 'Heart' },
} as const

/**
 * Common bullet colors.
 */
export const BULLET_COLORS = {
  red: '#f38ba8',
  orange: '#fab387',
  yellow: '#f9e2af',
  green: '#a6e3a1',
  cyan: '#94e2d5',
  blue: '#89b4fa',
  purple: '#cba6f7',
  pink: '#f5c2e7',
  white: '#cdd6f4',
} as const

/**
 * Preview action types for state management.
 */
export type PreviewAction =
  | { type: 'PLAY' }
  | { type: 'PAUSE' }
  | { type: 'STOP' }
  | { type: 'STEP' }
  | { type: 'SET_SPEED'; speed: SpeedPreset }
  | { type: 'UPDATE_FRAME'; deltaTime: number }
  | { type: 'SPAWN_BULLET'; bullet: BulletEntity }
  | { type: 'SPAWN_ENEMY'; enemy: EnemyEntity }
  | { type: 'SPAWN_EFFECT'; effect: EffectEntity }
  | { type: 'REMOVE_ENTITY'; entityId: string }
  | { type: 'UPDATE_PLAYER'; updates: Partial<PlayerEntity> }
  | { type: 'UPDATE_INPUT'; input: PreviewInput }
  | { type: 'SET_DEBUG_OPTION'; option: keyof DebugOverlayOptions; value: boolean }
  | { type: 'SET_VIEWPORT'; viewport: Partial<ViewportConfig> }
  | { type: 'TOGGLE_INVINCIBLE' }
  | { type: 'TOGGLE_PLAYER' }
  | { type: 'RESET' }
