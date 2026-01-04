/**
 * Runtime exporter service.
 *
 * Exports project data in a format optimized for GameRuntime execution
 * in standalone games. Creates a single bundle with all game data.
 *
 * @module services/RuntimeExporter
 */

import type { Pattern } from './PatternService'
import type { GameSettings, DifficultyLevel } from '../types/settings'
import type { Level, LevelWave, LevelSpawn } from '../types/level'
import type { Enemy, EnemyPhase } from '../types/enemy'
import type { Boss, BossPhase } from '../types/boss'
import type { Player } from '../types/player'
import type { Vfx } from '../types/vfx'
import { PatternService } from './PatternService'
import { EnemyService } from './EnemyService'
import { BossService } from './BossService'
import { LevelService } from './LevelService'
import { PlayerService } from './PlayerService'
import { VfxService } from './VfxService'
import { SettingsService } from './SettingsService'
import { createDefaultGameSettings } from '../types/settings'

/**
 * Runtime-optimized pattern data.
 */
export interface RuntimePattern {
  id: string
  name: string
  duration: number
  looping: boolean
  emitters: RuntimeEmitter[]
}

/**
 * Runtime-optimized emitter data.
 */
export interface RuntimeEmitter {
  type: 'radial' | 'linear' | 'arc'
  bulletCount: number
  bulletSpeed: number
  fireRate: number
  startAngle: number
  endAngle: number
  spreadAngle: number
  rotationSpeed: number
  aimAtPlayer: boolean
  motion: {
    type: 'linear' | 'curved' | 'homing' | 'wave' | 'spiral'
    speedCurve: 'constant' | 'accelerating' | 'decelerating'
    acceleration: number
    curvature: number
    waveAmplitude: number
    waveFrequency: number
    spiralExpansion: number
    initialSpeed: number
    finalSpeed: number
    rotationSpeed: number
    inheritAngle: boolean
  }
  symmetry: {
    enabled: boolean
    type: 'radial' | 'mirror' | 'point'
    count: number
  }
}

/**
 * Runtime-optimized enemy data.
 */
export interface RuntimeEnemy {
  id: string
  name: string
  health: number
  hitboxRadius: number
  patterns: string[]
  phases: RuntimeEnemyPhase[]
}

/**
 * Runtime enemy phase data.
 */
export interface RuntimeEnemyPhase {
  patternId: string | null
  duration: number
  healthThreshold: number
}

/**
 * Runtime-optimized boss data.
 */
export interface RuntimeBoss {
  id: string
  name: string
  totalHealth: number
  hitboxRadius: number
  phases: RuntimeBossPhase[]
}

/**
 * Runtime boss phase data.
 */
export interface RuntimeBossPhase {
  name: string
  health: number
  patterns: string[]
  duration: number
  invulnerable: boolean
  transition: {
    type: 'health' | 'time' | 'manual'
    value: number
  }
}

/**
 * Runtime-optimized level data.
 */
export interface RuntimeLevel {
  id: string
  name: string
  sortOrder: number
  difficulty: number
  waves: RuntimeWave[]
  bossId: string | null
  bossAppearAfterWave: number
  background: {
    assetId: string | null
    scrollSpeed: number
    scrollAngle: number
    loop: boolean
  }
  endCondition: 'waves_complete' | 'boss_defeated' | 'time_limit' | 'score'
  endConditionValue: number
  musicId: string | null
  musicVolume: number
}

/**
 * Runtime wave data.
 */
export interface RuntimeWave {
  id: string
  name: string
  waveNumber: number
  startDelay: number
  spawns: RuntimeSpawn[]
  trigger: 'auto' | 'timer' | 'clear_percentage' | 'boss_phase'
  timerValue: number
  clearPercentage: number
}

/**
 * Runtime spawn data.
 */
export interface RuntimeSpawn {
  id: string
  enemyId: string
  position: { x: number; y: number }
  delay: number
  formation: 'single' | 'line' | 'v' | 'circle' | 'random'
  count: number
  spacing: number
}

/**
 * Runtime player configuration.
 */
export interface RuntimePlayer {
  id: string
  name: string
  speed: number
  focusSpeed: number
  hitboxRadius: number
  grazeRadius: number
  fireRate: number
  bulletDamage: number
  bulletSpeed: number
  lives: number
  bombs: number
}

/**
 * Runtime VFX definition.
 */
export interface RuntimeVfx {
  id: string
  name: string
  type: 'explosion' | 'hit' | 'spawn' | 'death' | 'graze' | 'custom'
  duration: number
  color: string
  size: number
  particles: number
}

