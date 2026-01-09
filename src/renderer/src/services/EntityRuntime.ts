/**
 * Entity runtime for managing game entities during preview.
 *
 * Handles entity lifecycle, updates, collision detection,
 * and coordinate with other runtime systems.
 *
 * @module services/EntityRuntime
 */

import type { Vector2, BulletEntity } from '../types/preview'
import { EventBus } from './EventBus'
import type { SpawnEvent } from './LevelSequencer'

/**
 * Base runtime entity interface.
 */
export interface RuntimeEntity {
  /** Unique identifier */
  id: string
  /** Entity type */
  type: 'player' | 'enemy' | 'boss' | 'bullet' | 'item' | 'vfx'
  /** Position */
  position: Vector2
  /** Velocity */
  velocity: Vector2
  /** Rotation in radians */
  rotation: number
  /** Scale factor */
  scale: number
  /** Whether entity is active */
  active: boolean
  /** Time alive in ms */
  age: number
  /** Hitbox radius */
  hitboxRadius: number
  /** Health (for damageable entities) */
  health: number
  /** Max health */
  maxHealth: number
  /** Source (enemy or player) */
  source: 'player' | 'enemy'
  /** Entity tag for grouping */
  tag?: string
  /** Custom data */
  data: Record<string, unknown>
}

/**
 * Player entity with additional properties.
 */
export interface PlayerEntity extends RuntimeEntity {
  type: 'player'
  /** Number of lives */
  lives: number
  /** Power level */
  power: number
  /** Invulnerability time remaining */
  invulnerableTime: number
  /** Bomb count */
  bombs: number
  /** Focused movement mode */
  focused: boolean
  /** Graze count */
  grazeCount: number
}

/**
 * Enemy entity with additional properties.
 */
export interface EnemyEntity extends RuntimeEntity {
  type: 'enemy'
  /** Enemy definition ID */
  enemyId: string
  /** Active pattern instances */
  patternInstances: string[]
  /** Wave ID this enemy belongs to */
  waveId?: string
  /** Points awarded on destruction */
  points: number
  /** Movement path index */
  pathIndex: number
  /** Script ID for behavior */
  scriptId?: string
}

/**
 * Boss entity with phase management.
 */
export interface BossEntity extends RuntimeEntity {
  type: 'boss'
  /** Boss definition ID */
  bossId: string
  /** Current phase index */
  currentPhase: number
  /** Phase health bars */
  phaseHealth: number[]
  /** Active pattern instances */
  patternInstances: string[]
  /** Time in current phase */
  phaseTime: number
  /** Whether boss is invulnerable */
  invulnerable: boolean
}

/**
 * Item entity for pickups.
 */
export interface ItemEntity extends RuntimeEntity {
  type: 'item'
  /** Item type */
  itemType: 'power' | 'point' | 'life' | 'bomb' | 'score'
  /** Item value */
  value: number
  /** Attraction speed to player */
  attractSpeed: number
  /** Whether item is being attracted */
  attracting: boolean
}

/**
 * VFX entity for visual effects.
 */
export interface VfxEntity extends RuntimeEntity {
  type: 'vfx'
  /** VFX definition ID */
  vfxId: string
  /** Duration in ms */
  duration: number
  /** Loop animation */
  loop: boolean
  /** Animation frame */
  frame: number
}

/**
 * All entity types union.
 */
export type AnyEntity =
  | PlayerEntity
  | EnemyEntity
  | BossEntity
  | BulletEntity
  | ItemEntity
  | VfxEntity

/**
 * Collision result.
 */
export interface CollisionResult {
  /** Entity A */
  entityA: RuntimeEntity
  /** Entity B */
  entityB: RuntimeEntity
  /** Collision type */
  type: 'bullet_player' | 'bullet_enemy' | 'player_enemy' | 'player_item' | 'graze'
  /** Distance between entities */
  distance: number
}

/**
 * Entity update result.
 */
export interface EntityUpdateResult {
  /** Entities that were destroyed */
  destroyed: string[]
  /** Collisions that occurred */
  collisions: CollisionResult[]
  /** Items collected */
  itemsCollected: ItemEntity[]
  /** Graze events */
  grazes: BulletEntity[]
}

/**
 * Entity runtime class.
 */
export class EntityRuntime {
  private entities: Map<string, AnyEntity> = new Map()
  private player: PlayerEntity | null = null
  private boss: BossEntity | null = null
  private entityIdCounter: number = 0
  private eventBus?: EventBus
  private screenBounds: { width: number; height: number; margin: number } = {
    width: 480,
    height: 640,
    margin: 50,
  }
  private grazeRadius: number = 24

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
   * Sets screen bounds for culling.
   */
  setScreenBounds(width: number, height: number, margin: number = 50): void {
    this.screenBounds = { width, height, margin }
  }

