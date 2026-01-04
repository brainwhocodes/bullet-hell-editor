/**
 * Service for managing power-up types.
 *
 * Provides CRUD operations for power-up configurations using localStorage.
 * Will be upgraded to use IPC for database operations in the future.
 *
 * @module services/PowerUpService
 */

import type { PowerUp, PowerUpConfig } from '../types/powerup'
import { createDefaultPowerUpConfig } from '../types/powerup'

/**
 * Local storage key for storing power-ups.
 */
const POWERUPS_STORAGE_KEY = 'bullet-editor-powerups'

/**
 * Error thrown when a power-up operation fails.
 */
export class PowerUpServiceError extends Error {
  constructor(
    message: string,
    public readonly cause?: Error
  ) {
    super(message)
    this.name = 'PowerUpServiceError'
  }
}

/**
 * Service class for managing power-ups.
 */
export class PowerUpService {
  /**
   * Get all power-ups from storage.
   */
  private getStoredPowerUps(): PowerUp[] {
    try {
      const stored = localStorage.getItem(POWERUPS_STORAGE_KEY)
      return stored ? JSON.parse(stored) : []
    } catch {
      return []
    }
  }

  /**
   * Save power-ups to storage.
   */
  private savePowerUps(powerUps: PowerUp[]): void {
    localStorage.setItem(POWERUPS_STORAGE_KEY, JSON.stringify(powerUps))
  }

  /**
   * Creates a new power-up with default configuration.
   *
   * @param projectId - The project ID to associate the power-up with
   * @param name - The name for the new power-up
   * @returns The newly created power-up
   */
  async createPowerUp(projectId: string, name: string): Promise<PowerUp> {
    if (!projectId || projectId.trim().length === 0) {
      throw new PowerUpServiceError('Project ID cannot be empty')
    }

    if (!name || name.trim().length === 0) {
      throw new PowerUpServiceError('Power-up name cannot be empty')
    }

    const now = Date.now()
    const id = crypto.randomUUID()
    const config = createDefaultPowerUpConfig(id)
    config.name = name.trim()

    const powerUp: PowerUp = {
      id,
      projectId,
      name: name.trim(),
      config,
      createdAt: now,
      updatedAt: now,
    }

    const powerUps = this.getStoredPowerUps()
    powerUps.unshift(powerUp)
    this.savePowerUps(powerUps)

    return powerUp
  }

  /**
   * Retrieves all power-ups for a given project.
   *
   * @param projectId - The project ID to filter power-ups by
   * @returns Array of power-ups belonging to the project
   */
  async getPowerUps(projectId: string): Promise<PowerUp[]> {
    const powerUps = this.getStoredPowerUps()
    return powerUps.filter((p) => p.projectId === projectId)
  }

  /**
   * Retrieves a single power-up by ID.
   *
   * @param id - The power-up ID to look up
   * @returns The power-up if found, null otherwise
   */
  async getPowerUpById(id: string): Promise<PowerUp | null> {
    const powerUps = this.getStoredPowerUps()
    return powerUps.find((p) => p.id === id) || null
  }

  /**
   * Updates a power-up with the given changes.
   *
   * @param id - The ID of the power-up to update
   * @param updates - Partial power-up object with fields to update
   * @returns The updated power-up
   * @throws PowerUpServiceError if the power-up is not found
   */
  async updatePowerUp(id: string, updates: Partial<PowerUp>): Promise<PowerUp> {
    const powerUps = this.getStoredPowerUps()
    const index = powerUps.findIndex((p) => p.id === id)

    if (index === -1) {
      throw new PowerUpServiceError(`Power-up with ID "${id}" not found`)
    }

    const powerUp = powerUps[index]
    const updatedPowerUp: PowerUp = {
      ...powerUp,
      ...updates,
      id: powerUp.id, // Prevent ID from being changed
      projectId: powerUp.projectId, // Prevent projectId from being changed
      createdAt: powerUp.createdAt, // Prevent createdAt from being changed
      updatedAt: Date.now(),
    }

    powerUps[index] = updatedPowerUp
    this.savePowerUps(powerUps)

    return updatedPowerUp
  }

