/**
 * Export system type definitions.
 *
 * Defines interfaces for exporting project data to various formats.
 *
 * @module types/export
 */

/**
 * Supported export formats.
 */
export type ExportFormat = 'json' | 'binary' | 'lua' | 'typescript'

/**
 * Target platforms for export.
 */
export type ExportPlatform = 'windows' | 'mac' | 'linux' | 'web' | 'all'

/**
 * Asset compression options.
 */
export type CompressionLevel = 'none' | 'low' | 'medium' | 'high'

/**
 * Export status for tracking progress.
 */
export type ExportStatus = 'idle' | 'preparing' | 'exporting' | 'complete' | 'error'

/**
 * Export job configuration.
 */
export interface ExportConfig {
  /** Unique job identifier */
  id: string
  /** Project ID being exported */
  projectId: string
  /** Export format */
  format: ExportFormat
  /** Target platform */
  platform: ExportPlatform
  /** Output directory path */
  outputPath: string
  /** Include debug information */
  includeDebug: boolean
  /** Compression level for assets */
  compression: CompressionLevel
  /** Minify output code */
  minify: boolean
  /** Include source maps */
  sourceMaps: boolean
  /** Specific items to export (empty = all) */
  selectedItems?: ExportItemSelection
  /** Metadata to include */
  metadata?: ExportMetadata
}

/**
 * Selection of specific items to export.
 */
export interface ExportItemSelection {
  /** Pattern IDs to export */
  patterns?: string[]
  /** Enemy IDs to export */
  enemies?: string[]
  /** Boss IDs to export */
  bosses?: string[]
  /** Level IDs to export */
  levels?: string[]
  /** Player configurations to export */
  players?: string[]
  /** VFX IDs to export */
  vfx?: string[]
  /** Audio asset IDs to export */
  audio?: string[]
}

/**
 * Metadata included in exports.
 */
export interface ExportMetadata {
  /** Project name */
  projectName: string
  /** Project version */
  version: string
  /** Author name */
  author?: string
  /** Export timestamp */
  exportedAt: string
  /** Bullet Editor version */
  editorVersion: string
  /** Custom metadata fields */
  custom?: Record<string, string>
}

/**
 * Export job result.
 */
export interface ExportResult {
  /** Whether export succeeded */
  success: boolean
  /** Job ID */
  jobId: string
  /** Output file path(s) */
  outputFiles: string[]
  /** Total file size in bytes */
  totalSize: number
  /** Export duration in milliseconds */
  duration: number
  /** Error message if failed */
  error?: string
  /** Warnings during export */
  warnings?: string[]
  /** Statistics about exported content */
  stats?: ExportStats
}

/**
 * Statistics about exported content.
 */
export interface ExportStats {
  /** Number of patterns exported */
  patterns: number
  /** Number of enemies exported */
  enemies: number
  /** Number of bosses exported */
  bosses: number
  /** Number of levels exported */
  levels: number
  /** Number of player configs exported */
  players: number
  /** Number of VFX exported */
  vfx: number
  /** Number of audio assets exported */
  audio: number
  /** Total assets exported */
  totalAssets: number
}

/**
 * Export progress event.
 */
export interface ExportProgress {
  /** Job ID */
  jobId: string
  /** Current status */
  status: ExportStatus
  /** Progress percentage (0-100) */
  progress: number
  /** Current operation description */
  currentOperation: string
  /** Items processed so far */
  itemsProcessed: number
  /** Total items to process */
  totalItems: number
}

/**
 * Export preset for quick configuration.
 */
export interface ExportPreset {
  /** Preset ID */
  id: string
  /** Preset display name */
  name: string
  /** Description */
  description: string
  /** Preset configuration */
  config: Partial<ExportConfig>
}

/**
 * Default export presets.
 */
export const DEFAULT_EXPORT_PRESETS: ExportPreset[] = [
  {
    id: 'development',
    name: 'Development',
    description: 'Quick export with debug info for development',
    config: {
      format: 'json',
      includeDebug: true,
      compression: 'none',
      minify: false,
      sourceMaps: true,
    },
  },
  {
    id: 'production',
    name: 'Production',
    description: 'Optimized export for release',
    config: {
      format: 'binary',
      includeDebug: false,
      compression: 'high',
      minify: true,
      sourceMaps: false,
    },
  },
  {
    id: 'web',
    name: 'Web Export',
    description: 'Optimized for web deployment',
    config: {
      format: 'json',
      platform: 'web',
      includeDebug: false,
      compression: 'medium',
      minify: true,
      sourceMaps: false,
    },
  },
  {
    id: 'backup',
    name: 'Backup',
    description: 'Full project backup with all data',
    config: {
      format: 'json',
      includeDebug: true,
      compression: 'low',
      minify: false,
      sourceMaps: true,
    },
  },
]

/**
 * Creates a default export configuration.
 */
export function createDefaultExportConfig(projectId: string): ExportConfig {
  return {
    id: crypto.randomUUID(),
    projectId,
    format: 'json',
    platform: 'all',
    outputPath: './export',
    includeDebug: false,
    compression: 'medium',
    minify: true,
    sourceMaps: false,
  }
}

/**
 * Creates default export metadata.
 */
export function createDefaultMetadata(projectName: string): ExportMetadata {
  return {
    projectName,
    version: '1.0.0',
    exportedAt: new Date().toISOString(),
    editorVersion: '1.0.0',
  }
}

/**
 * Creates empty export stats.
 */
export function createEmptyExportStats(): ExportStats {
  return {
    patterns: 0,
    enemies: 0,
    bosses: 0,
    levels: 0,
    players: 0,
    vfx: 0,
    audio: 0,
    totalAssets: 0,
  }
}

/**
 * File manifest entry for exports.
 */
export interface ExportManifestEntry {
  /** File path relative to export root */
  path: string
  /** File type */
  type: 'data' | 'asset' | 'script' | 'config'
  /** File size in bytes */
  size: number
  /** File checksum */
  checksum: string
}

/**
 * Export manifest containing file listing.
 */
export interface ExportManifest {
  /** Manifest version */
  version: string
  /** Export configuration used */
  config: ExportConfig
  /** Export metadata */
  metadata: ExportMetadata
  /** List of exported files */
  files: ExportManifestEntry[]
  /** Export statistics */
  stats: ExportStats
}
