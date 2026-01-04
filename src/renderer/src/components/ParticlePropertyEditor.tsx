/**
 * Particle property editor component.
 *
 * Specialized editor for particle configuration with
 * range sliders, physics controls, and visual feedback.
 *
 * @module components/ParticlePropertyEditor
 */

import { type CSSProperties } from 'react'
import type { ParticleConfig, ValueRange, BlendMode } from '../types/vfx'
import { ColorGradientEditor } from './ColorGradientEditor'

export interface ParticlePropertyEditorProps {
  config: ParticleConfig
  onChange: (updates: Partial<ParticleConfig>) => void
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
  peach: '#fab387',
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
  row: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    marginBottom: '12px',
  },
  label: {
    flex: '0 0 100px',
    fontSize: '12px',
    color: colors.subtext,
  },
  rangeContainer: {
    flex: 1,
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  },
  rangeLabel: {
    fontSize: '10px',
    color: colors.overlay,
    width: '30px',
  },
  rangeInput: {
    width: '60px',
    padding: '4px 8px',
    backgroundColor: colors.base,
    border: `1px solid ${colors.surface0}`,
    borderRadius: '4px',
    color: colors.text,
    fontSize: '11px',
    textAlign: 'center',
  },
  rangeDivider: {
    color: colors.overlay,
    fontSize: '12px',
  },
  slider: {
    flex: 1,
    height: '4px',
  },
  sliderValue: {
    width: '50px',
    textAlign: 'right',
    fontSize: '12px',
    color: colors.text,
  },
  select: {
    flex: 1,
    padding: '6px 10px',
    backgroundColor: colors.base,
    border: `1px solid ${colors.surface0}`,
    borderRadius: '4px',
    color: colors.text,
    fontSize: '12px',
  },
  checkbox: {
    width: '16px',
    height: '16px',
  },
  physicsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(2, 1fr)',
    gap: '12px',
  },
  physicsCard: {
    padding: '12px',
    backgroundColor: colors.base,
    borderRadius: '6px',
  },
  physicsLabel: {
    fontSize: '11px',
    color: colors.overlay,
    marginBottom: '8px',
    display: 'flex',
    alignItems: 'center',
    gap: '4px',
  },
  physicsValue: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  },
  blendModeGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(4, 1fr)',
    gap: '6px',
  },
  blendButton: {
    padding: '8px',
    backgroundColor: colors.base,
    border: `1px solid ${colors.surface0}`,
    borderRadius: '4px',
    color: colors.overlay,
    fontSize: '10px',
    cursor: 'pointer',
    transition: 'all 0.15s ease',
    textTransform: 'capitalize',
  },
  blendButtonActive: {
    borderColor: colors.blue,
    color: colors.blue,
    backgroundColor: `${colors.blue}11`,
  },
  presetRow: {
    display: 'flex',
    gap: '6px',
    flexWrap: 'wrap',
    marginTop: '8px',
  },
  presetButton: {
    padding: '4px 10px',
    backgroundColor: colors.base,
    border: `1px solid ${colors.surface0}`,
    borderRadius: '4px',
    color: colors.text,
    fontSize: '10px',
    cursor: 'pointer',
    transition: 'all 0.15s ease',
  },
}

interface RangeEditorProps {
  label: string
  value: ValueRange
  onChange: (value: ValueRange) => void
  min?: number
  max?: number
  step?: number
  unit?: string
}

function RangeEditor({ label, value, onChange, min = 0, max = 100, step = 1, unit = '' }: RangeEditorProps) {
  return (
    <div style={styles.row}>
      <label style={styles.label}>{label}</label>
      <div style={styles.rangeContainer}>
        <span style={styles.rangeLabel}>Min</span>
        <input
          type="number"
          value={value.min}
          onChange={(e) => onChange({ ...value, min: parseFloat(e.target.value) || 0 })}
          min={min}
          max={max}
          step={step}
          style={styles.rangeInput}
        />
        <span style={styles.rangeDivider}>—</span>
        <span style={styles.rangeLabel}>Max</span>
        <input
          type="number"
          value={value.max}
          onChange={(e) => onChange({ ...value, max: parseFloat(e.target.value) || 0 })}
          min={min}
          max={max}
          step={step}
          style={styles.rangeInput}
        />
        {unit && <span style={{ fontSize: '10px', color: colors.overlay }}>{unit}</span>}
      </div>
    </div>
  )
}

