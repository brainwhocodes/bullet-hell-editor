/**
 * Particle emitter editor component.
 *
 * Specialized editor for particle system emitter configuration
 * with visual shape preview and burst controls.
 *
 * @module components/ParticleEmitterEditor
 */

import { useState, type CSSProperties } from 'react'
import type { EmitterConfig, EmissionShape } from '../types/vfx'

export interface ParticleEmitterEditorProps {
  config: EmitterConfig
  onChange: (updates: Partial<EmitterConfig>) => void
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
    gap: '16px',
  },
  section: {
    backgroundColor: colors.mantle,
    borderRadius: '8px',
    padding: '16px',
    border: `1px solid ${colors.surface0}`,
  },
  sectionTitle: {
    fontSize: '13px',
    fontWeight: 600,
    color: colors.text,
    marginBottom: '12px',
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  },
  shapeGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(5, 1fr)',
    gap: '8px',
    marginBottom: '16px',
  },
  shapeButton: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '4px',
    padding: '12px 8px',
    backgroundColor: colors.base,
    border: `1px solid ${colors.surface0}`,
    borderRadius: '6px',
    cursor: 'pointer',
    transition: 'all 0.15s ease',
    color: colors.overlay,
  },
  shapeButtonActive: {
    borderColor: colors.blue,
    color: colors.blue,
    backgroundColor: `${colors.blue}11`,
  },
  shapeIcon: {
    fontSize: '20px',
  },
  shapeLabel: {
    fontSize: '10px',
    textTransform: 'uppercase',
  },
  shapePreview: {
    position: 'relative',
    width: '100%',
    height: '120px',
    backgroundColor: colors.base,
    borderRadius: '6px',
    overflow: 'hidden',
    marginTop: '8px',
  },
  shapeCanvas: {
    width: '100%',
    height: '100%',
  },
  row: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    marginBottom: '12px',
  },
  label: {
    flex: '0 0 120px',
    fontSize: '12px',
    color: colors.subtext,
  },
  input: {
    flex: 1,
    padding: '6px 10px',
    backgroundColor: colors.base,
    border: `1px solid ${colors.surface0}`,
    borderRadius: '4px',
    color: colors.text,
    fontSize: '12px',
    textAlign: 'center',
  },
  checkbox: {
    width: '16px',
    height: '16px',
  },
  slider: {
    flex: 1,
    height: '4px',
  },
  sliderValue: {
    width: '60px',
    textAlign: 'right',
    fontSize: '12px',
    color: colors.text,
  },
  burstSection: {
    padding: '12px',
    backgroundColor: colors.base,
    borderRadius: '6px',
    marginTop: '8px',
  },
  burstRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    marginBottom: '8px',
  },
  burstLabel: {
    fontSize: '11px',
    color: colors.overlay,
    width: '80px',
  },
  burstInput: {
    flex: 1,
    padding: '4px 8px',
    backgroundColor: colors.mantle,
    border: `1px solid ${colors.surface0}`,
    borderRadius: '4px',
    color: colors.text,
    fontSize: '11px',
    textAlign: 'center',
  },
  presetGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(3, 1fr)',
    gap: '6px',
    marginTop: '12px',
  },
  presetButton: {
    padding: '8px',
    backgroundColor: colors.base,
    border: `1px solid ${colors.surface0}`,
    borderRadius: '4px',
    color: colors.text,
    fontSize: '11px',
    cursor: 'pointer',
    transition: 'all 0.15s ease',
  },
}

const SHAPE_ICONS: Record<EmissionShape, string> = {
  point: '•',
  circle: '○',
  rectangle: '▭',
  line: '―',
  cone: '◣',
}

