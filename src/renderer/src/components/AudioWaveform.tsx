/**
 * Audio waveform visualization component.
 *
 * Renders an animated waveform display for audio assets.
 *
 * @module components/AudioWaveform
 */

import { useRef, useEffect, useState, type CSSProperties } from 'react'
import type { AudioAsset } from '../types/audio'

export interface AudioWaveformProps {
  audio: AudioAsset | null
  currentTime?: number
  duration?: number
  isPlaying?: boolean
  width?: number
  height?: number
  onSeek?: (time: number) => void
}

const colors = {
  base: '#1e1e2e',
  surface0: '#313244',
  surface1: '#45475a',
  text: '#cdd6f4',
  overlay: '#6c7086',
  blue: '#89b4fa',
  green: '#a6e3a1',
  yellow: '#f9e2af',
}

const styles: Record<string, CSSProperties> = {
  container: {
    position: 'relative',
    backgroundColor: colors.base,
    borderRadius: '6px',
    overflow: 'hidden',
    cursor: 'pointer',
  },
  canvas: {
    display: 'block',
  },
  progress: {
    position: 'absolute',
    top: 0,
    left: 0,
    bottom: 0,
    backgroundColor: 'rgba(137, 180, 250, 0.15)',
    pointerEvents: 'none',
  },
  playhead: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    width: '2px',
    backgroundColor: colors.blue,
    pointerEvents: 'none',
    boxShadow: `0 0 4px ${colors.blue}`,
  },
  timeMarkers: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: '16px',
    display: 'flex',
    justifyContent: 'space-between',
    padding: '0 4px',
    fontSize: '9px',
    color: colors.overlay,
    fontFamily: 'monospace',
    pointerEvents: 'none',
  },
  loopRegion: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    backgroundColor: 'rgba(166, 227, 161, 0.1)',
    borderLeft: `1px solid ${colors.green}`,
    borderRight: `1px solid ${colors.green}`,
    pointerEvents: 'none',
  },
}

function formatTime(seconds: number): string {
  if (!isFinite(seconds) || seconds < 0) return '0:00'
  const mins = Math.floor(seconds / 60)
  const secs = Math.floor(seconds % 60)
  return `${mins}:${secs.toString().padStart(2, '0')}`
}

// Generate pseudo-random waveform data based on audio ID
function generateWaveformData(audioId: string, barCount: number): number[] {
  const data: number[] = []
  let seed = 0
  for (let i = 0; i < audioId.length; i++) {
    seed += audioId.charCodeAt(i)
  }

  for (let i = 0; i < barCount; i++) {
    // Simple pseudo-random based on seed and position
    const x = (seed + i * 17) % 100
    const base = Math.sin(i * 0.1) * 0.3 + 0.5
    const noise = (Math.sin(x * 0.7) * 0.3 + Math.cos(x * 1.3) * 0.2) * 0.5
    data.push(Math.max(0.1, Math.min(1, base + noise)))
  }

  return data
}

export function AudioWaveform({
  audio,
  currentTime = 0,
  duration = 0,
  isPlaying = false,
  width = 300,
  height = 80,
  onSeek,
}: AudioWaveformProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const [waveformData, setWaveformData] = useState<number[]>([])
  const animationRef = useRef<number>(0)

  // Generate waveform data when audio changes
  useEffect(() => {
    if (!audio || audio.isPlaceholder) {
      setWaveformData([])
      return
    }

    const barCount = Math.floor(width / 3)
    const data = generateWaveformData(audio.id, barCount)
    setWaveformData(data)
  }, [audio?.id, width])

  // Draw waveform
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const draw = () => {
      ctx.fillStyle = colors.base
      ctx.fillRect(0, 0, width, height)

      if (waveformData.length === 0) {
        // Draw placeholder lines
        ctx.strokeStyle = colors.surface0
        ctx.lineWidth = 1
        ctx.setLineDash([4, 4])
        ctx.beginPath()
        ctx.moveTo(0, height / 2)
        ctx.lineTo(width, height / 2)
        ctx.stroke()
        ctx.setLineDash([])
        return
      }

      const centerY = height / 2
      const maxBarHeight = height * 0.8
      const barWidth = 2
      const gap = 1
      const progress = duration > 0 ? currentTime / duration : 0

      waveformData.forEach((amplitude, i) => {
        const x = i * (barWidth + gap)
        const barProgress = i / waveformData.length

        // Calculate bar height with slight animation when playing
        let barHeight = amplitude * maxBarHeight
        if (isPlaying && barProgress < progress + 0.1 && barProgress > progress - 0.1) {
          barHeight *= 1 + Math.sin(Date.now() / 100 + i) * 0.1
        }

        // Color based on progress
        if (barProgress <= progress) {
          ctx.fillStyle = colors.blue
        } else {
          ctx.fillStyle = colors.surface1
        }

        // Draw bar (symmetric around center)
        ctx.fillRect(x, centerY - barHeight / 2, barWidth, barHeight)
      })

      if (isPlaying) {
        animationRef.current = requestAnimationFrame(draw)
      }
    }

    draw()

    return () => {
      cancelAnimationFrame(animationRef.current)
    }
  }, [waveformData, currentTime, duration, isPlaying, width, height])

  const handleClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!onSeek || !duration) return

    const rect = e.currentTarget.getBoundingClientRect()
    const x = e.clientX - rect.left
    const percent = x / rect.width
    const newTime = percent * duration
    onSeek(newTime)
  }

  const progressPercent = duration > 0 ? (currentTime / duration) * 100 : 0

  // Calculate time markers
  const markerCount = 5
  const markers: string[] = []
  for (let i = 0; i < markerCount; i++) {
    const time = (duration / (markerCount - 1)) * i
    markers.push(formatTime(time))
  }

  return (
    <div
      ref={containerRef}
      data-testid="audio-waveform"
      style={{ ...styles.container, width, height }}
      onClick={handleClick}
    >
      <canvas
        ref={canvasRef}
        width={width}
        height={height}
        style={styles.canvas}
      />

      {/* Progress overlay */}
      <div style={{ ...styles.progress, width: `${progressPercent}%` }} />

      {/* Playhead */}
      <div style={{ ...styles.playhead, left: `${progressPercent}%` }} />

      {/* Time markers */}
      {duration > 0 && (
        <div style={styles.timeMarkers}>
          {markers.map((time, i) => (
            <span key={i}>{time}</span>
          ))}
        </div>
      )}
    </div>
  )
}

export default AudioWaveform
