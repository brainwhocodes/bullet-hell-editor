/**
 * Level sequencer for managing level progression and spawning.
 *
 * Handles wave progression, enemy spawning, and level state
 * management during gameplay.
 *
 * @module services/LevelSequencer
 */

import type {
  Level,
  LevelConfig,
  LevelWave,
  EnemySpawn,
  SpawnPoint,
} from '../types/level'
import { EventBus } from './EventBus'
import type { Vector2 } from '../types/preview'

/**
 * Level execution state.
 */
export type LevelState = 'idle' | 'playing' | 'paused' | 'completed' | 'failed'

/**
 * Wave execution state.
 */
export interface WaveState {
  /** Wave definition */
  wave: LevelWave
  /** Current state */
  state: 'pending' | 'active' | 'completed'
  /** Time elapsed in wave */
  elapsedTime: number
  /** Spawns that have been executed */
  completedSpawns: Set<string>
  /** Active enemies from this wave */
  activeEnemyCount: number
  /** Total enemies spawned */
  totalSpawned: number
}

/**
 * Spawn event data for enemy creation.
 */
export interface SpawnEvent {
  /** Enemy configuration ID */
  enemyId: string
  /** Spawn position */
  position: Vector2
  /** Formation index (0 for single) */
  formationIndex: number
  /** Total in formation */
  formationTotal: number
  /** Wave ID this spawn belongs to */
  waveId: string
}

/**
 * Level progress info.
 */
export interface LevelProgress {
  /** Current level state */
  state: LevelState
  /** Current wave index (0-based) */
  currentWaveIndex: number
  /** Total waves */
  totalWaves: number
  /** Time elapsed in level */
  elapsedTime: number
  /** Enemies remaining */
  enemiesRemaining: number
  /** Score accumulated */
  score: number
  /** Boss active */
  bossActive: boolean
}

/**
 * Level sequencer class.
 */
export class LevelSequencer {
  private level: Level | null = null
  private config: LevelConfig | null = null
  private state: LevelState = 'idle'
  private waveStates: WaveState[] = []
  private currentWaveIndex: number = -1
  private elapsedTime: number = 0
  private score: number = 0
  private totalEnemiesAlive: number = 0
  private bossActive: boolean = false
  private bossDefeated: boolean = false
  private spawnPointMap: Map<string, SpawnPoint> = new Map()
  private eventBus?: EventBus
  private screenWidth: number = 480
  private screenHeight: number = 640

  constructor(eventBus?: EventBus) {
    this.eventBus = eventBus
  }

  /**
   * Sets the event bus for notifications.
   */
  setEventBus(eventBus: EventBus): void {
    this.eventBus = eventBus
  }

  /**
   * Sets the screen dimensions for spawn calculations.
   */
  setScreenDimensions(width: number, height: number): void {
    this.screenWidth = width
    this.screenHeight = height
  }

  /**
   * Loads a level for execution.
   */
  loadLevel(level: Level): void {
    this.level = level
    this.config = level.config
    this.state = 'idle'
    this.waveStates = []
    this.currentWaveIndex = -1
    this.elapsedTime = 0
    this.score = 0
    this.totalEnemiesAlive = 0
    this.bossActive = false
    this.bossDefeated = false

    // Build spawn point lookup
    this.spawnPointMap.clear()
    for (const point of this.config.spawnPoints) {
      this.spawnPointMap.set(point.id, point)
    }

    // Initialize wave states
    for (const wave of this.config.waves) {
      this.waveStates.push({
        wave,
        state: 'pending',
        elapsedTime: 0,
        completedSpawns: new Set(),
        activeEnemyCount: 0,
        totalSpawned: 0,
      })
    }
  }

  /**
   * Starts level execution.
   */
  start(): void {
    if (!this.level || !this.config) return

    this.state = 'playing'
    this.elapsedTime = 0
    this.currentWaveIndex = -1

    // Start first wave after level start delay
    this.advanceToNextWave()

    this.eventBus?.emit('level:start', {
      timestamp: Date.now(),
      levelId: this.level.id,
      source: 'LevelSequencer',
    })

    // Play music if configured
    if (this.config.musicId) {
      this.eventBus?.emit('audio:play', {
        timestamp: Date.now(),
        audioId: this.config.musicId,
        action: 'play',
        volume: this.config.musicVolume,
        loop: true,
        source: 'LevelSequencer',
      })
    }
  }

