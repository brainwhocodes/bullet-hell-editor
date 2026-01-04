/**
 * Unit tests for PlayerService.
 */

import { describe, it, expect, beforeEach, vi } from 'vitest'
import { PlayerService } from '../../../src/renderer/src/services/PlayerService'
import type { Player, PlayerConfig } from '../../../src/renderer/src/types/player'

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

Object.defineProperty(global, 'localStorage', { value: localStorageMock })

describe('PlayerService', () => {
  beforeEach(() => {
    localStorageMock.clear()
    vi.clearAllMocks()
  })

  describe('getAll', () => {
    it('should return empty array when no players exist', () => {
      const players = PlayerService.getAll('project-1')
      expect(players).toEqual([])
    })

    it('should return only players for the specified project', () => {
      // Create players in different projects
      PlayerService.create('project-1', 'Player 1')
      PlayerService.create('project-1', 'Player 2')
      PlayerService.create('project-2', 'Player 3')

      const project1Players = PlayerService.getAll('project-1')
      const project2Players = PlayerService.getAll('project-2')

      expect(project1Players).toHaveLength(2)
      expect(project2Players).toHaveLength(1)
      expect(project1Players[0].name).toBe('Player 1')
      expect(project1Players[1].name).toBe('Player 2')
      expect(project2Players[0].name).toBe('Player 3')
    })
  })

  describe('getById', () => {
    it('should return null for non-existent player', () => {
      const player = PlayerService.getById('non-existent')
      expect(player).toBeNull()
    })

    it('should return player by id', () => {
      const created = PlayerService.create('project-1', 'Test Player')
      const found = PlayerService.getById(created.id)

      expect(found).not.toBeNull()
      expect(found?.id).toBe(created.id)
      expect(found?.name).toBe('Test Player')
    })
  })

  describe('create', () => {
    it('should create a player with default config', () => {
      const player = PlayerService.create('project-1', 'New Player')

      expect(player.id).toBeDefined()
      expect(player.projectId).toBe('project-1')
      expect(player.name).toBe('New Player')
      expect(player.config.name).toBe('New Player')
      expect(player.createdAt).toBeDefined()
      expect(player.updatedAt).toBeDefined()
    })

    it('should create player with default weapons and abilities', () => {
      const player = PlayerService.create('project-1', 'Hero')

      expect(player.config.weapons).toHaveLength(1)
      expect(player.config.abilities).toHaveLength(1)
      expect(player.config.weapons[0].name).toBe('Primary Shot')
      expect(player.config.abilities[0].type).toBe('bomb')
    })

    it('should persist player to storage', () => {
      const player = PlayerService.create('project-1', 'Persistent')

      const retrieved = PlayerService.getById(player.id)
      expect(retrieved).not.toBeNull()
      expect(retrieved?.name).toBe('Persistent')
    })
  })

  describe('update', () => {
    it('should throw error for non-existent player', () => {
      expect(() => PlayerService.update('non-existent', { name: 'Test' })).toThrow(
        'Player not found: non-existent'
      )
    })

    it('should update player properties', () => {
      const player = PlayerService.create('project-1', 'Original')
      const updated = PlayerService.update(player.id, { name: 'Updated' })

      expect(updated.name).toBe('Updated')
      expect(updated.updatedAt).toBeGreaterThanOrEqual(player.updatedAt)
    })

    it('should sync name when config name changes', () => {
      const player = PlayerService.create('project-1', 'Original')
      const updated = PlayerService.update(player.id, {
        config: { ...player.config, name: 'New Name' },
      })

      expect(updated.name).toBe('New Name')
      expect(updated.config.name).toBe('New Name')
    })
  })

  describe('updateConfig', () => {
    it('should throw error for non-existent player', () => {
      expect(() => PlayerService.updateConfig('non-existent', { name: 'Test' })).toThrow(
        'Player not found: non-existent'
      )
    })

    it('should update player config', () => {
      const player = PlayerService.create('project-1', 'Test')
      const updated = PlayerService.updateConfig(player.id, {
        startingLives: 5,
        maxPower: 10,
      })

      expect(updated.config.startingLives).toBe(5)
      expect(updated.config.maxPower).toBe(10)
    })

    it('should preserve unchanged config values', () => {
      const player = PlayerService.create('project-1', 'Test')
      const originalGrazeBonus = player.config.grazeBonus

      const updated = PlayerService.updateConfig(player.id, { startingLives: 5 })

      expect(updated.config.grazeBonus).toBe(originalGrazeBonus)
    })
  })

  describe('delete', () => {
    it('should throw error for non-existent player', () => {
      expect(() => PlayerService.delete('non-existent')).toThrow('Player not found: non-existent')
    })

    it('should delete player', () => {
      const player = PlayerService.create('project-1', 'To Delete')
      PlayerService.delete(player.id)

      const found = PlayerService.getById(player.id)
      expect(found).toBeNull()
    })

    it('should not affect other players', () => {
      const player1 = PlayerService.create('project-1', 'Player 1')
      const player2 = PlayerService.create('project-1', 'Player 2')

      PlayerService.delete(player1.id)

      expect(PlayerService.getById(player1.id)).toBeNull()
      expect(PlayerService.getById(player2.id)).not.toBeNull()
    })
  })

  describe('duplicate', () => {
    it('should throw error for non-existent player', () => {
      expect(() => PlayerService.duplicate('non-existent')).toThrow(
        'Player not found: non-existent'
      )
    })

    it('should create a copy with new id', () => {
      const original = PlayerService.create('project-1', 'Original')
      const copy = PlayerService.duplicate(original.id)

      expect(copy.id).not.toBe(original.id)
      expect(copy.name).toBe('Original Copy')
      expect(copy.projectId).toBe(original.projectId)
    })

    it('should copy all config values', () => {
      const original = PlayerService.create('project-1', 'Original')
      PlayerService.updateConfig(original.id, {
        startingLives: 5,
        maxPower: 12,
        grazeBonus: 50,
      })

      const copy = PlayerService.duplicate(original.id)

      expect(copy.config.startingLives).toBe(5)
      expect(copy.config.maxPower).toBe(12)
      expect(copy.config.grazeBonus).toBe(50)
    })

    it('should generate new IDs for weapons and abilities', () => {
      const original = PlayerService.create('project-1', 'Original')
      const copy = PlayerService.duplicate(original.id)

      expect(copy.config.weapons[0].id).not.toBe(original.config.weapons[0].id)
      expect(copy.config.abilities[0].id).not.toBe(original.config.abilities[0].id)
    })
  })

  describe('addWeapon', () => {
    it('should throw error for non-existent player', () => {
      expect(() => PlayerService.addWeapon('non-existent', 'Weapon')).toThrow(
        'Player not found: non-existent'
      )
    })

    it('should add weapon to player', () => {
      const player = PlayerService.create('project-1', 'Test')
      const updated = PlayerService.addWeapon(player.id, 'Secondary')

      expect(updated.config.weapons).toHaveLength(2)
      expect(updated.config.weapons[1].name).toBe('Secondary')
    })

    it('should set first weapon as primary', () => {
      const player = PlayerService.create('project-1', 'Test')

      expect(player.config.weapons[0].isPrimary).toBe(true)
    })

    it('should not set subsequent weapons as primary', () => {
      const player = PlayerService.create('project-1', 'Test')
      const updated = PlayerService.addWeapon(player.id, 'Secondary')

      expect(updated.config.weapons[1].isPrimary).toBe(false)
    })
  })

  describe('updateWeapon', () => {
    it('should throw error for non-existent player', () => {
      expect(() => PlayerService.updateWeapon('non-existent', 'weapon-1', {})).toThrow(
        'Player not found: non-existent'
      )
    })

    it('should throw error for non-existent weapon', () => {
      const player = PlayerService.create('project-1', 'Test')
      expect(() => PlayerService.updateWeapon(player.id, 'non-existent', {})).toThrow(
        'Weapon not found: non-existent'
      )
    })

    it('should update weapon properties', () => {
      const player = PlayerService.create('project-1', 'Test')
      const weaponId = player.config.weapons[0].id

      const updated = PlayerService.updateWeapon(player.id, weaponId, {
        name: 'Super Laser',
        cooldown: 0.5,
      })

      expect(updated.config.weapons[0].name).toBe('Super Laser')
      expect(updated.config.weapons[0].cooldown).toBe(0.5)
    })
  })

  describe('removeWeapon', () => {
    it('should throw error for non-existent player', () => {
      expect(() => PlayerService.removeWeapon('non-existent', 'weapon-1')).toThrow(
        'Player not found: non-existent'
      )
    })

    it('should throw error for non-existent weapon', () => {
      const player = PlayerService.create('project-1', 'Test')
      expect(() => PlayerService.removeWeapon(player.id, 'non-existent')).toThrow(
        'Weapon not found: non-existent'
      )
    })

    it('should remove weapon from player', () => {
      const player = PlayerService.create('project-1', 'Test')
      PlayerService.addWeapon(player.id, 'Secondary')
      const afterAdd = PlayerService.getById(player.id)!
      const weaponId = afterAdd.config.weapons[1].id

      const updated = PlayerService.removeWeapon(player.id, weaponId)

      expect(updated.config.weapons).toHaveLength(1)
    })
  })

  describe('addShotStream', () => {
    it('should throw error for non-existent player', () => {
      expect(() => PlayerService.addShotStream('non-existent', 'weapon-1')).toThrow(
        'Player not found: non-existent'
      )
    })

    it('should throw error for non-existent weapon', () => {
      const player = PlayerService.create('project-1', 'Test')
      expect(() => PlayerService.addShotStream(player.id, 'non-existent')).toThrow(
        'Weapon not found: non-existent'
      )
    })

    it('should add stream to weapon', () => {
      const player = PlayerService.create('project-1', 'Test')
      const weaponId = player.config.weapons[0].id

      const updated = PlayerService.addShotStream(player.id, weaponId)

      expect(updated.config.weapons[0].streams).toHaveLength(2)
    })
  })

  describe('updateShotStream', () => {
    it('should throw error for non-existent player', () => {
      expect(() => PlayerService.updateShotStream('non-existent', 'w', 's', {})).toThrow(
        'Player not found: non-existent'
      )
    })

    it('should throw error for non-existent weapon', () => {
      const player = PlayerService.create('project-1', 'Test')
      expect(() => PlayerService.updateShotStream(player.id, 'non-existent', 's', {})).toThrow(
        'Weapon not found: non-existent'
      )
    })

    it('should throw error for non-existent stream', () => {
      const player = PlayerService.create('project-1', 'Test')
      const weaponId = player.config.weapons[0].id
      expect(() =>
        PlayerService.updateShotStream(player.id, weaponId, 'non-existent', {})
      ).toThrow('Stream not found: non-existent')
    })

    it('should update stream properties', () => {
      const player = PlayerService.create('project-1', 'Test')
      const weaponId = player.config.weapons[0].id
      const streamId = player.config.weapons[0].streams[0].id

      const updated = PlayerService.updateShotStream(player.id, weaponId, streamId, {
        type: 'spread',
        spreadCount: 5,
        damage: 25,
      })

      expect(updated.config.weapons[0].streams[0].type).toBe('spread')
      expect(updated.config.weapons[0].streams[0].spreadCount).toBe(5)
      expect(updated.config.weapons[0].streams[0].damage).toBe(25)
    })
  })

  describe('removeShotStream', () => {
    it('should throw error for non-existent player', () => {
      expect(() => PlayerService.removeShotStream('non-existent', 'w', 's')).toThrow(
        'Player not found: non-existent'
      )
    })

    it('should throw error for non-existent weapon', () => {
      const player = PlayerService.create('project-1', 'Test')
      expect(() => PlayerService.removeShotStream(player.id, 'non-existent', 's')).toThrow(
        'Weapon not found: non-existent'
      )
    })

    it('should throw error for non-existent stream', () => {
      const player = PlayerService.create('project-1', 'Test')
      const weaponId = player.config.weapons[0].id
      expect(() => PlayerService.removeShotStream(player.id, weaponId, 'non-existent')).toThrow(
        'Stream not found: non-existent'
      )
    })

    it('should remove stream from weapon', () => {
      const player = PlayerService.create('project-1', 'Test')
      const weaponId = player.config.weapons[0].id
      PlayerService.addShotStream(player.id, weaponId)
      const afterAdd = PlayerService.getById(player.id)!
      const streamId = afterAdd.config.weapons[0].streams[1].id

      const updated = PlayerService.removeShotStream(player.id, weaponId, streamId)

      expect(updated.config.weapons[0].streams).toHaveLength(1)
    })
  })

  describe('addAbility', () => {
    it('should throw error for non-existent player', () => {
      expect(() => PlayerService.addAbility('non-existent')).toThrow(
        'Player not found: non-existent'
      )
    })

    it('should add ability to player', () => {
      const player = PlayerService.create('project-1', 'Test')
      const updated = PlayerService.addAbility(player.id)

      expect(updated.config.abilities).toHaveLength(2)
    })

    it('should add default bomb ability', () => {
      const player = PlayerService.create('project-1', 'Test')
      const updated = PlayerService.addAbility(player.id)

      expect(updated.config.abilities[1].type).toBe('bomb')
    })
  })

  describe('updateAbility', () => {
    it('should throw error for non-existent player', () => {
      expect(() => PlayerService.updateAbility('non-existent', 'ability-1', {})).toThrow(
        'Player not found: non-existent'
      )
    })

    it('should throw error for non-existent ability', () => {
      const player = PlayerService.create('project-1', 'Test')
      expect(() => PlayerService.updateAbility(player.id, 'non-existent', {})).toThrow(
        'Ability not found: non-existent'
      )
    })

    it('should update ability properties', () => {
      const player = PlayerService.create('project-1', 'Test')
      const abilityId = player.config.abilities[0].id

      const updated = PlayerService.updateAbility(player.id, abilityId, {
        type: 'shield',
        duration: 5,
        clearsBullets: false,
      })

      expect(updated.config.abilities[0].type).toBe('shield')
      expect(updated.config.abilities[0].duration).toBe(5)
      expect(updated.config.abilities[0].clearsBullets).toBe(false)
    })
  })

  describe('removeAbility', () => {
    it('should throw error for non-existent player', () => {
      expect(() => PlayerService.removeAbility('non-existent', 'ability-1')).toThrow(
        'Player not found: non-existent'
      )
    })

    it('should throw error for non-existent ability', () => {
      const player = PlayerService.create('project-1', 'Test')
      expect(() => PlayerService.removeAbility(player.id, 'non-existent')).toThrow(
        'Ability not found: non-existent'
      )
    })

    it('should remove ability from player', () => {
      const player = PlayerService.create('project-1', 'Test')
      PlayerService.addAbility(player.id)
      const afterAdd = PlayerService.getById(player.id)!
      const abilityId = afterAdd.config.abilities[1].id

      const updated = PlayerService.removeAbility(player.id, abilityId)

      expect(updated.config.abilities).toHaveLength(1)
    })
  })
})
