/**
 * Game runtime orchestrator.
 *
 * Coordinates all runtime executors (EventBus, PatternExecutor,
 * TimelineExecutor, ScriptExecutor, LevelSequencer, EntityRuntime)
 * into a unified game loop for preview execution.
 *
 * @module services/GameRuntime
 */

import { EventBus, globalEventBus } from './EventBus'
import type {
  GameEventType,
  SpawnEventData,
  PatternEventData,
  AudioEventData,
  VfxEventData,
  TimelineEventData,
  ScriptEventData,
} from './EventBus'
import { PatternExecutor } from './PatternExecutor'
import { TimelineExecutor } from './TimelineExecutor'
import { ScriptExecutor } from './ScriptExecutor'
import type { ScriptAction } from './ScriptExecutor'
import { LevelSequencer } from './LevelSequencer'
import type { SpawnEvent, LevelProgress } from './LevelSequencer'
import { EntityRuntime } from './EntityRuntime'
import type {
  PlayerEntity,
  EnemyEntity,
  BossEntity,
  AnyEntity,
} from './EntityRuntime'
import type { Pattern } from './PatternService'
import type { Timeline } from '../types/timeline'
import type { Level } from '../types/level'
import type { ScriptGraph } from '../types/scriptNode'
import type {
  Vector2,
  BulletEntity,
  PreviewInput,
  PreviewStats,
  PlaybackState,
  SpeedPreset,
} from '../types/preview'

/**
 * Game runtime configuration.
 */
export interface GameRuntimeConfig {
  /** Screen width */
  screenWidth: number
  /** Screen height */
  screenHeight: number
  /** Player movement speed (focused) */
  playerSpeedFocused: number
  /** Player movement speed (normal) */
  playerSpeedNormal: number
  /** Player bullet fire rate (shots per second) */
  playerFireRate: number
  /** Player bullet damage */
  playerBulletDamage: number
  /** Player bullet speed */
  playerBulletSpeed: number
  /** Enable player invincibility (debug) */
  invincibleMode: boolean
}

/**
 * Default game runtime configuration.
 */
export const DEFAULT_RUNTIME_CONFIG: GameRuntimeConfig = {
  screenWidth: 480,
  screenHeight: 640,
  playerSpeedFocused: 100,
  playerSpeedNormal: 250,
  playerFireRate: 10,
  playerBulletDamage: 1,
  playerBulletSpeed: 600,
  invincibleMode: false,
}

/**
 * Unified game state from all systems.
 */
export interface GameState {
  /** Playback state */
  playbackState: PlaybackState
  /** Playback speed */
  speed: SpeedPreset
  /** Current frame */
  frame: number
  /** Elapsed time in ms */
  elapsedTime: number
  /** Delta time for current frame */
  deltaTime: number
  /** Player entity */
  player: PlayerEntity | null
  /** Enemy entities */
  enemies: EnemyEntity[]
  /** Boss entity */
  boss: BossEntity | null
  /** Bullet entities */
  bullets: BulletEntity[]
  /** All entities (for rendering) */
  entities: AnyEntity[]
  /** Level progress */
  levelProgress: LevelProgress | null
  /** Current score */
  score: number
  /** Graze count */
  grazeCount: number
  /** Statistics */
  stats: PreviewStats
}

/**
 * Asset lookup functions for runtime.
 */
export interface AssetLookup {
  getPattern: (patternId: string) => Pattern | undefined
  getEnemy: (enemyId: string) => { health: number; patterns: string[] } | undefined
  getBoss: (bossId: string) => { health: number; phases: number[] } | undefined
}

/**
 * Game runtime class.
 */
export class GameRuntime {
  // Core systems
  private eventBus: EventBus
  private patternExecutor: PatternExecutor
  private timelineExecutor: TimelineExecutor
  private scriptExecutor: ScriptExecutor
  private levelSequencer: LevelSequencer
  private entityRuntime: EntityRuntime

  // Configuration
  private config: GameRuntimeConfig