  /**
   * Pauses level execution.
   */
  pause(): void {
    if (this.state !== 'playing') return
    this.state = 'paused'

    this.eventBus?.emit('game:pause', {
      timestamp: Date.now(),
      source: 'LevelSequencer',
    })
  }

  /**
   * Resumes level execution.
   */
  resume(): void {
    if (this.state !== 'paused') return
    this.state = 'playing'

    this.eventBus?.emit('game:resume', {
      timestamp: Date.now(),
      source: 'LevelSequencer',
    })
  }

  /**
   * Stops level execution.
   */
  stop(): void {
    if (!this.level) return

    this.state = 'idle'

    this.eventBus?.emit('game:stop', {
      timestamp: Date.now(),
      source: 'LevelSequencer',
    })
  }

  /**
   * Updates level execution and returns spawn events.
   */
  update(deltaTime: number): SpawnEvent[] {
    const spawns: SpawnEvent[] = []

    if (this.state !== 'playing' || !this.config) return spawns

    this.elapsedTime += deltaTime

    // Check level time limit
    if (this.config.duration > 0 && this.elapsedTime >= this.config.duration * 1000) {
      this.handleLevelTimeout()
      return spawns
    }

    // Process current wave
    if (this.currentWaveIndex >= 0 && this.currentWaveIndex < this.waveStates.length) {
      const waveState = this.waveStates[this.currentWaveIndex]

      if (waveState.state === 'active') {
        waveState.elapsedTime += deltaTime
        const waveSpawns = this.processWaveSpawns(waveState)
        spawns.push(...waveSpawns)

        // Check if wave is complete
        if (this.isWaveComplete(waveState)) {
          this.completeWave(waveState)
        }
      }
    }

    // Check for boss spawn
    if (this.config.bossId && !this.bossActive && !this.bossDefeated) {
      if (this.currentWaveIndex >= this.config.bossAppearAfterWave) {
        this.spawnBoss()
      }
    }

    // Check level completion
    this.checkLevelCompletion()

    return spawns
  }

  /**
   * Advances to the next wave.
   */
  private advanceToNextWave(): void {
    if (!this.config) return

    this.currentWaveIndex++

    if (this.currentWaveIndex >= this.waveStates.length) {
      // All waves complete
      return
    }

    const waveState = this.waveStates[this.currentWaveIndex]
    const wave = waveState.wave

    // Check trigger condition
    if (this.canStartWave(wave)) {
      this.startWave(waveState)
    }
  }

  /**
   * Checks if a wave can start based on its trigger.
   */
  private canStartWave(wave: LevelWave): boolean {
    switch (wave.trigger) {
      case 'auto':
        return true

      case 'timer':
        return this.elapsedTime >= wave.timerValue * 1000

      case 'enemies_cleared': {
        if (this.currentWaveIndex === 0) return true
        const prevWave = this.waveStates[this.currentWaveIndex - 1]
        const clearedPercent = prevWave.totalSpawned > 0
          ? ((prevWave.totalSpawned - prevWave.activeEnemyCount) / prevWave.totalSpawned) * 100
          : 100
        return clearedPercent >= wave.clearPercentage
      }

      case 'boss_phase':
        // Would need boss phase info from entity runtime
        return false

      default:
        return true
    }
  }

  /**
   * Starts a wave.
   */
  private startWave(waveState: WaveState): void {
    waveState.state = 'active'
    waveState.elapsedTime = 0

    this.eventBus?.emit('level:wave', {
      timestamp: Date.now(),
      levelId: this.level?.id || '',
      waveIndex: this.currentWaveIndex,
      waveName: waveState.wave.name,
      source: 'LevelSequencer',
    })
  }

  /**
   * Processes spawns for a wave.
   */
  private processWaveSpawns(waveState: WaveState): SpawnEvent[] {
    const spawns: SpawnEvent[] = []
    const wave = waveState.wave

    for (const spawn of wave.spawns) {
      // Skip if already spawned
      if (waveState.completedSpawns.has(spawn.id)) continue

      // Check if delay has passed
      const delayMs = spawn.delay * 1000
      if (waveState.elapsedTime >= delayMs) {
        const spawnEvents = this.createSpawnEvents(spawn, wave.id)
        spawns.push(...spawnEvents)
        waveState.completedSpawns.add(spawn.id)
        waveState.totalSpawned += spawnEvents.length
        waveState.activeEnemyCount += spawnEvents.length
        this.totalEnemiesAlive += spawnEvents.length
      }
    }

    return spawns
  }

