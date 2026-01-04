/**
 * Unit tests for player validation utilities.
 */

import { describe, it, expect } from 'vitest'
import {
  validatePlayerConfig,
  validateWeaponConfig,
  validateShotStream,
  validateAbilityConfig,
  validateMovementConfig,
  validateDeathPenaltyConfig,
  validatePowerUpEffect,
  clampPlayerConfig,
  clampWeaponConfig,
  clampShotStream,
  clampAbilityConfig,
  clampMovementConfig,
  clampDeathPenaltyConfig,
  clampPowerUpEffect,
  isValidPlayerConfig,
  getPlayerStats,
  PLAYER_LIMITS,
  WEAPON_LIMITS,
  STREAM_LIMITS,
  ABILITY_LIMITS,
} from '../../../src/renderer/src/utils/playerValidation'
import {
  createDefaultPlayerConfig,
  createDefaultWeaponConfig,
  createDefaultShotStream,
  createDefaultBombAbility,
  createDefaultPlayerMovementConfig,
  createDefaultDeathPenaltyConfig,
  createDefaultPowerUpEffect,
} from '../../../src/renderer/src/types/player'

describe('playerValidation', () => {
  describe('validatePlayerConfig', () => {
    it('should validate a valid player config', () => {
      const config = createDefaultPlayerConfig('test-player')
      const result = validatePlayerConfig(config)

      expect(result.valid).toBe(true)
      expect(result.errors).toHaveLength(0)
    })

    it('should error on empty name', () => {
      const config = createDefaultPlayerConfig('test-player')
      config.name = ''

      const result = validatePlayerConfig(config)

      expect(result.valid).toBe(false)
      expect(result.errors).toContain('Player name cannot be empty')
    })

    it('should error on name exceeding max length', () => {
      const config = createDefaultPlayerConfig('test-player')
      config.name = 'a'.repeat(PLAYER_LIMITS.name.maxLength + 1)

      const result = validatePlayerConfig(config)

      expect(result.valid).toBe(false)
      expect(result.errors).toContainEqual(
        expect.stringContaining('Player name cannot exceed')
      )
    })

    it('should warn on very long description', () => {
      const config = createDefaultPlayerConfig('test-player')
      config.description = 'a'.repeat(PLAYER_LIMITS.description.maxLength + 1)

      const result = validatePlayerConfig(config)

      expect(result.warnings).toContainEqual(expect.stringContaining('Description is very long'))
    })

    it('should error on starting lives exceeding max lives', () => {
      const config = createDefaultPlayerConfig('test-player')
      config.startingLives = 10
      config.maxLives = 5

      const result = validatePlayerConfig(config)

      expect(result.valid).toBe(false)
      expect(result.errors).toContain('Starting lives cannot exceed max lives')
    })

    it('should error on starting power exceeding max power', () => {
      const config = createDefaultPlayerConfig('test-player')
      config.startingPower = 10
      config.maxPower = 5

      const result = validatePlayerConfig(config)

      expect(result.valid).toBe(false)
      expect(result.errors).toContain('Starting power cannot exceed max power')
    })

    it('should error on negative graze radius', () => {
      const config = createDefaultPlayerConfig('test-player')
      config.grazeRadius = -5

      const result = validatePlayerConfig(config)

      expect(result.valid).toBe(false)
      expect(result.errors).toContain('Graze radius cannot be negative')
    })

    it('should warn on no weapons', () => {
      const config = createDefaultPlayerConfig('test-player')
      config.weapons = []

      const result = validatePlayerConfig(config)

      expect(result.warnings).toContain('Player has no weapons configured')
    })

    it('should warn on no primary weapon', () => {
      const config = createDefaultPlayerConfig('test-player')
      config.weapons[0].isPrimary = false

      const result = validatePlayerConfig(config)

      expect(result.warnings).toContain('No primary weapon designated')
    })

    it('should warn on no abilities', () => {
      const config = createDefaultPlayerConfig('test-player')
      config.abilities = []

      const result = validatePlayerConfig(config)

      expect(result.warnings).toContain('Player has no abilities configured')
    })
  })

  describe('validateWeaponConfig', () => {
    it('should validate a valid weapon config', () => {
      const config = createDefaultWeaponConfig('weapon-1', 'Test Weapon')
      const result = validateWeaponConfig(config, 0)

      expect(result.valid).toBe(true)
      expect(result.errors).toHaveLength(0)
    })

    it('should error on empty name', () => {
      const config = createDefaultWeaponConfig('weapon-1', '')
      const result = validateWeaponConfig(config, 0)

      expect(result.valid).toBe(false)
      expect(result.errors).toContainEqual(expect.stringContaining('Name cannot be empty'))
    })

    it('should error on negative power required', () => {
      const config = createDefaultWeaponConfig('weapon-1', 'Test')
      config.powerRequired = -1

      const result = validateWeaponConfig(config, 0)

      expect(result.valid).toBe(false)
      expect(result.errors).toContainEqual(
        expect.stringContaining('Power required cannot be negative')
      )
    })

    it('should warn on no streams', () => {
      const config = createDefaultWeaponConfig('weapon-1', 'Test')
      config.streams = []

      const result = validateWeaponConfig(config, 0)

      expect(result.warnings).toContainEqual(expect.stringContaining('Has no shot streams'))
    })

    it('should include weapon number in messages', () => {
      const config = createDefaultWeaponConfig('weapon-1', '')
      const result = validateWeaponConfig(config, 2)

      expect(result.errors[0]).toMatch(/^Weapon 3:/)
    })
  })

  describe('validateShotStream', () => {
    it('should validate a valid shot stream', () => {
      const stream = createDefaultShotStream('stream-1')
      const result = validateShotStream(stream, 0, 0)

      expect(result.valid).toBe(true)
    })

    it('should error on negative damage', () => {
      const stream = createDefaultShotStream('stream-1')
      stream.damage = -10

      const result = validateShotStream(stream, 0, 0)

      expect(result.valid).toBe(false)
      expect(result.errors).toContainEqual(expect.stringContaining('Damage cannot be negative'))
    })

    it('should warn on zero fire rate', () => {
      const stream = createDefaultShotStream('stream-1')
      stream.fireRate = 0

      const result = validateShotStream(stream, 0, 0)

      expect(result.warnings).toContainEqual(expect.stringContaining("Fire rate is zero"))
    })

    it('should error on invalid spread count', () => {
      const stream = createDefaultShotStream('stream-1')
      stream.type = 'spread'
      stream.spreadCount = 0

      const result = validateShotStream(stream, 0, 0)

      expect(result.valid).toBe(false)
      expect(result.errors).toContainEqual(
        expect.stringContaining('Spread count must be at least 1')
      )
    })

    it('should warn on zero homing strength', () => {
      const stream = createDefaultShotStream('stream-1')
      stream.type = 'homing'
      stream.homingStrength = 0

      const result = validateShotStream(stream, 0, 0)

      expect(result.warnings).toContainEqual(
        expect.stringContaining("Homing strength is zero")
      )
    })
  })

  describe('validateAbilityConfig', () => {
    it('should validate a valid ability config', () => {
      const config = createDefaultBombAbility('ability-1')
      const result = validateAbilityConfig(config, 0)

      expect(result.valid).toBe(true)
    })

    it('should error on empty name', () => {
      const config = createDefaultBombAbility('ability-1')
      config.name = ''

      const result = validateAbilityConfig(config, 0)

      expect(result.valid).toBe(false)
      expect(result.errors).toContainEqual(expect.stringContaining('Name cannot be empty'))
    })

    it('should error on starting stock exceeding max', () => {
      const config = createDefaultBombAbility('ability-1')
      config.startingStock = 10
      config.maxStock = 5

      const result = validateAbilityConfig(config, 0)

      expect(result.valid).toBe(false)
      expect(result.errors).toContainEqual(
        expect.stringContaining('Starting stock cannot exceed max stock')
      )
    })

    it('should warn on bomb with zero damage', () => {
      const config = createDefaultBombAbility('ability-1')
      config.type = 'bomb'
      config.damage = 0

      const result = validateAbilityConfig(config, 0)

      expect(result.warnings).toContainEqual(
        expect.stringContaining('Bomb type has zero damage')
      )
    })

    it('should warn on invincibility with zero duration', () => {
      const config = createDefaultBombAbility('ability-1')
      config.grantsInvincibility = true
      config.invincibilityDuration = 0

      const result = validateAbilityConfig(config, 0)

      expect(result.warnings).toContainEqual(
        expect.stringContaining('Grants invincibility but duration is zero')
      )
    })
  })

  describe('validateMovementConfig', () => {
    it('should validate valid movement config', () => {
      const config = createDefaultPlayerMovementConfig()
      const result = validateMovementConfig(config)

      expect(result.valid).toBe(true)
    })

    it('should error on negative base speed', () => {
      const config = createDefaultPlayerMovementConfig()
      config.baseSpeed = -100

      const result = validateMovementConfig(config)

      expect(result.valid).toBe(false)
      expect(result.errors).toContain('Base speed cannot be negative')
    })

    it('should warn on zero base speed', () => {
      const config = createDefaultPlayerMovementConfig()
      config.baseSpeed = 0

      const result = validateMovementConfig(config)

      expect(result.warnings).toContain('Base speed is zero (player cannot move)')
    })

    it('should warn on focused speed faster than base', () => {
      const config = createDefaultPlayerMovementConfig()
      config.baseSpeed = 100
      config.focusedSpeed = 200

      const result = validateMovementConfig(config)

      expect(result.warnings).toContain('Focused speed is faster than base speed')
    })
  })

  describe('validateDeathPenaltyConfig', () => {
    it('should validate valid death penalty config', () => {
      const config = createDefaultDeathPenaltyConfig()
      const result = validateDeathPenaltyConfig(config)

      expect(result.valid).toBe(true)
    })

    it('should error on invalid score loss', () => {
      const config = createDefaultDeathPenaltyConfig()
      config.scoreLoss = 1.5

      const result = validateDeathPenaltyConfig(config)

      expect(result.valid).toBe(false)
      expect(result.errors).toContain('Score loss must be between 0 and 1')
    })

    it('should warn on zero respawn invincibility', () => {
      const config = createDefaultDeathPenaltyConfig()
      config.respawnInvincibility = 0

      const result = validateDeathPenaltyConfig(config)

      expect(result.warnings).toContain('No respawn invincibility (player vulnerable immediately)')
    })
  })

  describe('validatePowerUpEffect', () => {
    it('should validate valid power-up effect', () => {
      const config = createDefaultPowerUpEffect()
      const result = validatePowerUpEffect(config)

      expect(result.valid).toBe(true)
    })

    it('should error on negative speed multiplier', () => {
      const config = createDefaultPowerUpEffect()
      config.speedMultiplier = -1

      const result = validatePowerUpEffect(config)

      expect(result.valid).toBe(false)
      expect(result.errors).toContain('Speed multiplier cannot be negative')
    })

    it('should warn on no effects', () => {
      const config = createDefaultPowerUpEffect()
      config.powerGain = 0
      config.scoreGain = 0
      config.bombGain = 0
      config.lifeGain = 0
      config.speedMultiplier = 1
      config.damageMultiplier = 1

      const result = validatePowerUpEffect(config)

      expect(result.warnings).toContain('Power-up has no effects')
    })
  })

  describe('clampPlayerConfig', () => {
    it('should clamp name to max length', () => {
      const config = createDefaultPlayerConfig('test')
      config.name = 'a'.repeat(100)

      const clamped = clampPlayerConfig(config)

      expect(clamped.name.length).toBe(PLAYER_LIMITS.name.maxLength)
    })

    it('should clamp lives to valid range', () => {
      const config = createDefaultPlayerConfig('test')
      config.maxLives = 200
      config.startingLives = 150

      const clamped = clampPlayerConfig(config)

      expect(clamped.maxLives).toBe(PLAYER_LIMITS.lives.max)
      expect(clamped.startingLives).toBe(PLAYER_LIMITS.lives.max)
    })

    it('should limit number of weapons', () => {
      const config = createDefaultPlayerConfig('test')
      config.weapons = Array.from({ length: 20 }, (_, i) =>
        createDefaultWeaponConfig(`weapon-${i}`, `Weapon ${i}`)
      )

      const clamped = clampPlayerConfig(config)

      expect(clamped.weapons.length).toBe(PLAYER_LIMITS.maxWeapons)
    })

    it('should limit number of abilities', () => {
      const config = createDefaultPlayerConfig('test')
      config.abilities = Array.from({ length: 20 }, (_, i) =>
        createDefaultBombAbility(`ability-${i}`)
      )

      const clamped = clampPlayerConfig(config)

      expect(clamped.abilities.length).toBe(PLAYER_LIMITS.maxAbilities)
    })
  })

  describe('clampWeaponConfig', () => {
    it('should clamp name to max length', () => {
      const config = createDefaultWeaponConfig('w1', 'a'.repeat(100))
      const clamped = clampWeaponConfig(config)

      expect(clamped.name.length).toBe(WEAPON_LIMITS.name.maxLength)
    })

    it('should clamp power required', () => {
      const config = createDefaultWeaponConfig('w1', 'Test')
      config.powerRequired = 200

      const clamped = clampWeaponConfig(config)

      expect(clamped.powerRequired).toBe(WEAPON_LIMITS.powerRequired.max)
    })

    it('should limit number of streams', () => {
      const config = createDefaultWeaponConfig('w1', 'Test')
      config.streams = Array.from({ length: 30 }, (_, i) =>
        createDefaultShotStream(`stream-${i}`)
      )

      const clamped = clampWeaponConfig(config)

      expect(clamped.streams.length).toBe(WEAPON_LIMITS.maxStreams)
    })
  })

  describe('clampShotStream', () => {
    it('should clamp damage', () => {
      const stream = createDefaultShotStream('s1')
      stream.damage = 50000

      const clamped = clampShotStream(stream)

      expect(clamped.damage).toBe(STREAM_LIMITS.damage.max)
    })

    it('should clamp fire rate', () => {
      const stream = createDefaultShotStream('s1')
      stream.fireRate = 500

      const clamped = clampShotStream(stream)

      expect(clamped.fireRate).toBe(STREAM_LIMITS.fireRate.max)
    })

    it('should clamp offsets', () => {
      const stream = createDefaultShotStream('s1')
      stream.offsetX = 1000
      stream.offsetY = -1000

      const clamped = clampShotStream(stream)

      expect(clamped.offsetX).toBe(STREAM_LIMITS.offset.max)
      expect(clamped.offsetY).toBe(STREAM_LIMITS.offset.min)
    })
  })

  describe('clampAbilityConfig', () => {
    it('should clamp name to max length', () => {
      const config = createDefaultBombAbility('a1')
      config.name = 'a'.repeat(100)

      const clamped = clampAbilityConfig(config)

      expect(clamped.name.length).toBe(ABILITY_LIMITS.name.maxLength)
    })

    it('should clamp stock to valid range', () => {
      const config = createDefaultBombAbility('a1')
      config.maxStock = 200
      config.startingStock = 150

      const clamped = clampAbilityConfig(config)

      expect(clamped.maxStock).toBe(ABILITY_LIMITS.stock.max)
      expect(clamped.startingStock).toBe(ABILITY_LIMITS.stock.max)
    })

    it('should clamp duration', () => {
      const config = createDefaultBombAbility('a1')
      config.duration = 100

      const clamped = clampAbilityConfig(config)

      expect(clamped.duration).toBe(ABILITY_LIMITS.duration.max)
    })
  })

  describe('clampMovementConfig', () => {
    it('should clamp speeds', () => {
      const config = createDefaultPlayerMovementConfig()
      config.baseSpeed = 5000
      config.focusedSpeed = 3000

      const clamped = clampMovementConfig(config)

      expect(clamped.baseSpeed).toBeLessThanOrEqual(2000)
      expect(clamped.focusedSpeed).toBeLessThanOrEqual(2000)
    })
  })

  describe('clampDeathPenaltyConfig', () => {
    it('should clamp score loss', () => {
      const config = createDefaultDeathPenaltyConfig()
      config.scoreLoss = 2

      const clamped = clampDeathPenaltyConfig(config)

      expect(clamped.scoreLoss).toBe(1)
    })
  })

  describe('clampPowerUpEffect', () => {
    it('should clamp multipliers', () => {
      const config = createDefaultPowerUpEffect()
      config.speedMultiplier = 50
      config.damageMultiplier = 50

      const clamped = clampPowerUpEffect(config)

      expect(clamped.speedMultiplier).toBe(10)
      expect(clamped.damageMultiplier).toBe(10)
    })
  })

  describe('isValidPlayerConfig', () => {
    it('should return true for valid config', () => {
      const config = createDefaultPlayerConfig('test')
      expect(isValidPlayerConfig(config)).toBe(true)
    })

    it('should return false for invalid config', () => {
      const config = createDefaultPlayerConfig('test')
      config.name = ''
      expect(isValidPlayerConfig(config)).toBe(false)
    })
  })

  describe('getPlayerStats', () => {
    it('should calculate basic stats', () => {
      const config = createDefaultPlayerConfig('test')
      const stats = getPlayerStats(config)

      expect(stats.weaponCount).toBe(1)
      expect(stats.abilityCount).toBe(1)
      expect(stats.totalStreams).toBe(1)
    })

    it('should calculate total DPS', () => {
      const config = createDefaultPlayerConfig('test')
      // Default stream: fireRate=10, damage=10 => DPS=100
      const stats = getPlayerStats(config)

      expect(stats.totalDPS).toBe(100)
    })

    it('should account for spread count in DPS', () => {
      const config = createDefaultPlayerConfig('test')
      config.weapons[0].streams[0].type = 'spread'
      config.weapons[0].streams[0].spreadCount = 5
      // fireRate=10, damage=10, spreadCount=5 => DPS=500

      const stats = getPlayerStats(config)

      expect(stats.totalDPS).toBe(500)
    })

    it('should detect homing weapons', () => {
      const config = createDefaultPlayerConfig('test')
      config.weapons[0].streams[0].type = 'homing'

      const stats = getPlayerStats(config)

      expect(stats.hasHoming).toBe(true)
      expect(stats.hasSpread).toBe(false)
    })

    it('should detect spread weapons', () => {
      const config = createDefaultPlayerConfig('test')
      config.weapons[0].streams[0].type = 'spread'

      const stats = getPlayerStats(config)

      expect(stats.hasSpread).toBe(true)
      expect(stats.hasHoming).toBe(false)
    })

    it('should return simple complexity for basic player', () => {
      const config = createDefaultPlayerConfig('test')
      const stats = getPlayerStats(config)

      expect(stats.complexity).toBe('simple')
    })

    it('should return moderate complexity for 2 weapons', () => {
      const config = createDefaultPlayerConfig('test')
      config.weapons.push(createDefaultWeaponConfig('w2', 'Second'))

      const stats = getPlayerStats(config)

      expect(stats.complexity).toBe('moderate')
    })

    it('should return complex for many weapons', () => {
      const config = createDefaultPlayerConfig('test')
      config.weapons = [
        createDefaultWeaponConfig('w1', 'First'),
        createDefaultWeaponConfig('w2', 'Second'),
        createDefaultWeaponConfig('w3', 'Third'),
      ]

      const stats = getPlayerStats(config)

      expect(stats.complexity).toBe('complex')
    })

    it('should return complex for many streams', () => {
      const config = createDefaultPlayerConfig('test')
      for (let i = 0; i < 8; i++) {
        config.weapons[0].streams.push(createDefaultShotStream(`s${i}`))
      }

      const stats = getPlayerStats(config)

      expect(stats.complexity).toBe('complex')
    })
  })
})