  // State
  private playbackState: PlaybackState = 'stopped'
  private speed: SpeedPreset = 1
  private frame: number = 0
  private elapsedTime: number = 0
  private lastTimestamp: number = 0
  private animationFrameId: number | null = null

  // Input
  private input: PreviewInput = {
    movement: { x: 0, y: 0 },
    fire: false,
    focus: false,
    bomb: false,
  }
  private playerFireTimer: number = 0

  // Assets
  private assetLookup: AssetLookup | null = null
  private loadedPatterns: Map<string, Pattern> = new Map()

  // Statistics
  private stats: PreviewStats = {
    fps: 60,
    frameTime: 16.67,
    bulletsSpawned: 0,
    bulletsOnScreen: 0,
    peakBullets: 0,
    enemiesSpawned: 0,
    enemiesDestroyed: 0,
    playerDeaths: 0,
    totalGraze: 0,
  }

  // Callbacks
  private onStateChange?: (state: GameState) => void

  constructor(config: Partial<GameRuntimeConfig> = {}) {
    this.config = { ...DEFAULT_RUNTIME_CONFIG, ...config }

    // Create event bus
    this.eventBus = new EventBus()

    // Create executors with shared event bus
    this.patternExecutor = new PatternExecutor(this.eventBus)
    this.timelineExecutor = new TimelineExecutor(this.eventBus)
    this.scriptExecutor = new ScriptExecutor(this.eventBus)
    this.levelSequencer = new LevelSequencer(this.eventBus)
    this.entityRuntime = new EntityRuntime(this.eventBus)

    // Configure screen bounds
    this.entityRuntime.setScreenBounds(
      this.config.screenWidth,
      this.config.screenHeight
    )
    this.levelSequencer.setScreenDimensions(
      this.config.screenWidth,
      this.config.screenHeight
    )

    // Subscribe to events
    this.subscribeToEvents()
  }

  /**
   * Sets up event subscriptions between systems.
   */
  private subscribeToEvents(): void {
    // Pattern events
    this.eventBus.on<PatternEventData>('spawn:pattern', (event) => {
      this.handleSpawnPattern(event)
    })

    // Enemy spawn events from level sequencer
    this.eventBus.on<SpawnEventData>('spawn:enemy', (event) => {
      this.handleSpawnEnemy(event)
    })

    // Boss spawn events
    this.eventBus.on<SpawnEventData>('spawn:boss', (event) => {
      this.handleSpawnBoss(event)
    })

    // Entity destruction
    this.eventBus.on('entity:destroy', (event) => {
      if (event.entityType === 'enemy') {
        this.stats.enemiesDestroyed++
        this.levelSequencer.notifyEnemyDestroyed(undefined, 100)
      }
    })

    // Player events
    this.eventBus.on('player:damage', () => {
      if (!this.config.invincibleMode) {
        this.stats.playerDeaths++
      }
    })

    // Audio events (can be handled by audio system)
    this.eventBus.on<AudioEventData>('audio:play', (_event) => {
      // Audio playback would be handled here
    })

    // VFX events
    this.eventBus.on<VfxEventData>('vfx:play', (event) => {
      this.entityRuntime.createVfx(event.vfxId, event.position)
    })
  }

  /**
   * Handles pattern spawn events.
   */
  private handleSpawnPattern(event: PatternEventData): void {
    const pattern = this.loadedPatterns.get(event.patternId)
    if (!pattern && this.assetLookup) {
      const fetched = this.assetLookup.getPattern(event.patternId)
      if (fetched) {
        this.loadedPatterns.set(event.patternId, fetched)
        this.patternExecutor.startPattern(fetched, event.position, {
          rotation: event.rotation,
          looping: event.loop,
        })
      }
    } else if (pattern) {
      this.patternExecutor.startPattern(pattern, event.position, {
        rotation: event.rotation,
        looping: event.loop,
      })
    }
  }

