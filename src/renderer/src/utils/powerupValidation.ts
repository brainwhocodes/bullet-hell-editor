/**
 * Power-up validation utilities.
 *
 * Provides validation functions for power-up configurations.
 *
 * @module utils/powerupValidation
 */

import type {
  PowerUpConfig,
  PowerUpValidationResult,
  StatModifier,
  PowerUpVisual,
  PowerUpAudio,
  CollectionEffect,
} from '../types/powerup'

/**
 * Validates a complete power-up configuration.
 *
 * @param config - The power-up configuration to validate
 * @returns Validation result with errors and warnings
 */
export function validatePowerUpConfig(config: PowerUpConfig): PowerUpValidationResult {
  const errors: string[] = []
  const warnings: string[] = []

  // Validate basic fields
  if (!config.name || config.name.trim().length === 0) {
    errors.push('Power-up name is required')
  } else if (config.name.length > 50) {
    warnings.push('Power-up name is very long (>50 characters)')
  }

  if (!config.description || config.description.trim().length === 0) {
    warnings.push('Power-up has no description')
  }

  // Validate duration
  if (config.duration < 0) {
    errors.push('Duration cannot be negative')
  }

  if (!config.permanent && config.duration === 0) {
    warnings.push('Non-permanent power-up with 0 duration will have no effect')
  }

  // Validate modifiers
  if (config.modifiers.length === 0) {
    warnings.push('Power-up has no stat modifiers')
  }

  for (let i = 0; i < config.modifiers.length; i++) {
    const modifierErrors = validateStatModifier(config.modifiers[i])
    errors.push(...modifierErrors.map((e) => `Modifier ${i + 1}: ${e}`))
  }

  // Validate stacking
  if (config.stackingBehavior === 'stack' && config.maxStacks < 1) {
    errors.push('Max stacks must be at least 1 when using stack behavior')
  }

  if (config.stackingBehavior !== 'stack' && config.maxStacks !== 3) {
    // This is fine, just informational
  }

  // Validate visual
  const visualResult = validatePowerUpVisual(config.visual)
  errors.push(...visualResult.errors)
  warnings.push(...visualResult.warnings)

  // Validate audio
  const audioResult = validatePowerUpAudio(config.audio)
  errors.push(...audioResult.errors)
  warnings.push(...audioResult.warnings)

  // Validate collection effect
  const effectResult = validateCollectionEffect(config.collectionEffect)
  errors.push(...effectResult.errors)
  warnings.push(...effectResult.warnings)

  // Validate drop weight
  if (config.dropWeight < 0) {
    errors.push('Drop weight cannot be negative')
  }

  if (config.dropWeight === 0 && config.naturalSpawn) {
    warnings.push('Power-up has natural spawn enabled but drop weight is 0')
  }

  // Validate score bonus
  if (config.scoreBonus < 0) {
    warnings.push('Score bonus is negative')
  }

  return {
    valid: errors.length === 0,
    errors,
    warnings,
  }
}

/**
 * Validates a stat modifier.
 *
 * @param modifier - The stat modifier to validate
 * @returns Array of error messages
 */
export function validateStatModifier(modifier: StatModifier): string[] {
  const errors: string[] = []

  if (!modifier.stat) {
    errors.push('Stat type is required')
  }

  if (!modifier.operation) {
    errors.push('Operation is required')
  }

  // Validate value based on operation
  if (modifier.operation === 'multiply') {
    if (modifier.value <= 0) {
      errors.push('Multiply value must be positive')
    }
    if (modifier.value > 10) {
      // Warning would be nice but we only return errors here
    }
  }

  if (modifier.operation === 'set') {
    if (modifier.value < 0) {
      errors.push('Set value cannot be negative')
    }
  }

  // Validate specific stats
  if (modifier.stat === 'lives' && modifier.operation === 'add' && modifier.value < -10) {
    errors.push('Cannot remove more than 10 lives')
  }

  if (modifier.stat === 'invincibility' && modifier.operation !== 'set') {
    errors.push('Invincibility should use set operation')
  }

  return errors
}

/**
 * Validates power-up visual configuration.
 *
 * @param visual - The visual configuration to validate
 * @returns Validation result
 */
