import { type Migration, sql } from 'kysely'

export const migration002Assets: Migration = {
  async up(db): Promise<void> {
    await db.schema
      .createTable('assets')
      .ifNotExists()
      .addColumn('id', 'text', (col) => col.primaryKey())
      .addColumn('project_id', 'text', (col) => col.notNull().references('projects.id'))
      .addColumn('name', 'text', (col) => col.notNull())
      .addColumn('type', 'text', (col) => col.notNull())
      .addColumn('path', 'text', (col) => col.notNull())
      .addColumn('metadata', 'text')
      .addColumn('tags', 'text')
      .addColumn('created_at', 'integer', (col) => col.notNull())
      .execute()
  },

  async down(db): Promise<void> {
    await db.schema.dropTable('assets').ifExists().execute()
  },
}
