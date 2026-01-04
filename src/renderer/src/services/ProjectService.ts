/**
 * Service for managing bullet editor projects.
 *
 * @module services/ProjectService
 */

/**
 * Project entity interface.
 */
export interface Project {
  id: string
  name: string
  path: string
  created_at: number
  updated_at: number
}

/**
 * Project metadata stored in project.json file.
 */
export interface ProjectJsonData {
  id: string
  name: string
  created: number
  version: string
}

/**
 * Input for creating a new project.
 */
export interface CreateProjectInput {
  name: string
  location: string
}

/**
 * Application version for project.json files.
 */
const PROJECT_VERSION = '1.0.0'

/**
 * Local storage key for storing projects list.
 */
const PROJECTS_STORAGE_KEY = 'bullet-editor-projects'

/**
 * Error thrown when a project operation fails.
 */
export class ProjectServiceError extends Error {
  constructor(message: string, public readonly cause?: Error) {
    super(message)
    this.name = 'ProjectServiceError'
  }
}

/**
 * Service class for managing bullet editor projects.
 */
export class ProjectService {
  /**
   * Get all projects from storage.
   */
  private getStoredProjects(): Project[] {
    try {
      const stored = localStorage.getItem(PROJECTS_STORAGE_KEY)
      return stored ? JSON.parse(stored) : []
    } catch {
      return []
    }
  }

  /**
   * Save projects to storage.
   */
  private saveProjects(projects: Project[]): void {
    localStorage.setItem(PROJECTS_STORAGE_KEY, JSON.stringify(projects))
  }

  /**
   * Creates a new project with the standard folder structure.
   */
  async createProject(input: CreateProjectInput): Promise<Project> {
    const { name, location } = input

    if (!name || name.trim().length === 0) {
      throw new ProjectServiceError('Project name cannot be empty')
    }

    if (!location || location.trim().length === 0) {
      throw new ProjectServiceError('Project location cannot be empty')
    }

    const sanitizedName = name.trim()
    const projectPath = `${location}/${sanitizedName}`

    // Check if project folder already exists
    const pathExists = await window.electronAPI.pathExists(projectPath)
    if (pathExists) {
      throw new ProjectServiceError(
        `A folder already exists at ${projectPath}. Please choose a different name or location.`
      )
    }

    // Create project folder structure
    await window.electronAPI.ensureDirectory(projectPath)
    await window.electronAPI.ensureDirectory(`${projectPath}/assets`)
    await window.electronAPI.ensureDirectory(`${projectPath}/data`)

    // Generate project ID and metadata
    const id = crypto.randomUUID()
    const now = Date.now()

    // Create project.json file
    const projectJson: ProjectJsonData = {
      id,
      name: sanitizedName,
      created: now,
      version: PROJECT_VERSION,
    }

    await window.electronAPI.writeJsonFile(
      `${projectPath}/project.json`,
      projectJson
    )

    // Create project entity
    const project: Project = {
      id,
      name: sanitizedName,
      path: projectPath,
      created_at: now,
      updated_at: now,
    }

    // Save to local storage
    const projects = this.getStoredProjects()
    projects.unshift(project)
    this.saveProjects(projects)

    return project
  }

  /**
   * Opens an existing project.
   */
  async openProject(id: string): Promise<Project> {
    const projects = this.getStoredProjects()
    const project = projects.find((p) => p.id === id)

    if (!project) {
      throw new ProjectServiceError(`Project with ID "${id}" not found`)
    }

    // Validate project path exists
    const pathExists = await window.electronAPI.pathExists(project.path)
    if (!pathExists) {
      throw new ProjectServiceError(
        `Project folder no longer exists at ${project.path}`
      )
    }

    // Update last accessed timestamp
    project.updated_at = Date.now()
    this.saveProjects(projects)

    return project
  }

  /**
   * Retrieves recent projects.
   */
  async getRecentProjects(limit: number = 10): Promise<Project[]> {
    const projects = this.getStoredProjects()
    return projects
      .sort((a, b) => b.updated_at - a.updated_at)
      .slice(0, limit)
  }

  /**
   * Deletes a project from storage (not filesystem).
   */
  async deleteProject(id: string): Promise<void> {
    const projects = this.getStoredProjects()
    const index = projects.findIndex((p) => p.id === id)

    if (index === -1) {
      throw new ProjectServiceError(`Project with ID "${id}" not found`)
    }

    projects.splice(index, 1)
    this.saveProjects(projects)
  }

  /**
   * Opens a folder selection dialog.
   */
  async selectFolder(): Promise<string | null> {
    try {
      const result = await window.electronAPI.showOpenDialog({
        properties: ['openDirectory'],
      })

      if (result.canceled || result.filePaths.length === 0) {
        return null
      }

      return result.filePaths[0] ?? null
    } catch {
      return null
    }
  }

  /**
   * Validates whether a path exists.
   */
  async validateProjectPath(path: string): Promise<boolean> {
    try {
      return await window.electronAPI.pathExists(path)
    } catch {
      return false
    }
  }
}

/**
 * Default singleton instance of ProjectService.
 */
const projectService = new ProjectService()
export default projectService