  /**
   * Creates the player entity.
   */
  createPlayer(position: Vector2, config: Partial<PlayerEntity> = {}): PlayerEntity {
    const player: PlayerEntity = {
      id: 'player',
      type: 'player',
      position: { ...position },
      velocity: { x: 0, y: 0 },
      rotation: 0,
      scale: 1,
      active: true,
      age: 0,
      hitboxRadius: config.hitboxRadius ?? 3,
      health: config.health ?? 1,
      maxHealth: config.maxHealth ?? 1,
      source: 'player',
      data: {},
      lives: config.lives ?? 3,
      power: config.power ?? 0,
      invulnerableTime: 0,
      bombs: config.bombs ?? 3,
      focused: false,
      grazeCount: 0,
    }

    this.player = player
    this.entities.set(player.id, player)

    this.eventBus?.emit('entity:spawn', {
      timestamp: Date.now(),
      entityId: player.id,
      entityType: 'player',
      position: player.position,
      source: 'EntityRuntime',
    })

    return player
  }

  /**
   * Spawns an enemy at a position (convenience method).
   */
  spawnEnemy(
    position: Vector2,
    enemyId: string,
    config: Partial<EnemyEntity> = {}
  ): EnemyEntity {
    return this.createEnemy(
      {
        enemyId,
        position,
        formationIndex: 0,
        formationTotal: 1,
        waveId: '',
      },
      config
    )
  }

  /**
   * Creates an enemy entity from a spawn event.
   */
  createEnemy(spawn: SpawnEvent, config: Partial<EnemyEntity> = {}): EnemyEntity {
    const id = `enemy-${++this.entityIdCounter}`

    // Default enemy movement: move down the screen at 50 pixels/second
    const defaultSpeed = 50
    const velocity = config.velocity ?? { x: 0, y: defaultSpeed }

    const enemy: EnemyEntity = {
      id,
      type: 'enemy',
      position: { ...spawn.position },
      velocity,
      rotation: 0,
      scale: 1,
      active: true,
      age: 0,
      hitboxRadius: config.hitboxRadius ?? 16,
      health: config.health ?? 10,
      maxHealth: config.maxHealth ?? 10,
      source: 'enemy',
      data: {},
      enemyId: spawn.enemyId,
      patternInstances: [],
      waveId: spawn.waveId,
      points: config.points ?? 100,
      pathIndex: 0,
      scriptId: config.scriptId,
    }

    this.entities.set(id, enemy)

    this.eventBus?.emit('entity:spawn', {
      timestamp: Date.now(),
      entityId: id,
      entityType: 'enemy',
      position: enemy.position,
      source: 'EntityRuntime',
    })

    return enemy
  }

  /**
   * Creates a boss entity.
   */
  createBoss(
    bossId: string,
    position: Vector2,
    config: Partial<BossEntity> = {}
  ): BossEntity {
    const id = `boss-${++this.entityIdCounter}`

    const boss: BossEntity = {
      id,
      type: 'boss',
      position: { ...position },
      velocity: { x: 0, y: 0 },
      rotation: 0,
      scale: 1,
      active: true,
      age: 0,
      hitboxRadius: config.hitboxRadius ?? 32,
      health: config.health ?? 100,
      maxHealth: config.maxHealth ?? 100,
      source: 'enemy',
      data: {},
      bossId,
      currentPhase: 0,
      phaseHealth: config.phaseHealth ?? [100],
      patternInstances: [],
      phaseTime: 0,
      invulnerable: false,
    }

    this.boss = boss
    this.entities.set(id, boss)

    this.eventBus?.emit('spawn:boss', {
      timestamp: Date.now(),
      entityType: 'boss',
      entityId: bossId,
      position: boss.position,
      source: 'EntityRuntime',
    })

    return boss
  }

  /**
   * Adds bullets to the runtime.
   */
  addBullets(bullets: BulletEntity[]): void {
    for (const bullet of bullets) {
      this.entities.set(bullet.id, bullet as AnyEntity)
    }
  }

  /**
   * Creates an item entity.
   */
  createItem(
    position: Vector2,
    itemType: ItemEntity['itemType'],
    value: number = 1
  ): ItemEntity {
    const id = `item-${++this.entityIdCounter}`

    const item: ItemEntity = {
      id,
      type: 'item',
      position: { ...position },
      velocity: { x: 0, y: 50 },
      rotation: 0,
      scale: 1,
      active: true,
      age: 0,
      hitboxRadius: 12,
      health: 1,
      maxHealth: 1,
      source: 'enemy',
      data: {},
      itemType,
      value,
      attractSpeed: 0,
      attracting: false,
    }

    this.entities.set(id, item)

    return item
  }

