/**
 * Audio configuration panel component.
 *
 * Provides controls for editing audio playback settings.
 *
 * @module components/AudioConfigPanel
 */

import { type CSSProperties } from 'react'
import type { AudioConfig, PlaybackMode, FadeType } from '../types/audio'

export interface AudioConfigPanelProps {
  config: AudioConfig
  onConfigChange: (updates: Partial<AudioConfig>) => void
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
    gap: '20px',
  },
  section: {
    backgroundColor: colors.mantle,
    borderRadius: '8px',
    padding: '16px',
  },
  sectionTitle: {
    fontSize: '13px',
    fontWeight: 600,
    color: colors.text,
    marginBottom: '16px',
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  },
  sectionIcon: {
    opacity: 0.7,
  },
  row: {
    display: 'flex',
    alignItems: 'center',
    marginBottom: '12px',
  },
  label: {
    flex: 1,
    fontSize: '12px',
    color: colors.subtext,
  },
  input: {
    width: '80px',
    padding: '6px 10px',
    backgroundColor: colors.surface0,
    border: `1px solid ${colors.surface1}`,
    borderRadius: '4px',
    color: colors.text,
    fontSize: '12px',
    textAlign: 'right',
  },
  slider: {
    width: '120px',
    height: '4px',
    appearance: 'none',
    backgroundColor: colors.surface0,
    borderRadius: '2px',
    cursor: 'pointer',
  },
  sliderValue: {
    width: '50px',
    textAlign: 'right',
    fontSize: '12px',
    color: colors.text,
    marginLeft: '8px',
  },
  select: {
    width: '140px',
    padding: '6px 10px',
    backgroundColor: colors.surface0,
    border: `1px solid ${colors.surface1}`,
    borderRadius: '4px',
    color: colors.text,
    fontSize: '12px',
    cursor: 'pointer',
  },
  buttonGroup: {
    display: 'flex',
    gap: '4px',
  },
  modeButton: {
    padding: '6px 12px',
    backgroundColor: colors.surface0,
    border: 'none',
    borderRadius: '4px',
    color: colors.subtext,
    fontSize: '11px',
    cursor: 'pointer',
    transition: 'all 0.15s ease',
  },
  modeButtonActive: {
    backgroundColor: colors.blue,
    color: colors.crust,
  },
  checkbox: {
    width: '16px',
    height: '16px',
    cursor: 'pointer',
  },
  loopSettings: {
    marginTop: '12px',
    padding: '12px',
    backgroundColor: colors.base,
    borderRadius: '6px',
  },
  divider: {
    height: '1px',
    backgroundColor: colors.surface0,
    margin: '16px 0',
  },
  hint: {
    fontSize: '10px',
    color: colors.overlay,
    marginTop: '4px',
  },
}

const PLAYBACK_MODES: { value: PlaybackMode; label: string }[] = [
  { value: 'once', label: 'Once' },
  { value: 'loop', label: 'Loop' },
  { value: 'ping-pong', label: 'Ping-Pong' },
]

const FADE_TYPES: { value: FadeType; label: string }[] = [
  { value: 'linear', label: 'Linear' },
  { value: 'exponential', label: 'Exponential' },
  { value: 'logarithmic', label: 'Logarithmic' },
]

