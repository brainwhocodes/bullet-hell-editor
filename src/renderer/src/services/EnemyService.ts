/**
 * Service for managing enemy types.
 *
 * Provides CRUD operations for enemy configurations using localStorage.
 * Will be upgraded to use IPC for database operations in the future.
 *
 * @module services/EnemyService
 */

import type { Enemy, EnemyConfig } from '../types/enemy'
import { createDefaultEnemyConfig } from '../types/enemy'

/**
 * Local storage key for storing enemies.
 */
const ENEMIES_STORAGE_KEY = 'bullet-editor-enemies'

/**
 * Error thrown when an enemy operation fails.
 */
export class EnemyServiceError extends Error {
  constructor(
    message: string,
    public readonly cause?: Error
  ) {
    super(message)
    this.name = 'EnemyServiceError'
  }
}

/**
 * Service class for managing enemies.
 */
export class EnemyService {
  /**
   * Get all enemies from storage.
   */
  private getStoredEnemies(): Enemy[] {
    try {
      const stored = localStorage.getItem(ENEMIES_STORAGE_KEY)
      return stored ? JSON.parse(stored) : []
    } catch {
      return []
    }
  }

  /**
   * Save enemies to storage.
   */
  private saveEnemies(enemies: Enemy[]): void {
    localStorage.setItem(ENEMIES_STORAGE_KEY, JSON.stringify(enemies))
  }

  /**
   * Creates a new enemy with default configuration.
   *
   * @param projectId - The project ID to associate the enemy with
   * @param name - The name for the new enemy
   * @returns The newly created enemy
   */
  async createEnemy(projectId: string, name: string): Promise<Enemy> {
    if (!projectId || projectId.trim().length === 0) {
      throw new EnemyServiceError('Project ID cannot be empty')
    }

    if (!name || name.trim().length === 0) {
      throw new EnemyServiceError('Enemy name cannot be empty')
    }

    const now = Date.now()
    const id = crypto.randomUUID()
    const config = createDefaultEnemyConfig(id)
    config.name = name.trim()

    const enemy: Enemy = {
      id,
      projectId,
      name: name.trim(),
      config,
      createdAt: now,
      updatedAt: now,
    }

    const enemies = this.getStoredEnemies()
    enemies.unshift(enemy)
    this.saveEnemies(enemies)

    return enemy
  }

  /**
   * Retrieves all enemies for a given project.
   *
   * @param projectId - The project ID to filter enemies by
   * @returns Array of enemies belonging to the project
   */
  async getEnemies(projectId: string): Promise<Enemy[]> {
    const enemies = this.getStoredEnemies()
    return enemies.filter((e) => e.projectId === projectId)
  }

  /**
   * Retrieves a single enemy by ID.
   *
   * @param id - The enemy ID to look up
   * @returns The enemy if found, null otherwise
   */
  async getEnemyById(id: string): Promise<Enemy | null> {
    const enemies = this.getStoredEnemies()
    return enemies.find((e) => e.id === id) || null
  }

  /**
   * Updates an enemy with the given changes.
   *
   * @param id - The ID of the enemy to update
   * @param updates - Partial enemy object with fields to update
   * @returns The updated enemy
   * @throws EnemyServiceError if the enemy is not found
   */
  async updateEnemy(id: string, updates: Partial<Enemy>): Promise<Enemy> {
    const enemies = this.getStoredEnemies()
    const index = enemies.findIndex((e) => e.id === id)

    if (index === -1) {
      throw new EnemyServiceError(`Enemy with ID "${id}" not found`)
    }

    const enemy = enemies[index]
    const updatedEnemy: Enemy = {
      ...enemy,
      ...updates,
      id: enemy.id, // Prevent ID from being changed
      projectId: enemy.projectId, // Prevent projectId from being changed
      createdAt: enemy.createdAt, // Prevent createdAt from being changed
      updatedAt: Date.now(),
    }

    enemies[index] = updatedEnemy
    this.saveEnemies(enemies)

    return updatedEnemy
  }

  /**
   * Updates the configuration for an enemy.
   *
   * @param id - The ID of the enemy to update
   * @param configUpdates - Partial config with fields to update
   * @returns The updated enemy
   * @throws EnemyServiceError if the enemy is not found
   */
  async updateEnemyConfig(id: string, configUpdates: Partial<EnemyConfig>): Promise<Enemy> {
    const enemies = this.getStoredEnemies()
    const index = enemies.findIndex((e) => e.id === id)

    if (index === -1) {
      throw new EnemyServiceError(`Enemy with ID "${id}" not found`)
    }

    const enemy = enemies[index]
    const updatedConfig: EnemyConfig = {
      ...enemy.config,
      ...configUpdates,
      id: enemy.config.id, // Prevent config ID from being changed
    }

    const updatedEnemy: Enemy = {
      ...enemy,
      name: configUpdates.name ?? enemy.name,
      config: updatedConfig,
      updatedAt: Date.now(),
    }

    enemies[index] = updatedEnemy
    this.saveEnemies(enemies)

    return updatedEnemy
  }

  /**
   * Deletes an enemy by ID.
   *
   * @param id - The ID of the enemy to delete
   * @throws EnemyServiceError if the enemy is not found
   */
  async deleteEnemy(id: string): Promise<void> {
    const enemies = this.getStoredEnemies()
    const index = enemies.findIndex((e) => e.id === id)

    if (index === -1) {
      throw new EnemyServiceError(`Enemy with ID "${id}" not found`)
    }

    enemies.splice(index, 1)
    this.saveEnemies(enemies)
  }

  /**
   * Renames an enemy.
   *
   * @param id - The ID of the enemy to rename
   * @param name - The new name for the enemy
   * @returns The updated enemy
   * @throws EnemyServiceError if the enemy is not found or name is invalid
   */
  async renameEnemy(id: string, name: string): Promise<Enemy> {
    if (!name || name.trim().length === 0) {
      throw new EnemyServiceError('Enemy name cannot be empty')
    }

    return this.updateEnemy(id, { name: name.trim() })
  }

  /**
   * Duplicates an existing enemy.
   *
   * @param id - The ID of the enemy to duplicate
   * @param newName - Optional new name for the duplicate
   * @returns The duplicated enemy
   * @throws EnemyServiceError if the source enemy is not found
   */
  async duplicateEnemy(id: string, newName?: string): Promise<Enemy> {
    const enemies = this.getStoredEnemies()
    const source = enemies.find((e) => e.id === id)

    if (!source) {
      throw new EnemyServiceError(`Enemy with ID "${id}" not found`)
    }

    const now = Date.now()
    const newId = crypto.randomUUID()
    const name = newName?.trim() || `${source.name} (Copy)`

    const duplicatedEnemy: Enemy = {
      id: newId,
      projectId: source.projectId,
      name,
      config: {
        ...source.config,
        id: newId,
        name,
      },
      createdAt: now,
      updatedAt: now,
    }

    enemies.unshift(duplicatedEnemy)
    this.saveEnemies(enemies)

    return duplicatedEnemy
  }
}

/**
 * Default singleton instance of EnemyService.
 */
const enemyService = new EnemyService()
export default enemyService