  /**
   * Creates a VFX entity.
   */
  createVfx(
    vfxId: string,
    position: Vector2,
    duration: number = 500,
    loop: boolean = false
  ): VfxEntity {
    const id = `vfx-${++this.entityIdCounter}`

    const vfx: VfxEntity = {
      id,
      type: 'vfx',
      position: { ...position },
      velocity: { x: 0, y: 0 },
      rotation: 0,
      scale: 1,
      active: true,
      age: 0,
      hitboxRadius: 0,
      health: 1,
      maxHealth: 1,
      source: 'enemy',
      data: {},
      vfxId,
      duration,
      loop,
      frame: 0,
    }

    this.entities.set(id, vfx)

    this.eventBus?.emit('vfx:play', {
      timestamp: Date.now(),
      vfxId,
      position,
      source: 'EntityRuntime',
    })

    return vfx
  }

  /**
   * Updates all entities.
   */
  update(deltaTime: number): EntityUpdateResult {
    const result: EntityUpdateResult = {
      destroyed: [],
      collisions: [],
      itemsCollected: [],
      grazes: [],
    }

    const dt = deltaTime / 1000

    // Update all entities
    for (const [id, entity] of this.entities) {
      if (!entity.active) continue

      // Update position
      entity.position.x += entity.velocity.x * dt
      entity.position.y += entity.velocity.y * dt
      entity.age += deltaTime

      // Type-specific updates
      switch (entity.type) {
        case 'player':
          this.updatePlayer(entity, deltaTime)
          break
        case 'boss':
          this.updateBoss(entity, deltaTime)
          break
        case 'vfx':
          if (!entity.loop && entity.age >= entity.duration) {
            entity.active = false
            result.destroyed.push(id)
          }
          break
        case 'item':
          this.updateItem(entity as ItemEntity, dt)
          break
      }

      // Cull off-screen entities (except player and boss)
      if (entity.type !== 'player' && entity.type !== 'boss') {
        if (this.isOutOfBounds(entity.position)) {
          entity.active = false
          result.destroyed.push(id)
        }
      }
    }

    // Process collisions
    if (this.player?.active) {
      const collisions = this.processCollisions()
      result.collisions.push(...collisions)

      for (const collision of collisions) {
        switch (collision.type) {
          case 'bullet_player':
            if (this.player.invulnerableTime <= 0) {
              this.damagePlayer()
            }
            break
          case 'player_item':
            this.collectItem(collision.entityB as ItemEntity)
            result.itemsCollected.push(collision.entityB as ItemEntity)
            break
          case 'graze':
            this.player.grazeCount = this.player.grazeCount + 1
            ;(collision.entityB as BulletEntity).grazed = true
            result.grazes.push(collision.entityB as BulletEntity)
            break
        }
      }
    }

    // Clean up destroyed entities
    for (const id of result.destroyed) {
      this.entities.delete(id)
    }

    // Also clean up any entities marked as inactive (from collisions, etc.)
    for (const [id, entity] of this.entities) {
      if (!entity.active && entity.type !== 'player') {
        this.entities.delete(id)
      }
    }

    return result
  }

  /**
   * Updates player entity.
   */
  private updatePlayer(player: PlayerEntity, deltaTime: number): void {
    if (player.invulnerableTime > 0) {
      player.invulnerableTime -= deltaTime
    }
  }

  /**
   * Updates boss entity.
   */
  private updateBoss(boss: BossEntity, deltaTime: number): void {
    boss.phaseTime += deltaTime
  }

  /**
   * Updates item entity.
   */
  private updateItem(item: ItemEntity, dt: number): void {
    if (item.attracting && this.player) {
      const dx = this.player.position.x - item.position.x
      const dy = this.player.position.y - item.position.y
      const dist = Math.sqrt(dx * dx + dy * dy)

      if (dist > 0) {
        item.velocity.x = (dx / dist) * item.attractSpeed
        item.velocity.y = (dy / dist) * item.attractSpeed
      }
    }
  }

