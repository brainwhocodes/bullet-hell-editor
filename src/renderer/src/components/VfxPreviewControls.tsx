/**
 * VFX preview controls component.
 *
 * Provides playback controls, speed adjustment, and timeline for VFX previews.
 *
 * @module components/VfxPreviewControls
 */

import { useState, useEffect, useRef, type CSSProperties } from 'react'

export interface VfxPreviewControlsProps {
  isPlaying: boolean
  onPlayPause: () => void
  onRestart: () => void
  playbackSpeed: number
  onSpeedChange: (speed: number) => void
  duration?: number
  currentTime: number
  onSeek: (time: number) => void
  loop: boolean
  onLoopChange: (loop: boolean) => void
}

const colors = {
  base: '#1e1e2e',
  mantle: '#181825',
  surface0: '#313244',
  surface1: '#45475a',
  text: '#cdd6f4',
  subtext: '#a6adc8',
  overlay: '#6c7086',
  blue: '#89b4fa',
  green: '#a6e3a1',
  red: '#f38ba8',
  yellow: '#f9e2af',
}

const styles: Record<string, CSSProperties> = {
  container: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
    padding: '12px',
    backgroundColor: colors.base,
    borderRadius: '8px',
  },
  mainControls: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  },
  playButton: {
    width: '36px',
    height: '36px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.blue,
    border: 'none',
    borderRadius: '50%',
    color: colors.base,
    fontSize: '14px',
    cursor: 'pointer',
    transition: 'all 0.15s ease',
  },
  restartButton: {
    width: '28px',
    height: '28px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface0,
    border: 'none',
    borderRadius: '50%',
    color: colors.text,
    fontSize: '12px',
    cursor: 'pointer',
    transition: 'all 0.15s ease',
  },
  timeline: {
    flex: 1,
    height: '6px',
    backgroundColor: colors.surface0,
    borderRadius: '3px',
    cursor: 'pointer',
    position: 'relative',
    overflow: 'hidden',
  },
  timelineProgress: {
    position: 'absolute',
    top: 0,
    left: 0,
    height: '100%',
    backgroundColor: colors.blue,
    borderRadius: '3px',
    transition: 'width 0.05s linear',
  },
  timelineHandle: {
    position: 'absolute',
    top: '-3px',
    width: '12px',
    height: '12px',
    backgroundColor: colors.text,
    borderRadius: '50%',
    marginLeft: '-6px',
    cursor: 'grab',
    boxShadow: '0 1px 3px rgba(0,0,0,0.3)',
  },
  timeDisplay: {
    fontSize: '11px',
    color: colors.overlay,
    minWidth: '50px',
    textAlign: 'right',
    fontFamily: 'monospace',
  },
  secondaryControls: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: '12px',
  },
  speedControl: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
  },
  speedLabel: {
    fontSize: '11px',
    color: colors.overlay,
  },
  speedButtons: {
    display: 'flex',
    gap: '2px',
  },
  speedButton: {
    padding: '4px 8px',
    backgroundColor: colors.surface0,
    border: 'none',
    borderRadius: '4px',
    color: colors.overlay,
    fontSize: '10px',
    cursor: 'pointer',
    transition: 'all 0.15s ease',
  },
  speedButtonActive: {
    backgroundColor: colors.blue,
    color: colors.base,
  },
  loopButton: {
    display: 'flex',
    alignItems: 'center',
    gap: '4px',
    padding: '4px 8px',
    backgroundColor: 'transparent',
    border: `1px solid ${colors.surface0}`,
    borderRadius: '4px',
    color: colors.overlay,
    fontSize: '11px',
    cursor: 'pointer',
    transition: 'all 0.15s ease',
  },
  loopButtonActive: {
    borderColor: colors.green,
    color: colors.green,
  },
}

const SPEED_OPTIONS = [0.25, 0.5, 1, 2, 4]

