/**
 * Audio player component.
 *
 * Provides audio playback controls with progress visualization.
 *
 * @module components/AudioPlayer
 */

import { useState, useRef, useEffect, type CSSProperties } from 'react'
import type { AudioAsset } from '../types/audio'

export interface AudioPlayerProps {
  audio: AudioAsset | null
  width?: number
  height?: number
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
    backgroundColor: colors.mantle,
    borderRadius: '8px',
    padding: '16px',
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
  },
  waveformContainer: {
    position: 'relative',
    backgroundColor: colors.base,
    borderRadius: '6px',
    overflow: 'hidden',
    cursor: 'pointer',
  },
  waveform: {
    display: 'block',
  },
  progress: {
    position: 'absolute',
    top: 0,
    left: 0,
    bottom: 0,
    backgroundColor: 'rgba(137, 180, 250, 0.2)',
    pointerEvents: 'none',
  },
  playhead: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    width: '2px',
    backgroundColor: colors.blue,
    pointerEvents: 'none',
  },
  controls: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
  },
  playButton: {
    width: '40px',
    height: '40px',
    borderRadius: '50%',
    backgroundColor: colors.blue,
    border: 'none',
    color: colors.mantle,
    fontSize: '16px',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    transition: 'all 0.15s ease',
  },
  timeDisplay: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    fontSize: '12px',
    fontFamily: 'monospace',
    color: colors.text,
  },
  timeDivider: {
    color: colors.overlay,
  },
  volumeContainer: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    marginLeft: 'auto',
  },
  volumeIcon: {
    fontSize: '14px',
    color: colors.subtext,
    cursor: 'pointer',
  },
  volumeSlider: {
    width: '80px',
    height: '4px',
    appearance: 'none',
    backgroundColor: colors.surface0,
    borderRadius: '2px',
    cursor: 'pointer',
  },
  loopButton: {
    padding: '6px 10px',
    backgroundColor: colors.surface0,
    border: 'none',
    borderRadius: '4px',
    color: colors.subtext,
    fontSize: '12px',
    cursor: 'pointer',
    transition: 'all 0.15s ease',
  },
  loopButtonActive: {
    backgroundColor: colors.blue,
    color: colors.mantle,
  },
  placeholder: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '40px',
    color: colors.overlay,
    textAlign: 'center',
  },
  placeholderIcon: {
    fontSize: '32px',
    marginBottom: '8px',
    opacity: 0.5,
  },
  placeholderText: {
    fontSize: '13px',
  },
}

function formatTime(seconds: number): string {
  if (!isFinite(seconds) || seconds < 0) return '0:00'
  const mins = Math.floor(seconds / 60)
  const secs = Math.floor(seconds % 60)
  return `${mins}:${secs.toString().padStart(2, '0')}`
}

