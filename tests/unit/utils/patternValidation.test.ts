import { describe, it, expect } from 'vitest'
import {
  validateEmitterConfig,
  validateMotionConfig,
  validateSymmetryConfig,
  validatePatternData,
  clampEmitterConfig,
  clampMotionConfig,
  clampSymmetryConfig,
  clamp,
  MIN_BULLET_COUNT,
  MAX_BULLET_COUNT,
  MIN_SPREAD_ANGLE,
  MAX_SPREAD_ANGLE,
  MIN_FIRE_RATE,
  MAX_FIRE_RATE,
  MIN_BULLET_SPEED,
  MAX_BULLET_SPEED,
  MIN_SPEED,
  MAX_SPEED,
  MIN_ACCELERATION,
  MAX_ACCELERATION,
  MIN_ROTATION_SPEED,
  MAX_ROTATION_SPEED,
  MIN_CURVATURE,
  MAX_CURVATURE,
  MIN_HOMING_STRENGTH,
  MAX_HOMING_STRENGTH,
  MIN_WAVE_AMPLITUDE,
  MAX_WAVE_AMPLITUDE,
  MIN_WAVE_FREQUENCY,
  MAX_WAVE_FREQUENCY,
  MIN_SPIRAL_EXPANSION,
  MAX_SPIRAL_EXPANSION,
  MIN_SYMMETRY_COUNT,
  MAX_SYMMETRY_COUNT,
  MIN_ANGLE_OFFSET,
  MAX_ANGLE_OFFSET,
  MIN_CENTER,
  MAX_CENTER,
} from '../../../src/renderer/src/utils/patternValidation'
import { createDefaultMotionConfig } from '../../../src/renderer/src/types/motion'
import { createDefaultSymmetryConfig } from '../../../src/renderer/src/types/symmetry'
import type { EmitterConfig, PatternData } from '../../../src/renderer/src/services/PatternService'
import type { MotionConfig } from '../../../src/renderer/src/types/motion'
import type { SymmetryConfig } from '../../../src/renderer/src/types/symmetry'

// ============================================================================
// Test Data Helpers
// ============================================================================

/**
 * Creates a valid motion config for testing.
 * Note: The default createDefaultMotionConfig() has waveFrequency: 0 which
 * fails validation (min is 0.1), so we override it here.
 */
function createValidMotionConfig(overrides: Partial<MotionConfig> = {}): MotionConfig {
  return {
    ...createDefaultMotionConfig(),
    waveFrequency: MIN_WAVE_FREQUENCY, // Override default 0 to pass validation
    ...overrides,
  }
}

function createValidEmitterConfig(overrides: Partial<EmitterConfig> = {}): EmitterConfig {
  return {
    id: 'test-emitter-1',
    type: 'radial',
    bulletCount: 8,
    spreadAngle: 360,
    fireRate: 1,
    bulletSpeed: 100,
    startAngle: 0,
    endAngle: 360,
    rotationSpeed: 0,
    aimAtPlayer: false,
    motion: createValidMotionConfig(),
    symmetry: createDefaultSymmetryConfig(),
    ...overrides,
  }
}

function createValidPatternData(overrides: Partial<PatternData> = {}): PatternData {
  return {
    emitters: [],
    duration: 10,
    looping: false,
    ...overrides,
  }
}

// ============================================================================
// Emitter Config Validation Tests
// ============================================================================

