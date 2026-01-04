import { describe, it, expect, beforeEach, vi } from 'vitest'
import { BossService, BossServiceError } from '../../../src/renderer/src/services/BossService'
import type { Boss } from '../../../src/renderer/src/types/boss'

describe('BossService', () => {
  let service: BossService
  const projectId = 'test-project-123'

  beforeEach(() => {
    // Clear localStorage before each test
    localStorage.clear()
    service = new BossService()
  })

  describe('createBoss', () => {
    it('should create a new boss with default configuration', async () => {
      const boss = await service.createBoss(projectId, 'Test Boss')

      expect(boss.id).toBeDefined()
      expect(boss.projectId).toBe(projectId)
      expect(boss.name).toBe('Test Boss')
      expect(boss.config.name).toBe('Test Boss')
      expect(boss.config.tier).toBe('boss')
      expect(boss.config.totalHealth).toBe(10000)
      expect(boss.config.phases).toHaveLength(1)
      expect(boss.createdAt).toBeDefined()
      expect(boss.updatedAt).toBeDefined()
    })

    it('should trim whitespace from boss name', async () => {
      const boss = await service.createBoss(projectId, '  Trimmed Boss  ')

      expect(boss.name).toBe('Trimmed Boss')
      expect(boss.config.name).toBe('Trimmed Boss')
    })

    it('should throw error for empty project ID', async () => {
      await expect(service.createBoss('', 'Test')).rejects.toThrow(BossServiceError)
      await expect(service.createBoss('  ', 'Test')).rejects.toThrow('Project ID cannot be empty')
    })

    it('should throw error for empty boss name', async () => {
      await expect(service.createBoss(projectId, '')).rejects.toThrow(BossServiceError)
      await expect(service.createBoss(projectId, '   ')).rejects.toThrow('Boss name cannot be empty')
    })

    it('should add new boss at the beginning of the list', async () => {
      await service.createBoss(projectId, 'First Boss')
      await service.createBoss(projectId, 'Second Boss')

      const bosses = await service.getBosses(projectId)
      expect(bosses[0].name).toBe('Second Boss')
      expect(bosses[1].name).toBe('First Boss')
    })
  })

  describe('getBosses', () => {
    it('should return empty array when no bosses exist', async () => {
      const bosses = await service.getBosses(projectId)
      expect(bosses).toEqual([])
    })

    it('should return only bosses for the specified project', async () => {
      await service.createBoss('project-a', 'Boss A')
      await service.createBoss('project-b', 'Boss B')
      await service.createBoss('project-a', 'Boss C')

      const bossesA = await service.getBosses('project-a')
      const bossesB = await service.getBosses('project-b')

      expect(bossesA).toHaveLength(2)
      expect(bossesB).toHaveLength(1)
      expect(bossesA.map((b) => b.name)).toContain('Boss A')
      expect(bossesA.map((b) => b.name)).toContain('Boss C')
    })
  })

  describe('getBossById', () => {
    it('should return boss when found', async () => {
      const created = await service.createBoss(projectId, 'Test Boss')
      const found = await service.getBossById(created.id)

      expect(found).not.toBeNull()
      expect(found?.id).toBe(created.id)
      expect(found?.name).toBe('Test Boss')
    })

    it('should return null when boss not found', async () => {
      const found = await service.getBossById('nonexistent-id')
      expect(found).toBeNull()
    })
  })

  describe('updateBoss', () => {
    it('should update boss fields', async () => {
      const boss = await service.createBoss(projectId, 'Original Name')
      const updated = await service.updateBoss(boss.id, { name: 'Updated Name' })

      expect(updated.name).toBe('Updated Name')
      expect(updated.updatedAt).toBeGreaterThanOrEqual(boss.updatedAt)
    })

    it('should not modify id, projectId, or createdAt', async () => {
      const boss = await service.createBoss(projectId, 'Test Boss')
      const updated = await service.updateBoss(boss.id, {
        id: 'hacked-id',
        projectId: 'hacked-project',
        createdAt: 0,
      } as Partial<Boss>)

      expect(updated.id).toBe(boss.id)
      expect(updated.projectId).toBe(boss.projectId)
      expect(updated.createdAt).toBe(boss.createdAt)
    })

    it('should throw error when boss not found', async () => {
      await expect(service.updateBoss('nonexistent', { name: 'New' })).rejects.toThrow(
        BossServiceError
      )
    })
  })

  describe('updateBossConfig', () => {
    it('should update boss config fields', async () => {
      const boss = await service.createBoss(projectId, 'Test Boss')
      const updated = await service.updateBossConfig(boss.id, {
        tier: 'superboss',
        totalHealth: 50000,
      })

      expect(updated.config.tier).toBe('superboss')
      expect(updated.config.totalHealth).toBe(50000)
    })

    it('should sync name between boss and config', async () => {
      const boss = await service.createBoss(projectId, 'Test Boss')
      const updated = await service.updateBossConfig(boss.id, { name: 'New Name' })

      expect(updated.name).toBe('New Name')
      expect(updated.config.name).toBe('New Name')
    })

    it('should not modify config id', async () => {
      const boss = await service.createBoss(projectId, 'Test Boss')
      const updated = await service.updateBossConfig(boss.id, { id: 'hacked-config-id' })

      expect(updated.config.id).toBe(boss.config.id)
    })

    it('should throw error when boss not found', async () => {
      await expect(service.updateBossConfig('nonexistent', { tier: 'miniboss' })).rejects.toThrow(
        BossServiceError
      )
    })
  })

  describe('addPhase', () => {
    it('should add a new phase to boss', async () => {
      const boss = await service.createBoss(projectId, 'Test Boss')
      expect(boss.config.phases).toHaveLength(1)

      const updated = await service.addPhase(boss.id)
      expect(updated.config.phases).toHaveLength(2)
      expect(updated.config.phases[1].name).toBe('Phase 2')
      expect(updated.config.phases[1].phaseNumber).toBe(2)
    })

    it('should throw error when boss not found', async () => {
      await expect(service.addPhase('nonexistent')).rejects.toThrow(BossServiceError)
    })
  })

  describe('updatePhase', () => {
    it('should update phase fields', async () => {
      const boss = await service.createBoss(projectId, 'Test Boss')
      const phaseId = boss.config.phases[0].id

      const updated = await service.updatePhase(boss.id, phaseId, {
        name: 'Custom Phase',
        healthThreshold: 75,
      })

      expect(updated.config.phases[0].name).toBe('Custom Phase')
      expect(updated.config.phases[0].healthThreshold).toBe(75)
    })

    it('should not modify phase id', async () => {
      const boss = await service.createBoss(projectId, 'Test Boss')
      const phaseId = boss.config.phases[0].id

      const updated = await service.updatePhase(boss.id, phaseId, { id: 'hacked-phase-id' })
      expect(updated.config.phases[0].id).toBe(phaseId)
    })

    it('should throw error when boss not found', async () => {
      await expect(service.updatePhase('nonexistent', 'phase-id', { name: 'X' })).rejects.toThrow(
        'Boss with ID'
      )
    })

    it('should throw error when phase not found', async () => {
      const boss = await service.createBoss(projectId, 'Test Boss')
      await expect(
        service.updatePhase(boss.id, 'nonexistent-phase', { name: 'X' })
      ).rejects.toThrow('Phase with ID')
    })
  })

  describe('removePhase', () => {
    it('should remove a phase from boss', async () => {
      const boss = await service.createBoss(projectId, 'Test Boss')
      await service.addPhase(boss.id)
      await service.addPhase(boss.id)

      const bossWithThreePhases = await service.getBossById(boss.id)
      expect(bossWithThreePhases?.config.phases).toHaveLength(3)

      const phaseToRemove = bossWithThreePhases!.config.phases[1].id
      const updated = await service.removePhase(boss.id, phaseToRemove)

      expect(updated.config.phases).toHaveLength(2)
    })

    it('should renumber remaining phases after removal', async () => {
      const boss = await service.createBoss(projectId, 'Test Boss')
      await service.addPhase(boss.id)
      await service.addPhase(boss.id)

      const bossWithThreePhases = await service.getBossById(boss.id)
      const firstPhaseId = bossWithThreePhases!.config.phases[0].id

      const updated = await service.removePhase(boss.id, firstPhaseId)

      expect(updated.config.phases[0].phaseNumber).toBe(1)
      expect(updated.config.phases[1].phaseNumber).toBe(2)
    })

    it('should throw error when trying to remove last phase', async () => {
      const boss = await service.createBoss(projectId, 'Test Boss')
      const phaseId = boss.config.phases[0].id

      await expect(service.removePhase(boss.id, phaseId)).rejects.toThrow(
        'Cannot remove the last phase'
      )
    })

    it('should throw error when boss not found', async () => {
      await expect(service.removePhase('nonexistent', 'phase-id')).rejects.toThrow(BossServiceError)
    })

    it('should throw error when phase not found', async () => {
      const boss = await service.createBoss(projectId, 'Test Boss')
      await service.addPhase(boss.id)

      await expect(service.removePhase(boss.id, 'nonexistent-phase')).rejects.toThrow(
        'Phase with ID'
      )
    })
  })

  describe('deleteBoss', () => {
    it('should delete a boss', async () => {
      const boss = await service.createBoss(projectId, 'Test Boss')
      await service.deleteBoss(boss.id)

      const found = await service.getBossById(boss.id)
      expect(found).toBeNull()
    })

    it('should throw error when boss not found', async () => {
      await expect(service.deleteBoss('nonexistent')).rejects.toThrow(BossServiceError)
    })
  })

  describe('renameBoss', () => {
    it('should rename a boss', async () => {
      const boss = await service.createBoss(projectId, 'Original Name')
      const updated = await service.renameBoss(boss.id, 'New Name')

      expect(updated.name).toBe('New Name')
    })

    it('should trim whitespace from new name', async () => {
      const boss = await service.createBoss(projectId, 'Original')
      const updated = await service.renameBoss(boss.id, '  Trimmed  ')

      expect(updated.name).toBe('Trimmed')
    })

    it('should throw error for empty name', async () => {
      const boss = await service.createBoss(projectId, 'Original')
      await expect(service.renameBoss(boss.id, '')).rejects.toThrow('Boss name cannot be empty')
      await expect(service.renameBoss(boss.id, '   ')).rejects.toThrow('Boss name cannot be empty')
    })
  })

  describe('duplicateBoss', () => {
    it('should duplicate a boss with new id', async () => {
      const original = await service.createBoss(projectId, 'Original Boss')
      await service.updateBossConfig(original.id, { tier: 'superboss', totalHealth: 50000 })
      await service.addPhase(original.id)

      const originalUpdated = await service.getBossById(original.id)
      const duplicate = await service.duplicateBoss(originalUpdated!.id)

      expect(duplicate.id).not.toBe(originalUpdated!.id)
      expect(duplicate.name).toBe('Original Boss (Copy)')
      expect(duplicate.config.tier).toBe('superboss')
      expect(duplicate.config.totalHealth).toBe(50000)
      expect(duplicate.config.phases).toHaveLength(2)
    })

    it('should use custom name if provided', async () => {
      const original = await service.createBoss(projectId, 'Original')
      const duplicate = await service.duplicateBoss(original.id, 'Custom Copy Name')

      expect(duplicate.name).toBe('Custom Copy Name')
    })

    it('should generate new phase IDs', async () => {
      const original = await service.createBoss(projectId, 'Original')
      const duplicate = await service.duplicateBoss(original.id)

      expect(duplicate.config.phases[0].id).not.toBe(original.config.phases[0].id)
    })

    it('should throw error when source boss not found', async () => {
      await expect(service.duplicateBoss('nonexistent')).rejects.toThrow(BossServiceError)
    })
  })

  describe('localStorage persistence', () => {
    it('should persist bosses across service instances', async () => {
      await service.createBoss(projectId, 'Persistent Boss')

      const newService = new BossService()
      const bosses = await newService.getBosses(projectId)

      expect(bosses).toHaveLength(1)
      expect(bosses[0].name).toBe('Persistent Boss')
    })

    it('should handle corrupted localStorage gracefully', async () => {
      localStorage.setItem('bullet-editor-bosses', 'not valid json')

      const bosses = await service.getBosses(projectId)
      expect(bosses).toEqual([])
    })
  })
})