  /**
   * Processes collisions.
   */
  private processCollisions(): CollisionResult[] {
    const collisions: CollisionResult[] = []
    if (!this.player?.active) return collisions

    const playerPos = this.player.position
    const playerRadius = this.player.hitboxRadius

    // Collect player bullets and enemies/bosses for collision checking
    const playerBullets: BulletEntity[] = []
    const enemies: (EnemyEntity | BossEntity)[] = []

    for (const [id, entity] of this.entities) {
      if (!entity.active || entity.id === 'player') continue

      // Collect player bullets
      if (entity.type === 'bullet' && entity.source === 'player') {
        playerBullets.push(entity as BulletEntity)
        continue
      }

      // Collect enemies and bosses
      if (entity.type === 'enemy' || entity.type === 'boss') {
        enemies.push(entity as EnemyEntity | BossEntity)
      }

      const dist = this.distance(playerPos, entity.position)

      // Enemy bullet vs player collision
      if (entity.type === 'bullet' && entity.source === 'enemy') {
        const bullet = entity as BulletEntity

        // Check graze
        if (!bullet.grazed && dist < this.grazeRadius) {
          collisions.push({
            entityA: this.player,
            entityB: entity,
            type: 'graze',
            distance: dist,
          })
        }

        // Check hit
        if (dist < playerRadius + entity.hitboxRadius) {
          collisions.push({
            entityA: this.player,
            entityB: entity,
            type: 'bullet_player',
            distance: dist,
          })
          entity.active = false
        }
      }

      // Item collection
      if (entity.type === 'item') {
        const collectRadius = 20

        // Start attracting if close
        if (dist < 100) {
          (entity as ItemEntity).attracting = true
          ;(entity as ItemEntity).attractSpeed = 400
        }

        if (dist < collectRadius) {
          collisions.push({
            entityA: this.player,
            entityB: entity,
            type: 'player_item',
            distance: dist,
          })
          entity.active = false
        }
      }
    }

    // Check player bullets vs enemies/bosses
    for (const bullet of playerBullets) {
      if (!bullet.active) continue

      for (const enemy of enemies) {
        if (!enemy.active) continue

        const dist = this.distance(bullet.position, enemy.position)

        if (dist < bullet.hitboxRadius + enemy.hitboxRadius) {
          collisions.push({
            entityA: bullet as unknown as RuntimeEntity,
            entityB: enemy,
            type: 'bullet_enemy',
            distance: dist,
          })

          // Deactivate the bullet
          bullet.active = false

          // Damage the enemy
          enemy.health -= bullet.damage

          // Emit damage event
          this.eventBus?.emit('entity:damage', {
            timestamp: Date.now(),
            entityId: enemy.id,
            entityType: enemy.type,
            damage: bullet.damage,
            position: enemy.position,
            source: 'EntityRuntime',
          })

          // Check if enemy is destroyed
          if (enemy.health <= 0) {
            if (enemy.type === 'enemy') {
              this.destroyEnemy(enemy.id)
            } else if (enemy.type === 'boss') {
              this.damageBoss(0) // Trigger phase check
            }
          }

          break // Bullet can only hit one enemy
        }
      }
    }

    return collisions
  }

  /**
   * Damages the player.
   */
  private damagePlayer(): void {
    if (!this.player) return

    this.player.lives--
    this.player.invulnerableTime = 2000 // 2 seconds invulnerability
    this.player.power = Math.max(0, this.player.power - 1)

    this.eventBus?.emit('player:damage', {
      timestamp: Date.now(),
      entityId: 'player',
      entityType: 'player',
      damage: 1,
      source: 'EntityRuntime',
    })

    if (this.player.lives <= 0) {
      this.player.active = false

      this.eventBus?.emit('player:death', {
        timestamp: Date.now(),
        entityId: 'player',
        entityType: 'player',
        source: 'EntityRuntime',
      })
    }
  }

  /**
   * Collects an item.
   */
  private collectItem(item: ItemEntity): void {
    if (!this.player) return

    switch (item.itemType) {
      case 'power':
        this.player.power = Math.min(100, this.player.power + item.value)
        break
      case 'life':
        this.player.lives += item.value
        break
      case 'bomb':
        this.player.bombs += item.value
        break
    }

    this.eventBus?.emit('player:powerup', {
      timestamp: Date.now(),
      entityId: 'player',
      entityType: 'player',
      source: 'EntityRuntime',
    })
  }

  /**
   * Damages an enemy.
   */
  damageEnemy(enemyId: string, damage: number): boolean {
    const enemy = this.entities.get(enemyId)
    if (!enemy || !enemy.active) return false
    if (enemy.type !== 'enemy' && enemy.type !== 'boss') return false

    enemy.health -= damage

    this.eventBus?.emit('entity:damage', {
      timestamp: Date.now(),
      entityId: enemyId,
      entityType: enemy.type,
      damage,
      position: enemy.position,
      source: 'EntityRuntime',
    })

    if (enemy.health <= 0) {
      this.destroyEnemy(enemyId)
      return true
    }

    return false
  }

