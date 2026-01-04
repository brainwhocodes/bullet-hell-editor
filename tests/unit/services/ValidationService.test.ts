/**
 * Validation service unit tests.
 *
 * @module tests/unit/services/ValidationService
 */

import { describe, it, expect, beforeEach, vi } from 'vitest'
import {
  ValidationService,
  type ValidationIssue,
  type ValidationResult,
} from '../../../src/renderer/src/services/ValidationService'

// Mock the services
vi.mock('../../../src/renderer/src/services/PatternService', () => ({
  default: {
    getPatterns: vi.fn(() =>
      Promise.resolve([
        { id: 'pattern-1', projectId: 'test', name: 'Pattern 1', data: { emitters: [], duration: 0, looping: false }, createdAt: 0, updatedAt: 0 },
        { id: 'pattern-2', projectId: 'test', name: 'Pattern 2', data: { emitters: [], duration: 0, looping: false }, createdAt: 0, updatedAt: 0 },
      ])
    ),
  },
}))

vi.mock('../../../src/renderer/src/services/EnemyService', () => ({
  default: {
    getEnemies: vi.fn(() =>
      Promise.resolve([
        { id: 'enemy-1', projectId: 'test', name: 'Enemy 1', health: 10, patterns: ['pattern-1'] },
        { id: 'enemy-2', projectId: 'test', name: 'Enemy 2', health: 20, patterns: ['pattern-2'] },
        { id: 'enemy-with-missing', projectId: 'test', name: 'Enemy With Missing', health: 10, patterns: ['nonexistent-pattern'] },
      ])
    ),
  },
}))

vi.mock('../../../src/renderer/src/services/BossService', () => ({
  default: {
    getBosses: vi.fn(() =>
      Promise.resolve([
        {
          id: 'boss-1',
          projectId: 'test',
          name: 'Boss 1',
          config: {
            phases: [
              { id: 'phase-1', name: 'Phase 1', patterns: [{ patternId: 'pattern-1', delay: 0, loop: false }] },
            ],
          },
        },
        {
          id: 'boss-with-missing',
          projectId: 'test',
          name: 'Boss With Missing',
          config: {
            phases: [
              { id: 'phase-1', name: 'Phase 1', patterns: [{ patternId: 'nonexistent-pattern', delay: 0, loop: false }] },
            ],
          },
        },
      ])
    ),
  },
}))

vi.mock('../../../src/renderer/src/services/LevelService', () => ({
  default: {
    getLevels: vi.fn(() =>
      Promise.resolve([
        {
          id: 'level-1',
          projectId: 'test',
          name: 'Level 1',
          sortOrder: 0,
          config: {
            waves: [
              { id: 'wave-1', name: 'Wave 1', spawns: [{ id: 'spawn-1', enemyId: 'enemy-1' }] },
            ],
            bossId: 'boss-1',
          },
        },
        {
          id: 'level-with-missing-enemy',
          projectId: 'test',
          name: 'Level With Missing Enemy',
          sortOrder: 1,
          config: {
            waves: [
              { id: 'wave-1', name: 'Wave 1', spawns: [{ id: 'spawn-1', enemyId: 'nonexistent-enemy' }] },
            ],
            bossId: null,
          },
        },
        {
          id: 'level-with-missing-boss',
          projectId: 'test',
          name: 'Level With Missing Boss',
          sortOrder: 2,
          config: {
            waves: [],
            bossId: 'nonexistent-boss',
          },
        },
        {
          id: 'level-with-empty-wave',
          projectId: 'test',
          name: 'Level With Empty Wave',
          sortOrder: 3,
          config: {
            waves: [
              { id: 'wave-1', name: 'Empty Wave', spawns: [] },
            ],
            bossId: null,
          },
        },
      ])
    ),
  },
}))

