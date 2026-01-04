/**
 * VFX type definitions for the bullet hell editor.
 *
 * Defines interfaces for visual effects including particle systems,
 * explosions, bullet trails, screen effects, and more.
 *
 * @module types/vfx
 */

/**
 * Types of visual effects.
 */
export type VfxType = 'particle' | 'explosion' | 'trail' | 'flash' | 'shockwave' | 'screen'

/**
 * Blend modes for rendering effects.
 */
export type BlendMode = 'normal' | 'additive' | 'multiply' | 'screen'

/**
 * Easing functions for animations.
 */
export type EasingType = 'linear' | 'easeIn' | 'easeOut' | 'easeInOut' | 'bounce' | 'elastic'

/**
 * Particle emission shape.
 */
export type EmissionShape = 'point' | 'circle' | 'rectangle' | 'line' | 'cone'

/**
 * Color stop for gradients.
 */
export interface ColorStop {
  /** Position in gradient (0-1) */
  position: number
  /** Color at this position (hex) */
  color: string
  /** Alpha at this position (0-1) */
  alpha: number
}

/**
 * Creates a default color stop.
 */
export function createDefaultColorStop(position: number, color: string): ColorStop {
  return {
    position,
    color,
    alpha: 1,
  }
}

/**
 * Value range for randomization.
 */
export interface ValueRange {
  /** Minimum value */
  min: number
  /** Maximum value */
  max: number
}

/**
 * Creates a default value range.
 */
export function createDefaultValueRange(min: number, max: number): ValueRange {
  return { min, max }
}

/**
 * Particle configuration.
 */
export interface ParticleConfig {
  /** Particle lifetime range (seconds) */
  lifetime: ValueRange
  /** Initial speed range (pixels per second) */
  speed: ValueRange
  /** Emission angle range (degrees) */
  angle: ValueRange
  /** Angular velocity range (degrees per second) */
  angularVelocity: ValueRange
  /** Initial size range */
  size: ValueRange
  /** Size over lifetime multiplier (0 = shrink to nothing, 2 = double) */
  sizeOverLifetime: number
  /** Gravity effect on particles */
  gravity: number
  /** Air resistance/drag (0-1) */
  drag: number
  /** Color gradient over lifetime */
  colorOverLifetime: ColorStop[]
  /** Sprite/texture ID (null for default circle) */
  spriteId: string | null
  /** Blend mode */
  blendMode: BlendMode
  /** Whether particles rotate to face direction */
  rotateToDirection: boolean
}

/**
 * Creates a default particle configuration.
 */
export function createDefaultParticleConfig(): ParticleConfig {
  return {
    lifetime: { min: 0.5, max: 1.5 },
    speed: { min: 50, max: 150 },
    angle: { min: 0, max: 360 },
    angularVelocity: { min: -90, max: 90 },
    size: { min: 4, max: 8 },
    sizeOverLifetime: 0,
    gravity: 0,
    drag: 0,
    colorOverLifetime: [
      { position: 0, color: '#ffffff', alpha: 1 },
      { position: 1, color: '#ffffff', alpha: 0 },
    ],
    spriteId: null,
    blendMode: 'additive',
    rotateToDirection: false,
  }
}

/**
 * Emitter configuration for particle systems.
 */
export interface EmitterConfig {
  /** Emission shape */
  shape: EmissionShape
  /** Particles emitted per second */
  emissionRate: number
  /** Burst count (0 for continuous) */
  burstCount: number
  /** Duration of emission (0 for infinite) */
  duration: number
  /** Whether emitter loops */
  loop: boolean
  /** Delay before starting (seconds) */
  startDelay: number
  /** Shape width (for rectangle/line) */
  width: number
  /** Shape height (for rectangle) */
  height: number
  /** Shape radius (for circle/cone) */
  radius: number
  /** Cone angle (for cone shape) */
  coneAngle: number
  /** Whether particles emit from edge only */
  emitFromEdge: boolean
}

/**
 * Creates a default emitter configuration.
 */
export function createDefaultEmitterConfig(): EmitterConfig {
  return {
    shape: 'point',
    emissionRate: 50,
    burstCount: 0,
    duration: 0,
    loop: true,
    startDelay: 0,
    width: 50,
    height: 50,
    radius: 25,
    coneAngle: 45,
    emitFromEdge: false,
  }
}

/**
 * Particle system configuration.
 */
export interface ParticleSystemConfig {
  /** Unique identifier */
  id: string
  /** Display name */
  name: string
  /** Maximum particles alive at once */
  maxParticles: number
  /** Particle configuration */
  particle: ParticleConfig
  /** Emitter configuration */
  emitter: EmitterConfig
  /** World space (true) or local space (false) */
  worldSpace: boolean
  /** Pre-warm the system */
  prewarm: boolean
  /** Playback speed multiplier */
  playbackSpeed: number
}

/**
 * Creates a default particle system configuration.
 */
