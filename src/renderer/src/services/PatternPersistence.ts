/**
 * Pattern Persistence Service for saving and loading patterns to/from storage.
 *
 * This module provides functions for persisting bullet patterns with support
 * for JSON serialization of complex pattern data (emitters, motion, symmetry configs).
 *
 * Currently uses localStorage as a mock implementation for renderer-side persistence.
 * Full database integration requires IPC setup to communicate with the main process.
 *
 * @module services/PatternPersistence
 */

import type { PatternData } from './PatternService'

/**
 * Represents a saved pattern entity as stored in the database.
 */
export interface SavedPattern {
  /** Unique identifier for the pattern */
  id: string
  /** ID of the project this pattern belongs to */
  project_id: string
  /** Human-readable name of the pattern */
  name: string
  /** Pattern data containing emitters, duration, and looping config */
  data: PatternData
  /** Unix timestamp (milliseconds) when the pattern was created */
  created_at: number
  /** Unix timestamp (milliseconds) when the pattern was last updated */
  updated_at: number
}

/**
 * Database row representation of a pattern (data stored as JSON string).
 */
interface PatternRow {
  id: string
  project_id: string
  name: string
  data: string // JSON serialized PatternData
  created_at: number
  updated_at: number
}

/**
 * Error thrown when a pattern persistence operation fails.
 */
export class PatternPersistenceError extends Error {
  constructor(
    message: string,
    public readonly cause?: Error
  ) {
    super(message)
    this.name = 'PatternPersistenceError'
  }
}

/**
 * Local storage key for storing patterns.
 * Note: This is a mock implementation. Full database integration requires IPC setup.
 */
const PATTERNS_STORAGE_KEY = 'bullet-editor-patterns-persistence'

/**
 * Gets all stored pattern rows from localStorage.
 *
 * @returns Array of pattern rows
 */
function getStoredPatternRows(): PatternRow[] {
  try {
    const stored = localStorage.getItem(PATTERNS_STORAGE_KEY)
    return stored ? JSON.parse(stored) : []
  } catch {
    return []
  }
}

/**
 * Saves pattern rows to localStorage.
 *
 * @param rows - Array of pattern rows to save
 */
function savePatternRows(rows: PatternRow[]): void {
  localStorage.setItem(PATTERNS_STORAGE_KEY, JSON.stringify(rows))
}

/**
 * Serializes pattern data to JSON string for database storage.
 *
 * @param data - PatternData to serialize
 * @returns JSON string representation of the pattern data
 */
function serializePatternData(data: PatternData): string {
  return JSON.stringify(data)
}

/**
 * Deserializes pattern data from JSON string.
 *
 * @param json - JSON string to deserialize
 * @returns Parsed PatternData object
 * @throws PatternPersistenceError if JSON is invalid
 */
function deserializePatternData(json: string): PatternData {
  try {
    return JSON.parse(json) as PatternData
  } catch (error) {
    throw new PatternPersistenceError(
      'Failed to deserialize pattern data',
      error instanceof Error ? error : undefined
    )
  }
}

/**
 * Converts a database row to a SavedPattern object.
 *
 * @param row - Database row with serialized data
 * @returns SavedPattern with deserialized PatternData
 */
function rowToSavedPattern(row: PatternRow): SavedPattern {
  return {
    id: row.id,
    project_id: row.project_id,
    name: row.name,
    data: deserializePatternData(row.data),
    created_at: row.created_at,
    updated_at: row.updated_at,
  }
}

/**
 * Converts a SavedPattern to a database row.
 *
 * @param pattern - SavedPattern to convert
 * @returns Database row with serialized data
 */
function savedPatternToRow(pattern: SavedPattern): PatternRow {
  return {
    id: pattern.id,
    project_id: pattern.project_id,
    name: pattern.name,
    data: serializePatternData(pattern.data),
    created_at: pattern.created_at,
    updated_at: pattern.updated_at,
  }
}

/**
 * Saves a pattern to the database.
 *
 * If a pattern with the same ID already exists, it will be replaced.
 * The pattern's data (emitters, motion, symmetry configs) is serialized to JSON.
 *
 * Note: This is a mock implementation using localStorage.
 * Full database integration requires IPC setup to the main process.
 *
 * @param projectId - ID of the project the pattern belongs to
 * @param pattern - The pattern to save
 * @throws PatternPersistenceError if save operation fails
 *
 * @example
 * ```typescript
 * const pattern: SavedPattern = {
 *   id: crypto.randomUUID(),
 *   project_id: 'project-123',
 *   name: 'Spiral Attack',
 *   data: { emitters: [...], duration: 5000, looping: true },
 *   created_at: Date.now(),
 *   updated_at: Date.now(),
 * };
 * await savePattern('project-123', pattern);
 * ```
 */