describe('ValidationService', () => {
  beforeEach(() => {
    ValidationService.resetIssueCounter()
  })

  describe('validateProject', () => {
    it('should return validation result', async () => {
      const result = await ValidationService.validateProject('test')

      expect(result).toBeDefined()
      expect(result.validatedAt).toBeGreaterThan(0)
    })

    it('should detect missing pattern references in enemies', async () => {
      const result = await ValidationService.validateProject('test')

      const missingPatternIssues = result.issues.filter(
        (i) => i.type === 'missing_pattern' && i.entityType === 'enemy'
      )
      expect(missingPatternIssues.length).toBe(1)
      expect(missingPatternIssues[0].entityName).toBe('Enemy With Missing')
      expect(missingPatternIssues[0].referencedId).toBe('nonexistent-pattern')
    })

    it('should detect missing pattern references in bosses', async () => {
      const result = await ValidationService.validateProject('test')

      const missingPatternIssues = result.issues.filter(
        (i) => i.type === 'missing_pattern' && i.entityType === 'boss'
      )
      expect(missingPatternIssues.length).toBe(1)
      expect(missingPatternIssues[0].entityName).toBe('Boss With Missing')
    })

    it('should detect missing enemy references in levels', async () => {
      const result = await ValidationService.validateProject('test')

      const missingEnemyIssues = result.issues.filter(
        (i) => i.type === 'missing_enemy'
      )
      expect(missingEnemyIssues.length).toBe(1)
      expect(missingEnemyIssues[0].entityName).toBe('Level With Missing Enemy')
      expect(missingEnemyIssues[0].referencedId).toBe('nonexistent-enemy')
    })

    it('should detect missing boss references in levels', async () => {
      const result = await ValidationService.validateProject('test')

      const missingBossIssues = result.issues.filter(
        (i) => i.type === 'missing_boss'
      )
      expect(missingBossIssues.length).toBe(1)
      expect(missingBossIssues[0].entityName).toBe('Level With Missing Boss')
      expect(missingBossIssues[0].referencedId).toBe('nonexistent-boss')
    })

    it('should detect empty waves', async () => {
      const result = await ValidationService.validateProject('test')

      const emptyWaveIssues = result.issues.filter(
        (i) => i.type === 'empty_wave'
      )
      expect(emptyWaveIssues.length).toBeGreaterThan(0)
    })

    it('should count errors and warnings correctly', async () => {
      const result = await ValidationService.validateProject('test')

      expect(result.errorCount).toBe(4) // 1 missing pattern in enemy, 1 in boss, 1 missing enemy, 1 missing boss
      expect(result.warningCount).toBeGreaterThan(0) // empty waves
    })

    it('should set valid to false when errors exist', async () => {
      const result = await ValidationService.validateProject('test')

      expect(result.valid).toBe(false)
    })

    it('should generate unique issue IDs', async () => {
      const result = await ValidationService.validateProject('test')

      const ids = result.issues.map((i) => i.id)
      const uniqueIds = new Set(ids)
      expect(uniqueIds.size).toBe(ids.length)
    })
  })

  describe('validateEnemy', () => {
    it('should return empty array for valid enemy', () => {
      const enemy = {
        id: 'enemy-1',
        projectId: 'test',
        name: 'Test Enemy',
        health: 10,
        patterns: ['pattern-1', 'pattern-2'],
      }
      const availablePatterns = new Set(['pattern-1', 'pattern-2'])

      const issues = ValidationService.validateEnemy(enemy, availablePatterns)

      expect(issues).toHaveLength(0)
    })

    it('should detect missing patterns', () => {
      const enemy = {
        id: 'enemy-1',
        projectId: 'test',
        name: 'Test Enemy',
        health: 10,
        patterns: ['pattern-1', 'missing-pattern'],
      }
      const availablePatterns = new Set(['pattern-1'])

      const issues = ValidationService.validateEnemy(enemy, availablePatterns)

      expect(issues).toHaveLength(1)
      expect(issues[0].type).toBe('missing_pattern')
      expect(issues[0].referencedId).toBe('missing-pattern')
    })

    it('should handle enemies without patterns', () => {
      const enemy = {
        id: 'enemy-1',
        projectId: 'test',
        name: 'Test Enemy',
        health: 10,
        patterns: undefined as unknown as string[],
      }
      const availablePatterns = new Set(['pattern-1'])

      const issues = ValidationService.validateEnemy(enemy, availablePatterns)

      expect(issues).toHaveLength(0)
    })
  })

  describe('validateBoss', () => {
    it('should return empty array for valid boss', () => {
      const boss = {
        id: 'boss-1',
        projectId: 'test',
        name: 'Test Boss',
        config: {
          phases: [
            { id: 'p1', name: 'Phase 1', patterns: [{ patternId: 'pattern-1', delay: 0, loop: false }] },
          ],
        },
      } as any
      const availablePatterns = new Set(['pattern-1'])

      const issues = ValidationService.validateBoss(boss, availablePatterns)

      expect(issues).toHaveLength(0)
    })

    it('should detect missing patterns in phases', () => {
      const boss = {
        id: 'boss-1',
        projectId: 'test',
        name: 'Test Boss',
        config: {
          phases: [
            { id: 'p1', name: 'Phase 1', patterns: [{ patternId: 'missing-pattern', delay: 0, loop: false }] },
          ],
        },
      } as any
      const availablePatterns = new Set(['pattern-1'])

      const issues = ValidationService.validateBoss(boss, availablePatterns)

      expect(issues).toHaveLength(1)
      expect(issues[0].type).toBe('missing_pattern')
    })
  })

  describe('validateLevel', () => {
    it('should return empty array for valid level', () => {
      const level = {
        id: 'level-1',
        projectId: 'test',
        name: 'Test Level',
        sortOrder: 0,
        config: {
          waves: [
            { id: 'w1', name: 'Wave 1', spawns: [{ id: 's1', enemyId: 'enemy-1' }] },
          ],
          bossId: 'boss-1',
        },
      } as any
      const availableEnemies = new Set(['enemy-1'])
      const availableBosses = new Set(['boss-1'])

      const issues = ValidationService.validateLevel(level, availableEnemies, availableBosses)

      expect(issues).toHaveLength(0)
    })

    it('should detect missing enemies in waves', () => {
      const level = {
        id: 'level-1',
        projectId: 'test',
        name: 'Test Level',
        sortOrder: 0,
        config: {
          waves: [
            { id: 'w1', name: 'Wave 1', spawns: [{ id: 's1', enemyId: 'missing-enemy' }] },
          ],
          bossId: null,
        },
      } as any
      const availableEnemies = new Set(['enemy-1'])
      const availableBosses = new Set<string>()

      const issues = ValidationService.validateLevel(level, availableEnemies, availableBosses)

      expect(issues.some((i) => i.type === 'missing_enemy')).toBe(true)
    })

    it('should detect missing boss', () => {
      const level = {
        id: 'level-1',
        projectId: 'test',
        name: 'Test Level',
        sortOrder: 0,
        config: {
          waves: [],
          bossId: 'missing-boss',
        },
      } as any
      const availableEnemies = new Set<string>()
      const availableBosses = new Set(['boss-1'])

      const issues = ValidationService.validateLevel(level, availableEnemies, availableBosses)

      expect(issues.some((i) => i.type === 'missing_boss')).toBe(true)
    })

    it('should detect empty waves', () => {
      const level = {
        id: 'level-1',
        projectId: 'test',
        name: 'Test Level',
        sortOrder: 0,
        config: {
          waves: [
            { id: 'w1', name: 'Empty Wave', spawns: [] },
          ],
          bossId: null,
        },
      } as any
      const availableEnemies = new Set<string>()
      const availableBosses = new Set<string>()

      const issues = ValidationService.validateLevel(level, availableEnemies, availableBosses)

      expect(issues.some((i) => i.type === 'empty_wave')).toBe(true)
    })
  })

  describe('validation options', () => {
    it('should skip pattern reference checks when disabled', async () => {
      const result = await ValidationService.validateProject('test', {
        checkPatternReferences: false,
      })

      const patternIssues = result.issues.filter((i) => i.type === 'missing_pattern')
      expect(patternIssues).toHaveLength(0)
    })

    it('should skip enemy reference checks when disabled', async () => {
      const result = await ValidationService.validateProject('test', {
        checkEnemyReferences: false,
      })

      const enemyIssues = result.issues.filter((i) => i.type === 'missing_enemy')
      expect(enemyIssues).toHaveLength(0)
    })

    it('should skip boss reference checks when disabled', async () => {
      const result = await ValidationService.validateProject('test', {
        checkBossReferences: false,
      })

      const bossIssues = result.issues.filter((i) => i.type === 'missing_boss')
      expect(bossIssues).toHaveLength(0)
    })

    it('should skip empty wave checks when disabled', async () => {
      const result = await ValidationService.validateProject('test', {
        checkEmptyWaves: false,
      })

      const emptyWaveIssues = result.issues.filter((i) => i.type === 'empty_wave')
      expect(emptyWaveIssues).toHaveLength(0)
    })
  })
})
