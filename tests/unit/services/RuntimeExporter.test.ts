/**
 * Runtime exporter unit tests.
 *
 * @module tests/unit/services/RuntimeExporter
 */

import { describe, it, expect, beforeEach, vi } from 'vitest'
import {
  RuntimeExporter,
  type RuntimeBundle,
  type RuntimePattern,
  type RuntimeEnemy,
  type RuntimeLevel,
} from '../../../src/renderer/src/services/RuntimeExporter'

// Mock the services
vi.mock('../../../src/renderer/src/services/PatternService', () => ({
  PatternService: {
    getAll: vi.fn(() => [
      {
        id: 'pattern-1',
        projectId: 'test-project',
        name: 'Test Pattern',
        createdAt: Date.now(),
        updatedAt: Date.now(),
        data: {
          duration: 5000,
          looping: true,
          emitters: [
            {
              type: 'radial',
              bulletCount: 8,
              bulletSpeed: 200,
              fireRate: 10,
              startAngle: 0,
              endAngle: 360,
              spreadAngle: 360,
              rotationSpeed: 30,
              aimAtPlayer: false,
              motion: {
                type: 'linear',
                speedCurve: 'constant',
                acceleration: 0,
                curvature: 0,
                waveAmplitude: 0,
                waveFrequency: 0,
                spiralExpansion: 0,
                initialSpeed: 200,
                finalSpeed: 200,
                rotationSpeed: 0,
                inheritAngle: true,
              },
              symmetry: {
                enabled: false,
                type: 'radial',
                count: 2,
              },
            },
          ],
        },
      },
    ]),
  },
}))

vi.mock('../../../src/renderer/src/services/EnemyService', () => ({
  EnemyService: {
    getAll: vi.fn(() => [
      {
        id: 'enemy-1',
        projectId: 'test-project',
        name: 'Basic Enemy',
        health: 10,
        hitboxRadius: 16,
        patterns: ['pattern-1'],
        phases: [
          {
            patternId: 'pattern-1',
            duration: 5000,
            healthThreshold: 50,
          },
        ],
      },
    ]),
  },
}))

vi.mock('../../../src/renderer/src/services/BossService', () => ({
  BossService: {
    getAll: vi.fn(() => [
      {
        id: 'boss-1',
        projectId: 'test-project',
        name: 'Test Boss',
        hitboxRadius: 32,
        phases: [
          {
            name: 'Phase 1',
            health: 100,
            patterns: ['pattern-1'],
            duration: 0,
            invulnerable: false,
            transition: { type: 'health', value: 0 },
          },
        ],
      },
    ]),
  },
}))

vi.mock('../../../src/renderer/src/services/LevelService', () => ({
  LevelService: {
    getAll: vi.fn(() => [
      {
        id: 'level-1',
        projectId: 'test-project',
        name: 'Test Level',
        sortOrder: 0,
        createdAt: Date.now(),
        updatedAt: Date.now(),
        config: {
          id: 'level-1',
          name: 'Test Level',
          description: '',
          difficulty: 5,
          duration: 0,
          spawnPoints: [{ id: 'spawn-1', x: 50, y: 10, name: 'Top' }],
          waves: [
            {
              id: 'wave-1',
              name: 'Wave 1',
              waveNumber: 1,
              startDelay: 0,
              spawns: [
                {
                  id: 'spawn-1-1',
                  enemyId: 'enemy-1',
                  spawnPointId: 'spawn-1',
                  customX: 50,
                  customY: 10,
                  delay: 0,
                  formation: 'single',
                  count: 1,
                  spacing: 0,
                },
              ],
              trigger: 'auto',
              timerValue: 0,
              clearPercentage: 100,
            },
          ],
          bossId: null,
          bossAppearAfterWave: 0,
          background: {
            assetId: null,
            scrollSpeed: 50,
            scrollAngle: 0,
            loop: true,
          },
          endCondition: 'waves_complete',
          endConditionValue: 0,
          hasCheckpoints: false,
          musicId: null,
          musicVolume: 0.8,
        },
      },
    ]),
  },
}))

vi.mock('../../../src/renderer/src/services/PlayerService', () => ({
  PlayerService: {
    getAll: vi.fn(() => [
      {
        id: 'player-1',
        projectId: 'test-project',
        name: 'Default Player',
        speed: 250,
        focusSpeed: 100,
        hitboxRadius: 3,
        grazeRadius: 24,
        fireRate: 10,
        bulletDamage: 1,
        bulletSpeed: 600,
        lives: 3,
        bombs: 3,
      },
    ]),
  },
}))

