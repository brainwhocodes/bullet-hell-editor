/**
 * Export service for exporting project data to various formats.
 *
 * Handles serialization and file generation for project exports.
 *
 * @module services/ExportService
 */

import type {
  ExportConfig,
  ExportResult,
  ExportProgress,
  ExportStats,
  ExportManifest,
  ExportMetadata,
  ExportStatus,
  ExportFormat,
} from '../types/export'
import {
  createEmptyExportStats,
  createDefaultMetadata,
} from '../types/export'
import { PatternService } from './PatternService'
import { EnemyService } from './EnemyService'
import { BossService } from './BossService'
import { LevelService } from './LevelService'
import { PlayerService } from './PlayerService'
import { VfxService } from './VfxService'
import { AudioService } from './AudioService'

/**
 * Listener for export progress events.
 */
export type ExportProgressListener = (progress: ExportProgress) => void

/**
 * Export job state.
 */
interface ExportJob {
  config: ExportConfig
  status: ExportStatus
  progress: number
  currentOperation: string
  itemsProcessed: number
  totalItems: number
  startTime: number
  abortController: AbortController
}

/**
 * Exported data package structure.
 */
interface ExportPackage {
  metadata: ExportMetadata
  patterns: unknown[]
  enemies: unknown[]
  bosses: unknown[]
  levels: unknown[]
  players: unknown[]
  vfx: unknown[]
  audio: unknown[]
}

/**
 * Service for exporting project data.
 */
class ExportServiceImpl {
  private jobs: Map<string, ExportJob> = new Map()
  private listeners: Map<string, Set<ExportProgressListener>> = new Map()

  /**
   * Starts an export job with the given configuration.
   *
   * @param config - Export configuration
   * @returns Promise resolving to export result
   */
  async startExport(config: ExportConfig): Promise<ExportResult> {
    const startTime = Date.now()

    // Create job state
    const job: ExportJob = {
      config,
      status: 'preparing',
      progress: 0,
      currentOperation: 'Preparing export...',
      itemsProcessed: 0,
      totalItems: 0,
      startTime,
      abortController: new AbortController(),
    }

    this.jobs.set(config.id, job)
    this.emitProgress(job)

    try {
      // Gather all data to export
      const data = await this.gatherExportData(config, job)

      if (job.abortController.signal.aborted) {
        throw new Error('Export cancelled')
      }

      // Serialize based on format
      const serialized = this.serialize(data, config)

      if (job.abortController.signal.aborted) {
        throw new Error('Export cancelled')
      }

      // Calculate stats
      const stats = this.calculateStats(data)

      // Generate result
      job.status = 'complete'
      job.progress = 100
      job.currentOperation = 'Export complete'
      this.emitProgress(job)

      const result: ExportResult = {
        success: true,
        jobId: config.id,
        outputFiles: [this.getOutputFilename(config)],
        totalSize: new Blob([serialized]).size,
        duration: Date.now() - startTime,
        stats,
      }

      // Trigger download in browser
      this.downloadFile(serialized, this.getOutputFilename(config), config.format)

      return result
    } catch (error) {
      job.status = 'error'
      this.emitProgress(job)

      return {
        success: false,
        jobId: config.id,
        outputFiles: [],
        totalSize: 0,
        duration: Date.now() - startTime,
        error: error instanceof Error ? error.message : 'Unknown error',
      }
    } finally {
      this.jobs.delete(config.id)
    }
  }

  /**
   * Cancels an in-progress export job.
   *
   * @param jobId - Job ID to cancel
   */
  cancelExport(jobId: string): void {
    const job = this.jobs.get(jobId)
    if (job) {
      job.abortController.abort()
      job.status = 'error'
      job.currentOperation = 'Export cancelled'
      this.emitProgress(job)
    }
  }

  /**
   * Gets the current progress of an export job.
   *
   * @param jobId - Job ID
   * @returns Export progress or undefined if job not found
   */
  getProgress(jobId: string): ExportProgress | undefined {
    const job = this.jobs.get(jobId)
    if (!job) return undefined

    return {
      jobId,
      status: job.status,
      progress: job.progress,
      currentOperation: job.currentOperation,
      itemsProcessed: job.itemsProcessed,
      totalItems: job.totalItems,
    }
  }

  /**
   * Adds a progress listener for a specific job.
   *
   * @param jobId - Job ID to listen to
   * @param listener - Progress listener function
   * @returns Unsubscribe function
   */
  addProgressListener(jobId: string, listener: ExportProgressListener): () => void {
    if (!this.listeners.has(jobId)) {
      this.listeners.set(jobId, new Set())
    }
    this.listeners.get(jobId)!.add(listener)

    return () => {
      this.listeners.get(jobId)?.delete(listener)
    }
  }

