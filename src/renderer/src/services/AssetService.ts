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
   * Searches assets by name or tags within a project.
   */
  async searchAssets(projectId: string, query: string): Promise<Asset[]> {
    const assets = this.getStoredAssets()
    const lowerQuery = query.toLowerCase().trim()

    if (!lowerQuery) {
      return assets.filter((a) => a.projectId === projectId)
    }

    return assets.filter((a) => {
      if (a.projectId !== projectId) {
        return false
      }

      // Search in name
      if (a.name.toLowerCase().includes(lowerQuery)) {
        return true
      }

      // Search in tags
      if (a.tags.some((tag) => tag.toLowerCase().includes(lowerQuery))) {
        return true
      }

      // Search in type
      if (a.type.toLowerCase().includes(lowerQuery)) {
        return true
      }

      return false
    })
  }
}

/**
 * Default singleton instance of AssetService.
 */
const assetService = new AssetService()
export default assetService