export function createDefaultParticleSystemConfig(id: string): ParticleSystemConfig {
  return {
    id,
    name: 'New Particle System',
    maxParticles: 100,
    particle: createDefaultParticleConfig(),
    emitter: createDefaultEmitterConfig(),
    worldSpace: true,
    prewarm: false,
    playbackSpeed: 1,
  }
}

/**
 * Explosion effect configuration.
 */
export interface ExplosionConfig {
  /** Unique identifier */
  id: string
  /** Display name */
  name: string
  /** Number of particles in explosion */
  particleCount: number
  /** Explosion radius */
  radius: number
  /** Particle configuration */
  particle: ParticleConfig
  /** Initial burst speed multiplier */
  burstForce: number
  /** Whether to spawn debris particles */
  hasDebris: boolean
  /** Debris particle count */
  debrisCount: number
  /** Debris particle config */
  debrisParticle: ParticleConfig | null
  /** Screen shake intensity (0 = none) */
  screenShake: number
  /** Screen shake duration */
  screenShakeDuration: number
  /** Flash color (null = no flash) */
  flashColor: string | null
  /** Flash duration */
  flashDuration: number
}

/**
 * Creates a default explosion configuration.
 */
export function createDefaultExplosionConfig(id: string): ExplosionConfig {
  const particle = createDefaultParticleConfig()
  particle.lifetime = { min: 0.3, max: 0.8 }
  particle.speed = { min: 100, max: 300 }
  particle.colorOverLifetime = [
    { position: 0, color: '#ffaa00', alpha: 1 },
    { position: 0.3, color: '#ff5500', alpha: 1 },
    { position: 1, color: '#330000', alpha: 0 },
  ]

  return {
    id,
    name: 'New Explosion',
    particleCount: 30,
    radius: 50,
    particle,
    burstForce: 1.5,
    hasDebris: false,
    debrisCount: 5,
    debrisParticle: null,
    screenShake: 5,
    screenShakeDuration: 0.2,
    flashColor: '#ffffff',
    flashDuration: 0.05,
  }
}

/**
 * Trail effect configuration.
 */
export interface TrailConfig {
  /** Unique identifier */
  id: string
  /** Display name */
  name: string
  /** Trail lifetime (seconds) */
  lifetime: number
  /** Starting width */
  startWidth: number
  /** Ending width */
  endWidth: number
  /** Color gradient over length */
  colorOverLength: ColorStop[]
  /** Minimum distance between trail points */
  minVertexDistance: number
  /** Whether trail fades out */
  fadeOut: boolean
  /** Blend mode */
  blendMode: BlendMode
  /** Texture/pattern for trail */
  textureId: string | null
  /** UV tiling */
  tiling: number
}

/**
 * Creates a default trail configuration.
 */
export function createDefaultTrailConfig(id: string): TrailConfig {
  return {
    id,
    name: 'New Trail',
    lifetime: 0.5,
    startWidth: 8,
    endWidth: 0,
    colorOverLength: [
      { position: 0, color: '#89b4fa', alpha: 1 },
      { position: 1, color: '#89b4fa', alpha: 0 },
    ],
    minVertexDistance: 5,
    fadeOut: true,
    blendMode: 'additive',
    textureId: null,
    tiling: 1,
  }
}

/**
 * Screen flash effect configuration.
 */
export interface FlashConfig {
  /** Unique identifier */
  id: string
  /** Display name */
  name: string
  /** Flash color */
  color: string
  /** Maximum opacity (0-1) */
  maxOpacity: number
  /** Fade in duration */
  fadeInDuration: number
  /** Hold duration */
  holdDuration: number
  /** Fade out duration */
  fadeOutDuration: number
  /** Easing for fade in */
  fadeInEasing: EasingType
  /** Easing for fade out */
  fadeOutEasing: EasingType
  /** Blend mode */
  blendMode: BlendMode
}

/**
 * Creates a default flash configuration.
 */
export function createDefaultFlashConfig(id: string): FlashConfig {
  return {
    id,
    name: 'New Flash',
    color: '#ffffff',
    maxOpacity: 0.5,
    fadeInDuration: 0.05,
    holdDuration: 0,
    fadeOutDuration: 0.2,
    fadeInEasing: 'easeOut',
    fadeOutEasing: 'easeIn',
    blendMode: 'additive',
  }
}

/**
 * Shockwave effect configuration.
 */
export interface ShockwaveConfig {
  /** Unique identifier */
  id: string
  /** Display name */
  name: string
  /** Starting radius */
  startRadius: number
  /** Ending radius */
  endRadius: number
  /** Ring thickness */
  thickness: number
  /** Duration of expansion */
  duration: number
  /** Color */
  color: string
  /** Starting opacity */
  startOpacity: number
  /** Ending opacity */
  endOpacity: number
  /** Easing function */
  easing: EasingType
  /** Distortion strength (for shader effects) */
  distortion: number
  /** Blend mode */
  blendMode: BlendMode
}

/**
 * Creates a default shockwave configuration.
 */