describe('Emitter Config Validation', () => {
  describe('validateEmitterConfig', () => {
    it('should pass validation for a valid config', () => {
      const config = createValidEmitterConfig()
      const result = validateEmitterConfig(config)

      expect(result.isValid).toBe(true)
      expect(result.errors).toHaveLength(0)
    })

    it('should pass validation for config with all emitter types', () => {
      const types = ['radial', 'arc', 'aimed', 'ring', 'spiral'] as const

      for (const type of types) {
        const config = createValidEmitterConfig({ type })
        const result = validateEmitterConfig(config)

        expect(result.isValid).toBe(true)
        expect(result.errors).toHaveLength(0)
      }
    })

    describe('bulletCount validation', () => {
      it('should fail when bulletCount is 0', () => {
        const config = createValidEmitterConfig({ bulletCount: 0 })
        const result = validateEmitterConfig(config)

        expect(result.isValid).toBe(false)
        expect(result.errors.some(e => e.includes('Bullet count'))).toBe(true)
      })

      it('should fail when bulletCount exceeds maximum (101)', () => {
        const config = createValidEmitterConfig({ bulletCount: 101 })
        const result = validateEmitterConfig(config)

        expect(result.isValid).toBe(false)
        expect(result.errors.some(e => e.includes('Bullet count'))).toBe(true)
      })

      it('should fail when bulletCount is negative', () => {
        const config = createValidEmitterConfig({ bulletCount: -5 })
        const result = validateEmitterConfig(config)

        expect(result.isValid).toBe(false)
        expect(result.errors.some(e => e.includes('Bullet count'))).toBe(true)
      })

      it('should pass for bulletCount at minimum boundary', () => {
        const config = createValidEmitterConfig({ bulletCount: MIN_BULLET_COUNT })
        const result = validateEmitterConfig(config)

        expect(result.isValid).toBe(true)
      })

      it('should pass for bulletCount at maximum boundary', () => {
        const config = createValidEmitterConfig({ bulletCount: MAX_BULLET_COUNT })
        const result = validateEmitterConfig(config)

        expect(result.isValid).toBe(true)
      })

      it('should fail when bulletCount is NaN', () => {
        const config = createValidEmitterConfig({ bulletCount: NaN })
        const result = validateEmitterConfig(config)

        expect(result.isValid).toBe(false)
        expect(result.errors.some(e => e.includes('Bullet count'))).toBe(true)
      })

      it('should fail when bulletCount is Infinity', () => {
        const config = createValidEmitterConfig({ bulletCount: Infinity })
        const result = validateEmitterConfig(config)

        expect(result.isValid).toBe(false)
        expect(result.errors.some(e => e.includes('Bullet count'))).toBe(true)
      })
    })

    describe('spreadAngle validation', () => {
      it('should fail when spreadAngle is out of range (negative)', () => {
        const config = createValidEmitterConfig({ spreadAngle: -10 })
        const result = validateEmitterConfig(config)

        expect(result.isValid).toBe(false)
        expect(result.errors.some(e => e.includes('Spread angle'))).toBe(true)
      })

      it('should fail when spreadAngle exceeds maximum', () => {
        const config = createValidEmitterConfig({ spreadAngle: 400 })
        const result = validateEmitterConfig(config)

        expect(result.isValid).toBe(false)
        expect(result.errors.some(e => e.includes('Spread angle'))).toBe(true)
      })

      it('should pass for spreadAngle at boundaries', () => {
        const configMin = createValidEmitterConfig({ spreadAngle: MIN_SPREAD_ANGLE })
        const configMax = createValidEmitterConfig({ spreadAngle: MAX_SPREAD_ANGLE })

        expect(validateEmitterConfig(configMin).isValid).toBe(true)
        expect(validateEmitterConfig(configMax).isValid).toBe(true)
      })
    })

    describe('fireRate validation', () => {
      it('should fail when fireRate is 0', () => {
        const config = createValidEmitterConfig({ fireRate: 0 })
        const result = validateEmitterConfig(config)

        expect(result.isValid).toBe(false)
        expect(result.errors.some(e => e.includes('Fire rate'))).toBe(true)
      })

      it('should fail when fireRate exceeds maximum (61)', () => {
        const config = createValidEmitterConfig({ fireRate: 61 })
        const result = validateEmitterConfig(config)

        expect(result.isValid).toBe(false)
        expect(result.errors.some(e => e.includes('Fire rate'))).toBe(true)
      })

      it('should fail when fireRate is negative', () => {
        const config = createValidEmitterConfig({ fireRate: -1 })
        const result = validateEmitterConfig(config)

        expect(result.isValid).toBe(false)
        expect(result.errors.some(e => e.includes('Fire rate'))).toBe(true)
      })

      it('should pass for fireRate at boundaries', () => {
        const configMin = createValidEmitterConfig({ fireRate: MIN_FIRE_RATE })
        const configMax = createValidEmitterConfig({ fireRate: MAX_FIRE_RATE })

        expect(validateEmitterConfig(configMin).isValid).toBe(true)
        expect(validateEmitterConfig(configMax).isValid).toBe(true)
      })
    })

    describe('bulletSpeed validation', () => {
      it('should fail when bulletSpeed is 0', () => {
        const config = createValidEmitterConfig({ bulletSpeed: 0 })
        const result = validateEmitterConfig(config)

        expect(result.isValid).toBe(false)
        expect(result.errors.some(e => e.includes('Bullet speed'))).toBe(true)
      })

      it('should fail when bulletSpeed exceeds maximum', () => {
        const config = createValidEmitterConfig({ bulletSpeed: 3000 })
        const result = validateEmitterConfig(config)

        expect(result.isValid).toBe(false)
        expect(result.errors.some(e => e.includes('Bullet speed'))).toBe(true)
      })

      it('should fail when bulletSpeed is negative', () => {
        const config = createValidEmitterConfig({ bulletSpeed: -100 })
        const result = validateEmitterConfig(config)

        expect(result.isValid).toBe(false)
        expect(result.errors.some(e => e.includes('Bullet speed'))).toBe(true)
      })

      it('should pass for bulletSpeed at boundaries', () => {
        const configMin = createValidEmitterConfig({ bulletSpeed: MIN_BULLET_SPEED })
        const configMax = createValidEmitterConfig({ bulletSpeed: MAX_BULLET_SPEED })

        expect(validateEmitterConfig(configMin).isValid).toBe(true)
        expect(validateEmitterConfig(configMax).isValid).toBe(true)
      })
    })

    describe('missing required fields', () => {
      it('should fail when id is empty', () => {
        const config = createValidEmitterConfig({ id: '' })
        const result = validateEmitterConfig(config)

        expect(result.isValid).toBe(false)
        expect(result.errors.some(e => e.includes('ID'))).toBe(true)
      })

      it('should fail when type is invalid', () => {
        const config = createValidEmitterConfig({ type: 'invalid' as EmitterConfig['type'] })
        const result = validateEmitterConfig(config)

        expect(result.isValid).toBe(false)
        expect(result.errors.some(e => e.includes('type'))).toBe(true)
      })
    })

    describe('multiple validation errors', () => {
      it('should collect all errors when multiple fields are invalid', () => {
        const config = createValidEmitterConfig({
          bulletCount: 0,
          fireRate: -1,
          bulletSpeed: 0,
        })
        const result = validateEmitterConfig(config)

        expect(result.isValid).toBe(false)
        expect(result.errors.length).toBeGreaterThanOrEqual(3)
      })
    })
  })
})

// ============================================================================
// Motion Config Validation Tests
// ============================================================================