export function AudioPlayer({ audio, width = 300, height = 80 }: AudioPlayerProps) {
  const [isPlaying, setIsPlaying] = useState(false)
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(0)
  const [volume, setVolume] = useState(1)
  const [isMuted, setIsMuted] = useState(false)
  const [isLooping, setIsLooping] = useState(false)

  const audioRef = useRef<HTMLAudioElement | null>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const animationRef = useRef<number>(0)

  // Initialize audio element
  useEffect(() => {
    if (!audio || audio.isPlaceholder || !audio.source) {
      setIsPlaying(false)
      setCurrentTime(0)
      setDuration(0)
      return
    }

    const audioEl = new Audio(audio.source)
    audioRef.current = audioEl

    audioEl.volume = volume
    audioEl.loop = isLooping

    audioEl.addEventListener('loadedmetadata', () => {
      setDuration(audioEl.duration)
    })

    audioEl.addEventListener('ended', () => {
      if (!isLooping) {
        setIsPlaying(false)
        setCurrentTime(0)
      }
    })

    return () => {
      audioEl.pause()
      audioRef.current = null
    }
  }, [audio?.id, audio?.source])

  // Update time
  useEffect(() => {
    const updateTime = () => {
      if (audioRef.current && isPlaying) {
        setCurrentTime(audioRef.current.currentTime)
        animationRef.current = requestAnimationFrame(updateTime)
      }
    }

    if (isPlaying) {
      animationRef.current = requestAnimationFrame(updateTime)
    }

    return () => {
      cancelAnimationFrame(animationRef.current)
    }
  }, [isPlaying])

  // Draw waveform visualization
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    ctx.fillStyle = colors.base
    ctx.fillRect(0, 0, width, height)

    if (!audio || audio.isPlaceholder) return

    // Draw placeholder waveform (simulated)
    const centerY = height / 2
    const bars = Math.floor(width / 3)

    ctx.fillStyle = colors.surface1
    for (let i = 0; i < bars; i++) {
      const x = i * 3
      const amplitude = Math.sin(i * 0.3) * 0.5 + Math.random() * 0.5
      const barHeight = amplitude * (height * 0.6)
      ctx.fillRect(x, centerY - barHeight / 2, 2, barHeight)
    }
  }, [audio, width, height])

  const handlePlayPause = () => {
    if (!audioRef.current) return

    if (isPlaying) {
      audioRef.current.pause()
    } else {
      audioRef.current.play()
    }
    setIsPlaying(!isPlaying)
  }

  const handleSeek = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!audioRef.current || !duration) return

    const rect = e.currentTarget.getBoundingClientRect()
    const x = e.clientX - rect.left
    const percent = x / rect.width
    const newTime = percent * duration

    audioRef.current.currentTime = newTime
    setCurrentTime(newTime)
  }

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newVolume = parseFloat(e.target.value)
    setVolume(newVolume)
    setIsMuted(newVolume === 0)
    if (audioRef.current) {
      audioRef.current.volume = newVolume
    }
  }

  const handleMuteToggle = () => {
    if (audioRef.current) {
      if (isMuted) {
        audioRef.current.volume = volume || 1
        setIsMuted(false)
      } else {
        audioRef.current.volume = 0
        setIsMuted(true)
      }
    }
  }

  const handleLoopToggle = () => {
    setIsLooping(!isLooping)
    if (audioRef.current) {
      audioRef.current.loop = !isLooping
    }
  }

  const progress = duration > 0 ? (currentTime / duration) * 100 : 0

  if (!audio) {
    return (
      <div style={{ ...styles.container, width }}>
        <div style={styles.placeholder}>
          <div style={styles.placeholderIcon}>🔇</div>
          <div style={styles.placeholderText}>No audio selected</div>
        </div>
      </div>
    )
  }

  if (audio.isPlaceholder) {
    return (
      <div style={{ ...styles.container, width }}>
        <div style={styles.placeholder}>
          <div style={styles.placeholderIcon}>📁</div>
          <div style={styles.placeholderText}>No audio file assigned</div>
        </div>
      </div>
    )
  }

  return (
    <div data-testid="audio-player" style={{ ...styles.container, width }}>
      {/* Waveform */}
      <div style={styles.waveformContainer} onClick={handleSeek}>
        <canvas
          ref={canvasRef}
          width={width - 32}
          height={height}
          style={styles.waveform}
        />
        <div style={{ ...styles.progress, width: `${progress}%` }} />
        <div style={{ ...styles.playhead, left: `${progress}%` }} />
      </div>

      {/* Controls */}
      <div style={styles.controls}>
        <button
          type="button"
          style={styles.playButton}
          onClick={handlePlayPause}
          aria-label={isPlaying ? 'Pause' : 'Play'}
        >
          {isPlaying ? '❚❚' : '▶'}
        </button>

        <div style={styles.timeDisplay}>
          <span>{formatTime(currentTime)}</span>
          <span style={styles.timeDivider}>/</span>
          <span>{formatTime(duration)}</span>
        </div>

        <button
          type="button"
          style={{
            ...styles.loopButton,
            ...(isLooping ? styles.loopButtonActive : {}),
          }}
          onClick={handleLoopToggle}
          title="Loop"
        >
          🔁
        </button>

        <div style={styles.volumeContainer}>
          <span
            style={styles.volumeIcon}
            onClick={handleMuteToggle}
            title={isMuted ? 'Unmute' : 'Mute'}
          >
            {isMuted ? '🔇' : volume > 0.5 ? '🔊' : '🔉'}
          </span>
          <input
            type="range"
            min="0"
            max="1"
            step="0.01"
            value={isMuted ? 0 : volume}
            onChange={handleVolumeChange}
            style={styles.volumeSlider}
          />
        </div>
      </div>
    </div>
  )
}

export default AudioPlayer
