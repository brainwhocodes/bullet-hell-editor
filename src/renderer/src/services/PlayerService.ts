/**
 * Player service for managing player configurations.
 *
 * Provides CRUD operations for player entities stored in localStorage.
 *
 * @module services/PlayerService
 */

import type { Player, PlayerConfig, WeaponConfig, AbilityConfig, ShotStream } from '../types/player'
import {
  createDefaultPlayerConfig,
  createDefaultWeaponConfig,
  createDefaultShotStream,
  createDefaultBombAbility,
} from '../types/player'

const STORAGE_KEY = 'bullet-editor-players'

/**
 * Generates a unique ID.
 */
function generateId(): string {
  return `player-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`
}

/**
 * Gets all players from storage.
 */
function getPlayersFromStorage(): Player[] {
  try {
    const data = localStorage.getItem(STORAGE_KEY)
    return data ? JSON.parse(data) : []
  } catch {
    console.error('Failed to parse players from storage')
    return []
  }
}

/**
 * Saves players to storage.
 */
function savePlayersToStorage(players: Player[]): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(players))
}

/**
 * Player service for CRUD operations.
 */
export const PlayerService = {
  /**
   * Gets all players for a project.
   *
   * @param projectId - The project ID
   * @returns Array of players
   */
  getAll(projectId: string): Player[] {
    const players = getPlayersFromStorage()
    return players.filter((p) => p.projectId === projectId)
  },

  /**
   * Gets a player by ID.
   *
   * @param playerId - The player ID
   * @returns The player or null if not found
   */
  getById(playerId: string): Player | null {
    const players = getPlayersFromStorage()
    return players.find((p) => p.id === playerId) || null
  },

  /**
   * Creates a new player.
   *
   * @param projectId - The project ID
   * @param name - The player name
   * @returns The created player
   */
  create(projectId: string, name: string): Player {
    const players = getPlayersFromStorage()
    const id = generateId()
    const now = Date.now()

    const config = createDefaultPlayerConfig(id)
    config.name = name

    const player: Player = {
      id,
      projectId,
      name,
      config,
      createdAt: now,
      updatedAt: now,
    }

    players.push(player)
    savePlayersToStorage(players)
    return player
  },

  /**
   * Updates a player.
   *
   * @param playerId - The player ID
   * @param updates - The updates to apply
   * @returns The updated player
   * @throws Error if player not found
   */
  update(playerId: string, updates: Partial<Omit<Player, 'id' | 'projectId' | 'createdAt'>>): Player {
    const players = getPlayersFromStorage()
    const index = players.findIndex((p) => p.id === playerId)

    if (index === -1) {
      throw new Error(`Player not found: ${playerId}`)
    }

    const player = players[index]
    const updatedPlayer: Player = {
      ...player,
      ...updates,
      updatedAt: Date.now(),
    }

    // Sync name if config name changed
    if (updates.config?.name) {
      updatedPlayer.name = updates.config.name
    }

    players[index] = updatedPlayer
    savePlayersToStorage(players)
    return updatedPlayer
  },

  /**
   * Updates a player's configuration.
   *
   * @param playerId - The player ID
   * @param configUpdates - The configuration updates
   * @returns The updated player
   * @throws Error if player not found
   */
  updateConfig(playerId: string, configUpdates: Partial<PlayerConfig>): Player {
    const player = this.getById(playerId)
    if (!player) {
      throw new Error(`Player not found: ${playerId}`)
    }

    const updatedConfig: PlayerConfig = {
      ...player.config,
      ...configUpdates,
    }

    return this.update(playerId, { config: updatedConfig })
  },

  /**
   * Deletes a player.
   *
   * @param playerId - The player ID
   * @throws Error if player not found
   */
  delete(playerId: string): void {
    const players = getPlayersFromStorage()
    const index = players.findIndex((p) => p.id === playerId)

    if (index === -1) {
      throw new Error(`Player not found: ${playerId}`)
    }

    players.splice(index, 1)
    savePlayersToStorage(players)
  },

  /**
   * Duplicates a player.
   *
   * @param playerId - The player ID to duplicate
   * @returns The duplicated player
   * @throws Error if player not found
   */
  duplicate(playerId: string): Player {
    const player = this.getById(playerId)
    if (!player) {
      throw new Error(`Player not found: ${playerId}`)
    }

    const players = getPlayersFromStorage()
    const id = generateId()
    const now = Date.now()

    // Deep clone the config and update IDs
    const newConfig: PlayerConfig = JSON.parse(JSON.stringify(player.config))
    newConfig.id = id
    newConfig.name = `${player.name} Copy`

    // Update weapon IDs
    newConfig.weapons = newConfig.weapons.map((w, i) => ({
      ...w,
      id: `${id}-weapon-${i + 1}`,
      streams: w.streams.map((s, j) => ({
        ...s,
        id: `${id}-weapon-${i + 1}-stream-${j + 1}`,
      })),
    }))

    // Update ability IDs
    newConfig.abilities = newConfig.abilities.map((a, i) => ({
      ...a,
      id: `${id}-ability-${i + 1}`,
    }))

    const duplicatedPlayer: Player = {
      id,
      projectId: player.projectId,
      name: newConfig.name,
      config: newConfig,
      createdAt: now,
      updatedAt: now,
    }

    players.push(duplicatedPlayer)
    savePlayersToStorage(players)
    return duplicatedPlayer
  },

  // Weapon management

  /**
   * Adds a weapon to a player.
   *
   * @param playerId - The player ID
   * @param name - The weapon name
   * @returns The updated player
   * @throws Error if player not found
   */
  addWeapon(playerId: string, name: string): Player {
    const player = this.getById(playerId)
    if (!player) {
      throw new Error(`Player not found: ${playerId}`)
    }

    const weaponId = `${playerId}-weapon-${Date.now()}`
    const weapon = createDefaultWeaponConfig(weaponId, name)
    weapon.isPrimary = player.config.weapons.length === 0

    const weapons = [...player.config.weapons, weapon]
    return this.updateConfig(playerId, { weapons })
  },

  /**
   * Updates a weapon.
   *
   * @param playerId - The player ID
   * @param weaponId - The weapon ID
   * @param updates - The weapon updates
   * @returns The updated player
   * @throws Error if player or weapon not found
   */
  updateWeapon(playerId: string, weaponId: string, updates: Partial<WeaponConfig>): Player {
    const player = this.getById(playerId)
    if (!player) {
      throw new Error(`Player not found: ${playerId}`)
    }

    const weaponIndex = player.config.weapons.findIndex((w) => w.id === weaponId)
    if (weaponIndex === -1) {
      throw new Error(`Weapon not found: ${weaponId}`)
    }

    const weapons = [...player.config.weapons]
    weapons[weaponIndex] = { ...weapons[weaponIndex], ...updates }

    return this.updateConfig(playerId, { weapons })
  },

  /**
   * Removes a weapon from a player.
   *
   * @param playerId - The player ID
   * @param weaponId - The weapon ID
   * @returns The updated player
   * @throws Error if player or weapon not found
   */
  removeWeapon(playerId: string, weaponId: string): Player {
    const player = this.getById(playerId)
    if (!player) {
      throw new Error(`Player not found: ${playerId}`)
    }

    const weaponExists = player.config.weapons.some((w) => w.id === weaponId)
    if (!weaponExists) {
      throw new Error(`Weapon not found: ${weaponId}`)
    }

    const weapons = player.config.weapons.filter((w) => w.id !== weaponId)
    return this.updateConfig(playerId, { weapons })
  },

  // Shot stream management

  /**
   * Adds a shot stream to a weapon.
   *
   * @param playerId - The player ID
   * @param weaponId - The weapon ID
   * @returns The updated player
   * @throws Error if player or weapon not found
   */
  addShotStream(playerId: string, weaponId: string): Player {
    const player = this.getById(playerId)
    if (!player) {
      throw new Error(`Player not found: ${playerId}`)
    }

    const weaponIndex = player.config.weapons.findIndex((w) => w.id === weaponId)
    if (weaponIndex === -1) {
      throw new Error(`Weapon not found: ${weaponId}`)
    }

    const streamId = `${weaponId}-stream-${Date.now()}`
    const stream = createDefaultShotStream(streamId)

    const weapons = [...player.config.weapons]
    weapons[weaponIndex] = {
      ...weapons[weaponIndex],
      streams: [...weapons[weaponIndex].streams, stream],
    }

    return this.updateConfig(playerId, { weapons })
  },

  /**
   * Updates a shot stream.
   *
   * @param playerId - The player ID
   * @param weaponId - The weapon ID
   * @param streamId - The stream ID
   * @param updates - The stream updates
   * @returns The updated player
   * @throws Error if player, weapon, or stream not found
   */
  updateShotStream(
    playerId: string,
    weaponId: string,
    streamId: string,
    updates: Partial<ShotStream>
  ): Player {
    const player = this.getById(playerId)
    if (!player) {
      throw new Error(`Player not found: ${playerId}`)
    }

    const weaponIndex = player.config.weapons.findIndex((w) => w.id === weaponId)
    if (weaponIndex === -1) {
      throw new Error(`Weapon not found: ${weaponId}`)
    }

    const streamIndex = player.config.weapons[weaponIndex].streams.findIndex(
      (s) => s.id === streamId
    )
    if (streamIndex === -1) {
      throw new Error(`Stream not found: ${streamId}`)
    }

    const weapons = [...player.config.weapons]
    const streams = [...weapons[weaponIndex].streams]
    streams[streamIndex] = { ...streams[streamIndex], ...updates }
    weapons[weaponIndex] = { ...weapons[weaponIndex], streams }

    return this.updateConfig(playerId, { weapons })
  },

  /**
   * Removes a shot stream from a weapon.
   *
   * @param playerId - The player ID
   * @param weaponId - The weapon ID
   * @param streamId - The stream ID
   * @returns The updated player
   * @throws Error if player, weapon, or stream not found
   */
  removeShotStream(playerId: string, weaponId: string, streamId: string): Player {
    const player = this.getById(playerId)
    if (!player) {
      throw new Error(`Player not found: ${playerId}`)
    }

    const weaponIndex = player.config.weapons.findIndex((w) => w.id === weaponId)
    if (weaponIndex === -1) {
      throw new Error(`Weapon not found: ${weaponId}`)
    }

    const streamExists = player.config.weapons[weaponIndex].streams.some((s) => s.id === streamId)
    if (!streamExists) {
      throw new Error(`Stream not found: ${streamId}`)
    }

    const weapons = [...player.config.weapons]
    weapons[weaponIndex] = {
      ...weapons[weaponIndex],
      streams: weapons[weaponIndex].streams.filter((s) => s.id !== streamId),
    }

    return this.updateConfig(playerId, { weapons })
  },

  // Ability management

  /**
   * Adds an ability to a player.
   *
   * @param playerId - The player ID
   * @returns The updated player
   * @throws Error if player not found
   */
  addAbility(playerId: string): Player {
    const player = this.getById(playerId)
    if (!player) {
      throw new Error(`Player not found: ${playerId}`)
    }

    const abilityId = `${playerId}-ability-${Date.now()}`
    const ability = createDefaultBombAbility(abilityId)

    const abilities = [...player.config.abilities, ability]
    return this.updateConfig(playerId, { abilities })
  },

  /**
   * Updates an ability.
   *
   * @param playerId - The player ID
   * @param abilityId - The ability ID
   * @param updates - The ability updates
   * @returns The updated player
   * @throws Error if player or ability not found
   */
  updateAbility(playerId: string, abilityId: string, updates: Partial<AbilityConfig>): Player {
    const player = this.getById(playerId)
    if (!player) {
      throw new Error(`Player not found: ${playerId}`)
    }

    const abilityIndex = player.config.abilities.findIndex((a) => a.id === abilityId)
    if (abilityIndex === -1) {
      throw new Error(`Ability not found: ${abilityId}`)
    }

    const abilities = [...player.config.abilities]
    abilities[abilityIndex] = { ...abilities[abilityIndex], ...updates }

    return this.updateConfig(playerId, { abilities })
  },

  /**
   * Removes an ability from a player.
   *
   * @param playerId - The player ID
   * @param abilityId - The ability ID
   * @returns The updated player
   * @throws Error if player or ability not found
   */
  removeAbility(playerId: string, abilityId: string): Player {
    const player = this.getById(playerId)
    if (!player) {
      throw new Error(`Player not found: ${playerId}`)
    }

    const abilityExists = player.config.abilities.some((a) => a.id === abilityId)
    if (!abilityExists) {
      throw new Error(`Ability not found: ${abilityId}`)
    }

    const abilities = player.config.abilities.filter((a) => a.id !== abilityId)
    return this.updateConfig(playerId, { abilities })
  },
}

export default PlayerService
