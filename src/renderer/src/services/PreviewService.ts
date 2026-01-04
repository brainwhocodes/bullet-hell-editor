/**
 * Preview service for game simulation.
 *
 * Manages game state, entity updates, and collision detection
 * for the preview system.
 *
 * @module services/PreviewService
 */

import type {
  PreviewState,
  PreviewInput,
  PreviewStats,
  PlayerEntity,
  BulletEntity,
  EnemyEntity,
  EffectEntity,
  Vector2,
  SpeedPreset,
  DebugOverlayOptions,
  ViewportConfig,
} from '../types/preview'
import {
  createDefaultPreviewState,
  createDefaultPlayer,
  createDefaultInput,
  createDefaultStats,
} from '../types/preview'

/**
 * Generates a unique entity ID.
 */
function generateEntityId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`
}

/**
 * Calculates distance between two points.
 */
function distance(a: Vector2, b: Vector2): number {
  const dx = b.x - a.x
  const dy = b.y - a.y
  return Math.sqrt(dx * dx + dy * dy)
}

/**
 * Normalizes a vector.
 */
function normalize(v: Vector2): Vector2 {
  const len = Math.sqrt(v.x * v.x + v.y * v.y)
  if (len === 0) return { x: 0, y: 0 }
  return { x: v.x / len, y: v.y / len }
}

/**
 * Preview service class.
 */
export class PreviewService {
  private state: PreviewState
  private input: PreviewInput
  private stats: PreviewStats
  private lastFrameTime: number = 0
  private animationFrameId: number = 0
  private onUpdate: ((state: PreviewState, stats: PreviewStats) => void) | null = null

  constructor() {
    this.state = createDefaultPreviewState()
    this.input = createDefaultInput()
    this.stats = createDefaultStats()
  }

  /**
   * Gets the current state.
   */
  getState(): PreviewState {
    return this.state
  }

  /**
   * Gets the current stats.
   */
  getStats(): PreviewStats {
    return this.stats
  }

  /**
   * Sets the update callback.
   */
  setUpdateCallback(callback: (state: PreviewState, stats: PreviewStats) => void): void {
    this.onUpdate = callback
  }

  /**
   * Initializes the preview with a player.
   */
  initialize(): void {
    this.state = createDefaultPreviewState()
    this.state.player = createDefaultPlayer()
    this.stats = createDefaultStats()
    this.input = createDefaultInput()
    this.notifyUpdate()
  }

  /**
   * Starts playback.
   */
  play(): void {
    if (this.state.playbackState === 'playing') return

    this.state.playbackState = 'playing'
    this.lastFrameTime = performance.now()
    this.gameLoop()
  }

  /**
   * Pauses playback.
   */
  pause(): void {
    this.state.playbackState = 'paused'
    if (this.animationFrameId) {
      cancelAnimationFrame(this.animationFrameId)
      this.animationFrameId = 0
    }
    this.notifyUpdate()
  }

  /**
   * Stops playback and resets.
   */
  stop(): void {
    this.state.playbackState = 'stopped'
    if (this.animationFrameId) {
      cancelAnimationFrame(this.animationFrameId)
      this.animationFrameId = 0
    }
    this.reset()
  }

  /**
   * Advances one frame.
   */
  step(): void {
    if (this.state.playbackState === 'playing') {
      this.pause()
    }
    this.state.playbackState = 'stepping'
    this.updateFrame(16.67) // Assume 60fps
    this.state.playbackState = 'paused'
    this.notifyUpdate()
  }

  /**
   * Sets playback speed.
   */
  setSpeed(speed: SpeedPreset): void {
    this.state.speed = speed
    this.notifyUpdate()
  }

  /**
   * Resets the preview state.
   */
  reset(): void {
    const viewport = this.state.viewport
    const debugOptions = this.state.debugOptions
    this.state = createDefaultPreviewState()
    this.state.viewport = viewport
    this.state.debugOptions = debugOptions
    this.state.player = createDefaultPlayer()
    this.stats = createDefaultStats()
    this.notifyUpdate()
  }

  /**
   * Updates input state.
   */
  setInput(input: Partial<PreviewInput>): void {
    this.input = { ...this.input, ...input }
  }

  /**
   * Sets debug overlay option.
   */
  setDebugOption(option: keyof DebugOverlayOptions, value: boolean): void {
    this.state.debugOptions[option] = value
    this.notifyUpdate()
  }

  /**
   * Sets viewport configuration.
   */
  setViewport(viewport: Partial<ViewportConfig>): void {
    this.state.viewport = { ...this.state.viewport, ...viewport }
    this.notifyUpdate()
  }

  /**
   * Toggles invincible mode.
   */
  toggleInvincible(): void {
    this.state.invincibleMode = !this.state.invincibleMode
    this.notifyUpdate()
  }

  /**
   * Toggles player visibility.
   */
  togglePlayer(): void {
    this.state.showPlayer = !this.state.showPlayer
    this.notifyUpdate()
  }

  /**
   * Spawns a bullet.
   */
  spawnBullet(
    position: Vector2,
    velocity: Vector2,
    options: Partial<Omit<BulletEntity, 'id' | 'type' | 'position' | 'velocity'>> = {}
  ): BulletEntity {
    const bullet: BulletEntity = {
      id: generateEntityId('bullet'),
      type: 'bullet',
      position: { ...position },
      velocity: { ...velocity },
      rotation: Math.atan2(velocity.y, velocity.x),
      scale: 1,
      active: true,
      age: 0,
      source: 'enemy',
      damage: 1,
      hitboxRadius: 4,
      visualRadius: 8,
      color: '#f38ba8',
      grazed: false,
      ...options,
    }

    this.state.bullets.push(bullet)
    this.stats.bulletsSpawned++
    return bullet
  }

  /**
   * Spawns multiple bullets in a pattern.
   */
  spawnBulletRing(
    position: Vector2,
    count: number,
    speed: number,
    options: Partial<Omit<BulletEntity, 'id' | 'type' | 'position' | 'velocity'>> = {}
  ): BulletEntity[] {
    const bullets: BulletEntity[] = []
    const angleStep = (Math.PI * 2) / count

    for (let i = 0; i < count; i++) {
      const angle = angleStep * i
      const velocity = {
        x: Math.cos(angle) * speed,
        y: Math.sin(angle) * speed,
      }
      bullets.push(this.spawnBullet(position, velocity, options))
    }

    return bullets
  }

  /**
   * Spawns a bullet spiral.
   */
  spawnBulletSpiral(
    position: Vector2,
    count: number,
    speed: number,
    startAngle: number,
    spread: number,
    options: Partial<Omit<BulletEntity, 'id' | 'type' | 'position' | 'velocity'>> = {}
  ): BulletEntity[] {
    const bullets: BulletEntity[] = []

    for (let i = 0; i < count; i++) {
      const angle = startAngle + spread * i
      const velocity = {
        x: Math.cos(angle) * speed,
        y: Math.sin(angle) * speed,
      }
      bullets.push(this.spawnBullet(position, velocity, options))
    }

    return bullets
  }

  /**
   * Spawns an enemy.
   */
  spawnEnemy(
    position: Vector2,
    enemyTypeId: string,
    options: Partial<Omit<EnemyEntity, 'id' | 'type' | 'position' | 'enemyTypeId'>> = {}
  ): EnemyEntity {
    const enemy: EnemyEntity = {
      id: generateEntityId('enemy'),
      type: 'enemy',
      enemyTypeId,
      position: { ...position },
      velocity: { x: 0, y: 0 },
      rotation: 0,
      scale: 1,
      active: true,
      age: 0,
      health: 10,
      maxHealth: 10,
      hitboxRadius: 16,
      currentPatternIndex: 0,
      patternTimer: 0,
      ...options,
    }

    this.state.enemies.push(enemy)
    this.stats.enemiesSpawned++
    return enemy
  }

  /**
   * Spawns an effect.
   */
  spawnEffect(
    position: Vector2,
    effectType: string,
    options: Partial<Omit<EffectEntity, 'id' | 'type' | 'position' | 'effectType'>> = {}
  ): EffectEntity {
    const effect: EffectEntity = {
      id: generateEntityId('effect'),
      type: 'effect',
      effectType,
      position: { ...position },
      velocity: { x: 0, y: 0 },
      rotation: 0,
      scale: 1,
      active: true,
      age: 0,
      duration: 500,
      color: '#ffffff',
      ...options,
    }

    this.state.effects.push(effect)
    return effect
  }

  /**
   * Removes an entity by ID.
   */
  removeEntity(entityId: string): void {
    this.state.bullets = this.state.bullets.filter((b) => b.id !== entityId)
    this.state.enemies = this.state.enemies.filter((e) => e.id !== entityId)
    this.state.effects = this.state.effects.filter((e) => e.id !== entityId)
  }

  /**
   * Damages the player.
   */
  damagePlayer(): void {
    if (!this.state.player || this.state.invincibleMode) return
    if (this.state.player.invincibilityFrames > 0) return

    this.state.player.health--
    this.state.player.invincibilityFrames = 120 // 2 seconds at 60fps
    this.stats.playerDeaths++

    // Spawn death effect
    this.spawnEffect(this.state.player.position, 'explosion', {
      color: '#f38ba8',
      duration: 300,
    })

    if (this.state.player.health <= 0) {
      this.state.player.active = false
    }
  }

  /**
   * Main game loop.
   */
  private gameLoop = (): void => {
    if (this.state.playbackState !== 'playing') return

    const currentTime = performance.now()
    const rawDelta = currentTime - this.lastFrameTime
    const deltaTime = rawDelta * this.state.speed
    this.lastFrameTime = currentTime

    // Update FPS
    this.stats.fps = Math.round(1000 / rawDelta)
    this.stats.frameTime = rawDelta

    this.updateFrame(deltaTime)
    this.notifyUpdate()

    this.animationFrameId = requestAnimationFrame(this.gameLoop)
  }

  /**
   * Updates a single frame.
   */
  private updateFrame(deltaTime: number): void {
    this.state.deltaTime = deltaTime
    this.state.elapsedTime += deltaTime
    this.state.frame++

    // Update player
    this.updatePlayer(deltaTime)

    // Update bullets
    this.updateBullets(deltaTime)

    // Update enemies
    this.updateEnemies(deltaTime)

    // Update effects
    this.updateEffects(deltaTime)

    // Check collisions
    this.checkCollisions()

    // Update stats
    this.stats.bulletsOnScreen = this.state.bullets.length
    this.stats.peakBullets = Math.max(this.stats.peakBullets, this.stats.bulletsOnScreen)
  }

  /**
   * Updates player entity.
   */
  private updatePlayer(deltaTime: number): void {
    const player = this.state.player
    if (!player || !player.active) return

    // Update invincibility
    if (player.invincibilityFrames > 0) {
      player.invincibilityFrames--
    }

    // Calculate movement speed
    const baseSpeed = 5
    const focusSpeed = 2
    const speed = this.input.focus ? focusSpeed : baseSpeed

    // Apply movement
    const moveDir = normalize(this.input.movement)
    player.velocity.x = moveDir.x * speed
    player.velocity.y = moveDir.y * speed

    // Update position
    player.position.x += player.velocity.x * (deltaTime / 16.67)
    player.position.y += player.velocity.y * (deltaTime / 16.67)

    // Clamp to viewport
    const margin = 10
    player.position.x = Math.max(margin, Math.min(this.state.viewport.width - margin, player.position.x))
    player.position.y = Math.max(margin, Math.min(this.state.viewport.height - margin, player.position.y))

    // Update firing state
    player.firing = this.input.fire
    player.focused = this.input.focus
    player.age += deltaTime
  }

  /**
   * Updates bullet entities.
   */
  private updateBullets(deltaTime: number): void {
    const viewport = this.state.viewport
    const margin = 50

    this.state.bullets = this.state.bullets.filter((bullet) => {
      if (!bullet.active) return false

      // Update position
      bullet.position.x += bullet.velocity.x * (deltaTime / 16.67)
      bullet.position.y += bullet.velocity.y * (deltaTime / 16.67)
      bullet.age += deltaTime

      // Check bounds
      if (
        bullet.position.x < -margin ||
        bullet.position.x > viewport.width + margin ||
        bullet.position.y < -margin ||
        bullet.position.y > viewport.height + margin
      ) {
        return false
      }

      return true
    })
  }

  /**
   * Updates enemy entities.
   */
  private updateEnemies(deltaTime: number): void {
    this.state.enemies = this.state.enemies.filter((enemy) => {
      if (!enemy.active) return false

      // Update position
      enemy.position.x += enemy.velocity.x * (deltaTime / 16.67)
      enemy.position.y += enemy.velocity.y * (deltaTime / 16.67)
      enemy.age += deltaTime
      enemy.patternTimer += deltaTime

      // Check health
      if (enemy.health <= 0) {
        this.stats.enemiesDestroyed++
        this.spawnEffect(enemy.position, 'explosion', {
          color: '#f9e2af',
          duration: 300,
        })
        return false
      }

      return true
    })
  }

  /**
   * Updates effect entities.
   */
  private updateEffects(deltaTime: number): void {
    this.state.effects = this.state.effects.filter((effect) => {
      if (!effect.active) return false

      effect.age += deltaTime

      if (effect.age >= effect.duration) {
        return false
      }

      return true
    })
  }

  /**
   * Checks collisions.
   */
  private checkCollisions(): void {
    const player = this.state.player
    if (!player || !player.active) return

    // Check bullet collisions with player
    for (const bullet of this.state.bullets) {
      if (bullet.source !== 'enemy') continue
      if (!bullet.active) continue

      const dist = distance(player.position, bullet.position)

      // Check graze
      if (!bullet.grazed && dist < player.grazeRadius + bullet.hitboxRadius) {
        bullet.grazed = true
        this.state.grazeCount++
        this.stats.totalGraze++
        this.state.score += 10
      }

      // Check hit
      if (dist < player.hitboxRadius + bullet.hitboxRadius) {
        bullet.active = false
        this.damagePlayer()
      }
    }
  }

  /**
   * Notifies the update callback.
   */
  private notifyUpdate(): void {
    if (this.onUpdate) {
      this.onUpdate(this.state, this.stats)
    }
  }

  /**
   * Cleans up resources.
   */
  destroy(): void {
    if (this.animationFrameId) {
      cancelAnimationFrame(this.animationFrameId)
    }
    this.onUpdate = null
  }
}

/**
 * Singleton instance.
 */
let previewServiceInstance: PreviewService | null = null

/**
 * Gets the preview service instance.
 */
export function getPreviewService(): PreviewService {
  if (!previewServiceInstance) {
    previewServiceInstance = new PreviewService()
  }
  return previewServiceInstance
}

export default PreviewService
