/**
 * Validation service for cross-editor validation.
 *
 * Validates entity references and relationships across
 * patterns, enemies, bosses, and levels.
 *
 * @module services/ValidationService
 */

import patternService, { type Pattern } from './PatternService'
import enemyService, { type Enemy } from './EnemyService'
import bossService from './BossService'
import levelService from './LevelService'
import type { Boss } from '../types/boss'
import type { Level } from '../types/level'

/**
 * Validation issue severity.
 */
export type ValidationSeverity = 'error' | 'warning' | 'info'

/**
 * Validation issue type.
 */
export type ValidationIssueType =
  | 'missing_pattern'
  | 'missing_enemy'
  | 'missing_boss'
  | 'circular_reference'
  | 'empty_wave'
  | 'orphaned_entity'
  | 'invalid_reference'

/**
 * A single validation issue.
 */
export interface ValidationIssue {
  /** Unique identifier for the issue */
  id: string
  /** Severity level */
  severity: ValidationSeverity
  /** Type of issue */
  type: ValidationIssueType
  /** Human-readable message */
  message: string
  /** Entity type that has the issue */
  entityType: 'pattern' | 'enemy' | 'boss' | 'level'
  /** ID of the entity with the issue */
  entityId: string
  /** Name of the entity with the issue */
  entityName: string
  /** ID of the referenced entity (if applicable) */
  referencedId?: string
  /** Type of the referenced entity (if applicable) */
  referencedType?: string
}

/**
 * Validation result for a project.
 */
export interface ValidationResult {
  /** Whether the project is valid (no errors) */
  valid: boolean
  /** Total number of issues */
  issueCount: number
  /** Number of errors */
  errorCount: number
  /** Number of warnings */
  warningCount: number
  /** All validation issues */
  issues: ValidationIssue[]
  /** Timestamp of validation */
  validatedAt: number
}

/**
 * Options for validation.
 */
export interface ValidationOptions {
  /** Check for missing pattern references */
  checkPatternReferences?: boolean
  /** Check for missing enemy references */
  checkEnemyReferences?: boolean
  /** Check for missing boss references */
  checkBossReferences?: boolean
  /** Check for empty waves in levels */
  checkEmptyWaves?: boolean
  /** Check for orphaned entities (not used anywhere) */
  checkOrphanedEntities?: boolean
}

const DEFAULT_OPTIONS: ValidationOptions = {
  checkPatternReferences: true,
  checkEnemyReferences: true,
  checkBossReferences: true,
  checkEmptyWaves: true,
  checkOrphanedEntities: false, // Can be expensive
}

/**
 * Validation service class.
 */
class ValidationServiceImpl {
  private issueIdCounter = 0

