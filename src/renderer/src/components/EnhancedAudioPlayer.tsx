/**
 * Enhanced audio player component.
 *
 * Full-featured audio player with waveform visualization, transport controls
 * (play, pause, stop, skip, restart), playback speed adjustment, volume control,
 * and loop functionality.
 *
 * @module components/EnhancedAudioPlayer
 */

import { useState, useRef, useEffect, type CSSProperties } from 'react'
import type { AudioAsset } from '../types/audio'
import { AudioWaveform } from './AudioWaveform'
import { colors } from '../theme/colors'

/**
 * Props for the EnhancedAudioPlayer component.
 */
export interface EnhancedAudioPlayerProps {
  /** The audio asset to play (null shows placeholder) */
  audio: AudioAsset | null
  /** Width of the player in pixels */
  width?: number
  /** Callback fired when playback time updates */
  onTimeUpdate?: (time: number) => void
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
  transport: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  },
  transportButton: {
    width: '36px',
    height: '36px',
    borderRadius: '50%',
    backgroundColor: colors.surface0,
    border: 'none',
    color: colors.text,
    fontSize: '14px',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    transition: 'all 0.15s ease',
  },
  playButton: {
    width: '44px',
    height: '44px',
    backgroundColor: colors.blue,
    color: colors.crust,
    fontSize: '16px',
  },
  timeDisplay: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    fontSize: '12px',
    fontFamily: 'monospace',
    color: colors.text,
    marginLeft: '8px',
  },
  timeDivider: {
    color: colors.overlay0,
  },
  controls: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    paddingTop: '8px',
    borderTop: `1px solid ${colors.surface0}`,
  },
  controlGroup: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
  },
  controlLabel: {
    fontSize: '10px',
    color: colors.overlay0,
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
  },
  volumeSlider: {
    width: '60px',
    height: '4px',
    appearance: 'none',
    backgroundColor: colors.surface0,
    borderRadius: '2px',
    cursor: 'pointer',
  },
  speedSelect: {
    padding: '4px 8px',
    backgroundColor: colors.surface0,
    border: 'none',
    borderRadius: '4px',
    color: colors.text,
    fontSize: '11px',
    cursor: 'pointer',
  },
  toggleButton: {
    padding: '4px 8px',
    backgroundColor: colors.surface0,
    border: 'none',
    borderRadius: '4px',
    color: colors.subtext0,
    fontSize: '11px',
    cursor: 'pointer',
    transition: 'all 0.15s ease',
  },
  toggleButtonActive: {
    backgroundColor: colors.blue,
    color: colors.crust,
  },
  placeholder: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '32px',
    color: colors.overlay0,
    textAlign: 'center',
  },
  placeholderIcon: {
    fontSize: '28px',
    marginBottom: '8px',
    opacity: 0.5,
  },
  placeholderText: {
    fontSize: '12px',
  },
  infoBar: {
    display: 'flex',
    justifyContent: 'space-between',
    fontSize: '10px',
    color: colors.overlay0,
    marginTop: '4px',
  },
}

const SPEED_OPTIONS = [0.25, 0.5, 0.75, 1, 1.25, 1.5, 2]

function formatTime(seconds: number): string {
  if (!isFinite(seconds) || seconds < 0) return '0:00'
  const mins = Math.floor(seconds / 60)
  const secs = Math.floor(seconds % 60)
  const ms = Math.floor((seconds % 1) * 10)
  return `${mins}:${secs.toString().padStart(2, '0')}.${ms}`
}

