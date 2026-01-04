/**
 * VFX service for managing visual effects.
 *
 * Provides CRUD operations for VFX entities stored in localStorage.
 *
 * @module services/VfxService
 */

import type {
  Vfx,
  VfxType,
  VfxConfig,
  ParticleSystemConfig,
  ExplosionConfig,
  TrailConfig,
  FlashConfig,
  ShockwaveConfig,
  ScreenEffectConfig,
  ParticleConfig,
  EmitterConfig,
} from '../types/vfx'
import {
  createDefaultParticleSystemConfig,
  createDefaultExplosionConfig,
  createDefaultTrailConfig,
  createDefaultFlashConfig,
  createDefaultShockwaveConfig,
  createDefaultScreenEffectConfig,
  createDefaultParticleConfig,
  createDefaultEmitterConfig,
} from '../types/vfx'

const STORAGE_KEY = 'bullet-editor-vfx'

/**
 * Generates a unique ID.
 */
function generateId(): string {
  return `vfx-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`
}

/**
 * Gets all VFX from storage.
 */
function getVfxFromStorage(): Vfx[] {
  try {
    const data = localStorage.getItem(STORAGE_KEY)
    return data ? JSON.parse(data) : []
  } catch {
    console.error('Failed to parse VFX from storage')
    return []
  }
}

/**
 * Saves VFX to storage.
 */
function saveVfxToStorage(vfx: Vfx[]): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(vfx))
}

/**
 * Creates default config based on VFX type.
 */
function createDefaultConfig(id: string, type: VfxType): VfxConfig {
  switch (type) {
    case 'particle':
      return createDefaultParticleSystemConfig(id)
    case 'explosion':
      return createDefaultExplosionConfig(id)
    case 'trail':
      return createDefaultTrailConfig(id)
    case 'flash':
      return createDefaultFlashConfig(id)
    case 'shockwave':
      return createDefaultShockwaveConfig(id)
    case 'screen':
      return createDefaultScreenEffectConfig(id)
    default:
      return createDefaultParticleSystemConfig(id)
  }
}

/**
 * Gets the name from a VFX config.
 */
function getConfigName(config: VfxConfig): string {
  return config.name
}

/**
 * VFX service for CRUD operations.
 */