  /**
   * Validates an entire project.
   *
   * @param projectId - Project ID to validate
   * @param options - Validation options
   * @returns Validation result
   */
  async validateProject(
    projectId: string,
    options: ValidationOptions = {}
  ): Promise<ValidationResult> {
    const opts = { ...DEFAULT_OPTIONS, ...options }
    const issues: ValidationIssue[] = []

    // Load all project data
    const [patterns, enemies, bosses, levels] = await Promise.all([
      patternService.getPatterns(projectId),
      enemyService.getEnemies(projectId),
      bossService.getBosses(projectId),
      levelService.getLevels(projectId),
    ])

    // Create lookup maps for efficient reference checking
    const patternIds = new Set(patterns.map((p) => p.id))
    const enemyIds = new Set(enemies.map((e) => e.id))
    const bossIds = new Set(bosses.map((b) => b.id))

    // Validate enemy pattern references
    if (opts.checkPatternReferences) {
      for (const enemy of enemies) {
        const patternRefs = enemy.patterns || []
        for (const patternId of patternRefs) {
          if (!patternIds.has(patternId)) {
            issues.push(this.createIssue({
              severity: 'error',
              type: 'missing_pattern',
              message: `Pattern "${patternId}" referenced by enemy "${enemy.name}" does not exist`,
              entityType: 'enemy',
              entityId: enemy.id,
              entityName: enemy.name,
              referencedId: patternId,
              referencedType: 'pattern',
            }))
          }
        }
      }
    }

    // Validate boss pattern references
    if (opts.checkPatternReferences) {
      for (const boss of bosses) {
        for (const phase of boss.config.phases) {
          for (const patternAssignment of phase.patterns) {
            if (!patternIds.has(patternAssignment.patternId)) {
              issues.push(this.createIssue({
                severity: 'error',
                type: 'missing_pattern',
                message: `Pattern "${patternAssignment.patternId}" referenced in boss "${boss.name}" phase "${phase.name}" does not exist`,
                entityType: 'boss',
                entityId: boss.id,
                entityName: boss.name,
                referencedId: patternAssignment.patternId,
                referencedType: 'pattern',
              }))
            }
          }
        }
      }
    }

    // Validate level enemy references
    if (opts.checkEnemyReferences) {
      for (const level of levels) {
        for (const wave of level.config.waves) {
          for (const spawn of wave.spawns) {
            if (!enemyIds.has(spawn.enemyId)) {
              issues.push(this.createIssue({
                severity: 'error',
                type: 'missing_enemy',
                message: `Enemy "${spawn.enemyId}" referenced in level "${level.name}" wave "${wave.name}" does not exist`,
                entityType: 'level',
                entityId: level.id,
                entityName: level.name,
                referencedId: spawn.enemyId,
                referencedType: 'enemy',
              }))
            }
          }
        }
      }
    }

    // Validate level boss references
    if (opts.checkBossReferences) {
      for (const level of levels) {
        if (level.config.bossId && !bossIds.has(level.config.bossId)) {
          issues.push(this.createIssue({
            severity: 'error',
            type: 'missing_boss',
            message: `Boss "${level.config.bossId}" referenced in level "${level.name}" does not exist`,
            entityType: 'level',
            entityId: level.id,
            entityName: level.name,
            referencedId: level.config.bossId,
            referencedType: 'boss',
          }))
        }
      }
    }

    // Check for empty waves
    if (opts.checkEmptyWaves) {
      for (const level of levels) {
        for (const wave of level.config.waves) {
          if (wave.spawns.length === 0) {
            issues.push(this.createIssue({
              severity: 'warning',
              type: 'empty_wave',
              message: `Wave "${wave.name}" in level "${level.name}" has no enemy spawns`,
              entityType: 'level',
              entityId: level.id,
              entityName: level.name,
            }))
          }
        }
      }
    }

    // Check for orphaned entities
    if (opts.checkOrphanedEntities) {
      // Find patterns not used by any enemy or boss
      const usedPatternIds = new Set<string>()
      for (const enemy of enemies) {
        for (const patternId of enemy.patterns || []) {
          usedPatternIds.add(patternId)
        }
      }
      for (const boss of bosses) {
        for (const phase of boss.config.phases) {
          for (const pa of phase.patterns) {
            usedPatternIds.add(pa.patternId)
          }
        }
      }
      for (const pattern of patterns) {
        if (!usedPatternIds.has(pattern.id)) {
          issues.push(this.createIssue({
            severity: 'info',
            type: 'orphaned_entity',
            message: `Pattern "${pattern.name}" is not used by any enemy or boss`,
            entityType: 'pattern',
            entityId: pattern.id,
            entityName: pattern.name,
          }))
        }
      }

      // Find enemies not used in any level
      const usedEnemyIds = new Set<string>()
      for (const level of levels) {
        for (const wave of level.config.waves) {
          for (const spawn of wave.spawns) {
            usedEnemyIds.add(spawn.enemyId)
          }
        }
      }
      for (const enemy of enemies) {
        if (!usedEnemyIds.has(enemy.id)) {
          issues.push(this.createIssue({
            severity: 'info',
            type: 'orphaned_entity',
            message: `Enemy "${enemy.name}" is not used in any level`,
            entityType: 'enemy',
            entityId: enemy.id,
            entityName: enemy.name,
          }))
        }
      }
    }

    // Count issues by severity
    const errorCount = issues.filter((i) => i.severity === 'error').length
    const warningCount = issues.filter((i) => i.severity === 'warning').length

    return {
      valid: errorCount === 0,
      issueCount: issues.length,
      errorCount,
      warningCount,
      issues,
      validatedAt: Date.now(),
    }
  }

