/**
 * Audio type definitions for the bullet hell editor.
 *
 * Defines interfaces for audio assets including sound effects,
 * music tracks, and audio configuration.
 *
 * @module types/audio
 */

/**
 * Audio asset categories.
 */
export type AudioCategory = 'sfx' | 'music' | 'ambient' | 'ui' | 'voice'

/**
 * Audio file formats supported.
 */
export type AudioFormat = 'mp3' | 'wav' | 'ogg' | 'webm'

/**
 * Audio playback mode.
 */
export type PlaybackMode = 'once' | 'loop' | 'ping-pong'

/**
 * Audio fade type.
 */
export type FadeType = 'linear' | 'exponential' | 'logarithmic'

/**
 * Audio configuration for playback settings.
 */
export interface AudioConfig {
  /** Unique identifier */
  id: string
  /** Display name */
  name: string
  /** Audio category */
  category: AudioCategory
  /** Volume level (0-1) */
  volume: number
  /** Playback speed/pitch (0.5-2) */
  pitch: number
  /** Stereo pan (-1 to 1, 0 is center) */
  pan: number
  /** Playback mode */
  playbackMode: PlaybackMode
  /** Loop start point in seconds (for loop mode) */
  loopStart: number
  /** Loop end point in seconds (0 = end of file) */
  loopEnd: number
  /** Fade in duration in seconds */
  fadeIn: number
  /** Fade out duration in seconds */
  fadeOut: number
  /** Fade type */
  fadeType: FadeType
  /** Random volume variation (+/-) */
  volumeVariation: number
  /** Random pitch variation (+/-) */
  pitchVariation: number
  /** Priority (higher = more important, won't be culled) */
  priority: number
  /** Maximum simultaneous instances (0 = unlimited) */
  maxInstances: number
  /** Cooldown between plays in seconds */
  cooldown: number
  /** 3D audio settings */
  spatial: SpatialConfig | null
}

/**
 * 3D spatial audio configuration.
 */
export interface SpatialConfig {
  /** Enable 3D positioning */
  enabled: boolean
  /** Minimum distance for full volume */
  minDistance: number
  /** Maximum distance (sound inaudible beyond this) */
  maxDistance: number
  /** Rolloff factor (how quickly volume decreases with distance) */
  rolloff: number
  /** Doppler effect strength (0 = disabled) */
  doppler: number
}

/**
 * Creates default spatial configuration.
 */
export function createDefaultSpatialConfig(): SpatialConfig {
  return {
    enabled: false,
    minDistance: 10,
    maxDistance: 1000,
    rolloff: 1,
    doppler: 0,
  }
}

/**
 * Creates default audio configuration.
 */
export function createDefaultAudioConfig(id: string, category: AudioCategory = 'sfx'): AudioConfig {
  return {
    id,
    name: 'New Audio',
    category,
    volume: 1,
    pitch: 1,
    pan: 0,
    playbackMode: 'once',
    loopStart: 0,
    loopEnd: 0,
    fadeIn: 0,
    fadeOut: 0,
    fadeType: 'linear',
    volumeVariation: 0,
    pitchVariation: 0,
    priority: 5,
    maxInstances: 0,
    cooldown: 0,
    spatial: null,
  }
}

/**
 * Audio asset metadata.
 */
export interface AudioMetadata {
  /** Duration in seconds */
  duration: number
  /** Sample rate in Hz */
  sampleRate: number
  /** Number of channels (1 = mono, 2 = stereo) */
  channels: number
  /** Bit depth */
  bitDepth: number
  /** File size in bytes */
  fileSize: number
  /** File format */
  format: AudioFormat
}

/**
 * Creates default audio metadata.
 */
export function createDefaultAudioMetadata(): AudioMetadata {
  return {
    duration: 0,
    sampleRate: 44100,
    channels: 2,
    bitDepth: 16,
    fileSize: 0,
    format: 'mp3',
  }
}

/**
 * Audio asset entity.
 */
export interface AudioAsset {
  /** Unique identifier */
  id: string
  /** Project this audio belongs to */
  projectId: string
  /** Display name */
  name: string
  /** Audio category */
  category: AudioCategory
  /** File path or data URL */
  source: string
  /** Audio configuration */
  config: AudioConfig
  /** File metadata */
  metadata: AudioMetadata
  /** Tags for organization */
  tags: string[]
  /** Whether this is a placeholder (no actual file) */
  isPlaceholder: boolean
  /** Creation timestamp */
  createdAt: number
  /** Last update timestamp */
  updatedAt: number
}

