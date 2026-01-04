/**
 * Database schema definitions for the bullet hell game editor.
 *
 * This module defines TypeScript interfaces that map to SQLite database tables
 * using Kysely's type utilities for proper type safety and inference.
 *
 * @module database/schema
 */

import type { ColumnType, Generated } from 'kysely';

/**
 * Represents a Unix timestamp stored as INTEGER in SQLite.
 * - Select/Update: returns a number (Unix timestamp in milliseconds or seconds)
 * - Insert: accepts a number
 */
type Timestamp = ColumnType<number, number, number>;

/**
 * Represents a timestamp that is automatically generated on insert.
 * - Select: returns a number
 * - Insert: optional (defaults to current timestamp)
 * - Update: accepts a number
 */
type CreatedAt = ColumnType<number, number | undefined, number>;

/**
 * Represents a timestamp that should be updated on every modification.
 * - Select: returns a number
 * - Insert: optional (defaults to current timestamp)
 * - Update: accepts a number
 */
type UpdatedAt = ColumnType<number, number | undefined, number>;

/**
 * Project table schema.
 *
 * Represents a bullet hell game project in the editor.
 * Each project has a unique identifier, name, file system path,
 * and timestamps for creation and last modification.
 *
 * SQLite column types:
 * - id: TEXT (Primary Key)
 * - name: TEXT
 * - path: TEXT
 * - created_at: INTEGER (Unix timestamp)
 * - updated_at: INTEGER (Unix timestamp)
 *
 * @example
 * ```typescript
 * // Inserting a new project
 * await db.insertInto('project')
 *   .values({
 *     id: 'uuid-here',
 *     name: 'My Bullet Hell Game',
 *     path: '/path/to/project',
 *     created_at: Date.now(),
 *     updated_at: Date.now(),
 *   })
 *   .execute();
 * ```
 */
export interface ProjectTable {
  /**
   * Unique identifier for the project.
   * TEXT type in SQLite, typically a UUID.
   */
  id: string;

  /**
   * Human-readable name of the project.
   * TEXT type in SQLite.
   */
  name: string;

  /**
   * File system path where the project is stored.
   * TEXT type in SQLite.
   */
  path: string;

  /**
   * Unix timestamp when the project was created.
   * INTEGER type in SQLite.
   * Optional on insert (can default to current time).
   */
  created_at: CreatedAt;

  /**
   * Unix timestamp when the project was last updated.
   * INTEGER type in SQLite.
   * Optional on insert (can default to current time).
   */
  updated_at: UpdatedAt;
}

/**
 * Main database interface for Kysely.
 *
 * Maps table names to their corresponding TypeScript interfaces.
 * This interface is used to create a type-safe Kysely database instance.
 *
 * @example
 * ```typescript
 * import { Kysely, SqliteDialect } from 'kysely';
 * import type { Database } from './schema';
 *
 * const db = new Kysely<Database>({
 *   dialect: new SqliteDialect({
 *     database: async () => new SQLite(':memory:'),
 *   }),
 * });
 *
 * // Type-safe queries
 * const projects = await db
 *   .selectFrom('project')
 *   .selectAll()
 *   .execute();
 * ```
 */
export interface Database {
  /**
   * The project table containing all bullet hell game projects.
   */
  project: ProjectTable;
}