  /**
   * Validates a single enemy's references.
   *
   * @param enemy - Enemy to validate
   * @param availablePatterns - Available pattern IDs
   * @returns Array of validation issues
   */
  validateEnemy(enemy: Enemy, availablePatterns: Set<string>): ValidationIssue[] {
    const issues: ValidationIssue[] = []

    for (const patternId of enemy.patterns || []) {
      if (!availablePatterns.has(patternId)) {
        issues.push(this.createIssue({
          severity: 'error',
          type: 'missing_pattern',
          message: `Pattern "${patternId}" does not exist`,
          entityType: 'enemy',
          entityId: enemy.id,
          entityName: enemy.name,
          referencedId: patternId,
          referencedType: 'pattern',
        }))
      }
    }

    return issues
  }

  /**
   * Validates a single boss's references.
   *
   * @param boss - Boss to validate
   * @param availablePatterns - Available pattern IDs
   * @returns Array of validation issues
   */
  validateBoss(boss: Boss, availablePatterns: Set<string>): ValidationIssue[] {
    const issues: ValidationIssue[] = []

    for (const phase of boss.config.phases) {
      for (const pa of phase.patterns) {
        if (!availablePatterns.has(pa.patternId)) {
          issues.push(this.createIssue({
            severity: 'error',
            type: 'missing_pattern',
            message: `Pattern "${pa.patternId}" in phase "${phase.name}" does not exist`,
            entityType: 'boss',
            entityId: boss.id,
            entityName: boss.name,
            referencedId: pa.patternId,
            referencedType: 'pattern',
          }))
        }
      }
    }

    return issues
  }

  /**
   * Validates a single level's references.
   *
   * @param level - Level to validate
   * @param availableEnemies - Available enemy IDs
   * @param availableBosses - Available boss IDs
   * @returns Array of validation issues
   */
  validateLevel(
    level: Level,
    availableEnemies: Set<string>,
    availableBosses: Set<string>
  ): ValidationIssue[] {
    const issues: ValidationIssue[] = []

    // Check wave enemy references
    for (const wave of level.config.waves) {
      for (const spawn of wave.spawns) {
        if (!availableEnemies.has(spawn.enemyId)) {
          issues.push(this.createIssue({
            severity: 'error',
            type: 'missing_enemy',
            message: `Enemy "${spawn.enemyId}" in wave "${wave.name}" does not exist`,
            entityType: 'level',
            entityId: level.id,
            entityName: level.name,
            referencedId: spawn.enemyId,
            referencedType: 'enemy',
          }))
        }
      }

      // Check for empty waves
      if (wave.spawns.length === 0) {
        issues.push(this.createIssue({
          severity: 'warning',
          type: 'empty_wave',
          message: `Wave "${wave.name}" has no enemy spawns`,
          entityType: 'level',
          entityId: level.id,
          entityName: level.name,
        }))
      }
    }

    // Check boss reference
    if (level.config.bossId && !availableBosses.has(level.config.bossId)) {
      issues.push(this.createIssue({
        severity: 'error',
        type: 'missing_boss',
        message: `Boss "${level.config.bossId}" does not exist`,
        entityType: 'level',
        entityId: level.id,
        entityName: level.name,
        referencedId: level.config.bossId,
        referencedType: 'boss',
      }))
    }

    return issues
  }

  /**
   * Creates a validation issue with a unique ID.
   */
  private createIssue(
    data: Omit<ValidationIssue, 'id'>
  ): ValidationIssue {
    return {
      ...data,
      id: `issue-${++this.issueIdCounter}`,
    }
  }

  /**
   * Resets the issue ID counter (for testing).
   */
  resetIssueCounter(): void {
    this.issueIdCounter = 0
  }
}

/**
 * Singleton validation service instance.
 */
export const ValidationService = new ValidationServiceImpl()
export default ValidationService
