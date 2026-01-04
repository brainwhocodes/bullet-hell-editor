import { type Migration, sql } from 'kysely'

export const migration003Patterns: Migration = {
  async up(db): Promise<void> {
    await db.schema
      .createTable('patterns')
      .ifNotExists()
      .addColumn('id', 'text', (col) => col.primaryKey())
      .addColumn('project_id', 'text', (col) => col.notNull().references('projects.id'))
      .addColumn('name', 'text', (col) => col.notNull())
      .addColumn('data', 'text', (col) => col.notNull())
      .addColumn('created_at', 'integer', (col) => col.notNull())
      .addColumn('updated_at', 'integer', (col) => col.notNull())
      .execute()
  },

  async down(db): Promise<void> {
    await db.schema.dropTable('patterns').ifExists().execute()
  },
}
