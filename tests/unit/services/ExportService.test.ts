/**
 * Export service unit tests.
 *
 * @module tests/unit/services/ExportService
 */

import { describe, it, expect, beforeEach, vi } from 'vitest'
import { ExportService } from '../../../src/renderer/src/services/ExportService'
import {
  createDefaultExportConfig,
  createDefaultMetadata,
  createEmptyExportStats,
  DEFAULT_EXPORT_PRESETS,
} from '../../../src/renderer/src/types/export'

// Mock the services
vi.mock('../../../src/renderer/src/services/PatternService', () => ({
  PatternService: {
    getAll: vi.fn(() => [
      { id: '1', name: 'Pattern 1' },
      { id: '2', name: 'Pattern 2' },
    ]),
    getById: vi.fn((projectId, id) => ({ id, name: `Pattern ${id}` })),
  },
}))

vi.mock('../../../src/renderer/src/services/EnemyService', () => ({
  EnemyService: {
    getAll: vi.fn(() => [
      { id: '1', name: 'Enemy 1' },
    ]),
  },
}))

vi.mock('../../../src/renderer/src/services/BossService', () => ({
  BossService: {
    getAll: vi.fn(() => []),
  },
}))

vi.mock('../../../src/renderer/src/services/LevelService', () => ({
  LevelService: {
    getAll: vi.fn(() => [
      { id: '1', name: 'Level 1' },
    ]),
    getById: vi.fn((projectId, id) => ({ id, name: `Level ${id}` })),
  },
}))

vi.mock('../../../src/renderer/src/services/PlayerService', () => ({
  PlayerService: {
    getAll: vi.fn(() => []),
  },
}))

vi.mock('../../../src/renderer/src/services/VfxService', () => ({
  VfxService: {
    getAll: vi.fn(() => []),
  },
}))

vi.mock('../../../src/renderer/src/services/AudioService', () => ({
  AudioService: {
    getAll: vi.fn(() => []),
  },
}))

describe('ExportService', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    // Mock URL.createObjectURL and related browser APIs
    global.URL.createObjectURL = vi.fn(() => 'blob:test')
    global.URL.revokeObjectURL = vi.fn()
  })

  describe('startExport', () => {
    it('should complete export successfully', async () => {
      const config = {
        ...createDefaultExportConfig('test-project'),
        metadata: createDefaultMetadata('Test Project'),
      }

      // Mock document.createElement for download
      const mockAnchor = {
        href: '',
        download: '',
        click: vi.fn(),
      }
      vi.spyOn(document, 'createElement').mockReturnValue(mockAnchor as unknown as HTMLAnchorElement)

      const result = await ExportService.startExport(config)

      expect(result.success).toBe(true)
      expect(result.stats).toBeDefined()
      expect(result.stats?.patterns).toBe(2)
      expect(result.stats?.enemies).toBe(1)
      expect(result.stats?.levels).toBe(1)
      expect(result.duration).toBeGreaterThanOrEqual(0)
    })

    it('should filter items when selectedItems is provided', async () => {
      const config = {
        ...createDefaultExportConfig('test-project'),
        metadata: createDefaultMetadata('Test Project'),
        selectedItems: {
          patterns: ['1'],
        },
      }

      const mockAnchor = {
        href: '',
        download: '',
        click: vi.fn(),
      }
      vi.spyOn(document, 'createElement').mockReturnValue(mockAnchor as unknown as HTMLAnchorElement)

      const result = await ExportService.startExport(config)

      expect(result.success).toBe(true)
      expect(result.stats?.patterns).toBe(1)
    })

    it('should use correct file extension for JSON format', async () => {
      const config = {
        ...createDefaultExportConfig('test-project'),
        metadata: createDefaultMetadata('Test Project'),
        format: 'json' as const,
      }

      let downloadedFilename = ''
      const mockAnchor = {
        href: '',
        download: '',
        click: vi.fn(),
        set download(value: string) {
          downloadedFilename = value
        },
      }
      vi.spyOn(document, 'createElement').mockReturnValue(mockAnchor as unknown as HTMLAnchorElement)

      await ExportService.startExport(config)

      expect(downloadedFilename).toMatch(/\.json$/)
    })

    it('should use correct file extension for TypeScript format', async () => {
      const config = {
        ...createDefaultExportConfig('test-project'),
        metadata: createDefaultMetadata('Test Project'),
        format: 'typescript' as const,
      }

      let downloadedFilename = ''
      const mockAnchor = {
        href: '',
        download: '',
        click: vi.fn(),
        set download(value: string) {
          downloadedFilename = value
        },
      }
      vi.spyOn(document, 'createElement').mockReturnValue(mockAnchor as unknown as HTMLAnchorElement)

      await ExportService.startExport(config)

      expect(downloadedFilename).toMatch(/\.ts$/)
    })

    it('should use correct file extension for Lua format', async () => {
      const config = {
        ...createDefaultExportConfig('test-project'),
        metadata: createDefaultMetadata('Test Project'),
        format: 'lua' as const,
      }

      let downloadedFilename = ''
      const mockAnchor = {
        href: '',
        download: '',
        click: vi.fn(),
        set download(value: string) {
          downloadedFilename = value
        },
      }
      vi.spyOn(document, 'createElement').mockReturnValue(mockAnchor as unknown as HTMLAnchorElement)

      await ExportService.startExport(config)

      expect(downloadedFilename).toMatch(/\.lua$/)
    })
  })

  describe('cancelExport', () => {
    it('should not throw when cancelling non-existent job', () => {
      expect(() => {
        ExportService.cancelExport('non-existent-job')
      }).not.toThrow()
    })
  })

  describe('getProgress', () => {
    it('should return undefined for non-existent job', () => {
      const progress = ExportService.getProgress('non-existent-job')
      expect(progress).toBeUndefined()
    })
  })

  describe('addProgressListener', () => {
    it('should return unsubscribe function', () => {
      const listener = vi.fn()
      const unsubscribe = ExportService.addProgressListener('test-job', listener)

      expect(typeof unsubscribe).toBe('function')
      unsubscribe()
    })
  })

  describe('exportPattern', () => {
    it('should export a single pattern as JSON', () => {
      const result = ExportService.exportPattern('pattern-1', 'test-project')

      expect(result).toBeDefined()
      const parsed = JSON.parse(result)
      expect(parsed.id).toBe('pattern-1')
    })
  })

  describe('exportLevel', () => {
    it('should export a single level as JSON', () => {
      const result = ExportService.exportLevel('level-1', 'test-project')

      expect(result).toBeDefined()
      const parsed = JSON.parse(result)
      expect(parsed.id).toBe('level-1')
    })
  })

  describe('createBackup', () => {
    it('should create a full project backup', async () => {
      const result = await ExportService.createBackup('test-project', 'My Project')

      expect(result).toBeDefined()
      const parsed = JSON.parse(result)
      expect(parsed.metadata).toBeDefined()
      expect(parsed.metadata.projectName).toBe('My Project')
      expect(parsed.patterns).toHaveLength(2)
      expect(parsed.enemies).toHaveLength(1)
      expect(parsed.levels).toHaveLength(1)
    })
  })

  describe('generateManifest', () => {
    it('should generate valid manifest', () => {
      const config = {
        ...createDefaultExportConfig('test-project'),
        metadata: createDefaultMetadata('Test Project'),
      }
      const stats = createEmptyExportStats()
      stats.patterns = 5
      stats.totalAssets = 5

      const manifest = ExportService.generateManifest(config, stats)

      expect(manifest.version).toBe('1.0.0')
      expect(manifest.config).toBe(config)
      expect(manifest.stats.patterns).toBe(5)
      expect(manifest.files).toEqual([])
    })
  })
})

