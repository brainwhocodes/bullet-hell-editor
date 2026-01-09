/**
 * Level type definitions for the bullet hell editor.
 *
 * Defines interfaces for level configuration, waves, and spawn points.
 * Levels contain multiple waves of enemies with spawn patterns and timing.
 *
 * @module types/level
 */

/**
 * Spawn point position on the screen.
 */
export interface SpawnPoint {
  /** Unique identifier for this spawn point */
  id: string
  /** X position (0-100% of screen width) */
  x: number
  /** Y position (0-100% of screen height) */
  y: number
  /** Display name for this spawn point */
  name: string
}

/**
 * Individual enemy spawn within a wave.
 */
export interface EnemySpawn {
  /** Unique identifier for this spawn */
  id: string
  /** Reference to enemy configuration ID */
  enemyId: string
  /** Spawn point ID or 'custom' for custom position */
  spawnPointId: string
  /** Custom X position if spawnPointId is 'custom' */
  customX: number
  /** Custom Y position if spawnPointId is 'custom' */
  customY: number
  /** Delay in seconds after wave starts */
  delay: number
  /** Formation type for grouped spawning */
  formation: 'single' | 'line' | 'v-shape' | 'circle' | 'random'
  /** Number of enemies if formation is not 'single' */
  count: number
  /** Spacing between enemies in formation (pixels) */
  spacing: number
}

/**
 * A wave of enemies in a level.
 */
export interface LevelWave {
  /** Unique identifier for this wave */
  id: string
  /** Display name for the wave */
  name: string
  /** Wave number (1-indexed) */
  waveNumber: number
  /** Delay before wave starts (seconds after previous wave ends) */
  startDelay: number
  /** Enemy spawns in this wave */
  spawns: EnemySpawn[]
  /** Trigger condition for this wave */
  trigger: 'auto' | 'timer' | 'enemies_cleared' | 'boss_phase'
  /** Timer value in seconds (if trigger is 'timer') */
  timerValue: number
  /** Percentage of enemies that must be cleared (if trigger is 'enemies_cleared') */
  clearPercentage: number
  /** Boss phase number to wait for (if trigger is 'boss_phase') */
  bossPhaseNumber: number
}

/**
 * Creates a default level wave configuration.
 */
export function createDefaultLevelWave(id: string, waveNumber: number): LevelWave {
  return {
    id,
    name: `Wave ${waveNumber}`,
    waveNumber,
    startDelay: 2,
    spawns: [],
    trigger: 'auto',
    timerValue: 0,
    clearPercentage: 100,
    bossPhaseNumber: 1,
  }
}

/**
 * Creates a default enemy spawn.
 */
export function createDefaultEnemySpawn(id: string): EnemySpawn {
  return {
    id,
    enemyId: '',
    spawnPointId: '',
    customX: 50,
    customY: 10,
    delay: 0,
    formation: 'single',
    count: 1,
    spacing: 50,
  }
}

/**
 * Creates a default spawn point.
 */
export function createDefaultSpawnPoint(id: string, x: number, y: number): SpawnPoint {
  return {
    id,
    x,
    y,
    name: 'Spawn Point',
  }
}

/**
 * Background scrolling configuration.
 */
export interface BackgroundConfig {
  /** Background asset ID */
  assetId: string | null
  /** Scroll speed (pixels per second) */
  scrollSpeed: number
  /** Scroll direction angle (0 = down, 90 = right) */
  scrollAngle: number
  /** Whether background loops */
  loop: boolean
  /** Parallax layer configurations */
  parallaxLayers: ParallaxLayer[]
}

/**
 * A single parallax layer in the background.
 */
export interface ParallaxLayer {
  /** Unique identifier for this layer */
  id: string
  /** Asset ID for this layer */
  assetId: string | null
  /** Depth factor (0-1, where 0 is closest, 1 is farthest) */
  depth: number
  /** Speed multiplier relative to main scroll */
  speedMultiplier: number
}

/**
 * Creates a default background configuration.
 */
export function createDefaultBackgroundConfig(): BackgroundConfig {
  return {
    assetId: null,
    scrollSpeed: 50,
    scrollAngle: 0,
    loop: true,
    parallaxLayers: [],
  }
}

/**
 * Level completion condition.
 */
export type LevelEndCondition = 'waves_complete' | 'boss_defeated' | 'timer' | 'score'

/**
 * Complete level configuration.
 */
export interface LevelConfig {
  /** Unique identifier */
  id: string
  /** Display name */
  name: string
  /** Level description */
  description: string
  /** Level difficulty (1-10) */
  difficulty: number
  /** Level duration in seconds (0 = unlimited) */
  duration: number
  /** Spawn points available in this level */
  spawnPoints: SpawnPoint[]
  /** Waves of enemies */
  waves: LevelWave[]
  /** Boss to appear at end of level (null = no boss) */
  bossId: string | null
  /** When boss appears (after which wave completes) */
  bossAppearAfterWave: number
  /** Background configuration */
  background: BackgroundConfig
  /** End condition for the level */
  endCondition: LevelEndCondition
  /** Target value for end condition (score, time, etc.) */
  endConditionValue: number
  /** Whether level has checkpoints */
  hasCheckpoints: boolean
  /** Music asset ID to play */
  musicId: string | null
  /** Music volume (0-1) */
  musicVolume: number
  /** Timeline ID for scripted events (null = no timeline) */
  timelineId: string | null
}

/**
 * Creates default spawn points for a level.
 */
export function createDefaultSpawnPoints(): SpawnPoint[] {
  return [
    { id: 'spawn-top-left', x: 20, y: 5, name: 'Top Left' },
    { id: 'spawn-top-center', x: 50, y: 5, name: 'Top Center' },
    { id: 'spawn-top-right', x: 80, y: 5, name: 'Top Right' },
    { id: 'spawn-left', x: 5, y: 30, name: 'Left Side' },
    { id: 'spawn-right', x: 95, y: 30, name: 'Right Side' },
  ]
}

/**
 * Creates a default level configuration.
 */
export function createDefaultLevelConfig(id: string): LevelConfig {
  return {
    id,
    name: 'New Level',
    description: '',
    difficulty: 5,
    duration: 0,
    spawnPoints: createDefaultSpawnPoints(),
    waves: [createDefaultLevelWave(`${id}-wave-1`, 1)],
    bossId: null,
    bossAppearAfterWave: 0,
    background: createDefaultBackgroundConfig(),
    endCondition: 'waves_complete',
    endConditionValue: 0,
    hasCheckpoints: false,
    musicId: null,
    musicVolume: 0.8,
    timelineId: null,
  }
}

/**
 * Level entity as stored in the database.
 */
export interface Level {
  /** Unique identifier */
  id: string
  /** Project this level belongs to */
  projectId: string
  /** Display name */
  name: string
  /** Full configuration data */
  config: LevelConfig
  /** Order in level sequence */
  sortOrder: number
  /** Creation timestamp */
  createdAt: number
  /** Last update timestamp */
  updatedAt: number
}

/**
 * Validation result for level configuration.
 */
export interface LevelValidationResult {
  /** Whether configuration is valid */
  valid: boolean
  /** List of validation errors */
  errors: string[]
  /** List of validation warnings */
  warnings: string[]
}
