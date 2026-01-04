/**
 * VFX validation utilities.
 *
 * Provides validation and clamping functions for VFX configurations.
 *
 * @module utils/vfxValidation
 */

import type {
  VfxConfig,
  VfxType,
  ParticleSystemConfig,
  ExplosionConfig,
  TrailConfig,
  FlashConfig,
  ShockwaveConfig,
  ScreenEffectConfig,
  ParticleConfig,
  EmitterConfig,
  ColorStop,
  ValueRange,
  VfxValidationResult,
} from '../types/vfx'

/**
 * Limits for VFX configuration values.
 */
export const VFX_LIMITS = {
  particle: {
    maxParticles: { min: 1, max: 10000 },
    playbackSpeed: { min: 0.1, max: 10 },
    lifetime: { min: 0.01, max: 60 },
    speed: { min: 0, max: 5000 },
    angle: { min: 0, max: 360 },
    angularVelocity: { min: -720, max: 720 },
    size: { min: 0.1, max: 500 },
    sizeOverLifetime: { min: 0, max: 10 },
    gravity: { min: -2000, max: 2000 },
    drag: { min: 0, max: 1 },
    emissionRate: { min: 0, max: 10000 },
    burstCount: { min: 0, max: 1000 },
    duration: { min: 0, max: 300 },
    startDelay: { min: 0, max: 60 },
    width: { min: 1, max: 2000 },
    height: { min: 1, max: 2000 },
    radius: { min: 1, max: 1000 },
    coneAngle: { min: 1, max: 180 },
  },
  explosion: {
    particleCount: { min: 1, max: 1000 },
    radius: { min: 1, max: 1000 },
    burstForce: { min: 0.1, max: 20 },
    screenShake: { min: 0, max: 100 },
    screenShakeDuration: { min: 0, max: 5 },
    flashDuration: { min: 0, max: 2 },
  },
  trail: {
    lifetime: { min: 0.01, max: 30 },
    startWidth: { min: 0.1, max: 100 },
    endWidth: { min: 0, max: 100 },
    minVertexDistance: { min: 0.1, max: 100 },
    tiling: { min: 0.1, max: 100 },
  },
  flash: {
    maxOpacity: { min: 0, max: 1 },
    fadeInDuration: { min: 0, max: 10 },
    holdDuration: { min: 0, max: 30 },
    fadeOutDuration: { min: 0, max: 10 },
  },
  shockwave: {
    startRadius: { min: 0, max: 500 },
    endRadius: { min: 1, max: 2000 },
    thickness: { min: 0.5, max: 200 },
    duration: { min: 0.01, max: 30 },
    startOpacity: { min: 0, max: 1 },
    endOpacity: { min: 0, max: 1 },
    distortion: { min: 0, max: 1 },
  },
  screen: {
    intensity: { min: 0, max: 100 },
    duration: { min: 0.01, max: 30 },
    fadeIn: { min: 0, max: 10 },
    fadeOut: { min: 0, max: 10 },
    frequency: { min: 1, max: 200 },
    blurRadius: { min: 0, max: 100 },
    chromaticOffset: { min: 0, max: 50 },
  },
} as const

/**
 * Clamps a number between min and max values.
 */
function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value))
}

/**
 * Clamps a value range.
 */
function clampRange(range: ValueRange, min: number, max: number): ValueRange {
  return {
    min: clamp(range.min, min, max),
    max: clamp(range.max, min, max),
  }
}

/**
 * Validates and clamps a color stop.
 */
function clampColorStop(stop: ColorStop): ColorStop {
  return {
    position: clamp(stop.position, 0, 1),
    color: stop.color,
    alpha: clamp(stop.alpha, 0, 1),
  }
}

/**
 * Validates color stops array.
 */
function validateColorStops(stops: ColorStop[]): string[] {
  const errors: string[] = []

  if (stops.length < 2) {
    errors.push('Color gradient must have at least 2 stops')
  }

  for (let i = 0; i < stops.length; i++) {
    const stop = stops[i]
    if (stop.position < 0 || stop.position > 1) {
      errors.push(`Color stop ${i}: position must be between 0 and 1`)
    }
    if (stop.alpha < 0 || stop.alpha > 1) {
      errors.push(`Color stop ${i}: alpha must be between 0 and 1`)
    }
    if (!/^#[0-9a-fA-F]{6}$/.test(stop.color)) {
      errors.push(`Color stop ${i}: invalid hex color format`)
    }
  }

  return errors
}

/**
 * Clamps particle configuration.
 */