export async function savePattern(projectId: string, pattern: SavedPattern): Promise<void> {
  if (!projectId || projectId.trim().length === 0) {
    throw new PatternPersistenceError('Project ID cannot be empty')
  }

  if (!pattern.id || pattern.id.trim().length === 0) {
    throw new PatternPersistenceError('Pattern ID cannot be empty')
  }

  if (!pattern.name || pattern.name.trim().length === 0) {
    throw new PatternPersistenceError('Pattern name cannot be empty')
  }

  try {
    const rows = getStoredPatternRows()
    const existingIndex = rows.findIndex((r) => r.id === pattern.id)

    // Ensure project_id matches the provided projectId
    const patternToSave: SavedPattern = {
      ...pattern,
      project_id: projectId,
    }

    const row = savedPatternToRow(patternToSave)

    if (existingIndex !== -1) {
      // Update existing pattern
      rows[existingIndex] = row
    } else {
      // Insert new pattern
      rows.push(row)
    }

    savePatternRows(rows)
  } catch (error) {
    if (error instanceof PatternPersistenceError) {
      throw error
    }
    throw new PatternPersistenceError(
      'Failed to save pattern',
      error instanceof Error ? error : undefined
    )
  }
}

/**
 * Loads all patterns for a project from the database.
 *
 * Patterns are returned sorted by updated_at in descending order
 * (most recently updated first).
 *
 * Note: This is a mock implementation using localStorage.
 * Full database integration requires IPC setup to the main process.
 *
 * @param projectId - ID of the project to load patterns for
 * @returns Array of SavedPattern objects for the project
 * @throws PatternPersistenceError if load operation fails
 *
 * @example
 * ```typescript
 * const patterns = await loadPatterns('project-123');
 * console.log(`Loaded ${patterns.length} patterns`);
 * ```
 */
export async function loadPatterns(projectId: string): Promise<SavedPattern[]> {
  if (!projectId || projectId.trim().length === 0) {
    throw new PatternPersistenceError('Project ID cannot be empty')
  }

  try {
    const rows = getStoredPatternRows()
    const projectRows = rows.filter((r) => r.project_id === projectId)

    // Sort by updated_at descending (most recent first)
    projectRows.sort((a, b) => b.updated_at - a.updated_at)

    return projectRows.map(rowToSavedPattern)
  } catch (error) {
    if (error instanceof PatternPersistenceError) {
      throw error
    }
    throw new PatternPersistenceError(
      'Failed to load patterns',
      error instanceof Error ? error : undefined
    )
  }
}

/**
 * Loads a single pattern by ID from the database.
 *
 * Note: This is a mock implementation using localStorage.
 * Full database integration requires IPC setup to the main process.
 *
 * @param patternId - ID of the pattern to load
 * @returns The SavedPattern if found, or null if not found
 * @throws PatternPersistenceError if load operation fails
 *
 * @example
 * ```typescript
 * const pattern = await loadPattern('pattern-123');
 * if (pattern) {
 *   console.log(`Loaded pattern: ${pattern.name}`);
 * }
 * ```
 */
export async function loadPattern(patternId: string): Promise<SavedPattern | null> {
  if (!patternId || patternId.trim().length === 0) {
    throw new PatternPersistenceError('Pattern ID cannot be empty')
  }

  try {
    const rows = getStoredPatternRows()
    const row = rows.find((r) => r.id === patternId)

    if (!row) {
      return null
    }

    return rowToSavedPattern(row)
  } catch (error) {
    if (error instanceof PatternPersistenceError) {
      throw error
    }
    throw new PatternPersistenceError(
      'Failed to load pattern',
      error instanceof Error ? error : undefined
    )
  }
}

/**
 * Updates an existing pattern in the database.
 *
 * The pattern's updated_at timestamp will be set to the current time.
 * The id and project_id cannot be changed.
 *
 * Note: This is a mock implementation using localStorage.
 * Full database integration requires IPC setup to the main process.
 *
 * @param pattern - The pattern with updated values
 * @throws PatternPersistenceError if the pattern is not found or update fails
 *
 * @example
 * ```typescript
 * const pattern = await loadPattern('pattern-123');
 * if (pattern) {
 *   pattern.name = 'Updated Name';
 *   pattern.data.looping = false;
 *   await updatePattern(pattern);
 * }
 * ```
 */
