/**
 * Audio validation utilities.
 *
 * Provides validation and clamping functions for audio configurations.
 *
 * @module utils/audioValidation
 */

import type { AudioConfig, AudioMetadata, SpatialConfig } from '../types/audio'

/**
 * Audio validation result.
 */
export interface AudioValidationResult {
  valid: boolean
  errors: string[]
  warnings: string[]
}

/**
 * Limits for audio configuration values.
 */
export const AUDIO_LIMITS = {
  volume: { min: 0, max: 1 },
  pitch: { min: 0.5, max: 2 },
  pan: { min: -1, max: 1 },
  loopStart: { min: 0, max: 3600 },
  loopEnd: { min: 0, max: 3600 },
  fadeIn: { min: 0, max: 30 },
  fadeOut: { min: 0, max: 30 },
  volumeVariation: { min: 0, max: 0.5 },
  pitchVariation: { min: 0, max: 0.5 },
  priority: { min: 0, max: 10 },
  maxInstances: { min: 0, max: 100 },
  cooldown: { min: 0, max: 60 },
  spatial: {
    minDistance: { min: 0, max: 10000 },
    maxDistance: { min: 1, max: 10000 },
    rolloff: { min: 0.1, max: 5 },
    doppler: { min: 0, max: 3 },
  },
  metadata: {
    duration: { min: 0, max: 36000 },
    sampleRate: { min: 8000, max: 192000 },
    channels: { min: 1, max: 8 },
    bitDepth: { min: 8, max: 32 },
    fileSize: { min: 0, max: 500_000_000 },
  },
}

/**
 * Clamps a number to within the specified range.
 */
function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value))
}

/**
 * Clamps spatial audio configuration values to valid ranges.
 */
export function clampSpatialConfig(config: SpatialConfig): SpatialConfig {
  const limits = AUDIO_LIMITS.spatial
  return {
    enabled: config.enabled,
    minDistance: clamp(config.minDistance, limits.minDistance.min, limits.minDistance.max),
    maxDistance: clamp(config.maxDistance, limits.maxDistance.min, limits.maxDistance.max),
    rolloff: clamp(config.rolloff, limits.rolloff.min, limits.rolloff.max),
    doppler: clamp(config.doppler, limits.doppler.min, limits.doppler.max),
  }
}

/**
 * Clamps audio configuration values to valid ranges.
 */
export function clampAudioConfig(config: AudioConfig): AudioConfig {
  const clamped: AudioConfig = {
    ...config,
    volume: clamp(config.volume, AUDIO_LIMITS.volume.min, AUDIO_LIMITS.volume.max),
    pitch: clamp(config.pitch, AUDIO_LIMITS.pitch.min, AUDIO_LIMITS.pitch.max),
    pan: clamp(config.pan, AUDIO_LIMITS.pan.min, AUDIO_LIMITS.pan.max),
    loopStart: clamp(config.loopStart, AUDIO_LIMITS.loopStart.min, AUDIO_LIMITS.loopStart.max),
    loopEnd: clamp(config.loopEnd, AUDIO_LIMITS.loopEnd.min, AUDIO_LIMITS.loopEnd.max),
    fadeIn: clamp(config.fadeIn, AUDIO_LIMITS.fadeIn.min, AUDIO_LIMITS.fadeIn.max),
    fadeOut: clamp(config.fadeOut, AUDIO_LIMITS.fadeOut.min, AUDIO_LIMITS.fadeOut.max),
    volumeVariation: clamp(config.volumeVariation, AUDIO_LIMITS.volumeVariation.min, AUDIO_LIMITS.volumeVariation.max),
    pitchVariation: clamp(config.pitchVariation, AUDIO_LIMITS.pitchVariation.min, AUDIO_LIMITS.pitchVariation.max),
    priority: clamp(config.priority, AUDIO_LIMITS.priority.min, AUDIO_LIMITS.priority.max),
    maxInstances: clamp(config.maxInstances, AUDIO_LIMITS.maxInstances.min, AUDIO_LIMITS.maxInstances.max),
    cooldown: clamp(config.cooldown, AUDIO_LIMITS.cooldown.min, AUDIO_LIMITS.cooldown.max),
    spatial: config.spatial ? clampSpatialConfig(config.spatial) : null,
  }

  return clamped
}

/**
 * Clamps audio metadata values to valid ranges.
 */
export function clampAudioMetadata(metadata: AudioMetadata): AudioMetadata {
  const limits = AUDIO_LIMITS.metadata
  return {
    ...metadata,
    duration: clamp(metadata.duration, limits.duration.min, limits.duration.max),
    sampleRate: clamp(metadata.sampleRate, limits.sampleRate.min, limits.sampleRate.max),
    channels: clamp(metadata.channels, limits.channels.min, limits.channels.max),
    bitDepth: clamp(metadata.bitDepth, limits.bitDepth.min, limits.bitDepth.max),
    fileSize: clamp(metadata.fileSize, limits.fileSize.min, limits.fileSize.max),
  }
}