function formatTime(seconds: number): string {
  const mins = Math.floor(seconds / 60)
  const secs = seconds % 60
  return `${mins}:${secs.toFixed(1).padStart(4, '0')}`
}

export function VfxPreviewControls({
  isPlaying,
  onPlayPause,
  onRestart,
  playbackSpeed,
  onSpeedChange,
  duration = 0,
  currentTime,
  onSeek,
  loop,
  onLoopChange,
}: VfxPreviewControlsProps) {
  const timelineRef = useRef<HTMLDivElement>(null)
  const [isDragging, setIsDragging] = useState(false)

  const progress = duration > 0 ? (currentTime / duration) * 100 : 0

  const handleTimelineClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!timelineRef.current || duration <= 0) return

    const rect = timelineRef.current.getBoundingClientRect()
    const x = e.clientX - rect.left
    const percentage = Math.max(0, Math.min(1, x / rect.width))
    onSeek(percentage * duration)
  }

  const handleTimelineMouseDown = (e: React.MouseEvent) => {
    e.preventDefault()
    setIsDragging(true)
    handleTimelineClick(e)
  }

  useEffect(() => {
    if (!isDragging) return

    const handleMouseMove = (e: MouseEvent) => {
      if (!timelineRef.current || duration <= 0) return

      const rect = timelineRef.current.getBoundingClientRect()
      const x = e.clientX - rect.left
      const percentage = Math.max(0, Math.min(1, x / rect.width))
      onSeek(percentage * duration)
    }

    const handleMouseUp = () => {
      setIsDragging(false)
    }

    document.addEventListener('mousemove', handleMouseMove)
    document.addEventListener('mouseup', handleMouseUp)

    return () => {
      document.removeEventListener('mousemove', handleMouseMove)
      document.removeEventListener('mouseup', handleMouseUp)
    }
  }, [isDragging, duration, onSeek])

  return (
    <div data-testid="vfx-preview-controls" style={styles.container}>
      {/* Main playback controls */}
      <div style={styles.mainControls}>
        <button
          type="button"
          style={styles.playButton}
          onClick={onPlayPause}
          title={isPlaying ? 'Pause' : 'Play'}
        >
          {isPlaying ? '⏸' : '▶'}
        </button>

        <button
          type="button"
          style={styles.restartButton}
          onClick={onRestart}
          title="Restart"
        >
          ↺
        </button>

        {/* Timeline */}
        <div
          ref={timelineRef}
          style={styles.timeline}
          onMouseDown={handleTimelineMouseDown}
        >
          <div
            style={{
              ...styles.timelineProgress,
              width: `${progress}%`,
            }}
          />
          {duration > 0 && (
            <div
              style={{
                ...styles.timelineHandle,
                left: `${progress}%`,
              }}
            />
          )}
        </div>

        <span style={styles.timeDisplay}>
          {formatTime(currentTime)}
          {duration > 0 && ` / ${formatTime(duration)}`}
        </span>
      </div>

      {/* Secondary controls */}
      <div style={styles.secondaryControls}>
        {/* Speed control */}
        <div style={styles.speedControl}>
          <span style={styles.speedLabel}>Speed:</span>
          <div style={styles.speedButtons}>
            {SPEED_OPTIONS.map((speed) => (
              <button
                key={speed}
                type="button"
                style={{
                  ...styles.speedButton,
                  ...(playbackSpeed === speed ? styles.speedButtonActive : {}),
                }}
                onClick={() => onSpeedChange(speed)}
              >
                {speed}x
              </button>
            ))}
          </div>
        </div>

        {/* Loop toggle */}
        <button
          type="button"
          style={{
            ...styles.loopButton,
            ...(loop ? styles.loopButtonActive : {}),
          }}
          onClick={() => onLoopChange(!loop)}
          title={loop ? 'Loop enabled' : 'Loop disabled'}
        >
          🔄 Loop
        </button>
      </div>
    </div>
  )
}

export default VfxPreviewControls