export function clampParticleConfig(config: ParticleConfig): ParticleConfig {
  const limits = VFX_LIMITS.particle

  return {
    lifetime: clampRange(config.lifetime, limits.lifetime.min, limits.lifetime.max),
    speed: clampRange(config.speed, limits.speed.min, limits.speed.max),
    angle: clampRange(config.angle, limits.angle.min, limits.angle.max),
    angularVelocity: clampRange(config.angularVelocity, limits.angularVelocity.min, limits.angularVelocity.max),
    size: clampRange(config.size, limits.size.min, limits.size.max),
    sizeOverLifetime: clamp(config.sizeOverLifetime, limits.sizeOverLifetime.min, limits.sizeOverLifetime.max),
    gravity: clamp(config.gravity, limits.gravity.min, limits.gravity.max),
    drag: clamp(config.drag, limits.drag.min, limits.drag.max),
    colorOverLifetime: config.colorOverLifetime.map(clampColorStop),
    spriteId: config.spriteId,
    blendMode: config.blendMode,
    rotateToDirection: config.rotateToDirection,
  }
}

/**
 * Clamps emitter configuration.
 */
export function clampEmitterConfig(config: EmitterConfig): EmitterConfig {
  const limits = VFX_LIMITS.particle

  return {
    shape: config.shape,
    emissionRate: clamp(config.emissionRate, limits.emissionRate.min, limits.emissionRate.max),
    burstCount: clamp(config.burstCount, limits.burstCount.min, limits.burstCount.max),
    duration: clamp(config.duration, limits.duration.min, limits.duration.max),
    loop: config.loop,
    startDelay: clamp(config.startDelay, limits.startDelay.min, limits.startDelay.max),
    width: clamp(config.width, limits.width.min, limits.width.max),
    height: clamp(config.height, limits.height.min, limits.height.max),
    radius: clamp(config.radius, limits.radius.min, limits.radius.max),
    coneAngle: clamp(config.coneAngle, limits.coneAngle.min, limits.coneAngle.max),
    emitFromEdge: config.emitFromEdge,
  }
}

/**
 * Clamps particle system configuration.
 */
export function clampParticleSystemConfig(config: ParticleSystemConfig): ParticleSystemConfig {
  const limits = VFX_LIMITS.particle

  return {
    id: config.id,
    name: config.name,
    maxParticles: clamp(config.maxParticles, limits.maxParticles.min, limits.maxParticles.max),
    particle: clampParticleConfig(config.particle),
    emitter: clampEmitterConfig(config.emitter),
    worldSpace: config.worldSpace,
    prewarm: config.prewarm,
    playbackSpeed: clamp(config.playbackSpeed, limits.playbackSpeed.min, limits.playbackSpeed.max),
  }
}

/**
 * Clamps explosion configuration.
 */
export function clampExplosionConfig(config: ExplosionConfig): ExplosionConfig {
  const limits = VFX_LIMITS.explosion

  return {
    id: config.id,
    name: config.name,
    particleCount: clamp(config.particleCount, limits.particleCount.min, limits.particleCount.max),
    radius: clamp(config.radius, limits.radius.min, limits.radius.max),
    particle: clampParticleConfig(config.particle),
    burstForce: clamp(config.burstForce, limits.burstForce.min, limits.burstForce.max),
    hasDebris: config.hasDebris,
    debrisCount: config.debrisCount,
    debrisParticle: config.debrisParticle ? clampParticleConfig(config.debrisParticle) : null,
    screenShake: clamp(config.screenShake, limits.screenShake.min, limits.screenShake.max),
    screenShakeDuration: clamp(config.screenShakeDuration, limits.screenShakeDuration.min, limits.screenShakeDuration.max),
    flashColor: config.flashColor,
    flashDuration: clamp(config.flashDuration, limits.flashDuration.min, limits.flashDuration.max),
  }
}

/**
 * Clamps trail configuration.
 */
export function clampTrailConfig(config: TrailConfig): TrailConfig {
  const limits = VFX_LIMITS.trail

  return {
    id: config.id,
    name: config.name,
    lifetime: clamp(config.lifetime, limits.lifetime.min, limits.lifetime.max),
    startWidth: clamp(config.startWidth, limits.startWidth.min, limits.startWidth.max),
    endWidth: clamp(config.endWidth, limits.endWidth.min, limits.endWidth.max),
    colorOverLength: config.colorOverLength.map(clampColorStop),
    minVertexDistance: clamp(config.minVertexDistance, limits.minVertexDistance.min, limits.minVertexDistance.max),
    fadeOut: config.fadeOut,
    blendMode: config.blendMode,
    textureId: config.textureId,
    tiling: clamp(config.tiling, limits.tiling.min, limits.tiling.max),
  }
}

