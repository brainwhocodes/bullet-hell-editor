/**
 * Audio service unit tests.
 *
 * @module tests/unit/services/AudioService
 */

import { describe, it, expect, beforeEach, vi } from 'vitest'
import { AudioService } from '../../../src/renderer/src/services/AudioService'
import type { AudioAsset, AudioCategory, AudioPreset } from '../../../src/renderer/src/types/audio'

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

describe('AudioService', () => {
  const projectId = 'test-project-123'

  beforeEach(() => {
    localStorageMock.clear()
    vi.clearAllMocks()
  })

  describe('create', () => {
    it('should create a new audio asset with default values', () => {
      const audio = AudioService.create(projectId, 'Test Audio')

      expect(audio.id).toBeDefined()
      expect(audio.id).toMatch(/^audio-\d+-[a-z0-9]+$/)
      expect(audio.projectId).toBe(projectId)
      expect(audio.name).toBe('Test Audio')
      expect(audio.category).toBe('sfx')
      expect(audio.source).toBe('')
      expect(audio.isPlaceholder).toBe(true)
      expect(audio.tags).toEqual([])
      expect(audio.createdAt).toBeDefined()
      expect(audio.updatedAt).toBeDefined()
    })

    it('should create audio with specified category', () => {
      const audio = AudioService.create(projectId, 'Music Track', 'music')

      expect(audio.category).toBe('music')
    })

    it('should create audio with source', () => {
      const audio = AudioService.create(projectId, 'Sound', 'sfx', 'data:audio/mp3;base64,...')

      expect(audio.source).toBe('data:audio/mp3;base64,...')
      expect(audio.isPlaceholder).toBe(false)
    })

    it('should set config name to match audio name', () => {
      const audio = AudioService.create(projectId, 'My Sound')

      expect(audio.config.name).toBe('My Sound')
    })

    it('should persist audio to storage', () => {
      AudioService.create(projectId, 'Test')

      expect(localStorageMock.setItem).toHaveBeenCalled()
    })
  })

  describe('createFromPreset', () => {
    const preset: AudioPreset = {
      name: 'Bullet Fire',
      description: 'Short, punchy sound effect',
      category: 'sfx',
      config: {
        volume: 0.7,
        pitchVariation: 0.1,
        maxInstances: 5,
      },
    }

    it('should create audio from preset', () => {
      const audio = AudioService.createFromPreset(projectId, preset)

      expect(audio.name).toBe('Bullet Fire')
      expect(audio.category).toBe('sfx')
      expect(audio.config.volume).toBe(0.7)
      expect(audio.config.pitchVariation).toBe(0.1)
      expect(audio.config.maxInstances).toBe(5)
    })

    it('should use preset category', () => {
      const musicPreset: AudioPreset = {
        name: 'Background',
        description: 'Music',
        category: 'music',
        config: { playbackMode: 'loop' },
      }

      const audio = AudioService.createFromPreset(projectId, musicPreset)

      expect(audio.category).toBe('music')
    })

    it('should allow source override', () => {
      const audio = AudioService.createFromPreset(projectId, preset, 'data:audio/wav;...')

      expect(audio.source).toBe('data:audio/wav;...')
      expect(audio.isPlaceholder).toBe(false)
    })
  })

  describe('getAll', () => {
    it('should return empty array when no audio exists', () => {
      const result = AudioService.getAll(projectId)

      expect(result).toEqual([])
    })

    it('should return all audio for a project', () => {
      AudioService.create(projectId, 'Audio 1')
      AudioService.create(projectId, 'Audio 2')
      AudioService.create(projectId, 'Audio 3')

      const result = AudioService.getAll(projectId)

      expect(result).toHaveLength(3)
    })

    it('should only return audio for the specified project', () => {
      AudioService.create(projectId, 'Audio 1')
      AudioService.create('other-project', 'Audio 2')

      const result = AudioService.getAll(projectId)

      expect(result).toHaveLength(1)
      expect(result[0].name).toBe('Audio 1')
    })
  })

  describe('getByCategory', () => {
    beforeEach(() => {
      AudioService.create(projectId, 'SFX 1', 'sfx')
      AudioService.create(projectId, 'Music 1', 'music')
      AudioService.create(projectId, 'SFX 2', 'sfx')
      AudioService.create(projectId, 'Ambient 1', 'ambient')
    })

    it('should return audio by category', () => {
      const sfx = AudioService.getByCategory(projectId, 'sfx')
      const music = AudioService.getByCategory(projectId, 'music')

      expect(sfx).toHaveLength(2)
      expect(music).toHaveLength(1)
    })

    it('should return empty array for category with no audio', () => {
      const voice = AudioService.getByCategory(projectId, 'voice')

      expect(voice).toEqual([])
    })
  })

  describe('getById', () => {
    it('should return audio by ID', () => {
      const created = AudioService.create(projectId, 'Test Audio')

      const result = AudioService.getById(created.id)

      expect(result).not.toBeNull()
      expect(result?.id).toBe(created.id)
      expect(result?.name).toBe('Test Audio')
    })

    it('should return null for non-existent ID', () => {
      const result = AudioService.getById('non-existent-id')

      expect(result).toBeNull()
    })
  })

  describe('update', () => {
    it('should update audio properties', () => {
      const audio = AudioService.create(projectId, 'Original')

      const updated = AudioService.update(audio.id, { name: 'Updated' })

      expect(updated.name).toBe('Updated')
    })

    it('should update category', () => {
      const audio = AudioService.create(projectId, 'Test', 'sfx')

      const updated = AudioService.update(audio.id, { category: 'music' })

      expect(updated.category).toBe('music')
    })

    it('should update source and isPlaceholder', () => {
      const audio = AudioService.create(projectId, 'Test')
      expect(audio.isPlaceholder).toBe(true)

      const updated = AudioService.update(audio.id, {
        source: 'data:audio/mp3;...',
        isPlaceholder: false,
      })

      expect(updated.source).toBe('data:audio/mp3;...')
      expect(updated.isPlaceholder).toBe(false)
    })

    it('should sync name when config name changes', () => {
      const audio = AudioService.create(projectId, 'Original')

      const updated = AudioService.update(audio.id, {
        config: { ...audio.config, name: 'New Name' },
      })

      expect(updated.name).toBe('New Name')
    })

    it('should update updatedAt timestamp', async () => {
      const audio = AudioService.create(projectId, 'Test')
      const originalUpdatedAt = audio.updatedAt

      await new Promise((r) => setTimeout(r, 10))
      const updated = AudioService.update(audio.id, { name: 'Updated' })

      expect(updated.updatedAt).toBeGreaterThanOrEqual(originalUpdatedAt)
    })

    it('should throw error for non-existent audio', () => {
      expect(() => {
        AudioService.update('non-existent', { name: 'Test' })
      }).toThrow('Audio not found')
    })

    it('should preserve unchanged properties', () => {
      const audio = AudioService.create(projectId, 'Test', 'sfx')

      const updated = AudioService.update(audio.id, { name: 'New Name' })

      expect(updated.category).toBe('sfx')
      expect(updated.projectId).toBe(projectId)
    })
  })

  describe('updateConfig', () => {
    it('should update config properties', () => {
      const audio = AudioService.create(projectId, 'Test')

      const updated = AudioService.updateConfig(audio.id, { volume: 0.5, pitch: 1.2 })

      expect(updated.config.volume).toBe(0.5)
      expect(updated.config.pitch).toBe(1.2)
    })

    it('should preserve other config properties', () => {
      const audio = AudioService.create(projectId, 'Test')
      const originalPan = audio.config.pan

      const updated = AudioService.updateConfig(audio.id, { volume: 0.5 })

      expect(updated.config.pan).toBe(originalPan)
    })

    it('should throw error for non-existent audio', () => {
      expect(() => {
        AudioService.updateConfig('non-existent', { volume: 0.5 })
      }).toThrow('Audio not found')
    })
  })

  describe('updateMetadata', () => {
    it('should update metadata properties', () => {
      const audio = AudioService.create(projectId, 'Test')

      const updated = AudioService.updateMetadata(audio.id, {
        duration: 30,
        sampleRate: 48000,
      })

      expect(updated.metadata.duration).toBe(30)
      expect(updated.metadata.sampleRate).toBe(48000)
    })

    it('should preserve other metadata properties', () => {
      const audio = AudioService.create(projectId, 'Test')

      const updated = AudioService.updateMetadata(audio.id, { duration: 60 })

      expect(updated.metadata.channels).toBe(2) // Default value preserved
    })

    it('should throw error for non-existent audio', () => {
      expect(() => {
        AudioService.updateMetadata('non-existent', { duration: 10 })
      }).toThrow('Audio not found')
    })
  })

  describe('setSource', () => {
    it('should set source and update isPlaceholder', () => {
      const audio = AudioService.create(projectId, 'Test')
      expect(audio.isPlaceholder).toBe(true)

      const updated = AudioService.setSource(audio.id, 'data:audio/mp3;base64,...')

      expect(updated.source).toBe('data:audio/mp3;base64,...')
      expect(updated.isPlaceholder).toBe(false)
    })

    it('should set placeholder when source is empty', () => {
      const audio = AudioService.create(projectId, 'Test', 'sfx', 'data:audio/mp3;...')
      expect(audio.isPlaceholder).toBe(false)

      const updated = AudioService.setSource(audio.id, '')

      expect(updated.source).toBe('')
      expect(updated.isPlaceholder).toBe(true)
    })

    it('should update metadata when provided', () => {
      const audio = AudioService.create(projectId, 'Test')

      const updated = AudioService.setSource(audio.id, 'data:audio/wav;...', {
        duration: 45,
        format: 'wav',
      })

      expect(updated.metadata.duration).toBe(45)
      expect(updated.metadata.format).toBe('wav')
    })

    it('should throw error for non-existent audio', () => {
      expect(() => {
        AudioService.setSource('non-existent', 'data:audio/mp3;...')
      }).toThrow('Audio not found')
    })
  })

  describe('delete', () => {
    it('should delete audio', () => {
      const audio = AudioService.create(projectId, 'To Delete')

      AudioService.delete(audio.id)

      expect(AudioService.getById(audio.id)).toBeNull()
    })

    it('should throw error for non-existent audio', () => {
      expect(() => {
        AudioService.delete('non-existent')
      }).toThrow('Audio not found')
    })

    it('should remove audio from groups when deleted', () => {
      const audio = AudioService.create(projectId, 'Test')
      const group = AudioService.createGroup('Test Group')
      AudioService.addToGroup(group.id, audio.id)

      AudioService.delete(audio.id)

      const updatedGroup = AudioService.getGroupById(group.id)
      expect(updatedGroup?.audioIds).not.toContain(audio.id)
    })
  })

  describe('duplicate', () => {
    it('should duplicate audio with new ID', () => {
      const original = AudioService.create(projectId, 'Original')

      const duplicated = AudioService.duplicate(original.id)

      expect(duplicated.id).not.toBe(original.id)
      expect(duplicated.name).toBe('Original Copy')
    })

    it('should duplicate config with new ID', () => {
      const original = AudioService.create(projectId, 'Test')

      const duplicated = AudioService.duplicate(original.id)

      expect(duplicated.config.id).toBe(duplicated.id)
      expect(duplicated.config.id).not.toBe(original.config.id)
    })

    it('should copy all properties', () => {
      const original = AudioService.create(projectId, 'Test', 'music', 'data:...')
      AudioService.addTag(original.id, 'tag1')

      const duplicated = AudioService.duplicate(original.id)

      expect(duplicated.category).toBe('music')
      expect(duplicated.source).toBe('data:...')
      expect(duplicated.tags).toContain('tag1')
    })

    it('should throw error for non-existent audio', () => {
      expect(() => {
        AudioService.duplicate('non-existent')
      }).toThrow('Audio not found')
    })
  })

  describe('addTag', () => {
    it('should add tag to audio', () => {
      const audio = AudioService.create(projectId, 'Test')

      const updated = AudioService.addTag(audio.id, 'explosion')

      expect(updated.tags).toContain('explosion')
    })

    it('should not add duplicate tags', () => {
      const audio = AudioService.create(projectId, 'Test')
      AudioService.addTag(audio.id, 'explosion')

      const updated = AudioService.addTag(audio.id, 'explosion')

      expect(updated.tags.filter((t) => t === 'explosion')).toHaveLength(1)
    })

    it('should throw error for non-existent audio', () => {
      expect(() => {
        AudioService.addTag('non-existent', 'tag')
      }).toThrow('Audio not found')
    })
  })

  describe('removeTag', () => {
    it('should remove tag from audio', () => {
      const audio = AudioService.create(projectId, 'Test')
      AudioService.addTag(audio.id, 'explosion')
      AudioService.addTag(audio.id, 'impact')

      const updated = AudioService.removeTag(audio.id, 'explosion')

      expect(updated.tags).not.toContain('explosion')
      expect(updated.tags).toContain('impact')
    })

    it('should throw error for non-existent audio', () => {
      expect(() => {
        AudioService.removeTag('non-existent', 'tag')
      }).toThrow('Audio not found')
    })
  })

  describe('getAllTags', () => {
    it('should return all unique tags for a project', () => {
      const audio1 = AudioService.create(projectId, 'Test 1')
      const audio2 = AudioService.create(projectId, 'Test 2')
      AudioService.addTag(audio1.id, 'explosion')
      AudioService.addTag(audio1.id, 'impact')
      AudioService.addTag(audio2.id, 'explosion')
      AudioService.addTag(audio2.id, 'ambient')

      const tags = AudioService.getAllTags(projectId)

      expect(tags).toHaveLength(3)
      expect(tags).toContain('explosion')
      expect(tags).toContain('impact')
      expect(tags).toContain('ambient')
    })

    it('should return sorted tags', () => {
      const audio = AudioService.create(projectId, 'Test')
      AudioService.addTag(audio.id, 'zap')
      AudioService.addTag(audio.id, 'boom')
      AudioService.addTag(audio.id, 'crash')

      const tags = AudioService.getAllTags(projectId)

      expect(tags).toEqual(['boom', 'crash', 'zap'])
    })

    it('should return empty array when no tags exist', () => {
      AudioService.create(projectId, 'Test')

      const tags = AudioService.getAllTags(projectId)

      expect(tags).toEqual([])
    })
  })

  describe('search', () => {
    beforeEach(() => {
      const audio1 = AudioService.create(projectId, 'Explosion Sound')
      const audio2 = AudioService.create(projectId, 'Music Track')
      const audio3 = AudioService.create(projectId, 'Laser Beam')
      AudioService.addTag(audio1.id, 'impact')
      AudioService.addTag(audio2.id, 'background')
      AudioService.addTag(audio3.id, 'laser')
      AudioService.addTag(audio3.id, 'impact')
    })

    it('should search by name', () => {
      const results = AudioService.search(projectId, 'explosion')

      expect(results).toHaveLength(1)
      expect(results[0].name).toBe('Explosion Sound')
    })

    it('should search by tag', () => {
      const results = AudioService.search(projectId, 'impact')

      expect(results).toHaveLength(2)
    })

    it('should be case-insensitive', () => {
      const results = AudioService.search(projectId, 'MUSIC')

      expect(results).toHaveLength(1)
      expect(results[0].name).toBe('Music Track')
    })

    it('should return empty array for no matches', () => {
      const results = AudioService.search(projectId, 'nonexistent')

      expect(results).toEqual([])
    })

    it('should match partial names', () => {
      const results = AudioService.search(projectId, 'sound')

      expect(results).toHaveLength(1)
    })
  })

  // Group Management Tests
  describe('createGroup', () => {
    it('should create a new audio group', () => {
      const group = AudioService.createGroup('Effects')

      expect(group.id).toBeDefined()
      expect(group.id).toMatch(/^group-\d+-[a-z0-9]+$/)
      expect(group.name).toBe('Effects')
      expect(group.volume).toBe(1)
      expect(group.muted).toBe(false)
      expect(group.audioIds).toEqual([])
    })
  })

  describe('getAllGroups', () => {
    it('should return empty array when no groups exist', () => {
      const groups = AudioService.getAllGroups(projectId)

      expect(groups).toEqual([])
    })

    it('should return groups containing project audio', () => {
      const audio = AudioService.create(projectId, 'Test')
      const group = AudioService.createGroup('Effects')
      AudioService.addToGroup(group.id, audio.id)

      const groups = AudioService.getAllGroups(projectId)

      expect(groups).toHaveLength(1)
      expect(groups[0].name).toBe('Effects')
    })
  })

  describe('getGroupById', () => {
    it('should return group by ID', () => {
      const created = AudioService.createGroup('Test Group')

      const result = AudioService.getGroupById(created.id)

      expect(result).not.toBeNull()
      expect(result?.name).toBe('Test Group')
    })

    it('should return null for non-existent group', () => {
      const result = AudioService.getGroupById('non-existent')

      expect(result).toBeNull()
    })
  })

  describe('updateGroup', () => {
    it('should update group properties', () => {
      const group = AudioService.createGroup('Original')

      const updated = AudioService.updateGroup(group.id, { name: 'Updated' })

      expect(updated.name).toBe('Updated')
    })

    it('should update volume and muted state', () => {
      const group = AudioService.createGroup('Test')

      const updated = AudioService.updateGroup(group.id, { volume: 0.5, muted: true })

      expect(updated.volume).toBe(0.5)
      expect(updated.muted).toBe(true)
    })

    it('should throw error for non-existent group', () => {
      expect(() => {
        AudioService.updateGroup('non-existent', { name: 'Test' })
      }).toThrow('Audio group not found')
    })
  })

  describe('deleteGroup', () => {
    it('should delete group', () => {
      const group = AudioService.createGroup('To Delete')

      AudioService.deleteGroup(group.id)

      expect(AudioService.getGroupById(group.id)).toBeNull()
    })

    it('should throw error for non-existent group', () => {
      expect(() => {
        AudioService.deleteGroup('non-existent')
      }).toThrow('Audio group not found')
    })
  })

  describe('addToGroup', () => {
    it('should add audio to group', () => {
      const audio = AudioService.create(projectId, 'Test')
      const group = AudioService.createGroup('Effects')

      const updated = AudioService.addToGroup(group.id, audio.id)

      expect(updated.audioIds).toContain(audio.id)
    })

    it('should not add duplicate audio to group', () => {
      const audio = AudioService.create(projectId, 'Test')
      const group = AudioService.createGroup('Effects')
      AudioService.addToGroup(group.id, audio.id)

      const updated = AudioService.addToGroup(group.id, audio.id)

      expect(updated.audioIds.filter((id) => id === audio.id)).toHaveLength(1)
    })

    it('should throw error for non-existent group', () => {
      const audio = AudioService.create(projectId, 'Test')

      expect(() => {
        AudioService.addToGroup('non-existent', audio.id)
      }).toThrow('Audio group not found')
    })
  })

  describe('removeFromGroup', () => {
    it('should remove audio from group', () => {
      const audio1 = AudioService.create(projectId, 'Test 1')
      const audio2 = AudioService.create(projectId, 'Test 2')
      const group = AudioService.createGroup('Effects')
      AudioService.addToGroup(group.id, audio1.id)
      AudioService.addToGroup(group.id, audio2.id)

      const updated = AudioService.removeFromGroup(group.id, audio1.id)

      expect(updated.audioIds).not.toContain(audio1.id)
      expect(updated.audioIds).toContain(audio2.id)
    })

    it('should throw error for non-existent group', () => {
      expect(() => {
        AudioService.removeFromGroup('non-existent', 'audio-id')
      }).toThrow('Audio group not found')
    })
  })

  describe('getGroupsForAudio', () => {
    it('should return groups containing audio', () => {
      const audio = AudioService.create(projectId, 'Test')
      const group1 = AudioService.createGroup('Effects')
      const group2 = AudioService.createGroup('Ambient')
      AudioService.addToGroup(group1.id, audio.id)
      AudioService.addToGroup(group2.id, audio.id)

      const groups = AudioService.getGroupsForAudio(audio.id)

      expect(groups).toHaveLength(2)
    })

    it('should return empty array when audio is in no groups', () => {
      const audio = AudioService.create(projectId, 'Test')

      const groups = AudioService.getGroupsForAudio(audio.id)

      expect(groups).toEqual([])
    })
  })

  describe('storage edge cases', () => {
    it('should handle corrupted storage gracefully', () => {
      localStorageMock.getItem.mockReturnValueOnce('invalid json')

      const result = AudioService.getAll(projectId)

      expect(result).toEqual([])
    })

    it('should handle empty storage', () => {
      localStorageMock.getItem.mockReturnValueOnce(null)

      const result = AudioService.getAll(projectId)

      expect(result).toEqual([])
    })
  })
})