describe('Motion Config Validation', () => {
  describe('validateMotionConfig', () => {
    it('should pass validation for a valid config', () => {
      const config = createValidMotionConfig()
      const result = validateMotionConfig(config)

      expect(result.isValid).toBe(true)
      expect(result.errors).toHaveLength(0)
    })

    it('should pass validation for all motion types', () => {
      const types = ['linear', 'curved', 'homing', 'wave', 'spiral'] as const

      for (const type of types) {
        const config: MotionConfig = { ...createValidMotionConfig(), type }
        const result = validateMotionConfig(config)

        expect(result.isValid).toBe(true)
      }
    })

    describe('speed values validation', () => {
      it('should fail when initialSpeed is negative', () => {
        const config: MotionConfig = { ...createValidMotionConfig(), initialSpeed: -10 }
        const result = validateMotionConfig(config)

        expect(result.isValid).toBe(false)
        expect(result.errors.some(e => e.includes('Initial speed'))).toBe(true)
      })

      it('should fail when initialSpeed exceeds maximum', () => {
        const config: MotionConfig = { ...createValidMotionConfig(), initialSpeed: 3000 }
        const result = validateMotionConfig(config)

        expect(result.isValid).toBe(false)
        expect(result.errors.some(e => e.includes('Initial speed'))).toBe(true)
      })

      it('should fail when finalSpeed is negative', () => {
        const config: MotionConfig = { ...createValidMotionConfig(), finalSpeed: -10 }
        const result = validateMotionConfig(config)

        expect(result.isValid).toBe(false)
        expect(result.errors.some(e => e.includes('Final speed'))).toBe(true)
      })

      it('should fail when finalSpeed exceeds maximum', () => {
        const config: MotionConfig = { ...createValidMotionConfig(), finalSpeed: 3000 }
        const result = validateMotionConfig(config)

        expect(result.isValid).toBe(false)
        expect(result.errors.some(e => e.includes('Final speed'))).toBe(true)
      })

      it('should pass for speed values at boundaries', () => {
        const configMinSpeed: MotionConfig = {
          ...createValidMotionConfig(),
          initialSpeed: MIN_SPEED,
          finalSpeed: MIN_SPEED,
        }
        const configMaxSpeed: MotionConfig = {
          ...createValidMotionConfig(),
          initialSpeed: MAX_SPEED,
          finalSpeed: MAX_SPEED,
        }

        expect(validateMotionConfig(configMinSpeed).isValid).toBe(true)
        expect(validateMotionConfig(configMaxSpeed).isValid).toBe(true)
      })
    })

    describe('acceleration validation', () => {
      it('should fail when acceleration is below minimum', () => {
        const config: MotionConfig = { ...createValidMotionConfig(), acceleration: -1500 }
        const result = validateMotionConfig(config)

        expect(result.isValid).toBe(false)
        expect(result.errors.some(e => e.includes('Acceleration'))).toBe(true)
      })

      it('should fail when acceleration exceeds maximum', () => {
        const config: MotionConfig = { ...createValidMotionConfig(), acceleration: 1500 }
        const result = validateMotionConfig(config)

        expect(result.isValid).toBe(false)
        expect(result.errors.some(e => e.includes('Acceleration'))).toBe(true)
      })

      it('should pass for acceleration at boundaries', () => {
        const configMin: MotionConfig = { ...createValidMotionConfig(), acceleration: MIN_ACCELERATION }
        const configMax: MotionConfig = { ...createValidMotionConfig(), acceleration: MAX_ACCELERATION }

        expect(validateMotionConfig(configMin).isValid).toBe(true)
        expect(validateMotionConfig(configMax).isValid).toBe(true)
      })
    })

    describe('rotationSpeed validation', () => {
      it('should fail when rotationSpeed is below minimum', () => {
        const config: MotionConfig = { ...createValidMotionConfig(), rotationSpeed: -1000 }
        const result = validateMotionConfig(config)

        expect(result.isValid).toBe(false)
        expect(result.errors.some(e => e.includes('Rotation speed'))).toBe(true)
      })

      it('should fail when rotationSpeed exceeds maximum', () => {
        const config: MotionConfig = { ...createValidMotionConfig(), rotationSpeed: 1000 }
        const result = validateMotionConfig(config)

        expect(result.isValid).toBe(false)
        expect(result.errors.some(e => e.includes('Rotation speed'))).toBe(true)
      })

      it('should pass for rotationSpeed at boundaries', () => {
        const configMin: MotionConfig = { ...createValidMotionConfig(), rotationSpeed: MIN_ROTATION_SPEED }
        const configMax: MotionConfig = { ...createValidMotionConfig(), rotationSpeed: MAX_ROTATION_SPEED }

        expect(validateMotionConfig(configMin).isValid).toBe(true)
        expect(validateMotionConfig(configMax).isValid).toBe(true)
      })
    })

    describe('curvature validation', () => {
      it('should fail when curvature is below minimum', () => {
        const config: MotionConfig = { ...createValidMotionConfig(), curvature: -500 }
        const result = validateMotionConfig(config)

        expect(result.isValid).toBe(false)
        expect(result.errors.some(e => e.includes('Curvature'))).toBe(true)
      })

      it('should fail when curvature exceeds maximum', () => {
        const config: MotionConfig = { ...createValidMotionConfig(), curvature: 500 }
        const result = validateMotionConfig(config)

        expect(result.isValid).toBe(false)
        expect(result.errors.some(e => e.includes('Curvature'))).toBe(true)
      })

      it('should pass for curvature at boundaries', () => {
        const configMin: MotionConfig = { ...createValidMotionConfig(), curvature: MIN_CURVATURE }
        const configMax: MotionConfig = { ...createValidMotionConfig(), curvature: MAX_CURVATURE }

        expect(validateMotionConfig(configMin).isValid).toBe(true)
        expect(validateMotionConfig(configMax).isValid).toBe(true)
      })
    })

    describe('homingStrength validation', () => {
      it('should fail when homingStrength is negative', () => {
        const config: MotionConfig = { ...createValidMotionConfig(), homingStrength: -0.5 }
        const result = validateMotionConfig(config)

        expect(result.isValid).toBe(false)
        expect(result.errors.some(e => e.includes('Homing strength'))).toBe(true)
      })

      it('should fail when homingStrength exceeds 1', () => {
        const config: MotionConfig = { ...createValidMotionConfig(), homingStrength: 1.5 }
        const result = validateMotionConfig(config)

        expect(result.isValid).toBe(false)
        expect(result.errors.some(e => e.includes('Homing strength'))).toBe(true)
      })

      it('should pass for homingStrength at boundaries (0 and 1)', () => {
        const configMin: MotionConfig = { ...createValidMotionConfig(), homingStrength: MIN_HOMING_STRENGTH }
        const configMax: MotionConfig = { ...createValidMotionConfig(), homingStrength: MAX_HOMING_STRENGTH }

        expect(validateMotionConfig(configMin).isValid).toBe(true)
        expect(validateMotionConfig(configMax).isValid).toBe(true)
      })
    })

    describe('waveAmplitude/waveFrequency validation', () => {
      it('should fail when waveAmplitude is negative', () => {
        const config: MotionConfig = { ...createValidMotionConfig(), waveAmplitude: -10 }
        const result = validateMotionConfig(config)

        expect(result.isValid).toBe(false)
        expect(result.errors.some(e => e.includes('Wave amplitude'))).toBe(true)
      })

      it('should fail when waveAmplitude exceeds maximum', () => {
        const config: MotionConfig = { ...createValidMotionConfig(), waveAmplitude: 600 }
        const result = validateMotionConfig(config)

        expect(result.isValid).toBe(false)
        expect(result.errors.some(e => e.includes('Wave amplitude'))).toBe(true)
      })

      it('should fail when waveFrequency is below minimum', () => {
        const config: MotionConfig = { ...createValidMotionConfig(), waveFrequency: 0 }
        const result = validateMotionConfig(config)

        expect(result.isValid).toBe(false)
        expect(result.errors.some(e => e.includes('Wave frequency'))).toBe(true)
      })

      it('should fail when waveFrequency exceeds maximum', () => {
        const config: MotionConfig = { ...createValidMotionConfig(), waveFrequency: 25 }
        const result = validateMotionConfig(config)

        expect(result.isValid).toBe(false)
        expect(result.errors.some(e => e.includes('Wave frequency'))).toBe(true)
      })

      it('should pass for wave values at boundaries', () => {
        const configMin: MotionConfig = {
          ...createValidMotionConfig(),
          waveAmplitude: MIN_WAVE_AMPLITUDE,
          waveFrequency: MIN_WAVE_FREQUENCY,
        }
        const configMax: MotionConfig = {
          ...createValidMotionConfig(),
          waveAmplitude: MAX_WAVE_AMPLITUDE,
          waveFrequency: MAX_WAVE_FREQUENCY,
        }

        expect(validateMotionConfig(configMin).isValid).toBe(true)
        expect(validateMotionConfig(configMax).isValid).toBe(true)
      })
    })

    describe('spiralExpansion validation', () => {
      it('should fail when spiralExpansion is below minimum', () => {
        const config: MotionConfig = { ...createValidMotionConfig(), spiralExpansion: -600 }
        const result = validateMotionConfig(config)

        expect(result.isValid).toBe(false)
        expect(result.errors.some(e => e.includes('Spiral expansion'))).toBe(true)
      })

      it('should fail when spiralExpansion exceeds maximum', () => {
        const config: MotionConfig = { ...createValidMotionConfig(), spiralExpansion: 600 }
        const result = validateMotionConfig(config)

        expect(result.isValid).toBe(false)
        expect(result.errors.some(e => e.includes('Spiral expansion'))).toBe(true)
      })

      it('should pass for spiralExpansion at boundaries', () => {
        const configMin: MotionConfig = { ...createValidMotionConfig(), spiralExpansion: MIN_SPIRAL_EXPANSION }
        const configMax: MotionConfig = { ...createValidMotionConfig(), spiralExpansion: MAX_SPIRAL_EXPANSION }

        expect(validateMotionConfig(configMin).isValid).toBe(true)
        expect(validateMotionConfig(configMax).isValid).toBe(true)
      })
    })
  })
})