  /**
   * Handles enemy spawn events.
   */
  private handleSpawnEnemy(event: SpawnEventData): void {
    const enemyConfig = this.assetLookup?.getEnemy(event.entityId)

    const enemy = this.entityRuntime.createEnemy(
      {
        enemyId: event.entityId,
        position: event.position,
        formationIndex: 0,
        formationTotal: 1,
        waveId: '',
      },
      {
        health: enemyConfig?.health ?? 10,
        points: 100,
      }
    )

    // Start enemy patterns
    if (enemyConfig?.patterns) {
      for (const patternId of enemyConfig.patterns) {
        const pattern = this.loadedPatterns.get(patternId) ??
          this.assetLookup?.getPattern(patternId)
        if (pattern) {
          this.loadedPatterns.set(patternId, pattern)
          const instanceId = this.patternExecutor.startPattern(
            pattern,
            enemy.position,
            { looping: true }
          )
          enemy.patternInstances.push(instanceId)
        }
      }
    }

    this.stats.enemiesSpawned++
  }

  /**
   * Handles boss spawn events.
   */
  private handleSpawnBoss(event: SpawnEventData): void {
    const bossConfig = this.assetLookup?.getBoss(event.entityId)

    this.entityRuntime.createBoss(event.entityId, event.position, {
      health: bossConfig?.health ?? 500,
      phaseHealth: bossConfig?.phases ?? [500],
    })
  }

  /**
   * Sets the asset lookup functions.
   */
  setAssetLookup(lookup: AssetLookup): void {
    this.assetLookup = lookup
  }

  /**
   * Registers a pattern for use.
   */
  registerPattern(pattern: Pattern): void {
    this.loadedPatterns.set(pattern.id, pattern)
  }

  /**
   * Loads a level for execution.
   */
  loadLevel(level: Level): void {
    this.levelSequencer.loadLevel(level)
  }

  /**
   * Loads a timeline for execution.
   */
  loadTimeline(timeline: Timeline): void {
    this.timelineExecutor.loadTimeline(timeline)
  }

  /**
   * Loads a script for execution.
   */
  loadScript(script: ScriptGraph): void {
    this.scriptExecutor.loadGraph(script)
  }

  /**
   * Sets the state change callback.
   */
  setOnStateChange(callback: (state: GameState) => void): void {
    this.onStateChange = callback
  }

  /**
   * Creates the player entity.
   */
  createPlayer(position?: Vector2): void {
    const pos = position ?? {
      x: this.config.screenWidth / 2,
      y: this.config.screenHeight - 80,
    }

    this.entityRuntime.createPlayer(pos, {
      lives: 3,
      bombs: 3,
      hitboxRadius: 3,
    })
  }

  /**
   * Starts the game runtime.
   */
  start(): void {
    if (this.playbackState === 'playing') return

    this.playbackState = 'playing'
    this.lastTimestamp = performance.now()

    // Start subsystems
    this.levelSequencer.start()
    this.timelineExecutor.play()
    this.scriptExecutor.start()

    // Start game loop
    this.gameLoop()
  }

  /**
   * Pauses the game runtime.
   */
  pause(): void {
    if (this.playbackState !== 'playing') return

    this.playbackState = 'paused'
    this.levelSequencer.pause()
    this.timelineExecutor.pause()

    if (this.animationFrameId !== null) {
      cancelAnimationFrame(this.animationFrameId)
      this.animationFrameId = null
    }
  }

  /**
   * Resumes the game runtime.
   */
  resume(): void {
    if (this.playbackState !== 'paused') return

    this.playbackState = 'playing'
    this.lastTimestamp = performance.now()
    this.levelSequencer.resume()
    this.timelineExecutor.resume()

    this.gameLoop()
  }

  /**
   * Stops the game runtime.
   */
  stop(): void {
    this.playbackState = 'stopped'

    if (this.animationFrameId !== null) {
      cancelAnimationFrame(this.animationFrameId)
      this.animationFrameId = null
    }

    // Stop subsystems
    this.levelSequencer.stop()
    this.timelineExecutor.stop()
    this.scriptExecutor.stop()
    this.patternExecutor.stopAllPatterns()
  }

