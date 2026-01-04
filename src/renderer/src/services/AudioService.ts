/**
 * Audio service for managing audio assets.
 *
 * Provides CRUD operations for audio assets stored in localStorage.
 *
 * @module services/AudioService
 */

import type {
  AudioAsset,
  AudioCategory,
  AudioConfig,
  AudioMetadata,
  AudioGroup,
  AudioPreset,
} from '../types/audio'
import {
  createDefaultAudioConfig,
  createDefaultAudioMetadata,
  createDefaultAudioGroup,
} from '../types/audio'

const STORAGE_KEY = 'bullet-editor-audio'
const GROUPS_STORAGE_KEY = 'bullet-editor-audio-groups'

/**
 * Generates a unique ID.
 */
function generateId(): string {
  return `audio-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`
}

/**
 * Gets all audio assets from storage.
 */
function getAudioFromStorage(): AudioAsset[] {
  try {
    const data = localStorage.getItem(STORAGE_KEY)
    return data ? JSON.parse(data) : []
  } catch {
    console.error('Failed to parse audio from storage')
    return []
  }
}

/**
 * Saves audio assets to storage.
 */
function saveAudioToStorage(audio: AudioAsset[]): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(audio))
}

/**
 * Gets all audio groups from storage.
 */
function getGroupsFromStorage(): AudioGroup[] {
  try {
    const data = localStorage.getItem(GROUPS_STORAGE_KEY)
    return data ? JSON.parse(data) : []
  } catch {
    console.error('Failed to parse audio groups from storage')
    return []
  }
}

/**
 * Saves audio groups to storage.
 */
function saveGroupsToStorage(groups: AudioGroup[]): void {
  localStorage.setItem(GROUPS_STORAGE_KEY, JSON.stringify(groups))
}

/**
 * Audio service for CRUD operations.
 */
