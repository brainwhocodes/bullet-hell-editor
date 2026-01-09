/**
 * Timeline playback controls component.
 *
 * Provides play/pause, stop, loop, speed, and time navigation controls.
 *
 * @module components/TimelineControls
 */

import { useState, useCallback, useRef, type CSSProperties } from 'react'
import type { TimelinePlaybackState, TimelineSnapSettings } from '../types/timeline'

export interface TimelineControlsProps {
  playbackState: TimelinePlaybackState
  duration: number
  snapSettings: TimelineSnapSettings
  onPlay: () => void
  onPause: () => void
  onStop: () => void
  onSeek: (time: number) => void
  onSpeedChange: (speed: number) => void
  onLoopToggle: () => void
  onSnapSettingsChange: (settings: Partial<TimelineSnapSettings>) => void
}

const styles: Record<string, CSSProperties> = {
  container: {
    height: '48px',
    backgroundColor: '#181825',
    borderBottom: '1px solid #313244',
    display: 'flex',
    alignItems: 'center',
    padding: '0 16px',
    gap: '16px',
  },
  transportSection: {
    display: 'flex',
    alignItems: 'center',
    gap: '4px',
  },
  transportButton: {
    width: '32px',
    height: '32px',
    backgroundColor: '#1e1e2e',
    border: '1px solid #313244',
    borderRadius: '4px',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '14px',
    color: '#cdd6f4',
    transition: 'all 0.1s',
  },
  transportButtonActive: {
    backgroundColor: '#89b4fa',
    color: '#1e1e2e',
    borderColor: '#89b4fa',
  },
  timeDisplay: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    backgroundColor: '#1e1e2e',
    padding: '4px 12px',
    borderRadius: '4px',
    border: '1px solid #313244',
  },
  timeInput: {
    backgroundColor: 'transparent',
    border: 'none',
    color: '#cdd6f4',
    fontSize: '14px',
    fontFamily: 'monospace',
    width: '80px',
    textAlign: 'center' as const,
    outline: 'none',
  },
  timeSeparator: {
    color: '#6c7086',
    fontSize: '14px',
  },
  timeDuration: {
    color: '#6c7086',
    fontSize: '14px',
    fontFamily: 'monospace',
  },
  speedSection: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  },
  speedLabel: {
    color: '#6c7086',
    fontSize: '12px',
  },
  speedSelect: {
    backgroundColor: '#1e1e2e',
    border: '1px solid #313244',
    borderRadius: '4px',
    color: '#cdd6f4',
    fontSize: '12px',
    padding: '4px 8px',
    cursor: 'pointer',
    outline: 'none',
  },
  snapSection: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    marginLeft: 'auto',
  },
  snapButton: {
    backgroundColor: '#1e1e2e',
    border: '1px solid #313244',
    borderRadius: '4px',
    padding: '4px 8px',
    fontSize: '11px',
    color: '#6c7086',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    gap: '4px',
  },
  snapButtonActive: {
    backgroundColor: '#89b4fa',
    color: '#1e1e2e',
    borderColor: '#89b4fa',
  },
  snapMenu: {
    position: 'absolute' as const,
    top: '100%',
    right: 0,
    backgroundColor: '#1e1e2e',
    border: '1px solid #313244',
    borderRadius: '4px',
    padding: '8px',
    minWidth: '180px',
    zIndex: 100,
    boxShadow: '0 4px 12px rgba(0,0,0,0.3)',
  },
  snapOption: {
    display: 'flex',
    alignItems: 'center',
    padding: '4px 0',
    fontSize: '12px',
    color: '#cdd6f4',
  },
  snapCheckbox: {
    marginRight: '8px',
  },
  gridIntervalSelect: {
    backgroundColor: '#181825',
    border: '1px solid #313244',
    borderRadius: '4px',
    color: '#cdd6f4',
    fontSize: '11px',
    padding: '2px 4px',
    marginLeft: '8px',
    cursor: 'pointer',
    outline: 'none',
  },
}

const SPEED_OPTIONS = [0.25, 0.5, 0.75, 1, 1.25, 1.5, 2]
const GRID_INTERVALS = [10, 25, 50, 100, 200, 500, 1000]