  /**
   * Steps forward one frame.
   */
  step(): void {
    if (this.playbackState === 'playing') return

    this.playbackState = 'stepping'
    this.update(16.67 * this.speed)
    this.playbackState = 'paused'
  }

  /**
   * Sets playback speed.
   */
  setSpeed(speed: SpeedPreset): void {
    this.speed = speed
  }

  /**
   * Sets player input state.
   */
  setInput(input: Partial<PreviewInput>): void {
    this.input = { ...this.input, ...input }
  }

  /**
   * Sets invincibility mode.
   */
  setInvincibleMode(enabled: boolean): void {
    this.config.invincibleMode = enabled
  }

  /**
   * Main game loop.
   */
  private gameLoop(): void {
    if (this.playbackState !== 'playing') return

    const now = performance.now()
    const rawDelta = now - this.lastTimestamp
    this.lastTimestamp = now

    // Apply speed multiplier and cap delta
    const deltaTime = Math.min(rawDelta * this.speed, 100)

    // Update game
    this.update(deltaTime)

    // Update stats
    this.stats.frameTime = rawDelta
    this.stats.fps = Math.round(1000 / rawDelta)

    // Schedule next frame
    this.animationFrameId = requestAnimationFrame(() => this.gameLoop())
  }

  /**
   * Updates all game systems.
   */
  private update(deltaTime: number): void {
    this.frame++
    this.elapsedTime += deltaTime

    const player = this.entityRuntime.getPlayer()
    const playerPosition = player?.position

    // Update player input
    this.updatePlayerInput(deltaTime)

    // Update level sequencer
    const levelSpawns = this.levelSequencer.update(deltaTime)
    for (const spawn of levelSpawns) {
      this.handleLevelSpawn(spawn)
    }

    // Update timeline executor
    const timelineEvents = this.timelineExecutor.update(deltaTime)
    for (const event of timelineEvents) {
      this.handleTimelineEvent(event)
    }

    // Update script executor
    const scriptResult = this.scriptExecutor.update(deltaTime, playerPosition)
    for (const action of scriptResult.actions) {
      this.handleScriptAction(action)
    }

    // Update pattern executor
    const patternResult = this.patternExecutor.update(deltaTime, playerPosition)
    this.entityRuntime.addBullets(patternResult.bullets)
    this.stats.bulletsSpawned += patternResult.bullets.length

    // Update entity runtime
    const entityResult = this.entityRuntime.update(deltaTime)

    // Update pattern positions for enemies
    this.updateEnemyPatternPositions()

    // Handle entity results
    this.stats.totalGraze += entityResult.grazes.length

    // Update bullet stats
    this.stats.bulletsOnScreen = this.entityRuntime.getBulletCount()
    this.stats.peakBullets = Math.max(
      this.stats.peakBullets,
      this.stats.bulletsOnScreen
    )

    // Notify state change
    this.notifyStateChange(deltaTime)
  }

  /**
   * Updates player based on input.
   */
  private updatePlayerInput(deltaTime: number): void {
    const player = this.entityRuntime.getPlayer()
    if (!player?.active) return

    const dt = deltaTime / 1000
    const speed = this.input.focus
      ? this.config.playerSpeedFocused
      : this.config.playerSpeedNormal

    // Update player position
    player.position.x += this.input.movement.x * speed * dt
    player.position.y += this.input.movement.y * speed * dt

    // Clamp to screen bounds
    const margin = 10
    player.position.x = Math.max(
      margin,
      Math.min(this.config.screenWidth - margin, player.position.x)
    )
    player.position.y = Math.max(
      margin,
      Math.min(this.config.screenHeight - margin, player.position.y)
    )

    // Update focus state
    player.focused = this.input.focus

    // Player firing
    if (this.input.fire) {
      this.playerFireTimer += deltaTime
      const fireInterval = 1000 / this.config.playerFireRate

      while (this.playerFireTimer >= fireInterval) {
        this.playerFireTimer -= fireInterval
        this.spawnPlayerBullet(player)
      }
    } else {
      this.playerFireTimer = 0
    }
  }

