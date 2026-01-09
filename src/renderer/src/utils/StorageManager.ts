/**
 * Centralized storage manager for localStorage operations.
 *
 * Provides type-safe, consistent access to localStorage with automatic
 * JSON serialization/deserialization, error handling, and optional
 * project-scoped storage.
 *
 * @module utils/StorageManager
 *
 * @example
 * ```ts
 * // Simple usage
 * const enemies = StorageManager.get<Enemy[]>('bullet-editor-enemies', [])
 * StorageManager.set('bullet-editor-enemies', enemies)
 *
 * // Project-scoped usage
 * const timelines = StorageManager.getForProject<Timeline[]>('timelines', projectId, [])
 * StorageManager.setForProject('timelines', projectId, timelines)
 * ```
 */

/**
 * Storage key prefix for all bullet editor data.
 */
export const STORAGE_PREFIX = 'bullet-editor'

/**
 * Known storage keys for type safety.
 */
export const STORAGE_KEYS = {
  PROJECTS: `${STORAGE_PREFIX}-projects`,
  PATTERNS: `${STORAGE_PREFIX}-patterns`,
  ENEMIES: `${STORAGE_PREFIX}-enemies`,
  BOSSES: `${STORAGE_PREFIX}-bosses`,
  LEVELS: `${STORAGE_PREFIX}-levels`,
  TIMELINES: `${STORAGE_PREFIX}-timelines`,
  PLAYERS: `${STORAGE_PREFIX}-players`,
  POWERUPS: `${STORAGE_PREFIX}-powerups`,
  VFX: `${STORAGE_PREFIX}-vfx`,
  AUDIO: `${STORAGE_PREFIX}-audio`,
  AUDIO_GROUPS: `${STORAGE_PREFIX}-audio-groups`,
  ASSETS: `${STORAGE_PREFIX}-assets`,
  SETTINGS: `${STORAGE_PREFIX}-settings`,
  PROJECT_SETTINGS: `${STORAGE_PREFIX}-project-settings`,
  SCRIPTS: `${STORAGE_PREFIX}-scripts`,
} as const

/**
 * Type for known storage keys.
 */
export type StorageKey = (typeof STORAGE_KEYS)[keyof typeof STORAGE_KEYS]

/**
 * StorageManager provides centralized localStorage operations with
 * type safety, automatic JSON serialization, and error handling.
 */
export class StorageManager {
  /**
   * Retrieves and parses data from localStorage.
   *
   * @param key - The storage key to retrieve
   * @param defaultValue - Value to return if key doesn't exist or parsing fails
   * @returns The parsed data or the default value
   *
   * @example
   * ```ts
   * const enemies = StorageManager.get<Enemy[]>('bullet-editor-enemies', [])
   * ```
   */
  static get<T>(key: string, defaultValue: T): T {
    try {
      const stored = localStorage.getItem(key)
      if (!stored) {
        return defaultValue
      }
      return JSON.parse(stored) as T
    } catch (error) {
      console.warn(`StorageManager: Failed to parse data for key "${key}"`, error)
      return defaultValue
    }
  }

  /**
   * Serializes and stores data to localStorage.
   *
   * @param key - The storage key to use
   * @param value - The value to store (will be JSON serialized)
   * @returns True if storage succeeded, false otherwise
   *
   * @example
   * ```ts
   * StorageManager.set('bullet-editor-enemies', enemies)
   * ```
   */
  static set<T>(key: string, value: T): boolean {
    try {
      localStorage.setItem(key, JSON.stringify(value))
      return true
    } catch (error) {
      console.error(`StorageManager: Failed to store data for key "${key}"`, error)
      return false
    }
  }

  /**
   * Removes an item from localStorage.
   *
   * @param key - The storage key to remove
   * @returns True if removal succeeded, false otherwise
   */
  static remove(key: string): boolean {
    try {
      localStorage.removeItem(key)
      return true
    } catch (error) {
      console.error(`StorageManager: Failed to remove key "${key}"`, error)
      return false
    }
  }

  /**
   * Checks if a key exists in localStorage.
   *
   * @param key - The storage key to check
   * @returns True if the key exists
   */
  static exists(key: string): boolean {
    return localStorage.getItem(key) !== null
  }