describe('Export Types', () => {
  describe('createDefaultExportConfig', () => {
    it('should create config with unique ID', () => {
      const config1 = createDefaultExportConfig('project-1')
      const config2 = createDefaultExportConfig('project-1')

      expect(config1.id).not.toBe(config2.id)
    })

    it('should set default values', () => {
      const config = createDefaultExportConfig('project-1')

      expect(config.projectId).toBe('project-1')
      expect(config.format).toBe('json')
      expect(config.platform).toBe('all')
      expect(config.compression).toBe('medium')
      expect(config.minify).toBe(true)
      expect(config.includeDebug).toBe(false)
    })
  })

  describe('createDefaultMetadata', () => {
    it('should create metadata with project name', () => {
      const metadata = createDefaultMetadata('My Project')

      expect(metadata.projectName).toBe('My Project')
      expect(metadata.version).toBe('1.0.0')
      expect(metadata.editorVersion).toBe('1.0.0')
      expect(metadata.exportedAt).toBeDefined()
    })
  })

  describe('createEmptyExportStats', () => {
    it('should create stats with all zeros', () => {
      const stats = createEmptyExportStats()

      expect(stats.patterns).toBe(0)
      expect(stats.enemies).toBe(0)
      expect(stats.bosses).toBe(0)
      expect(stats.levels).toBe(0)
      expect(stats.players).toBe(0)
      expect(stats.vfx).toBe(0)
      expect(stats.audio).toBe(0)
      expect(stats.totalAssets).toBe(0)
    })
  })

  describe('DEFAULT_EXPORT_PRESETS', () => {
    it('should have development preset', () => {
      const preset = DEFAULT_EXPORT_PRESETS.find((p) => p.id === 'development')

      expect(preset).toBeDefined()
      expect(preset?.config.includeDebug).toBe(true)
      expect(preset?.config.minify).toBe(false)
    })

    it('should have production preset', () => {
      const preset = DEFAULT_EXPORT_PRESETS.find((p) => p.id === 'production')

      expect(preset).toBeDefined()
      expect(preset?.config.includeDebug).toBe(false)
      expect(preset?.config.minify).toBe(true)
      expect(preset?.config.compression).toBe('high')
    })

    it('should have web preset', () => {
      const preset = DEFAULT_EXPORT_PRESETS.find((p) => p.id === 'web')

      expect(preset).toBeDefined()
      expect(preset?.config.platform).toBe('web')
    })

    it('should have backup preset', () => {
      const preset = DEFAULT_EXPORT_PRESETS.find((p) => p.id === 'backup')

      expect(preset).toBeDefined()
      expect(preset?.config.includeDebug).toBe(true)
    })
  })
})
