/**
 * Entity runtime unit tests.
 *
 * @module tests/unit/services/EntityRuntime
 */

import { describe, it, expect, beforeEach, vi } from 'vitest'
import { EntityRuntime } from '../../../src/renderer/src/services/EntityRuntime'
import type { BulletEntity } from '../../../src/renderer/src/types/preview'
import { EventBus } from '../../../src/renderer/src/services/EventBus'

describe('EntityRuntime', () => {
  let runtime: EntityRuntime
  let eventBus: EventBus

  beforeEach(() => {
    eventBus = new EventBus()
    runtime = new EntityRuntime(eventBus)
    runtime.setScreenBounds(480, 640, 50)
  })

  describe('createPlayer', () => {
    it('should create a player entity', () => {
      const player = runtime.createPlayer({ x: 240, y: 500 })

      expect(player).toBeDefined()
      expect(player.id).toBe('player')
      expect(player.type).toBe('player')
      expect(player.position).toEqual({ x: 240, y: 500 })
    })

    it('should apply config overrides', () => {
      const player = runtime.createPlayer(
        { x: 240, y: 500 },
        { lives: 5, bombs: 4, hitboxRadius: 5 }
      )

      expect(player.lives).toBe(5)
      expect(player.bombs).toBe(4)
      expect(player.hitboxRadius).toBe(5)
    })

    it('should emit entity:spawn event', () => {
      const listener = vi.fn()
      eventBus.on('entity:spawn', listener)

      runtime.createPlayer({ x: 240, y: 500 })

      expect(listener).toHaveBeenCalled()
    })

    it('should be retrievable via getPlayer', () => {
      const created = runtime.createPlayer({ x: 240, y: 500 })
      const retrieved = runtime.getPlayer()

      expect(retrieved).toBe(created)
    })
  })

  describe('createEnemy', () => {
    it('should create an enemy entity', () => {
      const enemy = runtime.createEnemy({
        enemyId: 'enemy-basic',
        position: { x: 100, y: 100 },
        formationIndex: 0,
        formationTotal: 1,
        waveId: 'wave-1',
      })

      expect(enemy).toBeDefined()
      expect(enemy.type).toBe('enemy')
      expect(enemy.enemyId).toBe('enemy-basic')
      expect(enemy.waveId).toBe('wave-1')
    })

    it('should emit entity:spawn event', () => {
      const listener = vi.fn()
      eventBus.on('entity:spawn', listener)

      runtime.createEnemy({
        enemyId: 'enemy-basic',
        position: { x: 100, y: 100 },
        formationIndex: 0,
        formationTotal: 1,
        waveId: 'wave-1',
      })

      expect(listener).toHaveBeenCalled()
    })
  })

  describe('createBoss', () => {
    it('should create a boss entity', () => {
      const boss = runtime.createBoss('boss-1', { x: 240, y: 100 }, {
        health: 500,
        phaseHealth: [200, 300],
      })

      expect(boss).toBeDefined()
      expect(boss.type).toBe('boss')
      expect(boss.bossId).toBe('boss-1')
      expect(boss.health).toBe(500)
      expect(boss.phaseHealth).toEqual([200, 300])
    })

    it('should be retrievable via getBoss', () => {
      const created = runtime.createBoss('boss-1', { x: 240, y: 100 })
      const retrieved = runtime.getBoss()

      expect(retrieved).toBe(created)
    })
  })

  describe('addBullets', () => {
    it('should add bullets to the runtime', () => {
      const bullets: BulletEntity[] = [
        {
          id: 'bullet-1',
          type: 'bullet',
          position: { x: 100, y: 100 },
          velocity: { x: 0, y: 200 },
          rotation: 0,
          scale: 1,
          active: true,
          age: 0,
          source: 'enemy',
          damage: 1,
          hitboxRadius: 4,
          visualRadius: 6,
          color: '#ff0000',
          patternId: 'pattern-1',
          grazed: false,
        },
      ]

      runtime.addBullets(bullets)

      expect(runtime.getBulletCount()).toBe(1)
    })
  })

  describe('createItem', () => {
    it('should create an item entity', () => {
      const item = runtime.createItem({ x: 100, y: 100 }, 'power', 5)

      expect(item).toBeDefined()
      expect(item.type).toBe('item')
      expect(item.itemType).toBe('power')
      expect(item.value).toBe(5)
    })
  })

  describe('createVfx', () => {
    it('should create a VFX entity', () => {
      const vfx = runtime.createVfx('explosion', { x: 100, y: 100 }, 500, false)

      expect(vfx).toBeDefined()
      expect(vfx.type).toBe('vfx')
      expect(vfx.vfxId).toBe('explosion')
      expect(vfx.duration).toBe(500)
    })

    it('should emit vfx:play event', () => {
      const listener = vi.fn()
      eventBus.on('vfx:play', listener)

      runtime.createVfx('explosion', { x: 100, y: 100 })

      expect(listener).toHaveBeenCalled()
    })
  })

  describe('update', () => {
    it('should update entity positions', () => {
      runtime.createPlayer({ x: 240, y: 500 })
      const player = runtime.getPlayer()!
      player.velocity = { x: 100, y: 0 }

      runtime.update(1000)

      expect(player.position.x).toBe(340)
    })

    it('should increment entity age', () => {
      runtime.createPlayer({ x: 240, y: 500 })

      runtime.update(500)

      expect(runtime.getPlayer()!.age).toBe(500)
    })

    it('should remove off-screen bullets', () => {
      const bullets: BulletEntity[] = [
        {
          id: 'bullet-1',
          type: 'bullet',
          position: { x: -100, y: 100 }, // Off screen
          velocity: { x: 0, y: 0 },
          rotation: 0,
          scale: 1,
          active: true,
          age: 0,
          source: 'enemy',
          damage: 1,
          hitboxRadius: 4,
          visualRadius: 6,
          color: '#ff0000',
          patternId: 'pattern-1',
          grazed: false,
        },
      ]

      runtime.addBullets(bullets)
      runtime.update(100)

      expect(runtime.getBulletCount()).toBe(0)
    })

    it('should expire non-looping VFX', () => {
      runtime.createVfx('explosion', { x: 100, y: 100 }, 500, false)

      runtime.update(600)

      const vfxEntities = runtime.getEntitiesByType('vfx')
      expect(vfxEntities.filter(v => v.active)).toHaveLength(0)
    })

    it('should decrease player invulnerability time', () => {
      const player = runtime.createPlayer({ x: 240, y: 500 })
      player.invulnerableTime = 2000

      runtime.update(500)

      expect(player.invulnerableTime).toBe(1500)
    })
  })

  describe('collision detection', () => {
    it('should detect bullet-player collisions', () => {
      runtime.createPlayer({ x: 240, y: 500 })
      const bullets: BulletEntity[] = [
        {
          id: 'bullet-1',
          type: 'bullet',
          position: { x: 240, y: 500 }, // Same as player
          velocity: { x: 0, y: 0 },
          rotation: 0,
          scale: 1,
          active: true,
          age: 0,
          source: 'enemy',
          damage: 1,
          hitboxRadius: 4,
          visualRadius: 6,
          color: '#ff0000',
          patternId: 'pattern-1',
          grazed: false,
        },
      ]
      runtime.addBullets(bullets)

      const result = runtime.update(100)

      expect(result.collisions.some(c => c.type === 'bullet_player')).toBe(true)
    })

    it('should detect graze events', () => {
      runtime.createPlayer({ x: 240, y: 500 })
      const bullets: BulletEntity[] = [
        {
          id: 'bullet-1',
          type: 'bullet',
          position: { x: 255, y: 500 }, // Close but not hitting
          velocity: { x: 0, y: 0 },
          rotation: 0,
          scale: 1,
          active: true,
          age: 0,
          source: 'enemy',
          damage: 1,
          hitboxRadius: 4,
          visualRadius: 6,
          color: '#ff0000',
          patternId: 'pattern-1',
          grazed: false,
        },
      ]
      runtime.addBullets(bullets)

      const result = runtime.update(100)

      expect(result.grazes).toHaveLength(1)
      expect(runtime.getPlayer()!.grazeCount).toBe(1)
    })

    it('should not graze same bullet twice', () => {
      runtime.createPlayer({ x: 240, y: 500 })
      const bullets: BulletEntity[] = [
        {
          id: 'bullet-1',
          type: 'bullet',
          position: { x: 255, y: 500 },
          velocity: { x: 0, y: 0 },
          rotation: 0,
          scale: 1,
          active: true,
          age: 0,
          source: 'enemy',
          damage: 1,
          hitboxRadius: 4,
          visualRadius: 6,
          color: '#ff0000',
          patternId: 'pattern-1',
          grazed: false,
        },
      ]
      runtime.addBullets(bullets)

      runtime.update(100)
      runtime.update(100)

      expect(runtime.getPlayer()!.grazeCount).toBe(1)
    })

    it('should collect items', () => {
      runtime.createPlayer({ x: 240, y: 500 })
      runtime.createItem({ x: 240, y: 500 }, 'power', 5)

      const result = runtime.update(100)

      expect(result.itemsCollected).toHaveLength(1)
    })
  })

  describe('damageEnemy', () => {
    it('should damage an enemy', () => {
      const enemy = runtime.createEnemy({
        enemyId: 'enemy-basic',
        position: { x: 100, y: 100 },
        formationIndex: 0,
        formationTotal: 1,
        waveId: 'wave-1',
      }, { health: 20 })

      runtime.damageEnemy(enemy.id, 5)

      expect(enemy.health).toBe(15)
    })

    it('should emit entity:damage event', () => {
      const listener = vi.fn()
      eventBus.on('entity:damage', listener)

      const enemy = runtime.createEnemy({
        enemyId: 'enemy-basic',
        position: { x: 100, y: 100 },
        formationIndex: 0,
        formationTotal: 1,
        waveId: 'wave-1',
      })

      runtime.damageEnemy(enemy.id, 5)

      expect(listener).toHaveBeenCalled()
    })

    it('should destroy enemy when health reaches 0', () => {
      const enemy = runtime.createEnemy({
        enemyId: 'enemy-basic',
        position: { x: 100, y: 100 },
        formationIndex: 0,
        formationTotal: 1,
        waveId: 'wave-1',
      }, { health: 10 })

      const destroyed = runtime.damageEnemy(enemy.id, 10)

      expect(destroyed).toBe(true)
      expect(enemy.active).toBe(false)
    })

    it('should return false for non-existent enemy', () => {
      const result = runtime.damageEnemy('non-existent', 10)
      expect(result).toBe(false)
    })
  })

  describe('damageBoss', () => {
    it('should damage the boss', () => {
      runtime.createBoss('boss-1', { x: 240, y: 100 }, { health: 100 })

      runtime.damageBoss(20)

      expect(runtime.getBoss()!.health).toBe(80)
    })

    it('should advance boss phase when health depleted', () => {
      runtime.createBoss('boss-1', { x: 240, y: 100 }, {
        health: 50,
        phaseHealth: [50, 100],
      })

      runtime.damageBoss(50)

      const boss = runtime.getBoss()!
      expect(boss.currentPhase).toBe(1)
      expect(boss.health).toBe(100)
    })

    it('should defeat boss on final phase depletion', () => {
      runtime.createBoss('boss-1', { x: 240, y: 100 }, {
        health: 50,
        phaseHealth: [50],
      })

      const defeated = runtime.damageBoss(50)

      expect(defeated).toBe(true)
      expect(runtime.getBoss()!.active).toBe(false)
    })

    it('should not damage invulnerable boss', () => {
      runtime.createBoss('boss-1', { x: 240, y: 100 }, { health: 100 })
      runtime.getBoss()!.invulnerable = true

      runtime.damageBoss(50)

      expect(runtime.getBoss()!.health).toBe(100)
    })
  })

  describe('getEntities', () => {
    it('should return all entities', () => {
      runtime.createPlayer({ x: 240, y: 500 })
      runtime.createEnemy({
        enemyId: 'enemy-basic',
        position: { x: 100, y: 100 },
        formationIndex: 0,
        formationTotal: 1,
        waveId: 'wave-1',
      })

      const entities = runtime.getEntities()

      expect(entities).toHaveLength(2)
    })
  })

  describe('getEntitiesByType', () => {
    it('should return entities of specific type', () => {
      runtime.createPlayer({ x: 240, y: 500 })
      runtime.createEnemy({
        enemyId: 'enemy-1',
        position: { x: 100, y: 100 },
        formationIndex: 0,
        formationTotal: 1,
        waveId: 'wave-1',
      })
      runtime.createEnemy({
        enemyId: 'enemy-2',
        position: { x: 200, y: 100 },
        formationIndex: 0,
        formationTotal: 1,
        waveId: 'wave-1',
      })

      const enemies = runtime.getEntitiesByType('enemy')

      expect(enemies).toHaveLength(2)
    })
  })

  describe('getEntity', () => {
    it('should return entity by ID', () => {
      const player = runtime.createPlayer({ x: 240, y: 500 })

      const retrieved = runtime.getEntity('player')

      expect(retrieved).toBe(player)
    })

    it('should return undefined for non-existent ID', () => {
      const retrieved = runtime.getEntity('non-existent')
      expect(retrieved).toBeUndefined()
    })
  })

  describe('clearBullets', () => {
    it('should remove all bullets', () => {
      const bullets: BulletEntity[] = [
        {
          id: 'bullet-1',
          type: 'bullet',
          position: { x: 100, y: 100 },
          velocity: { x: 0, y: 200 },
          rotation: 0,
          scale: 1,
          active: true,
          age: 0,
          source: 'enemy',
          damage: 1,
          hitboxRadius: 4,
          visualRadius: 6,
          color: '#ff0000',
          patternId: 'pattern-1',
          grazed: false,
        },
        {
          id: 'bullet-2',
          type: 'bullet',
          position: { x: 200, y: 100 },
          velocity: { x: 0, y: 200 },
          rotation: 0,
          scale: 1,
          active: true,
          age: 0,
          source: 'enemy',
          damage: 1,
          hitboxRadius: 4,
          visualRadius: 6,
          color: '#ff0000',
          patternId: 'pattern-1',
          grazed: false,
        },
      ]
      runtime.addBullets(bullets)

      runtime.clearBullets()

      expect(runtime.getBulletCount()).toBe(0)
    })
  })

  describe('clearEnemies', () => {
    it('should remove all enemies', () => {
      runtime.createEnemy({
        enemyId: 'enemy-1',
        position: { x: 100, y: 100 },
        formationIndex: 0,
        formationTotal: 1,
        waveId: 'wave-1',
      })
      runtime.createEnemy({
        enemyId: 'enemy-2',
        position: { x: 200, y: 100 },
        formationIndex: 0,
        formationTotal: 1,
        waveId: 'wave-1',
      })

      runtime.clearEnemies()

      expect(runtime.getEnemyCount()).toBe(0)
    })
  })

  describe('reset', () => {
    it('should clear all state', () => {
      runtime.createPlayer({ x: 240, y: 500 })
      runtime.createEnemy({
        enemyId: 'enemy-1',
        position: { x: 100, y: 100 },
        formationIndex: 0,
        formationTotal: 1,
        waveId: 'wave-1',
      })
      runtime.createBoss('boss-1', { x: 240, y: 100 })

      runtime.reset()

      expect(runtime.getPlayer()).toBeNull()
      expect(runtime.getBoss()).toBeNull()
      expect(runtime.getEntities()).toHaveLength(0)
    })
  })
})