const EMITTER_PRESETS = [
  {
    name: 'Fountain',
    config: {
      shape: 'point' as EmissionShape,
      emissionRate: 50,
      burstCount: 0,
      duration: 0,
      loop: true,
    },
  },
  {
    name: 'Burst',
    config: {
      shape: 'point' as EmissionShape,
      emissionRate: 0,
      burstCount: 30,
      duration: 0.1,
      loop: false,
    },
  },
  {
    name: 'Ring',
    config: {
      shape: 'circle' as EmissionShape,
      emissionRate: 30,
      burstCount: 0,
      duration: 0,
      loop: true,
      emitFromEdge: true,
      radius: 50,
    },
  },
  {
    name: 'Spray',
    config: {
      shape: 'cone' as EmissionShape,
      emissionRate: 40,
      burstCount: 0,
      duration: 0,
      loop: true,
      coneAngle: 30,
    },
  },
  {
    name: 'Area Fill',
    config: {
      shape: 'rectangle' as EmissionShape,
      emissionRate: 20,
      burstCount: 0,
      duration: 0,
      loop: true,
      width: 100,
      height: 60,
    },
  },
  {
    name: 'Trail',
    config: {
      shape: 'line' as EmissionShape,
      emissionRate: 100,
      burstCount: 0,
      duration: 0,
      loop: true,
      width: 80,
    },
  },
]

