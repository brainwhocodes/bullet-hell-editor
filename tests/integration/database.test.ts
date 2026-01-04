import { describe, it, expect, beforeAll, afterAll, beforeEach, afterEach } from 'vitest'
import { DatabaseConnection, closeDatabase } from '@renderer/src/database/connection'

describe('Database Integration Tests', () => {
  describe('DatabaseConnection initialization', () => {
    afterEach(async () => {
      await DatabaseConnection.resetInstance()
    })

    it('should initialize with in-memory database', async () => {
      const connection = await DatabaseConnection.getInstance(':memory:')

      expect(connection).toBeDefined()
      expect(connection.isConnected()).toBe(true)
    })

    it('should return the same instance on subsequent calls', async () => {
      const connection1 = await DatabaseConnection.getInstance(':memory:')
      const connection2 = await DatabaseConnection.getInstance(':memory:')

      expect(connection1).toBe(connection2)
    })

    it('should provide access to the database via getDb()', async () => {
      const connection = await DatabaseConnection.getInstance(':memory:')
      const db = connection.getDb()

      expect(db).toBeDefined()
    })
  })

  describe('Database migrations', () => {
    afterEach(async () => {
      await DatabaseConnection.resetInstance()
    })

    it('should run migrations successfully on initialization', async () => {
      const connection = await DatabaseConnection.getInstance(':memory:')
      const db = connection.getDb()

      // Verify the projects table exists by querying it
      const result = await db
        .selectFrom('projects' as any)
        .selectAll()
        .execute()

      expect(Array.isArray(result)).toBe(true)
      expect(result.length).toBe(0)
    })

    it('should create projects table with correct columns', async () => {
      const connection = await DatabaseConnection.getInstance(':memory:')
      const db = connection.getDb()

      // Insert a test project to verify all columns exist
      const now = Date.now()
      await db
        .insertInto('projects' as any)
        .values({
          id: 'test-id',
          name: 'Test Project',
          path: '/test/path',
          created_at: now,
          updated_at: now,
        })
        .execute()

      const projects = await db
        .selectFrom('projects' as any)
        .selectAll()
        .execute()

      expect(projects.length).toBe(1)
      expect(projects[0]).toMatchObject({
        id: 'test-id',
        name: 'Test Project',
        path: '/test/path',
        created_at: now,
        updated_at: now,
      })
    })
  })

  describe('CRUD operations on projects table', () => {
    let connection: DatabaseConnection

    beforeEach(async () => {
      await DatabaseConnection.resetInstance()
      connection = await DatabaseConnection.getInstance(':memory:')
    })

    afterEach(async () => {
      await DatabaseConnection.resetInstance()
    })

    it('should insert a project', async () => {
      const db = connection.getDb()
      const now = Date.now()

      const result = await db
        .insertInto('projects' as any)
        .values({
          id: 'project-1',
          name: 'My Game Project',
          path: '/games/my-project',
          created_at: now,
          updated_at: now,
        })
        .execute()

      expect(result).toBeDefined()
      expect(result.length).toBe(1)
    })

    it('should select a project by id', async () => {
      const db = connection.getDb()
      const now = Date.now()

      // Insert first
      await db
        .insertInto('projects' as any)
        .values({
          id: 'project-2',
          name: 'Another Project',
          path: '/games/another',
          created_at: now,
          updated_at: now,
        })
        .execute()

      // Select by id
      const project = await db
        .selectFrom('projects' as any)
        .selectAll()
        .where('id', '=', 'project-2')
        .executeTakeFirst()

      expect(project).toBeDefined()
      expect(project?.name).toBe('Another Project')
      expect(project?.path).toBe('/games/another')
    })

    it('should select all projects', async () => {
      const db = connection.getDb()
      const now = Date.now()

      // Insert multiple projects
      await db
        .insertInto('projects' as any)
        .values([
          { id: 'p1', name: 'Project 1', path: '/path/1', created_at: now, updated_at: now },
          { id: 'p2', name: 'Project 2', path: '/path/2', created_at: now, updated_at: now },
          { id: 'p3', name: 'Project 3', path: '/path/3', created_at: now, updated_at: now },
        ])
        .execute()

      const projects = await db
        .selectFrom('projects' as any)
        .selectAll()
        .execute()

      expect(projects.length).toBe(3)
    })

    it('should update a project', async () => {
      const db = connection.getDb()
      const createdAt = Date.now()

      // Insert first
      await db
        .insertInto('projects' as any)
        .values({
          id: 'project-update',
          name: 'Original Name',
          path: '/original/path',
          created_at: createdAt,
          updated_at: createdAt,
        })
        .execute()

      // Update the project
      const newUpdatedAt = Date.now() + 1000
      await db
        .updateTable('projects' as any)
        .set({
          name: 'Updated Name',
          path: '/updated/path',
          updated_at: newUpdatedAt,
        })
        .where('id', '=', 'project-update')
        .execute()

      // Verify update
      const project = await db
        .selectFrom('projects' as any)
        .selectAll()
        .where('id', '=', 'project-update')
        .executeTakeFirst()

      expect(project?.name).toBe('Updated Name')
      expect(project?.path).toBe('/updated/path')
      expect(project?.updated_at).toBe(newUpdatedAt)
      expect(project?.created_at).toBe(createdAt)
    })

    it('should delete a project', async () => {
      const db = connection.getDb()
      const now = Date.now()

      // Insert first
      await db
        .insertInto('projects' as any)
        .values({
          id: 'project-delete',
          name: 'To Be Deleted',
          path: '/delete/me',
          created_at: now,
          updated_at: now,
        })
        .execute()

      // Verify it exists
      let project = await db
        .selectFrom('projects' as any)
        .selectAll()
        .where('id', '=', 'project-delete')
        .executeTakeFirst()

      expect(project).toBeDefined()

      // Delete the project
      await db
        .deleteFrom('projects' as any)
        .where('id', '=', 'project-delete')
        .execute()

      // Verify deletion
      project = await db
        .selectFrom('projects' as any)
        .selectAll()
        .where('id', '=', 'project-delete')
        .executeTakeFirst()

      expect(project).toBeUndefined()
    })

    it('should perform complete CRUD cycle', async () => {
      const db = connection.getDb()
      const projectId = 'crud-test-project'
      const now = Date.now()

      // CREATE
      await db
        .insertInto('projects' as any)
        .values({
          id: projectId,
          name: 'CRUD Test',
          path: '/crud/test',
          created_at: now,
          updated_at: now,
        })
        .execute()

      // READ
      let project = await db
        .selectFrom('projects' as any)
        .selectAll()
        .where('id', '=', projectId)
        .executeTakeFirst()

      expect(project?.name).toBe('CRUD Test')

      // UPDATE
      await db
        .updateTable('projects' as any)
        .set({ name: 'CRUD Test Updated' })
        .where('id', '=', projectId)
        .execute()

      project = await db
        .selectFrom('projects' as any)
        .selectAll()
        .where('id', '=', projectId)
        .executeTakeFirst()

      expect(project?.name).toBe('CRUD Test Updated')

      // DELETE
      await db
        .deleteFrom('projects' as any)
        .where('id', '=', projectId)
        .execute()

      project = await db
        .selectFrom('projects' as any)
        .selectAll()
        .where('id', '=', projectId)
        .executeTakeFirst()

      expect(project).toBeUndefined()
    })
  })

  describe('Database connection lifecycle', () => {
    afterEach(async () => {
      await DatabaseConnection.resetInstance()
    })

    it('should close the database connection', async () => {
      const connection = await DatabaseConnection.getInstance(':memory:')

      expect(connection.isConnected()).toBe(true)

      await connection.close()

      expect(connection.isConnected()).toBe(false)
    })

    it('should reopen database after closing', async () => {
      // First connection
      let connection = await DatabaseConnection.getInstance(':memory:')
      const db = connection.getDb()
      const now = Date.now()

      // Insert data
      await db
        .insertInto('projects' as any)
        .values({
          id: 'reopen-test',
          name: 'Reopen Test',
          path: '/reopen/test',
          created_at: now,
          updated_at: now,
        })
        .execute()

      // Close and reset
      await DatabaseConnection.resetInstance()

      // Reopen (new in-memory db, so data won't persist)
      connection = await DatabaseConnection.getInstance(':memory:')

      expect(connection.isConnected()).toBe(true)

      // Verify new database is empty (in-memory dbs don't persist)
      const projects = await connection.getDb()
        .selectFrom('projects' as any)
        .selectAll()
        .execute()

      expect(projects.length).toBe(0)
    })

    it('should use closeDatabase convenience function', async () => {
      await DatabaseConnection.getInstance(':memory:')

      await closeDatabase()

      // After closeDatabase, getInstance should create a new instance
      const newConnection = await DatabaseConnection.getInstance(':memory:')
      expect(newConnection.isConnected()).toBe(true)
    })

    it('should throw error when getDb called before initialization', async () => {
      // Reset to ensure no instance exists
      await DatabaseConnection.resetInstance()

      // Create a new instance without initializing
      // This is tricky since getInstance auto-initializes
      // So we test by closing and then trying to use getDb
      const connection = await DatabaseConnection.getInstance(':memory:')
      await connection.close()

      expect(() => connection.getDb()).toThrow()
    })

    it('should handle multiple reset calls gracefully', async () => {
      await DatabaseConnection.getInstance(':memory:')

      // Multiple resets should not throw
      await DatabaseConnection.resetInstance()
      await DatabaseConnection.resetInstance()
      await DatabaseConnection.resetInstance()

      // Should still be able to get a new instance
      const connection = await DatabaseConnection.getInstance(':memory:')
      expect(connection.isConnected()).toBe(true)
    })
  })
})
