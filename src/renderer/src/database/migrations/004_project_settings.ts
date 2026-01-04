/**
 * Migration 004: Project Settings table.
 *
 * Creates the project_settings table for storing per-project game settings
 * in the database rather than localStorage for proper persistence.
 *
 * @module database/migrations/004_project_settings
 */

import { type Migration, sql } from 'kysely'

export const migration004ProjectSettings: Migration = {
  async up(db): Promise<void> {
    await db.schema
      .createTable('project_settings')
      .ifNotExists()
      .addColumn('id', 'text', (col) => col.primaryKey())
      .addColumn('project_id', 'text', (col) =>
        col.notNull().references('projects.id').onDelete('cascade')
      )
      .addColumn('title', 'text', (col) => col.notNull())
      .addColumn('width', 'integer', (col) => col.notNull().defaultTo(480))
      .addColumn('height', 'integer', (col) => col.notNull().defaultTo(640))
      .addColumn('target_fps', 'integer', (col) => col.notNull().defaultTo(60))
      .addColumn('fullscreen', 'integer', (col) => col.notNull().defaultTo(0))
      .addColumn('vsync', 'integer', (col) => col.notNull().defaultTo(1))
      .addColumn('starting_lives', 'integer', (col) => col.notNull().defaultTo(3))
      .addColumn('continues', 'integer', (col) => col.notNull().defaultTo(3))
      .addColumn('difficulties', 'text', (col) => col.notNull())
      .addColumn('default_difficulty', 'text', (col) => col.notNull().defaultTo('normal'))
      .addColumn('created_at', 'integer', (col) => col.notNull())
      .addColumn('updated_at', 'integer', (col) => col.notNull())
      .execute()

    // Create unique index on project_id (one settings per project)
    await db.schema
      .createIndex('idx_project_settings_project_id')
      .on('project_settings')
      .column('project_id')
      .unique()
      .execute()
  },

  async down(db): Promise<void> {
    await db.schema.dropIndex('idx_project_settings_project_id').ifExists().execute()
    await db.schema.dropTable('project_settings').ifExists().execute()
  },
}
