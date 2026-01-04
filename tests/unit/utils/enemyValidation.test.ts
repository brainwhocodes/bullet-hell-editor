import { describe, it, expect } from 'vitest'
import {
  validateEnemyConfig,
  validateHitboxConfig,
  validateMovementConfig,
  validatePatternAssignment,
  clampEnemyConfig,
  clampHitboxConfig,
  clampMovementConfig,
  isValidEnemyConfig,
  ENEMY_LIMITS,
  HITBOX_LIMITS,
  MOVEMENT_LIMITS,
} from '../../../src/renderer/src/utils/enemyValidation'
import {
  createDefaultEnemyConfig,
  createDefaultHitboxConfig,
  createDefaultMovementConfig,
  createDefaultPatternAssignment,
} from '../../../src/renderer/src/types/enemy'

describe('enemyValidation', () => {
  describe('validateEnemyConfig', () => {
    it('should validate a valid enemy config', () => {
      const config = createDefaultEnemyConfig('test-1')
      const result = validateEnemyConfig(config)

      expect(result.valid).toBe(true)
      expect(result.errors).toHaveLength(0)
    })

    it('should reject empty name', () => {
      const config = { ...createDefaultEnemyConfig('test-1'), name: '' }
      const result = validateEnemyConfig(config)

      expect(result.valid).toBe(false)
      expect(result.errors).toContain('Enemy name cannot be empty')
    })

    it('should reject name exceeding max length', () => {
      const config = { ...createDefaultEnemyConfig('test-1'), name: 'a'.repeat(100) }
      const result = validateEnemyConfig(config)

      expect(result.valid).toBe(false)
      expect(result.errors.some((e) => e.includes('cannot exceed'))).toBe(true)
    })

    it('should reject health below minimum', () => {
      const config = { ...createDefaultEnemyConfig('test-1'), health: 0 }
      const result = validateEnemyConfig(config)

      expect(result.valid).toBe(false)
      expect(result.errors.some((e) => e.includes('Health must be at least'))).toBe(true)
    })

    it('should reject health above maximum', () => {
      const config = { ...createDefaultEnemyConfig('test-1'), health: 9999999 }
      const result = validateEnemyConfig(config)

      expect(result.valid).toBe(false)
      expect(result.errors.some((e) => e.includes('Health cannot exceed'))).toBe(true)
    })

    it('should reject negative score value', () => {
      const config = { ...createDefaultEnemyConfig('test-1'), scoreValue: -100 }
      const result = validateEnemyConfig(config)

      expect(result.valid).toBe(false)
      expect(result.errors.some((e) => e.includes('negative'))).toBe(true)
    })

    it('should warn about high score value', () => {
      const config = { ...createDefaultEnemyConfig('test-1'), scoreValue: 50000000 }
      const result = validateEnemyConfig(config)

      expect(result.warnings.some((w) => w.includes('very high'))).toBe(true)
    })

    it('should warn about invulnerable enemy with no patterns', () => {
      const config = { ...createDefaultEnemyConfig('test-1'), invulnerable: true, patterns: [] }
      const result = validateEnemyConfig(config)

      expect(result.warnings.some((w) => w.includes('Invulnerable'))).toBe(true)
    })

    it('should validate nested hitbox config', () => {
      const config = createDefaultEnemyConfig('test-1')
      config.hitbox.radius = 0
      const result = validateEnemyConfig(config)

      expect(result.valid).toBe(false)
      expect(result.errors.some((e) => e.includes('Hitbox radius'))).toBe(true)
    })

    it('should validate nested movement config', () => {
      const config = createDefaultEnemyConfig('test-1')
      config.movement.type = 'linear'
      config.movement.speed = -100
      const result = validateEnemyConfig(config)

      expect(result.valid).toBe(false)
      expect(result.errors.some((e) => e.includes('Movement speed'))).toBe(true)
    })

    it('should validate nested pattern assignments', () => {
      const config = createDefaultEnemyConfig('test-1')
      config.patterns = [{ ...createDefaultPatternAssignment(), patternId: '' }]
      const result = validateEnemyConfig(config)

      expect(result.valid).toBe(false)
      expect(result.errors.some((e) => e.includes('No pattern selected'))).toBe(true)
    })
  })

  describe('validateHitboxConfig', () => {
    it('should validate a valid hitbox config', () => {
      const config = createDefaultHitboxConfig()
      const result = validateHitboxConfig(config)

      expect(result.valid).toBe(true)
      expect(result.errors).toHaveLength(0)
    })

    it('should reject circle radius below minimum', () => {
      const config = { ...createDefaultHitboxConfig(), shape: 'circle' as const, radius: 0 }
      const result = validateHitboxConfig(config)

      expect(result.valid).toBe(false)
      expect(result.errors.some((e) => e.includes('radius must be at least'))).toBe(true)
    })

    it('should reject circle radius above maximum', () => {
      const config = { ...createDefaultHitboxConfig(), shape: 'circle' as const, radius: 1000 }
      const result = validateHitboxConfig(config)

      expect(result.valid).toBe(false)
      expect(result.errors.some((e) => e.includes('radius cannot exceed'))).toBe(true)
    })

    it('should reject rectangle width below minimum', () => {
      const config = { ...createDefaultHitboxConfig(), shape: 'rectangle' as const, width: 0 }
      const result = validateHitboxConfig(config)

      expect(result.valid).toBe(false)
      expect(result.errors.some((e) => e.includes('width must be at least'))).toBe(true)
    })

    it('should reject rectangle height below minimum', () => {
      const config = { ...createDefaultHitboxConfig(), shape: 'rectangle' as const, height: 0 }
      const result = validateHitboxConfig(config)

      expect(result.valid).toBe(false)
      expect(result.errors.some((e) => e.includes('height must be at least'))).toBe(true)
    })

    it('should warn about large offsets', () => {
      const config = { ...createDefaultHitboxConfig(), offsetX: 600, offsetY: -600 }
      const result = validateHitboxConfig(config)

      expect(result.warnings.length).toBeGreaterThan(0)
    })
  })

  describe('validateMovementConfig', () => {
    it('should validate a valid movement config', () => {
      const config = createDefaultMovementConfig()
      const result = validateMovementConfig(config)

      expect(result.valid).toBe(true)
      expect(result.errors).toHaveLength(0)
    })

    it('should reject negative speed', () => {
      const config = { ...createDefaultMovementConfig(), type: 'linear' as const, speed: -100 }
      const result = validateMovementConfig(config)

      expect(result.valid).toBe(false)
      expect(result.errors.some((e) => e.includes('cannot be negative'))).toBe(true)
    })

    it('should reject speed above maximum', () => {
      const config = { ...createDefaultMovementConfig(), type: 'linear' as const, speed: 5000 }
      const result = validateMovementConfig(config)

      expect(result.valid).toBe(false)
      expect(result.errors.some((e) => e.includes('cannot exceed'))).toBe(true)
    })

    it('should warn about zero speed for non-static', () => {
      const config = { ...createDefaultMovementConfig(), type: 'linear' as const, speed: 0 }
      const result = validateMovementConfig(config)

      expect(result.warnings.some((w) => w.includes('speed is 0'))).toBe(true)
    })

    it('should not validate speed for static type', () => {
      const config = { ...createDefaultMovementConfig(), type: 'static' as const, speed: -100 }
      const result = validateMovementConfig(config)

      expect(result.valid).toBe(true)
    })

    it('should warn about empty waypoints for patrol', () => {
      const config = { ...createDefaultMovementConfig(), type: 'patrol' as const, waypoints: [] }
      const result = validateMovementConfig(config)

      expect(result.warnings.some((w) => w.includes('no waypoints'))).toBe(true)
    })

    it('should reject waypoints out of bounds', () => {
      const config = {
        ...createDefaultMovementConfig(),
        type: 'patrol' as const,
        waypoints: [[10000, 0] as [number, number]],
      }
      const result = validateMovementConfig(config)

      expect(result.valid).toBe(false)
      expect(result.errors.some((e) => e.includes('out of bounds'))).toBe(true)
    })

    it('should reject follow strength out of range', () => {
      const config = { ...createDefaultMovementConfig(), type: 'follow' as const, followStrength: 2 }
      const result = validateMovementConfig(config)

      expect(result.valid).toBe(false)
      expect(result.errors.some((e) => e.includes('between 0 and 1'))).toBe(true)
    })

    it('should reject orbit radius below minimum', () => {
      const config = { ...createDefaultMovementConfig(), type: 'orbit' as const, orbitRadius: 5 }
      const result = validateMovementConfig(config)

      expect(result.valid).toBe(false)
      expect(result.errors.some((e) => e.includes('Orbit radius must be at least'))).toBe(true)
    })

    it('should warn about high orbit speed', () => {
      const config = { ...createDefaultMovementConfig(), type: 'orbit' as const, orbitSpeed: 1000 }
      const result = validateMovementConfig(config)

      expect(result.warnings.some((w) => w.includes('very high'))).toBe(true)
    })
  })

  describe('validatePatternAssignment', () => {
    it('should validate a valid pattern assignment', () => {
      const assignment = { ...createDefaultPatternAssignment(), patternId: 'pattern-1' }
      const result = validatePatternAssignment(assignment, 0)

      expect(result.valid).toBe(true)
      expect(result.errors).toHaveLength(0)
    })

    it('should reject empty pattern ID', () => {
      const assignment = { ...createDefaultPatternAssignment(), patternId: '' }
      const result = validatePatternAssignment(assignment, 0)

      expect(result.valid).toBe(false)
      expect(result.errors.some((e) => e.includes('No pattern selected'))).toBe(true)
    })

    it('should reject negative start delay', () => {
      const assignment = { ...createDefaultPatternAssignment(), patternId: 'p1', startDelay: -1 }
      const result = validatePatternAssignment(assignment, 0)

      expect(result.valid).toBe(false)
      expect(result.errors.some((e) => e.includes('cannot be negative'))).toBe(true)
    })

    it('should reject health trigger out of range', () => {
      const assignment = {
        ...createDefaultPatternAssignment(),
        patternId: 'p1',
        trigger: 'health' as const,
        triggerValue: 150,
      }
      const result = validatePatternAssignment(assignment, 0)

      expect(result.valid).toBe(false)
      expect(result.errors.some((e) => e.includes('between 0% and 100%'))).toBe(true)
    })

    it('should reject non-positive proximity distance', () => {
      const assignment = {
        ...createDefaultPatternAssignment(),
        patternId: 'p1',
        trigger: 'proximity' as const,
        triggerValue: 0,
      }
      const result = validatePatternAssignment(assignment, 0)

      expect(result.valid).toBe(false)
      expect(result.errors.some((e) => e.includes('must be positive'))).toBe(true)
    })
  })

  describe('clampEnemyConfig', () => {
    it('should clamp values to valid ranges', () => {
      const config = createDefaultEnemyConfig('test-1')
      config.health = 10000000
      config.scoreValue = -100
      config.name = 'a'.repeat(100)

      const clamped = clampEnemyConfig(config)

      expect(clamped.health).toBe(ENEMY_LIMITS.health.max)
      expect(clamped.scoreValue).toBe(ENEMY_LIMITS.scoreValue.min)
      expect(clamped.name.length).toBe(ENEMY_LIMITS.name.maxLength)
    })

    it('should not modify values within valid ranges', () => {
      const config = createDefaultEnemyConfig('test-1')
      config.health = 100
      config.scoreValue = 500

      const clamped = clampEnemyConfig(config)

      expect(clamped.health).toBe(100)
      expect(clamped.scoreValue).toBe(500)
    })
  })

  describe('clampHitboxConfig', () => {
    it('should clamp radius to valid range', () => {
      const config = { ...createDefaultHitboxConfig(), radius: 1000 }
      const clamped = clampHitboxConfig(config)

      expect(clamped.radius).toBe(HITBOX_LIMITS.radius.max)
    })

    it('should clamp dimensions to valid range', () => {
      const config = { ...createDefaultHitboxConfig(), width: 0, height: 1000 }
      const clamped = clampHitboxConfig(config)

      expect(clamped.width).toBe(HITBOX_LIMITS.width.min)
      expect(clamped.height).toBe(HITBOX_LIMITS.height.max)
    })

    it('should clamp offsets to valid range', () => {
      const config = { ...createDefaultHitboxConfig(), offsetX: 1000, offsetY: -1000 }
      const clamped = clampHitboxConfig(config)

      expect(clamped.offsetX).toBe(HITBOX_LIMITS.offsetX.max)
      expect(clamped.offsetY).toBe(HITBOX_LIMITS.offsetY.min)
    })
  })

  describe('clampMovementConfig', () => {
    it('should clamp speed to valid range', () => {
      const config = { ...createDefaultMovementConfig(), speed: 5000 }
      const clamped = clampMovementConfig(config)

      expect(clamped.speed).toBe(MOVEMENT_LIMITS.speed.max)
    })

    it('should normalize angle to 0-360', () => {
      const config = { ...createDefaultMovementConfig(), initialAngle: 400 }
      const clamped = clampMovementConfig(config)

      expect(clamped.initialAngle).toBe(40)
    })

    it('should handle negative angles', () => {
      const config = { ...createDefaultMovementConfig(), initialAngle: -90 }
      const clamped = clampMovementConfig(config)

      expect(clamped.initialAngle).toBe(270)
    })

    it('should clamp orbit parameters', () => {
      const config = { ...createDefaultMovementConfig(), orbitRadius: 0, orbitSpeed: 2000 }
      const clamped = clampMovementConfig(config)

      expect(clamped.orbitRadius).toBe(MOVEMENT_LIMITS.orbitRadius.min)
      expect(clamped.orbitSpeed).toBe(MOVEMENT_LIMITS.orbitSpeed.max)
    })

    it('should clamp follow strength', () => {
      const config = { ...createDefaultMovementConfig(), followStrength: 5 }
      const clamped = clampMovementConfig(config)

      expect(clamped.followStrength).toBe(MOVEMENT_LIMITS.followStrength.max)
    })

    it('should limit waypoints and clamp coordinates', () => {
      const config = {
        ...createDefaultMovementConfig(),
        waypoints: Array(100)
          .fill(null)
          .map(() => [10000, -10000] as [number, number]),
      }
      const clamped = clampMovementConfig(config)

      expect(clamped.waypoints.length).toBe(MOVEMENT_LIMITS.maxWaypoints)
      expect(clamped.waypoints[0][0]).toBe(MOVEMENT_LIMITS.waypointCoord.max)
      expect(clamped.waypoints[0][1]).toBe(MOVEMENT_LIMITS.waypointCoord.min)
    })
  })

  describe('isValidEnemyConfig', () => {
    it('should return true for valid config', () => {
      const config = createDefaultEnemyConfig('test-1')
      expect(isValidEnemyConfig(config)).toBe(true)
    })

    it('should return false for invalid config', () => {
      const config = { ...createDefaultEnemyConfig('test-1'), health: 0 }
      expect(isValidEnemyConfig(config)).toBe(false)
    })
  })
})
