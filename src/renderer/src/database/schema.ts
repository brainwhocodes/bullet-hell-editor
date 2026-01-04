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
 * Asset table schema.
 *
 * Represents an asset (sprite, audio, shader) belonging to a project.
 * Assets are linked to projects via project_id foreign key.
 *
 * SQLite column types:
 * - id: TEXT (Primary Key)
 * - project_id: TEXT (Foreign Key -> projects.id)
 * - name: TEXT
 * - type: TEXT ('sprite' | 'audio' | 'shader')
 * - path: TEXT
 * - metadata: TEXT (nullable, JSON string)
 * - tags: TEXT (nullable, JSON array string)
 * - created_at: INTEGER (Unix timestamp)
 *
 * @example
 * ```typescript
 * // Inserting a new asset
 * await db.insertInto('assets')
 *   .values({
 *     id: 'uuid-here',
 *     project_id: 'project-uuid',
 *     name: 'player_sprite',
 *     type: 'sprite',
 *     path: '/assets/sprites/player.png',
 *     metadata: JSON.stringify({ width: 64, height: 64 }),
 *     tags: JSON.stringify(['player', 'character']),
 *     created_at: Date.now(),
 *   })
 *   .execute();
 * ```
 */
export interface AssetTable {
  /**
   * Unique identifier for the asset.
   * TEXT type in SQLite, typically a UUID.
   */
  id: string;

  /**
   * Reference to the project this asset belongs to.
   * TEXT type in SQLite, foreign key to projects.id.
   */
  project_id: string;

  /**
   * Human-readable name of the asset.
   * TEXT type in SQLite.
   */
  name: string;

  /**
   * Type of the asset.
   * TEXT type in SQLite.
   * Valid values: 'sprite', 'audio', 'shader'.
   */
  type: 'sprite' | 'audio' | 'shader';

  /**
   * File system path to the asset file.
   * TEXT type in SQLite.
   */
  path: string;

  /**
   * Optional JSON metadata for the asset.
   * TEXT type in SQLite, nullable.
   * Store as JSON.stringify() and parse with JSON.parse().
   */
  metadata: string | null;

  /**
   * Optional JSON array of tags for categorization.
   * TEXT type in SQLite, nullable.
   * Store as JSON.stringify() and parse with JSON.parse().
   */
  tags: string | null;

  /**
   * Unix timestamp when the asset was created.
   * INTEGER type in SQLite.
   */
  created_at: number;
}

/**
 * Pattern table schema.
 *
 * Represents a bullet pattern definition belonging to a project.
 * Patterns are linked to projects via project_id foreign key.
 *
 * SQLite column types:
 * - id: TEXT (Primary Key)
 * - project_id: TEXT (Foreign Key -> projects.id)
 * - name: TEXT
 * - data: TEXT (JSON pattern definition)
 * - created_at: INTEGER (Unix timestamp)
 * - updated_at: INTEGER (Unix timestamp)
 *
 * @example
 * ```typescript
 * // Inserting a new pattern
 * await db.insertInto('patterns')
 *   .values({
 *     id: 'uuid-here',
 *     project_id: 'project-uuid',
 *     name: 'spiral_attack',
 *     data: JSON.stringify({ type: 'spiral', speed: 5, count: 12 }),
 *     created_at: Date.now(),
 *     updated_at: Date.now(),
 *   })
 *   .execute();
 * ```
 */
export interface PatternTable {
  /**
   * Unique identifier for the pattern.
   * TEXT type in SQLite, typically a UUID.
   */
  id: string;

  /**
   * Reference to the project this pattern belongs to.
   * TEXT type in SQLite, foreign key to projects.id.
   */
  project_id: string;

  /**
   * Human-readable name of the pattern.
   * TEXT type in SQLite.
   */
  name: string;

  /**
   * JSON pattern definition.
   * TEXT type in SQLite.
   * Store as JSON.stringify() and parse with JSON.parse().
   */
  data: string;

  /**
   * Unix timestamp when the pattern was created.
   * INTEGER type in SQLite.
   */
  created_at: number;

  /**
   * Unix timestamp when the pattern was last updated.
   * INTEGER type in SQLite.
   */
  updated_at: number;
}

/**
 * Project settings table schema.
 *
 * Stores per-project game settings in the database.
 * Each project can have one settings record.
 *
 * SQLite column types:
 * - id: TEXT (Primary Key)
 * - project_id: TEXT (Foreign Key -> projects.id, unique)
 * - title: TEXT
 * - width: INTEGER
 * - height: INTEGER
 * - target_fps: INTEGER
 * - fullscreen: INTEGER (0 or 1)
 * - vsync: INTEGER (0 or 1)
 * - starting_lives: INTEGER
 * - continues: INTEGER
 * - difficulties: TEXT (JSON array)
 * - default_difficulty: TEXT
 * - created_at: INTEGER (Unix timestamp)
 * - updated_at: INTEGER (Unix timestamp)
 */
export interface ProjectSettingsTable {
  /**
   * Unique identifier for the settings record.
   * TEXT type in SQLite, typically a UUID.
   */
  id: string;

  /**
   * Reference to the project these settings belong to.
   * TEXT type in SQLite, foreign key to projects.id.
   * Unique constraint ensures one settings per project.
   */
  project_id: string;

  /**
   * Game title.
   * TEXT type in SQLite.
   */
  title: string;

  /**
   * Game resolution width.
   * INTEGER type in SQLite.
   */
  width: number;

  /**
   * Game resolution height.
   * INTEGER type in SQLite.
   */
  height: number;

  /**
   * Target frame rate.
   * INTEGER type in SQLite.
   */
  target_fps: number;

  /**
   * Enable fullscreen mode.
   * INTEGER type in SQLite (0 or 1 for boolean).
   */
  fullscreen: number;

  /**
   * Enable VSync.
   * INTEGER type in SQLite (0 or 1 for boolean).
   */
  vsync: number;

  /**
   * Player starting lives.
   * INTEGER type in SQLite.
   */
  starting_lives: number;

  /**
   * Initial continues.
   * INTEGER type in SQLite.
   */
  continues: number;

  /**
   * JSON array of difficulty level definitions.
   * TEXT type in SQLite.
   * Store as JSON.stringify() and parse with JSON.parse().
   */
  difficulties: string;

  /**
   * Default difficulty ID.
   * TEXT type in SQLite.
   */
  default_difficulty: string;

  /**
   * Unix timestamp when the settings were created.
   * INTEGER type in SQLite.
   */
  created_at: number;

  /**
   * Unix timestamp when the settings were last updated.
   * INTEGER type in SQLite.
   */
  updated_at: number;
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

  /**
   * The assets table containing all project assets (sprites, audio, shaders).
   */
  assets: AssetTable;

  /**
   * The patterns table containing all bullet pattern definitions.
   */
  patterns: PatternTable;

  /**
   * The project_settings table containing per-project game settings.
   */
  project_settings: ProjectSettingsTable;
}
