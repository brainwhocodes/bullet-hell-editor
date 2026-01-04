/**
 * Level Service for managing level entities.
 *
 * Provides CRUD operations for levels using localStorage.
 *
 * @module services/LevelService
 */

import type {
  Level,
  LevelConfig,
  LevelWave,
  EnemySpawn,
  SpawnPoint,
} from '../types/level'
import {
  createDefaultLevelConfig,
  createDefaultLevelWave,
  createDefaultEnemySpawn,
  createDefaultSpawnPoint,
} from '../types/level'

const STORAGE_KEY = 'bullet-editor-levels'

/**
 * Generates a unique ID.
 */
function generateId(): string {
  return `level-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`
}

/**
 * Level Service class for managing level entities.
 */
class LevelService {
  private levels: Level[] = []
  private initialized = false

  /**
   * Initialize the service by loading levels from localStorage.
   */
  private initialize(): void {
    if (this.initialized) return

    try {
      const stored = localStorage.getItem(STORAGE_KEY)
      if (stored) {
        this.levels = JSON.parse(stored)
      }
    } catch (error) {
      console.error('Failed to load levels from localStorage:', error)
      this.levels = []
    }

    this.initialized = true
  }

  /**
   * Save levels to localStorage.
   */
  private save(): void {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.levels))
    } catch (error) {
      console.error('Failed to save levels to localStorage:', error)
    }
  }

  /**
   * Get all levels for a project.
   */
  async getLevels(projectId: string): Promise<Level[]> {
    this.initialize()
    return this.levels
      .filter((level) => level.projectId === projectId)
      .sort((a, b) => a.sortOrder - b.sortOrder)
  }

  /**
   * Get a single level by ID.
   */
  async getLevel(levelId: string): Promise<Level | null> {
    this.initialize()
    return this.levels.find((level) => level.id === levelId) || null
  }

  /**
   * Create a new level.
   */
  async createLevel(projectId: string, name: string): Promise<Level> {
    this.initialize()

    const id = generateId()
    const projectLevels = await this.getLevels(projectId)
    const sortOrder = projectLevels.length > 0
      ? Math.max(...projectLevels.map((l) => l.sortOrder)) + 1
      : 0

    const config = createDefaultLevelConfig(id)
    config.name = name

    const level: Level = {
      id,
      projectId,
      name,
      config,
      sortOrder,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    }

    this.levels.push(level)
    this.save()

    return level
  }

  /**
   * Update a level's configuration.
   */
  async updateLevelConfig(levelId: string, updates: Partial<LevelConfig>): Promise<Level> {
    this.initialize()

    const index = this.levels.findIndex((level) => level.id === levelId)
    if (index === -1) {
      throw new Error(`Level not found: ${levelId}`)
    }

    const level = this.levels[index]
    const updatedLevel: Level = {
      ...level,
      config: { ...level.config, ...updates },
      name: updates.name || level.name,
      updatedAt: Date.now(),
    }

    this.levels[index] = updatedLevel
    this.save()

    return updatedLevel
  }

  /**
   * Rename a level.
   */
  async renameLevel(levelId: string, newName: string): Promise<Level> {
    return this.updateLevelConfig(levelId, { name: newName })
  }

  /**
   * Delete a level.
   */
  async deleteLevel(levelId: string): Promise<void> {
    this.initialize()

    const level = await this.getLevel(levelId)
    if (!level) {
      throw new Error(`Level not found: ${levelId}`)
    }

    this.levels = this.levels.filter((l) => l.id !== levelId)

    // Re-order remaining levels in the same project
    const projectLevels = this.levels
      .filter((l) => l.projectId === level.projectId)
      .sort((a, b) => a.sortOrder - b.sortOrder)

    projectLevels.forEach((l, index) => {
      l.sortOrder = index
    })

    this.save()
  }

  /**
   * Duplicate a level.
   */
  async duplicateLevel(levelId: string): Promise<Level> {
    this.initialize()

    const original = await this.getLevel(levelId)
    if (!original) {
      throw new Error(`Level not found: ${levelId}`)
    }

    const newId = generateId()
    const projectLevels = await this.getLevels(original.projectId)
    const sortOrder = Math.max(...projectLevels.map((l) => l.sortOrder)) + 1

    // Deep clone the config with new IDs
    const newConfig: LevelConfig = {
      ...original.config,
      id: newId,
      name: `${original.config.name} (Copy)`,
      waves: original.config.waves.map((wave, i) => ({
        ...wave,
        id: `${newId}-wave-${i + 1}`,
        spawns: wave.spawns.map((spawn, j) => ({
          ...spawn,
          id: `${newId}-wave-${i + 1}-spawn-${j + 1}`,
        })),
      })),
      spawnPoints: original.config.spawnPoints.map((sp, i) => ({
        ...sp,
        id: `${newId}-spawn-${i + 1}`,
      })),
    }

    const duplicate: Level = {
      id: newId,
      projectId: original.projectId,
      name: newConfig.name,
      config: newConfig,
      sortOrder,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    }

    this.levels.push(duplicate)
    this.save()

    return duplicate
  }

  /**
   * Reorder levels within a project.
   */
  async reorderLevels(projectId: string, levelIds: string[]): Promise<Level[]> {
    this.initialize()

    levelIds.forEach((id, index) => {
      const level = this.levels.find((l) => l.id === id && l.projectId === projectId)
      if (level) {
        level.sortOrder = index
        level.updatedAt = Date.now()
      }
    })

    this.save()

    return this.getLevels(projectId)
  }

  // Wave management

  /**
   * Add a wave to a level.
   */
  async addWave(levelId: string): Promise<Level> {
    this.initialize()

    const level = await this.getLevel(levelId)
    if (!level) {
      throw new Error(`Level not found: ${levelId}`)
    }

    const waveNumber = level.config.waves.length + 1
    const waveId = `${levelId}-wave-${waveNumber}`
    const newWave = createDefaultLevelWave(waveId, waveNumber)

    return this.updateLevelConfig(levelId, {
      waves: [...level.config.waves, newWave],
    })
  }

  /**
   * Update a wave in a level.
   */
  async updateWave(
    levelId: string,
    waveId: string,
    updates: Partial<LevelWave>
  ): Promise<Level> {
    this.initialize()

    const level = await this.getLevel(levelId)
    if (!level) {
      throw new Error(`Level not found: ${levelId}`)
    }

    const waveExists = level.config.waves.some((wave) => wave.id === waveId)
    if (!waveExists) {
      throw new Error(`Wave not found: ${waveId}`)
    }

    const waves = level.config.waves.map((wave) =>
      wave.id === waveId ? { ...wave, ...updates } : wave
    )

    return this.updateLevelConfig(levelId, { waves })
  }

  /**
   * Remove a wave from a level.
   */
  async removeWave(levelId: string, waveId: string): Promise<Level> {
    this.initialize()

    const level = await this.getLevel(levelId)
    if (!level) {
      throw new Error(`Level not found: ${levelId}`)
    }

    const waves = level.config.waves
      .filter((wave) => wave.id !== waveId)
      .map((wave, index) => ({
        ...wave,
        waveNumber: index + 1,
      }))

    return this.updateLevelConfig(levelId, { waves })
  }

  /**
   * Reorder waves within a level.
   */
  async reorderWaves(levelId: string, waveIds: string[]): Promise<Level> {
    this.initialize()

    const level = await this.getLevel(levelId)
    if (!level) {
      throw new Error(`Level not found: ${levelId}`)
    }

    const waveMap = new Map(level.config.waves.map((w) => [w.id, w]))
    const reorderedWaves = waveIds
      .map((id) => waveMap.get(id))
      .filter((w): w is LevelWave => w !== undefined)
      .map((wave, index) => ({
        ...wave,
        waveNumber: index + 1,
      }))

    return this.updateLevelConfig(levelId, { waves: reorderedWaves })
  }

  // Spawn management within waves

  /**
   * Add a spawn to a wave.
   */
  async addSpawn(levelId: string, waveId: string, enemyId?: string): Promise<Level> {
    this.initialize()

    const level = await this.getLevel(levelId)
    if (!level) {
      throw new Error(`Level not found: ${levelId}`)
    }

    const wave = level.config.waves.find((w) => w.id === waveId)
    if (!wave) {
      throw new Error(`Wave not found: ${waveId}`)
    }

    const spawnId = `${waveId}-spawn-${wave.spawns.length + 1}`
    const newSpawn = createDefaultEnemySpawn(spawnId)
    if (enemyId) {
      newSpawn.enemyId = enemyId
    }

    return this.updateWave(levelId, waveId, {
      spawns: [...wave.spawns, newSpawn],
    })
  }

  /**
   * Update a spawn in a wave.
   */
  async updateSpawn(
    levelId: string,
    waveId: string,
    spawnId: string,
    updates: Partial<EnemySpawn>
  ): Promise<Level> {
    this.initialize()

    const level = await this.getLevel(levelId)
    if (!level) {
      throw new Error(`Level not found: ${levelId}`)
    }

    const wave = level.config.waves.find((w) => w.id === waveId)
    if (!wave) {
      throw new Error(`Wave not found: ${waveId}`)
    }

    const spawns = wave.spawns.map((spawn) =>
      spawn.id === spawnId ? { ...spawn, ...updates } : spawn
    )

    return this.updateWave(levelId, waveId, { spawns })
  }

  /**
   * Remove a spawn from a wave.
   */
  async removeSpawn(levelId: string, waveId: string, spawnId: string): Promise<Level> {
    this.initialize()

    const level = await this.getLevel(levelId)
    if (!level) {
      throw new Error(`Level not found: ${levelId}`)
    }

    const wave = level.config.waves.find((w) => w.id === waveId)
    if (!wave) {
      throw new Error(`Wave not found: ${waveId}`)
    }

    const spawns = wave.spawns.filter((spawn) => spawn.id !== spawnId)

    return this.updateWave(levelId, waveId, { spawns })
  }

  // Spawn point management

  /**
   * Add a spawn point to a level.
   */
  async addSpawnPoint(levelId: string, x: number, y: number): Promise<Level> {
    this.initialize()

    const level = await this.getLevel(levelId)
    if (!level) {
      throw new Error(`Level not found: ${levelId}`)
    }

    const spawnPointId = `${levelId}-spawnpoint-${level.config.spawnPoints.length + 1}`
    const newSpawnPoint = createDefaultSpawnPoint(spawnPointId, x, y)
    newSpawnPoint.name = `Spawn Point ${level.config.spawnPoints.length + 1}`

    return this.updateLevelConfig(levelId, {
      spawnPoints: [...level.config.spawnPoints, newSpawnPoint],
    })
  }

  /**
   * Update a spawn point.
   */
  async updateSpawnPoint(
    levelId: string,
    spawnPointId: string,
    updates: Partial<SpawnPoint>
  ): Promise<Level> {
    this.initialize()

    const level = await this.getLevel(levelId)
    if (!level) {
      throw new Error(`Level not found: ${levelId}`)
    }

    const spawnPoints = level.config.spawnPoints.map((sp) =>
      sp.id === spawnPointId ? { ...sp, ...updates } : sp
    )

    return this.updateLevelConfig(levelId, { spawnPoints })
  }

  /**
   * Remove a spawn point from a level.
   */
  async removeSpawnPoint(levelId: string, spawnPointId: string): Promise<Level> {
    this.initialize()

    const level = await this.getLevel(levelId)
    if (!level) {
      throw new Error(`Level not found: ${levelId}`)
    }

    const spawnPoints = level.config.spawnPoints.filter((sp) => sp.id !== spawnPointId)

    // Also clear references to this spawn point in waves
    const waves = level.config.waves.map((wave) => ({
      ...wave,
      spawns: wave.spawns.map((spawn) =>
        spawn.spawnPointId === spawnPointId
          ? { ...spawn, spawnPointId: 'custom' }
          : spawn
      ),
    }))

    return this.updateLevelConfig(levelId, { spawnPoints, waves })
  }

  // Statistics and utilities

  /**
   * Get statistics for a level.
   */
  getLevelStats(level: Level): {
    waveCount: number
    totalSpawns: number
    uniqueEnemyTypes: number
    estimatedDuration: number
    hasBoss: boolean
  } {
    const waveCount = level.config.waves.length
    const totalSpawns = level.config.waves.reduce(
      (sum, wave) => sum + wave.spawns.reduce((s, spawn) => s + spawn.count, 0),
      0
    )
    const uniqueEnemyIds = new Set(
      level.config.waves.flatMap((w) => w.spawns.map((s) => s.enemyId).filter(Boolean))
    )

    // Estimate duration based on wave delays and spawns
    let estimatedDuration = 0
    for (const wave of level.config.waves) {
      estimatedDuration += wave.startDelay
      const maxSpawnDelay = Math.max(...wave.spawns.map((s) => s.delay), 0)
      estimatedDuration += maxSpawnDelay + 5 // Add 5 seconds per wave for enemy defeat
    }

    return {
      waveCount,
      totalSpawns,
      uniqueEnemyTypes: uniqueEnemyIds.size,
      estimatedDuration: Math.round(estimatedDuration),
      hasBoss: level.config.bossId !== null,
    }
  }

  /**
   * Reset the service (for testing).
   */
  reset(): void {
    this.levels = []
    this.initialized = false
    localStorage.removeItem(STORAGE_KEY)
  }
}

// Export singleton instance
const levelService = new LevelService()
export default levelService
