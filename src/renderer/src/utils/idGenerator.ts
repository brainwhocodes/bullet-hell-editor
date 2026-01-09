/**
 * Centralized ID generation utilities.
 *
 * Provides consistent, unique ID generation across the codebase with
 * multiple strategies for different use cases.
 *
 * @module utils/idGenerator
 *
 * @example
 * ```ts
 * // Standard UUID for database entities
 * const entityId = generateId()
 *
 * // Short ID for UI elements
 * const shortId = generateShortId()
 *
 * // Prefixed ID for categorized items
 * const enemyId = generatePrefixedId('enemy')
 * ```
 */

/**
 * Generates a standard UUID v4.
 *
 * Uses crypto.randomUUID() for cryptographically secure IDs.
 * This is the recommended method for entity IDs that need to be unique
 * across sessions and potentially shared between users.
 *
 * @returns A UUID v4 string (e.g., '123e4567-e89b-12d3-a456-426614174000')
 *
 * @example
 * ```ts
 * const id = generateId() // '550e8400-e29b-41d4-a716-446655440000'
 * ```
 */
export function generateId(): string {
  return crypto.randomUUID()
}

/**
 * Generates a short, time-based ID.
 *
 * Creates a compact ID using the current timestamp in base36 with a
 * random suffix. Suitable for temporary IDs or when shorter strings
 * are preferred.
 *
 * Note: These IDs are NOT guaranteed to be unique across multiple
 * rapid calls. Use generateId() when uniqueness is critical.
 *
 * @returns A short alphanumeric string (e.g., 'lq2z8x4k')
 *
 * @example
 * ```ts
 * const shortId = generateShortId() // 'lq2z8x4k'
 * ```
 */
export function generateShortId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substring(2, 6)
}

/**
 * Generates a prefixed ID for categorized entities.
 *
 * Combines a human-readable prefix with a unique ID for easier
 * identification and debugging.
 *
 * @param prefix - The category prefix (e.g., 'enemy', 'pattern', 'level')
 * @returns A prefixed UUID string (e.g., 'enemy_550e8400-e29b-41d4')
 *
 * @example
 * ```ts
 * const enemyId = generatePrefixedId('enemy') // 'enemy_550e8400-e29b-41d4-a716-446655440000'
 * const patternId = generatePrefixedId('pattern') // 'pattern_123e4567-e89b-12d3-a456-426614174000'
 * ```
 */
export function generatePrefixedId(prefix: string): string {
  return `${prefix}_${generateId()}`
}

/**
 * Generates a sequential ID with a prefix.
 *
 * Creates IDs in a predictable sequence for ordered items.
 * Note: The counter resets when the page is reloaded.
 *
 * @param prefix - The category prefix
 * @returns A prefixed sequential ID (e.g., 'wave_001', 'wave_002')
 *
 * @example
 * ```ts
 * const waveId1 = generateSequentialId('wave') // 'wave_001'
 * const waveId2 = generateSequentialId('wave') // 'wave_002'
 * ```
 */
const sequenceCounters = new Map<string, number>()

export function generateSequentialId(prefix: string): string {
  const currentCount = sequenceCounters.get(prefix) ?? 0
  const nextCount = currentCount + 1
  sequenceCounters.set(prefix, nextCount)
  return `${prefix}_${nextCount.toString().padStart(3, '0')}`
}

/**
 * Resets the sequence counter for a specific prefix.
 *
 * @param prefix - The category prefix to reset
 */
export function resetSequentialCounter(prefix: string): void {
  sequenceCounters.delete(prefix)
}

/**
 * Resets all sequence counters.
 */
export function resetAllSequentialCounters(): void {
  sequenceCounters.clear()
}

/**
 * Validates if a string is a valid UUID v4.
 *
 * @param id - The string to validate
 * @returns True if the string is a valid UUID v4
 *
 * @example
 * ```ts
 * isValidUUID('550e8400-e29b-41d4-a716-446655440000') // true
 * isValidUUID('not-a-uuid') // false
 * ```
 */
export function isValidUUID(id: string): boolean {
  const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i
  return uuidRegex.test(id)
}

/**
 * Extracts the prefix from a prefixed ID.
 *
 * @param id - The prefixed ID (e.g., 'enemy_550e8400-e29b-41d4')
 * @returns The prefix or null if no prefix found
 *
 * @example
 * ```ts
 * getIdPrefix('enemy_550e8400-e29b-41d4') // 'enemy'
 * getIdPrefix('550e8400-e29b-41d4') // null
 * ```
 */
export function getIdPrefix(id: string): string | null {
  const underscoreIndex = id.indexOf('_')
  if (underscoreIndex === -1) {
    return null
  }
  return id.substring(0, underscoreIndex)
}

/**
 * Creates a unique ID generator with a specific prefix.
 *
 * Returns a factory function that generates IDs with the same prefix.
 * Useful for creating entity-specific ID generators.
 *
 * @param prefix - The category prefix
 * @returns A function that generates prefixed IDs
 *
 * @example
 * ```ts
 * const createEnemyId = createIdGenerator('enemy')
 * const id1 = createEnemyId() // 'enemy_550e8400-e29b-41d4'
 * const id2 = createEnemyId() // 'enemy_123e4567-e89b-12d3'
 * ```
 */
export function createIdGenerator(prefix: string): () => string {
  return () => generatePrefixedId(prefix)
}

export default generateId
