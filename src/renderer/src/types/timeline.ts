/**
 * Timeline system type definitions.
 *
 * Defines interfaces for timeline-based event sequencing and animation.
 *
 * @module types/timeline
 */

/**
 * Track types available in the timeline.
 */
export type TrackType =
  | 'spawn'      // Enemy/boss spawn events
  | 'pattern'    // Bullet pattern triggers
  | 'audio'      // Audio playback events
  | 'vfx'        // Visual effect triggers
  | 'camera'     // Camera movements
  | 'property'   // Property animations
  | 'script'     // Custom script execution
  | 'marker'     // Timeline markers/labels

/**
 * Easing function types for interpolation.
 */
export type EasingType =
  | 'linear'
  | 'easeIn'
  | 'easeOut'
  | 'easeInOut'
  | 'easeInQuad'
  | 'easeOutQuad'
  | 'easeInOutQuad'
  | 'easeInCubic'
  | 'easeOutCubic'
  | 'easeInOutCubic'
  | 'easeInElastic'
  | 'easeOutElastic'
  | 'easeInOutElastic'
  | 'easeInBounce'
  | 'easeOutBounce'

/**
 * Keyframe value types.
 */
export type KeyframeValue = number | string | boolean | { x: number; y: number }

/**
 * A single keyframe on a track.
 */
export interface Keyframe {
  /** Unique keyframe identifier */
  id: string
  /** Time position in milliseconds */
  time: number
  /** Keyframe value */
  value: KeyframeValue
  /** Easing to next keyframe */
  easing: EasingType
  /** Optional label */
  label?: string
}

/**
 * Event action for event-based tracks.
 */
export interface TimelineEvent {
  /** Unique event identifier */
  id: string
  /** Time position in milliseconds */
  time: number
  /** Duration in milliseconds (0 for instant events) */
  duration: number
  /** Event type identifier */
  type: string
  /** Event-specific data */
  data: Record<string, unknown>
  /** Optional label */
  label?: string
  /** Whether event is enabled */
  enabled: boolean
}

/**
 * Spawn event data.
 */
export interface SpawnEventData {
  /** Entity type to spawn */
  entityType: 'enemy' | 'boss' | 'item'
  /** Entity ID reference */
  entityId: string
  /** Spawn position */
  position: { x: number; y: number }
  /** Spawn count */
  count: number
  /** Delay between spawns */
  spawnDelay: number
  /** Formation type */
  formation?: 'single' | 'line' | 'arc' | 'grid'
  /** Formation spacing */
  spacing?: number
}

/**
 * Pattern event data.
 */
export interface PatternEventData {
  /** Pattern ID reference */
  patternId: string
  /** Pattern position */
  position: { x: number; y: number }
  /** Whether to loop the pattern */
  loop: boolean
  /** Loop count (0 = infinite) */
  loopCount: number
  /** Speed multiplier */
  speedMultiplier: number
}

/**
 * Audio event data.
 */
export interface AudioEventData {
  /** Audio asset ID */
  audioId: string
  /** Volume (0-1) */
  volume: number
  /** Playback action */
  action: 'play' | 'stop' | 'pause' | 'fadeIn' | 'fadeOut'
  /** Fade duration in ms */
  fadeDuration?: number
}

/**
 * VFX event data.
 */
export interface VfxEventData {
  /** VFX ID reference */
  vfxId: string
  /** Effect position */
  position: { x: number; y: number }
  /** Scale multiplier */
  scale: number
  /** Whether to attach to entity */
  attachToEntity?: string
}

/**
 * Camera event data.
 */
export interface CameraEventData {
  /** Camera action */
  action: 'move' | 'shake' | 'zoom' | 'reset'
  /** Target position */
  position?: { x: number; y: number }
  /** Zoom level */
  zoom?: number
  /** Shake intensity */
  intensity?: number
  /** Shake duration */
  shakeDuration?: number
}

/**
 * Property animation data.
 */
export interface PropertyEventData {
  /** Target entity ID */
  targetId: string
  /** Property path to animate */
  propertyPath: string
  /** Start value */
  startValue: KeyframeValue
  /** End value */
  endValue: KeyframeValue
}

/**
 * Script event data.
 */
export interface ScriptEventData {
  /** Script node ID to execute */
  scriptId: string
  /** Script parameters */
  parameters: Record<string, unknown>
}

/**
 * A single track in the timeline.
 */
export interface Track {
  /** Unique track identifier */
  id: string
  /** Track display name */
  name: string
  /** Track type */
  type: TrackType
  /** Track color for UI */
  color: string
  /** Whether track is locked */
  locked: boolean
  /** Whether track is visible */
  visible: boolean
  /** Whether track is muted (events won't fire) */
  muted: boolean
  /** Track events */
  events: TimelineEvent[]
  /** Keyframes for property animation tracks */
  keyframes: Keyframe[]
  /** Target entity ID for property tracks */
  targetId?: string
  /** Target property for property tracks */
  targetProperty?: string
}

/**
 * Timeline marker for navigation.
 */
export interface TimelineMarker {
  /** Unique marker identifier */
  id: string
  /** Time position in milliseconds */
  time: number
  /** Marker label */
  label: string
  /** Marker color */
  color: string
}

/**
 * Complete timeline definition.
 */