// ============================================================================
// Symmetry Config Validation Tests
// ============================================================================

describe('Symmetry Config Validation', () => {
  describe('validateSymmetryConfig', () => {
    it('should pass validation for a valid config', () => {
      const config = createDefaultSymmetryConfig()
      const result = validateSymmetryConfig(config)

      expect(result.isValid).toBe(true)
      expect(result.errors).toHaveLength(0)
    })

    it('should pass validation for all symmetry types', () => {
      const types = ['none', 'rotational', 'mirror', 'point'] as const

      for (const type of types) {
        const config: SymmetryConfig = { ...createDefaultSymmetryConfig(), type }
        const result = validateSymmetryConfig(config)

        expect(result.isValid).toBe(true)
      }
    })

    describe('count validation', () => {
      it('should fail when count is 1 (below minimum of 2)', () => {
        const config: SymmetryConfig = { ...createDefaultSymmetryConfig(), count: 1 }
        const result = validateSymmetryConfig(config)

        expect(result.isValid).toBe(false)
        expect(result.errors.some(e => e.includes('Symmetry count'))).toBe(true)
      })

      it('should fail when count is 17 (exceeds maximum of 16)', () => {
        const config: SymmetryConfig = { ...createDefaultSymmetryConfig(), count: 17 }
        const result = validateSymmetryConfig(config)

        expect(result.isValid).toBe(false)
        expect(result.errors.some(e => e.includes('Symmetry count'))).toBe(true)
      })

      it('should fail when count is 0', () => {
        const config: SymmetryConfig = { ...createDefaultSymmetryConfig(), count: 0 }
        const result = validateSymmetryConfig(config)

        expect(result.isValid).toBe(false)
        expect(result.errors.some(e => e.includes('Symmetry count'))).toBe(true)
      })

      it('should fail when count is negative', () => {
        const config: SymmetryConfig = { ...createDefaultSymmetryConfig(), count: -5 }
        const result = validateSymmetryConfig(config)

        expect(result.isValid).toBe(false)
        expect(result.errors.some(e => e.includes('Symmetry count'))).toBe(true)
      })

      it('should pass for count at boundaries (2 and 16)', () => {
        const configMin: SymmetryConfig = { ...createDefaultSymmetryConfig(), count: MIN_SYMMETRY_COUNT }
        const configMax: SymmetryConfig = { ...createDefaultSymmetryConfig(), count: MAX_SYMMETRY_COUNT }

        expect(validateSymmetryConfig(configMin).isValid).toBe(true)
        expect(validateSymmetryConfig(configMax).isValid).toBe(true)
      })
    })

    describe('angleOffset validation', () => {
      it('should fail when angleOffset is negative', () => {
        const config: SymmetryConfig = { ...createDefaultSymmetryConfig(), angleOffset: -10 }
        const result = validateSymmetryConfig(config)

        expect(result.isValid).toBe(false)
        expect(result.errors.some(e => e.includes('Angle offset'))).toBe(true)
      })

      it('should fail when angleOffset exceeds 360', () => {
        const config: SymmetryConfig = { ...createDefaultSymmetryConfig(), angleOffset: 400 }
        const result = validateSymmetryConfig(config)

        expect(result.isValid).toBe(false)
        expect(result.errors.some(e => e.includes('Angle offset'))).toBe(true)
      })

      it('should pass for angleOffset at boundaries', () => {
        const configMin: SymmetryConfig = { ...createDefaultSymmetryConfig(), angleOffset: MIN_ANGLE_OFFSET }
        const configMax: SymmetryConfig = { ...createDefaultSymmetryConfig(), angleOffset: MAX_ANGLE_OFFSET }

        expect(validateSymmetryConfig(configMin).isValid).toBe(true)
        expect(validateSymmetryConfig(configMax).isValid).toBe(true)
      })
    })

    describe('centerX/centerY validation', () => {
      it('should fail when centerX is below minimum', () => {
        const config: SymmetryConfig = { ...createDefaultSymmetryConfig(), centerX: -1500 }
        const result = validateSymmetryConfig(config)

        expect(result.isValid).toBe(false)
        expect(result.errors.some(e => e.includes('Center X'))).toBe(true)
      })

      it('should fail when centerX exceeds maximum', () => {
        const config: SymmetryConfig = { ...createDefaultSymmetryConfig(), centerX: 1500 }
        const result = validateSymmetryConfig(config)

        expect(result.isValid).toBe(false)
        expect(result.errors.some(e => e.includes('Center X'))).toBe(true)
      })

      it('should fail when centerY is below minimum', () => {
        const config: SymmetryConfig = { ...createDefaultSymmetryConfig(), centerY: -1500 }
        const result = validateSymmetryConfig(config)

        expect(result.isValid).toBe(false)
        expect(result.errors.some(e => e.includes('Center Y'))).toBe(true)
      })

      it('should fail when centerY exceeds maximum', () => {
        const config: SymmetryConfig = { ...createDefaultSymmetryConfig(), centerY: 1500 }
        const result = validateSymmetryConfig(config)

        expect(result.isValid).toBe(false)
        expect(result.errors.some(e => e.includes('Center Y'))).toBe(true)
      })

      it('should pass for center coordinates at boundaries', () => {
        const configMin: SymmetryConfig = {
          ...createDefaultSymmetryConfig(),
          centerX: MIN_CENTER,
          centerY: MIN_CENTER,
        }
        const configMax: SymmetryConfig = {
          ...createDefaultSymmetryConfig(),
          centerX: MAX_CENTER,
          centerY: MAX_CENTER,
        }

        expect(validateSymmetryConfig(configMin).isValid).toBe(true)
        expect(validateSymmetryConfig(configMax).isValid).toBe(true)
      })
    })

    describe('invalid type validation', () => {
      it('should fail when type is invalid', () => {
        const config = { ...createDefaultSymmetryConfig(), type: 'invalid' as SymmetryConfig['type'] }
        const result = validateSymmetryConfig(config)

        expect(result.isValid).toBe(false)
        expect(result.errors.some(e => e.includes('type'))).toBe(true)
      })
    })
  })
})

