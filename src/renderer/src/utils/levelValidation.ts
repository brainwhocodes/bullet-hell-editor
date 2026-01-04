/**
 * Level validation utilities.
 *
 * Provides validation and clamping functions for level configuration values.
 *
 * @module utils/levelValidation
 */

import type {
  LevelConfig,
  LevelWave,
  EnemySpawn,
  SpawnPoint,
  LevelValidationResult,
} from '../types/level'

// Validation constants
export const LEVEL_LIMITS = {
  name: { minLength: 1, maxLength: 64 },
  description: { maxLength: 500 },
  difficulty: { min: 1, max: 10 },
  duration: { min: 0, max: 3600 },
  maxWaves: 50,
  maxSpawnPoints: 20,
} as const

export const WAVE_LIMITS = {
  name: { minLength: 1, maxLength: 64 },
  startDelay: { min: 0, max: 120 },
  timerValue: { min: 0, max: 300 },
  clearPercentage: { min: 0, max: 100 },
  bossPhaseNumber: { min: 1, max: 10 },
  maxSpawns: 100,
} as const

export const SPAWN_LIMITS = {
  delay: { min: 0, max: 60 },
  count: { min: 1, max: 50 },
  spacing: { min: 0, max: 500 },
  position: { min: 0, max: 100 },
} as const

export const SPAWN_POINT_LIMITS = {
  name: { minLength: 1, maxLength: 32 },
  position: { min: 0, max: 100 },
} as const

/**
 * Validates a level configuration.
 *
 * @param config - The level configuration to validate
 * @returns Validation result with errors and warnings
 */
export function validateLevelConfig(config: LevelConfig): LevelValidationResult {
  const errors: string[] = []
  const warnings: string[] = []

  // Validate name
  if (!config.name || config.name.trim().length === 0) {
    errors.push('Level name cannot be empty')
  } else if (config.name.length > LEVEL_LIMITS.name.maxLength) {
    errors.push(`Level name cannot exceed ${LEVEL_LIMITS.name.maxLength} characters`)
  }

  // Validate description
  if (config.description.length > LEVEL_LIMITS.description.maxLength) {
    warnings.push(`Description is very long (${config.description.length} chars)`)
  }

  // Validate difficulty
  if (config.difficulty < LEVEL_LIMITS.difficulty.min) {
    errors.push(`Difficulty must be at least ${LEVEL_LIMITS.difficulty.min}`)
  } else if (config.difficulty > LEVEL_LIMITS.difficulty.max) {
    errors.push(`Difficulty cannot exceed ${LEVEL_LIMITS.difficulty.max}`)
  }

  // Validate duration
  if (config.duration < LEVEL_LIMITS.duration.min) {
    errors.push('Duration cannot be negative')
  } else if (config.duration > LEVEL_LIMITS.duration.max) {
    warnings.push(`Duration is very long (${config.duration}s)`)
  }

  // Validate waves
  if (config.waves.length === 0) {
    errors.push('Level must have at least one wave')
  } else if (config.waves.length > LEVEL_LIMITS.maxWaves) {
    warnings.push(`Level has many waves (${config.waves.length})`)
  }

  // Validate each wave
  for (let i = 0; i < config.waves.length; i++) {
    const waveResult = validateWaveConfig(config.waves[i], i)
    errors.push(...waveResult.errors)
    warnings.push(...waveResult.warnings)
  }

  // Validate spawn points
  if (config.spawnPoints.length > LEVEL_LIMITS.maxSpawnPoints) {
    warnings.push(`Level has many spawn points (${config.spawnPoints.length})`)
  }

  for (let i = 0; i < config.spawnPoints.length; i++) {
    const spResult = validateSpawnPoint(config.spawnPoints[i], i)
    errors.push(...spResult.errors)
    warnings.push(...spResult.warnings)
  }

  // Validate boss configuration
  if (config.bossId && config.bossAppearAfterWave > config.waves.length) {
    warnings.push('Boss appears after more waves than exist')
  }

  // Validate end condition
  if (config.endCondition === 'boss_defeated' && !config.bossId) {
    errors.push('End condition is "boss defeated" but no boss is assigned')
  }

  if (config.endCondition === 'timer' && config.endConditionValue <= 0) {
    errors.push('Time-based end condition requires a time value')
  }

  if (config.endCondition === 'score' && config.endConditionValue <= 0) {
    errors.push('Score-based end condition requires a score value')
  }

  // Check for waves with no spawns
  const emptyWaves = config.waves.filter((w) => w.spawns.length === 0)
  if (emptyWaves.length > 0) {
    warnings.push(`${emptyWaves.length} wave(s) have no enemy spawns`)
  }

  // Check for spawns with no enemy assigned
  let unassignedCount = 0
  for (const wave of config.waves) {
    unassignedCount += wave.spawns.filter((s) => !s.enemyId).length
  }
  if (unassignedCount > 0) {
    warnings.push(`${unassignedCount} spawn(s) have no enemy assigned`)
  }

  // Check music volume
  if (config.musicVolume < 0 || config.musicVolume > 1) {
    errors.push('Music volume must be between 0 and 1')
  }

  return {
    valid: errors.length === 0,
    errors,
    warnings,
  }
}