  /**
   * Exports a single pattern to JSON.
   *
   * @param patternId - Pattern ID to export
   * @param projectId - Project ID
   * @returns JSON string of the pattern
   */
  exportPattern(patternId: string, projectId: string): string {
    const pattern = PatternService.getById(projectId, patternId)
    return JSON.stringify(pattern, null, 2)
  }

  /**
   * Exports a single level to JSON.
   *
   * @param levelId - Level ID to export
   * @param projectId - Project ID
   * @returns JSON string of the level
   */
  exportLevel(levelId: string, projectId: string): string {
    const level = LevelService.getById(projectId, levelId)
    return JSON.stringify(level, null, 2)
  }

  /**
   * Creates a project backup as JSON.
   *
   * @param projectId - Project ID
   * @param projectName - Project name for metadata
   * @returns JSON string of the entire project
   */
  async createBackup(projectId: string, projectName: string): Promise<string> {
    const data = await this.gatherAllData(projectId, projectName)
    return JSON.stringify(data, null, 2)
  }

  /**
   * Generates an export manifest.
   *
   * @param config - Export configuration
   * @param stats - Export statistics
   * @returns Export manifest
   */
  generateManifest(config: ExportConfig, stats: ExportStats): ExportManifest {
    return {
      version: '1.0.0',
      config,
      metadata: config.metadata || createDefaultMetadata('Untitled'),
      files: [],
      stats,
    }
  }

  // ==================== Private Methods ====================

  private async gatherExportData(config: ExportConfig, job: ExportJob): Promise<ExportPackage> {
    const { projectId, selectedItems } = config
    const metadata = config.metadata || createDefaultMetadata('Project')

    job.status = 'exporting'
    job.currentOperation = 'Gathering patterns...'
    this.emitProgress(job)

    // Gather patterns
    let patterns = PatternService.getAll(projectId)
    if (selectedItems?.patterns) {
      patterns = patterns.filter((p) => selectedItems.patterns!.includes(p.id))
    }

    job.currentOperation = 'Gathering enemies...'
    job.progress = 15
    this.emitProgress(job)

    // Gather enemies
    let enemies = EnemyService.getAll(projectId)
    if (selectedItems?.enemies) {
      enemies = enemies.filter((e) => selectedItems.enemies!.includes(e.id))
    }

    job.currentOperation = 'Gathering bosses...'
    job.progress = 30
    this.emitProgress(job)

    // Gather bosses
    let bosses = BossService.getAll(projectId)
    if (selectedItems?.bosses) {
      bosses = bosses.filter((b) => selectedItems.bosses!.includes(b.id))
    }

    job.currentOperation = 'Gathering levels...'
    job.progress = 45
    this.emitProgress(job)

    // Gather levels
    let levels = LevelService.getAll(projectId)
    if (selectedItems?.levels) {
      levels = levels.filter((l) => selectedItems.levels!.includes(l.id))
    }

    job.currentOperation = 'Gathering player configurations...'
    job.progress = 60
    this.emitProgress(job)

    // Gather players
    let players = PlayerService.getAll(projectId)
    if (selectedItems?.players) {
      players = players.filter((p) => selectedItems.players!.includes(p.id))
    }

    job.currentOperation = 'Gathering VFX...'
    job.progress = 75
    this.emitProgress(job)

    // Gather VFX
    let vfx = VfxService.getAll(projectId)
    if (selectedItems?.vfx) {
      vfx = vfx.filter((v) => selectedItems.vfx!.includes(v.id))
    }

    job.currentOperation = 'Gathering audio...'
    job.progress = 85
    this.emitProgress(job)

    // Gather audio
    let audio = AudioService.getAll(projectId)
    if (selectedItems?.audio) {
      audio = audio.filter((a) => selectedItems.audio!.includes(a.id))
    }

    job.totalItems =
      patterns.length +
      enemies.length +
      bosses.length +
      levels.length +
      players.length +
      vfx.length +
      audio.length

    job.currentOperation = 'Processing data...'
    job.progress = 95
    this.emitProgress(job)

    return {
      metadata,
      patterns,
      enemies,
      bosses,
      levels,
      players,
      vfx,
      audio,
    }
  }

  private async gatherAllData(projectId: string, projectName: string): Promise<ExportPackage> {
    return {
      metadata: createDefaultMetadata(projectName),
      patterns: PatternService.getAll(projectId),
      enemies: EnemyService.getAll(projectId),
      bosses: BossService.getAll(projectId),
      levels: LevelService.getAll(projectId),
      players: PlayerService.getAll(projectId),
      vfx: VfxService.getAll(projectId),
      audio: AudioService.getAll(projectId),
    }
  }