export async function updatePattern(pattern: SavedPattern): Promise<void> {
  if (!pattern.id || pattern.id.trim().length === 0) {
    throw new PatternPersistenceError('Pattern ID cannot be empty')
  }

  try {
    const rows = getStoredPatternRows()
    const existingIndex = rows.findIndex((r) => r.id === pattern.id)

    if (existingIndex === -1) {
      throw new PatternPersistenceError(`Pattern with ID "${pattern.id}" not found`)
    }

    // Preserve original project_id and created_at
    const existingRow = rows[existingIndex]
    const updatedPattern: SavedPattern = {
      ...pattern,
      project_id: existingRow.project_id,
      created_at: existingRow.created_at,
      updated_at: Date.now(),
    }

    rows[existingIndex] = savedPatternToRow(updatedPattern)
    savePatternRows(rows)
  } catch (error) {
    if (error instanceof PatternPersistenceError) {
      throw error
    }
    throw new PatternPersistenceError(
      'Failed to update pattern',
      error instanceof Error ? error : undefined
    )
  }
}

/**
 * Deletes a pattern from the database.
 *
 * Note: This is a mock implementation using localStorage.
 * Full database integration requires IPC setup to the main process.
 *
 * @param patternId - ID of the pattern to delete
 * @throws PatternPersistenceError if the pattern is not found or delete fails
 *
 * @example
 * ```typescript
 * await deletePattern('pattern-123');
 * console.log('Pattern deleted');
 * ```
 */
export async function deletePattern(patternId: string): Promise<void> {
  if (!patternId || patternId.trim().length === 0) {
    throw new PatternPersistenceError('Pattern ID cannot be empty')
  }

  try {
    const rows = getStoredPatternRows()
    const existingIndex = rows.findIndex((r) => r.id === patternId)

    if (existingIndex === -1) {
      throw new PatternPersistenceError(`Pattern with ID "${patternId}" not found`)
    }

    rows.splice(existingIndex, 1)
    savePatternRows(rows)
  } catch (error) {
    if (error instanceof PatternPersistenceError) {
      throw error
    }
    throw new PatternPersistenceError(
      'Failed to delete pattern',
      error instanceof Error ? error : undefined
    )
  }
}

/**
 * Exports a pattern as a JSON string for sharing or backup.
 *
 * The exported JSON includes all pattern data and metadata.
 * Can be imported using importPatternFromJSON().
 *
 * @param pattern - The pattern to export
 * @returns JSON string representation of the pattern
 *
 * @example
 * ```typescript
 * const pattern = await loadPattern('pattern-123');
 * if (pattern) {
 *   const json = exportPatternAsJSON(pattern);
 *   // Save to file or clipboard
 *   console.log(json);
 * }
 * ```
 */
export function exportPatternAsJSON(pattern: SavedPattern): string {
  const exportData = {
    version: 1,
    type: 'bullet-editor-pattern',
    pattern: {
      id: pattern.id,
      name: pattern.name,
      data: pattern.data,
      created_at: pattern.created_at,
      updated_at: pattern.updated_at,
    },
  }

  return JSON.stringify(exportData, null, 2)
}

/**
 * Imported pattern data structure from JSON.
 */
interface ImportedPatternData {
  version: number
  type: string
  pattern: {
    id?: string
    name: string
    data: PatternData
    created_at?: number
    updated_at?: number
  }
}

/**
 * Imports a pattern from a JSON string.
 *
 * Creates a new SavedPattern from the imported data with a new ID
 * and associates it with the specified project.
 *
 * @param json - JSON string to import (from exportPatternAsJSON)
 * @param projectId - ID of the project to associate the pattern with
 * @returns The imported SavedPattern (not yet persisted to database)
 * @throws PatternPersistenceError if JSON is invalid or incompatible
 *
 * @example
 * ```typescript
 * const json = '{"version":1,"type":"bullet-editor-pattern",...}';
 * const pattern = importPatternFromJSON(json, 'project-123');
 * await savePattern(pattern.project_id, pattern);
 * ```
 */