export function EnhancedAudioPlayer({
  audio,
  width = 300,
  onTimeUpdate,
}: EnhancedAudioPlayerProps) {
  const [isPlaying, setIsPlaying] = useState(false)
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(0)
  const [volume, setVolume] = useState(1)
  const [isMuted, setIsMuted] = useState(false)
  const [isLooping, setIsLooping] = useState(false)
  const [playbackRate, setPlaybackRate] = useState(1)

  const audioRef = useRef<HTMLAudioElement | null>(null)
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
    audioEl.playbackRate = playbackRate

    const handleLoadedMetadata = () => {
      setDuration(audioEl.duration)
    }

    const handleEnded = () => {
      if (!isLooping) {
        setIsPlaying(false)
        setCurrentTime(0)
      }
    }

    audioEl.addEventListener('loadedmetadata', handleLoadedMetadata)
    audioEl.addEventListener('ended', handleEnded)

    return () => {
      audioEl.pause()
      audioEl.removeEventListener('loadedmetadata', handleLoadedMetadata)
      audioEl.removeEventListener('ended', handleEnded)
      audioRef.current = null
    }
  }, [audio?.id, audio?.source])

  // Apply config settings
  useEffect(() => {
    if (audio && audioRef.current) {
      audioRef.current.volume = audio.config.volume * (isMuted ? 0 : volume)
      audioRef.current.playbackRate = audio.config.pitch * playbackRate
    }
  }, [audio?.config.volume, audio?.config.pitch, volume, isMuted, playbackRate])

  // Update time animation
  useEffect(() => {
    const updateTime = () => {
      if (audioRef.current && isPlaying) {
        const time = audioRef.current.currentTime
        setCurrentTime(time)
        onTimeUpdate?.(time)
        animationRef.current = requestAnimationFrame(updateTime)
      }
    }

    if (isPlaying) {
      animationRef.current = requestAnimationFrame(updateTime)
    }

    return () => {
      cancelAnimationFrame(animationRef.current)
    }
  }, [isPlaying, onTimeUpdate])

  const handlePlayPause = () => {
    if (!audioRef.current) return

    if (isPlaying) {
      audioRef.current.pause()
    } else {
      audioRef.current.play()
    }
    setIsPlaying(!isPlaying)
  }

  const handleStop = () => {
    if (!audioRef.current) return
    audioRef.current.pause()
    audioRef.current.currentTime = 0
    setIsPlaying(false)
    setCurrentTime(0)
  }

  const handleRestart = () => {
    if (!audioRef.current) return
    audioRef.current.currentTime = 0
    setCurrentTime(0)
    if (!isPlaying) {
      audioRef.current.play()
      setIsPlaying(true)
    }
  }

  const handleSkip = (delta: number) => {
    if (!audioRef.current) return
    const newTime = Math.max(0, Math.min(duration, currentTime + delta))
    audioRef.current.currentTime = newTime
    setCurrentTime(newTime)
  }

  const handleSeek = (time: number) => {
    if (!audioRef.current) return
    audioRef.current.currentTime = time
    setCurrentTime(time)
  }

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newVolume = parseFloat(e.target.value)
    setVolume(newVolume)
    setIsMuted(newVolume === 0)
    if (audioRef.current && audio) {
      audioRef.current.volume = audio.config.volume * newVolume
    }
  }

  const handleMuteToggle = () => {
    if (audioRef.current && audio) {
      if (isMuted) {
        audioRef.current.volume = audio.config.volume * volume
      } else {
        audioRef.current.volume = 0
      }
    }
    setIsMuted(!isMuted)
  }

  const handleLoopToggle = () => {
    setIsLooping(!isLooping)
    if (audioRef.current) {
      audioRef.current.loop = !isLooping
    }
  }

  const handleSpeedChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const rate = parseFloat(e.target.value)
    setPlaybackRate(rate)
    if (audioRef.current && audio) {
      audioRef.current.playbackRate = audio.config.pitch * rate
    }
  }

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
          <div style={{ ...styles.placeholderText, marginTop: '4px', opacity: 0.7 }}>
            Drag and drop an audio file to add
          </div>
        </div>
      </div>
    )
  }

  return (
    <div data-testid="enhanced-audio-player" style={{ ...styles.container, width }}>
      {/* Waveform */}
      <AudioWaveform
        audio={audio}
        currentTime={currentTime}
        duration={duration}
        isPlaying={isPlaying}
        width={width - 32}
        height={64}
        onSeek={handleSeek}
      />

      {/* Transport controls */}
      <div style={styles.transport}>
        <button
          type="button"
          style={styles.transportButton}
          onClick={handleRestart}
          title="Restart"
        >
          ⏮
        </button>
        <button
          type="button"
          style={styles.transportButton}
          onClick={() => handleSkip(-5)}
          title="Skip back 5s"
        >
          ⏪
        </button>
        <button
          type="button"
          style={{ ...styles.transportButton, ...styles.playButton }}
          onClick={handlePlayPause}
          aria-label={isPlaying ? 'Pause' : 'Play'}
        >
          {isPlaying ? '❚❚' : '▶'}
        </button>
        <button
          type="button"
          style={styles.transportButton}
          onClick={() => handleSkip(5)}
          title="Skip forward 5s"
        >
          ⏩
        </button>
        <button
          type="button"
          style={styles.transportButton}
          onClick={handleStop}
          title="Stop"
        >
          ⏹
        </button>

        <div style={styles.timeDisplay}>
          <span>{formatTime(currentTime)}</span>
          <span style={styles.timeDivider}>/</span>
          <span>{formatTime(duration)}</span>
        </div>
      </div>

      {/* Playback controls */}
      <div style={styles.controls}>
        <div style={styles.controlGroup}>
          <span
            style={{ cursor: 'pointer', fontSize: '14px' }}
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
            title={`Volume: ${Math.round(volume * 100)}%`}
          />
        </div>

        <div style={styles.controlGroup}>
          <span style={styles.controlLabel}>Speed</span>
          <select
            value={playbackRate}
            onChange={handleSpeedChange}
            style={styles.speedSelect}
          >
            {SPEED_OPTIONS.map((speed) => (
              <option key={speed} value={speed}>
                {speed}x
              </option>
            ))}
          </select>
        </div>

        <button
          type="button"
          style={{
            ...styles.toggleButton,
            ...(isLooping ? styles.toggleButtonActive : {}),
          }}
          onClick={handleLoopToggle}
          title="Toggle loop"
        >
          🔁 Loop
        </button>
      </div>

      {/* Info bar */}
      <div style={styles.infoBar}>
        <span>
          {audio.metadata.format.toUpperCase()} · {audio.metadata.sampleRate} Hz
        </span>
        <span>
          {audio.metadata.channels === 1 ? 'Mono' : 'Stereo'}
        </span>
      </div>
    </div>
  )
}

export default EnhancedAudioPlayer