/**
 * Validates a wave configuration.
 *
 * @param config - The wave configuration to validate
 * @param index - The wave index (for error messages)
 * @returns Validation result with errors and warnings
 */
export function validateWaveConfig(config: LevelWave, index: number): LevelValidationResult {
  const errors: string[] = []
  const warnings: string[] = []
  const prefix = `Wave ${index + 1}:`

  // Validate name
  if (!config.name || config.name.trim().length === 0) {
    errors.push(`${prefix} Name cannot be empty`)
  } else if (config.name.length > WAVE_LIMITS.name.maxLength) {
    errors.push(`${prefix} Name cannot exceed ${WAVE_LIMITS.name.maxLength} characters`)
  }

  // Validate start delay
  if (config.startDelay < WAVE_LIMITS.startDelay.min) {
    errors.push(`${prefix} Start delay cannot be negative`)
  } else if (config.startDelay > WAVE_LIMITS.startDelay.max) {
    warnings.push(`${prefix} Start delay is very long`)
  }

  // Validate trigger-specific values
  if (config.trigger === 'timer') {
    if (config.timerValue <= 0) {
      errors.push(`${prefix} Timer trigger requires a positive value`)
    } else if (config.timerValue > WAVE_LIMITS.timerValue.max) {
      warnings.push(`${prefix} Timer value is very long`)
    }
  }

  if (config.trigger === 'enemies_cleared') {
    if (config.clearPercentage < 0 || config.clearPercentage > 100) {
      errors.push(`${prefix} Clear percentage must be between 0 and 100`)
    }
  }

  if (config.trigger === 'boss_phase') {
    if (config.bossPhaseNumber < 1) {
      errors.push(`${prefix} Boss phase number must be at least 1`)
    }
  }

  // Validate spawns
  if (config.spawns.length > WAVE_LIMITS.maxSpawns) {
    warnings.push(`${prefix} Has many spawns (${config.spawns.length})`)
  }

  for (let i = 0; i < config.spawns.length; i++) {
    const spawnResult = validateEnemySpawn(config.spawns[i], index, i)
    errors.push(...spawnResult.errors)
    warnings.push(...spawnResult.warnings)
  }

  return {
    valid: errors.length === 0,
    errors,
    warnings,
  }
}

/**
 * Validates an enemy spawn.
 *
 * @param spawn - The spawn to validate
 * @param waveIndex - The wave index
 * @param spawnIndex - The spawn index within the wave
 * @returns Validation result with errors and warnings
 */
