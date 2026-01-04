/**
 * Unit tests for VfxService.
 *
 * @module tests/unit/services/VfxService
 */

import { describe, it, expect, beforeEach, vi } from 'vitest'
import { VfxService } from '../../../src/renderer/src/services/VfxService'
import type { Vfx, VfxType, VfxConfig, ParticleSystemConfig, ExplosionConfig } from '../../../src/renderer/src/types/vfx'
import { VFX_PRESETS } from '../../../src/renderer/src/types/vfx'

// Mock localStorage
const localStorageMock = (() => {
  let store: Record<string, string> = {}
  return {
    getItem: vi.fn((key: string) => store[key] || null),
    setItem: vi.fn((key: string, value: string) => {
      store[key] = value
    }),
    removeItem: vi.fn((key: string) => {
      delete store[key]
    }),
    clear: vi.fn(() => {
      store = {}
    }),
  }
})()

Object.defineProperty(window, 'localStorage', {
  value: localStorageMock,
})

describe('VfxService', () => {
  const projectId = 'test-project-1'

  beforeEach(() => {
    localStorageMock.clear()
    vi.clearAllMocks()
  })

  describe('getAll', () => {
    it('should return empty array when no VFX exist', () => {
      const result = VfxService.getAll(projectId)
      expect(result).toEqual([])
    })

    it('should return only VFX for the specified project', () => {
      const vfx1 = VfxService.create(projectId, 'particle', 'Test Particle')
      const vfx2 = VfxService.create('other-project', 'explosion', 'Other Explosion')

      const result = VfxService.getAll(projectId)
      expect(result).toHaveLength(1)
      expect(result[0].id).toBe(vfx1.id)
    })

    it('should return all VFX for the project', () => {
      VfxService.create(projectId, 'particle', 'Particle 1')
      VfxService.create(projectId, 'explosion', 'Explosion 1')
      VfxService.create(projectId, 'trail', 'Trail 1')

      const result = VfxService.getAll(projectId)
      expect(result).toHaveLength(3)
    })
  })

  describe('getByType', () => {
    it('should return only VFX of the specified type', () => {
      VfxService.create(projectId, 'particle', 'Particle 1')
      VfxService.create(projectId, 'particle', 'Particle 2')
      VfxService.create(projectId, 'explosion', 'Explosion 1')

      const particles = VfxService.getByType(projectId, 'particle')
      expect(particles).toHaveLength(2)
      expect(particles.every((v) => v.type === 'particle')).toBe(true)

      const explosions = VfxService.getByType(projectId, 'explosion')
      expect(explosions).toHaveLength(1)
    })

    it('should return empty array when no VFX of type exist', () => {
      VfxService.create(projectId, 'particle', 'Particle 1')

      const result = VfxService.getByType(projectId, 'shockwave')
      expect(result).toEqual([])
    })
  })

  describe('getById', () => {
    it('should return VFX by ID', () => {
      const vfx = VfxService.create(projectId, 'particle', 'Test Particle')

      const result = VfxService.getById(vfx.id)
      expect(result).not.toBeNull()
      expect(result?.id).toBe(vfx.id)
      expect(result?.name).toBe('Test Particle')
    })

    it('should return null for non-existent ID', () => {
      const result = VfxService.getById('non-existent-id')
      expect(result).toBeNull()
    })
  })

  describe('create', () => {
    it('should create a particle VFX with default config', () => {
      const vfx = VfxService.create(projectId, 'particle', 'New Particle')

      expect(vfx.id).toBeDefined()
      expect(vfx.projectId).toBe(projectId)
      expect(vfx.name).toBe('New Particle')
      expect(vfx.type).toBe('particle')
      expect(vfx.tags).toEqual([])
      expect(vfx.createdAt).toBeDefined()
      expect(vfx.updatedAt).toBeDefined()

      const config = vfx.config as ParticleSystemConfig
      expect(config.maxParticles).toBeDefined()
      expect(config.particle).toBeDefined()
      expect(config.emitter).toBeDefined()
    })

    it('should create an explosion VFX with default config', () => {
      const vfx = VfxService.create(projectId, 'explosion', 'New Explosion')

      expect(vfx.type).toBe('explosion')

      const config = vfx.config as ExplosionConfig
      expect(config.particleCount).toBeDefined()
      expect(config.radius).toBeDefined()
      expect(config.burstForce).toBeDefined()
    })

    it('should create VFX of each type', () => {
      const types: VfxType[] = ['particle', 'explosion', 'trail', 'flash', 'shockwave', 'screen']

      for (const type of types) {
        const vfx = VfxService.create(projectId, type, `Test ${type}`)
        expect(vfx.type).toBe(type)
        expect(vfx.config).toBeDefined()
      }
    })

    it('should persist VFX to storage', () => {
      const vfx = VfxService.create(projectId, 'particle', 'Persistent VFX')

      const stored = VfxService.getById(vfx.id)
      expect(stored).not.toBeNull()
      expect(stored?.name).toBe('Persistent VFX')
    })
  })

  describe('createFromPreset', () => {
    it('should create VFX from a preset', () => {
      const preset = VFX_PRESETS[0]
      const vfx = VfxService.createFromPreset(projectId, preset)

      expect(vfx.name).toBe(preset.name)
      expect(vfx.type).toBe(preset.type)
      expect(vfx.projectId).toBe(projectId)
    })

    it('should create unique IDs for each preset VFX', () => {
      const preset = VFX_PRESETS[0]
      const vfx1 = VfxService.createFromPreset(projectId, preset)
      const vfx2 = VfxService.createFromPreset(projectId, preset)

      expect(vfx1.id).not.toBe(vfx2.id)
    })

    it('should deep clone preset config', () => {
      const preset = VFX_PRESETS[0]
      const vfx = VfxService.createFromPreset(projectId, preset)

      // Modify the created VFX config
      ;(vfx.config as { name: string }).name = 'Modified'

      // Create another from same preset
      const vfx2 = VfxService.createFromPreset(projectId, preset)
      expect(vfx2.name).toBe(preset.name) // Should have original name
    })
  })

  describe('update', () => {
    it('should update VFX name', () => {
      const vfx = VfxService.create(projectId, 'particle', 'Original Name')
      const updated = VfxService.update(vfx.id, { name: 'Updated Name' })

      expect(updated.name).toBe('Updated Name')
    })

    it('should update VFX config', () => {
      const vfx = VfxService.create(projectId, 'particle', 'Test')
      const newConfig = { ...vfx.config, name: 'New Config Name' } as VfxConfig
      const updated = VfxService.update(vfx.id, { config: newConfig })

      expect(updated.config.name).toBe('New Config Name')
      // Name should sync with config name
      expect(updated.name).toBe('New Config Name')
    })

    it('should update VFX tags', () => {
      const vfx = VfxService.create(projectId, 'particle', 'Test')
      const updated = VfxService.update(vfx.id, { tags: ['fire', 'orange'] })

      expect(updated.tags).toEqual(['fire', 'orange'])
    })

    it('should update updatedAt timestamp', async () => {
      const vfx = VfxService.create(projectId, 'particle', 'Test')
      const originalUpdatedAt = vfx.updatedAt

      // Wait a bit to ensure time difference
      await new Promise((r) => setTimeout(r, 10))

      const updated = VfxService.update(vfx.id, { name: 'Updated' })
      expect(updated.updatedAt).toBeGreaterThanOrEqual(originalUpdatedAt)
    })

    it('should throw error for non-existent VFX', () => {
      expect(() => {
        VfxService.update('non-existent', { name: 'Test' })
      }).toThrow('VFX not found: non-existent')
    })
  })

  describe('updateConfig', () => {
    it('should update specific config properties', () => {
      const vfx = VfxService.create(projectId, 'particle', 'Test')
      const updated = VfxService.updateConfig(vfx.id, { name: 'Updated Config' })

      expect(updated.config.name).toBe('Updated Config')
    })

    it('should merge config updates with existing config', () => {
      const vfx = VfxService.create(projectId, 'particle', 'Test')
      const originalConfig = vfx.config as ParticleSystemConfig

      VfxService.updateConfig(vfx.id, { maxParticles: 200 } as Partial<ParticleSystemConfig>)
      const updated = VfxService.getById(vfx.id)

      const updatedConfig = updated?.config as ParticleSystemConfig
      expect(updatedConfig.maxParticles).toBe(200)
      expect(updatedConfig.particle).toEqual(originalConfig.particle) // Preserved
    })

    it('should throw error for non-existent VFX', () => {
      expect(() => {
        VfxService.updateConfig('non-existent', { name: 'Test' })
      }).toThrow('VFX not found: non-existent')
    })
  })

  describe('updateParticleConfig', () => {
    it('should update particle configuration', () => {
      const vfx = VfxService.create(projectId, 'particle', 'Test')
      const updated = VfxService.updateParticleConfig(vfx.id, {
        gravity: 100,
        drag: 0.5,
      })

      const config = updated.config as ParticleSystemConfig
      expect(config.particle.gravity).toBe(100)
      expect(config.particle.drag).toBe(0.5)
    })

    it('should throw error for non-particle VFX', () => {
      const vfx = VfxService.create(projectId, 'explosion', 'Test')

      expect(() => {
        VfxService.updateParticleConfig(vfx.id, { gravity: 100 })
      }).toThrow('VFX is not a particle system')
    })

    it('should throw error for non-existent VFX', () => {
      expect(() => {
        VfxService.updateParticleConfig('non-existent', { gravity: 100 })
      }).toThrow('VFX not found: non-existent')
    })
  })

  describe('updateEmitterConfig', () => {
    it('should update emitter configuration', () => {
      const vfx = VfxService.create(projectId, 'particle', 'Test')
      const updated = VfxService.updateEmitterConfig(vfx.id, {
        emissionRate: 100,
        shape: 'circle',
      })

      const config = updated.config as ParticleSystemConfig
      expect(config.emitter.emissionRate).toBe(100)
      expect(config.emitter.shape).toBe('circle')
    })

    it('should throw error for non-particle VFX', () => {
      const vfx = VfxService.create(projectId, 'flash', 'Test')

      expect(() => {
        VfxService.updateEmitterConfig(vfx.id, { emissionRate: 100 })
      }).toThrow('VFX is not a particle system')
    })
  })

  describe('delete', () => {
    it('should delete VFX', () => {
      const vfx = VfxService.create(projectId, 'particle', 'To Delete')
      VfxService.delete(vfx.id)

      const result = VfxService.getById(vfx.id)
      expect(result).toBeNull()
    })

    it('should throw error for non-existent VFX', () => {
      expect(() => {
        VfxService.delete('non-existent')
      }).toThrow('VFX not found: non-existent')
    })

    it('should not affect other VFX', () => {
      const vfx1 = VfxService.create(projectId, 'particle', 'Keep 1')
      const vfx2 = VfxService.create(projectId, 'explosion', 'Delete')
      const vfx3 = VfxService.create(projectId, 'trail', 'Keep 2')

      VfxService.delete(vfx2.id)

      expect(VfxService.getById(vfx1.id)).not.toBeNull()
      expect(VfxService.getById(vfx2.id)).toBeNull()
      expect(VfxService.getById(vfx3.id)).not.toBeNull()
    })
  })

  describe('duplicate', () => {
    it('should duplicate VFX with new ID', () => {
      const original = VfxService.create(projectId, 'particle', 'Original')
      const duplicate = VfxService.duplicate(original.id)

      expect(duplicate.id).not.toBe(original.id)
      expect(duplicate.name).toBe('Original Copy')
      expect(duplicate.type).toBe(original.type)
      expect(duplicate.projectId).toBe(original.projectId)
    })

    it('should deep clone config', () => {
      const original = VfxService.create(projectId, 'particle', 'Original')
      const duplicate = VfxService.duplicate(original.id)

      // Modify duplicate config
      ;(duplicate.config as ParticleSystemConfig).maxParticles = 999

      // Original should be unchanged
      const freshOriginal = VfxService.getById(original.id)
      expect((freshOriginal?.config as ParticleSystemConfig).maxParticles).not.toBe(999)
    })

    it('should copy tags', () => {
      const original = VfxService.create(projectId, 'particle', 'Original')
      VfxService.addTag(original.id, 'tag1')
      VfxService.addTag(original.id, 'tag2')

      const duplicate = VfxService.duplicate(original.id)
      expect(duplicate.tags).toEqual(['tag1', 'tag2'])
    })

    it('should throw error for non-existent VFX', () => {
      expect(() => {
        VfxService.duplicate('non-existent')
      }).toThrow('VFX not found: non-existent')
    })
  })

  describe('addTag', () => {
    it('should add a tag to VFX', () => {
      const vfx = VfxService.create(projectId, 'particle', 'Test')
      const updated = VfxService.addTag(vfx.id, 'fire')

      expect(updated.tags).toContain('fire')
    })

    it('should not add duplicate tags', () => {
      const vfx = VfxService.create(projectId, 'particle', 'Test')
      VfxService.addTag(vfx.id, 'fire')
      const updated = VfxService.addTag(vfx.id, 'fire')

      expect(updated.tags.filter((t) => t === 'fire')).toHaveLength(1)
    })

    it('should add multiple unique tags', () => {
      const vfx = VfxService.create(projectId, 'particle', 'Test')
      VfxService.addTag(vfx.id, 'fire')
      VfxService.addTag(vfx.id, 'orange')
      const updated = VfxService.addTag(vfx.id, 'bright')

      expect(updated.tags).toEqual(['fire', 'orange', 'bright'])
    })

    it('should throw error for non-existent VFX', () => {
      expect(() => {
        VfxService.addTag('non-existent', 'tag')
      }).toThrow('VFX not found: non-existent')
    })
  })

  describe('removeTag', () => {
    it('should remove a tag from VFX', () => {
      const vfx = VfxService.create(projectId, 'particle', 'Test')
      VfxService.addTag(vfx.id, 'fire')
      VfxService.addTag(vfx.id, 'orange')

      const updated = VfxService.removeTag(vfx.id, 'fire')

      expect(updated.tags).not.toContain('fire')
      expect(updated.tags).toContain('orange')
    })

    it('should handle removing non-existent tag', () => {
      const vfx = VfxService.create(projectId, 'particle', 'Test')
      VfxService.addTag(vfx.id, 'fire')

      const updated = VfxService.removeTag(vfx.id, 'non-existent')
      expect(updated.tags).toEqual(['fire'])
    })

    it('should throw error for non-existent VFX', () => {
      expect(() => {
        VfxService.removeTag('non-existent', 'tag')
      }).toThrow('VFX not found: non-existent')
    })
  })

  describe('getAllTags', () => {
    it('should return all unique tags for a project', () => {
      const vfx1 = VfxService.create(projectId, 'particle', 'Test 1')
      const vfx2 = VfxService.create(projectId, 'explosion', 'Test 2')
      const vfx3 = VfxService.create(projectId, 'trail', 'Test 3')

      VfxService.addTag(vfx1.id, 'fire')
      VfxService.addTag(vfx1.id, 'orange')
      VfxService.addTag(vfx2.id, 'fire') // Duplicate
      VfxService.addTag(vfx2.id, 'explosion')
      VfxService.addTag(vfx3.id, 'blue')

      const tags = VfxService.getAllTags(projectId)
      expect(tags).toEqual(['blue', 'explosion', 'fire', 'orange']) // Sorted
    })

    it('should return empty array when no VFX have tags', () => {
      VfxService.create(projectId, 'particle', 'Test')
      const tags = VfxService.getAllTags(projectId)
      expect(tags).toEqual([])
    })

    it('should only return tags from the specified project', () => {
      const vfx1 = VfxService.create(projectId, 'particle', 'Test 1')
      const vfx2 = VfxService.create('other-project', 'particle', 'Test 2')

      VfxService.addTag(vfx1.id, 'project-tag')
      VfxService.addTag(vfx2.id, 'other-tag')

      const tags = VfxService.getAllTags(projectId)
      expect(tags).toEqual(['project-tag'])
    })
  })

  describe('search', () => {
    beforeEach(() => {
      const vfx1 = VfxService.create(projectId, 'particle', 'Fire Particles')
      const vfx2 = VfxService.create(projectId, 'explosion', 'Big Explosion')
      const vfx3 = VfxService.create(projectId, 'trail', 'Ice Trail')

      VfxService.addTag(vfx1.id, 'hot')
      VfxService.addTag(vfx2.id, 'hot')
      VfxService.addTag(vfx3.id, 'cold')
    })

    it('should search by name', () => {
      const results = VfxService.search(projectId, 'fire')
      expect(results).toHaveLength(1)
      expect(results[0].name).toBe('Fire Particles')
    })

    it('should search by tag', () => {
      const results = VfxService.search(projectId, 'hot')
      expect(results).toHaveLength(2)
    })

    it('should be case insensitive', () => {
      const results = VfxService.search(projectId, 'FIRE')
      expect(results).toHaveLength(1)
    })

    it('should return empty array for no matches', () => {
      const results = VfxService.search(projectId, 'nonexistent')
      expect(results).toEqual([])
    })

    it('should match partial names', () => {
      const results = VfxService.search(projectId, 'part')
      expect(results).toHaveLength(1)
      expect(results[0].name).toBe('Fire Particles')
    })

    it('should only search within project', () => {
      VfxService.create('other-project', 'particle', 'Fire Other')
      const results = VfxService.search(projectId, 'fire')
      expect(results).toHaveLength(1)
    })
  })

  describe('storage error handling', () => {
    it('should handle corrupted localStorage data', () => {
      localStorageMock.getItem.mockReturnValueOnce('invalid json')

      const result = VfxService.getAll(projectId)
      expect(result).toEqual([])
    })
  })
})
