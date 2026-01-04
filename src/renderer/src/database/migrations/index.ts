import type { Migration } from 'kysely'

import { migration001Initial } from './001_initial'

/**
 * All migrations in order of execution.
 * Each key is the migration name, value is the migration object.
 */
const migrations: Record<string, Migration> = {
  '001_initial': migration001Initial,
}

/**
 * Returns all migrations in the order they should be executed.
 * Migrations are sorted by their key names to ensure consistent ordering.
 */
export function getMigrations(): Record<string, Migration> {
  return migrations
}

export { migration001Initial }
