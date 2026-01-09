/**
 * Preview controls component.
 *
 * Provides playback controls (play, pause, stop, step), speed selection,
 * and debug overlay toggles for the game preview.
 *
 * @module components/PreviewControls
 */

import { type CSSProperties } from 'react'
import type { PlaybackState, SpeedPreset, DebugOverlayOptions } from '../types/preview'
import { colors } from '../theme/colors'

/**
 * Props for the PreviewControls component.
 */
export interface PreviewControlsProps {
  /** Current playback state (playing, paused, stopped, stepping) */
  playbackState: PlaybackState
  /** Current playback speed multiplier */
  speed: SpeedPreset
  /** Debug overlay display options */
  debugOptions: DebugOverlayOptions
  /** Whether the player is invincible (god mode) */
  invincibleMode: boolean
  /** Whether to show the player entity */
  showPlayer: boolean
  /** Callback to start playback */
  onPlay: () => void
  /** Callback to pause playback */
  onPause: () => void
  /** Callback to stop and reset playback */
  onStop: () => void
  /** Callback to advance one frame */
  onStep: () => void
  /** Callback when speed changes */
  onSpeedChange: (speed: SpeedPreset) => void
  /** Callback when debug option toggles */
  onDebugOptionChange: (option: keyof DebugOverlayOptions, value: boolean) => void
  /** Callback to toggle invincibility */
  onToggleInvincible: () => void
  /** Callback to toggle player visibility */
  onTogglePlayer: () => void
}

const styles: Record<string, CSSProperties> = {
  container: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
  },
  transport: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
  },
  transportButton: {
    width: '32px',
    height: '32px',
    borderRadius: '6px',
    backgroundColor: colors.surface0,
    border: 'none',
    color: colors.text,
    fontSize: '12px',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    transition: 'all 0.15s ease',
  },
  playButton: {
    width: '40px',
    height: '32px',
    backgroundColor: colors.green,
    color: colors.crust,
  },
  pauseButton: {
    backgroundColor: colors.yellow,
    color: colors.crust,
  },
  speedButtons: {
    display: 'flex',
    gap: '2px',
    marginLeft: 'auto',
  },
  speedButton: {
    padding: '4px 8px',
    backgroundColor: colors.surface0,
    border: 'none',
    borderRadius: '4px',
    color: colors.subtext0,
    fontSize: '10px',
    cursor: 'pointer',
  },
  speedButtonActive: {
    backgroundColor: colors.blue,
    color: colors.crust,
  },
  toggleRow: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '4px',
  },
  toggleButton: {
    padding: '4px 8px',
    backgroundColor: colors.surface0,
    border: 'none',
    borderRadius: '4px',
    color: colors.subtext0,
    fontSize: '10px',
    cursor: 'pointer',
    transition: 'all 0.1s ease',
  },
  toggleButtonActive: {
    backgroundColor: colors.blue,
    color: colors.crust,
  },
}

const SPEED_OPTIONS: SpeedPreset[] = [0.25, 0.5, 1, 2, 4]

const DEBUG_OPTIONS: { key: keyof DebugOverlayOptions; label: string; icon: string }[] = [
  { key: 'showHitboxes', label: 'Hitboxes', icon: '◯' },
  { key: 'showTrajectories', label: 'Trajectories', icon: '→' },
  { key: 'showSpawnPoints', label: 'Spawn Points', icon: '+' },
  { key: 'showGrid', label: 'Grid', icon: '#' },
  { key: 'showFps', label: 'FPS', icon: '⏱' },
  { key: 'showEntityCount', label: 'Entities', icon: '●' },
  { key: 'showPatternTiming', label: 'Timing', icon: '⏲' },
  { key: 'showDangerZones', label: 'Danger', icon: '!' },
]

function getStatusColor(state: PlaybackState): string {
  switch (state) {
    case 'playing':
      return colors.green
    case 'paused':
      return colors.yellow
    case 'stepping':
      return colors.blue
    default:
      return colors.overlay0
  }
}

function getStatusText(state: PlaybackState): string {
  switch (state) {
    case 'playing':
      return 'Playing'
    case 'paused':
      return 'Paused'
    case 'stepping':
      return 'Stepping'
    default:
      return 'Stopped'
  }
}

export function PreviewControls({
  playbackState,
  speed,
  debugOptions,
  invincibleMode,
  showPlayer,
  onPlay,
  onPause,
  onStop,
  onStep,
  onSpeedChange,
  onDebugOptionChange,
  onToggleInvincible,
  onTogglePlayer,
}: PreviewControlsProps) {
  const isPlaying = playbackState === 'playing'

  return (
    <div data-testid="preview-controls" style={styles.container}>
      {/* Transport + Speed */}
      <div style={styles.transport}>
        <button type="button" style={styles.transportButton} onClick={onStop} title="Stop">⏹</button>
        <button
          type="button"
          style={{ ...styles.transportButton, ...styles.playButton, ...(isPlaying ? styles.pauseButton : {}) }}
          onClick={isPlaying ? onPause : onPlay}
          title={isPlaying ? 'Pause' : 'Play'}
        >
          {isPlaying ? '❚❚' : '▶'}
        </button>
        <button type="button" style={styles.transportButton} onClick={onStep} title="Step">⏭</button>
        <div style={styles.speedButtons}>
          {SPEED_OPTIONS.map((s) => (
            <button
              key={s}
              type="button"
              style={{ ...styles.speedButton, ...(speed === s ? styles.speedButtonActive : {}) }}
              onClick={() => onSpeedChange(s)}
            >
              {s}x
            </button>
          ))}
        </div>
      </div>

      {/* Debug toggles */}
      <div style={styles.toggleRow}>
        <button
          type="button"
          style={{ ...styles.toggleButton, ...(invincibleMode ? styles.toggleButtonActive : {}) }}
          onClick={onToggleInvincible}
        >
          🛡 God
        </button>
        <button
          type="button"
          style={{ ...styles.toggleButton, ...(!showPlayer ? styles.toggleButtonActive : {}) }}
          onClick={onTogglePlayer}
        >
          👻 Hide
        </button>
        {DEBUG_OPTIONS.slice(0, 4).map((option) => (
          <button
            key={option.key}
            type="button"
            style={{ ...styles.toggleButton, ...(debugOptions[option.key] ? styles.toggleButtonActive : {}) }}
            onClick={() => onDebugOptionChange(option.key, !debugOptions[option.key])}
          >
            {option.label}
          </button>
        ))}
      </div>
    </div>
  )
}

export default PreviewControls