export function TimelineControls({
  playbackState,
  duration,
  snapSettings,
  onPlay,
  onPause,
  onStop,
  onSeek,
  onSpeedChange,
  onLoopToggle,
  onSnapSettingsChange,
}: TimelineControlsProps) {
  const [showSnapMenu, setShowSnapMenu] = useState(false)
  const timeInputRef = useRef<HTMLInputElement>(null)

  const formatTime = useCallback((ms: number): string => {
    const totalSeconds = Math.floor(ms / 1000)
    const minutes = Math.floor(totalSeconds / 60)
    const seconds = totalSeconds % 60
    const milliseconds = Math.floor((ms % 1000) / 10)
    return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}.${milliseconds.toString().padStart(2, '0')}`
  }, [])

  const parseTime = useCallback((timeStr: string): number | null => {
    // Support formats: MM:SS.ms, SS.ms, ms
    const parts = timeStr.split(':')
    let ms = 0

    if (parts.length === 2) {
      // MM:SS.ms format
      const minutes = parseInt(parts[0], 10)
      const secondsParts = parts[1].split('.')
      const seconds = parseInt(secondsParts[0], 10)
      const milliseconds = secondsParts[1]
        ? parseInt(secondsParts[1].padEnd(3, '0').slice(0, 3), 10)
        : 0

      if (isNaN(minutes) || isNaN(seconds) || isNaN(milliseconds)) return null
      ms = minutes * 60000 + seconds * 1000 + milliseconds
    } else if (parts.length === 1) {
      // SS.ms or just ms format
      const secondsParts = parts[0].split('.')
      if (secondsParts.length === 2) {
        const seconds = parseInt(secondsParts[0], 10)
        const milliseconds = parseInt(
          secondsParts[1].padEnd(3, '0').slice(0, 3),
          10
        )
        if (isNaN(seconds) || isNaN(milliseconds)) return null
        ms = seconds * 1000 + milliseconds
      } else {
        ms = parseInt(parts[0], 10)
        if (isNaN(ms)) return null
      }
    } else {
      return null
    }

    return Math.max(0, Math.min(duration, ms))
  }, [duration])

  const handleTimeInputChange = useCallback(
    (e: React.KeyboardEvent<HTMLInputElement>) => {
      if (e.key === 'Enter') {
        const input = e.currentTarget
        const time = parseTime(input.value)
        if (time !== null) {
          onSeek(time)
        }
        input.blur()
      }
    },
    [parseTime, onSeek]
  )

  const handleTimeInputBlur = useCallback(
    (e: React.FocusEvent<HTMLInputElement>) => {
      // Reset to current time on blur
      e.currentTarget.value = formatTime(playbackState.currentTime)
    },
    [formatTime, playbackState.currentTime]
  )

  const handleSkipBackward = useCallback(() => {
    onSeek(Math.max(0, playbackState.currentTime - 1000))
  }, [playbackState.currentTime, onSeek])

  const handleSkipForward = useCallback(() => {
    onSeek(Math.min(duration, playbackState.currentTime + 1000))
  }, [playbackState.currentTime, duration, onSeek])

  const handleGoToStart = useCallback(() => {
    onSeek(0)
  }, [onSeek])

  const handleGoToEnd = useCallback(() => {
    onSeek(duration)
  }, [duration, onSeek])

  return (
    <div style={styles.container}>
      {/* Transport Controls */}
      <div style={styles.transportSection}>
        <button
          style={styles.transportButton}
          onClick={handleGoToStart}
          title="Go to start"
          data-testid="timeline-go-to-start"
        >
          ⏮
        </button>
        <button
          style={styles.transportButton}
          onClick={handleSkipBackward}
          title="Skip Backward 1s"
        >
          ⏪
        </button>
        {playbackState.isPlaying ? (
          <button
            style={{ ...styles.transportButton, ...styles.transportButtonActive }}
            onClick={onPause}
            title="Pause"
            data-testid="timeline-pause"
          >
            ⏸
          </button>
        ) : (
          <button
            style={styles.transportButton}
            onClick={onPlay}
            title="Play"
            data-testid="timeline-play"
          >
            ▶
          </button>
        )}
        <button
          style={styles.transportButton}
          onClick={onStop}
          title="Stop"
          data-testid="timeline-stop"
        >
          ⏹
        </button>
        <button
          style={styles.transportButton}
          onClick={handleSkipForward}
          title="Skip Forward 1s"
        >
          ⏩
        </button>
        <button
          style={styles.transportButton}
          onClick={handleGoToEnd}
          title="Go to End"
        >
          ⏭
        </button>
        <button
          style={{
            ...styles.transportButton,
            ...(playbackState.looping ? styles.transportButtonActive : {}),
          }}
          onClick={onLoopToggle}
          title="Toggle loop"
          data-testid="timeline-loop-toggle"
        >
          🔁
        </button>
      </div>

      {/* Time Display */}
      <div style={styles.timeDisplay}>
        <input
          ref={timeInputRef}
          style={styles.timeInput}
          defaultValue={formatTime(playbackState.currentTime)}
          key={playbackState.currentTime}
          onKeyDown={handleTimeInputChange}
          onBlur={handleTimeInputBlur}
          title="Current Time (click to edit)"
        />
        <span style={styles.timeSeparator}>/</span>
        <span style={styles.timeDuration}>{formatTime(duration)}</span>
      </div>

      {/* Speed Control */}
      <div style={styles.speedSection}>
        <span style={styles.speedLabel}>Speed:</span>
        <select
          style={styles.speedSelect}
          value={playbackState.speed}
          onChange={(e) => onSpeedChange(parseFloat(e.target.value))}
          data-testid="timeline-speed-select"
        >
          {SPEED_OPTIONS.map((speed) => (
            <option key={speed} value={speed}>
              {speed}x
            </option>
          ))}
        </select>
      </div>

      {/* Snap Settings */}
      <div style={{ ...styles.snapSection, position: 'relative' }}>
        <button
          style={{
            ...styles.snapButton,
            ...(snapSettings.enabled ? styles.snapButtonActive : {}),
          }}
          onClick={() => setShowSnapMenu(!showSnapMenu)}
          title="Snap settings"
          data-testid="timeline-snap-settings"
        >
          <span>🧲</span>
          <span>Snap</span>
          <span style={{ fontSize: '8px' }}>▼</span>
        </button>

        {showSnapMenu && (
          <div style={styles.snapMenu}>
            <label style={styles.snapOption}>
              <input
                type="checkbox"
                style={styles.snapCheckbox}
                checked={snapSettings.enabled}
                onChange={(e) =>
                  onSnapSettingsChange({ enabled: e.target.checked })
                }
              />
              Enable Snapping
            </label>

            <label style={styles.snapOption}>
              <input
                type="checkbox"
                style={styles.snapCheckbox}
                checked={snapSettings.snapToMarkers}
                onChange={(e) =>
                  onSnapSettingsChange({ snapToMarkers: e.target.checked })
                }
              />
              Snap to Markers
            </label>

            <label style={styles.snapOption}>
              <input
                type="checkbox"
                style={styles.snapCheckbox}
                checked={snapSettings.snapToEvents}
                onChange={(e) =>
                  onSnapSettingsChange({ snapToEvents: e.target.checked })
                }
              />
              Snap to Events
            </label>

            <label style={styles.snapOption}>
              <input
                type="checkbox"
                style={styles.snapCheckbox}
                checked={snapSettings.snapToKeyframes}
                onChange={(e) =>
                  onSnapSettingsChange({ snapToKeyframes: e.target.checked })
                }
              />
              Snap to Keyframes
            </label>

            <div style={{ ...styles.snapOption, marginTop: '8px' }}>
              <span>Grid Interval:</span>
              <select
                style={styles.gridIntervalSelect}
                value={snapSettings.gridInterval}
                onChange={(e) =>
                  onSnapSettingsChange({
                    gridInterval: parseInt(e.target.value, 10),
                  })
                }
              >
                {GRID_INTERVALS.map((interval) => (
                  <option key={interval} value={interval}>
                    {interval >= 1000
                      ? `${interval / 1000}s`
                      : `${interval}ms`}
                  </option>
                ))}
              </select>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default TimelineControls