export function importPatternFromJSON(json: string, projectId: string): SavedPattern {
  if (!projectId || projectId.trim().length === 0) {
    throw new PatternPersistenceError('Project ID cannot be empty')
  }

  let importedData: ImportedPatternData

  try {
    importedData = JSON.parse(json) as ImportedPatternData
  } catch (error) {
    throw new PatternPersistenceError(
      'Invalid JSON format',
      error instanceof Error ? error : undefined
    )
  }

  // Validate the imported data
  if (importedData.type !== 'bullet-editor-pattern') {
    throw new PatternPersistenceError(
      `Invalid pattern type: expected "bullet-editor-pattern", got "${importedData.type}"`
    )
  }

  if (importedData.version !== 1) {
    throw new PatternPersistenceError(
      `Unsupported pattern version: ${importedData.version}. Only version 1 is supported.`
    )
  }

  if (!importedData.pattern) {
    throw new PatternPersistenceError('Missing pattern data in import')
  }

  if (!importedData.pattern.name || importedData.pattern.name.trim().length === 0) {
    throw new PatternPersistenceError('Pattern name is required')
  }

  if (!importedData.pattern.data) {
    throw new PatternPersistenceError('Pattern data is required')
  }

  // Validate pattern data structure
  const data = importedData.pattern.data
  if (!Array.isArray(data.emitters)) {
    throw new PatternPersistenceError('Invalid pattern data: emitters must be an array')
  }

  if (typeof data.duration !== 'number') {
    throw new PatternPersistenceError('Invalid pattern data: duration must be a number')
  }

  if (typeof data.looping !== 'boolean') {
    throw new PatternPersistenceError('Invalid pattern data: looping must be a boolean')
  }

  const now = Date.now()

  return {
    id: crypto.randomUUID(), // Generate new ID for imported pattern
    project_id: projectId,
    name: importedData.pattern.name,
    data: importedData.pattern.data,
    created_at: now,
    updated_at: now,
  }
}

/**
 * Deletes all patterns for a project.
 *
 * Useful when deleting a project to clean up associated patterns.
 *
 * Note: This is a mock implementation using localStorage.
 * Full database integration requires IPC setup to the main process.
 *
 * @param projectId - ID of the project to delete patterns for
 * @returns Number of patterns deleted
 *
 * @example
 * ```typescript
 * const count = await deletePatternsByProject('project-123');
 * console.log(`Deleted ${count} patterns`);
 * ```
 */
export async function deletePatternsByProject(projectId: string): Promise<number> {
  if (!projectId || projectId.trim().length === 0) {
    throw new PatternPersistenceError('Project ID cannot be empty')
  }

  try {
    const rows = getStoredPatternRows()
    const initialCount = rows.length
    const filteredRows = rows.filter((r) => r.project_id !== projectId)
    const deletedCount = initialCount - filteredRows.length

    savePatternRows(filteredRows)

    return deletedCount
  } catch (error) {
    throw new PatternPersistenceError(
      'Failed to delete patterns for project',
      error instanceof Error ? error : undefined
    )
  }
}

/**
 * Creates a new SavedPattern with default values.
 *
 * Useful for creating a new pattern before saving it.
 *
 * @param projectId - ID of the project to associate the pattern with
 * @param name - Name for the new pattern
 * @returns A new SavedPattern with default data
 *
 * @example
 * ```typescript
 * const pattern = createNewPattern('project-123', 'My Pattern');
 * await savePattern(pattern.project_id, pattern);
 * ```
 */
export function createNewPattern(projectId: string, name: string): SavedPattern {
  if (!projectId || projectId.trim().length === 0) {
    throw new PatternPersistenceError('Project ID cannot be empty')
  }

  if (!name || name.trim().length === 0) {
    throw new PatternPersistenceError('Pattern name cannot be empty')
  }

  const now = Date.now()

  return {
    id: crypto.randomUUID(),
    project_id: projectId,
    name: name.trim(),
    data: {
      emitters: [],
      duration: 0,
      looping: false,
    },
    created_at: now,
    updated_at: now,
  }
}

/**
 * Duplicates an existing pattern with a new ID and name.
 *
 * @param pattern - The pattern to duplicate
 * @param newName - Optional new name (defaults to "Copy of {original name}")
 * @returns A new SavedPattern with copied data
 *
 * @example
 * ```typescript
 * const original = await loadPattern('pattern-123');
 * if (original) {
 *   const copy = duplicatePattern(original, 'My Pattern Copy');
 *   await savePattern(copy.project_id, copy);
 * }
 * ```
 */
export function duplicatePattern(pattern: SavedPattern, newName?: string): SavedPattern {
  const now = Date.now()

  return {
    id: crypto.randomUUID(),
    project_id: pattern.project_id,
    name: newName || `Copy of ${pattern.name}`,
    data: JSON.parse(JSON.stringify(pattern.data)) as PatternData, // Deep clone
    created_at: now,
    updated_at: now,
  }
}