/**
 * Complete runtime game bundle.
 */
export interface RuntimeBundle {
  version: string
  exportedAt: number
  settings: RuntimeSettings
  patterns: RuntimePattern[]
  enemies: RuntimeEnemy[]
  bosses: RuntimeBoss[]
  levels: RuntimeLevel[]
  players: RuntimePlayer[]
  vfx: RuntimeVfx[]
}

/**
 * Runtime game settings.
 */
export interface RuntimeSettings {
  title: string
  width: number
  height: number
  targetFps: number
  fullscreen: boolean
  vsync: boolean
  startingLives: number
  continues: number
  difficulties: DifficultyLevel[]
  defaultDifficulty: string
}

/**
 * Export options.
 */
export interface RuntimeExportOptions {
  /** Include debug information */
  includeDebug?: boolean
  /** Minify the output */
  minify?: boolean
  /** Output format */
  format?: 'json' | 'module'
  /** Only export specific items */
  selectedItems?: {
    patterns?: string[]
    enemies?: string[]
    bosses?: string[]
    levels?: string[]
    players?: string[]
    vfx?: string[]
  }
}

/**
 * Export result.
 */
export interface RuntimeExportResult {
  success: boolean
  bundle?: RuntimeBundle
  serialized?: string
  error?: string
  stats: {
    patterns: number
    enemies: number
    bosses: number
    levels: number
    players: number
    vfx: number
  }
}

/**
 * Runtime exporter class.
 */
class RuntimeExporterImpl {
  private readonly VERSION = '1.0.0'