export function validateEnemySpawn(
  spawn: EnemySpawn,
  waveIndex: number,
  spawnIndex: number
): LevelValidationResult {
  const errors: string[] = []
  const warnings: string[] = []
  const prefix = `Wave ${waveIndex + 1} Spawn ${spawnIndex + 1}:`

  // Check enemy assignment
  if (!spawn.enemyId) {
    warnings.push(`${prefix} No enemy assigned`)
  }

  // Validate delay
  if (spawn.delay < SPAWN_LIMITS.delay.min) {
    errors.push(`${prefix} Delay cannot be negative`)
  } else if (spawn.delay > SPAWN_LIMITS.delay.max) {
    warnings.push(`${prefix} Delay is very long`)
  }

  // Validate count for formations
  if (spawn.formation !== 'single') {
    if (spawn.count < SPAWN_LIMITS.count.min) {
      errors.push(`${prefix} Formation count must be at least 1`)
    } else if (spawn.count > SPAWN_LIMITS.count.max) {
      warnings.push(`${prefix} Formation count is very high`)
    }
  }

  // Validate custom position
  if (spawn.spawnPointId === 'custom') {
    if (spawn.customX < SPAWN_LIMITS.position.min || spawn.customX > SPAWN_LIMITS.position.max) {
      errors.push(`${prefix} Custom X must be between 0 and 100`)
    }
    if (spawn.customY < SPAWN_LIMITS.position.min || spawn.customY > SPAWN_LIMITS.position.max) {
      errors.push(`${prefix} Custom Y must be between 0 and 100`)
    }
  }

  // Validate spacing
  if (spawn.spacing < SPAWN_LIMITS.spacing.min) {
    errors.push(`${prefix} Spacing cannot be negative`)
  }

  return {
    valid: errors.length === 0,
    errors,
    warnings,
  }
}

/**
 * Validates a spawn point.
 *
 * @param spawnPoint - The spawn point to validate
 * @param index - The spawn point index
 * @returns Validation result with errors and warnings
 */
export function validateSpawnPoint(
  spawnPoint: SpawnPoint,
  index: number
): LevelValidationResult {
  const errors: string[] = []
  const warnings: string[] = []
  const prefix = `Spawn Point ${index + 1}:`

  // Validate name
  if (!spawnPoint.name || spawnPoint.name.trim().length === 0) {
    errors.push(`${prefix} Name cannot be empty`)
  } else if (spawnPoint.name.length > SPAWN_POINT_LIMITS.name.maxLength) {
    errors.push(`${prefix} Name cannot exceed ${SPAWN_POINT_LIMITS.name.maxLength} characters`)
  }

  // Validate position
  if (
    spawnPoint.x < SPAWN_POINT_LIMITS.position.min ||
    spawnPoint.x > SPAWN_POINT_LIMITS.position.max
  ) {
    errors.push(`${prefix} X must be between 0 and 100`)
  }
  if (
    spawnPoint.y < SPAWN_POINT_LIMITS.position.min ||
    spawnPoint.y > SPAWN_POINT_LIMITS.position.max
  ) {
    errors.push(`${prefix} Y must be between 0 and 100`)
  }

  return {
    valid: errors.length === 0,
    errors,
    warnings,
  }
}

/**
 * Clamps a level configuration to valid ranges.
 *
 * @param config - The level configuration to clamp
 * @returns A new clamped configuration
 */
export function clampLevelConfig(config: LevelConfig): LevelConfig {
  return {
    ...config,
    name: config.name.slice(0, LEVEL_LIMITS.name.maxLength),
    description: config.description.slice(0, LEVEL_LIMITS.description.maxLength),
    difficulty: Math.max(
      LEVEL_LIMITS.difficulty.min,
      Math.min(LEVEL_LIMITS.difficulty.max, config.difficulty)
    ),
    duration: Math.max(
      LEVEL_LIMITS.duration.min,
      Math.min(LEVEL_LIMITS.duration.max, config.duration)
    ),
    waves: config.waves.slice(0, LEVEL_LIMITS.maxWaves).map((w, i) => clampWaveConfig(w, i)),
    spawnPoints: config.spawnPoints
      .slice(0, LEVEL_LIMITS.maxSpawnPoints)
      .map((sp) => clampSpawnPoint(sp)),
    musicVolume: Math.max(0, Math.min(1, config.musicVolume)),
  }
}

/**
 * Clamps a wave configuration to valid ranges.
 *
 * @param config - The wave configuration to clamp
 * @param index - The wave index
 * @returns A new clamped configuration
 */
export function clampWaveConfig(config: LevelWave, index: number): LevelWave {
  return {
    ...config,
    name: config.name.slice(0, WAVE_LIMITS.name.maxLength),
    waveNumber: index + 1,
    startDelay: Math.max(
      WAVE_LIMITS.startDelay.min,
      Math.min(WAVE_LIMITS.startDelay.max, config.startDelay)
    ),
    timerValue: Math.max(
      WAVE_LIMITS.timerValue.min,
      Math.min(WAVE_LIMITS.timerValue.max, config.timerValue)
    ),
    clearPercentage: Math.max(
      WAVE_LIMITS.clearPercentage.min,
      Math.min(WAVE_LIMITS.clearPercentage.max, config.clearPercentage)
    ),
    spawns: config.spawns.slice(0, WAVE_LIMITS.maxSpawns).map((s) => clampEnemySpawn(s)),
  }
}