  /**
   * Retrieves project-scoped data from localStorage.
   *
   * @param baseName - The base name for the storage key (e.g., 'timelines')
   * @param projectId - The project ID to scope to
   * @param defaultValue - Value to return if key doesn't exist or parsing fails
   * @returns The parsed data or the default value
   *
   * @example
   * ```ts
   * const timelines = StorageManager.getForProject<Timeline[]>('timelines', projectId, [])
   * ```
   */
  static getForProject<T>(baseName: string, projectId: string, defaultValue: T): T {
    const key = `${STORAGE_PREFIX}-${baseName}-${projectId}`
    return this.get(key, defaultValue)
  }

  /**
   * Stores project-scoped data to localStorage.
   *
   * @param baseName - The base name for the storage key (e.g., 'timelines')
   * @param projectId - The project ID to scope to
   * @param value - The value to store
   * @returns True if storage succeeded, false otherwise
   *
   * @example
   * ```ts
   * StorageManager.setForProject('timelines', projectId, timelines)
   * ```
   */
  static setForProject<T>(baseName: string, projectId: string, value: T): boolean {
    const key = `${STORAGE_PREFIX}-${baseName}-${projectId}`
    return this.set(key, value)
  }

  /**
   * Removes project-scoped data from localStorage.
   *
   * @param baseName - The base name for the storage key
   * @param projectId - The project ID to scope to
   * @returns True if removal succeeded, false otherwise
   */
  static removeForProject(baseName: string, projectId: string): boolean {
    const key = `${STORAGE_PREFIX}-${baseName}-${projectId}`
    return this.remove(key)
  }

  /**
   * Gets all keys that match a pattern.
   *
   * @param pattern - The pattern to match (supports * wildcard)
   * @returns Array of matching keys
   *
   * @example
   * ```ts
   * // Get all project-scoped timeline keys
   * const keys = StorageManager.getKeysMatching('bullet-editor-timelines-*')
   * ```
   */
  static getKeysMatching(pattern: string): string[] {
    const keys: string[] = []
    const regex = new RegExp('^' + pattern.replace(/\*/g, '.*') + '$')

    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i)
      if (key && regex.test(key)) {
        keys.push(key)
      }
    }

    return keys
  }

  /**
   * Clears all bullet editor data from localStorage.
   *
   * @param confirmClear - Must be true to actually clear (safety check)
   * @returns Number of keys removed
   */
  static clearAll(confirmClear: boolean = false): number {
    if (!confirmClear) {
      console.warn('StorageManager: clearAll() called without confirmation')
      return 0
    }

    const keys = this.getKeysMatching(`${STORAGE_PREFIX}*`)
    let removed = 0

    for (const key of keys) {
      if (this.remove(key)) {
        removed++
      }
    }

    return removed
  }

  /**
   * Exports all bullet editor data as a JSON object.
   *
   * @returns Object containing all stored data
   */
  static exportAll(): Record<string, unknown> {
    const data: Record<string, unknown> = {}
    const keys = this.getKeysMatching(`${STORAGE_PREFIX}*`)

    for (const key of keys) {
      data[key] = this.get(key, null)
    }

    return data
  }

  /**
   * Imports data from a previously exported object.
   *
   * @param data - The data object to import
   * @param merge - If true, merges with existing data; if false, replaces
   * @returns Number of keys imported
   */
  static importAll(data: Record<string, unknown>, merge: boolean = false): number {
    if (!merge) {
      this.clearAll(true)
    }

    let imported = 0

    for (const [key, value] of Object.entries(data)) {
      if (key.startsWith(STORAGE_PREFIX) && this.set(key, value)) {
        imported++
      }
    }

    return imported
  }

  /**
   * Gets the approximate size of stored data in bytes.
   *
   * @param key - Optional specific key to check; if not provided, checks all
   * @returns Approximate size in bytes
   */
  static getStorageSize(key?: string): number {
    if (key) {
      const data = localStorage.getItem(key)
      return data ? new Blob([data]).size : 0
    }

    let totalSize = 0
    const keys = this.getKeysMatching(`${STORAGE_PREFIX}*`)

    for (const k of keys) {
      const data = localStorage.getItem(k)
      if (data) {
        totalSize += new Blob([data]).size
      }
    }

    return totalSize
  }
}

export default StorageManager
