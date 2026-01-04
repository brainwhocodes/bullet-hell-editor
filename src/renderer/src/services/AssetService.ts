/**
 * Service for managing bullet editor assets.
 *
 * @module services/AssetService
 */

/**
 * Enum representing the types of assets supported.
 */
export enum AssetType {
  Sprite = 'sprite',
  Audio = 'audio',
  Shader = 'shader',
}

/**
 * Asset entity interface.
 */
export interface Asset {
  id: string
  projectId: string
  name: string
  type: AssetType
  path: string
  metadata: Record<string, unknown>
  tags: string[]
  createdAt: number
}

/**
 * Input for importing a new asset.
 */
export interface ImportAssetInput {
  file: File
  projectPath: string
  type: AssetType
}

/**
 * Options for searching and filtering assets.
 */
export interface SearchOptions {
  /** Text query to search in name and tags */
  query?: string
  /** Filter by asset types (single or multiple) */
  types?: AssetType[]
  /** Filter by tags */
  tags?: string[]
  /** How to match tags: 'any' matches assets with at least one tag, 'all' requires all tags */
  tagMatchMode?: 'any' | 'all'
  /** Maximum number of results to return */
  limit?: number
  /** Number of results to skip (for pagination) */
  offset?: number
}

/**
 * Result of a paginated search operation.
 */
export interface SearchResult {
  /** The matching assets for the current page */
  assets: Asset[]
  /** Total number of matching assets (before pagination) */
  total: number
  /** Whether there are more results available */
  hasMore: boolean
}

/**
 * Local storage key for storing assets list.
 */
const ASSETS_STORAGE_KEY = 'bullet-editor-assets'

/**
 * Error thrown when an asset operation fails.
 */
export class AssetServiceError extends Error {
  constructor(message: string, public readonly cause?: Error) {
    super(message)
    this.name = 'AssetServiceError'
  }
}

/**
 * Service class for managing bullet editor assets.
 */
export class AssetService {
  /**
   * Get all assets from storage.
   */
  private getStoredAssets(): Asset[] {
    try {
      const stored = localStorage.getItem(ASSETS_STORAGE_KEY)
      return stored ? JSON.parse(stored) : []
    } catch {
      return []
    }
  }

  /**
   * Save assets to storage.
   */
  private saveAssets(assets: Asset[]): void {
    localStorage.setItem(ASSETS_STORAGE_KEY, JSON.stringify(assets))
  }

  /**
   * Get the asset subfolder name based on asset type.
   */
  private getAssetSubfolder(type: AssetType): string {
    switch (type) {
      case AssetType.Sprite:
        return 'sprites'
      case AssetType.Audio:
        return 'audio'
      case AssetType.Shader:
        return 'shaders'
      default:
        return 'misc'
    }
  }

  /**
   * Extract project ID from project path by reading project.json.
   */
  private async getProjectIdFromPath(projectPath: string): Promise<string> {
    try {
      const projectJson = await window.electronAPI.readJsonFile<{ id: string }>(
        `${projectPath}/project.json`
      )
      return projectJson.id
    } catch (error) {
      throw new AssetServiceError(
        `Failed to read project.json at ${projectPath}`,
        error instanceof Error ? error : undefined
      )
    }
  }

