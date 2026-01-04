/**
 * PowerUpService unit tests.
 *
 * @module tests/unit/services/PowerUpService
 */

import { describe, it, expect, beforeEach, vi } from 'vitest'
import { PowerUpService, PowerUpServiceError } from '../../../src/renderer/src/services/PowerUpService'
import type { PowerUp } from '../../../src/renderer/src/types/powerup'

describe('PowerUpService', () => {
  let service: PowerUpService
  let mockStorage: Record<string, string>

  beforeEach(() => {
    service = new PowerUpService()
    mockStorage = {}

    // Mock localStorage
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation((key) => mockStorage[key] || null)
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation((key, value) => {
      mockStorage[key] = value
    })
  })

  describe('createPowerUp', () => {
    it('should create a power-up with default configuration', async () => {
      const powerUp = await service.createPowerUp('project-1', 'Test Power-Up')

      expect(powerUp).toBeDefined()
      expect(powerUp.id).toBeDefined()
      expect(powerUp.projectId).toBe('project-1')
      expect(powerUp.name).toBe('Test Power-Up')
      expect(powerUp.config.name).toBe('Test Power-Up')
      expect(powerUp.config.category).toBe('weapon')
      expect(powerUp.config.rarity).toBe('common')
      expect(powerUp.createdAt).toBeGreaterThan(0)
      expect(powerUp.updatedAt).toBeGreaterThan(0)
    })

    it('should throw error for empty project ID', async () => {
      await expect(service.createPowerUp('', 'Test')).rejects.toThrow(PowerUpServiceError)
      await expect(service.createPowerUp('   ', 'Test')).rejects.toThrow('Project ID cannot be empty')
    })

    it('should throw error for empty name', async () => {
      await expect(service.createPowerUp('project-1', '')).rejects.toThrow(PowerUpServiceError)
      await expect(service.createPowerUp('project-1', '   ')).rejects.toThrow('Power-up name cannot be empty')
    })

    it('should trim whitespace from name', async () => {
      const powerUp = await service.createPowerUp('project-1', '  Power-Up  ')
      expect(powerUp.name).toBe('Power-Up')
    })
  })

  describe('getPowerUps', () => {
    it('should return empty array when no power-ups exist', async () => {
      const powerUps = await service.getPowerUps('project-1')
      expect(powerUps).toEqual([])
    })

    it('should return only power-ups for the specified project', async () => {
      await service.createPowerUp('project-1', 'Power-Up 1')
      await service.createPowerUp('project-2', 'Power-Up 2')
      await service.createPowerUp('project-1', 'Power-Up 3')

      const project1PowerUps = await service.getPowerUps('project-1')
      expect(project1PowerUps).toHaveLength(2)
      expect(project1PowerUps.map((p) => p.name)).toEqual(['Power-Up 3', 'Power-Up 1'])

      const project2PowerUps = await service.getPowerUps('project-2')
      expect(project2PowerUps).toHaveLength(1)
      expect(project2PowerUps[0].name).toBe('Power-Up 2')
    })
  })

  describe('getPowerUpById', () => {
    it('should return power-up by ID', async () => {
      const created = await service.createPowerUp('project-1', 'Test')
      const found = await service.getPowerUpById(created.id)

      expect(found).toBeDefined()
      expect(found?.id).toBe(created.id)
      expect(found?.name).toBe('Test')
    })

    it('should return null for non-existent ID', async () => {
      const result = await service.getPowerUpById('non-existent')
      expect(result).toBeNull()
    })
  })

  describe('updatePowerUp', () => {
    it('should update power-up fields', async () => {
      const created = await service.createPowerUp('project-1', 'Original')
      const updated = await service.updatePowerUp(created.id, { name: 'Updated' })

      expect(updated.name).toBe('Updated')
      expect(updated.updatedAt).toBeGreaterThanOrEqual(created.updatedAt)
    })

    it('should not allow changing ID, projectId, or createdAt', async () => {
      const created = await service.createPowerUp('project-1', 'Test')
      const updated = await service.updatePowerUp(created.id, {
        id: 'new-id',
        projectId: 'new-project',
        createdAt: 0,
      } as Partial<PowerUp>)

      expect(updated.id).toBe(created.id)
      expect(updated.projectId).toBe(created.projectId)
      expect(updated.createdAt).toBe(created.createdAt)
    })

    it('should throw error for non-existent power-up', async () => {
      await expect(service.updatePowerUp('non-existent', { name: 'Test' })).rejects.toThrow(
        'Power-up with ID "non-existent" not found'
      )
    })
  })

  describe('updatePowerUpConfig', () => {
    it('should update config fields', async () => {
      const created = await service.createPowerUp('project-1', 'Test')
      const updated = await service.updatePowerUpConfig(created.id, {
        category: 'defense',
        rarity: 'rare',
        duration: 15,
      })

      expect(updated.config.category).toBe('defense')
      expect(updated.config.rarity).toBe('rare')
      expect(updated.config.duration).toBe(15)
    })

    it('should sync name with config name', async () => {
      const created = await service.createPowerUp('project-1', 'Original')
      const updated = await service.updatePowerUpConfig(created.id, { name: 'New Name' })

      expect(updated.name).toBe('New Name')
      expect(updated.config.name).toBe('New Name')
    })

    it('should not allow changing config ID', async () => {
      const created = await service.createPowerUp('project-1', 'Test')
      const updated = await service.updatePowerUpConfig(created.id, {
        id: 'new-config-id',
      })

      expect(updated.config.id).toBe(created.config.id)
    })
  })

  describe('deletePowerUp', () => {
    it('should delete power-up', async () => {
      const created = await service.createPowerUp('project-1', 'Test')
      await service.deletePowerUp(created.id)

      const found = await service.getPowerUpById(created.id)
      expect(found).toBeNull()
    })

    it('should throw error for non-existent power-up', async () => {
      await expect(service.deletePowerUp('non-existent')).rejects.toThrow(
        'Power-up with ID "non-existent" not found'
      )
    })
  })

  describe('renamePowerUp', () => {
    it('should rename power-up', async () => {
      const created = await service.createPowerUp('project-1', 'Original')
      const renamed = await service.renamePowerUp(created.id, 'New Name')

      expect(renamed.name).toBe('New Name')
    })

    it('should throw error for empty name', async () => {
      const created = await service.createPowerUp('project-1', 'Test')
      await expect(service.renamePowerUp(created.id, '')).rejects.toThrow('Power-up name cannot be empty')
    })

    it('should trim whitespace', async () => {
      const created = await service.createPowerUp('project-1', 'Original')
      const renamed = await service.renamePowerUp(created.id, '  Trimmed  ')

      expect(renamed.name).toBe('Trimmed')
    })
  })

  describe('duplicatePowerUp', () => {
    it('should duplicate power-up with new ID', async () => {
      const original = await service.createPowerUp('project-1', 'Original')
      await service.updatePowerUpConfig(original.id, {
        category: 'defense',
        rarity: 'legendary',
      })

      const duplicate = await service.duplicatePowerUp(original.id)

      expect(duplicate.id).not.toBe(original.id)
      expect(duplicate.name).toBe('Original (Copy)')
      expect(duplicate.config.category).toBe('defense')
      expect(duplicate.config.rarity).toBe('legendary')
    })

    it('should allow custom name for duplicate', async () => {
      const original = await service.createPowerUp('project-1', 'Original')
      const duplicate = await service.duplicatePowerUp(original.id, 'Custom Copy')

      expect(duplicate.name).toBe('Custom Copy')
    })

    it('should throw error for non-existent source', async () => {
      await expect(service.duplicatePowerUp('non-existent')).rejects.toThrow(
        'Power-up with ID "non-existent" not found'
      )
    })
  })

  describe('getPowerUpsByCategory', () => {
    it('should filter by category', async () => {
      const p1 = await service.createPowerUp('project-1', 'Weapon 1')
      await service.updatePowerUpConfig(p1.id, { category: 'weapon' })

      const p2 = await service.createPowerUp('project-1', 'Defense 1')
      await service.updatePowerUpConfig(p2.id, { category: 'defense' })

      const p3 = await service.createPowerUp('project-1', 'Weapon 2')
      await service.updatePowerUpConfig(p3.id, { category: 'weapon' })

      const weapons = await service.getPowerUpsByCategory('project-1', 'weapon')
      expect(weapons).toHaveLength(2)
      expect(weapons.every((p) => p.config.category === 'weapon')).toBe(true)
    })
  })

  describe('getPowerUpsByRarity', () => {
    it('should filter by rarity', async () => {
      const p1 = await service.createPowerUp('project-1', 'Common 1')
      await service.updatePowerUpConfig(p1.id, { rarity: 'common' })

      const p2 = await service.createPowerUp('project-1', 'Rare 1')
      await service.updatePowerUpConfig(p2.id, { rarity: 'rare' })

      const p3 = await service.createPowerUp('project-1', 'Rare 2')
      await service.updatePowerUpConfig(p3.id, { rarity: 'rare' })

      const rares = await service.getPowerUpsByRarity('project-1', 'rare')
      expect(rares).toHaveLength(2)
      expect(rares.every((p) => p.config.rarity === 'rare')).toBe(true)
    })
  })
})