  /**
   * Exports a project to runtime format.
   *
   * @param projectId - Project ID to export
   * @param options - Export options
   * @returns Export result with bundle
   */
  export(projectId: string, options: RuntimeExportOptions = {}): RuntimeExportResult {
    try {
      const bundle = this.createBundle(projectId, options)
      const serialized = this.serialize(bundle, options)

      return {
        success: true,
        bundle,
        serialized,
        stats: {
          patterns: bundle.patterns.length,
          enemies: bundle.enemies.length,
          bosses: bundle.bosses.length,
          levels: bundle.levels.length,
          players: bundle.players.length,
          vfx: bundle.vfx.length,
        },
      }
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
        stats: {
          patterns: 0,
          enemies: 0,
          bosses: 0,
          levels: 0,
          players: 0,
          vfx: 0,
        },
      }
    }
  }

  /**
   * Creates the runtime bundle.
   */
  private createBundle(projectId: string, options: RuntimeExportOptions): RuntimeBundle {
    const settings = this.exportSettings(projectId)
    const patterns = this.exportPatterns(projectId, options.selectedItems?.patterns)
    const enemies = this.exportEnemies(projectId, options.selectedItems?.enemies)
    const bosses = this.exportBosses(projectId, options.selectedItems?.bosses)
    const levels = this.exportLevels(projectId, options.selectedItems?.levels)
    const players = this.exportPlayers(projectId, options.selectedItems?.players)
    const vfx = this.exportVfx(projectId, options.selectedItems?.vfx)

    return {
      version: this.VERSION,
      exportedAt: Date.now(),
      settings,
      patterns,
      enemies,
      bosses,
      levels,
      players,
      vfx,
    }
  }

  /**
   * Exports game settings.
   */
  private exportSettings(projectId: string): RuntimeSettings {
    const settings = SettingsService.getProjectSettings(projectId) || createDefaultGameSettings()

    return {
      title: settings.title,
      width: settings.width,
      height: settings.height,
      targetFps: settings.targetFps,
      fullscreen: settings.fullscreen,
      vsync: settings.vsync,
      startingLives: settings.startingLives,
      continues: settings.continues,
      difficulties: settings.difficulties,
      defaultDifficulty: settings.defaultDifficulty,
    }
  }

  /**
   * Exports patterns to runtime format.
   */
  private exportPatterns(projectId: string, selectedIds?: string[]): RuntimePattern[] {
    let patterns = PatternService.getAll(projectId)

    if (selectedIds) {
      patterns = patterns.filter((p) => selectedIds.includes(p.id))
    }

    return patterns.map((pattern) => this.convertPattern(pattern))
  }

  /**
   * Converts a pattern to runtime format.
   */
  private convertPattern(pattern: Pattern): RuntimePattern {
    return {
      id: pattern.id,
      name: pattern.name,
      duration: pattern.data.duration,
      looping: pattern.data.looping,
      emitters: pattern.data.emitters.map((emitter) => ({
        type: emitter.type,
        bulletCount: emitter.bulletCount,
        bulletSpeed: emitter.bulletSpeed,
        fireRate: emitter.fireRate,
        startAngle: emitter.startAngle,
        endAngle: emitter.endAngle,
        spreadAngle: emitter.spreadAngle,
        rotationSpeed: emitter.rotationSpeed,
        aimAtPlayer: emitter.aimAtPlayer,
        motion: {
          type: emitter.motion.type,
          speedCurve: emitter.motion.speedCurve,
          acceleration: emitter.motion.acceleration,
          curvature: emitter.motion.curvature,
          waveAmplitude: emitter.motion.waveAmplitude,
          waveFrequency: emitter.motion.waveFrequency,
          spiralExpansion: emitter.motion.spiralExpansion,
          initialSpeed: emitter.motion.initialSpeed,
          finalSpeed: emitter.motion.finalSpeed,
          rotationSpeed: emitter.motion.rotationSpeed,
          inheritAngle: emitter.motion.inheritAngle,
        },
        symmetry: {
          enabled: emitter.symmetry.enabled,
          type: emitter.symmetry.type,
          count: emitter.symmetry.count,
        },
      })),
    }
  }

  /**
   * Exports enemies to runtime format.
   */
  private exportEnemies(projectId: string, selectedIds?: string[]): RuntimeEnemy[] {
    let enemies = EnemyService.getAll(projectId)

    if (selectedIds) {
      enemies = enemies.filter((e) => selectedIds.includes(e.id))
    }

    return enemies.map((enemy) => this.convertEnemy(enemy))
  }

  /**
   * Converts an enemy to runtime format.
   */
  private convertEnemy(enemy: Enemy): RuntimeEnemy {
    return {
      id: enemy.id,
      name: enemy.name,
      health: enemy.health,
      hitboxRadius: enemy.hitboxRadius || 16,
      patterns: enemy.patterns || [],
      phases: (enemy.phases || []).map((phase) => ({
        patternId: phase.patternId,
        duration: phase.duration,
        healthThreshold: phase.healthThreshold,
      })),
    }
  }

  /**
   * Exports bosses to runtime format.
   */
  private exportBosses(projectId: string, selectedIds?: string[]): RuntimeBoss[] {
    let bosses = BossService.getAll(projectId)

    if (selectedIds) {
      bosses = bosses.filter((b) => selectedIds.includes(b.id))
    }

    return bosses.map((boss) => this.convertBoss(boss))
  }

  /**
   * Converts a boss to runtime format.
   */
  private convertBoss(boss: Boss): RuntimeBoss {
    const phases = boss.phases || []
    const totalHealth = phases.reduce((sum, phase) => sum + phase.health, 0)

    return {
      id: boss.id,
      name: boss.name,
      totalHealth,
      hitboxRadius: boss.hitboxRadius || 32,
      phases: phases.map((phase) => ({
        name: phase.name,
        health: phase.health,
        patterns: phase.patterns || [],
        duration: phase.duration || 0,
        invulnerable: phase.invulnerable || false,
        transition: {
          type: phase.transition?.type || 'health',
          value: phase.transition?.value || 0,
        },
      })),
    }
  }

  /**
   * Exports levels to runtime format.
   */
  private exportLevels(projectId: string, selectedIds?: string[]): RuntimeLevel[] {
    let levels = LevelService.getAll(projectId)

    if (selectedIds) {
      levels = levels.filter((l) => selectedIds.includes(l.id))
    }

    return levels.map((level) => this.convertLevel(level))
  }

  /**
   * Converts a level to runtime format.
   */
  private convertLevel(level: Level): RuntimeLevel {
    const config = level.config

    return {
      id: level.id,
      name: level.name,
      sortOrder: level.sortOrder,
      difficulty: config.difficulty,
      waves: (config.waves || []).map((wave) => this.convertWave(wave, config.spawnPoints)),
      bossId: config.bossId,
      bossAppearAfterWave: config.bossAppearAfterWave || 0,
      background: {
        assetId: config.background.assetId,
        scrollSpeed: config.background.scrollSpeed,
        scrollAngle: config.background.scrollAngle,
        loop: config.background.loop,
      },
      endCondition: config.endCondition,
      endConditionValue: config.endConditionValue,
      musicId: config.musicId,
      musicVolume: config.musicVolume,
    }
  }

  /**
   * Converts a wave to runtime format.
   */
  private convertWave(
    wave: LevelWave,
    spawnPoints: { id: string; x: number; y: number }[]
  ): RuntimeWave {
    return {
      id: wave.id,
      name: wave.name,
      waveNumber: wave.waveNumber,
      startDelay: wave.startDelay,
      spawns: (wave.spawns || []).map((spawn) => this.convertSpawn(spawn, spawnPoints)),
      trigger: wave.trigger,
      timerValue: wave.timerValue,
      clearPercentage: wave.clearPercentage,
    }
  }

  /**
   * Converts a spawn to runtime format.
   */
  private convertSpawn(
    spawn: LevelSpawn,
    spawnPoints: { id: string; x: number; y: number }[]
  ): RuntimeSpawn {
    let position = { x: spawn.customX || 50, y: spawn.customY || 10 }

    // If using a named spawn point, look up its position
    if (spawn.spawnPointId && spawn.spawnPointId !== 'custom') {
      const point = spawnPoints.find((p) => p.id === spawn.spawnPointId)
      if (point) {
        position = { x: point.x, y: point.y }
      }
    }

    return {
      id: spawn.id,
      enemyId: spawn.enemyId,
      position,
      delay: spawn.delay,
      formation: spawn.formation,
      count: spawn.count,
      spacing: spawn.spacing,
    }
  }

  /**
   * Exports players to runtime format.
   */
  private exportPlayers(projectId: string, selectedIds?: string[]): RuntimePlayer[] {
    let players = PlayerService.getAll(projectId)

    if (selectedIds) {
      players = players.filter((p) => selectedIds.includes(p.id))
    }

    return players.map((player) => this.convertPlayer(player))
  }

  /**
   * Converts a player to runtime format.
   */
  private convertPlayer(player: Player): RuntimePlayer {
    return {
      id: player.id,
      name: player.name,
      speed: player.speed || 250,
      focusSpeed: player.focusSpeed || 100,
      hitboxRadius: player.hitboxRadius || 3,
      grazeRadius: player.grazeRadius || 24,
      fireRate: player.fireRate || 10,
      bulletDamage: player.bulletDamage || 1,
      bulletSpeed: player.bulletSpeed || 600,
      lives: player.lives || 3,
      bombs: player.bombs || 3,
    }
  }

  /**
   * Exports VFX to runtime format.
   */
  private exportVfx(projectId: string, selectedIds?: string[]): RuntimeVfx[] {
    let vfx = VfxService.getAll(projectId)

    if (selectedIds) {
      vfx = vfx.filter((v) => selectedIds.includes(v.id))
    }

    return vfx.map((v) => this.convertVfx(v))
  }

  /**
   * Converts VFX to runtime format.
   */
  private convertVfx(vfx: Vfx): RuntimeVfx {
    return {
      id: vfx.id,
      name: vfx.name,
      type: vfx.type || 'explosion',
      duration: vfx.duration || 500,
      color: vfx.color || '#ffffff',
      size: vfx.size || 20,
      particles: vfx.particles || 10,
    }
  }

  /**
   * Serializes the bundle to string.
   */
  private serialize(bundle: RuntimeBundle, options: RuntimeExportOptions): string {
    const { minify = false, format = 'json' } = options

    if (format === 'module') {
      const json = minify ? JSON.stringify(bundle) : JSON.stringify(bundle, null, 2)
      return [
        '// Auto-generated by Bullet Editor Runtime Exporter',
        `// Version: ${this.VERSION}`,
        `// Exported: ${new Date(bundle.exportedAt).toISOString()}`,
        '',
        `export const gameData = ${json};`,
        '',
        'export default gameData;',
      ].join('\n')
    }

    return minify ? JSON.stringify(bundle) : JSON.stringify(bundle, null, 2)
  }

  /**
   * Downloads the exported bundle.
   */
  downloadBundle(bundle: RuntimeBundle, filename: string, options: RuntimeExportOptions = {}): void {
    const serialized = this.serialize(bundle, options)
    const extension = options.format === 'module' ? '.ts' : '.json'
    const mimeType = options.format === 'module' ? 'text/typescript' : 'application/json'

    const blob = new Blob([serialized], { type: mimeType })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${filename}${extension}`
    a.click()
    URL.revokeObjectURL(url)
  }
}

/**
 * Singleton runtime exporter instance.
 */
export const RuntimeExporter = new RuntimeExporterImpl()
export default RuntimeExporter
