import { describe, it, expect, beforeEach, vi } from 'vitest'
import { EnemyService, EnemyServiceError } from '../../../src/renderer/src/services/EnemyService'
import type { Enemy } from '../../../src/renderer/src/types/enemy'

describe('EnemyService', () => {
  let service: EnemyService
  let mockStorage: Record<string, string>

  beforeEach(() => {
    mockStorage = {}
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(
      (key: string) => mockStorage[key] ?? null
    )
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(
      (key: string, value: string) => {
        mockStorage[key] = value
      }
    )
    vi.spyOn(Storage.prototype, 'removeItem').mockImplementation(
      (key: string) => {
        delete mockStorage[key]
      }
    )

    service = new EnemyService()
  })

  describe('createEnemy', () => {
    it('should create a new enemy with default config', async () => {
      const enemy = await service.createEnemy('project-1', 'Test Enemy')

      expect(enemy).toBeDefined()
      expect(enemy.id).toBeDefined()
      expect(enemy.projectId).toBe('project-1')
      expect(enemy.name).toBe('Test Enemy')
      expect(enemy.config).toBeDefined()
      expect(enemy.config.name).toBe('Test Enemy')
      expect(enemy.config.health).toBe(100)
      expect(enemy.config.visualType).toBe('basic')
      expect(enemy.createdAt).toBeDefined()
      expect(enemy.updatedAt).toBeDefined()
    })

    it('should trim enemy name', async () => {
      const enemy = await service.createEnemy('project-1', '  Trimmed Name  ')

      expect(enemy.name).toBe('Trimmed Name')
      expect(enemy.config.name).toBe('Trimmed Name')
    })

    it('should throw error for empty project ID', async () => {
      await expect(service.createEnemy('', 'Test')).rejects.toThrow(
        EnemyServiceError
      )
      await expect(service.createEnemy('   ', 'Test')).rejects.toThrow(
        'Project ID cannot be empty'
      )
    })

    it('should throw error for empty name', async () => {
      await expect(service.createEnemy('project-1', '')).rejects.toThrow(
        EnemyServiceError
      )
      await expect(service.createEnemy('project-1', '   ')).rejects.toThrow(
        'Enemy name cannot be empty'
      )
    })

    it('should add new enemy at the beginning of the list', async () => {
      await service.createEnemy('project-1', 'First')
      await service.createEnemy('project-1', 'Second')

      const enemies = await service.getEnemies('project-1')
      expect(enemies[0].name).toBe('Second')
      expect(enemies[1].name).toBe('First')
    })
  })

  describe('getEnemies', () => {
    it('should return empty array when no enemies exist', async () => {
      const enemies = await service.getEnemies('project-1')
      expect(enemies).toEqual([])
    })

    it('should return only enemies for specified project', async () => {
      await service.createEnemy('project-1', 'Enemy 1')
      await service.createEnemy('project-2', 'Enemy 2')
      await service.createEnemy('project-1', 'Enemy 3')

      const project1Enemies = await service.getEnemies('project-1')
      const project2Enemies = await service.getEnemies('project-2')

      expect(project1Enemies).toHaveLength(2)
      expect(project2Enemies).toHaveLength(1)
      expect(project1Enemies.map((e) => e.name)).toContain('Enemy 1')
      expect(project1Enemies.map((e) => e.name)).toContain('Enemy 3')
    })
  })

  describe('getEnemyById', () => {
    it('should return enemy by ID', async () => {
      const created = await service.createEnemy('project-1', 'Test')
      const found = await service.getEnemyById(created.id)

      expect(found).toBeDefined()
      expect(found?.id).toBe(created.id)
      expect(found?.name).toBe('Test')
    })

    it('should return null for non-existent ID', async () => {
      const found = await service.getEnemyById('non-existent')
      expect(found).toBeNull()
    })
  })

  describe('updateEnemy', () => {
    it('should update enemy properties', async () => {
      const created = await service.createEnemy('project-1', 'Original')
      const updated = await service.updateEnemy(created.id, { name: 'Updated' })

      expect(updated.name).toBe('Updated')
      expect(updated.updatedAt).toBeGreaterThanOrEqual(created.updatedAt)
    })

    it('should not allow changing id, projectId, or createdAt', async () => {
      const created = await service.createEnemy('project-1', 'Test')
      const updated = await service.updateEnemy(created.id, {
        id: 'new-id',
        projectId: 'new-project',
        createdAt: 0,
      } as Partial<Enemy>)

      expect(updated.id).toBe(created.id)
      expect(updated.projectId).toBe(created.projectId)
      expect(updated.createdAt).toBe(created.createdAt)
    })

    it('should throw error for non-existent enemy', async () => {
      await expect(
        service.updateEnemy('non-existent', { name: 'Test' })
      ).rejects.toThrow('Enemy with ID "non-existent" not found')
    })
  })

  describe('updateEnemyConfig', () => {
    it('should update enemy config properties', async () => {
      const created = await service.createEnemy('project-1', 'Test')
      const updated = await service.updateEnemyConfig(created.id, {
        health: 500,
        visualType: 'elite',
      })

      expect(updated.config.health).toBe(500)
      expect(updated.config.visualType).toBe('elite')
    })

    it('should update name in both enemy and config', async () => {
      const created = await service.createEnemy('project-1', 'Original')
      const updated = await service.updateEnemyConfig(created.id, {
        name: 'New Name',
      })

      expect(updated.name).toBe('New Name')
      expect(updated.config.name).toBe('New Name')
    })

    it('should not allow changing config id', async () => {
      const created = await service.createEnemy('project-1', 'Test')
      const updated = await service.updateEnemyConfig(created.id, {
        id: 'new-id',
      })

      expect(updated.config.id).toBe(created.config.id)
    })

    it('should throw error for non-existent enemy', async () => {
      await expect(
        service.updateEnemyConfig('non-existent', { health: 100 })
      ).rejects.toThrow('Enemy with ID "non-existent" not found')
    })
  })

  describe('deleteEnemy', () => {
    it('should delete an existing enemy', async () => {
      const created = await service.createEnemy('project-1', 'Test')
      await service.deleteEnemy(created.id)

      const found = await service.getEnemyById(created.id)
      expect(found).toBeNull()
    })

    it('should throw error for non-existent enemy', async () => {
      await expect(service.deleteEnemy('non-existent')).rejects.toThrow(
        'Enemy with ID "non-existent" not found'
      )
    })
  })

  describe('renameEnemy', () => {
    it('should rename an enemy', async () => {
      const created = await service.createEnemy('project-1', 'Original')
      const updated = await service.renameEnemy(created.id, 'New Name')

      expect(updated.name).toBe('New Name')
    })

    it('should trim the new name', async () => {
      const created = await service.createEnemy('project-1', 'Original')
      const updated = await service.renameEnemy(created.id, '  Trimmed  ')

      expect(updated.name).toBe('Trimmed')
    })

    it('should throw error for empty name', async () => {
      const created = await service.createEnemy('project-1', 'Test')
      await expect(service.renameEnemy(created.id, '')).rejects.toThrow(
        'Enemy name cannot be empty'
      )
      await expect(service.renameEnemy(created.id, '   ')).rejects.toThrow(
        'Enemy name cannot be empty'
      )
    })
  })

  describe('duplicateEnemy', () => {
    it('should duplicate an existing enemy', async () => {
      const original = await service.createEnemy('project-1', 'Original')
      await service.updateEnemyConfig(original.id, {
        health: 500,
        visualType: 'boss',
      })

      const duplicate = await service.duplicateEnemy(original.id)

      expect(duplicate.id).not.toBe(original.id)
      expect(duplicate.name).toBe('Original (Copy)')
      expect(duplicate.config.health).toBe(500)
      expect(duplicate.config.visualType).toBe('boss')
      expect(duplicate.projectId).toBe(original.projectId)
    })

    it('should use custom name if provided', async () => {
      const original = await service.createEnemy('project-1', 'Original')
      const duplicate = await service.duplicateEnemy(original.id, 'Custom Copy')

      expect(duplicate.name).toBe('Custom Copy')
      expect(duplicate.config.name).toBe('Custom Copy')
    })

    it('should throw error for non-existent enemy', async () => {
      await expect(service.duplicateEnemy('non-existent')).rejects.toThrow(
        'Enemy with ID "non-existent" not found'
      )
    })

    it('should add duplicate at the beginning of the list', async () => {
      await service.createEnemy('project-1', 'First')
      const second = await service.createEnemy('project-1', 'Second')
      await service.duplicateEnemy(second.id, 'Duplicate')

      const enemies = await service.getEnemies('project-1')
      expect(enemies[0].name).toBe('Duplicate')
    })
  })

  describe('error handling', () => {
    it('should handle corrupted localStorage gracefully', async () => {
      mockStorage['bullet-editor-enemies'] = 'invalid json'
      const enemies = await service.getEnemies('project-1')
      expect(enemies).toEqual([])
    })
  })
})