  /**
   * Destroys an enemy.
   */
  destroyEnemy(enemyId: string): void {
    const enemy = this.entities.get(enemyId)
    if (!enemy) return

    enemy.active = false

    // Create explosion VFX
    this.createVfx('explosion', enemy.position, 300)

    // Spawn items
    if (enemy.type === 'enemy') {
      const enemyEntity = enemy as EnemyEntity

      // Spawn power items
      this.createItem(enemy.position, 'power', 1)

      // Chance for point item
      if (Math.random() < 0.3) {
        this.createItem(
          { x: enemy.position.x + 10, y: enemy.position.y },
          'point',
          10
        )
      }
    }

    this.eventBus?.emit('entity:destroy', {
      timestamp: Date.now(),
      entityId: enemyId,
      entityType: enemy.type,
      position: enemy.position,
      source: 'EntityRuntime',
    })
  }

  /**
   * Damages the boss.
   */
  damageBoss(damage: number): boolean {
    if (!this.boss?.active || this.boss.invulnerable) return false

    this.boss.health -= damage

    this.eventBus?.emit('entity:damage', {
      timestamp: Date.now(),
      entityId: this.boss.id,
      entityType: 'boss',
      damage,
      position: this.boss.position,
      source: 'EntityRuntime',
    })

    if (this.boss.health <= 0) {
      // Check if there are more phases
      if (this.boss.currentPhase < this.boss.phaseHealth.length - 1) {
        this.boss.currentPhase++
        this.boss.health = this.boss.phaseHealth[this.boss.currentPhase]
        this.boss.maxHealth = this.boss.phaseHealth[this.boss.currentPhase]
        this.boss.phaseTime = 0
        return false
      } else {
        // Boss defeated
        this.boss.active = false

        this.eventBus?.emit('entity:destroy', {
          timestamp: Date.now(),
          entityId: this.boss.id,
          entityType: 'boss',
          position: this.boss.position,
          source: 'EntityRuntime',
        })

        return true
      }
    }

    return false
  }

  /**
   * Calculates distance between two points.
   */
  private distance(a: Vector2, b: Vector2): number {
    const dx = a.x - b.x
    const dy = a.y - b.y
    return Math.sqrt(dx * dx + dy * dy)
  }

  /**
   * Checks if a position is out of bounds.
   */
  private isOutOfBounds(pos: Vector2): boolean {
    const { width, height, margin } = this.screenBounds
    return (
      pos.x < -margin ||
      pos.x > width + margin ||
      pos.y < -margin ||
      pos.y > height + margin
    )
  }

  /**
   * Gets the player entity.
   */
  getPlayer(): PlayerEntity | null {
    return this.player
  }

  /**
   * Gets the boss entity.
   */
  getBoss(): BossEntity | null {
    return this.boss
  }

  /**
   * Gets all entities.
   */
  getEntities(): AnyEntity[] {
    return Array.from(this.entities.values())
  }

  /**
   * Gets entities by type.
   */
  getEntitiesByType<T extends AnyEntity['type']>(
    type: T
  ): Extract<AnyEntity, { type: T }>[] {
    return Array.from(this.entities.values()).filter(
      (e) => e.type === type
    ) as Extract<AnyEntity, { type: T }>[]
  }

  /**
   * Gets an entity by ID.
   */
  getEntity(id: string): AnyEntity | undefined {
    return this.entities.get(id)
  }

  /**
   * Gets active bullet count.
   */
  getBulletCount(): number {
    let count = 0
    for (const entity of this.entities.values()) {
      if (entity.type === 'bullet' && entity.active) {
        count++
      }
    }
    return count
  }

  /**
   * Gets active enemy count.
   */
  getEnemyCount(): number {
    let count = 0
    for (const entity of this.entities.values()) {
      if (entity.type === 'enemy' && entity.active) {
        count++
      }
    }
    return count
  }

  /**
   * Clears all bullets.
   */
  clearBullets(): void {
    for (const [id, entity] of this.entities) {
      if (entity.type === 'bullet') {
        this.entities.delete(id)
      }
    }
  }

  /**
   * Clears all enemies.
   */
  clearEnemies(): void {
    for (const [id, entity] of this.entities) {
      if (entity.type === 'enemy') {
        this.entities.delete(id)
      }
    }
  }

  /**
   * Resets the runtime.
   */
  reset(): void {
    this.entities.clear()
    this.player = null
    this.boss = null
    this.entityIdCounter = 0
  }
}

/**
 * Global entity runtime instance.
 */
export const globalEntityRuntime = new EntityRuntime()

export default EntityRuntime
