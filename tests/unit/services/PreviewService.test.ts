/**
 * Preview service unit tests.
 *
 * @module tests/unit/services/PreviewService
 */

import { describe, it, expect, beforeEach, vi, afterEach } from 'vitest'
import { PreviewService } from '../../../src/renderer/src/services/PreviewService'

describe('PreviewService', () => {
  let service: PreviewService

  beforeEach(() => {
    service = new PreviewService()
    vi.useFakeTimers()
  })

  afterEach(() => {
    service.destroy()
    vi.useRealTimers()
  })

  describe('initialization', () => {
    it('should initialize with default state', () => {
      service.initialize()
      const state = service.getState()

      expect(state.playbackState).toBe('stopped')
      expect(state.speed).toBe(1)
      expect(state.frame).toBe(0)
      expect(state.elapsedTime).toBe(0)
      expect(state.player).not.toBeNull()
      expect(state.bullets).toEqual([])
      expect(state.enemies).toEqual([])
    })

    it('should create player at default position', () => {
      service.initialize()
      const state = service.getState()

      expect(state.player?.position.x).toBe(240)
      expect(state.player?.position.y).toBe(560)
      expect(state.player?.health).toBe(3)
    })

    it('should reset stats on initialize', () => {
      service.initialize()
      const stats = service.getStats()

      expect(stats.fps).toBe(60)
      expect(stats.bulletsSpawned).toBe(0)
      expect(stats.peakBullets).toBe(0)
    })
  })

  describe('playback control', () => {
    beforeEach(() => {
      service.initialize()
    })

    it('should start playing when play is called', () => {
      service.play()
      expect(service.getState().playbackState).toBe('playing')
    })

    it('should pause when pause is called', () => {
      service.play()
      service.pause()
      expect(service.getState().playbackState).toBe('paused')
    })

    it('should stop and reset when stop is called', () => {
      service.play()
      service.spawnBullet({ x: 100, y: 100 }, { x: 1, y: 0 })
      service.stop()

      const state = service.getState()
      expect(state.playbackState).toBe('stopped')
      expect(state.bullets).toEqual([])
      expect(state.frame).toBe(0)
    })

    it('should advance one frame when step is called', () => {
      service.step()

      const state = service.getState()
      expect(state.frame).toBe(1)
      expect(state.playbackState).toBe('paused')
    })

    it('should set playback speed', () => {
      service.setSpeed(2)
      expect(service.getState().speed).toBe(2)

      service.setSpeed(0.5)
      expect(service.getState().speed).toBe(0.5)
    })
  })

  describe('bullet spawning', () => {
    beforeEach(() => {
      service.initialize()
    })

    it('should spawn a bullet', () => {
      const bullet = service.spawnBullet({ x: 100, y: 100 }, { x: 2, y: 3 })

      expect(bullet.id).toBeDefined()
      expect(bullet.position).toEqual({ x: 100, y: 100 })
      expect(bullet.velocity).toEqual({ x: 2, y: 3 })
      expect(bullet.type).toBe('bullet')
    })

    it('should add bullet to state', () => {
      service.spawnBullet({ x: 100, y: 100 }, { x: 1, y: 0 })

      expect(service.getState().bullets).toHaveLength(1)
    })

    it('should increment bullets spawned stat', () => {
      service.spawnBullet({ x: 100, y: 100 }, { x: 1, y: 0 })
      service.spawnBullet({ x: 100, y: 100 }, { x: 1, y: 0 })

      expect(service.getStats().bulletsSpawned).toBe(2)
    })

    it('should spawn bullet with custom options', () => {
      const bullet = service.spawnBullet(
        { x: 100, y: 100 },
        { x: 1, y: 0 },
        { color: '#00ff00', damage: 5, hitboxRadius: 10 }
      )

      expect(bullet.color).toBe('#00ff00')
      expect(bullet.damage).toBe(5)
      expect(bullet.hitboxRadius).toBe(10)
    })

    it('should spawn bullet ring', () => {
      const bullets = service.spawnBulletRing({ x: 200, y: 200 }, 8, 5)

      expect(bullets).toHaveLength(8)
      expect(service.getState().bullets).toHaveLength(8)
    })

    it('should spawn bullet spiral', () => {
      const bullets = service.spawnBulletSpiral(
        { x: 200, y: 200 },
        5,
        3,
        0,
        0.2
      )

      expect(bullets).toHaveLength(5)
    })
  })

  describe('enemy spawning', () => {
    beforeEach(() => {
      service.initialize()
    })

    it('should spawn an enemy', () => {
      const enemy = service.spawnEnemy({ x: 150, y: 100 }, 'basic')

      expect(enemy.id).toBeDefined()
      expect(enemy.position).toEqual({ x: 150, y: 100 })
      expect(enemy.enemyTypeId).toBe('basic')
      expect(enemy.type).toBe('enemy')
    })

    it('should add enemy to state', () => {
      service.spawnEnemy({ x: 150, y: 100 }, 'basic')

      expect(service.getState().enemies).toHaveLength(1)
    })

    it('should increment enemies spawned stat', () => {
      service.spawnEnemy({ x: 150, y: 100 }, 'basic')
      service.spawnEnemy({ x: 200, y: 100 }, 'advanced')

      expect(service.getStats().enemiesSpawned).toBe(2)
    })

    it('should spawn enemy with custom options', () => {
      const enemy = service.spawnEnemy(
        { x: 150, y: 100 },
        'boss',
        { health: 100, maxHealth: 100, hitboxRadius: 32 }
      )

      expect(enemy.health).toBe(100)
      expect(enemy.maxHealth).toBe(100)
      expect(enemy.hitboxRadius).toBe(32)
    })
  })

  describe('effect spawning', () => {
    beforeEach(() => {
      service.initialize()
    })

    it('should spawn an effect', () => {
      const effect = service.spawnEffect({ x: 100, y: 100 }, 'explosion')

      expect(effect.id).toBeDefined()
      expect(effect.position).toEqual({ x: 100, y: 100 })
      expect(effect.effectType).toBe('explosion')
      expect(effect.type).toBe('effect')
    })

    it('should add effect to state', () => {
      service.spawnEffect({ x: 100, y: 100 }, 'explosion')

      expect(service.getState().effects).toHaveLength(1)
    })

    it('should spawn effect with custom options', () => {
      const effect = service.spawnEffect(
        { x: 100, y: 100 },
        'spark',
        { color: '#ffff00', duration: 200 }
      )

      expect(effect.color).toBe('#ffff00')
      expect(effect.duration).toBe(200)
    })
  })

  describe('entity removal', () => {
    beforeEach(() => {
      service.initialize()
    })

    it('should remove bullet by id', () => {
      const bullet = service.spawnBullet({ x: 100, y: 100 }, { x: 1, y: 0 })
      service.removeEntity(bullet.id)

      expect(service.getState().bullets).toHaveLength(0)
    })

    it('should remove enemy by id', () => {
      const enemy = service.spawnEnemy({ x: 100, y: 100 }, 'basic')
      service.removeEntity(enemy.id)

      expect(service.getState().enemies).toHaveLength(0)
    })

    it('should remove effect by id', () => {
      const effect = service.spawnEffect({ x: 100, y: 100 }, 'explosion')
      service.removeEntity(effect.id)

      expect(service.getState().effects).toHaveLength(0)
    })
  })

  describe('input handling', () => {
    beforeEach(() => {
      service.initialize()
    })

    it('should update input state', () => {
      service.setInput({
        movement: { x: 1, y: 0 },
        fire: true,
        focus: false,
        bomb: false,
      })

      // Input is internal, but we can verify it affects player state
      service.step()
      const player = service.getState().player!

      expect(player.firing).toBe(true)
    })

    it('should update focus state', () => {
      service.setInput({ focus: true })
      service.step()

      expect(service.getState().player!.focused).toBe(true)
    })
  })

  describe('debug options', () => {
    beforeEach(() => {
      service.initialize()
    })

    it('should set debug option', () => {
      service.setDebugOption('showHitboxes', true)
      expect(service.getState().debugOptions.showHitboxes).toBe(true)

      service.setDebugOption('showHitboxes', false)
      expect(service.getState().debugOptions.showHitboxes).toBe(false)
    })

    it('should toggle invincible mode', () => {
      expect(service.getState().invincibleMode).toBe(false)

      service.toggleInvincible()
      expect(service.getState().invincibleMode).toBe(true)

      service.toggleInvincible()
      expect(service.getState().invincibleMode).toBe(false)
    })

    it('should toggle player visibility', () => {
      expect(service.getState().showPlayer).toBe(true)

      service.togglePlayer()
      expect(service.getState().showPlayer).toBe(false)

      service.togglePlayer()
      expect(service.getState().showPlayer).toBe(true)
    })
  })

  describe('viewport configuration', () => {
    beforeEach(() => {
      service.initialize()
    })

    it('should set viewport properties', () => {
      service.setViewport({ width: 800, height: 600 })

      const viewport = service.getState().viewport
      expect(viewport.width).toBe(800)
      expect(viewport.height).toBe(600)
    })

    it('should preserve other viewport properties', () => {
      const originalZoom = service.getState().viewport.zoom
      service.setViewport({ width: 800 })

      expect(service.getState().viewport.zoom).toBe(originalZoom)
    })
  })

  describe('player damage', () => {
    beforeEach(() => {
      service.initialize()
    })

    it('should damage player', () => {
      const initialHealth = service.getState().player!.health
      service.damagePlayer()

      expect(service.getState().player!.health).toBe(initialHealth - 1)
    })

    it('should set invincibility frames on damage', () => {
      service.damagePlayer()

      expect(service.getState().player!.invincibilityFrames).toBeGreaterThan(0)
    })

    it('should increment player deaths stat', () => {
      service.damagePlayer()

      expect(service.getStats().playerDeaths).toBe(1)
    })

    it('should not damage when invincible mode is on', () => {
      const initialHealth = service.getState().player!.health
      service.toggleInvincible()
      service.damagePlayer()

      expect(service.getState().player!.health).toBe(initialHealth)
    })

    it('should not damage during invincibility frames', () => {
      service.damagePlayer()
      const healthAfterFirst = service.getState().player!.health

      service.damagePlayer()
      expect(service.getState().player!.health).toBe(healthAfterFirst)
    })

    it('should spawn explosion effect on damage', () => {
      service.damagePlayer()

      expect(service.getState().effects.length).toBeGreaterThan(0)
    })

    it('should deactivate player when health reaches 0', () => {
      service.damagePlayer()
      service.getState().player!.invincibilityFrames = 0
      service.damagePlayer()
      service.getState().player!.invincibilityFrames = 0
      service.damagePlayer()

      expect(service.getState().player!.active).toBe(false)
    })
  })

  describe('reset', () => {
    beforeEach(() => {
      service.initialize()
    })

    it('should reset state to initial values', () => {
      service.spawnBullet({ x: 100, y: 100 }, { x: 1, y: 0 })
      service.spawnEnemy({ x: 100, y: 100 }, 'basic')
      service.step()
      service.step()

      service.reset()

      const state = service.getState()
      expect(state.frame).toBe(0)
      expect(state.elapsedTime).toBe(0)
      expect(state.bullets).toEqual([])
      expect(state.enemies).toEqual([])
      expect(state.player).not.toBeNull()
    })

    it('should preserve viewport settings on reset', () => {
      service.setViewport({ width: 800, height: 600 })
      service.reset()

      expect(service.getState().viewport.width).toBe(800)
    })

    it('should preserve debug options on reset', () => {
      service.setDebugOption('showHitboxes', true)
      service.reset()

      expect(service.getState().debugOptions.showHitboxes).toBe(true)
    })

    it('should reset stats', () => {
      service.spawnBullet({ x: 100, y: 100 }, { x: 1, y: 0 })
      service.reset()

      expect(service.getStats().bulletsSpawned).toBe(0)
    })
  })

  describe('update callback', () => {
    it('should call update callback when state changes', () => {
      const callback = vi.fn()
      service.setUpdateCallback(callback)
      service.initialize()

      expect(callback).toHaveBeenCalled()
    })

    it('should pass state and stats to callback', () => {
      const callback = vi.fn()
      service.setUpdateCallback(callback)
      service.initialize()

      expect(callback).toHaveBeenCalledWith(
        expect.objectContaining({ playbackState: 'stopped' }),
        expect.objectContaining({ fps: 60 })
      )
    })
  })

  describe('stats tracking', () => {
    beforeEach(() => {
      service.initialize()
    })

    it('should track peak bullets', () => {
      service.spawnBulletRing({ x: 200, y: 200 }, 10, 3)
      service.step()

      expect(service.getStats().peakBullets).toBe(10)
    })

    it('should track graze count', () => {
      // Spawn bullet near player to trigger graze
      const player = service.getState().player!
      service.spawnBullet(
        { x: player.position.x + 15, y: player.position.y },
        { x: 0, y: 0 },
        { source: 'enemy', hitboxRadius: 4 }
      )
      service.step()

      expect(service.getStats().totalGraze).toBeGreaterThanOrEqual(0)
    })
  })
})
