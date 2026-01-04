/**
 * Service for managing bullet patterns.
 *
 * @module services/PatternService
 */

import type { MotionConfig } from '../types/motion'
import { createDefaultMotionConfig } from '../types/motion'
import type { SymmetryConfig } from '../types/symmetry'
import { createDefaultSymmetryConfig } from '../types/symmetry'

/**
 * Emitter type for bullet patterns.
 */
export type EmitterType = 'radial' | 'arc' | 'aimed' | 'ring' | 'spiral'

/**
 * Configuration for a single emitter in a pattern.
 */
export interface EmitterConfig {
  /** Unique identifier for the emitter */
  id: string
  /** Type of emitter pattern */
  type: EmitterType
  /** Number of bullets to emit */
  bulletCount: number
  /** Spread angle in degrees */
  spreadAngle: number
  /** Fire rate in bullets per second */
  fireRate: number
  /** Speed of bullets */
  bulletSpeed: number
  /** Starting angle in degrees */
  startAngle: number
  /** Ending angle in degrees (for arc type) */
  endAngle: number
  /** Rotation speed in degrees per second (for spiral type) */
  rotationSpeed: number
  /** Whether to aim at player (for aimed type) */
  aimAtPlayer: boolean
  /** Motion configuration for bullet movement behavior */
  motion: MotionConfig
  /** Symmetry configuration for creating symmetric bullet patterns */
  symmetry: SymmetryConfig
}

/**
 * Creates a default EmitterConfig with sensible initial values.
 *
 * @param id - Unique identifier for the emitter
 * @param type - The type of emitter pattern (default: 'radial')
 * @returns A new EmitterConfig with default values
 */
export function createDefaultEmitterConfig(
  id: string,
  type: EmitterType = 'radial'
): EmitterConfig {
  return {
    id,
    type,
    bulletCount: 8,
    spreadAngle: 360,
    fireRate: 1,
    bulletSpeed: 100,
    startAngle: 0,
    endAngle: 360,
    rotationSpeed: 0,
    aimAtPlayer: false,
    motion: createDefaultMotionConfig(),
    symmetry: createDefaultSymmetryConfig(),
  }
}

/**
 * JSON structure for pattern data.
 */
export interface PatternData {
  emitters: EmitterConfig[]
  duration: number
  looping: boolean
}

/**
 * Pattern entity interface.
 */
export interface Pattern {
  id: string
  projectId: string
  name: string
  data: PatternData
  createdAt: number
  updatedAt: number
}

/**
 * Local storage key for storing patterns list.
 */
const PATTERNS_STORAGE_KEY = 'bullet-editor-patterns'

/**
 * Error thrown when a pattern operation fails.
 */
export class PatternServiceError extends Error {
  constructor(message: string, public readonly cause?: Error) {
    super(message)
    this.name = 'PatternServiceError'
  }
}

/**
 * Service class for managing bullet patterns.
 */
export class PatternService {
  /**
   * Get all patterns from storage.
   */
  private getStoredPatterns(): Pattern[] {
    try {
      const stored = localStorage.getItem(PATTERNS_STORAGE_KEY)
      return stored ? JSON.parse(stored) : []
    } catch {
      return []
    }
  }

  /**
   * Save patterns to storage.
   */
  private savePatterns(patterns: Pattern[]): void {
    localStorage.setItem(PATTERNS_STORAGE_KEY, JSON.stringify(patterns))
  }

  /**
   * Creates a new pattern with default data.
   *
   * @param projectId - The project ID to associate the pattern with
   * @param name - The name for the new pattern
   * @returns The newly created pattern
   */
  async createPattern(projectId: string, name: string): Promise<Pattern> {
    if (!projectId || projectId.trim().length === 0) {
      throw new PatternServiceError('Project ID cannot be empty')
    }

    if (!name || name.trim().length === 0) {
      throw new PatternServiceError('Pattern name cannot be empty')
    }

    const now = Date.now()
    const pattern: Pattern = {
      id: crypto.randomUUID(),
      projectId,
      name: name.trim(),
      data: {
        emitters: [],
        duration: 0,
        looping: false,
      },
      createdAt: now,
      updatedAt: now,
    }

    const patterns = this.getStoredPatterns()
    patterns.unshift(pattern)
    this.savePatterns(patterns)

    return pattern
  }

  /**
   * Retrieves all patterns for a given project.
   *
   * @param projectId - The project ID to filter patterns by
   * @returns Array of patterns belonging to the project
   */
  async getPatterns(projectId: string): Promise<Pattern[]> {
    const patterns = this.getStoredPatterns()
    return patterns.filter((p) => p.projectId === projectId)
  }

  /**
   * Retrieves a single pattern by ID.
   *
   * @param id - The pattern ID to look up
   * @returns The pattern if found, null otherwise
   */
  async getPatternById(id: string): Promise<Pattern | null> {
    const patterns = this.getStoredPatterns()
    return patterns.find((p) => p.id === id) || null
  }

  /**
   * Updates a pattern with the given changes.
   *
   * @param id - The ID of the pattern to update
   * @param updates - Partial pattern object with fields to update
   * @returns The updated pattern
   * @throws PatternServiceError if the pattern is not found
   */
  async updatePattern(id: string, updates: Partial<Pattern>): Promise<Pattern> {
    const patterns = this.getStoredPatterns()
    const index = patterns.findIndex((p) => p.id === id)

    if (index === -1) {
      throw new PatternServiceError(`Pattern with ID "${id}" not found`)
    }

    const pattern = patterns[index]
    const updatedPattern: Pattern = {
      ...pattern,
      ...updates,
      id: pattern.id, // Prevent ID from being changed
      projectId: pattern.projectId, // Prevent projectId from being changed
      createdAt: pattern.createdAt, // Prevent createdAt from being changed
      updatedAt: Date.now(),
    }

    patterns[index] = updatedPattern
    this.savePatterns(patterns)

    return updatedPattern
  }

  /**
   * Deletes a pattern by ID.
   *
   * @param id - The ID of the pattern to delete
   * @throws PatternServiceError if the pattern is not found
   */
  async deletePattern(id: string): Promise<void> {
    const patterns = this.getStoredPatterns()
    const index = patterns.findIndex((p) => p.id === id)

    if (index === -1) {
      throw new PatternServiceError(`Pattern with ID "${id}" not found`)
    }

    patterns.splice(index, 1)
    this.savePatterns(patterns)
  }

  /**
   * Renames a pattern.
   *
   * @param id - The ID of the pattern to rename
   * @param name - The new name for the pattern
   * @returns The updated pattern
   * @throws PatternServiceError if the pattern is not found or name is invalid
   */
  async renamePattern(id: string, name: string): Promise<Pattern> {
    if (!name || name.trim().length === 0) {
      throw new PatternServiceError('Pattern name cannot be empty')
    }

    return this.updatePattern(id, { name: name.trim() })
  }
}

/**
 * Default singleton instance of PatternService.
 */
const patternService = new PatternService()
export default patternService