export function AudioConfigPanel({ config, onConfigChange }: AudioConfigPanelProps) {
  const handleNumberChange = (key: keyof AudioConfig, value: string, min: number, max: number) => {
    const num = parseFloat(value)
    if (!isNaN(num)) {
      const clamped = Math.max(min, Math.min(max, num))
      onConfigChange({ [key]: clamped })
    }
  }

  return (
    <div data-testid="audio-config-panel" style={styles.container}>
      {/* Basic Settings */}
      <div style={styles.section}>
        <div style={styles.sectionTitle}>
          <span style={styles.sectionIcon}>🎚️</span>
          Basic Settings
        </div>

        <div style={styles.row}>
          <span style={styles.label}>Name</span>
          <input
            type="text"
            value={config.name}
            onChange={(e) => onConfigChange({ name: e.target.value })}
            style={{ ...styles.input, width: '180px', textAlign: 'left' }}
          />
        </div>

        <div style={styles.row}>
          <span style={styles.label}>Volume</span>
          <input
            type="range"
            min="0"
            max="1"
            step="0.01"
            value={config.volume}
            onChange={(e) => onConfigChange({ volume: parseFloat(e.target.value) })}
            style={styles.slider}
          />
          <span style={styles.sliderValue}>{Math.round(config.volume * 100)}%</span>
        </div>

        <div style={styles.row}>
          <span style={styles.label}>Pitch</span>
          <input
            type="range"
            min="0.5"
            max="2"
            step="0.01"
            value={config.pitch}
            onChange={(e) => onConfigChange({ pitch: parseFloat(e.target.value) })}
            style={styles.slider}
          />
          <span style={styles.sliderValue}>{config.pitch.toFixed(2)}x</span>
        </div>

        <div style={styles.row}>
          <span style={styles.label}>Pan</span>
          <input
            type="range"
            min="-1"
            max="1"
            step="0.01"
            value={config.pan}
            onChange={(e) => onConfigChange({ pan: parseFloat(e.target.value) })}
            style={styles.slider}
          />
          <span style={styles.sliderValue}>
            {config.pan === 0 ? 'C' : config.pan < 0 ? `L${Math.abs(Math.round(config.pan * 100))}` : `R${Math.round(config.pan * 100)}`}
          </span>
        </div>

        <div style={styles.row}>
          <span style={styles.label}>Priority</span>
          <input
            type="number"
            value={config.priority}
            onChange={(e) => handleNumberChange('priority', e.target.value, 0, 10)}
            style={styles.input}
            min="0"
            max="10"
          />
        </div>
      </div>

      {/* Playback Settings */}
      <div style={styles.section}>
        <div style={styles.sectionTitle}>
          <span style={styles.sectionIcon}>▶️</span>
          Playback
        </div>

        <div style={styles.row}>
          <span style={styles.label}>Mode</span>
          <div style={styles.buttonGroup}>
            {PLAYBACK_MODES.map((mode) => (
              <button
                key={mode.value}
                type="button"
                style={{
                  ...styles.modeButton,
                  ...(config.playbackMode === mode.value ? styles.modeButtonActive : {}),
                }}
                onClick={() => onConfigChange({ playbackMode: mode.value })}
              >
                {mode.label}
              </button>
            ))}
          </div>
        </div>

        {config.playbackMode !== 'once' && (
          <div style={styles.loopSettings}>
            <div style={styles.row}>
              <span style={styles.label}>Loop Start (s)</span>
              <input
                type="number"
                value={config.loopStart}
                onChange={(e) => handleNumberChange('loopStart', e.target.value, 0, 9999)}
                style={styles.input}
                step="0.1"
                min="0"
              />
            </div>
            <div style={styles.row}>
              <span style={styles.label}>Loop End (s)</span>
              <input
                type="number"
                value={config.loopEnd}
                onChange={(e) => handleNumberChange('loopEnd', e.target.value, 0, 9999)}
                style={styles.input}
                step="0.1"
                min="0"
              />
            </div>
            <div style={styles.hint}>Set Loop End to 0 for end of file</div>
          </div>
        )}

        <div style={styles.divider} />

        <div style={styles.row}>
          <span style={styles.label}>Max Instances</span>
          <input
            type="number"
            value={config.maxInstances}
            onChange={(e) => handleNumberChange('maxInstances', e.target.value, 0, 100)}
            style={styles.input}
            min="0"
            max="100"
          />
        </div>
        <div style={styles.hint}>0 = unlimited simultaneous plays</div>

        <div style={{ ...styles.row, marginTop: '12px' }}>
          <span style={styles.label}>Cooldown (s)</span>
          <input
            type="number"
            value={config.cooldown}
            onChange={(e) => handleNumberChange('cooldown', e.target.value, 0, 60)}
            style={styles.input}
            step="0.01"
            min="0"
          />
        </div>
      </div>

      {/* Fade Settings */}
      <div style={styles.section}>
        <div style={styles.sectionTitle}>
          <span style={styles.sectionIcon}>📈</span>
          Fade
        </div>

        <div style={styles.row}>
          <span style={styles.label}>Fade Type</span>
          <select
            value={config.fadeType}
            onChange={(e) => onConfigChange({ fadeType: e.target.value as FadeType })}
            style={styles.select}
          >
            {FADE_TYPES.map((type) => (
              <option key={type.value} value={type.value}>
                {type.label}
              </option>
            ))}
          </select>
        </div>

        <div style={styles.row}>
          <span style={styles.label}>Fade In (s)</span>
          <input
            type="number"
            value={config.fadeIn}
            onChange={(e) => handleNumberChange('fadeIn', e.target.value, 0, 30)}
            style={styles.input}
            step="0.1"
            min="0"
          />
        </div>

        <div style={styles.row}>
          <span style={styles.label}>Fade Out (s)</span>
          <input
            type="number"
            value={config.fadeOut}
            onChange={(e) => handleNumberChange('fadeOut', e.target.value, 0, 30)}
            style={styles.input}
            step="0.1"
            min="0"
          />
        </div>
      </div>

      {/* Variation Settings */}
      <div style={styles.section}>
        <div style={styles.sectionTitle}>
          <span style={styles.sectionIcon}>🎲</span>
          Variation
        </div>

        <div style={styles.row}>
          <span style={styles.label}>Volume Variation</span>
          <input
            type="range"
            min="0"
            max="0.5"
            step="0.01"
            value={config.volumeVariation}
            onChange={(e) => onConfigChange({ volumeVariation: parseFloat(e.target.value) })}
            style={styles.slider}
          />
          <span style={styles.sliderValue}>±{Math.round(config.volumeVariation * 100)}%</span>
        </div>

        <div style={styles.row}>
          <span style={styles.label}>Pitch Variation</span>
          <input
            type="range"
            min="0"
            max="0.5"
            step="0.01"
            value={config.pitchVariation}
            onChange={(e) => onConfigChange({ pitchVariation: parseFloat(e.target.value) })}
            style={styles.slider}
          />
          <span style={styles.sliderValue}>±{Math.round(config.pitchVariation * 100)}%</span>
        </div>

        <div style={styles.hint}>
          Adds random variation each time the sound plays
        </div>
      </div>
    </div>
  )
}

export default AudioConfigPanel