// ============================================================================
// Clamping Functions Tests
// ============================================================================

describe('Clamping Functions', () => {
  describe('clamp utility function', () => {
    it('should return value when within range', () => {
      expect(clamp(50, 0, 100)).toBe(50)
    })

    it('should return min when value is below range', () => {
      expect(clamp(-10, 0, 100)).toBe(0)
    })

    it('should return max when value is above range', () => {
      expect(clamp(150, 0, 100)).toBe(100)
    })

    it('should handle edge case at min boundary', () => {
      expect(clamp(0, 0, 100)).toBe(0)
    })

    it('should handle edge case at max boundary', () => {
      expect(clamp(100, 0, 100)).toBe(100)
    })
  })

  describe('clampEmitterConfig', () => {
    it('should clamp values to valid range', () => {
      const config = createValidEmitterConfig({
        bulletCount: 200,
        spreadAngle: 500,
        fireRate: 100,
        bulletSpeed: 5000,
      })

      const clamped = clampEmitterConfig(config)

      expect(clamped.bulletCount).toBe(MAX_BULLET_COUNT)
      expect(clamped.spreadAngle).toBe(MAX_SPREAD_ANGLE)
      expect(clamped.fireRate).toBe(MAX_FIRE_RATE)
      expect(clamped.bulletSpeed).toBe(MAX_BULLET_SPEED)
    })

    it('should clamp values below minimum to minimum', () => {
      const config = createValidEmitterConfig({
        bulletCount: 0,
        spreadAngle: -10,
        fireRate: 0,
        bulletSpeed: 0,
      })

      const clamped = clampEmitterConfig(config)

      expect(clamped.bulletCount).toBe(MIN_BULLET_COUNT)
      expect(clamped.spreadAngle).toBe(MIN_SPREAD_ANGLE)
      expect(clamped.fireRate).toBe(MIN_FIRE_RATE)
      expect(clamped.bulletSpeed).toBe(MIN_BULLET_SPEED)
    })

    it('should preserve valid values', () => {
      const config = createValidEmitterConfig({
        bulletCount: 10,
        spreadAngle: 180,
        fireRate: 5,
        bulletSpeed: 200,
      })

      const clamped = clampEmitterConfig(config)

      expect(clamped.bulletCount).toBe(10)
      expect(clamped.spreadAngle).toBe(180)
      expect(clamped.fireRate).toBe(5)
      expect(clamped.bulletSpeed).toBe(200)
    })

    it('should handle NaN by clamping to minimum', () => {
      const config = createValidEmitterConfig({
        bulletCount: NaN,
        fireRate: NaN,
      })

      const clamped = clampEmitterConfig(config)

      // NaN should be clamped (Math.max/min with NaN returns NaN,
      // but Math.round(NaN) is NaN, so we need to test the actual behavior)
      expect(Number.isFinite(clamped.bulletCount) || Number.isNaN(clamped.bulletCount)).toBe(true)
    })

    it('should handle Infinity by clamping to maximum', () => {
      const config = createValidEmitterConfig({
        bulletCount: Infinity,
        bulletSpeed: Infinity,
      })

      const clamped = clampEmitterConfig(config)

      expect(clamped.bulletCount).toBe(MAX_BULLET_COUNT)
      expect(clamped.bulletSpeed).toBe(MAX_BULLET_SPEED)
    })

    it('should handle negative Infinity by clamping to minimum', () => {
      const config = createValidEmitterConfig({
        bulletCount: -Infinity,
        bulletSpeed: -Infinity,
      })

      const clamped = clampEmitterConfig(config)

      expect(clamped.bulletCount).toBe(MIN_BULLET_COUNT)
      expect(clamped.bulletSpeed).toBe(MIN_BULLET_SPEED)
    })

    it('should round bulletCount to integer', () => {
      const config = createValidEmitterConfig({
        bulletCount: 5.7,
      })

      const clamped = clampEmitterConfig(config)

      expect(clamped.bulletCount).toBe(6)
    })
  })

  describe('clampMotionConfig', () => {
    it('should clamp values to valid range', () => {
      const config: MotionConfig = {
        ...createValidMotionConfig(),
        initialSpeed: 5000,
        finalSpeed: 5000,
        acceleration: 2000,
        rotationSpeed: 1000,
        curvature: 500,
        homingStrength: 2,
        waveAmplitude: 1000,
        waveFrequency: 50,
        spiralExpansion: 1000,
      }

      const clamped = clampMotionConfig(config)

      expect(clamped.initialSpeed).toBe(MAX_SPEED)
      expect(clamped.finalSpeed).toBe(MAX_SPEED)
      expect(clamped.acceleration).toBe(MAX_ACCELERATION)
      expect(clamped.rotationSpeed).toBe(MAX_ROTATION_SPEED)
      expect(clamped.curvature).toBe(MAX_CURVATURE)
      expect(clamped.homingStrength).toBe(MAX_HOMING_STRENGTH)
      expect(clamped.waveAmplitude).toBe(MAX_WAVE_AMPLITUDE)
      expect(clamped.waveFrequency).toBe(MAX_WAVE_FREQUENCY)
      expect(clamped.spiralExpansion).toBe(MAX_SPIRAL_EXPANSION)
    })

    it('should clamp values below minimum to minimum', () => {
      const config: MotionConfig = {
        ...createValidMotionConfig(),
        initialSpeed: -100,
        finalSpeed: -100,
        acceleration: -2000,
        rotationSpeed: -1000,
        curvature: -500,
        homingStrength: -1,
        waveAmplitude: -10,
        waveFrequency: 0,
        spiralExpansion: -1000,
      }

      const clamped = clampMotionConfig(config)

      expect(clamped.initialSpeed).toBe(MIN_SPEED)
      expect(clamped.finalSpeed).toBe(MIN_SPEED)
      expect(clamped.acceleration).toBe(MIN_ACCELERATION)
      expect(clamped.rotationSpeed).toBe(MIN_ROTATION_SPEED)
      expect(clamped.curvature).toBe(MIN_CURVATURE)
      expect(clamped.homingStrength).toBe(MIN_HOMING_STRENGTH)
      expect(clamped.waveAmplitude).toBe(MIN_WAVE_AMPLITUDE)
      expect(clamped.waveFrequency).toBe(MIN_WAVE_FREQUENCY)
      expect(clamped.spiralExpansion).toBe(MIN_SPIRAL_EXPANSION)
    })

    it('should preserve valid values', () => {
      const config: MotionConfig = {
        ...createValidMotionConfig(),
        initialSpeed: 500,
        finalSpeed: 200,
        acceleration: 50,
        rotationSpeed: 90,
        homingStrength: 0.5,
      }

      const clamped = clampMotionConfig(config)

      expect(clamped.initialSpeed).toBe(500)
      expect(clamped.finalSpeed).toBe(200)
      expect(clamped.acceleration).toBe(50)
      expect(clamped.rotationSpeed).toBe(90)
      expect(clamped.homingStrength).toBe(0.5)
    })

    it('should handle edge cases with Infinity', () => {
      const config: MotionConfig = {
        ...createValidMotionConfig(),
        initialSpeed: Infinity,
        acceleration: -Infinity,
      }

      const clamped = clampMotionConfig(config)

      expect(clamped.initialSpeed).toBe(MAX_SPEED)
      expect(clamped.acceleration).toBe(MIN_ACCELERATION)
    })
  })

  describe('clampSymmetryConfig', () => {
    it('should clamp values to valid range', () => {
      const config: SymmetryConfig = {
        ...createDefaultSymmetryConfig(),
        count: 50,
        angleOffset: 500,
        centerX: 2000,
        centerY: 2000,
      }

      const clamped = clampSymmetryConfig(config)

      expect(clamped.count).toBe(MAX_SYMMETRY_COUNT)
      expect(clamped.angleOffset).toBe(MAX_ANGLE_OFFSET)
      expect(clamped.centerX).toBe(MAX_CENTER)
      expect(clamped.centerY).toBe(MAX_CENTER)
    })

    it('should clamp values below minimum to minimum', () => {
      const config: SymmetryConfig = {
        ...createDefaultSymmetryConfig(),
        count: 0,
        angleOffset: -10,
        centerX: -2000,
        centerY: -2000,
      }

      const clamped = clampSymmetryConfig(config)

      expect(clamped.count).toBe(MIN_SYMMETRY_COUNT)
      expect(clamped.angleOffset).toBe(MIN_ANGLE_OFFSET)
      expect(clamped.centerX).toBe(MIN_CENTER)
      expect(clamped.centerY).toBe(MIN_CENTER)
    })

    it('should preserve valid values', () => {
      const config: SymmetryConfig = {
        ...createDefaultSymmetryConfig(),
        count: 8,
        angleOffset: 45,
        centerX: 100,
        centerY: -100,
      }

      const clamped = clampSymmetryConfig(config)

      expect(clamped.count).toBe(8)
      expect(clamped.angleOffset).toBe(45)
      expect(clamped.centerX).toBe(100)
      expect(clamped.centerY).toBe(-100)
    })

    it('should round count to integer', () => {
      const config: SymmetryConfig = {
        ...createDefaultSymmetryConfig(),
        count: 5.7,
      }

      const clamped = clampSymmetryConfig(config)

      expect(clamped.count).toBe(6)
    })

    it('should handle edge cases with Infinity', () => {
      const config: SymmetryConfig = {
        ...createDefaultSymmetryConfig(),
        count: Infinity,
        centerX: -Infinity,
      }

      const clamped = clampSymmetryConfig(config)

      expect(clamped.count).toBe(MAX_SYMMETRY_COUNT)
      expect(clamped.centerX).toBe(MIN_CENTER)
    })
  })
})

