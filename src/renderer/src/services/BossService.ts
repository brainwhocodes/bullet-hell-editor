/**
 * Service for managing boss entities.
 *
 * Provides CRUD operations for boss configurations using localStorage.
 * Will be upgraded to use IPC for database operations in the future.
 *
 * @module services/BossService
 */

import type { Boss, BossConfig, BossPhaseConfig } from '../types/boss'
import { createDefaultBossConfig, createDefaultBossPhaseConfig } from '../types/boss'

/**
 * Local storage key for storing bosses.
 */
const BOSSES_STORAGE_KEY = 'bullet-editor-bosses'

/**
 * Error thrown when a boss operation fails.
 */
export class BossServiceError extends Error {
  constructor(
    message: string,
    public readonly cause?: Error
  ) {
    super(message)
    this.name = 'BossServiceError'
  }
}

/**
 * Service class for managing bosses.
 */
export class BossService {
  /**
   * Get all bosses from storage.
   */
  private getStoredBosses(): Boss[] {
    try {
      const stored = localStorage.getItem(BOSSES_STORAGE_KEY)
      return stored ? JSON.parse(stored) : []
    } catch {
      return []
    }
  }

  /**
   * Save bosses to storage.
   */
  private saveBosses(bosses: Boss[]): void {
    localStorage.setItem(BOSSES_STORAGE_KEY, JSON.stringify(bosses))
  }

  /**
   * Creates a new boss with default configuration.
   *
   * @param projectId - The project ID to associate the boss with
   * @param name - The name for the new boss
   * @returns The newly created boss
   */
  async createBoss(projectId: string, name: string): Promise<Boss> {
    if (!projectId || projectId.trim().length === 0) {
      throw new BossServiceError('Project ID cannot be empty')
    }

    if (!name || name.trim().length === 0) {
      throw new BossServiceError('Boss name cannot be empty')
    }

    const now = Date.now()
    const id = crypto.randomUUID()
    const config = createDefaultBossConfig(id)
    config.name = name.trim()

    const boss: Boss = {
      id,
      projectId,
      name: name.trim(),
      config,
      createdAt: now,
      updatedAt: now,
    }

    const bosses = this.getStoredBosses()
    bosses.unshift(boss)
    this.saveBosses(bosses)

    return boss
  }

  /**
   * Retrieves all bosses for a given project.
   *
   * @param projectId - The project ID to filter bosses by
   * @returns Array of bosses belonging to the project
   */
  async getBosses(projectId: string): Promise<Boss[]> {
    const bosses = this.getStoredBosses()
    return bosses.filter((b) => b.projectId === projectId)
  }

  /**
   * Retrieves a single boss by ID.
   *
   * @param id - The boss ID to look up
   * @returns The boss if found, null otherwise
   */
  async getBossById(id: string): Promise<Boss | null> {
    const bosses = this.getStoredBosses()
    return bosses.find((b) => b.id === id) || null
  }

  /**
   * Updates a boss with the given changes.
   *
   * @param id - The ID of the boss to update
   * @param updates - Partial boss object with fields to update
   * @returns The updated boss
   * @throws BossServiceError if the boss is not found
   */
  async updateBoss(id: string, updates: Partial<Boss>): Promise<Boss> {
    const bosses = this.getStoredBosses()
    const index = bosses.findIndex((b) => b.id === id)

    if (index === -1) {
      throw new BossServiceError(`Boss with ID "${id}" not found`)
    }

    const boss = bosses[index]
    const updatedBoss: Boss = {
      ...boss,
      ...updates,
      id: boss.id,
      projectId: boss.projectId,
      createdAt: boss.createdAt,
      updatedAt: Date.now(),
    }

    bosses[index] = updatedBoss
    this.saveBosses(bosses)

    return updatedBoss
  }

  /**
   * Updates the configuration for a boss.
   *
   * @param id - The ID of the boss to update
   * @param configUpdates - Partial config with fields to update
   * @returns The updated boss
   * @throws BossServiceError if the boss is not found
   */
  async updateBossConfig(id: string, configUpdates: Partial<BossConfig>): Promise<Boss> {
    const bosses = this.getStoredBosses()
    const index = bosses.findIndex((b) => b.id === id)

    if (index === -1) {
      throw new BossServiceError(`Boss with ID "${id}" not found`)
    }

    const boss = bosses[index]
    const updatedConfig: BossConfig = {
      ...boss.config,
      ...configUpdates,
      id: boss.config.id,
    }

    const updatedBoss: Boss = {
      ...boss,
      name: configUpdates.name ?? boss.name,
      config: updatedConfig,
      updatedAt: Date.now(),
    }

    bosses[index] = updatedBoss
    this.saveBosses(bosses)

    return updatedBoss
  }

  /**
   * Adds a new phase to a boss.
   *
   * @param bossId - The ID of the boss
   * @returns The updated boss with new phase
   * @throws BossServiceError if the boss is not found
   */
  async addPhase(bossId: string): Promise<Boss> {
    const bosses = this.getStoredBosses()
    const index = bosses.findIndex((b) => b.id === bossId)

    if (index === -1) {
      throw new BossServiceError(`Boss with ID "${bossId}" not found`)
    }

    const boss = bosses[index]
    const phaseNumber = boss.config.phases.length + 1
    const phaseId = `${bossId}-phase-${phaseNumber}-${Date.now()}`
    const newPhase = createDefaultBossPhaseConfig(phaseId, phaseNumber)

    const updatedBoss: Boss = {
      ...boss,
      config: {
        ...boss.config,
        phases: [...boss.config.phases, newPhase],
      },
      updatedAt: Date.now(),
    }

    bosses[index] = updatedBoss
    this.saveBosses(bosses)

    return updatedBoss
  }

