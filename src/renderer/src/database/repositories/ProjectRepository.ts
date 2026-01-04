/**
 * Project Repository for database operations.
 *
 * This module provides a repository pattern implementation for managing
 * Project entities in the database. It handles all CRUD operations and
 * provides type-safe interfaces for creating and updating projects.
 *
 * @module database/repositories/ProjectRepository
 */

import { DatabaseConnection } from '../connection'
import type { Database } from '../schema'
import type { Kysely } from 'kysely'

/**
 * Represents a full Project entity with all fields.
 * This is the shape of data returned from database queries.
 */
export interface Project {
  /**
   * Unique identifier for the project (UUID).
   */
  id: string

  /**
   * Human-readable name of the project.
   */
  name: string

  /**
   * File system path where the project is stored.
   */
  path: string

  /**
   * Unix timestamp (milliseconds) when the project was created.
   */
  created_at: number

  /**
   * Unix timestamp (milliseconds) when the project was last updated.
   */
  updated_at: number
}

/**
 * Input type for creating a new project.
 * Only requires name and path; id and timestamps are auto-generated.
 */
export interface CreateProjectInput {
  /**
   * Human-readable name for the new project.
   */
  name: string

  /**
   * File system path where the project will be stored.
   */
  path: string
}

/**
 * Input type for updating an existing project.
 * All fields are optional; only provided fields will be updated.
 */
export interface UpdateProjectInput {
  /**
   * New name for the project.
   */
  name?: string

  /**
   * New file system path for the project.
   */
  path?: string
}

/**
 * Default limit for recent projects query.
 */
const DEFAULT_RECENT_LIMIT = 10

/**
 * Repository class for managing Project entities in the database.
 *
 * Provides CRUD operations and additional query methods for projects.
 * Uses the singleton DatabaseConnection to access the database.
 *
 * @example
 * ```typescript
 * const repository = new ProjectRepository();
 *
 * // Create a new project
 * const project = await repository.create({
 *   name: 'My Game',
 *   path: '/path/to/project'
 * });
 *
 * // Find all projects
 * const projects = await repository.findAll();
 *
 * // Update a project
 * const updated = await repository.update(project.id, { name: 'New Name' });
 *
 * // Delete a project
 * await repository.delete(project.id);
 * ```
 */
export class ProjectRepository {
  /**
   * Gets the Kysely database instance.
   *
   * @returns Promise resolving to the database instance.
   */
  private async getDb(): Promise<Kysely<Database>> {
    const connection = await DatabaseConnection.getInstance()
    return connection.getDb()
  }

  /**
   * Creates a new project in the database.
   *
   * Generates a UUID for the project id and sets created_at and updated_at
   * timestamps to the current time.
   *
   * @param input - The project creation input containing name and path.
   * @returns Promise resolving to the created Project entity.
   *
   * @example
   * ```typescript
   * const project = await repository.create({
   *   name: 'Bullet Storm',
   *   path: '/users/dev/games/bullet-storm'
   * });
   * console.log(project.id); // Generated UUID
   * console.log(project.created_at); // Current timestamp
   * ```
   */
  async create(input: CreateProjectInput): Promise<Project> {
    const db = await this.getDb()

    const id = crypto.randomUUID()
    const now = Date.now()

    const projectData = {
      id,
      name: input.name,
      path: input.path,
      created_at: now,
      updated_at: now,
    }

    await db.insertInto('project').values(projectData).execute()

    return projectData
  }

  /**
   * Finds a project by its unique identifier.
   *
   * @param id - The UUID of the project to find.
   * @returns Promise resolving to the Project if found, or null if not found.
   *
   * @example
   * ```typescript
   * const project = await repository.findById('uuid-123');
   * if (project) {
   *   console.log(project.name);
   * } else {
   *   console.log('Project not found');
   * }
   * ```
   */
  async findById(id: string): Promise<Project | null> {
    const db = await this.getDb()

    const result = await db
      .selectFrom('project')
      .selectAll()
      .where('id', '=', id)
      .executeTakeFirst()

    return result ?? null
  }

  /**
   * Retrieves all projects from the database.
   *
   * Projects are returned in no guaranteed order. Use findRecent() if you
   * need projects ordered by last update time.
   *
   * @returns Promise resolving to an array of all Project entities.
   *
   * @example
   * ```typescript
   * const allProjects = await repository.findAll();
   * console.log(`Found ${allProjects.length} projects`);
   * ```
   */
  async findAll(): Promise<Project[]> {
    const db = await this.getDb()

    const results = await db.selectFrom('project').selectAll().execute()

    return results
  }

  /**
   * Updates an existing project with the provided changes.
   *
   * Automatically updates the updated_at timestamp to the current time.
   * Only the fields provided in the updates object will be modified.
   *
   * @param id - The UUID of the project to update.
   * @param updates - Object containing the fields to update.
   * @returns Promise resolving to the updated Project entity.
   * @throws Error if the project with the given id is not found.
   *
   * @example
   * ```typescript
   * // Update just the name
   * const updated = await repository.update('uuid-123', { name: 'New Name' });
   *
   * // Update multiple fields
   * const updated = await repository.update('uuid-123', {
   *   name: 'New Name',
   *   path: '/new/path'
   * });
   * ```
   */
  async update(id: string, updates: UpdateProjectInput): Promise<Project> {
    const db = await this.getDb()

    const now = Date.now()

    // Build the update object with only provided fields
    const updateData: Record<string, unknown> = {
      updated_at: now,
    }

    if (updates.name !== undefined) {
      updateData.name = updates.name
    }

    if (updates.path !== undefined) {
      updateData.path = updates.path
    }

    const result = await db
      .updateTable('project')
      .set(updateData)
      .where('id', '=', id)
      .executeTakeFirst()

    if (result.numUpdatedRows === BigInt(0)) {
      throw new Error(`Project with id "${id}" not found`)
    }

    // Fetch and return the updated project
    const updatedProject = await this.findById(id)

    if (!updatedProject) {
      throw new Error(`Failed to retrieve updated project with id "${id}"`)
    }

    return updatedProject
  }

  /**
   * Deletes a project from the database.
   *
   * @param id - The UUID of the project to delete.
   * @returns Promise that resolves when the deletion is complete.
   * @throws Error if the project with the given id is not found.
   *
   * @example
   * ```typescript
   * await repository.delete('uuid-123');
   * console.log('Project deleted');
   * ```
   */
  async delete(id: string): Promise<void> {
    const db = await this.getDb()

    const result = await db
      .deleteFrom('project')
      .where('id', '=', id)
      .executeTakeFirst()

    if (result.numDeletedRows === BigInt(0)) {
      throw new Error(`Project with id "${id}" not found`)
    }
  }

  /**
   * Retrieves the most recently updated projects.
   *
   * Projects are ordered by updated_at timestamp in descending order,
   * so the most recently modified projects appear first.
   *
   * @param limit - Maximum number of projects to return. Defaults to 10.
   * @returns Promise resolving to an array of the most recently updated projects.
   *
   * @example
   * ```typescript
   * // Get the 5 most recently updated projects
   * const recent = await repository.findRecent(5);
   *
   * // Get the default number (10) of recent projects
   * const recent = await repository.findRecent();
   * ```
   */
  async findRecent(limit: number = DEFAULT_RECENT_LIMIT): Promise<Project[]> {
    const db = await this.getDb()

    const results = await db
      .selectFrom('project')
      .selectAll()
      .orderBy('updated_at', 'desc')
      .limit(limit)
      .execute()

    return results
  }
}
