import type { Migration } from 'kysely'

import { migration001Initial } from './001_initial'
import { migration002Assets } from './002_assets'
import { migration003Patterns } from './003_patterns'
import { migration004ProjectSettings } from './004_project_settings'

/**
 * All migrations in order of execution.
 * Each key is the migration name, value is the migration object.
 */
const migrations: Record<string, Migration> = {
  '001_initial': migration001Initial,
  '002_assets': migration002Assets,
  '003_patterns': migration003Patterns,
  '004_project_settings': migration004ProjectSettings,
}

/**
 * Returns all migrations in the order they should be executed.
 * Migrations are sorted by their key names to ensure consistent ordering.
 */
export function getMigrations(): Record<string, Migration> {
  return migrations
}

export { migration001Initial, migration002Assets, migration003Patterns, migration004ProjectSettings }