  /**
   * Updates the configuration for a power-up.
   *
   * @param id - The ID of the power-up to update
   * @param configUpdates - Partial config with fields to update
   * @returns The updated power-up
   * @throws PowerUpServiceError if the power-up is not found
   */
  async updatePowerUpConfig(id: string, configUpdates: Partial<PowerUpConfig>): Promise<PowerUp> {
    const powerUps = this.getStoredPowerUps()
    const index = powerUps.findIndex((p) => p.id === id)

    if (index === -1) {
      throw new PowerUpServiceError(`Power-up with ID "${id}" not found`)
    }

    const powerUp = powerUps[index]
    const updatedConfig: PowerUpConfig = {
      ...powerUp.config,
      ...configUpdates,
      id: powerUp.config.id, // Prevent config ID from being changed
    }

    const updatedPowerUp: PowerUp = {
      ...powerUp,
      name: configUpdates.name ?? powerUp.name,
      config: updatedConfig,
      updatedAt: Date.now(),
    }

    powerUps[index] = updatedPowerUp
    this.savePowerUps(powerUps)

    return updatedPowerUp
  }

  /**
   * Deletes a power-up by ID.
   *
   * @param id - The ID of the power-up to delete
   * @throws PowerUpServiceError if the power-up is not found
   */
  async deletePowerUp(id: string): Promise<void> {
    const powerUps = this.getStoredPowerUps()
    const index = powerUps.findIndex((p) => p.id === id)

    if (index === -1) {
      throw new PowerUpServiceError(`Power-up with ID "${id}" not found`)
    }

    powerUps.splice(index, 1)
    this.savePowerUps(powerUps)
  }

  /**
   * Renames a power-up.
   *
   * @param id - The ID of the power-up to rename
   * @param name - The new name for the power-up
   * @returns The updated power-up
   * @throws PowerUpServiceError if the power-up is not found or name is invalid
   */
  async renamePowerUp(id: string, name: string): Promise<PowerUp> {
    if (!name || name.trim().length === 0) {
      throw new PowerUpServiceError('Power-up name cannot be empty')
    }

    return this.updatePowerUp(id, { name: name.trim() })
  }

  /**
   * Duplicates an existing power-up.
   *
   * @param id - The ID of the power-up to duplicate
   * @param newName - Optional new name for the duplicate
   * @returns The duplicated power-up
   * @throws PowerUpServiceError if the source power-up is not found
   */
  async duplicatePowerUp(id: string, newName?: string): Promise<PowerUp> {
    const powerUps = this.getStoredPowerUps()
    const source = powerUps.find((p) => p.id === id)

    if (!source) {
      throw new PowerUpServiceError(`Power-up with ID "${id}" not found`)
    }

    const now = Date.now()
    const newId = crypto.randomUUID()
    const name = newName?.trim() || `${source.name} (Copy)`

    const duplicatedPowerUp: PowerUp = {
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

    powerUps.unshift(duplicatedPowerUp)
    this.savePowerUps(powerUps)

    return duplicatedPowerUp
  }

  /**
   * Gets power-ups filtered by category.
   *
   * @param projectId - The project ID
   * @param category - The category to filter by
   * @returns Array of power-ups in the specified category
   */
  async getPowerUpsByCategory(
    projectId: string,
    category: PowerUpConfig['category']
  ): Promise<PowerUp[]> {
    const powerUps = await this.getPowerUps(projectId)
    return powerUps.filter((p) => p.config.category === category)
  }

  /**
   * Gets power-ups filtered by rarity.
   *
   * @param projectId - The project ID
   * @param rarity - The rarity to filter by
   * @returns Array of power-ups with the specified rarity
   */
  async getPowerUpsByRarity(
    projectId: string,
    rarity: PowerUpConfig['rarity']
  ): Promise<PowerUp[]> {
    const powerUps = await this.getPowerUps(projectId)
    return powerUps.filter((p) => p.config.rarity === rarity)
  }
}

/**
 * Default singleton instance of PowerUpService.
 */
const powerUpService = new PowerUpService()
export default powerUpService

/**
 * Re-export types for convenience.
 */
export type { PowerUp, PowerUpConfig } from '../types/powerup'