export const VfxService = {
  /**
   * Gets all VFX for a project.
   *
   * @param projectId - The project ID
   * @returns Array of VFX
   */
  getAll(projectId: string): Vfx[] {
    const vfx = getVfxFromStorage()
    return vfx.filter((v) => v.projectId === projectId)
  },

  /**
   * Gets all VFX of a specific type for a project.
   *
   * @param projectId - The project ID
   * @param type - The VFX type
   * @returns Array of VFX of the specified type
   */
  getByType(projectId: string, type: VfxType): Vfx[] {
    const vfx = getVfxFromStorage()
    return vfx.filter((v) => v.projectId === projectId && v.type === type)
  },

  /**
   * Gets a VFX by ID.
   *
   * @param vfxId - The VFX ID
   * @returns The VFX or null if not found
   */
  getById(vfxId: string): Vfx | null {
    const vfx = getVfxFromStorage()
    return vfx.find((v) => v.id === vfxId) || null
  },

  /**
   * Creates a new VFX.
   *
   * @param projectId - The project ID
   * @param type - The VFX type
   * @param name - The VFX name
   * @returns The created VFX
   */
  create(projectId: string, type: VfxType, name: string): Vfx {
    const vfx = getVfxFromStorage()
    const id = generateId()
    const now = Date.now()

    const config = createDefaultConfig(id, type)
    ;(config as { name: string }).name = name

    const newVfx: Vfx = {
      id,
      projectId,
      name,
      type,
      config,
      tags: [],
      createdAt: now,
      updatedAt: now,
    }

    vfx.push(newVfx)
    saveVfxToStorage(vfx)
    return newVfx
  },

  /**
   * Creates a VFX from a preset.
   *
   * @param projectId - The project ID
   * @param preset - The preset configuration
   * @returns The created VFX
   */
  createFromPreset(projectId: string, preset: { name: string; type: VfxType; config: VfxConfig }): Vfx {
    const vfx = getVfxFromStorage()
    const id = generateId()
    const now = Date.now()

    // Deep clone the preset config
    const config: VfxConfig = JSON.parse(JSON.stringify(preset.config))
    ;(config as { id: string }).id = id

    const newVfx: Vfx = {
      id,
      projectId,
      name: preset.name,
      type: preset.type,
      config,
      tags: [],
      createdAt: now,
      updatedAt: now,
    }

    vfx.push(newVfx)
    saveVfxToStorage(vfx)
    return newVfx
  },

  /**
   * Updates a VFX.
   *
   * @param vfxId - The VFX ID
   * @param updates - The updates to apply
   * @returns The updated VFX
   * @throws Error if VFX not found
   */
  update(vfxId: string, updates: Partial<Omit<Vfx, 'id' | 'projectId' | 'createdAt'>>): Vfx {
    const vfx = getVfxFromStorage()
    const index = vfx.findIndex((v) => v.id === vfxId)

    if (index === -1) {
      throw new Error(`VFX not found: ${vfxId}`)
    }

    const existing = vfx[index]
    const updatedVfx: Vfx = {
      ...existing,
      ...updates,
      updatedAt: Date.now(),
    }

    // Sync name if config name changed
    if (updates.config) {
      updatedVfx.name = getConfigName(updates.config)
    }

    vfx[index] = updatedVfx
    saveVfxToStorage(vfx)
    return updatedVfx
  },

  /**
   * Updates a VFX configuration.
   *
   * @param vfxId - The VFX ID
   * @param configUpdates - The configuration updates
   * @returns The updated VFX
   * @throws Error if VFX not found
   */
  updateConfig(vfxId: string, configUpdates: Partial<VfxConfig>): Vfx {
    const existing = this.getById(vfxId)
    if (!existing) {
      throw new Error(`VFX not found: ${vfxId}`)
    }

    const updatedConfig: VfxConfig = {
      ...existing.config,
      ...configUpdates,
    } as VfxConfig

    return this.update(vfxId, { config: updatedConfig })
  },

  /**
   * Updates particle configuration for a particle system.
   *
   * @param vfxId - The VFX ID
   * @param particleUpdates - The particle configuration updates
   * @returns The updated VFX
   * @throws Error if VFX not found or not a particle system
   */
  updateParticleConfig(vfxId: string, particleUpdates: Partial<ParticleConfig>): Vfx {
    const existing = this.getById(vfxId)
    if (!existing) {
      throw new Error(`VFX not found: ${vfxId}`)
    }

    if (existing.type !== 'particle') {
      throw new Error(`VFX is not a particle system: ${vfxId}`)
    }

    const config = existing.config as ParticleSystemConfig
    const updatedConfig: ParticleSystemConfig = {
      ...config,
      particle: {
        ...config.particle,
        ...particleUpdates,
      },
    }

    return this.update(vfxId, { config: updatedConfig })
  },

  /**
   * Updates emitter configuration for a particle system.
   *
   * @param vfxId - The VFX ID
   * @param emitterUpdates - The emitter configuration updates
   * @returns The updated VFX
   * @throws Error if VFX not found or not a particle system
   */
  updateEmitterConfig(vfxId: string, emitterUpdates: Partial<EmitterConfig>): Vfx {
    const existing = this.getById(vfxId)
    if (!existing) {
      throw new Error(`VFX not found: ${vfxId}`)
    }

    if (existing.type !== 'particle') {
      throw new Error(`VFX is not a particle system: ${vfxId}`)
    }

    const config = existing.config as ParticleSystemConfig
    const updatedConfig: ParticleSystemConfig = {
      ...config,
      emitter: {
        ...config.emitter,
        ...emitterUpdates,
      },
    }

    return this.update(vfxId, { config: updatedConfig })
  },

  /**
   * Deletes a VFX.
   *
   * @param vfxId - The VFX ID
   * @throws Error if VFX not found
   */
  delete(vfxId: string): void {
    const vfx = getVfxFromStorage()
    const index = vfx.findIndex((v) => v.id === vfxId)

    if (index === -1) {
      throw new Error(`VFX not found: ${vfxId}`)
    }

    vfx.splice(index, 1)
    saveVfxToStorage(vfx)
  },

  /**
   * Duplicates a VFX.
   *
   * @param vfxId - The VFX ID to duplicate
   * @returns The duplicated VFX
   * @throws Error if VFX not found
   */
  duplicate(vfxId: string): Vfx {
    const existing = this.getById(vfxId)
    if (!existing) {
      throw new Error(`VFX not found: ${vfxId}`)
    }

    const vfx = getVfxFromStorage()
    const id = generateId()
    const now = Date.now()

    // Deep clone the config
    const config: VfxConfig = JSON.parse(JSON.stringify(existing.config))
    ;(config as { id: string }).id = id
    ;(config as { name: string }).name = `${existing.name} Copy`

    const duplicated: Vfx = {
      id,
      projectId: existing.projectId,
      name: `${existing.name} Copy`,
      type: existing.type,
      config,
      tags: [...existing.tags],
      createdAt: now,
      updatedAt: now,
    }

    vfx.push(duplicated)
    saveVfxToStorage(vfx)
    return duplicated
  },

  /**
   * Adds a tag to a VFX.
   *
   * @param vfxId - The VFX ID
   * @param tag - The tag to add
   * @returns The updated VFX
   * @throws Error if VFX not found
   */
  addTag(vfxId: string, tag: string): Vfx {
    const existing = this.getById(vfxId)
    if (!existing) {
      throw new Error(`VFX not found: ${vfxId}`)
    }

    if (existing.tags.includes(tag)) {
      return existing
    }

    return this.update(vfxId, { tags: [...existing.tags, tag] })
  },

  /**
   * Removes a tag from a VFX.
   *
   * @param vfxId - The VFX ID
   * @param tag - The tag to remove
   * @returns The updated VFX
   * @throws Error if VFX not found
   */
  removeTag(vfxId: string, tag: string): Vfx {
    const existing = this.getById(vfxId)
    if (!existing) {
      throw new Error(`VFX not found: ${vfxId}`)
    }

    return this.update(vfxId, { tags: existing.tags.filter((t) => t !== tag) })
  },

  /**
   * Gets all unique tags used by VFX in a project.
   *
   * @param projectId - The project ID
   * @returns Array of unique tags
   */
  getAllTags(projectId: string): string[] {
    const vfx = this.getAll(projectId)
    const tagSet = new Set<string>()
    for (const v of vfx) {
      for (const tag of v.tags) {
        tagSet.add(tag)
      }
    }
    return Array.from(tagSet).sort()
  },

  /**
   * Searches VFX by name or tag.
   *
   * @param projectId - The project ID
   * @param query - Search query
   * @returns Matching VFX
   */
  search(projectId: string, query: string): Vfx[] {
    const vfx = this.getAll(projectId)
    const lowerQuery = query.toLowerCase()
    return vfx.filter(
      (v) =>
        v.name.toLowerCase().includes(lowerQuery) ||
        v.tags.some((t) => t.toLowerCase().includes(lowerQuery))
    )
  },
}

export default VfxService
