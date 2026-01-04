/**
 * Enhanced audio configuration panel.
 *
 * Comprehensive audio settings editor with tabs and presets.
 *
 * @module components/EnhancedAudioConfigPanel
 */

import { useState, type CSSProperties } from 'react'
import type { AudioConfig, PlaybackMode, FadeType, SpatialConfig, AudioCategory } from '../types/audio'
import { SpatialAudioEditor } from './SpatialAudioEditor'
import { AudioPresetSelector } from './AudioPresetSelector'

export interface EnhancedAudioConfigPanelProps {
  config: AudioConfig
  category: AudioCategory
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
  crust: '#11111b',
}

const styles: Record<string, CSSProperties> = {
  container: {
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
  },
  tabs: {
    display: 'flex',
    gap: '4px',
    borderBottom: `1px solid ${colors.surface0}`,
    paddingBottom: '8px',
  },
  tab: {
    padding: '8px 16px',
    backgroundColor: 'transparent',
    border: 'none',
    borderRadius: '6px 6px 0 0',
    color: colors.subtext,
    fontSize: '12px',
    fontWeight: 500,
    cursor: 'pointer',
    transition: 'all 0.15s ease',
  },
  tabActive: {
    backgroundColor: colors.surface0,
    color: colors.text,
  },
  tabContent: {
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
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
  textInput: {
    width: '180px',
    textAlign: 'left',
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
  twoColumn: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '16px',
  },
}

type TabType = 'general' | 'playback' | 'spatial' | 'presets'

const PLAYBACK_MODES: { value: PlaybackMode; label: string; icon: string }[] = [
  { value: 'once', label: 'Once', icon: '▶' },
  { value: 'loop', label: 'Loop', icon: '🔁' },
  { value: 'ping-pong', label: 'Ping-Pong', icon: '↔' },
]

const FADE_TYPES: { value: FadeType; label: string }[] = [
  { value: 'linear', label: 'Linear' },
  { value: 'exponential', label: 'Exponential' },
  { value: 'logarithmic', label: 'Logarithmic' },
]

export function EnhancedAudioConfigPanel({
  config,
  category,
  onConfigChange,
}: EnhancedAudioConfigPanelProps) {
  const [activeTab, setActiveTab] = useState<TabType>('general')

  const handleNumberChange = (key: keyof AudioConfig, value: string, min: number, max: number) => {
    const num = parseFloat(value)
    if (!isNaN(num)) {
      const clamped = Math.max(min, Math.min(max, num))
      onConfigChange({ [key]: clamped })
    }
  }

  const handleSpatialChange = (spatial: SpatialConfig | null) => {
    onConfigChange({ spatial })
  }

  const handlePresetSelect = (presetConfig: Partial<AudioConfig>) => {
    onConfigChange(presetConfig)
    setActiveTab('general')
  }

  const tabs: { id: TabType; label: string; icon: string }[] = [
    { id: 'general', label: 'General', icon: '🎚️' },
    { id: 'playback', label: 'Playback', icon: '▶️' },
    { id: 'spatial', label: '3D Audio', icon: '🔊' },
    { id: 'presets', label: 'Presets', icon: '⚡' },
  ]

  return (
    <div data-testid="enhanced-audio-config-panel" style={styles.container}>
      {/* Tabs */}
      <div style={styles.tabs}>
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            style={{
              ...styles.tab,
              ...(activeTab === tab.id ? styles.tabActive : {}),
            }}
            onClick={() => setActiveTab(tab.id)}
          >
            {tab.icon} {tab.label}
          </button>
        ))}
      </div>

      {/* Tab content */}
      <div style={styles.tabContent}>
        {activeTab === 'general' && (
          <>
            {/* Basic Settings */}
            <div style={styles.section}>
              <div style={styles.sectionTitle}>
                <span style={styles.sectionIcon}>📝</span>
                Basic Settings
              </div>

              <div style={styles.row}>
                <span style={styles.label}>Name</span>
                <input
                  type="text"
                  value={config.name}
                  onChange={(e) => onConfigChange({ name: e.target.value })}
                  style={{ ...styles.input, ...styles.textInput }}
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
                  {config.pan === 0
                    ? 'Center'
                    : config.pan < 0
                    ? `L${Math.abs(Math.round(config.pan * 100))}`
                    : `R${Math.round(config.pan * 100)}`}
                </span>
              </div>
            </div>

            {/* Variation Settings */}
            <div style={styles.section}>
              <div style={styles.sectionTitle}>
                <span style={styles.sectionIcon}>🎲</span>
                Random Variation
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
                Adds random variation each time the sound plays for more natural feel.
              </div>
            </div>

            {/* Priority & Instances */}
            <div style={styles.section}>
              <div style={styles.sectionTitle}>
                <span style={styles.sectionIcon}>⚙️</span>
                Instance Control
              </div>

              <div style={styles.row}>
                <span style={styles.label}>Priority (0-10)</span>
                <input
                  type="number"
                  value={config.priority}
                  onChange={(e) => handleNumberChange('priority', e.target.value, 0, 10)}
                  style={styles.input}
                  min="0"
                  max="10"
                />
              </div>
              <div style={styles.hint}>Higher priority sounds won't be culled when voice limit is reached.</div>

              <div style={{ ...styles.row, marginTop: '12px' }}>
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
                <span style={styles.label}>Cooldown (seconds)</span>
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
          </>
        )}

        {activeTab === 'playback' && (
          <>
            {/* Playback Mode */}
            <div style={styles.section}>
              <div style={styles.sectionTitle}>
                <span style={styles.sectionIcon}>▶️</span>
                Playback Mode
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
                      {mode.icon} {mode.label}
                    </button>
                  ))}
                </div>
              </div>

              {config.playbackMode !== 'once' && (
                <div style={styles.loopSettings}>
                  <div style={styles.row}>
                    <span style={styles.label}>Loop Start (seconds)</span>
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
                    <span style={styles.label}>Loop End (seconds)</span>
                    <input
                      type="number"
                      value={config.loopEnd}
                      onChange={(e) => handleNumberChange('loopEnd', e.target.value, 0, 9999)}
                      style={styles.input}
                      step="0.1"
                      min="0"
                    />
                  </div>
                  <div style={styles.hint}>Set Loop End to 0 to loop until end of file</div>
                </div>
              )}
            </div>

            {/* Fade Settings */}
            <div style={styles.section}>
              <div style={styles.sectionTitle}>
                <span style={styles.sectionIcon}>📈</span>
                Fade Settings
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

              <div style={styles.twoColumn}>
                <div>
                  <div style={styles.row}>
                    <span style={styles.label}>Fade In</span>
                    <input
                      type="number"
                      value={config.fadeIn}
                      onChange={(e) => handleNumberChange('fadeIn', e.target.value, 0, 30)}
                      style={styles.input}
                      step="0.1"
                      min="0"
                    />
                  </div>
                  <div style={styles.hint}>seconds</div>
                </div>
                <div>
                  <div style={styles.row}>
                    <span style={styles.label}>Fade Out</span>
                    <input
                      type="number"
                      value={config.fadeOut}
                      onChange={(e) => handleNumberChange('fadeOut', e.target.value, 0, 30)}
                      style={styles.input}
                      step="0.1"
                      min="0"
                    />
                  </div>
                  <div style={styles.hint}>seconds</div>
                </div>
              </div>
            </div>
          </>
        )}

        {activeTab === 'spatial' && (
          <SpatialAudioEditor
            config={config.spatial}
            onChange={handleSpatialChange}
          />
        )}

        {activeTab === 'presets' && (
          <AudioPresetSelector
            currentCategory={category}
            onPresetSelect={handlePresetSelect}
          />
        )}
      </div>
    </div>
  )
}

export default EnhancedAudioConfigPanel
