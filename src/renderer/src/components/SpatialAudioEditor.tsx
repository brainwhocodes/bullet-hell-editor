/**
 * Spatial audio configuration editor.
 *
 * Provides controls for 3D audio positioning settings.
 *
 * @module components/SpatialAudioEditor
 */

import { type CSSProperties } from 'react'
import type { SpatialConfig } from '../types/audio'
import { createDefaultSpatialConfig } from '../types/audio'

export interface SpatialAudioEditorProps {
  config: SpatialConfig | null
  onChange: (config: SpatialConfig | null) => void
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
    padding: '16px',
    backgroundColor: colors.mantle,
    borderRadius: '8px',
  },
  header: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: '16px',
  },
  title: {
    fontSize: '13px',
    fontWeight: 600,
    color: colors.text,
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  },
  toggle: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  },
  toggleLabel: {
    fontSize: '11px',
    color: colors.subtext,
  },
  toggleSwitch: {
    width: '36px',
    height: '20px',
    borderRadius: '10px',
    backgroundColor: colors.surface0,
    position: 'relative',
    cursor: 'pointer',
    transition: 'background-color 0.2s ease',
  },
  toggleSwitchActive: {
    backgroundColor: colors.blue,
  },
  toggleKnob: {
    position: 'absolute',
    width: '16px',
    height: '16px',
    borderRadius: '50%',
    backgroundColor: colors.text,
    top: '2px',
    left: '2px',
    transition: 'left 0.2s ease',
  },
  toggleKnobActive: {
    left: '18px',
  },
  content: {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
  },
  row: {
    display: 'flex',
    alignItems: 'center',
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
    width: '100px',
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
  visualization: {
    marginTop: '16px',
    padding: '16px',
    backgroundColor: colors.base,
    borderRadius: '8px',
    position: 'relative',
  },
  visualizationTitle: {
    fontSize: '10px',
    color: colors.overlay,
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
    marginBottom: '12px',
  },
  distanceGraph: {
    height: '60px',
    display: 'flex',
    alignItems: 'flex-end',
    gap: '1px',
    borderBottom: `1px solid ${colors.surface0}`,
    paddingBottom: '4px',
  },
  graphBar: {
    flex: 1,
    backgroundColor: colors.blue,
    transition: 'height 0.2s ease',
  },
  graphLabels: {
    display: 'flex',
    justifyContent: 'space-between',
    marginTop: '4px',
    fontSize: '9px',
    color: colors.overlay,
  },
  hint: {
    fontSize: '10px',
    color: colors.overlay,
    marginTop: '12px',
    fontStyle: 'italic',
  },
  disabled: {
    opacity: 0.4,
    pointerEvents: 'none',
  },
}

export function SpatialAudioEditor({ config, onChange }: SpatialAudioEditorProps) {
  const isEnabled = config?.enabled ?? false

  const handleToggle = () => {
    if (!config) {
      onChange(createDefaultSpatialConfig())
    } else {
      onChange({ ...config, enabled: !config.enabled })
    }
  }

  const handleChange = (key: keyof SpatialConfig, value: number | boolean) => {
    if (!config) {
      const newConfig = createDefaultSpatialConfig()
      onChange({ ...newConfig, [key]: value })
    } else {
      onChange({ ...config, [key]: value })
    }
  }

  // Calculate attenuation curve for visualization
  const getAttenuation = (distance: number): number => {
    if (!config) return 1
    const { minDistance, maxDistance, rolloff } = config
    if (distance <= minDistance) return 1
    if (distance >= maxDistance) return 0
    const range = maxDistance - minDistance
    const d = distance - minDistance
    return Math.pow(1 - d / range, rolloff)
  }

  const graphBars = 20
  const currentConfig = config || createDefaultSpatialConfig()

  return (
    <div data-testid="spatial-audio-editor" style={styles.container}>
      <div style={styles.header}>
        <div style={styles.title}>
          <span>🔊</span>
          3D Spatial Audio
        </div>
        <div style={styles.toggle}>
          <span style={styles.toggleLabel}>{isEnabled ? 'Enabled' : 'Disabled'}</span>
          <div
            style={{
              ...styles.toggleSwitch,
              ...(isEnabled ? styles.toggleSwitchActive : {}),
            }}
            onClick={handleToggle}
          >
            <div
              style={{
                ...styles.toggleKnob,
                ...(isEnabled ? styles.toggleKnobActive : {}),
              }}
            />
          </div>
        </div>
      </div>

      <div style={isEnabled ? styles.content : { ...styles.content, ...styles.disabled }}>
        <div style={styles.row}>
          <span style={styles.label}>Min Distance</span>
          <input
            type="number"
            value={currentConfig.minDistance}
            onChange={(e) => handleChange('minDistance', Math.max(0, parseFloat(e.target.value) || 0))}
            style={styles.input}
            min="0"
            step="10"
          />
        </div>

        <div style={styles.row}>
          <span style={styles.label}>Max Distance</span>
          <input
            type="number"
            value={currentConfig.maxDistance}
            onChange={(e) => handleChange('maxDistance', Math.max(1, parseFloat(e.target.value) || 100))}
            style={styles.input}
            min="1"
            step="100"
          />
        </div>

        <div style={styles.row}>
          <span style={styles.label}>Rolloff Factor</span>
          <input
            type="range"
            min="0.1"
            max="3"
            step="0.1"
            value={currentConfig.rolloff}
            onChange={(e) => handleChange('rolloff', parseFloat(e.target.value))}
            style={styles.slider}
          />
          <span style={styles.sliderValue}>{currentConfig.rolloff.toFixed(1)}</span>
        </div>

        <div style={styles.row}>
          <span style={styles.label}>Doppler Effect</span>
          <input
            type="range"
            min="0"
            max="2"
            step="0.1"
            value={currentConfig.doppler}
            onChange={(e) => handleChange('doppler', parseFloat(e.target.value))}
            style={styles.slider}
          />
          <span style={styles.sliderValue}>{currentConfig.doppler.toFixed(1)}</span>
        </div>

        {/* Attenuation visualization */}
        <div style={styles.visualization}>
          <div style={styles.visualizationTitle}>Attenuation Curve</div>
          <div style={styles.distanceGraph}>
            {Array.from({ length: graphBars }).map((_, i) => {
              const distance = (currentConfig.maxDistance / graphBars) * (i + 1)
              const attenuation = getAttenuation(distance)
              return (
                <div
                  key={i}
                  style={{
                    ...styles.graphBar,
                    height: `${attenuation * 100}%`,
                    opacity: 0.3 + attenuation * 0.7,
                  }}
                />
              )
            })}
          </div>
          <div style={styles.graphLabels}>
            <span>0</span>
            <span>{currentConfig.minDistance}</span>
            <span>{currentConfig.maxDistance}</span>
          </div>
        </div>

        <div style={styles.hint}>
          Sound attenuates based on distance from the listener position.
        </div>
      </div>
    </div>
  )
}

export default SpatialAudioEditor