  /**
   * Imports an asset by copying it to the project assets folder and creating a DB record.
   */
  async importAsset(input: ImportAssetInput): Promise<Asset> {
    const { file, projectPath, type } = input

    if (!file) {
      throw new AssetServiceError('File is required')
    }

    if (!projectPath || projectPath.trim().length === 0) {
      throw new AssetServiceError('Project path cannot be empty')
    }

    // Get project ID
    const projectId = await this.getProjectIdFromPath(projectPath)

    // Determine destination folder
    const subfolder = this.getAssetSubfolder(type)
    const assetsDir = `${projectPath}/assets/${subfolder}`

    // Ensure the assets subfolder exists
    await window.electronAPI.ensureDirectory(assetsDir)

    // Generate unique filename to avoid collisions
    const id = crypto.randomUUID()
    const extension = file.name.includes('.') ? file.name.substring(file.name.lastIndexOf('.')) : ''
    const destFileName = `${id}${extension}`
    const destPath = `${assetsDir}/${destFileName}`

    // Get the source file path (file.path is available in Electron)
    const sourcePath = (file as File & { path: string }).path
    if (!sourcePath) {
      throw new AssetServiceError('File path is not available. Make sure the file was selected through a file dialog.')
    }

    // Copy the file to the project assets folder
    try {
      await window.electronAPI.copyFile(sourcePath, destPath)
    } catch (error) {
      throw new AssetServiceError(
        `Failed to copy file to ${destPath}`,
        error instanceof Error ? error : undefined
      )
    }

    // Get file metadata
    let metadata: Record<string, unknown> = {}
    try {
      const fileMetadata = await window.electronAPI.getFileMetadata(destPath)
      metadata = {
        size: fileMetadata.size,
        modifiedAt: fileMetadata.modifiedAt,
        mimeType: fileMetadata.mimeType,
        originalName: file.name,
      }
    } catch {
      // Metadata is optional, continue without it
      metadata = {
        originalName: file.name,
      }
    }

    // Create asset entity
    const asset: Asset = {
      id,
      projectId,
      name: file.name.includes('.') ? file.name.substring(0, file.name.lastIndexOf('.')) : file.name,
      type,
      path: destPath,
      metadata,
      tags: [],
      createdAt: Date.now(),
    }

    // Save to local storage
    const assets = this.getStoredAssets()
    assets.unshift(asset)
    this.saveAssets(assets)

    return asset
  }

  /**
   * Retrieves all assets for a given project.
   */
  async getAssets(projectId: string): Promise<Asset[]> {
    const assets = this.getStoredAssets()
    return assets.filter((a) => a.projectId === projectId)
  }

  /**
   * Retrieves a single asset by ID.
   */
  async getAssetById(id: string): Promise<Asset | null> {
    const assets = this.getStoredAssets()
    return assets.find((a) => a.id === id) || null
  }

  /**
   * Deletes an asset by ID (removes from storage and filesystem).
   */
  async deleteAsset(id: string): Promise<void> {
    const assets = this.getStoredAssets()
    const index = assets.findIndex((a) => a.id === id)

    if (index === -1) {
      throw new AssetServiceError(`Asset with ID "${id}" not found`)
    }

    const asset = assets[index]

    // Delete the file from the filesystem
    try {
      const exists = await window.electronAPI.pathExists(asset.path)
      if (exists) {
        await window.electronAPI.deleteFile(asset.path)
      }
    } catch (error) {
      throw new AssetServiceError(
        `Failed to delete file at ${asset.path}`,
        error instanceof Error ? error : undefined
      )
    }

    // Remove from storage
    assets.splice(index, 1)
    this.saveAssets(assets)
  }

  /**
   * Updates the tags for an asset.
   */
  async updateAssetTags(id: string, tags: string[]): Promise<Asset> {
    const assets = this.getStoredAssets()
    const asset = assets.find((a) => a.id === id)

    if (!asset) {
      throw new AssetServiceError(`Asset with ID "${id}" not found`)
    }

    asset.tags = tags
    this.saveAssets(assets)

    return asset
  }

  /**
   * Calculates a relevance score for an asset based on search query.
   * Higher scores indicate better matches.
   * - Exact name match: 100
   * - Name starts with query: 80
   * - Name contains query: 60
   * - Tag exact match: 40
   * - Tag starts with query: 30
   * - Tag contains query: 20
   */
  private calculateRelevanceScore(asset: Asset, query: string): number {
    if (!query) {
      return 0
    }

    const lowerQuery = query.toLowerCase()
    const lowerName = asset.name.toLowerCase()
    let score = 0

    // Name matching (highest priority)
    if (lowerName === lowerQuery) {
      score += 100
    } else if (lowerName.startsWith(lowerQuery)) {
      score += 80
    } else if (lowerName.includes(lowerQuery)) {
      score += 60
    }

    // Tag matching
    for (const tag of asset.tags) {
      const lowerTag = tag.toLowerCase()
      if (lowerTag === lowerQuery) {
        score += 40
        break // Only count best tag match
      } else if (lowerTag.startsWith(lowerQuery)) {
        score += 30
        break
      } else if (lowerTag.includes(lowerQuery)) {
        score += 20
        break
      }
    }

    return score
  }