  /**
   * Creates spawn events from a spawn definition.
   */
  private createSpawnEvents(spawn: EnemySpawn, waveId: string): SpawnEvent[] {
    const events: SpawnEvent[] = []

    // Get base position
    let basePosition: Vector2
    if (spawn.spawnPointId === 'custom') {
      basePosition = this.percentToPixels(spawn.customX, spawn.customY)
    } else {
      const spawnPoint = this.spawnPointMap.get(spawn.spawnPointId)
      if (spawnPoint) {
        basePosition = this.percentToPixels(spawnPoint.x, spawnPoint.y)
      } else {
        basePosition = this.percentToPixels(spawn.customX, spawn.customY)
      }
    }

    // Generate positions based on formation
    const positions = this.calculateFormationPositions(
      basePosition,
      spawn.formation,
      spawn.count,
      spawn.spacing
    )

    for (let i = 0; i < positions.length; i++) {
      events.push({
        enemyId: spawn.enemyId,
        position: positions[i],
        formationIndex: i,
        formationTotal: positions.length,
        waveId,
      })
    }

    return events
  }

  /**
   * Calculates positions for a formation.
   */
  private calculateFormationPositions(
    center: Vector2,
    formation: EnemySpawn['formation'],
    count: number,
    spacing: number
  ): Vector2[] {
    const positions: Vector2[] = []

    switch (formation) {
      case 'single':
        positions.push({ ...center })
        break

      case 'line': {
        const startX = center.x - ((count - 1) * spacing) / 2
        for (let i = 0; i < count; i++) {
          positions.push({
            x: startX + i * spacing,
            y: center.y,
          })
        }
        break
      }

      case 'v-shape': {
        const halfCount = Math.ceil(count / 2)
        for (let i = 0; i < count; i++) {
          const side = i % 2 === 0 ? -1 : 1
          const depth = Math.floor(i / 2)
          positions.push({
            x: center.x + side * depth * spacing * 0.7,
            y: center.y + depth * spacing,
          })
        }
        break
      }

      case 'circle': {
        const angleStep = (2 * Math.PI) / count
        for (let i = 0; i < count; i++) {
          const angle = i * angleStep - Math.PI / 2
          positions.push({
            x: center.x + Math.cos(angle) * spacing,
            y: center.y + Math.sin(angle) * spacing,
          })
        }
        break
      }

      case 'random': {
        for (let i = 0; i < count; i++) {
          positions.push({
            x: center.x + (Math.random() - 0.5) * spacing * 2,
            y: center.y + (Math.random() - 0.5) * spacing * 2,
          })
        }
        break
      }
    }

    return positions
  }

  /**
   * Converts percentage position to pixels.
   */
  private percentToPixels(percentX: number, percentY: number): Vector2 {
    return {
      x: (percentX / 100) * this.screenWidth,
      y: (percentY / 100) * this.screenHeight,
    }
  }

  /**
   * Checks if a wave is complete.
   */
  private isWaveComplete(waveState: WaveState): boolean {
    // All spawns must be triggered
    return waveState.completedSpawns.size >= waveState.wave.spawns.length
  }

  /**
   * Completes a wave.
   */
  private completeWave(waveState: WaveState): void {
    waveState.state = 'completed'

    // Advance to next wave after start delay
    const nextWaveIndex = this.currentWaveIndex + 1
    if (nextWaveIndex < this.waveStates.length) {
      const nextWave = this.waveStates[nextWaveIndex].wave
      // Schedule next wave start based on trigger
      setTimeout(() => {
        if (this.state === 'playing') {
          this.advanceToNextWave()
        }
      }, nextWave.startDelay * 1000)
    }
  }

  /**
   * Spawns the boss.
   */
  private spawnBoss(): void {
    if (!this.config || !this.config.bossId) return

    this.bossActive = true

    this.eventBus?.emit('spawn:boss', {
      timestamp: Date.now(),
      entityType: 'boss',
      entityId: this.config.bossId,
      position: this.percentToPixels(50, 15),
      source: 'LevelSequencer',
    })
  }