export function ParticleEmitterEditor({ config, onChange }: ParticleEmitterEditorProps) {
  const [showAdvanced, setShowAdvanced] = useState(false)

  const handleShapeChange = (shape: EmissionShape) => {
    onChange({ shape })
  }

  const handlePresetSelect = (preset: (typeof EMITTER_PRESETS)[0]) => {
    onChange(preset.config)
  }

  const renderShapeParams = () => {
    switch (config.shape) {
      case 'circle':
        return (
          <>
            <div style={styles.row}>
              <label style={styles.label}>Radius</label>
              <input
                type="number"
                value={config.radius}
                onChange={(e) => onChange({ radius: parseFloat(e.target.value) || 0 })}
                min={1}
                max={200}
                style={styles.input}
              />
            </div>
            <div style={styles.row}>
              <label style={styles.label}>Emit From Edge</label>
              <input
                type="checkbox"
                checked={config.emitFromEdge}
                onChange={(e) => onChange({ emitFromEdge: e.target.checked })}
                style={styles.checkbox}
              />
            </div>
          </>
        )
      case 'rectangle':
        return (
          <>
            <div style={styles.row}>
              <label style={styles.label}>Width</label>
              <input
                type="number"
                value={config.width}
                onChange={(e) => onChange({ width: parseFloat(e.target.value) || 0 })}
                min={1}
                max={500}
                style={styles.input}
              />
            </div>
            <div style={styles.row}>
              <label style={styles.label}>Height</label>
              <input
                type="number"
                value={config.height}
                onChange={(e) => onChange({ height: parseFloat(e.target.value) || 0 })}
                min={1}
                max={500}
                style={styles.input}
              />
            </div>
            <div style={styles.row}>
              <label style={styles.label}>Emit From Edge</label>
              <input
                type="checkbox"
                checked={config.emitFromEdge}
                onChange={(e) => onChange({ emitFromEdge: e.target.checked })}
                style={styles.checkbox}
              />
            </div>
          </>
        )
      case 'line':
        return (
          <div style={styles.row}>
            <label style={styles.label}>Length</label>
            <input
              type="number"
              value={config.width}
              onChange={(e) => onChange({ width: parseFloat(e.target.value) || 0 })}
              min={1}
              max={500}
              style={styles.input}
            />
          </div>
        )
      case 'cone':
        return (
          <>
            <div style={styles.row}>
              <label style={styles.label}>Cone Angle</label>
              <input
                type="range"
                value={config.coneAngle}
                onChange={(e) => onChange({ coneAngle: parseFloat(e.target.value) })}
                min={1}
                max={180}
                style={styles.slider}
              />
              <span style={styles.sliderValue}>{config.coneAngle}°</span>
            </div>
            <div style={styles.row}>
              <label style={styles.label}>Radius</label>
              <input
                type="number"
                value={config.radius}
                onChange={(e) => onChange({ radius: parseFloat(e.target.value) || 0 })}
                min={1}
                max={200}
                style={styles.input}
              />
            </div>
          </>
        )
      default:
        return null
    }
  }

  return (
    <div data-testid="particle-emitter-editor" style={styles.container}>
      {/* Shape Selection */}
      <div style={styles.section}>
        <div style={styles.sectionTitle}>
          <span>🔶</span>
          <span>Emission Shape</span>
        </div>

        <div style={styles.shapeGrid}>
          {(Object.keys(SHAPE_ICONS) as EmissionShape[]).map((shape) => (
            <button
              key={shape}
              type="button"
              style={{
                ...styles.shapeButton,
                ...(config.shape === shape ? styles.shapeButtonActive : {}),
              }}
              onClick={() => handleShapeChange(shape)}
            >
              <span style={styles.shapeIcon}>{SHAPE_ICONS[shape]}</span>
              <span style={styles.shapeLabel}>{shape}</span>
            </button>
          ))}
        </div>

        {/* Shape-specific parameters */}
        {renderShapeParams()}
      </div>

      {/* Emission Rate */}
      <div style={styles.section}>
        <div style={styles.sectionTitle}>
          <span>📈</span>
          <span>Emission</span>
        </div>

        <div style={styles.row}>
          <label style={styles.label}>Rate (per sec)</label>
          <input
            type="range"
            value={config.emissionRate}
            onChange={(e) => onChange({ emissionRate: parseFloat(e.target.value) })}
            min={0}
            max={500}
            style={styles.slider}
          />
          <span style={styles.sliderValue}>{config.emissionRate}</span>
        </div>

        <div style={styles.row}>
          <label style={styles.label}>Duration</label>
          <input
            type="number"
            value={config.duration}
            onChange={(e) => onChange({ duration: parseFloat(e.target.value) || 0 })}
            min={0}
            max={60}
            step={0.1}
            style={styles.input}
          />
          <span style={{ fontSize: '11px', color: colors.overlay, marginLeft: '4px' }}>
            {config.duration === 0 ? '(∞)' : 's'}
          </span>
        </div>

        <div style={styles.row}>
          <label style={styles.label}>Loop</label>
          <input
            type="checkbox"
            checked={config.loop}
            onChange={(e) => onChange({ loop: e.target.checked })}
            style={styles.checkbox}
          />
        </div>

        <div style={styles.row}>
          <label style={styles.label}>Start Delay</label>
          <input
            type="number"
            value={config.startDelay}
            onChange={(e) => onChange({ startDelay: parseFloat(e.target.value) || 0 })}
            min={0}
            max={10}
            step={0.1}
            style={styles.input}
          />
        </div>
      </div>

      {/* Burst Mode */}
      <div style={styles.section}>
        <div style={styles.sectionTitle}>
          <span>💥</span>
          <span>Burst Mode</span>
        </div>

        <div style={styles.burstSection}>
          <div style={styles.burstRow}>
            <span style={styles.burstLabel}>Burst Count</span>
            <input
              type="number"
              value={config.burstCount}
              onChange={(e) => onChange({ burstCount: parseInt(e.target.value) || 0 })}
              min={0}
              max={100}
              style={styles.burstInput}
            />
          </div>
          <div style={{ fontSize: '10px', color: colors.overlay, marginTop: '4px' }}>
            {config.burstCount > 0
              ? `Emits ${config.burstCount} particles instantly on start`
              : 'Set burst count > 0 to enable burst mode'}
          </div>
        </div>
      </div>

      {/* Presets */}
      <div style={styles.section}>
        <div style={styles.sectionTitle}>
          <span>✨</span>
          <span>Quick Presets</span>
        </div>

        <div style={styles.presetGrid}>
          {EMITTER_PRESETS.map((preset, index) => (
            <button
              key={index}
              type="button"
              style={styles.presetButton}
              onClick={() => handlePresetSelect(preset)}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = colors.blue
                e.currentTarget.style.color = colors.blue
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = colors.surface0
                e.currentTarget.style.color = colors.text
              }}
            >
              {preset.name}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}

export default ParticleEmitterEditor