  /**
   * Spawns a player bullet.
   */
  private spawnPlayerBullet(player: PlayerEntity): void {
    const bullet: BulletEntity = {
      id: `player-bullet-${this.frame}-${Math.random().toString(36).slice(2, 6)}`,
      type: 'bullet',
      position: { x: player.position.x, y: player.position.y - 10 },
      velocity: { x: 0, y: -this.config.playerBulletSpeed },
      rotation: -Math.PI / 2,
      scale: 1,
      active: true,
      age: 0,
      source: 'player',
      damage: this.config.playerBulletDamage,
      hitboxRadius: 4,
      visualRadius: 6,
      color: '#89b4fa',
      grazed: false,
    }

    this.entityRuntime.addBullets([bullet])
  }

  /**
   * Handles spawn events from level sequencer.
   */
  private handleLevelSpawn(spawn: SpawnEvent): void {
    const enemyConfig = this.assetLookup?.getEnemy(spawn.enemyId)

    const enemy = this.entityRuntime.createEnemy(spawn, {
      health: enemyConfig?.health ?? 10,
      points: 100,
    })

    // Start enemy patterns
    if (enemyConfig?.patterns) {
      for (const patternId of enemyConfig.patterns) {
        const pattern = this.loadedPatterns.get(patternId) ??
          this.assetLookup?.getPattern(patternId)
        if (pattern) {
          this.loadedPatterns.set(patternId, pattern)
          const instanceId = this.patternExecutor.startPattern(
            pattern,
            enemy.position,
            { looping: true }
          )
          enemy.patternInstances.push(instanceId)
        }
      }
    }

    this.stats.enemiesSpawned++
  }

  /**
   * Handles timeline events.
   */
  private handleTimelineEvent(event: import('../types/timeline').TimelineEvent): void {
    switch (event.type) {
      case 'spawn':
        this.eventBus.emit('spawn:enemy', {
          timestamp: Date.now(),
          entityType: 'enemy',
          entityId: (event.data as { entityId?: string })?.entityId ?? '',
          position: (event.data as { position?: Vector2 })?.position ?? { x: 240, y: 100 },
          source: 'TimelineExecutor',
        })
        break

      case 'pattern':
        this.eventBus.emit('spawn:pattern', {
          timestamp: Date.now(),
          patternId: (event.data as { patternId?: string })?.patternId ?? '',
          position: (event.data as { position?: Vector2 })?.position ?? { x: 240, y: 100 },
          source: 'TimelineExecutor',
        })
        break

      case 'audio':
        this.eventBus.emit('audio:play', {
          timestamp: Date.now(),
          audioId: (event.data as { audioId?: string })?.audioId ?? '',
          action: 'play',
          source: 'TimelineExecutor',
        })
        break

      case 'vfx':
        this.eventBus.emit('vfx:play', {
          timestamp: Date.now(),
          vfxId: (event.data as { vfxId?: string })?.vfxId ?? '',
          position: (event.data as { position?: Vector2 })?.position ?? { x: 240, y: 320 },
          source: 'TimelineExecutor',
        })
        break
    }
  }