/**
 * Clamps an enemy spawn to valid ranges.
 *
 * @param spawn - The spawn to clamp
 * @returns A new clamped spawn
 */
export function clampEnemySpawn(spawn: EnemySpawn): EnemySpawn {
  return {
    ...spawn,
    delay: Math.max(SPAWN_LIMITS.delay.min, Math.min(SPAWN_LIMITS.delay.max, spawn.delay)),
    count: Math.max(SPAWN_LIMITS.count.min, Math.min(SPAWN_LIMITS.count.max, spawn.count)),
    spacing: Math.max(SPAWN_LIMITS.spacing.min, Math.min(SPAWN_LIMITS.spacing.max, spawn.spacing)),
    customX: Math.max(
      SPAWN_LIMITS.position.min,
      Math.min(SPAWN_LIMITS.position.max, spawn.customX)
    ),
    customY: Math.max(
      SPAWN_LIMITS.position.min,
      Math.min(SPAWN_LIMITS.position.max, spawn.customY)
    ),
  }
}

/**
 * Clamps a spawn point to valid ranges.
 *
 * @param spawnPoint - The spawn point to clamp
 * @returns A new clamped spawn point
 */
export function clampSpawnPoint(spawnPoint: SpawnPoint): SpawnPoint {
  return {
    ...spawnPoint,
    name: spawnPoint.name.slice(0, SPAWN_POINT_LIMITS.name.maxLength),
    x: Math.max(
      SPAWN_POINT_LIMITS.position.min,
      Math.min(SPAWN_POINT_LIMITS.position.max, spawnPoint.x)
    ),
    y: Math.max(
      SPAWN_POINT_LIMITS.position.min,
      Math.min(SPAWN_POINT_LIMITS.position.max, spawnPoint.y)
    ),
  }
}

/**
 * Checks if a level configuration is valid.
 *
 * @param config - The level configuration to check
 * @returns True if the configuration is valid
 */
export function isValidLevelConfig(config: LevelConfig): boolean {
  return validateLevelConfig(config).valid
}

/**
 * Calculates level statistics.
 *
 * @param config - The level configuration
 * @returns Level statistics
 */
export function getLevelStats(config: LevelConfig): {
  waveCount: number
  totalEnemies: number
  uniqueEnemyTypes: number
  estimatedDuration: number
  spawnPointCount: number
  hasBoss: boolean
  complexity: 'simple' | 'moderate' | 'complex'
} {
  const waveCount = config.waves.length
  const totalEnemies = config.waves.reduce(
    (sum, wave) => sum + wave.spawns.reduce((s, spawn) => s + spawn.count, 0),
    0
  )
  const uniqueEnemyIds = new Set(
    config.waves.flatMap((w) => w.spawns.map((s) => s.enemyId).filter(Boolean))
  )
  const spawnPointCount = config.spawnPoints.length
  const hasBoss = config.bossId !== null

  // Estimate duration
  let estimatedDuration = 0
  for (const wave of config.waves) {
    estimatedDuration += wave.startDelay
    const maxDelay = Math.max(...wave.spawns.map((s) => s.delay), 0)
    estimatedDuration += maxDelay + 5 // 5 seconds per wave for combat
  }
  if (hasBoss) {
    estimatedDuration += 60 // Add 60 seconds for boss fight
  }

  // Calculate complexity
  let complexity: 'simple' | 'moderate' | 'complex' = 'simple'
  if (waveCount >= 10 || totalEnemies >= 100 || hasBoss) {
    complexity = 'complex'
  } else if (waveCount >= 5 || totalEnemies >= 30) {
    complexity = 'moderate'
  }

  return {
    waveCount,
    totalEnemies,
    uniqueEnemyTypes: uniqueEnemyIds.size,
    estimatedDuration: Math.round(estimatedDuration),
    spawnPointCount,
    hasBoss,
    complexity,
  }
}