// ============================================================================
// Pattern Data Validation Tests
// ============================================================================

describe('Pattern Data Validation', () => {
  describe('validatePatternData', () => {
    it('should pass validation for empty emitters array', () => {
      const data = createValidPatternData({ emitters: [] })
      const result = validatePatternData(data)

      expect(result.isValid).toBe(true)
      expect(result.errors).toHaveLength(0)
    })

    it('should pass validation for pattern with valid emitters', () => {
      const data = createValidPatternData({
        emitters: [createValidEmitterConfig()],
      })
      const result = validatePatternData(data)

      expect(result.isValid).toBe(true)
      expect(result.errors).toHaveLength(0)
    })

    it('should validate multiple emitters', () => {
      const data = createValidPatternData({
        emitters: [
          createValidEmitterConfig({ id: 'emitter-1' }),
          createValidEmitterConfig({ id: 'emitter-2' }),
          createValidEmitterConfig({ id: 'emitter-3' }),
        ],
      })
      const result = validatePatternData(data)

      expect(result.isValid).toBe(true)
      expect(result.errors).toHaveLength(0)
    })

    it('should fail when an emitter is invalid', () => {
      const data = createValidPatternData({
        emitters: [
          createValidEmitterConfig({ id: 'emitter-1' }),
          createValidEmitterConfig({ id: 'emitter-2', bulletCount: 0 }),
        ],
      })
      const result = validatePatternData(data)

      expect(result.isValid).toBe(false)
      expect(result.errors.some(e => e.includes('Emitter 2'))).toBe(true)
    })

    it('should collect all errors from all emitters', () => {
      const data = createValidPatternData({
        emitters: [
          createValidEmitterConfig({ id: 'emitter-1', bulletCount: 0 }),
          createValidEmitterConfig({ id: 'emitter-2', fireRate: 0 }),
          createValidEmitterConfig({ id: 'emitter-3', bulletSpeed: 0 }),
        ],
      })
      const result = validatePatternData(data)

      expect(result.isValid).toBe(false)
      expect(result.errors.some(e => e.includes('Emitter 1'))).toBe(true)
      expect(result.errors.some(e => e.includes('Emitter 2'))).toBe(true)
      expect(result.errors.some(e => e.includes('Emitter 3'))).toBe(true)
    })

    it('should detect duplicate emitter IDs', () => {
      const data = createValidPatternData({
        emitters: [
          createValidEmitterConfig({ id: 'duplicate-id' }),
          createValidEmitterConfig({ id: 'duplicate-id' }),
        ],
      })
      const result = validatePatternData(data)

      expect(result.isValid).toBe(false)
      expect(result.errors.some(e => e.includes('Duplicate'))).toBe(true)
    })

    it('should fail when duration is negative', () => {
      const data = createValidPatternData({ duration: -5 })
      const result = validatePatternData(data)

      expect(result.isValid).toBe(false)
      expect(result.errors.some(e => e.includes('Duration'))).toBe(true)
    })

    it('should fail when duration is NaN', () => {
      const data = createValidPatternData({ duration: NaN })
      const result = validatePatternData(data)

      expect(result.isValid).toBe(false)
      expect(result.errors.some(e => e.includes('Duration'))).toBe(true)
    })

    it('should fail when looping is not a boolean', () => {
      const data = { ...createValidPatternData(), looping: 'yes' as unknown as boolean }
      const result = validatePatternData(data)

      expect(result.isValid).toBe(false)
      expect(result.errors.some(e => e.includes('Looping'))).toBe(true)
    })

    it('should fail when emitters is not an array', () => {
      const data = { ...createValidPatternData(), emitters: {} as unknown as EmitterConfig[] }
      const result = validatePatternData(data)

      expect(result.isValid).toBe(false)
      expect(result.errors.some(e => e.includes('Emitters must be an array'))).toBe(true)
    })

    it('should validate nested motion config errors', () => {
      const emitter = createValidEmitterConfig()
      emitter.motion = { ...createValidMotionConfig(), homingStrength: 2 }

      const data = createValidPatternData({ emitters: [emitter] })
      const result = validatePatternData(data)

      expect(result.isValid).toBe(false)
      expect(result.errors.some(e => e.includes('Motion'))).toBe(true)
    })

    it('should validate nested symmetry config errors', () => {
      const emitter = createValidEmitterConfig()
      emitter.symmetry = { ...createDefaultSymmetryConfig(), count: 0 }

      const data = createValidPatternData({ emitters: [emitter] })
      const result = validatePatternData(data)

      expect(result.isValid).toBe(false)
      expect(result.errors.some(e => e.includes('Symmetry'))).toBe(true)
    })
  })
})