export const AudioService = {
  /**
   * Gets all audio assets for a project.
   *
   * @param projectId - The project ID
   * @returns Array of audio assets
   */
  getAll(projectId: string): AudioAsset[] {
    const audio = getAudioFromStorage()
    return audio.filter((a) => a.projectId === projectId)
  },

  /**
   * Gets all audio assets of a specific category for a project.
   *
   * @param projectId - The project ID
   * @param category - The audio category
   * @returns Array of audio assets
   */
  getByCategory(projectId: string, category: AudioCategory): AudioAsset[] {
    const audio = getAudioFromStorage()
    return audio.filter((a) => a.projectId === projectId && a.category === category)
  },

  /**
   * Gets an audio asset by ID.
   *
   * @param audioId - The audio asset ID
   * @returns The audio asset or null if not found
   */
  getById(audioId: string): AudioAsset | null {
    const audio = getAudioFromStorage()
    return audio.find((a) => a.id === audioId) || null
  },

  /**
   * Creates a new audio asset.
   *
   * @param projectId - The project ID
   * @param name - The audio name
   * @param category - The audio category
   * @param source - The audio source (file path or data URL)
   * @returns The created audio asset
   */
  create(
    projectId: string,
    name: string,
    category: AudioCategory = 'sfx',
    source: string = ''
  ): AudioAsset {
    const audio = getAudioFromStorage()
    const id = generateId()
    const now = Date.now()

    const config = createDefaultAudioConfig(id, category)
    config.name = name

    const newAudio: AudioAsset = {
      id,
      projectId,
      name,
      category,
      source,
      config,
      metadata: createDefaultAudioMetadata(),
      tags: [],
      isPlaceholder: source === '',
      createdAt: now,
      updatedAt: now,
    }

    audio.push(newAudio)
    saveAudioToStorage(audio)
    return newAudio
  },

  /**
   * Creates an audio asset from a preset.
   *
   * @param projectId - The project ID
   * @param preset - The preset configuration
   * @param source - The audio source
   * @returns The created audio asset
   */
  createFromPreset(
    projectId: string,
    preset: AudioPreset,
    source: string = ''
  ): AudioAsset {
    const audio = getAudioFromStorage()
    const id = generateId()
    const now = Date.now()

    const config = createDefaultAudioConfig(id, preset.category)
    Object.assign(config, preset.config)
    config.name = preset.name

    const newAudio: AudioAsset = {
      id,
      projectId,
      name: preset.name,
      category: preset.category,
      source,
      config,
      metadata: createDefaultAudioMetadata(),
      tags: [],
      isPlaceholder: source === '',
      createdAt: now,
      updatedAt: now,
    }

    audio.push(newAudio)
    saveAudioToStorage(audio)
    return newAudio
  },

  /**
   * Updates an audio asset.
   *
   * @param audioId - The audio asset ID
   * @param updates - The updates to apply
   * @returns The updated audio asset
   * @throws Error if audio asset not found
   */
  update(
    audioId: string,
    updates: Partial<Omit<AudioAsset, 'id' | 'projectId' | 'createdAt'>>
  ): AudioAsset {
    const audio = getAudioFromStorage()
    const index = audio.findIndex((a) => a.id === audioId)

    if (index === -1) {
      throw new Error(`Audio not found: ${audioId}`)
    }

    const existing = audio[index]
    const updated: AudioAsset = {
      ...existing,
      ...updates,
      updatedAt: Date.now(),
    }

    // Sync name if config name changed
    if (updates.config) {
      updated.name = updates.config.name
    }

    audio[index] = updated
    saveAudioToStorage(audio)
    return updated
  },

  /**
   * Updates audio configuration.
   *
   * @param audioId - The audio asset ID
   * @param configUpdates - The configuration updates
   * @returns The updated audio asset
   * @throws Error if audio asset not found
   */
  updateConfig(audioId: string, configUpdates: Partial<AudioConfig>): AudioAsset {
    const existing = this.getById(audioId)
    if (!existing) {
      throw new Error(`Audio not found: ${audioId}`)
    }

    const updatedConfig: AudioConfig = {
      ...existing.config,
      ...configUpdates,
    }

    return this.update(audioId, { config: updatedConfig })
  },

  /**
   * Updates audio metadata.
   *
   * @param audioId - The audio asset ID
   * @param metadata - The new metadata
   * @returns The updated audio asset
   * @throws Error if audio asset not found
   */
  updateMetadata(audioId: string, metadata: Partial<AudioMetadata>): AudioAsset {
    const existing = this.getById(audioId)
    if (!existing) {
      throw new Error(`Audio not found: ${audioId}`)
    }

    const updatedMetadata: AudioMetadata = {
      ...existing.metadata,
      ...metadata,
    }

    return this.update(audioId, { metadata: updatedMetadata })
  },

  /**
   * Sets the audio source.
   *
   * @param audioId - The audio asset ID
   * @param source - The new source
   * @param metadata - Optional metadata for the source
   * @returns The updated audio asset
   * @throws Error if audio asset not found
   */
  setSource(audioId: string, source: string, metadata?: Partial<AudioMetadata>): AudioAsset {
    const existing = this.getById(audioId)
    if (!existing) {
      throw new Error(`Audio not found: ${audioId}`)
    }

    const updates: Partial<AudioAsset> = {
      source,
      isPlaceholder: source === '',
    }

    if (metadata) {
      updates.metadata = { ...existing.metadata, ...metadata }
    }

    return this.update(audioId, updates)
  },

  /**
   * Deletes an audio asset.
   *
   * @param audioId - The audio asset ID
   * @throws Error if audio asset not found
   */
  delete(audioId: string): void {
    const audio = getAudioFromStorage()
    const index = audio.findIndex((a) => a.id === audioId)

    if (index === -1) {
      throw new Error(`Audio not found: ${audioId}`)
    }

    audio.splice(index, 1)
    saveAudioToStorage(audio)

    // Remove from any groups
    const groups = getGroupsFromStorage()
    for (const group of groups) {
      group.audioIds = group.audioIds.filter((id) => id !== audioId)
    }
    saveGroupsToStorage(groups)
  },

  /**
   * Duplicates an audio asset.
   *
   * @param audioId - The audio asset ID to duplicate
   * @returns The duplicated audio asset
   * @throws Error if audio asset not found
   */
  duplicate(audioId: string): AudioAsset {
    const existing = this.getById(audioId)
    if (!existing) {
      throw new Error(`Audio not found: ${audioId}`)
    }

    const audio = getAudioFromStorage()
    const id = generateId()
    const now = Date.now()

    const config: AudioConfig = JSON.parse(JSON.stringify(existing.config))
    config.id = id
    config.name = `${existing.name} Copy`

    const duplicated: AudioAsset = {
      id,
      projectId: existing.projectId,
      name: `${existing.name} Copy`,
      category: existing.category,
      source: existing.source,
      config,
      metadata: { ...existing.metadata },
      tags: [...existing.tags],
      isPlaceholder: existing.isPlaceholder,
      createdAt: now,
      updatedAt: now,
    }

    audio.push(duplicated)
    saveAudioToStorage(audio)
    return duplicated
  },

  /**
   * Adds a tag to an audio asset.
   *
   * @param audioId - The audio asset ID
   * @param tag - The tag to add
   * @returns The updated audio asset
   * @throws Error if audio asset not found
   */
  addTag(audioId: string, tag: string): AudioAsset {
    const existing = this.getById(audioId)
    if (!existing) {
      throw new Error(`Audio not found: ${audioId}`)
    }

    if (existing.tags.includes(tag)) {
      return existing
    }

    return this.update(audioId, { tags: [...existing.tags, tag] })
  },

  /**
   * Removes a tag from an audio asset.
   *
   * @param audioId - The audio asset ID
   * @param tag - The tag to remove
   * @returns The updated audio asset
   * @throws Error if audio asset not found
   */
  removeTag(audioId: string, tag: string): AudioAsset {
    const existing = this.getById(audioId)
    if (!existing) {
      throw new Error(`Audio not found: ${audioId}`)
    }

    return this.update(audioId, { tags: existing.tags.filter((t) => t !== tag) })
  },

  /**
   * Gets all unique tags used by audio assets in a project.
   *
   * @param projectId - The project ID
   * @returns Array of unique tags
   */
  getAllTags(projectId: string): string[] {
    const audio = this.getAll(projectId)
    const tagSet = new Set<string>()
    for (const a of audio) {
      for (const tag of a.tags) {
        tagSet.add(tag)
      }
    }
    return Array.from(tagSet).sort()
  },

  /**
   * Searches audio assets by name or tag.
   *
   * @param projectId - The project ID
   * @param query - Search query
   * @returns Matching audio assets
   */
  search(projectId: string, query: string): AudioAsset[] {
    const audio = this.getAll(projectId)
    const lowerQuery = query.toLowerCase()
    return audio.filter(
      (a) =>
        a.name.toLowerCase().includes(lowerQuery) ||
        a.tags.some((t) => t.toLowerCase().includes(lowerQuery))
    )
  },

  // ==================== Group Management ====================

  /**
   * Gets all audio groups for a project.
   *
   * @param projectId - The project ID
   * @returns Array of audio groups
   */
  getAllGroups(projectId: string): AudioGroup[] {
    const groups = getGroupsFromStorage()
    // Filter by checking if any audio in the group belongs to the project
    const projectAudioIds = new Set(this.getAll(projectId).map((a) => a.id))
    return groups.filter((g) => g.audioIds.some((id) => projectAudioIds.has(id)) || g.audioIds.length === 0)
  },

  /**
   * Gets an audio group by ID.
   *
   * @param groupId - The group ID
   * @returns The audio group or null if not found
   */
  getGroupById(groupId: string): AudioGroup | null {
    const groups = getGroupsFromStorage()
    return groups.find((g) => g.id === groupId) || null
  },

  /**
   * Creates a new audio group.
   *
   * @param name - The group name
   * @returns The created audio group
   */
  createGroup(name: string): AudioGroup {
    const groups = getGroupsFromStorage()
    const id = `group-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`

    const newGroup = createDefaultAudioGroup(id, name)
    groups.push(newGroup)
    saveGroupsToStorage(groups)
    return newGroup
  },

  /**
   * Updates an audio group.
   *
   * @param groupId - The group ID
   * @param updates - The updates to apply
   * @returns The updated audio group
   * @throws Error if group not found
   */
  updateGroup(groupId: string, updates: Partial<Omit<AudioGroup, 'id'>>): AudioGroup {
    const groups = getGroupsFromStorage()
    const index = groups.findIndex((g) => g.id === groupId)

    if (index === -1) {
      throw new Error(`Audio group not found: ${groupId}`)
    }

    groups[index] = { ...groups[index], ...updates }
    saveGroupsToStorage(groups)
    return groups[index]
  },

  /**
   * Deletes an audio group.
   *
   * @param groupId - The group ID
   * @throws Error if group not found
   */
  deleteGroup(groupId: string): void {
    const groups = getGroupsFromStorage()
    const index = groups.findIndex((g) => g.id === groupId)

    if (index === -1) {
      throw new Error(`Audio group not found: ${groupId}`)
    }

    groups.splice(index, 1)
    saveGroupsToStorage(groups)
  },

  /**
   * Adds an audio asset to a group.
   *
   * @param groupId - The group ID
   * @param audioId - The audio asset ID
   * @returns The updated audio group
   * @throws Error if group not found
   */
  addToGroup(groupId: string, audioId: string): AudioGroup {
    const group = this.getGroupById(groupId)
    if (!group) {
      throw new Error(`Audio group not found: ${groupId}`)
    }

    if (group.audioIds.includes(audioId)) {
      return group
    }

    return this.updateGroup(groupId, { audioIds: [...group.audioIds, audioId] })
  },

  /**
   * Removes an audio asset from a group.
   *
   * @param groupId - The group ID
   * @param audioId - The audio asset ID
   * @returns The updated audio group
   * @throws Error if group not found
   */
  removeFromGroup(groupId: string, audioId: string): AudioGroup {
    const group = this.getGroupById(groupId)
    if (!group) {
      throw new Error(`Audio group not found: ${groupId}`)
    }

    return this.updateGroup(groupId, { audioIds: group.audioIds.filter((id) => id !== audioId) })
  },

  /**
   * Gets groups containing a specific audio asset.
   *
   * @param audioId - The audio asset ID
   * @returns Array of audio groups containing the asset
   */
  getGroupsForAudio(audioId: string): AudioGroup[] {
    const groups = getGroupsFromStorage()
    return groups.filter((g) => g.audioIds.includes(audioId))
  },
}

export default AudioService