/**
 * Clamps flash configuration.
 */
export function clampFlashConfig(config: FlashConfig): FlashConfig {
  const limits = VFX_LIMITS.flash

  return {
    id: config.id,
    name: config.name,
    color: config.color,
    maxOpacity: clamp(config.maxOpacity, limits.maxOpacity.min, limits.maxOpacity.max),
    fadeInDuration: clamp(config.fadeInDuration, limits.fadeInDuration.min, limits.fadeInDuration.max),
    holdDuration: clamp(config.holdDuration, limits.holdDuration.min, limits.holdDuration.max),
    fadeOutDuration: clamp(config.fadeOutDuration, limits.fadeOutDuration.min, limits.fadeOutDuration.max),
    fadeInEasing: config.fadeInEasing,
    fadeOutEasing: config.fadeOutEasing,
    blendMode: config.blendMode,
  }
}

/**
 * Clamps shockwave configuration.
 */
export function clampShockwaveConfig(config: ShockwaveConfig): ShockwaveConfig {
  const limits = VFX_LIMITS.shockwave

  return {
    id: config.id,
    name: config.name,
    startRadius: clamp(config.startRadius, limits.startRadius.min, limits.startRadius.max),
    endRadius: clamp(config.endRadius, limits.endRadius.min, limits.endRadius.max),
    thickness: clamp(config.thickness, limits.thickness.min, limits.thickness.max),
    duration: clamp(config.duration, limits.duration.min, limits.duration.max),
    color: config.color,
    startOpacity: clamp(config.startOpacity, limits.startOpacity.min, limits.startOpacity.max),
    endOpacity: clamp(config.endOpacity, limits.endOpacity.min, limits.endOpacity.max),
    easing: config.easing,
    distortion: clamp(config.distortion, limits.distortion.min, limits.distortion.max),
    blendMode: config.blendMode,
  }
}

/**
 * Clamps screen effect configuration.
 */
export function clampScreenEffectConfig(config: ScreenEffectConfig): ScreenEffectConfig {
  const limits = VFX_LIMITS.screen

  return {
    id: config.id,
    name: config.name,
    effectType: config.effectType,
    intensity: clamp(config.intensity, limits.intensity.min, limits.intensity.max),
    duration: clamp(config.duration, limits.duration.min, limits.duration.max),
    fadeIn: clamp(config.fadeIn, limits.fadeIn.min, limits.fadeIn.max),
    fadeOut: clamp(config.fadeOut, limits.fadeOut.min, limits.fadeOut.max),
    easing: config.easing,
    frequency: clamp(config.frequency, limits.frequency.min, limits.frequency.max),
    blurRadius: clamp(config.blurRadius, limits.blurRadius.min, limits.blurRadius.max),
    chromaticOffset: clamp(config.chromaticOffset, limits.chromaticOffset.min, limits.chromaticOffset.max),
    vignetteColor: config.vignetteColor,
  }
}

/**
 * Clamps VFX configuration based on type.
 */
export function clampVfxConfig(config: VfxConfig, type: VfxType): VfxConfig {
  switch (type) {
    case 'particle':
      return clampParticleSystemConfig(config as ParticleSystemConfig)
    case 'explosion':
      return clampExplosionConfig(config as ExplosionConfig)
    case 'trail':
      return clampTrailConfig(config as TrailConfig)
    case 'flash':
      return clampFlashConfig(config as FlashConfig)
    case 'shockwave':
      return clampShockwaveConfig(config as ShockwaveConfig)
    case 'screen':
      return clampScreenEffectConfig(config as ScreenEffectConfig)
    default:
      return config
  }
}

/**
 * Validates particle system configuration.
 */
export function validateParticleSystemConfig(config: ParticleSystemConfig): VfxValidationResult {
  const errors: string[] = []
  const warnings: string[] = []
  const limits = VFX_LIMITS.particle

  // Name validation
  if (!config.name || config.name.trim().length === 0) {
    errors.push('Name is required')
  }

  // Max particles
  if (config.maxParticles < limits.maxParticles.min) {
    errors.push(`Max particles must be at least ${limits.maxParticles.min}`)
  }
  if (config.maxParticles > limits.maxParticles.max) {
    warnings.push(`Max particles is very high (${config.maxParticles}), may impact performance`)
  }

  // Particle lifetime
  if (config.particle.lifetime.min > config.particle.lifetime.max) {
    errors.push('Lifetime min cannot be greater than max')
  }

  // Particle speed
  if (config.particle.speed.min > config.particle.speed.max) {
    errors.push('Speed min cannot be greater than max')
  }

  // Particle size
  if (config.particle.size.min > config.particle.size.max) {
    errors.push('Size min cannot be greater than max')
  }

  // Emitter rate and burst
  if (config.emitter.emissionRate === 0 && config.emitter.burstCount === 0) {
    warnings.push('No particles will be emitted (rate and burst are both 0)')
  }

  // Color stops
  errors.push(...validateColorStops(config.particle.colorOverLifetime))

  // Performance warning
  if (config.maxParticles > 500 && config.emitter.emissionRate > 200) {
    warnings.push('High particle count with high emission rate may cause performance issues')
  }

  return {
    valid: errors.length === 0,
    errors,
    warnings,
  }
}