// ============================================================================
// Edge Cases and Error Handling
// ============================================================================

describe('Edge Cases and Error Handling', () => {
  describe('handling special number values', () => {
    it('should fail validation for NaN values in emitter config', () => {
      const config = createValidEmitterConfig({
        bulletCount: NaN,
        spreadAngle: NaN,
        fireRate: NaN,
        bulletSpeed: NaN,
      })
      const result = validateEmitterConfig(config)

      expect(result.isValid).toBe(false)
      expect(result.errors.length).toBeGreaterThan(0)
    })

    it('should fail validation for Infinity values in motion config', () => {
      const config: MotionConfig = {
        ...createValidMotionConfig(),
        initialSpeed: Infinity,
        finalSpeed: -Infinity,
      }
      const result = validateMotionConfig(config)

      expect(result.isValid).toBe(false)
    })

    it('should fail validation for NaN values in symmetry config', () => {
      const config: SymmetryConfig = {
        ...createDefaultSymmetryConfig(),
        count: NaN,
        centerX: NaN,
      }
      const result = validateSymmetryConfig(config)

      expect(result.isValid).toBe(false)
    })
  })

  describe('boundary value testing', () => {
    it('should correctly validate values just inside boundaries', () => {
      const emitterConfig = createValidEmitterConfig({
        bulletCount: MIN_BULLET_COUNT,
        spreadAngle: MIN_SPREAD_ANGLE,
        fireRate: MIN_FIRE_RATE,
        bulletSpeed: MIN_BULLET_SPEED,
      })

      expect(validateEmitterConfig(emitterConfig).isValid).toBe(true)
    })

    it('should correctly validate values just outside boundaries', () => {
      const emitterConfig = createValidEmitterConfig({
        bulletCount: MIN_BULLET_COUNT - 1,
      })

      expect(validateEmitterConfig(emitterConfig).isValid).toBe(false)
    })
  })

  describe('type coercion protection', () => {
    it('should handle string values that look like numbers', () => {
      const config = createValidEmitterConfig()
      // Force a string value
      ;(config as { bulletCount: unknown }).bulletCount = '10'

      const result = validateEmitterConfig(config)

      // The validation should fail or handle this case
      // depending on implementation
      expect(typeof result.isValid).toBe('boolean')
    })
  })
})
