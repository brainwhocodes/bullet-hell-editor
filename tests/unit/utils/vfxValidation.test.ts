/**
 * Unit tests for VFX validation utilities.
 *
 * @module tests/unit/utils/vfxValidation
 */

import { describe, it, expect } from 'vitest'
import {
  VFX_LIMITS,
  clampParticleConfig,
  clampEmitterConfig,
  clampParticleSystemConfig,
  clampExplosionConfig,
  clampTrailConfig,
  clampFlashConfig,
  clampShockwaveConfig,
  clampScreenEffectConfig,
  clampVfxConfig,
  validateParticleSystemConfig,
  validateExplosionConfig,
  validateTrailConfig,
  validateFlashConfig,
  validateShockwaveConfig,
  validateScreenEffectConfig,
  validateVfxConfig,
} from '../../../src/renderer/src/utils/vfxValidation'
import {
  createDefaultParticleSystemConfig,
  createDefaultExplosionConfig,
  createDefaultTrailConfig,
  createDefaultFlashConfig,
  createDefaultShockwaveConfig,
  createDefaultScreenEffectConfig,
  createDefaultParticleConfig,
  createDefaultEmitterConfig,
} from '../../../src/renderer/src/types/vfx'

describe('vfxValidation', () => {
  describe('VFX_LIMITS', () => {
    it('should have all required limit categories', () => {
      expect(VFX_LIMITS.particle).toBeDefined()
      expect(VFX_LIMITS.explosion).toBeDefined()
      expect(VFX_LIMITS.trail).toBeDefined()
      expect(VFX_LIMITS.flash).toBeDefined()
      expect(VFX_LIMITS.shockwave).toBeDefined()
      expect(VFX_LIMITS.screen).toBeDefined()
    })

    it('should have min <= max for all limits', () => {
      for (const category of Object.values(VFX_LIMITS)) {
        for (const [key, limit] of Object.entries(category)) {
          expect(limit.min).toBeLessThanOrEqual(limit.max)
        }
      }
    })
  })

  describe('clampParticleConfig', () => {
    it('should clamp lifetime range within limits', () => {
      const config = createDefaultParticleConfig()
      config.lifetime = { min: -10, max: 100 }

      const clamped = clampParticleConfig(config)

      expect(clamped.lifetime.min).toBeGreaterThanOrEqual(VFX_LIMITS.particle.lifetime.min)
      expect(clamped.lifetime.max).toBeLessThanOrEqual(VFX_LIMITS.particle.lifetime.max)
    })

    it('should clamp speed range within limits', () => {
      const config = createDefaultParticleConfig()
      config.speed = { min: -100, max: 10000 }

      const clamped = clampParticleConfig(config)

      expect(clamped.speed.min).toBeGreaterThanOrEqual(VFX_LIMITS.particle.speed.min)
      expect(clamped.speed.max).toBeLessThanOrEqual(VFX_LIMITS.particle.speed.max)
    })

    it('should clamp gravity within limits', () => {
      const config = createDefaultParticleConfig()
      config.gravity = 5000

      const clamped = clampParticleConfig(config)

      expect(clamped.gravity).toBeLessThanOrEqual(VFX_LIMITS.particle.gravity.max)
    })

    it('should clamp drag between 0 and 1', () => {
      const config = createDefaultParticleConfig()
      config.drag = 1.5

      const clamped = clampParticleConfig(config)

      expect(clamped.drag).toBeLessThanOrEqual(1)
      expect(clamped.drag).toBeGreaterThanOrEqual(0)
    })

    it('should clamp color stop positions and alphas', () => {
      const config = createDefaultParticleConfig()
      config.colorOverLifetime = [
        { position: -0.5, color: '#ffffff', alpha: 2 },
        { position: 1.5, color: '#000000', alpha: -1 },
      ]

      const clamped = clampParticleConfig(config)

      expect(clamped.colorOverLifetime[0].position).toBe(0)
      expect(clamped.colorOverLifetime[0].alpha).toBe(1)
      expect(clamped.colorOverLifetime[1].position).toBe(1)
      expect(clamped.colorOverLifetime[1].alpha).toBe(0)
    })

    it('should preserve blend mode', () => {
      const config = createDefaultParticleConfig()
      config.blendMode = 'multiply'

      const clamped = clampParticleConfig(config)

      expect(clamped.blendMode).toBe('multiply')
    })
  })

  describe('clampEmitterConfig', () => {
    it('should clamp emission rate within limits', () => {
      const config = createDefaultEmitterConfig()
      config.emissionRate = 50000

      const clamped = clampEmitterConfig(config)

      expect(clamped.emissionRate).toBeLessThanOrEqual(VFX_LIMITS.particle.emissionRate.max)
    })

    it('should clamp burst count within limits', () => {
      const config = createDefaultEmitterConfig()
      config.burstCount = 5000

      const clamped = clampEmitterConfig(config)

      expect(clamped.burstCount).toBeLessThanOrEqual(VFX_LIMITS.particle.burstCount.max)
    })

    it('should clamp radius within limits', () => {
      const config = createDefaultEmitterConfig()
      config.radius = 5000

      const clamped = clampEmitterConfig(config)

      expect(clamped.radius).toBeLessThanOrEqual(VFX_LIMITS.particle.radius.max)
    })

    it('should preserve emission shape', () => {
      const config = createDefaultEmitterConfig()
      config.shape = 'cone'

      const clamped = clampEmitterConfig(config)

      expect(clamped.shape).toBe('cone')
    })
  })

  describe('clampParticleSystemConfig', () => {
    it('should clamp maxParticles within limits', () => {
      const config = createDefaultParticleSystemConfig('test')
      config.maxParticles = 50000

      const clamped = clampParticleSystemConfig(config)

      expect(clamped.maxParticles).toBeLessThanOrEqual(VFX_LIMITS.particle.maxParticles.max)
    })

    it('should clamp playback speed within limits', () => {
      const config = createDefaultParticleSystemConfig('test')
      config.playbackSpeed = 100

      const clamped = clampParticleSystemConfig(config)

      expect(clamped.playbackSpeed).toBeLessThanOrEqual(VFX_LIMITS.particle.playbackSpeed.max)
    })

    it('should clamp both particle and emitter configs', () => {
      const config = createDefaultParticleSystemConfig('test')
      config.particle.gravity = 10000
      config.emitter.emissionRate = 50000

      const clamped = clampParticleSystemConfig(config)

      expect(clamped.particle.gravity).toBeLessThanOrEqual(VFX_LIMITS.particle.gravity.max)
      expect(clamped.emitter.emissionRate).toBeLessThanOrEqual(VFX_LIMITS.particle.emissionRate.max)
    })

    it('should preserve id and name', () => {
      const config = createDefaultParticleSystemConfig('my-id')
      config.name = 'My Particle System'

      const clamped = clampParticleSystemConfig(config)

      expect(clamped.id).toBe('my-id')
      expect(clamped.name).toBe('My Particle System')
    })
  })

  describe('clampExplosionConfig', () => {
    it('should clamp particleCount within limits', () => {
      const config = createDefaultExplosionConfig('test')
      config.particleCount = 5000

      const clamped = clampExplosionConfig(config)

      expect(clamped.particleCount).toBeLessThanOrEqual(VFX_LIMITS.explosion.particleCount.max)
    })

    it('should clamp burstForce within limits', () => {
      const config = createDefaultExplosionConfig('test')
      config.burstForce = 100

      const clamped = clampExplosionConfig(config)

      expect(clamped.burstForce).toBeLessThanOrEqual(VFX_LIMITS.explosion.burstForce.max)
    })

    it('should clamp screenShake within limits', () => {
      const config = createDefaultExplosionConfig('test')
      config.screenShake = 500

      const clamped = clampExplosionConfig(config)

      expect(clamped.screenShake).toBeLessThanOrEqual(VFX_LIMITS.explosion.screenShake.max)
    })
  })

  describe('clampTrailConfig', () => {
    it('should clamp lifetime within limits', () => {
      const config = createDefaultTrailConfig('test')
      config.lifetime = 100

      const clamped = clampTrailConfig(config)

      expect(clamped.lifetime).toBeLessThanOrEqual(VFX_LIMITS.trail.lifetime.max)
    })

    it('should clamp widths within limits', () => {
      const config = createDefaultTrailConfig('test')
      config.startWidth = 500
      config.endWidth = 500

      const clamped = clampTrailConfig(config)

      expect(clamped.startWidth).toBeLessThanOrEqual(VFX_LIMITS.trail.startWidth.max)
      expect(clamped.endWidth).toBeLessThanOrEqual(VFX_LIMITS.trail.endWidth.max)
    })
  })

  describe('clampFlashConfig', () => {
    it('should clamp maxOpacity between 0 and 1', () => {
      const config = createDefaultFlashConfig('test')
      config.maxOpacity = 2

      const clamped = clampFlashConfig(config)

      expect(clamped.maxOpacity).toBeLessThanOrEqual(1)
    })

    it('should clamp fade durations within limits', () => {
      const config = createDefaultFlashConfig('test')
      config.fadeInDuration = 100
      config.fadeOutDuration = 100

      const clamped = clampFlashConfig(config)

      expect(clamped.fadeInDuration).toBeLessThanOrEqual(VFX_LIMITS.flash.fadeInDuration.max)
      expect(clamped.fadeOutDuration).toBeLessThanOrEqual(VFX_LIMITS.flash.fadeOutDuration.max)
    })
  })

  describe('clampShockwaveConfig', () => {
    it('should clamp radii within limits', () => {
      const config = createDefaultShockwaveConfig('test')
      config.startRadius = 1000
      config.endRadius = 5000

      const clamped = clampShockwaveConfig(config)

      expect(clamped.startRadius).toBeLessThanOrEqual(VFX_LIMITS.shockwave.startRadius.max)
      expect(clamped.endRadius).toBeLessThanOrEqual(VFX_LIMITS.shockwave.endRadius.max)
    })

    it('should clamp opacity values between 0 and 1', () => {
      const config = createDefaultShockwaveConfig('test')
      config.startOpacity = 2
      config.endOpacity = -1

      const clamped = clampShockwaveConfig(config)

      expect(clamped.startOpacity).toBe(1)
      expect(clamped.endOpacity).toBe(0)
    })
  })

  describe('clampScreenEffectConfig', () => {
    it('should clamp intensity within limits', () => {
      const config = createDefaultScreenEffectConfig('test')
      config.intensity = 500

      const clamped = clampScreenEffectConfig(config)

      expect(clamped.intensity).toBeLessThanOrEqual(VFX_LIMITS.screen.intensity.max)
    })

    it('should clamp frequency within limits', () => {
      const config = createDefaultScreenEffectConfig('test')
      config.frequency = 500

      const clamped = clampScreenEffectConfig(config)

      expect(clamped.frequency).toBeLessThanOrEqual(VFX_LIMITS.screen.frequency.max)
    })
  })

  describe('clampVfxConfig', () => {
    it('should dispatch to correct clamping function for particle type', () => {
      const config = createDefaultParticleSystemConfig('test')
      config.maxParticles = 50000

      const clamped = clampVfxConfig(config, 'particle')

      expect((clamped as any).maxParticles).toBeLessThanOrEqual(VFX_LIMITS.particle.maxParticles.max)
    })

    it('should dispatch to correct clamping function for explosion type', () => {
      const config = createDefaultExplosionConfig('test')
      config.particleCount = 5000

      const clamped = clampVfxConfig(config, 'explosion')

      expect((clamped as any).particleCount).toBeLessThanOrEqual(VFX_LIMITS.explosion.particleCount.max)
    })
  })

  describe('validateParticleSystemConfig', () => {
    it('should return valid for default config', () => {
      const config = createDefaultParticleSystemConfig('test')
      const result = validateParticleSystemConfig(config)

      expect(result.valid).toBe(true)
      expect(result.errors).toHaveLength(0)
    })

    it('should error on empty name', () => {
      const config = createDefaultParticleSystemConfig('test')
      config.name = ''

      const result = validateParticleSystemConfig(config)

      expect(result.valid).toBe(false)
      expect(result.errors).toContain('Name is required')
    })

    it('should error when lifetime min > max', () => {
      const config = createDefaultParticleSystemConfig('test')
      config.particle.lifetime = { min: 5, max: 1 }

      const result = validateParticleSystemConfig(config)

      expect(result.valid).toBe(false)
      expect(result.errors).toContain('Lifetime min cannot be greater than max')
    })

    it('should error when speed min > max', () => {
      const config = createDefaultParticleSystemConfig('test')
      config.particle.speed = { min: 500, max: 100 }

      const result = validateParticleSystemConfig(config)

      expect(result.valid).toBe(false)
      expect(result.errors).toContain('Speed min cannot be greater than max')
    })

    it('should error when size min > max', () => {
      const config = createDefaultParticleSystemConfig('test')
      config.particle.size = { min: 50, max: 10 }

      const result = validateParticleSystemConfig(config)

      expect(result.valid).toBe(false)
      expect(result.errors).toContain('Size min cannot be greater than max')
    })

    it('should warn when no particles will be emitted', () => {
      const config = createDefaultParticleSystemConfig('test')
      config.emitter.emissionRate = 0
      config.emitter.burstCount = 0

      const result = validateParticleSystemConfig(config)

      expect(result.warnings).toContain('No particles will be emitted (rate and burst are both 0)')
    })

    it('should warn on high particle counts', () => {
      const config = createDefaultParticleSystemConfig('test')
      config.maxParticles = 1000
      config.emitter.emissionRate = 300

      const result = validateParticleSystemConfig(config)

      expect(result.warnings.length).toBeGreaterThan(0)
    })

    it('should error on too few color stops', () => {
      const config = createDefaultParticleSystemConfig('test')
      config.particle.colorOverLifetime = [{ position: 0, color: '#ffffff', alpha: 1 }]

      const result = validateParticleSystemConfig(config)

      expect(result.valid).toBe(false)
      expect(result.errors).toContain('Color gradient must have at least 2 stops')
    })
  })

  describe('validateExplosionConfig', () => {
    it('should return valid for default config', () => {
      const config = createDefaultExplosionConfig('test')
      const result = validateExplosionConfig(config)

      expect(result.valid).toBe(true)
    })

    it('should error on empty name', () => {
      const config = createDefaultExplosionConfig('test')
      config.name = ''

      const result = validateExplosionConfig(config)

      expect(result.valid).toBe(false)
    })

    it('should warn on high particle count', () => {
      const config = createDefaultExplosionConfig('test')
      config.particleCount = 500

      const result = validateExplosionConfig(config)

      expect(result.warnings.length).toBeGreaterThan(0)
    })
  })

  describe('validateTrailConfig', () => {
    it('should return valid for default config', () => {
      const config = createDefaultTrailConfig('test')
      const result = validateTrailConfig(config)

      expect(result.valid).toBe(true)
    })

    it('should warn when trail expands', () => {
      const config = createDefaultTrailConfig('test')
      config.startWidth = 2
      config.endWidth = 10

      const result = validateTrailConfig(config)

      expect(result.warnings).toContain('Trail expands over time (start width < end width)')
    })
  })

  describe('validateFlashConfig', () => {
    it('should return valid for default config', () => {
      const config = createDefaultFlashConfig('test')
      const result = validateFlashConfig(config)

      expect(result.valid).toBe(true)
    })

    it('should warn when flash is invisible', () => {
      const config = createDefaultFlashConfig('test')
      config.maxOpacity = 0

      const result = validateFlashConfig(config)

      expect(result.warnings).toContain('Flash will not be visible (max opacity is 0)')
    })

    it('should error when flash has no duration', () => {
      const config = createDefaultFlashConfig('test')
      config.fadeInDuration = 0
      config.holdDuration = 0
      config.fadeOutDuration = 0

      const result = validateFlashConfig(config)

      expect(result.valid).toBe(false)
      expect(result.errors).toContain('Flash has no duration')
    })
  })

  describe('validateShockwaveConfig', () => {
    it('should return valid for default config', () => {
      const config = createDefaultShockwaveConfig('test')
      const result = validateShockwaveConfig(config)

      expect(result.valid).toBe(true)
    })

    it('should warn when shockwave contracts', () => {
      const config = createDefaultShockwaveConfig('test')
      config.startRadius = 100
      config.endRadius = 50

      const result = validateShockwaveConfig(config)

      expect(result.warnings).toContain('Shockwave contracts (start radius >= end radius)')
    })

    it('should warn when shockwave is invisible', () => {
      const config = createDefaultShockwaveConfig('test')
      config.startOpacity = 0
      config.endOpacity = 0

      const result = validateShockwaveConfig(config)

      expect(result.warnings).toContain('Shockwave will not be visible (both opacities are 0)')
    })
  })

  describe('validateScreenEffectConfig', () => {
    it('should return valid for default config', () => {
      const config = createDefaultScreenEffectConfig('test')
      const result = validateScreenEffectConfig(config)

      expect(result.valid).toBe(true)
    })

    it('should warn when effect is invisible', () => {
      const config = createDefaultScreenEffectConfig('test')
      config.intensity = 0

      const result = validateScreenEffectConfig(config)

      expect(result.warnings).toContain('Effect will not be visible (intensity is 0)')
    })

    it('should warn when fade times exceed duration', () => {
      const config = createDefaultScreenEffectConfig('test')
      config.duration = 0.5
      config.fadeIn = 0.3
      config.fadeOut = 0.3

      const result = validateScreenEffectConfig(config)

      expect(result.warnings).toContain('Fade times exceed total duration')
    })
  })

  describe('validateVfxConfig', () => {
    it('should dispatch to correct validator for each type', () => {
      const particleConfig = createDefaultParticleSystemConfig('test')
      const explosionConfig = createDefaultExplosionConfig('test')
      const trailConfig = createDefaultTrailConfig('test')
      const flashConfig = createDefaultFlashConfig('test')
      const shockwaveConfig = createDefaultShockwaveConfig('test')
      const screenConfig = createDefaultScreenEffectConfig('test')

      expect(validateVfxConfig(particleConfig, 'particle').valid).toBe(true)
      expect(validateVfxConfig(explosionConfig, 'explosion').valid).toBe(true)
      expect(validateVfxConfig(trailConfig, 'trail').valid).toBe(true)
      expect(validateVfxConfig(flashConfig, 'flash').valid).toBe(true)
      expect(validateVfxConfig(shockwaveConfig, 'shockwave').valid).toBe(true)
      expect(validateVfxConfig(screenConfig, 'screen').valid).toBe(true)
    })
  })
})