/**
 * Validates spatial audio configuration.
 */
export function validateSpatialConfig(config: SpatialConfig): AudioValidationResult {
  const errors: string[] = []
  const warnings: string[] = []
  const limits = AUDIO_LIMITS.spatial

  if (config.minDistance < limits.minDistance.min || config.minDistance > limits.minDistance.max) {
    errors.push(`Min distance must be between ${limits.minDistance.min} and ${limits.minDistance.max}`)
  }

  if (config.maxDistance < limits.maxDistance.min || config.maxDistance > limits.maxDistance.max) {
    errors.push(`Max distance must be between ${limits.maxDistance.min} and ${limits.maxDistance.max}`)
  }

  if (config.minDistance >= config.maxDistance) {
    errors.push('Min distance must be less than max distance')
  }

  if (config.rolloff < limits.rolloff.min || config.rolloff > limits.rolloff.max) {
    errors.push(`Rolloff must be between ${limits.rolloff.min} and ${limits.rolloff.max}`)
  }

  if (config.doppler < limits.doppler.min || config.doppler > limits.doppler.max) {
    errors.push(`Doppler effect must be between ${limits.doppler.min} and ${limits.doppler.max}`)
  }

  // Warnings
  if (config.rolloff > 2) {
    warnings.push('High rolloff values may cause abrupt volume changes')
  }

  if (config.maxDistance - config.minDistance < 100) {
    warnings.push('Small distance range may cause sudden volume transitions')
  }

  return {
    valid: errors.length === 0,
    errors,
    warnings,
  }
}

/**
 * Validates audio configuration.
 */
export function validateAudioConfig(config: AudioConfig): AudioValidationResult {
  const errors: string[] = []
  const warnings: string[] = []

  // Name validation
  if (!config.name || config.name.trim().length === 0) {
    errors.push('Audio name is required')
  }

  // Volume validation
  if (config.volume < AUDIO_LIMITS.volume.min || config.volume > AUDIO_LIMITS.volume.max) {
    errors.push(`Volume must be between ${AUDIO_LIMITS.volume.min} and ${AUDIO_LIMITS.volume.max}`)
  }

  // Pitch validation
  if (config.pitch < AUDIO_LIMITS.pitch.min || config.pitch > AUDIO_LIMITS.pitch.max) {
    errors.push(`Pitch must be between ${AUDIO_LIMITS.pitch.min} and ${AUDIO_LIMITS.pitch.max}`)
  }

  // Pan validation
  if (config.pan < AUDIO_LIMITS.pan.min || config.pan > AUDIO_LIMITS.pan.max) {
    errors.push(`Pan must be between ${AUDIO_LIMITS.pan.min} and ${AUDIO_LIMITS.pan.max}`)
  }

  // Loop point validation
  if (config.loopEnd > 0 && config.loopStart >= config.loopEnd) {
    errors.push('Loop start must be before loop end')
  }

  // Fade validation
  if (config.fadeIn < AUDIO_LIMITS.fadeIn.min || config.fadeIn > AUDIO_LIMITS.fadeIn.max) {
    errors.push(`Fade in must be between ${AUDIO_LIMITS.fadeIn.min} and ${AUDIO_LIMITS.fadeIn.max} seconds`)
  }

  if (config.fadeOut < AUDIO_LIMITS.fadeOut.min || config.fadeOut > AUDIO_LIMITS.fadeOut.max) {
    errors.push(`Fade out must be between ${AUDIO_LIMITS.fadeOut.min} and ${AUDIO_LIMITS.fadeOut.max} seconds`)
  }

  // Variation validation
  if (config.volumeVariation < AUDIO_LIMITS.volumeVariation.min || config.volumeVariation > AUDIO_LIMITS.volumeVariation.max) {
    errors.push(`Volume variation must be between ${AUDIO_LIMITS.volumeVariation.min} and ${AUDIO_LIMITS.volumeVariation.max}`)
  }

  if (config.pitchVariation < AUDIO_LIMITS.pitchVariation.min || config.pitchVariation > AUDIO_LIMITS.pitchVariation.max) {
    errors.push(`Pitch variation must be between ${AUDIO_LIMITS.pitchVariation.min} and ${AUDIO_LIMITS.pitchVariation.max}`)
  }

  // Priority validation
  if (config.priority < AUDIO_LIMITS.priority.min || config.priority > AUDIO_LIMITS.priority.max) {
    errors.push(`Priority must be between ${AUDIO_LIMITS.priority.min} and ${AUDIO_LIMITS.priority.max}`)
  }

  // Instance validation
  if (config.maxInstances < AUDIO_LIMITS.maxInstances.min || config.maxInstances > AUDIO_LIMITS.maxInstances.max) {
    errors.push(`Max instances must be between ${AUDIO_LIMITS.maxInstances.min} and ${AUDIO_LIMITS.maxInstances.max}`)
  }

  // Cooldown validation
  if (config.cooldown < AUDIO_LIMITS.cooldown.min || config.cooldown > AUDIO_LIMITS.cooldown.max) {
    errors.push(`Cooldown must be between ${AUDIO_LIMITS.cooldown.min} and ${AUDIO_LIMITS.cooldown.max} seconds`)
  }

  // Spatial validation
  if (config.spatial?.enabled) {
    const spatialResult = validateSpatialConfig(config.spatial)
    errors.push(...spatialResult.errors.map((e) => `Spatial: ${e}`))
    warnings.push(...spatialResult.warnings.map((w) => `Spatial: ${w}`))
  }

  // Warnings
  if (config.volume === 0) {
    warnings.push('Volume is set to 0, audio will be silent')
  }

  if (config.volume < 0.1) {
    warnings.push('Very low volume may be inaudible')
  }

  if (config.pitch < 0.7 || config.pitch > 1.5) {
    warnings.push('Extreme pitch values may distort audio quality')
  }

  if (config.fadeIn + config.fadeOut > 10) {
    warnings.push('Long fade times may affect gameplay responsiveness')
  }

  if (config.volumeVariation + config.pitchVariation > 0.6) {
    warnings.push('High variation values may cause inconsistent audio')
  }

  if (config.cooldown > 1 && config.category === 'sfx') {
    warnings.push('High cooldown for SFX may cause missed sounds')
  }

  return {
    valid: errors.length === 0,
    errors,
    warnings,
  }
}

