/**
 * Audio validation utility tests.
 *
 * @module tests/unit/utils/audioValidation
 */

import { describe, it, expect } from 'vitest'
import {
  AUDIO_LIMITS,
  clampAudioConfig,
  clampAudioMetadata,
  clampSpatialConfig,
  validateAudioConfig,
  validateAudioMetadata,
  validateSpatialConfig,
  formatDuration,
  formatFileSize,
  getEffectiveVolumeRange,
  getEffectivePitchRange,
} from '../../../src/renderer/src/utils/audioValidation'
import { createDefaultAudioConfig, createDefaultSpatialConfig, createDefaultAudioMetadata } from '../../../src/renderer/src/types/audio'

describe('audioValidation', () => {
  describe('clampSpatialConfig', () => {
    it('should return valid config unchanged', () => {
      const config = createDefaultSpatialConfig()
      const result = clampSpatialConfig(config)
      expect(result).toEqual(config)
    })

    it('should clamp minDistance to valid range', () => {
      const config = { ...createDefaultSpatialConfig(), minDistance: -100 }
      const result = clampSpatialConfig(config)
      expect(result.minDistance).toBe(0)
    })

    it('should clamp maxDistance to valid range', () => {
      const config = { ...createDefaultSpatialConfig(), maxDistance: 20000 }
      const result = clampSpatialConfig(config)
      expect(result.maxDistance).toBe(10000)
    })

    it('should clamp rolloff to valid range', () => {
      const config = { ...createDefaultSpatialConfig(), rolloff: 10 }
      const result = clampSpatialConfig(config)
      expect(result.rolloff).toBe(5)
    })

    it('should clamp doppler to valid range', () => {
      const config = { ...createDefaultSpatialConfig(), doppler: -1 }
      const result = clampSpatialConfig(config)
      expect(result.doppler).toBe(0)
    })
  })

  describe('clampAudioConfig', () => {
    it('should return valid config unchanged', () => {
      const config = createDefaultAudioConfig('test-id', 'sfx')
      const result = clampAudioConfig(config)
      expect(result.volume).toBe(config.volume)
      expect(result.pitch).toBe(config.pitch)
    })

    it('should clamp volume to valid range', () => {
      const config = { ...createDefaultAudioConfig('test-id'), volume: 1.5 }
      const result = clampAudioConfig(config)
      expect(result.volume).toBe(1)
    })

    it('should clamp negative volume to 0', () => {
      const config = { ...createDefaultAudioConfig('test-id'), volume: -0.5 }
      const result = clampAudioConfig(config)
      expect(result.volume).toBe(0)
    })

    it('should clamp pitch to valid range', () => {
      const config = { ...createDefaultAudioConfig('test-id'), pitch: 3 }
      const result = clampAudioConfig(config)
      expect(result.pitch).toBe(2)
    })

    it('should clamp low pitch to minimum', () => {
      const config = { ...createDefaultAudioConfig('test-id'), pitch: 0.1 }
      const result = clampAudioConfig(config)
      expect(result.pitch).toBe(0.5)
    })

    it('should clamp pan to valid range', () => {
      const config = { ...createDefaultAudioConfig('test-id'), pan: 2 }
      const result = clampAudioConfig(config)
      expect(result.pan).toBe(1)
    })

    it('should clamp fadeIn to valid range', () => {
      const config = { ...createDefaultAudioConfig('test-id'), fadeIn: 50 }
      const result = clampAudioConfig(config)
      expect(result.fadeIn).toBe(30)
    })

    it('should clamp fadeOut to valid range', () => {
      const config = { ...createDefaultAudioConfig('test-id'), fadeOut: -5 }
      const result = clampAudioConfig(config)
      expect(result.fadeOut).toBe(0)
    })

    it('should clamp volumeVariation to valid range', () => {
      const config = { ...createDefaultAudioConfig('test-id'), volumeVariation: 1 }
      const result = clampAudioConfig(config)
      expect(result.volumeVariation).toBe(0.5)
    })

    it('should clamp pitchVariation to valid range', () => {
      const config = { ...createDefaultAudioConfig('test-id'), pitchVariation: 0.8 }
      const result = clampAudioConfig(config)
      expect(result.pitchVariation).toBe(0.5)
    })

    it('should clamp priority to valid range', () => {
      const config = { ...createDefaultAudioConfig('test-id'), priority: 15 }
      const result = clampAudioConfig(config)
      expect(result.priority).toBe(10)
    })

    it('should clamp maxInstances to valid range', () => {
      const config = { ...createDefaultAudioConfig('test-id'), maxInstances: 200 }
      const result = clampAudioConfig(config)
      expect(result.maxInstances).toBe(100)
    })

    it('should clamp cooldown to valid range', () => {
      const config = { ...createDefaultAudioConfig('test-id'), cooldown: 100 }
      const result = clampAudioConfig(config)
      expect(result.cooldown).toBe(60)
    })

    it('should clamp spatial config when present', () => {
      const config = {
        ...createDefaultAudioConfig('test-id'),
        spatial: { ...createDefaultSpatialConfig(), rolloff: 10 },
      }
      const result = clampAudioConfig(config)
      expect(result.spatial?.rolloff).toBe(5)
    })

    it('should preserve null spatial config', () => {
      const config = { ...createDefaultAudioConfig('test-id'), spatial: null }
      const result = clampAudioConfig(config)
      expect(result.spatial).toBeNull()
    })
  })

  describe('clampAudioMetadata', () => {
    it('should return valid metadata unchanged', () => {
      const metadata = createDefaultAudioMetadata()
      const result = clampAudioMetadata(metadata)
      expect(result).toEqual(metadata)
    })

    it('should clamp duration to valid range', () => {
      const metadata = { ...createDefaultAudioMetadata(), duration: 50000 }
      const result = clampAudioMetadata(metadata)
      expect(result.duration).toBe(36000)
    })

    it('should clamp sampleRate to valid range', () => {
      const metadata = { ...createDefaultAudioMetadata(), sampleRate: 500000 }
      const result = clampAudioMetadata(metadata)
      expect(result.sampleRate).toBe(192000)
    })

    it('should clamp channels to valid range', () => {
      const metadata = { ...createDefaultAudioMetadata(), channels: 16 }
      const result = clampAudioMetadata(metadata)
      expect(result.channels).toBe(8)
    })

    it('should clamp bitDepth to valid range', () => {
      const metadata = { ...createDefaultAudioMetadata(), bitDepth: 64 }
      const result = clampAudioMetadata(metadata)
      expect(result.bitDepth).toBe(32)
    })
  })

  describe('validateSpatialConfig', () => {
    it('should validate valid config', () => {
      const config = createDefaultSpatialConfig()
      const result = validateSpatialConfig(config)
      expect(result.valid).toBe(true)
      expect(result.errors).toHaveLength(0)
    })

    it('should detect invalid minDistance', () => {
      const config = { ...createDefaultSpatialConfig(), minDistance: -100 }
      const result = validateSpatialConfig(config)
      expect(result.valid).toBe(false)
      expect(result.errors.some((e) => e.includes('Min distance'))).toBe(true)
    })

    it('should detect invalid maxDistance', () => {
      const config = { ...createDefaultSpatialConfig(), maxDistance: 20000 }
      const result = validateSpatialConfig(config)
      expect(result.valid).toBe(false)
      expect(result.errors.some((e) => e.includes('Max distance'))).toBe(true)
    })

    it('should detect minDistance >= maxDistance', () => {
      const config = { ...createDefaultSpatialConfig(), minDistance: 500, maxDistance: 100 }
      const result = validateSpatialConfig(config)
      expect(result.valid).toBe(false)
      expect(result.errors.some((e) => e.includes('less than'))).toBe(true)
    })

    it('should detect invalid rolloff', () => {
      const config = { ...createDefaultSpatialConfig(), rolloff: 10 }
      const result = validateSpatialConfig(config)
      expect(result.valid).toBe(false)
    })

    it('should detect invalid doppler', () => {
      const config = { ...createDefaultSpatialConfig(), doppler: -1 }
      const result = validateSpatialConfig(config)
      expect(result.valid).toBe(false)
    })

    it('should warn about high rolloff', () => {
      const config = { ...createDefaultSpatialConfig(), rolloff: 2.5 }
      const result = validateSpatialConfig(config)
      expect(result.warnings.some((w) => w.includes('rolloff'))).toBe(true)
    })

    it('should warn about small distance range', () => {
      const config = { ...createDefaultSpatialConfig(), minDistance: 100, maxDistance: 150 }
      const result = validateSpatialConfig(config)
      expect(result.warnings.some((w) => w.includes('distance range'))).toBe(true)
    })
  })

  describe('validateAudioConfig', () => {
    it('should validate valid config', () => {
      const config = createDefaultAudioConfig('test-id', 'sfx')
      const result = validateAudioConfig(config)
      expect(result.valid).toBe(true)
      expect(result.errors).toHaveLength(0)
    })

    it('should detect empty name', () => {
      const config = { ...createDefaultAudioConfig('test-id'), name: '' }
      const result = validateAudioConfig(config)
      expect(result.valid).toBe(false)
      expect(result.errors.some((e) => e.includes('name'))).toBe(true)
    })

    it('should detect whitespace-only name', () => {
      const config = { ...createDefaultAudioConfig('test-id'), name: '   ' }
      const result = validateAudioConfig(config)
      expect(result.valid).toBe(false)
    })

    it('should detect invalid volume', () => {
      const config = { ...createDefaultAudioConfig('test-id'), volume: 1.5 }
      const result = validateAudioConfig(config)
      expect(result.valid).toBe(false)
      expect(result.errors.some((e) => e.includes('Volume'))).toBe(true)
    })

    it('should detect invalid pitch', () => {
      const config = { ...createDefaultAudioConfig('test-id'), pitch: 0.1 }
      const result = validateAudioConfig(config)
      expect(result.valid).toBe(false)
      expect(result.errors.some((e) => e.includes('Pitch'))).toBe(true)
    })

    it('should detect invalid pan', () => {
      const config = { ...createDefaultAudioConfig('test-id'), pan: 2 }
      const result = validateAudioConfig(config)
      expect(result.valid).toBe(false)
      expect(result.errors.some((e) => e.includes('Pan'))).toBe(true)
    })

    it('should detect invalid loop points', () => {
      const config = { ...createDefaultAudioConfig('test-id'), loopStart: 10, loopEnd: 5 }
      const result = validateAudioConfig(config)
      expect(result.valid).toBe(false)
      expect(result.errors.some((e) => e.includes('Loop start'))).toBe(true)
    })

    it('should allow loopEnd of 0', () => {
      const config = { ...createDefaultAudioConfig('test-id'), loopStart: 5, loopEnd: 0 }
      const result = validateAudioConfig(config)
      expect(result.errors.some((e) => e.includes('Loop start'))).toBe(false)
    })

    it('should detect invalid fadeIn', () => {
      const config = { ...createDefaultAudioConfig('test-id'), fadeIn: 50 }
      const result = validateAudioConfig(config)
      expect(result.valid).toBe(false)
    })

    it('should detect invalid fadeOut', () => {
      const config = { ...createDefaultAudioConfig('test-id'), fadeOut: -5 }
      const result = validateAudioConfig(config)
      expect(result.valid).toBe(false)
    })

    it('should validate spatial config when enabled', () => {
      const config = {
        ...createDefaultAudioConfig('test-id'),
        spatial: { ...createDefaultSpatialConfig(), enabled: true, minDistance: 500, maxDistance: 100 },
      }
      const result = validateAudioConfig(config)
      expect(result.valid).toBe(false)
      expect(result.errors.some((e) => e.includes('Spatial'))).toBe(true)
    })

    it('should skip spatial validation when disabled', () => {
      const config = {
        ...createDefaultAudioConfig('test-id'),
        spatial: { ...createDefaultSpatialConfig(), enabled: false, minDistance: 500, maxDistance: 100 },
      }
      const result = validateAudioConfig(config)
      expect(result.errors.some((e) => e.includes('Spatial'))).toBe(false)
    })

    it('should warn about zero volume', () => {
      const config = { ...createDefaultAudioConfig('test-id'), volume: 0 }
      const result = validateAudioConfig(config)
      expect(result.warnings.some((w) => w.includes('silent'))).toBe(true)
    })

    it('should warn about very low volume', () => {
      const config = { ...createDefaultAudioConfig('test-id'), volume: 0.05 }
      const result = validateAudioConfig(config)
      expect(result.warnings.some((w) => w.includes('inaudible'))).toBe(true)
    })

    it('should warn about extreme pitch', () => {
      const config = { ...createDefaultAudioConfig('test-id'), pitch: 0.6 }
      const result = validateAudioConfig(config)
      expect(result.warnings.some((w) => w.includes('pitch'))).toBe(true)
    })

    it('should warn about long fades', () => {
      const config = { ...createDefaultAudioConfig('test-id'), fadeIn: 6, fadeOut: 6 }
      const result = validateAudioConfig(config)
      expect(result.warnings.some((w) => w.includes('fade'))).toBe(true)
    })

    it('should warn about high variation', () => {
      const config = { ...createDefaultAudioConfig('test-id'), volumeVariation: 0.4, pitchVariation: 0.3 }
      const result = validateAudioConfig(config)
      expect(result.warnings.some((w) => w.includes('variation'))).toBe(true)
    })
  })

  describe('validateAudioMetadata', () => {
    it('should validate valid metadata', () => {
      const metadata = createDefaultAudioMetadata()
      const result = validateAudioMetadata(metadata)
      expect(result.valid).toBe(true)
    })

    it('should detect invalid duration', () => {
      const metadata = { ...createDefaultAudioMetadata(), duration: -5 }
      const result = validateAudioMetadata(metadata)
      expect(result.valid).toBe(false)
    })

    it('should detect invalid sampleRate', () => {
      const metadata = { ...createDefaultAudioMetadata(), sampleRate: 500000 }
      const result = validateAudioMetadata(metadata)
      expect(result.valid).toBe(false)
    })

    it('should detect invalid channels', () => {
      const metadata = { ...createDefaultAudioMetadata(), channels: 0 }
      const result = validateAudioMetadata(metadata)
      expect(result.valid).toBe(false)
    })

    it('should detect invalid bitDepth', () => {
      const metadata = { ...createDefaultAudioMetadata(), bitDepth: 64 }
      const result = validateAudioMetadata(metadata)
      expect(result.valid).toBe(false)
    })

    it('should warn about long duration', () => {
      const metadata = { ...createDefaultAudioMetadata(), duration: 600 }
      const result = validateAudioMetadata(metadata)
      expect(result.warnings.some((w) => w.includes('memory'))).toBe(true)
    })

    it('should warn about high sample rate', () => {
      const metadata = { ...createDefaultAudioMetadata(), sampleRate: 96000 }
      const result = validateAudioMetadata(metadata)
      expect(result.warnings.some((w) => w.includes('sample rate'))).toBe(true)
    })

    it('should warn about large file size', () => {
      const metadata = { ...createDefaultAudioMetadata(), fileSize: 20_000_000 }
      const result = validateAudioMetadata(metadata)
      expect(result.warnings.some((w) => w.includes('file size'))).toBe(true)
    })

    it('should warn about surround audio', () => {
      const metadata = { ...createDefaultAudioMetadata(), channels: 6 }
      const result = validateAudioMetadata(metadata)
      expect(result.warnings.some((w) => w.includes('Surround'))).toBe(true)
    })
  })

  describe('formatDuration', () => {
    it('should format 0 seconds', () => {
      expect(formatDuration(0)).toBe('0:00')
    })

    it('should format seconds only', () => {
      expect(formatDuration(45)).toBe('0:45')
    })

    it('should format minutes and seconds', () => {
      expect(formatDuration(125)).toBe('2:05')
    })

    it('should handle negative values', () => {
      expect(formatDuration(-10)).toBe('0:00')
    })

    it('should handle non-finite values', () => {
      expect(formatDuration(Infinity)).toBe('0:00')
      expect(formatDuration(NaN)).toBe('0:00')
    })

    it('should pad seconds with leading zero', () => {
      expect(formatDuration(63)).toBe('1:03')
    })
  })

  describe('formatFileSize', () => {
    it('should format 0 bytes', () => {
      expect(formatFileSize(0)).toBe('0 B')
    })

    it('should format bytes', () => {
      expect(formatFileSize(500)).toBe('500 B')
    })

    it('should format kilobytes', () => {
      expect(formatFileSize(1024)).toBe('1 KB')
    })

    it('should format megabytes', () => {
      expect(formatFileSize(1048576)).toBe('1 MB')
    })

    it('should format with decimal', () => {
      expect(formatFileSize(1536)).toBe('1.5 KB')
    })
  })

  describe('getEffectiveVolumeRange', () => {
    it('should return range based on variation', () => {
      const config = { ...createDefaultAudioConfig('test-id'), volume: 0.8, volumeVariation: 0.1 }
      const range = getEffectiveVolumeRange(config)
      expect(range.min).toBeCloseTo(0.7)
      expect(range.max).toBeCloseTo(0.9)
    })

    it('should clamp min to 0', () => {
      const config = { ...createDefaultAudioConfig('test-id'), volume: 0.05, volumeVariation: 0.1 }
      const range = getEffectiveVolumeRange(config)
      expect(range.min).toBe(0)
    })

    it('should clamp max to 1', () => {
      const config = { ...createDefaultAudioConfig('test-id'), volume: 0.95, volumeVariation: 0.1 }
      const range = getEffectiveVolumeRange(config)
      expect(range.max).toBe(1)
    })

    it('should return same value when no variation', () => {
      const config = { ...createDefaultAudioConfig('test-id'), volume: 0.5, volumeVariation: 0 }
      const range = getEffectiveVolumeRange(config)
      expect(range.min).toBe(0.5)
      expect(range.max).toBe(0.5)
    })
  })

  describe('getEffectivePitchRange', () => {
    it('should return range based on variation', () => {
      const config = { ...createDefaultAudioConfig('test-id'), pitch: 1, pitchVariation: 0.2 }
      const range = getEffectivePitchRange(config)
      expect(range.min).toBe(0.8)
      expect(range.max).toBe(1.2)
    })

    it('should clamp min to 0.5', () => {
      const config = { ...createDefaultAudioConfig('test-id'), pitch: 0.6, pitchVariation: 0.2 }
      const range = getEffectivePitchRange(config)
      expect(range.min).toBe(0.5)
    })

    it('should clamp max to 2', () => {
      const config = { ...createDefaultAudioConfig('test-id'), pitch: 1.9, pitchVariation: 0.2 }
      const range = getEffectivePitchRange(config)
      expect(range.max).toBe(2)
    })

    it('should return same value when no variation', () => {
      const config = { ...createDefaultAudioConfig('test-id'), pitch: 1.5, pitchVariation: 0 }
      const range = getEffectivePitchRange(config)
      expect(range.min).toBe(1.5)
      expect(range.max).toBe(1.5)
    })
  })

  describe('AUDIO_LIMITS', () => {
    it('should have valid volume limits', () => {
      expect(AUDIO_LIMITS.volume.min).toBe(0)
      expect(AUDIO_LIMITS.volume.max).toBe(1)
    })

    it('should have valid pitch limits', () => {
      expect(AUDIO_LIMITS.pitch.min).toBe(0.5)
      expect(AUDIO_LIMITS.pitch.max).toBe(2)
    })

    it('should have valid pan limits', () => {
      expect(AUDIO_LIMITS.pan.min).toBe(-1)
      expect(AUDIO_LIMITS.pan.max).toBe(1)
    })

    it('should have spatial limits', () => {
      expect(AUDIO_LIMITS.spatial).toBeDefined()
      expect(AUDIO_LIMITS.spatial.minDistance).toBeDefined()
      expect(AUDIO_LIMITS.spatial.maxDistance).toBeDefined()
    })

    it('should have metadata limits', () => {
      expect(AUDIO_LIMITS.metadata).toBeDefined()
      expect(AUDIO_LIMITS.metadata.duration).toBeDefined()
      expect(AUDIO_LIMITS.metadata.sampleRate).toBeDefined()
    })
  })
})
