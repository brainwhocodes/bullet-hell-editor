/**
 * Player integration unit tests.
 *
 * Tests for player configuration, weapons, and abilities in GameRuntime.
 *
 * @module tests/unit/services/PlayerIntegration
 */

import { describe, it, expect, beforeEach, vi } from 'vitest'
import { GameRuntime, createGameRuntime } from '../../../src/renderer/src/services/GameRuntime'
import { EventBus } from '../../../src/renderer/src/services/EventBus'
import {
  createDefaultPlayerConfig,
  createDefaultWeaponConfig,
  createDefaultShotStream,
  createDefaultBombAbility,
} from '../../../src/renderer/src/types/player'
import type { PlayerConfig, WeaponConfig, ShotStream } from '../../../src/renderer/src/types/player'

describe('Player Integration', () => {
  let runtime: GameRuntime

  beforeEach(() => {
    runtime = createGameRuntime({
      screenWidth: 480,
      screenHeight: 640,
    })
  })

  describe('createPlayer with config', () => {
    it('should create player with default values when no config provided', () => {
      runtime.createPlayer()
      runtime.start()

      const state = runtime.getState()
      expect(state.player).not.toBeNull()
      expect(state.player?.lives).toBe(3)
      expect(state.player?.bombs).toBe(3)
      expect(state.player?.hitboxRadius).toBe(3)
    })

    it('should create player with custom config values', () => {
      const config = createDefaultPlayerConfig('test-player')
      config.startingLives = 5
      config.hitbox.radius = 5

      runtime.createPlayer(undefined, config)
      runtime.start()

      const state = runtime.getState()
      expect(state.player).not.toBeNull()
      expect(state.player?.lives).toBe(5)
      expect(state.player?.hitboxRadius).toBe(5)
    })

    it('should use bomb ability starting stock from config', () => {
      const config = createDefaultPlayerConfig('test-player')
      const bombAbility = config.abilities.find(a => a.type === 'bomb')
      if (bombAbility) {
        bombAbility.startingStock = 6
      }

      runtime.createPlayer(undefined, config)
      runtime.start()

      const state = runtime.getState()
      expect(state.player?.bombs).toBe(6)
    })

    it('should position player at screen center bottom by default', () => {
      runtime.createPlayer()
      runtime.start()

      const state = runtime.getState()
      expect(state.player?.position.x).toBe(240) // screenWidth / 2
      expect(state.player?.position.y).toBe(560) // screenHeight - 80
    })

    it('should position player at custom position when provided', () => {
      runtime.createPlayer({ x: 100, y: 400 })
      runtime.start()

      const state = runtime.getState()
      expect(state.player?.position.x).toBe(100)
      expect(state.player?.position.y).toBe(400)
    })
  })

  describe('setPlayerConfig', () => {
    it('should update player config on runtime', () => {
      runtime.createPlayer()
      runtime.start()

      const config = createDefaultPlayerConfig('test-player')
      config.movement.baseSpeed = 500

      runtime.setPlayerConfig(config)

      expect(runtime.getPlayerConfig()).toBe(config)
    })

    it('should update existing player hitbox when config changes', () => {
      runtime.createPlayer()
      runtime.start()

      const config = createDefaultPlayerConfig('test-player')
      config.hitbox.radius = 10

      runtime.setPlayerConfig(config)

      const state = runtime.getState()
      expect(state.player?.hitboxRadius).toBe(10)
    })
  })

  describe('player movement with config', () => {
    it('should use movement speed from config when walking', () => {
      const config = createDefaultPlayerConfig('test-player')
      config.movement.baseSpeed = 400
      config.movement.focusedSpeed = 100

      runtime.createPlayer(undefined, config)
      runtime.start()
      runtime.pause() // Pause first so step() works
      runtime.setInput({ movement: { x: 1, y: 0 }, fire: false, focus: false, bomb: false })

      // Simulate one frame at 16.67ms
      const initialX = runtime.getState().player!.position.x
      runtime.step()
      const newX = runtime.getState().player!.position.x

      // Movement should be approximately 400 * 0.01667 = ~6.67 pixels
      const movement = newX - initialX
      expect(movement).toBeGreaterThan(5)
      expect(movement).toBeLessThan(8)
    })

    it('should use focused speed from config when focused', () => {
      const config = createDefaultPlayerConfig('test-player')
      config.movement.baseSpeed = 400
      config.movement.focusedSpeed = 100

      runtime.createPlayer(undefined, config)
      runtime.start()
      runtime.pause() // Pause first so step() works
      runtime.setInput({ movement: { x: 1, y: 0 }, fire: false, focus: true, bomb: false })

      // Simulate one frame at 16.67ms
      const initialX = runtime.getState().player!.position.x
      runtime.step()
      const newX = runtime.getState().player!.position.x

      // Movement should be approximately 100 * 0.01667 = ~1.67 pixels
      const movement = newX - initialX
      expect(movement).toBeGreaterThan(1)
      expect(movement).toBeLessThan(3)
    })
  })

  describe('weapon firing with config', () => {
    it('should fire bullets from weapon streams when configured', () => {
      const config = createDefaultPlayerConfig('test-player')
      // Ensure weapon has a fast fire rate for testing
      config.weapons[0].streams[0].fireRate = 60 // 60 shots per second

      runtime.createPlayer(undefined, config)
      runtime.start()
      runtime.pause()
      runtime.setInput({ movement: { x: 0, y: 0 }, fire: true, focus: false, bomb: false })

      // Simulate a few frames
      for (let i = 0; i < 5; i++) {
        runtime.step()
      }

      const state = runtime.getState()
      // Should have fired at least one bullet
      const playerBullets = state.bullets.filter(b => b.source === 'player')
      expect(playerBullets.length).toBeGreaterThan(0)
    })

    it('should use bullet damage from weapon stream config', () => {
      const config = createDefaultPlayerConfig('test-player')
      config.weapons[0].streams[0].damage = 25
      config.weapons[0].streams[0].fireRate = 60

      runtime.createPlayer(undefined, config)
      runtime.start()
      runtime.pause()
      runtime.setInput({ movement: { x: 0, y: 0 }, fire: true, focus: false, bomb: false })

      // Simulate a few frames to fire
      for (let i = 0; i < 5; i++) {
        runtime.step()
      }

      const state = runtime.getState()
      const playerBullets = state.bullets.filter(b => b.source === 'player')
      expect(playerBullets.length).toBeGreaterThan(0)
      expect(playerBullets[0].damage).toBe(25)
    })

    it('should use bullet speed from weapon stream config', () => {
      const config = createDefaultPlayerConfig('test-player')
      config.weapons[0].streams[0].bulletSpeed = 1200
      config.weapons[0].streams[0].fireRate = 60

      runtime.createPlayer(undefined, config)
      runtime.start()
      runtime.pause()
      runtime.setInput({ movement: { x: 0, y: 0 }, fire: true, focus: false, bomb: false })

      // Simulate a few frames to fire
      for (let i = 0; i < 5; i++) {
        runtime.step()
      }

      const state = runtime.getState()
      const playerBullets = state.bullets.filter(b => b.source === 'player')
      expect(playerBullets.length).toBeGreaterThan(0)
      // Bullet should be moving upward at configured speed
      expect(Math.abs(playerBullets[0].velocity.y)).toBeCloseTo(1200, -1)
    })

    it('should fire spread bullets when stream type is spread', () => {
      const config = createDefaultPlayerConfig('test-player')
      config.weapons[0].streams[0].type = 'spread'
      config.weapons[0].streams[0].spreadCount = 3
      config.weapons[0].streams[0].spreadAngle = 30
      config.weapons[0].streams[0].fireRate = 60

      runtime.createPlayer(undefined, config)
      runtime.start()
      runtime.pause()
      runtime.setInput({ movement: { x: 0, y: 0 }, fire: true, focus: false, bomb: false })

      // Simulate a few frames to fire
      for (let i = 0; i < 5; i++) {
        runtime.step()
      }

      const state = runtime.getState()
      const playerBullets = state.bullets.filter(b => b.source === 'player')
      // Should have fired 3 bullets per shot
      expect(playerBullets.length).toBeGreaterThanOrEqual(3)
    })

    it('should not fire weapon that requires more power than player has', () => {
      const config = createDefaultPlayerConfig('test-player')
      config.weapons[0].powerRequired = 5 // Requires 5 power
      config.startingPower = 0 // Player starts with 0 power

      runtime.createPlayer(undefined, config)
      runtime.start()
      runtime.pause()
      runtime.setInput({ movement: { x: 0, y: 0 }, fire: true, focus: false, bomb: false })

      // Simulate several frames
      for (let i = 0; i < 10; i++) {
        runtime.step()
      }

      const state = runtime.getState()
      const playerBullets = state.bullets.filter(b => b.source === 'player')
      // Should not have fired any bullets from the power-locked weapon
      expect(playerBullets.length).toBe(0)
    })
  })

  describe('bomb ability', () => {
    it('should activate bomb when bomb input is pressed', () => {
      const config = createDefaultPlayerConfig('test-player')
      config.abilities = [createDefaultBombAbility('test-bomb')]

      runtime.createPlayer(undefined, config)
      runtime.start()
      runtime.pause()

      const initialBombs = runtime.getState().player!.bombs
      runtime.setInput({ movement: { x: 0, y: 0 }, fire: false, focus: false, bomb: true })
      runtime.step()

      const finalBombs = runtime.getState().player!.bombs
      expect(finalBombs).toBe(initialBombs - 1)
    })

    it('should grant invincibility when bomb is activated', () => {
      const config = createDefaultPlayerConfig('test-player')
      const bombAbility = createDefaultBombAbility('test-bomb')
      bombAbility.grantsInvincibility = true
      bombAbility.invincibilityDuration = 2
      config.abilities = [bombAbility]

      runtime.createPlayer(undefined, config)
      runtime.start()
      runtime.pause()
      runtime.setInput({ movement: { x: 0, y: 0 }, fire: false, focus: false, bomb: true })
      runtime.step()

      const state = runtime.getState()
      expect(state.player!.invulnerableTime).toBeGreaterThan(0)
    })

    it('should not activate bomb when player has no bombs', () => {
      const config = createDefaultPlayerConfig('test-player')
      const bombAbility = createDefaultBombAbility('test-bomb')
      bombAbility.startingStock = 0
      config.abilities = [bombAbility]

      runtime.createPlayer(undefined, config)
      runtime.start()
      runtime.pause()

      expect(runtime.getState().player!.bombs).toBe(0)

      runtime.setInput({ movement: { x: 0, y: 0 }, fire: false, focus: false, bomb: true })
      runtime.step()

      // Bombs should still be 0
      expect(runtime.getState().player!.bombs).toBe(0)
    })

    it('should use bomb damage from ability config', () => {
      const config = createDefaultPlayerConfig('test-player')
      const bombAbility = createDefaultBombAbility('test-bomb')
      bombAbility.damage = 200
      bombAbility.radius = 400
      config.abilities = [bombAbility]

      // Spawn an enemy first
      runtime.createPlayer(undefined, config)
      runtime.start()
      runtime.pause()

      const entityRuntime = runtime.getEntityRuntime()
      entityRuntime.spawnEnemy({ x: 240, y: 500 }, 'test-enemy', { health: 300, maxHealth: 300 })

      // Activate bomb
      runtime.setInput({ movement: { x: 0, y: 0 }, fire: false, focus: false, bomb: true })
      runtime.step()

      // Enemy should have taken 200 damage
      const enemies = entityRuntime.getEntitiesByType('enemy')
      expect(enemies.length).toBe(1)
      expect(enemies[0].health).toBe(100) // 300 - 200
    })
  })

  describe('reset with player config', () => {
    it('should preserve player config after reset', () => {
      const config = createDefaultPlayerConfig('test-player')
      config.startingLives = 7

      runtime.createPlayer(undefined, config)
      runtime.start()

      // Simulate some gameplay
      runtime.step()
      runtime.step()

      // Reset
      runtime.reset()
      runtime.createPlayer(undefined, config)
      runtime.start()

      const state = runtime.getState()
      expect(state.player?.lives).toBe(7)
    })
  })
})