export function validatePowerUpVisual(visual: PowerUpVisual): { errors: string[]; warnings: string[] } {
  const errors: string[] = []
  const warnings: string[] = []

  if (visual.size < 8) {
    errors.push('Visual size must be at least 8 pixels')
  }

  if (visual.size > 128) {
    warnings.push('Visual size is very large (>128 pixels)')
  }

  if (visual.rotating && visual.rotationSpeed === 0) {
    warnings.push('Rotation enabled but rotation speed is 0')
  }

  if (visual.bobbing && visual.bobbingAmplitude === 0) {
    warnings.push('Bobbing enabled but amplitude is 0')
  }

  if (!isValidHexColor(visual.color)) {
    errors.push('Invalid visual color format')
  }

  if (visual.glowEnabled && !isValidHexColor(visual.glowColor)) {
    errors.push('Invalid glow color format')
  }

  return { errors, warnings }
}

/**
 * Validates power-up audio configuration.
 *
 * @param audio - The audio configuration to validate
 * @returns Validation result
 */
export function validatePowerUpAudio(audio: PowerUpAudio): { errors: string[]; warnings: string[] } {
  const errors: string[] = []
  const warnings: string[] = []

  if (audio.volume < 0 || audio.volume > 1) {
    errors.push('Volume must be between 0 and 1')
  }

  if (!audio.collectSoundId) {
    warnings.push('No collection sound effect assigned')
  }

  return { errors, warnings }
}

/**
 * Validates collection effect configuration.
 *
 * @param effect - The collection effect to validate
 * @returns Validation result
 */
export function validateCollectionEffect(effect: CollectionEffect): { errors: string[]; warnings: string[] } {
  const errors: string[] = []
  const warnings: string[] = []

  if (effect.duration < 0) {
    errors.push('Effect duration cannot be negative')
  }

  if (effect.type !== 'none' && effect.duration === 0) {
    warnings.push('Effect type set but duration is 0')
  }

  if (effect.type === 'custom' && !effect.vfxId) {
    errors.push('Custom effect requires a VFX asset')
  }

  if (!isValidHexColor(effect.color)) {
    errors.push('Invalid effect color format')
  }

  return { errors, warnings }
}

/**
 * Validates if a string is a valid hex color.
 *
 * @param color - The color string to validate
 * @returns True if valid hex color
 */
export function isValidHexColor(color: string): boolean {
  if (!color) return false
  return /^#([0-9A-Fa-f]{3}|[0-9A-Fa-f]{6})$/.test(color)
}

/**
 * Calculates the effective value of stacked modifiers.
 *
 * @param modifiers - Array of modifiers to calculate
 * @param baseStat - The base stat value
 * @returns The final stat value after all modifiers
 */
export function calculateStackedModifierValue(
  modifiers: StatModifier[],
  baseStat: number
): number {
  let value = baseStat

  // Apply set operations first (last one wins)
  const setModifiers = modifiers.filter((m) => m.operation === 'set')
  if (setModifiers.length > 0) {
    value = setModifiers[setModifiers.length - 1].value
  }

  // Apply multiply operations
  const multiplyModifiers = modifiers.filter((m) => m.operation === 'multiply')
  for (const mod of multiplyModifiers) {
    value *= mod.value
  }

  // Apply add operations
  const addModifiers = modifiers.filter((m) => m.operation === 'add')
  for (const mod of addModifiers) {
    value += mod.value
  }

  return value
}

/**
 * Gets a human-readable description of a stat modifier.
 *
 * @param modifier - The modifier to describe
 * @returns Human-readable description
 */
export function getModifierDescription(modifier: StatModifier): string {
  const statNames: Record<string, string> = {
    damage: 'Damage',
    fire_rate: 'Fire Rate',
    bullet_speed: 'Bullet Speed',
    bullet_size: 'Bullet Size',
    spread: 'Spread',
    health: 'Health',
    shield: 'Shield',
    speed: 'Movement Speed',
    hitbox_size: 'Hitbox Size',
    score_multiplier: 'Score Multiplier',
    bomb_count: 'Bombs',
    lives: 'Lives',
    invincibility: 'Invincibility',
  }

  const statName = statNames[modifier.stat] || modifier.stat

  switch (modifier.operation) {
    case 'add':
      if (modifier.value >= 0) {
        return `+${modifier.value} ${statName}`
      }
      return `${modifier.value} ${statName}`
    case 'multiply':
      const percentage = Math.round((modifier.value - 1) * 100)
      if (percentage >= 0) {
        return `+${percentage}% ${statName}`
      }
      return `${percentage}% ${statName}`
    case 'set':
      return `Set ${statName} to ${modifier.value}`
    default:
      return `${modifier.operation} ${statName} by ${modifier.value}`
  }
}