/**
 * Validates explosion configuration.
 */
export function validateExplosionConfig(config: ExplosionConfig): VfxValidationResult {
  const errors: string[] = []
  const warnings: string[] = []

  if (!config.name || config.name.trim().length === 0) {
    errors.push('Name is required')
  }

  if (config.particleCount > 200) {
    warnings.push('High particle count may impact performance')
  }

  if (config.particle.lifetime.min > config.particle.lifetime.max) {
    errors.push('Lifetime min cannot be greater than max')
  }

  errors.push(...validateColorStops(config.particle.colorOverLifetime))

  return {
    valid: errors.length === 0,
    errors,
    warnings,
  }
}

/**
 * Validates trail configuration.
 */
export function validateTrailConfig(config: TrailConfig): VfxValidationResult {
  const errors: string[] = []
  const warnings: string[] = []

  if (!config.name || config.name.trim().length === 0) {
    errors.push('Name is required')
  }

  if (config.startWidth < config.endWidth) {
    warnings.push('Trail expands over time (start width < end width)')
  }

  errors.push(...validateColorStops(config.colorOverLength))

  return {
    valid: errors.length === 0,
    errors,
    warnings,
  }
}

/**
 * Validates flash configuration.
 */
export function validateFlashConfig(config: FlashConfig): VfxValidationResult {
  const errors: string[] = []
  const warnings: string[] = []

  if (!config.name || config.name.trim().length === 0) {
    errors.push('Name is required')
  }

  if (config.maxOpacity === 0) {
    warnings.push('Flash will not be visible (max opacity is 0)')
  }

  const totalDuration = config.fadeInDuration + config.holdDuration + config.fadeOutDuration
  if (totalDuration === 0) {
    errors.push('Flash has no duration')
  }

  return {
    valid: errors.length === 0,
    errors,
    warnings,
  }
}

/**
 * Validates shockwave configuration.
 */
export function validateShockwaveConfig(config: ShockwaveConfig): VfxValidationResult {
  const errors: string[] = []
  const warnings: string[] = []

  if (!config.name || config.name.trim().length === 0) {
    errors.push('Name is required')
  }

  if (config.startRadius >= config.endRadius) {
    warnings.push('Shockwave contracts (start radius >= end radius)')
  }

  if (config.startOpacity === 0 && config.endOpacity === 0) {
    warnings.push('Shockwave will not be visible (both opacities are 0)')
  }

  return {
    valid: errors.length === 0,
    errors,
    warnings,
  }
}

/**
 * Validates screen effect configuration.
 */
export function validateScreenEffectConfig(config: ScreenEffectConfig): VfxValidationResult {
  const errors: string[] = []
  const warnings: string[] = []

  if (!config.name || config.name.trim().length === 0) {
    errors.push('Name is required')
  }

  if (config.intensity === 0) {
    warnings.push('Effect will not be visible (intensity is 0)')
  }

  if (config.fadeIn + config.fadeOut > config.duration) {
    warnings.push('Fade times exceed total duration')
  }

  return {
    valid: errors.length === 0,
    errors,
    warnings,
  }
}

/**
 * Validates VFX configuration based on type.
 */
export function validateVfxConfig(config: VfxConfig, type: VfxType): VfxValidationResult {
  switch (type) {
    case 'particle':
      return validateParticleSystemConfig(config as ParticleSystemConfig)
    case 'explosion':
      return validateExplosionConfig(config as ExplosionConfig)
    case 'trail':
      return validateTrailConfig(config as TrailConfig)
    case 'flash':
      return validateFlashConfig(config as FlashConfig)
    case 'shockwave':
      return validateShockwaveConfig(config as ShockwaveConfig)
    case 'screen':
      return validateScreenEffectConfig(config as ScreenEffectConfig)
    default:
      return { valid: true, errors: [], warnings: [] }
  }
}