const PARTICLE_PRESETS = [
  {
    name: 'Fire Ember',
    config: {
      lifetime: { min: 0.8, max: 1.5 },
      speed: { min: 30, max: 80 },
      size: { min: 3, max: 6 },
      gravity: -50,
      drag: 0.1,
      sizeOverLifetime: 0,
    },
  },
  {
    name: 'Spark',
    config: {
      lifetime: { min: 0.1, max: 0.4 },
      speed: { min: 200, max: 400 },
      size: { min: 2, max: 4 },
      gravity: 100,
      drag: 0.3,
      sizeOverLifetime: 0,
    },
  },
  {
    name: 'Smoke',
    config: {
      lifetime: { min: 1, max: 3 },
      speed: { min: 10, max: 40 },
      size: { min: 8, max: 20 },
      gravity: -20,
      drag: 0.2,
      sizeOverLifetime: 2,
    },
  },
  {
    name: 'Rain',
    config: {
      lifetime: { min: 0.5, max: 1.5 },
      speed: { min: 300, max: 500 },
      angle: { min: 85, max: 95 },
      size: { min: 1, max: 3 },
      gravity: 200,
      drag: 0,
      sizeOverLifetime: 1,
    },
  },
  {
    name: 'Snow',
    config: {
      lifetime: { min: 2, max: 5 },
      speed: { min: 20, max: 50 },
      size: { min: 2, max: 5 },
      gravity: 30,
      drag: 0.5,
      sizeOverLifetime: 0.8,
    },
  },
  {
    name: 'Confetti',
    config: {
      lifetime: { min: 1, max: 3 },
      speed: { min: 50, max: 150 },
      angularVelocity: { min: -180, max: 180 },
      size: { min: 4, max: 8 },
      gravity: 100,
      drag: 0.3,
      sizeOverLifetime: 1,
    },
  },
]

const BLEND_MODES: BlendMode[] = ['normal', 'additive', 'multiply', 'screen']

