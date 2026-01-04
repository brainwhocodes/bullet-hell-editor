/**
 * Power-up validation utility tests.
 *
 * @module tests/unit/utils/powerupValidation
 */

import { describe, it, expect } from 'vitest'
import {
  validatePowerUpConfig,
  validateStatModifier,
  validatePowerUpVisual,
  validatePowerUpAudio,
  validateCollectionEffect,
  isValidHexColor,
  calculateStackedModifierValue,
  getModifierDescription,
} from '../../../src/renderer/src/utils/powerupValidation'
import {
  createDefaultPowerUpConfig,
  createDefaultPowerUpVisual,
  createDefaultPowerUpAudio,
  createDefaultCollectionEffect,
  createDefaultStatModifier,
} from '../../../src/renderer/src/types/powerup'

describe('powerupValidation', () => {
  describe('validatePowerUpConfig', () => {
    it('should validate a valid config', () => {
      const config = createDefaultPowerUpConfig('test-id')
      config.modifiers = [createDefaultStatModifier()]

      const result = validatePowerUpConfig(config)

      expect(result.valid).toBe(true)
      expect(result.errors).toHaveLength(0)
    })

    it('should detect missing name', () => {
      const config = createDefaultPowerUpConfig('test-id')
      config.name = ''

      const result = validatePowerUpConfig(config)

      expect(result.valid).toBe(false)
      expect(result.errors).toContain('Power-up name is required')
    })

    it('should warn about long name', () => {
      const config = createDefaultPowerUpConfig('test-id')
      config.name = 'A'.repeat(51)

      const result = validatePowerUpConfig(config)

      expect(result.warnings).toContain('Power-up name is very long (>50 characters)')
    })

    it('should warn about missing description', () => {
      const config = createDefaultPowerUpConfig('test-id')
      config.description = ''

      const result = validatePowerUpConfig(config)

      expect(result.warnings).toContain('Power-up has no description')
    })

    it('should detect negative duration', () => {
      const config = createDefaultPowerUpConfig('test-id')
      config.duration = -5

      const result = validatePowerUpConfig(config)

      expect(result.valid).toBe(false)
      expect(result.errors).toContain('Duration cannot be negative')
    })

    it('should warn about zero duration for non-permanent', () => {
      const config = createDefaultPowerUpConfig('test-id')
      config.duration = 0
      config.permanent = false

      const result = validatePowerUpConfig(config)

      expect(result.warnings).toContain('Non-permanent power-up with 0 duration will have no effect')
    })

    it('should warn about no modifiers', () => {
      const config = createDefaultPowerUpConfig('test-id')
      config.modifiers = []

      const result = validatePowerUpConfig(config)

      expect(result.warnings).toContain('Power-up has no stat modifiers')
    })

    it('should detect invalid max stacks', () => {
      const config = createDefaultPowerUpConfig('test-id')
      config.stackingBehavior = 'stack'
      config.maxStacks = 0

      const result = validatePowerUpConfig(config)

      expect(result.valid).toBe(false)
      expect(result.errors).toContain('Max stacks must be at least 1 when using stack behavior')
    })

    it('should detect negative drop weight', () => {
      const config = createDefaultPowerUpConfig('test-id')
      config.dropWeight = -1

      const result = validatePowerUpConfig(config)

      expect(result.valid).toBe(false)
      expect(result.errors).toContain('Drop weight cannot be negative')
    })

    it('should warn about zero drop weight with natural spawn', () => {
      const config = createDefaultPowerUpConfig('test-id')
      config.dropWeight = 0
      config.naturalSpawn = true

      const result = validatePowerUpConfig(config)

      expect(result.warnings).toContain('Power-up has natural spawn enabled but drop weight is 0')
    })
  })

  describe('validateStatModifier', () => {
    it('should validate a valid modifier', () => {
      const modifier = createDefaultStatModifier()
      const errors = validateStatModifier(modifier)

      expect(errors).toHaveLength(0)
    })

    it('should detect non-positive multiply value', () => {
      const modifier = createDefaultStatModifier()
      modifier.operation = 'multiply'
      modifier.value = 0

      const errors = validateStatModifier(modifier)

      expect(errors).toContain('Multiply value must be positive')
    })

    it('should detect negative set value', () => {
      const modifier = createDefaultStatModifier()
      modifier.operation = 'set'
      modifier.value = -5

      const errors = validateStatModifier(modifier)

      expect(errors).toContain('Set value cannot be negative')
    })

    it('should detect excessive lives removal', () => {
      const modifier = createDefaultStatModifier()
      modifier.stat = 'lives'
      modifier.operation = 'add'
      modifier.value = -15

      const errors = validateStatModifier(modifier)

      expect(errors).toContain('Cannot remove more than 10 lives')
    })

    it('should require set operation for invincibility', () => {
      const modifier = createDefaultStatModifier()
      modifier.stat = 'invincibility'
      modifier.operation = 'add'

      const errors = validateStatModifier(modifier)

      expect(errors).toContain('Invincibility should use set operation')
    })
  })

  describe('validatePowerUpVisual', () => {
    it('should validate a valid visual config', () => {
      const visual = createDefaultPowerUpVisual()
      const result = validatePowerUpVisual(visual)

      expect(result.errors).toHaveLength(0)
    })

    it('should detect size too small', () => {
      const visual = createDefaultPowerUpVisual()
      visual.size = 4

      const result = validatePowerUpVisual(visual)

      expect(result.errors).toContain('Visual size must be at least 8 pixels')
    })

    it('should warn about large size', () => {
      const visual = createDefaultPowerUpVisual()
      visual.size = 150

      const result = validatePowerUpVisual(visual)

      expect(result.warnings).toContain('Visual size is very large (>128 pixels)')
    })

    it('should warn about zero rotation speed when rotating', () => {
      const visual = createDefaultPowerUpVisual()
      visual.rotating = true
      visual.rotationSpeed = 0

      const result = validatePowerUpVisual(visual)

      expect(result.warnings).toContain('Rotation enabled but rotation speed is 0')
    })

    it('should warn about zero bobbing amplitude when bobbing', () => {
      const visual = createDefaultPowerUpVisual()
      visual.bobbing = true
      visual.bobbingAmplitude = 0

      const result = validatePowerUpVisual(visual)

      expect(result.warnings).toContain('Bobbing enabled but amplitude is 0')
    })

    it('should detect invalid color format', () => {
      const visual = createDefaultPowerUpVisual()
      visual.color = 'not-a-color'

      const result = validatePowerUpVisual(visual)

      expect(result.errors).toContain('Invalid visual color format')
    })
  })

  describe('validatePowerUpAudio', () => {
    it('should validate a valid audio config', () => {
      const audio = createDefaultPowerUpAudio()
      audio.collectSoundId = 'sound-1'

      const result = validatePowerUpAudio(audio)

      expect(result.errors).toHaveLength(0)
    })

    it('should detect invalid volume', () => {
      const audio = createDefaultPowerUpAudio()
      audio.volume = 1.5

      const result = validatePowerUpAudio(audio)

      expect(result.errors).toContain('Volume must be between 0 and 1')
    })

    it('should warn about missing collect sound', () => {
      const audio = createDefaultPowerUpAudio()

      const result = validatePowerUpAudio(audio)

      expect(result.warnings).toContain('No collection sound effect assigned')
    })
  })

  describe('validateCollectionEffect', () => {
    it('should validate a valid effect config', () => {
      const effect = createDefaultCollectionEffect()
      const result = validateCollectionEffect(effect)

      expect(result.errors).toHaveLength(0)
    })

    it('should detect negative duration', () => {
      const effect = createDefaultCollectionEffect()
      effect.duration = -1

      const result = validateCollectionEffect(effect)

      expect(result.errors).toContain('Effect duration cannot be negative')
    })

    it('should warn about zero duration with effect type', () => {
      const effect = createDefaultCollectionEffect()
      effect.type = 'particles'
      effect.duration = 0

      const result = validateCollectionEffect(effect)

      expect(result.warnings).toContain('Effect type set but duration is 0')
    })

    it('should require VFX for custom effect', () => {
      const effect = createDefaultCollectionEffect()
      effect.type = 'custom'
      effect.vfxId = null

      const result = validateCollectionEffect(effect)

      expect(result.errors).toContain('Custom effect requires a VFX asset')
    })
  })

  describe('isValidHexColor', () => {
    it('should accept valid 6-digit hex colors', () => {
      expect(isValidHexColor('#ffffff')).toBe(true)
      expect(isValidHexColor('#000000')).toBe(true)
      expect(isValidHexColor('#a6e3a1')).toBe(true)
      expect(isValidHexColor('#AABBCC')).toBe(true)
    })

    it('should accept valid 3-digit hex colors', () => {
      expect(isValidHexColor('#fff')).toBe(true)
      expect(isValidHexColor('#000')).toBe(true)
      expect(isValidHexColor('#ABC')).toBe(true)
    })

    it('should reject invalid colors', () => {
      expect(isValidHexColor('')).toBe(false)
      expect(isValidHexColor('ffffff')).toBe(false)
      expect(isValidHexColor('#gggggg')).toBe(false)
      expect(isValidHexColor('#12345')).toBe(false)
      expect(isValidHexColor('red')).toBe(false)
    })
  })

  describe('calculateStackedModifierValue', () => {
    it('should apply add modifiers', () => {
      const modifiers = [
        { stat: 'damage' as const, operation: 'add' as const, value: 10 },
        { stat: 'damage' as const, operation: 'add' as const, value: 5 },
      ]

      const result = calculateStackedModifierValue(modifiers, 100)

      expect(result).toBe(115) // 100 + 10 + 5
    })

    it('should apply multiply modifiers', () => {
      const modifiers = [
        { stat: 'damage' as const, operation: 'multiply' as const, value: 1.5 },
        { stat: 'damage' as const, operation: 'multiply' as const, value: 2 },
      ]

      const result = calculateStackedModifierValue(modifiers, 100)

      expect(result).toBe(300) // 100 * 1.5 * 2
    })

    it('should apply set modifier (last wins)', () => {
      const modifiers = [
        { stat: 'damage' as const, operation: 'set' as const, value: 50 },
        { stat: 'damage' as const, operation: 'set' as const, value: 75 },
      ]

      const result = calculateStackedModifierValue(modifiers, 100)

      expect(result).toBe(75)
    })

    it('should apply modifiers in correct order: set, multiply, add', () => {
      const modifiers = [
        { stat: 'damage' as const, operation: 'add' as const, value: 20 },
        { stat: 'damage' as const, operation: 'multiply' as const, value: 2 },
        { stat: 'damage' as const, operation: 'set' as const, value: 50 },
      ]

      const result = calculateStackedModifierValue(modifiers, 100)

      expect(result).toBe(120) // set to 50, then * 2 = 100, then + 20 = 120
    })
  })

  describe('getModifierDescription', () => {
    it('should describe add modifier with positive value', () => {
      const modifier = { stat: 'damage' as const, operation: 'add' as const, value: 10 }
      expect(getModifierDescription(modifier)).toBe('+10 Damage')
    })

    it('should describe add modifier with negative value', () => {
      const modifier = { stat: 'health' as const, operation: 'add' as const, value: -5 }
      expect(getModifierDescription(modifier)).toBe('-5 Health')
    })

    it('should describe multiply modifier with increase', () => {
      const modifier = { stat: 'fire_rate' as const, operation: 'multiply' as const, value: 1.5 }
      expect(getModifierDescription(modifier)).toBe('+50% Fire Rate')
    })

    it('should describe multiply modifier with decrease', () => {
      const modifier = { stat: 'speed' as const, operation: 'multiply' as const, value: 0.75 }
      expect(getModifierDescription(modifier)).toBe('-25% Movement Speed')
    })

    it('should describe set modifier', () => {
      const modifier = { stat: 'invincibility' as const, operation: 'set' as const, value: 1 }
      expect(getModifierDescription(modifier)).toBe('Set Invincibility to 1')
    })
  })
})
