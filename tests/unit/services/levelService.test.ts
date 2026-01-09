/**
 * Unit tests for LevelService.
 */

import { describe, it, expect, beforeEach } from 'vitest'
import levelService from '../../../src/renderer/src/services/LevelService'

describe('LevelService', () => {
  beforeEach(() => {
    levelService.reset()
  })

  describe('createLevel', () => {
    it('should create a level with default config', async () => {
      const level = await levelService.createLevel('project-1', 'Test Level')

      expect(level.id).toBeDefined()
      expect(level.projectId).toBe('project-1')
      expect(level.name).toBe('Test Level')
      expect(level.config.name).toBe('Test Level')
      expect(level.config.waves).toHaveLength(1)
      expect(level.config.spawnPoints).toHaveLength(5)
      expect(level.sortOrder).toBe(0)
    })

    it('should assign incrementing sort order', async () => {
      const level1 = await levelService.createLevel('project-1', 'Level 1')
      const level2 = await levelService.createLevel('project-1', 'Level 2')
      const level3 = await levelService.createLevel('project-1', 'Level 3')

      expect(level1.sortOrder).toBe(0)
      expect(level2.sortOrder).toBe(1)
      expect(level3.sortOrder).toBe(2)
    })

    it('should track separate sort orders per project', async () => {
      const level1 = await levelService.createLevel('project-1', 'Level 1')
      const level2 = await levelService.createLevel('project-2', 'Level 1')

      expect(level1.sortOrder).toBe(0)
      expect(level2.sortOrder).toBe(0)
    })
  })

  describe('getLevels', () => {
    it('should return empty array when no levels exist', async () => {
      const levels = await levelService.getLevels('project-1')
      expect(levels).toEqual([])
    })

    it('should return levels for a project sorted by sortOrder', async () => {
      await levelService.createLevel('project-1', 'Level 1')
      await levelService.createLevel('project-1', 'Level 2')
      await levelService.createLevel('project-1', 'Level 3')

      const levels = await levelService.getLevels('project-1')

      expect(levels).toHaveLength(3)
      expect(levels[0].name).toBe('Level 1')
      expect(levels[1].name).toBe('Level 2')
      expect(levels[2].name).toBe('Level 3')
    })

    it('should only return levels for the specified project', async () => {
      await levelService.createLevel('project-1', 'Level 1')
      await levelService.createLevel('project-2', 'Level 2')

      const levels = await levelService.getLevels('project-1')

      expect(levels).toHaveLength(1)
      expect(levels[0].name).toBe('Level 1')
    })
  })

  describe('getLevel', () => {
    it('should return level by id', async () => {
      const created = await levelService.createLevel('project-1', 'Test Level')

      const level = await levelService.getLevel(created.id)

      expect(level).not.toBeNull()
      expect(level?.id).toBe(created.id)
    })

    it('should return null for non-existent id', async () => {
      const level = await levelService.getLevel('non-existent')
      expect(level).toBeNull()
    })
  })

  describe('updateLevelConfig', () => {
    it('should update level config', async () => {
      const created = await levelService.createLevel('project-1', 'Test Level')

      const updated = await levelService.updateLevelConfig(created.id, {
        name: 'Updated Name',
        difficulty: 8,
      })

      expect(updated.config.name).toBe('Updated Name')
      expect(updated.config.difficulty).toBe(8)
      expect(updated.name).toBe('Updated Name')
    })

    it('should update updatedAt timestamp', async () => {
      const created = await levelService.createLevel('project-1', 'Test Level')
      const originalUpdatedAt = created.updatedAt

      // Wait a bit to ensure different timestamp
      await new Promise((resolve) => setTimeout(resolve, 10))

      const updated = await levelService.updateLevelConfig(created.id, { difficulty: 9 })

      expect(updated.updatedAt).toBeGreaterThanOrEqual(originalUpdatedAt)
    })

    it('should throw error for non-existent level', async () => {
      await expect(
        levelService.updateLevelConfig('non-existent', { name: 'New Name' })
      ).rejects.toThrow('Level not found')
    })
  })

  describe('renameLevel', () => {
    it('should rename a level', async () => {
      const created = await levelService.createLevel('project-1', 'Original Name')

      const renamed = await levelService.renameLevel(created.id, 'New Name')

      expect(renamed.name).toBe('New Name')
      expect(renamed.config.name).toBe('New Name')
    })
  })

  describe('deleteLevel', () => {
    it('should delete a level', async () => {
      const level = await levelService.createLevel('project-1', 'Test Level')

      await levelService.deleteLevel(level.id)

      const levels = await levelService.getLevels('project-1')
      expect(levels).toHaveLength(0)
    })

    it('should reorder remaining levels after deletion', async () => {
      const level1 = await levelService.createLevel('project-1', 'Level 1')
      const level2 = await levelService.createLevel('project-1', 'Level 2')
      const level3 = await levelService.createLevel('project-1', 'Level 3')

      await levelService.deleteLevel(level2.id)

      const levels = await levelService.getLevels('project-1')
      expect(levels).toHaveLength(2)
      expect(levels[0].sortOrder).toBe(0)
      expect(levels[1].sortOrder).toBe(1)
    })

    it('should throw error for non-existent level', async () => {
      await expect(levelService.deleteLevel('non-existent')).rejects.toThrow('Level not found')
    })
  })

  describe('duplicateLevel', () => {
    it('should duplicate a level', async () => {
      const original = await levelService.createLevel('project-1', 'Original Level')

      const duplicate = await levelService.duplicateLevel(original.id)

      expect(duplicate.id).not.toBe(original.id)
      expect(duplicate.name).toBe('Original Level (Copy)')
      expect(duplicate.projectId).toBe(original.projectId)
    })

    it('should generate new IDs for waves and spawns', async () => {
      const original = await levelService.createLevel('project-1', 'Original Level')

      const duplicate = await levelService.duplicateLevel(original.id)

      expect(duplicate.config.waves[0].id).not.toBe(original.config.waves[0].id)
    })

    it('should throw error for non-existent level', async () => {
      await expect(levelService.duplicateLevel('non-existent')).rejects.toThrow('Level not found')
    })
  })

  describe('reorderLevels', () => {
    it('should reorder levels within a project', async () => {
      const level1 = await levelService.createLevel('project-1', 'Level 1')
      const level2 = await levelService.createLevel('project-1', 'Level 2')
      const level3 = await levelService.createLevel('project-1', 'Level 3')

      const reordered = await levelService.reorderLevels('project-1', [
        level3.id,
        level1.id,
        level2.id,
      ])

      expect(reordered[0].name).toBe('Level 3')
      expect(reordered[1].name).toBe('Level 1')
      expect(reordered[2].name).toBe('Level 2')
    })
  })

  describe('Wave management', () => {
    describe('addWave', () => {
      it('should add a wave to a level', async () => {
        const level = await levelService.createLevel('project-1', 'Test Level')

        const updated = await levelService.addWave(level.id)

        expect(updated.config.waves).toHaveLength(2)
        expect(updated.config.waves[1].waveNumber).toBe(2)
      })

      it('should throw error for non-existent level', async () => {
        await expect(levelService.addWave('non-existent')).rejects.toThrow('Level not found')
      })
    })

    describe('updateWave', () => {
      it('should update a wave', async () => {
        const level = await levelService.createLevel('project-1', 'Test Level')
        const waveId = level.config.waves[0].id

        const updated = await levelService.updateWave(level.id, waveId, {
          name: 'Updated Wave',
          startDelay: 5,
        })

        expect(updated.config.waves[0].name).toBe('Updated Wave')
        expect(updated.config.waves[0].startDelay).toBe(5)
      })

      it('should throw error for non-existent wave', async () => {
        const level = await levelService.createLevel('project-1', 'Test Level')

        await expect(
          levelService.updateWave(level.id, 'non-existent', { name: 'New' })
        ).rejects.toThrow('Wave not found')
      })
    })

    describe('removeWave', () => {
      it('should remove a wave and renumber remaining waves', async () => {
        const level = await levelService.createLevel('project-1', 'Test Level')
        await levelService.addWave(level.id)
        await levelService.addWave(level.id)
        const updatedLevel = await levelService.getLevel(level.id)
        const wave2Id = updatedLevel!.config.waves[1].id

        const result = await levelService.removeWave(level.id, wave2Id)

        expect(result.config.waves).toHaveLength(2)
        expect(result.config.waves[0].waveNumber).toBe(1)
        expect(result.config.waves[1].waveNumber).toBe(2)
      })
    })

    describe('reorderWaves', () => {
      it('should reorder waves within a level', async () => {
        const level = await levelService.createLevel('project-1', 'Test Level')
        await levelService.addWave(level.id)
        await levelService.addWave(level.id)
        const updatedLevel = await levelService.getLevel(level.id)
        const waveIds = updatedLevel!.config.waves.map((w) => w.id)

        const result = await levelService.reorderWaves(level.id, [waveIds[2], waveIds[0], waveIds[1]])

        expect(result.config.waves[0].id).toBe(waveIds[2])
        expect(result.config.waves[0].waveNumber).toBe(1)
      })
    })
  })

  describe('Spawn management', () => {
    describe('addSpawn', () => {
      it('should add a spawn to a wave', async () => {
        const level = await levelService.createLevel('project-1', 'Test Level')
        const waveId = level.config.waves[0].id

        const updated = await levelService.addSpawn(level.id, waveId)

        expect(updated.config.waves[0].spawns).toHaveLength(1)
      })

      it('should add a spawn with specified enemy ID', async () => {
        const level = await levelService.createLevel('project-1', 'Test Level')
        const waveId = level.config.waves[0].id

        const updated = await levelService.addSpawn(level.id, waveId, 'enemy-123')

        expect(updated.config.waves[0].spawns[0].enemyId).toBe('enemy-123')
      })
    })

    describe('updateSpawn', () => {
      it('should update a spawn', async () => {
        const level = await levelService.createLevel('project-1', 'Test Level')
        const waveId = level.config.waves[0].id
        await levelService.addSpawn(level.id, waveId)
        const updatedLevel = await levelService.getLevel(level.id)
        const spawnId = updatedLevel!.config.waves[0].spawns[0].id

        const result = await levelService.updateSpawn(level.id, waveId, spawnId, {
          delay: 3,
          formation: 'v-shape',
          count: 5,
        })

        expect(result.config.waves[0].spawns[0].delay).toBe(3)
        expect(result.config.waves[0].spawns[0].formation).toBe('v-shape')
        expect(result.config.waves[0].spawns[0].count).toBe(5)
      })
    })

    describe('removeSpawn', () => {
      it('should remove a spawn from a wave', async () => {
        const level = await levelService.createLevel('project-1', 'Test Level')
        const waveId = level.config.waves[0].id
        await levelService.addSpawn(level.id, waveId)
        await levelService.addSpawn(level.id, waveId)
        const updatedLevel = await levelService.getLevel(level.id)
        const spawnId = updatedLevel!.config.waves[0].spawns[0].id

        const result = await levelService.removeSpawn(level.id, waveId, spawnId)

        expect(result.config.waves[0].spawns).toHaveLength(1)
      })
    })
  })

  describe('Spawn point management', () => {
    describe('addSpawnPoint', () => {
      it('should add a spawn point to a level', async () => {
        const level = await levelService.createLevel('project-1', 'Test Level')
        const initialCount = level.config.spawnPoints.length

        const updated = await levelService.addSpawnPoint(level.id, 30, 15)

        expect(updated.config.spawnPoints).toHaveLength(initialCount + 1)
        expect(updated.config.spawnPoints[initialCount].x).toBe(30)
        expect(updated.config.spawnPoints[initialCount].y).toBe(15)
      })
    })

    describe('updateSpawnPoint', () => {
      it('should update a spawn point', async () => {
        const level = await levelService.createLevel('project-1', 'Test Level')
        const spawnPointId = level.config.spawnPoints[0].id

        const updated = await levelService.updateSpawnPoint(level.id, spawnPointId, {
          name: 'Updated Spawn Point',
          x: 75,
        })

        expect(updated.config.spawnPoints[0].name).toBe('Updated Spawn Point')
        expect(updated.config.spawnPoints[0].x).toBe(75)
      })
    })

    describe('removeSpawnPoint', () => {
      it('should remove a spawn point from a level', async () => {
        const level = await levelService.createLevel('project-1', 'Test Level')
        const initialCount = level.config.spawnPoints.length
        const spawnPointId = level.config.spawnPoints[0].id

        const updated = await levelService.removeSpawnPoint(level.id, spawnPointId)

        expect(updated.config.spawnPoints).toHaveLength(initialCount - 1)
      })

      it('should clear references to removed spawn point in waves', async () => {
        const level = await levelService.createLevel('project-1', 'Test Level')
        const spawnPointId = level.config.spawnPoints[0].id
        const waveId = level.config.waves[0].id

        // Add spawn that references the spawn point
        await levelService.addSpawn(level.id, waveId)
        let updatedLevel = await levelService.getLevel(level.id)
        const spawnId = updatedLevel!.config.waves[0].spawns[0].id
        await levelService.updateSpawn(level.id, waveId, spawnId, {
          spawnPointId: spawnPointId,
        })

        // Remove spawn point
        const result = await levelService.removeSpawnPoint(level.id, spawnPointId)

        // Spawn should now use 'custom' instead
        expect(result.config.waves[0].spawns[0].spawnPointId).toBe('custom')
      })
    })
  })

  describe('Timeline Binding', () => {
    it('should assign a timeline to a level', async () => {
      const level = await levelService.createLevel('project-1', 'Test Level')

      const updated = await levelService.updateLevelConfig(level.id, {
        timelineId: 'timeline-123',
      })

      expect(updated.config.timelineId).toBe('timeline-123')
    })

    it('should start with no timeline assigned', async () => {
      const level = await levelService.createLevel('project-1', 'Test Level')

      expect(level.config.timelineId).toBeNull()
    })

    it('should allow clearing timeline assignment', async () => {
      const level = await levelService.createLevel('project-1', 'Test Level')
      await levelService.updateLevelConfig(level.id, { timelineId: 'timeline-123' })

      const updated = await levelService.updateLevelConfig(level.id, {
        timelineId: null,
      })

      expect(updated.config.timelineId).toBeNull()
    })

    it('should preserve timeline assignment when updating other config', async () => {
      const level = await levelService.createLevel('project-1', 'Test Level')
      await levelService.updateLevelConfig(level.id, { timelineId: 'timeline-123' })

      const updated = await levelService.updateLevelConfig(level.id, {
        name: 'Updated Name',
        difficulty: 8,
      })

      expect(updated.config.timelineId).toBe('timeline-123')
      expect(updated.config.name).toBe('Updated Name')
      expect(updated.config.difficulty).toBe(8)
    })

    it('should not share timeline assignments between levels', async () => {
      const level1 = await levelService.createLevel('project-1', 'Level 1')
      const level2 = await levelService.createLevel('project-1', 'Level 2')

      await levelService.updateLevelConfig(level1.id, { timelineId: 'timeline-1' })
      await levelService.updateLevelConfig(level2.id, { timelineId: 'timeline-2' })

      const retrieved1 = await levelService.getLevel(level1.id)
      const retrieved2 = await levelService.getLevel(level2.id)

      expect(retrieved1?.config.timelineId).toBe('timeline-1')
      expect(retrieved2?.config.timelineId).toBe('timeline-2')
    })

    it('should allow multiple levels to reference the same timeline', async () => {
      const level1 = await levelService.createLevel('project-1', 'Level 1')
      const level2 = await levelService.createLevel('project-1', 'Level 2')

      await levelService.updateLevelConfig(level1.id, { timelineId: 'shared-timeline' })
      await levelService.updateLevelConfig(level2.id, { timelineId: 'shared-timeline' })

      const retrieved1 = await levelService.getLevel(level1.id)
      const retrieved2 = await levelService.getLevel(level2.id)

      expect(retrieved1?.config.timelineId).toBe('shared-timeline')
      expect(retrieved2?.config.timelineId).toBe('shared-timeline')
    })

    it('should preserve timeline assignment when duplicating level', async () => {
      const original = await levelService.createLevel('project-1', 'Original')
      await levelService.updateLevelConfig(original.id, { timelineId: 'timeline-123' })

      const duplicate = await levelService.duplicateLevel(original.id)

      expect(duplicate.config.timelineId).toBe('timeline-123')
    })
  })

  describe('getLevelStats', () => {
    it('should calculate level statistics', async () => {
      const level = await levelService.createLevel('project-1', 'Test Level')

      // Add some spawns
      const waveId = level.config.waves[0].id
      await levelService.addSpawn(level.id, waveId, 'enemy-1')
      await levelService.addSpawn(level.id, waveId, 'enemy-2')
      let updatedLevel = await levelService.getLevel(level.id)

      // Update one spawn to have multiple enemies
      const spawnId = updatedLevel!.config.waves[0].spawns[0].id
      await levelService.updateSpawn(level.id, waveId, spawnId, {
        count: 5,
        formation: 'v-shape',
      })

      updatedLevel = await levelService.getLevel(level.id)
      const stats = levelService.getLevelStats(updatedLevel!)

      expect(stats.waveCount).toBe(1)
      expect(stats.totalSpawns).toBe(6) // 5 + 1
      expect(stats.uniqueEnemyTypes).toBe(2)
      expect(stats.hasBoss).toBe(false)
    })

    it('should detect boss presence', async () => {
      const level = await levelService.createLevel('project-1', 'Test Level')
      await levelService.updateLevelConfig(level.id, { bossId: 'boss-1' })

      const updatedLevel = await levelService.getLevel(level.id)
      const stats = levelService.getLevelStats(updatedLevel!)

      expect(stats.hasBoss).toBe(true)
    })
  })
})