  private serialize(data: ExportPackage, config: ExportConfig): string {
    const { format, minify, includeDebug } = config

    // Remove debug info if not included
    if (!includeDebug) {
      // Could strip debug properties here
    }

    switch (format) {
      case 'json':
        return minify ? JSON.stringify(data) : JSON.stringify(data, null, 2)

      case 'typescript':
        return this.serializeAsTypeScript(data)

      case 'lua':
        return this.serializeAsLua(data)

      case 'binary':
        // For binary format, we still return JSON but it could be further processed
        return JSON.stringify(data)

      default:
        return JSON.stringify(data, null, 2)
    }
  }

  private serializeAsTypeScript(data: ExportPackage): string {
    const lines = [
      '// Auto-generated by Bullet Editor',
      `// Exported at: ${data.metadata.exportedAt}`,
      '',
      `export const projectData = ${JSON.stringify(data, null, 2)} as const;`,
      '',
      'export default projectData;',
    ]
    return lines.join('\n')
  }

  private serializeAsLua(data: ExportPackage): string {
    const lines = [
      '-- Auto-generated by Bullet Editor',
      `-- Exported at: ${data.metadata.exportedAt}`,
      '',
      'local projectData = {',
      `  metadata = ${this.toLuaTable(data.metadata)},`,
      `  patterns = ${this.toLuaTable(data.patterns)},`,
      `  enemies = ${this.toLuaTable(data.enemies)},`,
      `  bosses = ${this.toLuaTable(data.bosses)},`,
      `  levels = ${this.toLuaTable(data.levels)},`,
      `  players = ${this.toLuaTable(data.players)},`,
      `  vfx = ${this.toLuaTable(data.vfx)},`,
      `  audio = ${this.toLuaTable(data.audio)},`,
      '}',
      '',
      'return projectData',
    ]
    return lines.join('\n')
  }

  private toLuaTable(value: unknown, indent = 0): string {
    const pad = '  '.repeat(indent)

    if (value === null || value === undefined) {
      return 'nil'
    }

    if (typeof value === 'boolean') {
      return value ? 'true' : 'false'
    }

    if (typeof value === 'number') {
      return String(value)
    }

    if (typeof value === 'string') {
      return `"${value.replace(/"/g, '\\"')}"`
    }

    if (Array.isArray(value)) {
      if (value.length === 0) return '{}'
      const items = value.map((v) => `${pad}  ${this.toLuaTable(v, indent + 1)}`)
      return `{\n${items.join(',\n')}\n${pad}}`
    }

    if (typeof value === 'object') {
      const entries = Object.entries(value as Record<string, unknown>)
      if (entries.length === 0) return '{}'
      const items = entries.map(
        ([k, v]) => `${pad}  ${k} = ${this.toLuaTable(v, indent + 1)}`
      )
      return `{\n${items.join(',\n')}\n${pad}}`
    }

    return 'nil'
  }

  private calculateStats(data: ExportPackage): ExportStats {
    return {
      patterns: data.patterns.length,
      enemies: data.enemies.length,
      bosses: data.bosses.length,
      levels: data.levels.length,
      players: data.players.length,
      vfx: data.vfx.length,
      audio: data.audio.length,
      totalAssets:
        data.patterns.length +
        data.enemies.length +
        data.bosses.length +
        data.levels.length +
        data.players.length +
        data.vfx.length +
        data.audio.length,
    }
  }

  private getOutputFilename(config: ExportConfig): string {
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-')
    const base = `${config.metadata?.projectName || 'project'}-${timestamp}`

    switch (config.format) {
      case 'json':
        return `${base}.json`
      case 'typescript':
        return `${base}.ts`
      case 'lua':
        return `${base}.lua`
      case 'binary':
        return `${base}.bin`
      default:
        return `${base}.json`
    }
  }

  private downloadFile(content: string, filename: string, format: ExportFormat): void {
    const mimeTypes: Record<ExportFormat, string> = {
      json: 'application/json',
      typescript: 'text/typescript',
      lua: 'text/plain',
      binary: 'application/octet-stream',
    }

    const blob = new Blob([content], { type: mimeTypes[format] })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = filename
    a.click()
    URL.revokeObjectURL(url)
  }

  private emitProgress(job: ExportJob): void {
    const progress: ExportProgress = {
      jobId: job.config.id,
      status: job.status,
      progress: job.progress,
      currentOperation: job.currentOperation,
      itemsProcessed: job.itemsProcessed,
      totalItems: job.totalItems,
    }

    const listeners = this.listeners.get(job.config.id)
    if (listeners) {
      listeners.forEach((listener) => {
        try {
          listener(progress)
        } catch (error) {
          console.error('Export progress listener error:', error)
        }
      })
    }
  }
}

/**
 * Singleton export service instance.
 */
export const ExportService = new ExportServiceImpl()
export default ExportService