/**
 * Audio validation result.
 */
export interface AudioValidationResult {
  /** Whether configuration is valid */
  valid: boolean
  /** List of validation errors */
  errors: string[]
  /** List of validation warnings */
  warnings: string[]
}

/**
 * Audio group for organizing related sounds.
 */
export interface AudioGroup {
  /** Unique identifier */
  id: string
  /** Group name */
  name: string
  /** Group volume multiplier */
  volume: number
  /** Muted state */
  muted: boolean
  /** Audio IDs in this group */
  audioIds: string[]
}

/**
 * Creates default audio group.
 */
export function createDefaultAudioGroup(id: string, name: string): AudioGroup {
  return {
    id,
    name,
    volume: 1,
    muted: false,
    audioIds: [],
  }
}

/**
 * Audio preset for quick creation.
 */
export interface AudioPreset {
  /** Preset name */
  name: string
  /** Description */
  description: string
  /** Category */
  category: AudioCategory
  /** Configuration overrides */
  config: Partial<AudioConfig>
}

/**
 * Built-in audio presets.
 */
export const AUDIO_PRESETS: AudioPreset[] = [
  {
    name: 'Bullet Fire',
    description: 'Short, punchy sound effect for bullets',
    category: 'sfx',
    config: {
      volume: 0.7,
      pitchVariation: 0.1,
      maxInstances: 5,
      cooldown: 0.05,
      priority: 3,
    },
  },
  {
    name: 'Explosion',
    description: 'Impact sound with slight fade',
    category: 'sfx',
    config: {
      volume: 0.9,
      fadeOut: 0.1,
      pitchVariation: 0.15,
      maxInstances: 3,
      priority: 7,
    },
  },
  {
    name: 'Enemy Hit',
    description: 'Quick hit confirmation sound',
    category: 'sfx',
    config: {
      volume: 0.6,
      pitchVariation: 0.2,
      maxInstances: 8,
      cooldown: 0.02,
      priority: 2,
    },
  },
  {
    name: 'Player Death',
    description: 'Dramatic player death sound',
    category: 'sfx',
    config: {
      volume: 1,
      fadeOut: 0.5,
      priority: 10,
      maxInstances: 1,
    },
  },
  {
    name: 'Power Up',
    description: 'Rewarding power-up collection sound',
    category: 'sfx',
    config: {
      volume: 0.8,
      pitch: 1.1,
      fadeIn: 0.02,
      priority: 6,
    },
  },
  {
    name: 'Background Music',
    description: 'Looping background music track',
    category: 'music',
    config: {
      volume: 0.5,
      playbackMode: 'loop',
      fadeIn: 1,
      fadeOut: 1,
      priority: 1,
      maxInstances: 1,
    },
  },
  {
    name: 'Boss Music',
    description: 'Intense boss battle music',
    category: 'music',
    config: {
      volume: 0.6,
      playbackMode: 'loop',
      fadeIn: 0.5,
      fadeOut: 0.5,
      priority: 2,
      maxInstances: 1,
    },
  },
  {
    name: 'Ambient Loop',
    description: 'Seamless ambient background sound',
    category: 'ambient',
    config: {
      volume: 0.3,
      playbackMode: 'loop',
      fadeIn: 2,
      fadeOut: 2,
      priority: 0,
      maxInstances: 1,
    },
  },
  {
    name: 'UI Click',
    description: 'Snappy button click sound',
    category: 'ui',
    config: {
      volume: 0.5,
      maxInstances: 1,
      cooldown: 0.1,
      priority: 8,
    },
  },
  {
    name: 'UI Hover',
    description: 'Subtle hover feedback sound',
    category: 'ui',
    config: {
      volume: 0.3,
      pitch: 1.2,
      maxInstances: 1,
      cooldown: 0.05,
      priority: 4,
    },
  },
]

/**
 * Category display information.
 */
export const AUDIO_CATEGORY_INFO: Record<AudioCategory, { label: string; icon: string; color: string }> = {
  sfx: { label: 'Sound Effects', icon: '💥', color: '#f9e2af' },
  music: { label: 'Music', icon: '🎵', color: '#89b4fa' },
  ambient: { label: 'Ambient', icon: '🌊', color: '#94e2d5' },
  ui: { label: 'UI Sounds', icon: '🔔', color: '#cba6f7' },
  voice: { label: 'Voice', icon: '🗣️', color: '#fab387' },
}