  /**
   * Updates a specific phase of a boss.
   *
   * @param bossId - The ID of the boss
   * @param phaseId - The ID of the phase to update
   * @param updates - Partial phase config with fields to update
   * @returns The updated boss
   * @throws BossServiceError if boss or phase is not found
   */
  async updatePhase(
    bossId: string,
    phaseId: string,
    updates: Partial<BossPhaseConfig>
  ): Promise<Boss> {
    const bosses = this.getStoredBosses()
    const index = bosses.findIndex((b) => b.id === bossId)

    if (index === -1) {
      throw new BossServiceError(`Boss with ID "${bossId}" not found`)
    }

    const boss = bosses[index]
    const phaseIndex = boss.config.phases.findIndex((p) => p.id === phaseId)

    if (phaseIndex === -1) {
      throw new BossServiceError(`Phase with ID "${phaseId}" not found`)
    }

    const updatedPhases = boss.config.phases.map((phase, i) =>
      i === phaseIndex ? { ...phase, ...updates, id: phase.id } : phase
    )

    const updatedBoss: Boss = {
      ...boss,
      config: {
        ...boss.config,
        phases: updatedPhases,
      },
      updatedAt: Date.now(),
    }

    bosses[index] = updatedBoss
    this.saveBosses(bosses)

    return updatedBoss
  }

  /**
   * Removes a phase from a boss.
   *
   * @param bossId - The ID of the boss
   * @param phaseId - The ID of the phase to remove
   * @returns The updated boss
   * @throws BossServiceError if boss or phase is not found, or if it's the last phase
   */
  async removePhase(bossId: string, phaseId: string): Promise<Boss> {
    const bosses = this.getStoredBosses()
    const index = bosses.findIndex((b) => b.id === bossId)

    if (index === -1) {
      throw new BossServiceError(`Boss with ID "${bossId}" not found`)
    }

    const boss = bosses[index]

    if (boss.config.phases.length <= 1) {
      throw new BossServiceError('Cannot remove the last phase')
    }

    const phaseIndex = boss.config.phases.findIndex((p) => p.id === phaseId)

    if (phaseIndex === -1) {
      throw new BossServiceError(`Phase with ID "${phaseId}" not found`)
    }

    const updatedPhases = boss.config.phases
      .filter((p) => p.id !== phaseId)
      .map((phase, i) => ({ ...phase, phaseNumber: i + 1 }))

    const updatedBoss: Boss = {
      ...boss,
      config: {
        ...boss.config,
        phases: updatedPhases,
      },
      updatedAt: Date.now(),
    }

    bosses[index] = updatedBoss
    this.saveBosses(bosses)

    return updatedBoss
  }

  /**
   * Deletes a boss by ID.
   *
   * @param id - The ID of the boss to delete
   * @throws BossServiceError if the boss is not found
   */
  async deleteBoss(id: string): Promise<void> {
    const bosses = this.getStoredBosses()
    const index = bosses.findIndex((b) => b.id === id)

    if (index === -1) {
      throw new BossServiceError(`Boss with ID "${id}" not found`)
    }

    bosses.splice(index, 1)
    this.saveBosses(bosses)
  }

  /**
   * Renames a boss.
   *
   * @param id - The ID of the boss to rename
   * @param name - The new name for the boss
   * @returns The updated boss
   * @throws BossServiceError if the boss is not found or name is invalid
   */
  async renameBoss(id: string, name: string): Promise<Boss> {
    if (!name || name.trim().length === 0) {
      throw new BossServiceError('Boss name cannot be empty')
    }

    return this.updateBoss(id, { name: name.trim() })
  }

  /**
   * Duplicates an existing boss.
   *
   * @param id - The ID of the boss to duplicate
   * @param newName - Optional new name for the duplicate
   * @returns The duplicated boss
   * @throws BossServiceError if the source boss is not found
   */
  async duplicateBoss(id: string, newName?: string): Promise<Boss> {
    const bosses = this.getStoredBosses()
    const source = bosses.find((b) => b.id === id)

    if (!source) {
      throw new BossServiceError(`Boss with ID "${id}" not found`)
    }

    const now = Date.now()
    const newId = crypto.randomUUID()
    const name = newName?.trim() || `${source.name} (Copy)`

    // Deep clone phases with new IDs
    const newPhases = source.config.phases.map((phase, i) => ({
      ...phase,
      id: `${newId}-phase-${i + 1}-${now}`,
    }))

    const duplicatedBoss: Boss = {
      id: newId,
      projectId: source.projectId,
      name,
      config: {
        ...source.config,
        id: newId,
        name,
        phases: newPhases,
      },
      createdAt: now,
      updatedAt: now,
    }

    bosses.unshift(duplicatedBoss)
    this.saveBosses(bosses)

    return duplicatedBoss
  }
}

/**
 * Default singleton instance of BossService.
 */
const bossService = new BossService()
export default bossService