export interface Timeline {
  /** Unique timeline identifier */
  id: string
  /** Timeline display name */
  name: string
  /** Timeline duration in milliseconds */
  duration: number
  /** Frames per second for playback */
  fps: number
  /** Whether timeline loops */
  loop: boolean
  /** Loop start time */
  loopStart: number
  /** Loop end time */
  loopEnd: number
  /** All tracks in the timeline */
  tracks: Track[]
  /** Navigation markers */
  markers: TimelineMarker[]
  /** Creation timestamp */
  createdAt: string
  /** Last modification timestamp */
  updatedAt: string
}

/**
 * Timeline playback state.
 */
export interface TimelinePlaybackState {
  /** Whether timeline is playing */
  isPlaying: boolean
  /** Whether timeline is paused */
  isPaused: boolean
  /** Current playback time in milliseconds */
  currentTime: number
  /** Playback speed multiplier */
  speed: number
  /** Whether to loop playback */
  looping: boolean
}

/**
 * Timeline selection state.
 */
export interface TimelineSelection {
  /** Selected track IDs */
  trackIds: string[]
  /** Selected event IDs */
  eventIds: string[]
  /** Selected keyframe IDs */
  keyframeIds: string[]
  /** Time range selection */
  timeRange?: { start: number; end: number }
}

/**
 * Timeline editor viewport state.
 */
export interface TimelineViewport {
  /** Visible time range start */
  startTime: number
  /** Visible time range end */
  endTime: number
  /** Pixels per millisecond (zoom level) */
  scale: number
  /** Vertical scroll offset */
  scrollY: number
}

/**
 * Snap settings for timeline editing.
 */
export interface TimelineSnapSettings {
  /** Whether snapping is enabled */
  enabled: boolean
  /** Snap to grid interval in milliseconds */
  gridInterval: number
  /** Snap to markers */
  snapToMarkers: boolean
  /** Snap to other events */
  snapToEvents: boolean
  /** Snap to keyframes */
  snapToKeyframes: boolean
}

/**
 * Creates a default timeline.
 */
export function createDefaultTimeline(name: string = 'New Timeline'): Timeline {
  return {
    id: crypto.randomUUID(),
    name,
    duration: 60000, // 1 minute default
    fps: 60,
    loop: false,
    loopStart: 0,
    loopEnd: 60000,
    tracks: [],
    markers: [],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  }
}

/**
 * Creates a default track.
 */
export function createDefaultTrack(
  name: string,
  type: TrackType,
  color?: string
): Track {
  const defaultColors: Record<TrackType, string> = {
    spawn: '#f38ba8',
    pattern: '#89b4fa',
    audio: '#a6e3a1',
    vfx: '#fab387',
    camera: '#cba6f7',
    property: '#f9e2af',
    script: '#94e2d5',
    marker: '#6c7086',
  }

  return {
    id: crypto.randomUUID(),
    name,
    type,
    color: color || defaultColors[type],
    locked: false,
    visible: true,
    muted: false,
    events: [],
    keyframes: [],
  }
}

/**
 * Creates a default timeline event.
 */
export function createDefaultEvent(
  type: string,
  time: number,
  data: Record<string, unknown> = {}
): TimelineEvent {
  return {
    id: crypto.randomUUID(),
    time,
    duration: 0,
    type,
    data,
    enabled: true,
  }
}

/**
 * Creates a default keyframe.
 */
export function createDefaultKeyframe(
  time: number,
  value: KeyframeValue
): Keyframe {
  return {
    id: crypto.randomUUID(),
    time,
    value,
    easing: 'linear',
  }
}

/**
 * Creates a default marker.
 */
export function createDefaultMarker(
  time: number,
  label: string
): TimelineMarker {
  return {
    id: crypto.randomUUID(),
    time,
    label,
    color: '#89b4fa',
  }
}

/**
 * Creates default playback state.
 */
export function createDefaultPlaybackState(): TimelinePlaybackState {
  return {
    isPlaying: false,
    isPaused: false,
    currentTime: 0,
    speed: 1,
    looping: false,
  }
}

/**
 * Creates default selection state.
 */
export function createDefaultSelection(): TimelineSelection {
  return {
    trackIds: [],
    eventIds: [],
    keyframeIds: [],
  }
}

/**
 * Creates default viewport state.
 */
export function createDefaultViewport(): TimelineViewport {
  return {
    startTime: 0,
    endTime: 10000, // 10 seconds visible
    scale: 0.1, // 0.1 pixels per ms = 100 pixels per second
    scrollY: 0,
  }
}

/**
 * Creates default snap settings.
 */
export function createDefaultSnapSettings(): TimelineSnapSettings {
  return {
    enabled: true,
    gridInterval: 100, // Snap to 100ms grid
    snapToMarkers: true,
    snapToEvents: true,
    snapToKeyframes: true,
  }
}

/**
 * Track type display info.
 */
export const TRACK_TYPE_INFO: Record<TrackType, { label: string; icon: string }> = {
  spawn: { label: 'Spawn', icon: '👾' },
  pattern: { label: 'Pattern', icon: '🎯' },
  audio: { label: 'Audio', icon: '🔊' },
  vfx: { label: 'VFX', icon: '✨' },
  camera: { label: 'Camera', icon: '📷' },
  property: { label: 'Property', icon: '📊' },
  script: { label: 'Script', icon: '📜' },
  marker: { label: 'Marker', icon: '🏷️' },
}