/**
 * Validates audio metadata.
 */
export function validateAudioMetadata(metadata: AudioMetadata): AudioValidationResult {
  const errors: string[] = []
  const warnings: string[] = []
  const limits = AUDIO_LIMITS.metadata

  if (metadata.duration < limits.duration.min || metadata.duration > limits.duration.max) {
    errors.push(`Duration must be between ${limits.duration.min} and ${limits.duration.max} seconds`)
  }

  if (metadata.sampleRate < limits.sampleRate.min || metadata.sampleRate > limits.sampleRate.max) {
    errors.push(`Sample rate must be between ${limits.sampleRate.min} and ${limits.sampleRate.max} Hz`)
  }

  if (metadata.channels < limits.channels.min || metadata.channels > limits.channels.max) {
    errors.push(`Channels must be between ${limits.channels.min} and ${limits.channels.max}`)
  }

  if (metadata.bitDepth < limits.bitDepth.min || metadata.bitDepth > limits.bitDepth.max) {
    errors.push(`Bit depth must be between ${limits.bitDepth.min} and ${limits.bitDepth.max}`)
  }

  if (metadata.fileSize < limits.fileSize.min || metadata.fileSize > limits.fileSize.max) {
    errors.push(`File size must be between ${limits.fileSize.min} and ${limits.fileSize.max} bytes`)
  }

  // Warnings
  if (metadata.duration > 300) {
    warnings.push('Long audio files may impact memory usage')
  }

  if (metadata.sampleRate > 48000) {
    warnings.push('High sample rates may not be supported on all devices')
  }

  if (metadata.fileSize > 10_000_000) {
    warnings.push('Large file sizes may affect loading times')
  }

  if (metadata.channels > 2) {
    warnings.push('Surround audio may not play correctly on stereo systems')
  }

  return {
    valid: errors.length === 0,
    errors,
    warnings,
  }
}

/**
 * Formats duration in seconds to a human-readable string.
 */
export function formatDuration(seconds: number): string {
  if (!isFinite(seconds) || seconds < 0) return '0:00'
  const mins = Math.floor(seconds / 60)
  const secs = Math.floor(seconds % 60)
  return `${mins}:${secs.toString().padStart(2, '0')}`
}

/**
 * Formats file size in bytes to a human-readable string.
 */
export function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 B'
  const k = 1024
  const sizes = ['B', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`
}

/**
 * Calculates effective volume with variation.
 */
export function getEffectiveVolumeRange(config: AudioConfig): { min: number; max: number } {
  const base = config.volume
  const variation = config.volumeVariation
  return {
    min: Math.max(0, base - variation),
    max: Math.min(1, base + variation),
  }
}

/**
 * Calculates effective pitch with variation.
 */
export function getEffectivePitchRange(config: AudioConfig): { min: number; max: number } {
  const base = config.pitch
  const variation = config.pitchVariation
  return {
    min: Math.max(0.5, base - variation),
    max: Math.min(2, base + variation),
  }
}
