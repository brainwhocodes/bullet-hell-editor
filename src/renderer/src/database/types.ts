/**
 * Database type definitions.
 *
 * This module exports types used throughout the database layer
 * without importing the connection module (which has native dependencies).
 */

/**
 * Represents a full Project entity with all fields.
 */
export interface Project {
  id: string
  name: string
  path: string
  created_at: number
  updated_at: number
}

/**
 * Input type for creating a new project.
 */
export interface CreateProjectInput {
  name: string
  path: string
}

/**
 * Input type for updating an existing project.
 */
export interface UpdateProjectInput {
  name?: string
  path?: string
}