  /**
   * Checks if an asset matches the given search options.
   */
  private matchesSearchOptions(asset: Asset, options: SearchOptions): boolean {
    const { query, types, tags, tagMatchMode = 'any' } = options

    // Filter by types
    if (types && types.length > 0) {
      if (!types.includes(asset.type)) {
        return false
      }
    }

    // Filter by tags
    if (tags && tags.length > 0) {
      const lowerTags = tags.map((t) => t.toLowerCase())
      const assetLowerTags = asset.tags.map((t) => t.toLowerCase())

      if (tagMatchMode === 'all') {
        // All specified tags must be present
        const hasAllTags = lowerTags.every((tag) =>
          assetLowerTags.some((assetTag) => assetTag.includes(tag))
        )
        if (!hasAllTags) {
          return false
        }
      } else {
        // At least one tag must match
        const hasAnyTag = lowerTags.some((tag) =>
          assetLowerTags.some((assetTag) => assetTag.includes(tag))
        )
        if (!hasAnyTag) {
          return false
        }
      }
    }

    // Filter by text query (case-insensitive, partial match)
    if (query && query.trim()) {
      const lowerQuery = query.toLowerCase().trim()

      const nameMatches = asset.name.toLowerCase().includes(lowerQuery)
      const tagMatches = asset.tags.some((tag) => tag.toLowerCase().includes(lowerQuery))
      const typeMatches = asset.type.toLowerCase().includes(lowerQuery)

      if (!nameMatches && !tagMatches && !typeMatches) {
        return false
      }
    }

    return true
  }

  /**
   * Searches and filters assets within a project with advanced options.
   *
   * Supports:
   * - Text search across name, tags, and type (case-insensitive, partial match)
   * - Filter by asset types (single or multiple)
   * - Filter by tags (match any or all)
   * - Pagination with limit and offset
   * - Results sorted by relevance (name matches first, then tag matches)
   *
   * @param projectId - The project ID to search within
   * @param options - Search and filter options
   * @returns Search result with matching assets and pagination info
   */
  async searchAssets(projectId: string, options: SearchOptions = {}): Promise<SearchResult> {
    const { query, limit, offset = 0 } = options
    const assets = this.getStoredAssets()

    // Filter to project and apply search options
    let matchingAssets = assets.filter((asset) => {
      if (asset.projectId !== projectId) {
        return false
      }
      return this.matchesSearchOptions(asset, options)
    })

    // Sort by relevance if there's a query
    if (query && query.trim()) {
      matchingAssets = matchingAssets
        .map((asset) => ({
          asset,
          score: this.calculateRelevanceScore(asset, query.trim()),
        }))
        .sort((a, b) => b.score - a.score)
        .map(({ asset }) => asset)
    }

    const total = matchingAssets.length

    // Apply pagination
    let paginatedAssets = matchingAssets
    if (offset > 0) {
      paginatedAssets = paginatedAssets.slice(offset)
    }
    if (limit !== undefined && limit > 0) {
      paginatedAssets = paginatedAssets.slice(0, limit)
    }

    const hasMore = limit !== undefined && limit > 0 ? offset + limit < total : false

    return {
      assets: paginatedAssets,
      total,
      hasMore,
    }
  }

  /**
   * Retrieves assets that have any of the specified tags.
   *
   * @param projectId - The project ID to search within
   * @param tags - Array of tags to match (case-insensitive)
   * @returns Assets that have at least one of the specified tags
   */
  async getAssetsByTags(projectId: string, tags: string[]): Promise<Asset[]> {
    if (!tags || tags.length === 0) {
      return []
    }

    const assets = this.getStoredAssets()
    const lowerTags = tags.map((t) => t.toLowerCase())

    return assets.filter((asset) => {
      if (asset.projectId !== projectId) {
        return false
      }

      return asset.tags.some((assetTag) =>
        lowerTags.some((tag) => assetTag.toLowerCase().includes(tag))
      )
    })
  }

  /**
   * Returns a unique list of all tags used across assets in a project.
   *
   * @param projectId - The project ID to get tags for
   * @returns Sorted array of unique tag names
   */
  async getAllTags(projectId: string): Promise<string[]> {
    const assets = this.getStoredAssets()
    const tagSet = new Set<string>()

    for (const asset of assets) {
      if (asset.projectId === projectId) {
        for (const tag of asset.tags) {
          tagSet.add(tag)
        }
      }
    }

    return Array.from(tagSet).sort((a, b) => a.toLowerCase().localeCompare(b.toLowerCase()))
  }
}

/**
 * Default singleton instance of AssetService.
 */
const assetService = new AssetService()
export default assetService