export function createDefaultShockwaveConfig(id: string): ShockwaveConfig {
  return {
    id,
    name: 'New Shockwave',
    startRadius: 10,
    endRadius: 200,
    thickness: 10,
    duration: 0.5,
    color: '#89b4fa',
    startOpacity: 1,
    endOpacity: 0,
    easing: 'easeOut',
    distortion: 0,
    blendMode: 'additive',
  }
}

/**
 * Screen effect configuration (shake, blur, etc.).
 */
export interface ScreenEffectConfig {
  /** Unique identifier */
  id: string
  /** Display name */
  name: string
  /** Type of screen effect */
  effectType: 'shake' | 'blur' | 'chromatic' | 'vignette' | 'flash'
  /** Effect intensity */
  intensity: number
  /** Effect duration */
  duration: number
  /** Fade in duration */
  fadeIn: number
  /** Fade out duration */
  fadeOut: number
  /** Easing function */
  easing: EasingType
  /** Shake frequency (for shake effect) */
  frequency: number
  /** Blur radius (for blur effect) */
  blurRadius: number
  /** Chromatic aberration offset (for chromatic effect) */
  chromaticOffset: number
  /** Vignette color (for vignette effect) */
  vignetteColor: string
}

/**
 * Creates a default screen effect configuration.
 */
export function createDefaultScreenEffectConfig(id: string): ScreenEffectConfig {
  return {
    id,
    name: 'New Screen Effect',
    effectType: 'shake',
    intensity: 5,
    duration: 0.3,
    fadeIn: 0,
    fadeOut: 0.1,
    easing: 'easeOut',
    frequency: 30,
    blurRadius: 5,
    chromaticOffset: 3,
    vignetteColor: '#000000',
  }
}

/**
 * Complete VFX configuration (union of all effect types).
 */
export type VfxConfig =
  | ParticleSystemConfig
  | ExplosionConfig
  | TrailConfig
  | FlashConfig
  | ShockwaveConfig
  | ScreenEffectConfig

/**
 * VFX entity as stored in the database.
 */
export interface Vfx {
  /** Unique identifier */
  id: string
  /** Project this VFX belongs to */
  projectId: string
  /** Display name */
  name: string
  /** Type of VFX */
  type: VfxType
  /** Configuration data (type depends on vfx type) */
  config: VfxConfig
  /** Tags for organization */
  tags: string[]
  /** Creation timestamp */
  createdAt: number
  /** Last update timestamp */
  updatedAt: number
}

/**
 * Validation result for VFX configuration.
 */
export interface VfxValidationResult {
  /** Whether configuration is valid */
  valid: boolean
  /** List of validation errors */
  errors: string[]
  /** List of validation warnings */
  warnings: string[]
}

/**
 * VFX preset for quick creation.
 */
export interface VfxPreset {
  /** Preset name */
  name: string
  /** Description */
  description: string
  /** VFX type */
  type: VfxType
  /** Configuration */
  config: VfxConfig
}

/**
 * Built-in VFX presets.
 */
export const VFX_PRESETS: VfxPreset[] = [
  {
    name: 'Fire Particles',
    description: 'Rising fire particles',
    type: 'particle',
    config: (() => {
      const config = createDefaultParticleSystemConfig('preset-fire')
      config.name = 'Fire Particles'
      config.particle.gravity = -100
      config.particle.colorOverLifetime = [
        { position: 0, color: '#ffff00', alpha: 1 },
        { position: 0.3, color: '#ff8800', alpha: 1 },
        { position: 0.7, color: '#ff2200', alpha: 0.5 },
        { position: 1, color: '#220000', alpha: 0 },
      ]
      return config
    })(),
  },
  {
    name: 'Spark Burst',
    description: 'Quick spark explosion',
    type: 'explosion',
    config: (() => {
      const config = createDefaultExplosionConfig('preset-spark')
      config.name = 'Spark Burst'
      config.particleCount = 20
      config.particle.lifetime = { min: 0.1, max: 0.3 }
      config.particle.speed = { min: 200, max: 400 }
      config.particle.size = { min: 2, max: 4 }
      config.particle.colorOverLifetime = [
        { position: 0, color: '#ffffff', alpha: 1 },
        { position: 0.5, color: '#ffff88', alpha: 1 },
        { position: 1, color: '#ff8800', alpha: 0 },
      ]
      return config
    })(),
  },
  {
    name: 'Bullet Trail',
    description: 'Fading bullet trail',
    type: 'trail',
    config: createDefaultTrailConfig('preset-bullet-trail'),
  },
  {
    name: 'Hit Flash',
    description: 'Quick white flash on hit',
    type: 'flash',
    config: (() => {
      const config = createDefaultFlashConfig('preset-hit-flash')
      config.name = 'Hit Flash'
      config.maxOpacity = 0.3
      config.fadeInDuration = 0.02
      config.fadeOutDuration = 0.1
      return config
    })(),
  },
  {
    name: 'Impact Wave',
    description: 'Expanding ring on impact',
    type: 'shockwave',
    config: createDefaultShockwaveConfig('preset-impact-wave'),
  },
]