  /**
   * Handles script actions.
   */
  private handleScriptAction(action: ScriptAction): void {
    switch (action.type) {
      case 'spawnEnemy':
        this.eventBus.emit('spawn:enemy', {
          timestamp: Date.now(),
          entityType: 'enemy',
          entityId: action.data.enemyId as string,
          position: action.data.position as Vector2,
          source: 'ScriptExecutor',
        })
        break

      case 'firePattern':
        this.eventBus.emit('spawn:pattern', {
          timestamp: Date.now(),
          patternId: action.data.patternId as string,
          position: action.data.position as Vector2,
          rotation: action.data.rotation as number,
          source: 'ScriptExecutor',
        })
        break

      case 'playAudio':
        this.eventBus.emit('audio:play', {
          timestamp: Date.now(),
          audioId: action.data.audioId as string,
          action: 'play',
          volume: action.data.volume as number,
          source: 'ScriptExecutor',
        })
        break

      case 'playVfx':
        this.eventBus.emit('vfx:play', {
          timestamp: Date.now(),
          vfxId: action.data.vfxId as string,
          position: action.data.position as Vector2,
          source: 'ScriptExecutor',
        })
        break
    }
  }

  /**
   * Updates pattern positions to follow enemies.
   */
  private updateEnemyPatternPositions(): void {
    const enemies = this.entityRuntime.getEntitiesByType('enemy')

    for (const enemy of enemies) {
      for (const instanceId of enemy.patternInstances) {
        this.patternExecutor.updatePatternPosition(instanceId, enemy.position)
      }
    }

    // Update boss patterns
    const boss = this.entityRuntime.getBoss()
    if (boss) {
      for (const instanceId of boss.patternInstances) {
        this.patternExecutor.updatePatternPosition(instanceId, boss.position)
      }
    }
  }

  /**
   * Notifies the state change callback.
   */
  private notifyStateChange(deltaTime: number): void {
    if (!this.onStateChange) return

    const state = this.getState()
    state.deltaTime = deltaTime
    this.onStateChange(state)
  }

  /**
   * Gets the current game state.
   */
  getState(): GameState {
    const player = this.entityRuntime.getPlayer()
    const boss = this.entityRuntime.getBoss()
    const enemies = this.entityRuntime.getEntitiesByType('enemy')
    const bullets = this.entityRuntime.getEntitiesByType('bullet') as unknown as BulletEntity[]
    const entities = this.entityRuntime.getEntities()

    return {
      playbackState: this.playbackState,
      speed: this.speed,
      frame: this.frame,
      elapsedTime: this.elapsedTime,
      deltaTime: 0,
      player,
      enemies,
      boss,
      bullets,
      entities,
      levelProgress: this.levelSequencer.getLevel()
        ? this.levelSequencer.getProgress()
        : null,
      score: this.levelSequencer.getScore() + (player?.grazeCount ?? 0) * 10,
      grazeCount: player?.grazeCount ?? 0,
      stats: { ...this.stats },
    }
  }

  /**
   * Gets the event bus.
   */
  getEventBus(): EventBus {
    return this.eventBus
  }

  /**
   * Gets the pattern executor.
   */
  getPatternExecutor(): PatternExecutor {
    return this.patternExecutor
  }

  /**
   * Gets the entity runtime.
   */
  getEntityRuntime(): EntityRuntime {
    return this.entityRuntime
  }

  /**
   * Resets the runtime.
   */
  reset(): void {
    this.stop()

    // Reset state
    this.frame = 0
    this.elapsedTime = 0
    this.playerFireTimer = 0

    // Reset stats
    this.stats = {
      fps: 60,
      frameTime: 16.67,
      bulletsSpawned: 0,
      bulletsOnScreen: 0,
      peakBullets: 0,
      enemiesSpawned: 0,
      enemiesDestroyed: 0,
      playerDeaths: 0,
      totalGraze: 0,
    }

    // Reset subsystems
    this.patternExecutor.reset()
    this.timelineExecutor.reset()
    this.scriptExecutor.reset()
    this.levelSequencer.reset()
    this.entityRuntime.reset()

    // Notify state change
    this.notifyStateChange(0)
  }

  /**
   * Destroys the runtime.
   */
  destroy(): void {
    this.stop()
    this.eventBus.clear()
  }
}

/**
 * Creates a new game runtime instance.
 */
export function createGameRuntime(
  config?: Partial<GameRuntimeConfig>
): GameRuntime {
  return new GameRuntime(config)
}

export default GameRuntime