export function ParticlePropertyEditor({ config, onChange }: ParticlePropertyEditorProps) {
  const handlePresetSelect = (preset: (typeof PARTICLE_PRESETS)[0]) => {
    onChange(preset.config as Partial<ParticleConfig>)
  }

  return (
    <div data-testid="particle-property-editor" style={styles.container}>
      {/* Lifetime & Speed */}
      <div style={styles.section}>
        <div style={styles.sectionTitle}>
          <span>⏱️</span>
          <span>Lifetime & Speed</span>
        </div>

        <RangeEditor
          label="Lifetime"
          value={config.lifetime}
          onChange={(v) => onChange({ lifetime: v })}
          min={0.1}
          max={10}
          step={0.1}
          unit="s"
        />

        <RangeEditor
          label="Speed"
          value={config.speed}
          onChange={(v) => onChange({ speed: v })}
          min={0}
          max={1000}
          unit="px/s"
        />

        <RangeEditor
          label="Angle"
          value={config.angle}
          onChange={(v) => onChange({ angle: v })}
          min={0}
          max={360}
          unit="°"
        />
      </div>

      {/* Size */}
      <div style={styles.section}>
        <div style={styles.sectionTitle}>
          <span>📐</span>
          <span>Size</span>
        </div>

        <RangeEditor
          label="Initial Size"
          value={config.size}
          onChange={(v) => onChange({ size: v })}
          min={1}
          max={100}
          unit="px"
        />

        <div style={styles.row}>
          <label style={styles.label}>Size Over Life</label>
          <input
            type="range"
            value={config.sizeOverLifetime}
            onChange={(e) => onChange({ sizeOverLifetime: parseFloat(e.target.value) })}
            min={0}
            max={3}
            step={0.1}
            style={styles.slider}
          />
          <span style={styles.sliderValue}>{config.sizeOverLifetime.toFixed(1)}x</span>
        </div>
        <div style={{ fontSize: '10px', color: colors.overlay, marginTop: '-8px', marginLeft: '112px' }}>
          {config.sizeOverLifetime < 1
            ? 'Shrinks over lifetime'
            : config.sizeOverLifetime > 1
              ? 'Grows over lifetime'
              : 'Constant size'}
        </div>
      </div>

      {/* Physics */}
      <div style={styles.section}>
        <div style={styles.sectionTitle}>
          <span>🌍</span>
          <span>Physics</span>
        </div>

        <div style={styles.physicsGrid}>
          <div style={styles.physicsCard}>
            <div style={styles.physicsLabel}>
              <span>⬇️</span>
              <span>Gravity</span>
            </div>
            <div style={styles.physicsValue}>
              <input
                type="range"
                value={config.gravity}
                onChange={(e) => onChange({ gravity: parseFloat(e.target.value) })}
                min={-500}
                max={500}
                style={{ ...styles.slider, flex: 1 }}
              />
              <input
                type="number"
                value={config.gravity}
                onChange={(e) => onChange({ gravity: parseFloat(e.target.value) || 0 })}
                style={{ ...styles.rangeInput, width: '50px' }}
              />
            </div>
          </div>

          <div style={styles.physicsCard}>
            <div style={styles.physicsLabel}>
              <span>💨</span>
              <span>Drag</span>
            </div>
            <div style={styles.physicsValue}>
              <input
                type="range"
                value={config.drag}
                onChange={(e) => onChange({ drag: parseFloat(e.target.value) })}
                min={0}
                max={1}
                step={0.05}
                style={{ ...styles.slider, flex: 1 }}
              />
              <span style={{ fontSize: '11px', color: colors.text }}>{(config.drag * 100).toFixed(0)}%</span>
            </div>
          </div>
        </div>

        <RangeEditor
          label="Angular Velocity"
          value={config.angularVelocity}
          onChange={(v) => onChange({ angularVelocity: v })}
          min={-360}
          max={360}
          unit="°/s"
        />

        <div style={styles.row}>
          <label style={styles.label}>Face Direction</label>
          <input
            type="checkbox"
            checked={config.rotateToDirection}
            onChange={(e) => onChange({ rotateToDirection: e.target.checked })}
            style={styles.checkbox}
          />
          <span style={{ fontSize: '10px', color: colors.overlay }}>
            Particles rotate to face their movement direction
          </span>
        </div>
      </div>

      {/* Blend Mode */}
      <div style={styles.section}>
        <div style={styles.sectionTitle}>
          <span>🎨</span>
          <span>Blend Mode</span>
        </div>

        <div style={styles.blendModeGrid}>
          {BLEND_MODES.map((mode) => (
            <button
              key={mode}
              type="button"
              style={{
                ...styles.blendButton,
                ...(config.blendMode === mode ? styles.blendButtonActive : {}),
              }}
              onClick={() => onChange({ blendMode: mode })}
            >
              {mode}
            </button>
          ))}
        </div>
      </div>

      {/* Color Over Lifetime */}
      <div style={styles.section}>
        <div style={styles.sectionTitle}>
          <span>🌈</span>
          <span>Color Over Lifetime</span>
        </div>

        <ColorGradientEditor
          stops={config.colorOverLifetime}
          onChange={(stops) => onChange({ colorOverLifetime: stops })}
        />
      </div>

      {/* Presets */}
      <div style={styles.section}>
        <div style={styles.sectionTitle}>
          <span>✨</span>
          <span>Quick Presets</span>
        </div>

        <div style={styles.presetRow}>
          {PARTICLE_PRESETS.map((preset, index) => (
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

export default ParticlePropertyEditor