vi.mock('../../../src/renderer/src/services/VfxService', () => ({
  VfxService: {
    getAll: vi.fn(() => [
      {
        id: 'vfx-1',
        projectId: 'test-project',
        name: 'Explosion',
        type: 'explosion',
        duration: 500,
        color: '#f38ba8',
        size: 20,
        particles: 10,
      },
    ]),
  },
}))

vi.mock('../../../src/renderer/src/services/SettingsService', () => ({
  SettingsService: {
    getProjectSettings: vi.fn(() => ({
      title: 'Test Game',
      width: 480,
      height: 640,
      targetFps: 60,
      fullscreen: false,
      vsync: true,
      startingLives: 3,
      continues: 3,
      difficulties: [
        {
          id: 'normal',
          name: 'Normal',
          bulletSpeedMultiplier: 1,
          enemyHealthMultiplier: 1,
          scoreMultiplier: 1,
          bulletDensityMultiplier: 1,
        },
      ],
      defaultDifficulty: 'normal',
    })),
  },
}))

describe('RuntimeExporter', () => {
  describe('export', () => {
    it('should export a project successfully', () => {
      const result = RuntimeExporter.export('test-project')

      expect(result.success).toBe(true)
      expect(result.bundle).toBeDefined()
      expect(result.serialized).toBeDefined()
    })

    it('should include version and timestamp', () => {
      const result = RuntimeExporter.export('test-project')

      expect(result.bundle?.version).toBe('1.0.0')
      expect(result.bundle?.exportedAt).toBeGreaterThan(0)
    })

    it('should export settings', () => {
      const result = RuntimeExporter.export('test-project')
      const settings = result.bundle?.settings

      expect(settings?.title).toBe('Test Game')
      expect(settings?.width).toBe(480)
      expect(settings?.height).toBe(640)
      expect(settings?.targetFps).toBe(60)
    })

    it('should export patterns', () => {
      const result = RuntimeExporter.export('test-project')

      expect(result.stats.patterns).toBe(1)
      expect(result.bundle?.patterns).toHaveLength(1)
      expect(result.bundle?.patterns[0].id).toBe('pattern-1')
      expect(result.bundle?.patterns[0].name).toBe('Test Pattern')
    })

    it('should export enemies', () => {
      const result = RuntimeExporter.export('test-project')

      expect(result.stats.enemies).toBe(1)
      expect(result.bundle?.enemies).toHaveLength(1)
      expect(result.bundle?.enemies[0].id).toBe('enemy-1')
      expect(result.bundle?.enemies[0].health).toBe(10)
    })

    it('should export bosses', () => {
      const result = RuntimeExporter.export('test-project')

      expect(result.stats.bosses).toBe(1)
      expect(result.bundle?.bosses).toHaveLength(1)
      expect(result.bundle?.bosses[0].id).toBe('boss-1')
    })

    it('should export levels', () => {
      const result = RuntimeExporter.export('test-project')

      expect(result.stats.levels).toBe(1)
      expect(result.bundle?.levels).toHaveLength(1)
      expect(result.bundle?.levels[0].id).toBe('level-1')
    })

    it('should export players', () => {
      const result = RuntimeExporter.export('test-project')

      expect(result.stats.players).toBe(1)
      expect(result.bundle?.players).toHaveLength(1)
      expect(result.bundle?.players[0].id).toBe('player-1')
    })

    it('should export vfx', () => {
      const result = RuntimeExporter.export('test-project')

      expect(result.stats.vfx).toBe(1)
      expect(result.bundle?.vfx).toHaveLength(1)
      expect(result.bundle?.vfx[0].id).toBe('vfx-1')
    })

    it('should provide stats in result', () => {
      const result = RuntimeExporter.export('test-project')

      expect(result.stats.patterns).toBe(1)
      expect(result.stats.enemies).toBe(1)
      expect(result.stats.bosses).toBe(1)
      expect(result.stats.levels).toBe(1)
      expect(result.stats.players).toBe(1)
      expect(result.stats.vfx).toBe(1)
    })
  })

  describe('pattern conversion', () => {
    it('should convert pattern data correctly', () => {
      const result = RuntimeExporter.export('test-project')
      const pattern = result.bundle?.patterns[0]

      expect(pattern?.duration).toBe(5000)
      expect(pattern?.looping).toBe(true)
      expect(pattern?.emitters).toHaveLength(1)
    })

    it('should convert emitter data correctly', () => {
      const result = RuntimeExporter.export('test-project')
      const emitter = result.bundle?.patterns[0].emitters[0]

      expect(emitter?.type).toBe('radial')
      expect(emitter?.bulletCount).toBe(8)
      expect(emitter?.bulletSpeed).toBe(200)
      expect(emitter?.fireRate).toBe(10)
    })

    it('should convert motion data correctly', () => {
      const result = RuntimeExporter.export('test-project')
      const motion = result.bundle?.patterns[0].emitters[0].motion

      expect(motion?.type).toBe('linear')
      expect(motion?.speedCurve).toBe('constant')
      expect(motion?.initialSpeed).toBe(200)
    })

    it('should convert symmetry data correctly', () => {
      const result = RuntimeExporter.export('test-project')
      const symmetry = result.bundle?.patterns[0].emitters[0].symmetry

      expect(symmetry?.enabled).toBe(false)
      expect(symmetry?.type).toBe('radial')
      expect(symmetry?.count).toBe(2)
    })
  })

  describe('enemy conversion', () => {
    it('should convert enemy health and hitbox', () => {
      const result = RuntimeExporter.export('test-project')
      const enemy = result.bundle?.enemies[0]

      expect(enemy?.health).toBe(10)
      expect(enemy?.hitboxRadius).toBe(16)
    })

    it('should convert enemy phases', () => {
      const result = RuntimeExporter.export('test-project')
      const phases = result.bundle?.enemies[0].phases

      expect(phases).toHaveLength(1)
      expect(phases?.[0].patternId).toBe('pattern-1')
      expect(phases?.[0].duration).toBe(5000)
    })
  })

  describe('boss conversion', () => {
    it('should calculate total health from phases', () => {
      const result = RuntimeExporter.export('test-project')
      const boss = result.bundle?.bosses[0]

      expect(boss?.totalHealth).toBe(100)
    })

    it('should convert boss phases', () => {
      const result = RuntimeExporter.export('test-project')
      const phases = result.bundle?.bosses[0].phases

      expect(phases).toHaveLength(1)
      expect(phases?.[0].name).toBe('Phase 1')
      expect(phases?.[0].health).toBe(100)
    })
  })

  describe('level conversion', () => {
    it('should convert level metadata', () => {
      const result = RuntimeExporter.export('test-project')
      const level = result.bundle?.levels[0]

      expect(level?.name).toBe('Test Level')
      expect(level?.sortOrder).toBe(0)
      expect(level?.difficulty).toBe(5)
    })

    it('should convert waves', () => {
      const result = RuntimeExporter.export('test-project')
      const waves = result.bundle?.levels[0].waves

      expect(waves).toHaveLength(1)
      expect(waves?.[0].waveNumber).toBe(1)
    })

    it('should convert spawns with positions', () => {
      const result = RuntimeExporter.export('test-project')
      const spawns = result.bundle?.levels[0].waves[0].spawns

      expect(spawns).toHaveLength(1)
      expect(spawns?.[0].enemyId).toBe('enemy-1')
      expect(spawns?.[0].position).toBeDefined()
    })
  })

  describe('serialization', () => {
    it('should serialize to JSON by default', () => {
      const result = RuntimeExporter.export('test-project')

      expect(result.serialized).toBeDefined()
      expect(() => JSON.parse(result.serialized!)).not.toThrow()
    })

    it('should serialize with pretty printing by default', () => {
      const result = RuntimeExporter.export('test-project')

      expect(result.serialized).toContain('\n')
    })

    it('should minify when requested', () => {
      const result = RuntimeExporter.export('test-project', { minify: true })

      expect(result.serialized).not.toContain('\n  ')
    })

    it('should export as module when requested', () => {
      const result = RuntimeExporter.export('test-project', { format: 'module' })

      expect(result.serialized).toContain('export const gameData')
      expect(result.serialized).toContain('export default gameData')
    })

    it('should include header comments in module format', () => {
      const result = RuntimeExporter.export('test-project', { format: 'module' })

      expect(result.serialized).toContain('// Auto-generated by Bullet Editor')
      expect(result.serialized).toContain('// Version: 1.0.0')
    })
  })

  describe('selective export', () => {
    it('should filter patterns by ID', () => {
      const result = RuntimeExporter.export('test-project', {
        selectedItems: { patterns: [] },
      })

      expect(result.stats.patterns).toBe(0)
    })

    it('should filter enemies by ID', () => {
      const result = RuntimeExporter.export('test-project', {
        selectedItems: { enemies: [] },
      })

      expect(result.stats.enemies).toBe(0)
    })
  })

  describe('error handling', () => {
    it('should return zero stats when no data', () => {
      // Export with empty selection to verify graceful handling
      const result = RuntimeExporter.export('test-project', {
        selectedItems: {
          patterns: [],
          enemies: [],
          bosses: [],
          levels: [],
          players: [],
          vfx: [],
        },
      })

      expect(result.success).toBe(true)
      expect(result.stats.patterns).toBe(0)
      expect(result.stats.enemies).toBe(0)
    })
  })
})
