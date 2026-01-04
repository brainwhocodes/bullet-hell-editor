import { type Migration, sql } from 'kysely'

export const migration001Initial: Migration = {
  async up(db): Promise<void> {
    await db.schema
      .createTable('projects')
      .ifNotExists()
      .addColumn('id', 'text', (col) => col.primaryKey())
      .addColumn('name', 'text', (col) => col.notNull())
      .addColumn('path', 'text', (col) => col.notNull())
      .addColumn('created_at', 'integer', (col) => col.notNull())
      .addColumn('updated_at', 'integer', (col) => col.notNull())
      .execute()
  },

  async down(db): Promise<void> {
    await db.schema.dropTable('projects').ifExists().execute()
  },
}