  /**
   * Handles level timeout.
   */
  private handleLevelTimeout(): void {
    // Timeout behavior depends on end condition
    if (this.config?.endCondition === 'timer') {
      this.completeLevel()
    } else {
      this.failLevel()
    }
  }

  /**
   * Checks level completion conditions.
   */
  private checkLevelCompletion(): void {
    if (!this.config) return

    switch (this.config.endCondition) {
      case 'waves_complete':
        if (this.allWavesComplete() && this.totalEnemiesAlive === 0) {
          if (!this.config.bossId || this.bossDefeated) {
            this.completeLevel()
          }
        }
        break

      case 'boss_defeated':
        if (this.bossDefeated) {
          this.completeLevel()
        }
        break

      case 'score':
        if (this.score >= this.config.endConditionValue) {
          this.completeLevel()
        }
        break

      case 'timer':
        // Handled in handleLevelTimeout
        break
    }
  }

  /**
   * Checks if all waves are complete.
   */
  private allWavesComplete(): boolean {
    return this.waveStates.every((ws) => ws.state === 'completed')
  }

  /**
   * Completes the level successfully.
   */
  private completeLevel(): void {
    if (this.state !== 'playing') return

    this.state = 'completed'

    this.eventBus?.emit('level:complete', {
      timestamp: Date.now(),
      levelId: this.level?.id || '',
      source: 'LevelSequencer',
    })
  }

  /**
   * Fails the level.
   */
  private failLevel(): void {
    if (this.state !== 'playing') return

    this.state = 'failed'

    this.eventBus?.emit('game:stop', {
      timestamp: Date.now(),
      source: 'LevelSequencer',
    })
  }

  /**
   * Notifies that an enemy was destroyed.
   */
  notifyEnemyDestroyed(waveId?: string, points: number = 0): void {
    this.totalEnemiesAlive = Math.max(0, this.totalEnemiesAlive - 1)
    this.score += points

    if (waveId) {
      for (const waveState of this.waveStates) {
        if (waveState.wave.id === waveId) {
          waveState.activeEnemyCount = Math.max(0, waveState.activeEnemyCount - 1)
          break
        }
      }
    }

    this.eventBus?.emit('score:add', {
      timestamp: Date.now(),
      amount: points,
      reason: 'enemy_destroyed',
      source: 'LevelSequencer',
    })
  }

  /**
   * Notifies that the boss was defeated.
   */
  notifyBossDefeated(points: number = 0): void {
    this.bossActive = false
    this.bossDefeated = true
    this.score += points

    this.eventBus?.emit('entity:destroy', {
      timestamp: Date.now(),
      entityId: this.config?.bossId || '',
      entityType: 'boss',
      source: 'LevelSequencer',
    })

    this.checkLevelCompletion()
  }

  /**
   * Gets current level progress.
   */
  getProgress(): LevelProgress {
    return {
      state: this.state,
      currentWaveIndex: this.currentWaveIndex,
      totalWaves: this.waveStates.length,
      elapsedTime: this.elapsedTime,
      enemiesRemaining: this.totalEnemiesAlive,
      score: this.score,
      bossActive: this.bossActive,
    }
  }

  /**
   * Gets the current level.
   */
  getLevel(): Level | null {
    return this.level
  }

  /**
   * Gets the current state.
   */
  getState(): LevelState {
    return this.state
  }

  /**
   * Gets the current wave index.
   */
  getCurrentWaveIndex(): number {
    return this.currentWaveIndex
  }

  /**
   * Gets total enemies alive.
   */
  getEnemiesAlive(): number {
    return this.totalEnemiesAlive
  }

  /**
   * Gets current score.
   */
  getScore(): number {
    return this.score
  }

  /**
   * Adds to score directly.
   */
  addScore(points: number): void {
    this.score += points

    this.eventBus?.emit('score:add', {
      timestamp: Date.now(),
      amount: points,
      source: 'LevelSequencer',
    })
  }

  /**
   * Resets the sequencer.
   */
  reset(): void {
    this.stop()
    this.level = null
    this.config = null
    this.waveStates = []
    this.currentWaveIndex = -1
    this.elapsedTime = 0
    this.score = 0
    this.totalEnemiesAlive = 0
    this.bossActive = false
    this.bossDefeated = false
    this.spawnPointMap.clear()
  }
}

/**
 * Global level sequencer instance.
 */
export const globalLevelSequencer = new LevelSequencer()

export default LevelSequencer
