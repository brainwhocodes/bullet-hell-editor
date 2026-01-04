/**
 * VFX configuration panel component.
 *
 * Provides editing controls for VFX effect configurations.
 *
 * @module components/VfxConfigPanel
 */

import { type CSSProperties } from 'react'
import type {
  VfxConfig,
  VfxType,
  ParticleSystemConfig,
  ExplosionConfig,
  TrailConfig,
  FlashConfig,
  ShockwaveConfig,
  ScreenEffectConfig,
  ColorStop,
  ValueRange,
  BlendMode,
  EasingType,
  EmissionShape,
} from '../types/vfx'
import { EnhancedParticlePanel } from './EnhancedParticlePanel'

export interface VfxConfigPanelProps {
  config: VfxConfig
  type: VfxType
  onConfigChange: (updates: Partial<VfxConfig>) => void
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
}

const styles: Record<string, CSSProperties> = {
  container: {
    display: 'flex',
    flexDirection: 'column',
    gap: '24px',
  },
  section: {
    backgroundColor: colors.mantle,
    borderRadius: '8px',
    padding: '16px',
    border: `1px solid ${colors.surface0}`,
  },
  sectionTitle: {
    fontSize: '14px',
    fontWeight: 600,
    color: colors.text,
    marginBottom: '16px',
    paddingBottom: '8px',
    borderBottom: `1px solid ${colors.surface0}`,
  },
  row: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    marginBottom: '12px',
  },
  label: {
    flex: '0 0 140px',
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
  },
  inputSmall: {
    width: '70px',
    padding: '6px 10px',
    backgroundColor: colors.base,
    border: `1px solid ${colors.surface0}`,
    borderRadius: '4px',
    color: colors.text,
    fontSize: '12px',
    textAlign: 'center',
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
  colorInput: {
    width: '40px',
    height: '28px',
    padding: '2px',
    backgroundColor: colors.base,
    border: `1px solid ${colors.surface0}`,
    borderRadius: '4px',
    cursor: 'pointer',
  },
  rangeRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    flex: 1,
  },
  rangeLabel: {
    fontSize: '10px',
    color: colors.overlay,
    width: '30px',
  },
  checkbox: {
    width: '16px',
    height: '16px',
  },
  colorStopList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
    marginTop: '8px',
  },
  colorStop: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    padding: '8px',
    backgroundColor: colors.base,
    borderRadius: '4px',
  },
  addButton: {
    padding: '6px 12px',
    backgroundColor: colors.surface0,
    border: 'none',
    borderRadius: '4px',
    color: colors.text,
    fontSize: '11px',
    cursor: 'pointer',
    marginTop: '8px',
  },
  removeButton: {
    padding: '4px 8px',
    backgroundColor: 'transparent',
    border: 'none',
    color: colors.red,
    fontSize: '12px',
    cursor: 'pointer',
  },
  slider: {
    flex: 1,
    height: '4px',
  },
}

interface NumberInputProps {
  value: number
  onChange: (value: number) => void
  min?: number
  max?: number
  step?: number
  style?: CSSProperties
}

function NumberInput({ value, onChange, min, max, step = 1, style }: NumberInputProps) {
  return (
    <input
      type="number"
      value={value}
      onChange={(e) => onChange(parseFloat(e.target.value) || 0)}
      min={min}
      max={max}
      step={step}
      style={{ ...styles.inputSmall, ...style }}
    />
  )
}

interface RangeInputProps {
  label: string
  value: ValueRange
  onChange: (value: ValueRange) => void
  min?: number
  max?: number
  step?: number
}

function RangeInput({ label, value, onChange, min, max, step = 1 }: RangeInputProps) {
  return (
    <div style={styles.row}>
      <label style={styles.label}>{label}</label>
      <div style={styles.rangeRow}>
        <span style={styles.rangeLabel}>Min</span>
        <NumberInput
          value={value.min}
          onChange={(v) => onChange({ ...value, min: v })}
          min={min}
          max={max}
          step={step}
        />
        <span style={styles.rangeLabel}>Max</span>
        <NumberInput
          value={value.max}
          onChange={(v) => onChange({ ...value, max: v })}
          min={min}
          max={max}
          step={step}
        />
      </div>
    </div>
  )
}

interface ColorStopEditorProps {
  stops: ColorStop[]
  onChange: (stops: ColorStop[]) => void
}

function ColorStopEditor({ stops, onChange }: ColorStopEditorProps) {
  const handleStopChange = (index: number, updates: Partial<ColorStop>) => {
    const newStops = [...stops]
    newStops[index] = { ...newStops[index], ...updates }
    onChange(newStops)
  }

  const handleAddStop = () => {
    const newStop: ColorStop = {
      position: 0.5,
      color: '#ffffff',
      alpha: 1,
    }
    onChange([...stops, newStop].sort((a, b) => a.position - b.position))
  }

  const handleRemoveStop = (index: number) => {
    if (stops.length <= 2) return // Keep at least 2 stops
    onChange(stops.filter((_, i) => i !== index))
  }

  return (
    <div>
      <div style={styles.colorStopList}>
        {stops.map((stop, index) => (
          <div key={index} style={styles.colorStop}>
            <input
              type="color"
              value={stop.color}
              onChange={(e) => handleStopChange(index, { color: e.target.value })}
              style={styles.colorInput}
            />
            <span style={styles.rangeLabel}>Pos</span>
            <NumberInput
              value={stop.position}
              onChange={(v) => handleStopChange(index, { position: Math.max(0, Math.min(1, v)) })}
              min={0}
              max={1}
              step={0.1}
            />
            <span style={styles.rangeLabel}>Alpha</span>
            <NumberInput
              value={stop.alpha}
              onChange={(v) => handleStopChange(index, { alpha: Math.max(0, Math.min(1, v)) })}
              min={0}
              max={1}
              step={0.1}
            />
            <button
              type="button"
              style={styles.removeButton}
              onClick={() => handleRemoveStop(index)}
              disabled={stops.length <= 2}
            >
              ×
            </button>
          </div>
        ))}
      </div>
      <button type="button" style={styles.addButton} onClick={handleAddStop}>
        + Add Color Stop
      </button>
    </div>
  )
}

function ParticleSystemPanel({
  config,
  onConfigChange,
}: {
  config: ParticleSystemConfig
  onConfigChange: (updates: Partial<ParticleSystemConfig>) => void
}) {
  const updateParticle = (updates: Partial<typeof config.particle>) => {
    onConfigChange({
      particle: { ...config.particle, ...updates },
    })
  }

  const updateEmitter = (updates: Partial<typeof config.emitter>) => {
    onConfigChange({
      emitter: { ...config.emitter, ...updates },
    })
  }

  return (
    <>
      {/* General settings */}
      <div style={styles.section}>
        <div style={styles.sectionTitle}>General</div>
        <div style={styles.row}>
          <label style={styles.label}>Name</label>
          <input
            type="text"
            value={config.name}
            onChange={(e) => onConfigChange({ name: e.target.value })}
            style={styles.input}
          />
        </div>
        <div style={styles.row}>
          <label style={styles.label}>Max Particles</label>
          <NumberInput
            value={config.maxParticles}
            onChange={(v) => onConfigChange({ maxParticles: v })}
            min={1}
            max={1000}
            style={{ flex: 1 }}
          />
        </div>
        <div style={styles.row}>
          <label style={styles.label}>Playback Speed</label>
          <NumberInput
            value={config.playbackSpeed}
            onChange={(v) => onConfigChange({ playbackSpeed: v })}
            min={0.1}
            max={5}
            step={0.1}
            style={{ flex: 1 }}
          />
        </div>
        <div style={styles.row}>
          <label style={styles.label}>World Space</label>
          <input
            type="checkbox"
            checked={config.worldSpace}
            onChange={(e) => onConfigChange({ worldSpace: e.target.checked })}
            style={styles.checkbox}
          />
        </div>
        <div style={styles.row}>
          <label style={styles.label}>Prewarm</label>
          <input
            type="checkbox"
            checked={config.prewarm}
            onChange={(e) => onConfigChange({ prewarm: e.target.checked })}
            style={styles.checkbox}
          />
        </div>
      </div>

      {/* Emitter settings */}
      <div style={styles.section}>
        <div style={styles.sectionTitle}>Emitter</div>
        <div style={styles.row}>
          <label style={styles.label}>Shape</label>
          <select
            value={config.emitter.shape}
            onChange={(e) => updateEmitter({ shape: e.target.value as EmissionShape })}
            style={styles.select}
          >
            <option value="point">Point</option>
            <option value="circle">Circle</option>
            <option value="rectangle">Rectangle</option>
            <option value="line">Line</option>
            <option value="cone">Cone</option>
          </select>
        </div>
        <div style={styles.row}>
          <label style={styles.label}>Emission Rate</label>
          <NumberInput
            value={config.emitter.emissionRate}
            onChange={(v) => updateEmitter({ emissionRate: v })}
            min={1}
            max={500}
            style={{ flex: 1 }}
          />
        </div>
        <div style={styles.row}>
          <label style={styles.label}>Burst Count</label>
          <NumberInput
            value={config.emitter.burstCount}
            onChange={(v) => updateEmitter({ burstCount: v })}
            min={0}
            max={100}
            style={{ flex: 1 }}
          />
        </div>
        <div style={styles.row}>
          <label style={styles.label}>Duration (0 = ∞)</label>
          <NumberInput
            value={config.emitter.duration}
            onChange={(v) => updateEmitter({ duration: v })}
            min={0}
            max={60}
            step={0.1}
            style={{ flex: 1 }}
          />
        </div>
        <div style={styles.row}>
          <label style={styles.label}>Start Delay</label>
          <NumberInput
            value={config.emitter.startDelay}
            onChange={(v) => updateEmitter({ startDelay: v })}
            min={0}
            max={10}
            step={0.1}
            style={{ flex: 1 }}
          />
        </div>
        <div style={styles.row}>
          <label style={styles.label}>Loop</label>
          <input
            type="checkbox"
            checked={config.emitter.loop}
            onChange={(e) => updateEmitter({ loop: e.target.checked })}
            style={styles.checkbox}
          />
        </div>
        {config.emitter.shape === 'circle' && (
          <div style={styles.row}>
            <label style={styles.label}>Radius</label>
            <NumberInput
              value={config.emitter.radius}
              onChange={(v) => updateEmitter({ radius: v })}
              min={1}
              max={200}
              style={{ flex: 1 }}
            />
          </div>
        )}
        {config.emitter.shape === 'rectangle' && (
          <>
            <div style={styles.row}>
              <label style={styles.label}>Width</label>
              <NumberInput
                value={config.emitter.width}
                onChange={(v) => updateEmitter({ width: v })}
                min={1}
                max={500}
                style={{ flex: 1 }}
              />
            </div>
            <div style={styles.row}>
              <label style={styles.label}>Height</label>
              <NumberInput
                value={config.emitter.height}
                onChange={(v) => updateEmitter({ height: v })}
                min={1}
                max={500}
                style={{ flex: 1 }}
              />
            </div>
          </>
        )}
        {config.emitter.shape === 'cone' && (
          <div style={styles.row}>
            <label style={styles.label}>Cone Angle</label>
            <NumberInput
              value={config.emitter.coneAngle}
              onChange={(v) => updateEmitter({ coneAngle: v })}
              min={1}
              max={180}
              style={{ flex: 1 }}
            />
          </div>
        )}
        <div style={styles.row}>
          <label style={styles.label}>Emit From Edge</label>
          <input
            type="checkbox"
            checked={config.emitter.emitFromEdge}
            onChange={(e) => updateEmitter({ emitFromEdge: e.target.checked })}
            style={styles.checkbox}
          />
        </div>
      </div>

      {/* Particle settings */}
      <div style={styles.section}>
        <div style={styles.sectionTitle}>Particle</div>
        <RangeInput
          label="Lifetime (s)"
          value={config.particle.lifetime}
          onChange={(v) => updateParticle({ lifetime: v })}
          min={0.1}
          max={10}
          step={0.1}
        />
        <RangeInput
          label="Speed (px/s)"
          value={config.particle.speed}
          onChange={(v) => updateParticle({ speed: v })}
          min={0}
          max={1000}
        />
        <RangeInput
          label="Angle (deg)"
          value={config.particle.angle}
          onChange={(v) => updateParticle({ angle: v })}
          min={0}
          max={360}
        />
        <RangeInput
          label="Angular Velocity"
          value={config.particle.angularVelocity}
          onChange={(v) => updateParticle({ angularVelocity: v })}
          min={-360}
          max={360}
        />
        <RangeInput
          label="Size"
          value={config.particle.size}
          onChange={(v) => updateParticle({ size: v })}
          min={1}
          max={100}
        />
        <div style={styles.row}>
          <label style={styles.label}>Size Over Lifetime</label>
          <NumberInput
            value={config.particle.sizeOverLifetime}
            onChange={(v) => updateParticle({ sizeOverLifetime: v })}
            min={0}
            max={3}
            step={0.1}
            style={{ flex: 1 }}
          />
        </div>
        <div style={styles.row}>
          <label style={styles.label}>Gravity</label>
          <NumberInput
            value={config.particle.gravity}
            onChange={(v) => updateParticle({ gravity: v })}
            min={-500}
            max={500}
            style={{ flex: 1 }}
          />
        </div>
        <div style={styles.row}>
          <label style={styles.label}>Drag</label>
          <NumberInput
            value={config.particle.drag}
            onChange={(v) => updateParticle({ drag: v })}
            min={0}
            max={1}
            step={0.1}
            style={{ flex: 1 }}
          />
        </div>
        <div style={styles.row}>
          <label style={styles.label}>Blend Mode</label>
          <select
            value={config.particle.blendMode}
            onChange={(e) => updateParticle({ blendMode: e.target.value as BlendMode })}
            style={styles.select}
          >
            <option value="normal">Normal</option>
            <option value="additive">Additive</option>
            <option value="multiply">Multiply</option>
            <option value="screen">Screen</option>
          </select>
        </div>
        <div style={styles.row}>
          <label style={styles.label}>Rotate to Direction</label>
          <input
            type="checkbox"
            checked={config.particle.rotateToDirection}
            onChange={(e) => updateParticle({ rotateToDirection: e.target.checked })}
            style={styles.checkbox}
          />
        </div>
      </div>

      {/* Color over lifetime */}
      <div style={styles.section}>
        <div style={styles.sectionTitle}>Color Over Lifetime</div>
        <ColorStopEditor
          stops={config.particle.colorOverLifetime}
          onChange={(stops) => updateParticle({ colorOverLifetime: stops })}
        />
      </div>
    </>
  )
}

function ExplosionPanel({
  config,
  onConfigChange,
}: {
  config: ExplosionConfig
  onConfigChange: (updates: Partial<ExplosionConfig>) => void
}) {
  const updateParticle = (updates: Partial<typeof config.particle>) => {
    onConfigChange({
      particle: { ...config.particle, ...updates },
    })
  }

  return (
    <>
      <div style={styles.section}>
        <div style={styles.sectionTitle}>General</div>
        <div style={styles.row}>
          <label style={styles.label}>Name</label>
          <input
            type="text"
            value={config.name}
            onChange={(e) => onConfigChange({ name: e.target.value })}
            style={styles.input}
          />
        </div>
        <div style={styles.row}>
          <label style={styles.label}>Particle Count</label>
          <NumberInput
            value={config.particleCount}
            onChange={(v) => onConfigChange({ particleCount: v })}
            min={1}
            max={200}
            style={{ flex: 1 }}
          />
        </div>
        <div style={styles.row}>
          <label style={styles.label}>Radius</label>
          <NumberInput
            value={config.radius}
            onChange={(v) => onConfigChange({ radius: v })}
            min={10}
            max={500}
            style={{ flex: 1 }}
          />
        </div>
        <div style={styles.row}>
          <label style={styles.label}>Burst Force</label>
          <NumberInput
            value={config.burstForce}
            onChange={(v) => onConfigChange({ burstForce: v })}
            min={0.1}
            max={5}
            step={0.1}
            style={{ flex: 1 }}
          />
        </div>
      </div>

      <div style={styles.section}>
        <div style={styles.sectionTitle}>Screen Effects</div>
        <div style={styles.row}>
          <label style={styles.label}>Screen Shake</label>
          <NumberInput
            value={config.screenShake}
            onChange={(v) => onConfigChange({ screenShake: v })}
            min={0}
            max={50}
            style={{ flex: 1 }}
          />
        </div>
        <div style={styles.row}>
          <label style={styles.label}>Shake Duration</label>
          <NumberInput
            value={config.screenShakeDuration}
            onChange={(v) => onConfigChange({ screenShakeDuration: v })}
            min={0}
            max={2}
            step={0.05}
            style={{ flex: 1 }}
          />
        </div>
        <div style={styles.row}>
          <label style={styles.label}>Flash Color</label>
          <input
            type="color"
            value={config.flashColor || '#ffffff'}
            onChange={(e) => onConfigChange({ flashColor: e.target.value })}
            style={styles.colorInput}
          />
        </div>
        <div style={styles.row}>
          <label style={styles.label}>Flash Duration</label>
          <NumberInput
            value={config.flashDuration}
            onChange={(v) => onConfigChange({ flashDuration: v })}
            min={0}
            max={1}
            step={0.01}
            style={{ flex: 1 }}
          />
        </div>
      </div>

      <div style={styles.section}>
        <div style={styles.sectionTitle}>Particle</div>
        <RangeInput
          label="Lifetime (s)"
          value={config.particle.lifetime}
          onChange={(v) => updateParticle({ lifetime: v })}
          min={0.1}
          max={5}
          step={0.1}
        />
        <RangeInput
          label="Speed (px/s)"
          value={config.particle.speed}
          onChange={(v) => updateParticle({ speed: v })}
          min={0}
          max={1000}
        />
        <RangeInput
          label="Size"
          value={config.particle.size}
          onChange={(v) => updateParticle({ size: v })}
          min={1}
          max={50}
        />
        <div style={styles.row}>
          <label style={styles.label}>Gravity</label>
          <NumberInput
            value={config.particle.gravity}
            onChange={(v) => updateParticle({ gravity: v })}
            min={-500}
            max={500}
            style={{ flex: 1 }}
          />
        </div>
      </div>

      <div style={styles.section}>
        <div style={styles.sectionTitle}>Color Over Lifetime</div>
        <ColorStopEditor
          stops={config.particle.colorOverLifetime}
          onChange={(stops) => updateParticle({ colorOverLifetime: stops })}
        />
      </div>
    </>
  )
}

function TrailPanel({
  config,
  onConfigChange,
}: {
  config: TrailConfig
  onConfigChange: (updates: Partial<TrailConfig>) => void
}) {
  return (
    <>
      <div style={styles.section}>
        <div style={styles.sectionTitle}>General</div>
        <div style={styles.row}>
          <label style={styles.label}>Name</label>
          <input
            type="text"
            value={config.name}
            onChange={(e) => onConfigChange({ name: e.target.value })}
            style={styles.input}
          />
        </div>
        <div style={styles.row}>
          <label style={styles.label}>Lifetime (s)</label>
          <NumberInput
            value={config.lifetime}
            onChange={(v) => onConfigChange({ lifetime: v })}
            min={0.1}
            max={5}
            step={0.1}
            style={{ flex: 1 }}
          />
        </div>
        <div style={styles.row}>
          <label style={styles.label}>Start Width</label>
          <NumberInput
            value={config.startWidth}
            onChange={(v) => onConfigChange({ startWidth: v })}
            min={1}
            max={50}
            style={{ flex: 1 }}
          />
        </div>
        <div style={styles.row}>
          <label style={styles.label}>End Width</label>
          <NumberInput
            value={config.endWidth}
            onChange={(v) => onConfigChange({ endWidth: v })}
            min={0}
            max={50}
            style={{ flex: 1 }}
          />
        </div>
        <div style={styles.row}>
          <label style={styles.label}>Min Vertex Distance</label>
          <NumberInput
            value={config.minVertexDistance}
            onChange={(v) => onConfigChange({ minVertexDistance: v })}
            min={1}
            max={50}
            style={{ flex: 1 }}
          />
        </div>
        <div style={styles.row}>
          <label style={styles.label}>UV Tiling</label>
          <NumberInput
            value={config.tiling}
            onChange={(v) => onConfigChange({ tiling: v })}
            min={0.1}
            max={10}
            step={0.1}
            style={{ flex: 1 }}
          />
        </div>
        <div style={styles.row}>
          <label style={styles.label}>Fade Out</label>
          <input
            type="checkbox"
            checked={config.fadeOut}
            onChange={(e) => onConfigChange({ fadeOut: e.target.checked })}
            style={styles.checkbox}
          />
        </div>
        <div style={styles.row}>
          <label style={styles.label}>Blend Mode</label>
          <select
            value={config.blendMode}
            onChange={(e) => onConfigChange({ blendMode: e.target.value as BlendMode })}
            style={styles.select}
          >
            <option value="normal">Normal</option>
            <option value="additive">Additive</option>
            <option value="multiply">Multiply</option>
            <option value="screen">Screen</option>
          </select>
        </div>
      </div>

      <div style={styles.section}>
        <div style={styles.sectionTitle}>Color Over Length</div>
        <ColorStopEditor
          stops={config.colorOverLength}
          onChange={(stops) => onConfigChange({ colorOverLength: stops })}
        />
      </div>
    </>
  )
}

function FlashPanel({
  config,
  onConfigChange,
}: {
  config: FlashConfig
  onConfigChange: (updates: Partial<FlashConfig>) => void
}) {
  return (
    <div style={styles.section}>
      <div style={styles.sectionTitle}>Flash Settings</div>
      <div style={styles.row}>
        <label style={styles.label}>Name</label>
        <input
          type="text"
          value={config.name}
          onChange={(e) => onConfigChange({ name: e.target.value })}
          style={styles.input}
        />
      </div>
      <div style={styles.row}>
        <label style={styles.label}>Color</label>
        <input
          type="color"
          value={config.color}
          onChange={(e) => onConfigChange({ color: e.target.value })}
          style={styles.colorInput}
        />
      </div>
      <div style={styles.row}>
        <label style={styles.label}>Max Opacity</label>
        <NumberInput
          value={config.maxOpacity}
          onChange={(v) => onConfigChange({ maxOpacity: v })}
          min={0}
          max={1}
          step={0.05}
          style={{ flex: 1 }}
        />
      </div>
      <div style={styles.row}>
        <label style={styles.label}>Fade In Duration</label>
        <NumberInput
          value={config.fadeInDuration}
          onChange={(v) => onConfigChange({ fadeInDuration: v })}
          min={0}
          max={2}
          step={0.01}
          style={{ flex: 1 }}
        />
      </div>
      <div style={styles.row}>
        <label style={styles.label}>Hold Duration</label>
        <NumberInput
          value={config.holdDuration}
          onChange={(v) => onConfigChange({ holdDuration: v })}
          min={0}
          max={2}
          step={0.01}
          style={{ flex: 1 }}
        />
      </div>
      <div style={styles.row}>
        <label style={styles.label}>Fade Out Duration</label>
        <NumberInput
          value={config.fadeOutDuration}
          onChange={(v) => onConfigChange({ fadeOutDuration: v })}
          min={0}
          max={2}
          step={0.01}
          style={{ flex: 1 }}
        />
      </div>
      <div style={styles.row}>
        <label style={styles.label}>Fade In Easing</label>
        <select
          value={config.fadeInEasing}
          onChange={(e) => onConfigChange({ fadeInEasing: e.target.value as EasingType })}
          style={styles.select}
        >
          <option value="linear">Linear</option>
          <option value="easeIn">Ease In</option>
          <option value="easeOut">Ease Out</option>
          <option value="easeInOut">Ease In Out</option>
        </select>
      </div>
      <div style={styles.row}>
        <label style={styles.label}>Fade Out Easing</label>
        <select
          value={config.fadeOutEasing}
          onChange={(e) => onConfigChange({ fadeOutEasing: e.target.value as EasingType })}
          style={styles.select}
        >
          <option value="linear">Linear</option>
          <option value="easeIn">Ease In</option>
          <option value="easeOut">Ease Out</option>
          <option value="easeInOut">Ease In Out</option>
        </select>
      </div>
      <div style={styles.row}>
        <label style={styles.label}>Blend Mode</label>
        <select
          value={config.blendMode}
          onChange={(e) => onConfigChange({ blendMode: e.target.value as BlendMode })}
          style={styles.select}
        >
          <option value="normal">Normal</option>
          <option value="additive">Additive</option>
          <option value="multiply">Multiply</option>
          <option value="screen">Screen</option>
        </select>
      </div>
    </div>
  )
}

function ShockwavePanel({
  config,
  onConfigChange,
}: {
  config: ShockwaveConfig
  onConfigChange: (updates: Partial<ShockwaveConfig>) => void
}) {
  return (
    <div style={styles.section}>
      <div style={styles.sectionTitle}>Shockwave Settings</div>
      <div style={styles.row}>
        <label style={styles.label}>Name</label>
        <input
          type="text"
          value={config.name}
          onChange={(e) => onConfigChange({ name: e.target.value })}
          style={styles.input}
        />
      </div>
      <div style={styles.row}>
        <label style={styles.label}>Start Radius</label>
        <NumberInput
          value={config.startRadius}
          onChange={(v) => onConfigChange({ startRadius: v })}
          min={0}
          max={100}
          style={{ flex: 1 }}
        />
      </div>
      <div style={styles.row}>
        <label style={styles.label}>End Radius</label>
        <NumberInput
          value={config.endRadius}
          onChange={(v) => onConfigChange({ endRadius: v })}
          min={10}
          max={500}
          style={{ flex: 1 }}
        />
      </div>
      <div style={styles.row}>
        <label style={styles.label}>Thickness</label>
        <NumberInput
          value={config.thickness}
          onChange={(v) => onConfigChange({ thickness: v })}
          min={1}
          max={50}
          style={{ flex: 1 }}
        />
      </div>
      <div style={styles.row}>
        <label style={styles.label}>Duration</label>
        <NumberInput
          value={config.duration}
          onChange={(v) => onConfigChange({ duration: v })}
          min={0.1}
          max={5}
          step={0.1}
          style={{ flex: 1 }}
        />
      </div>
      <div style={styles.row}>
        <label style={styles.label}>Color</label>
        <input
          type="color"
          value={config.color}
          onChange={(e) => onConfigChange({ color: e.target.value })}
          style={styles.colorInput}
        />
      </div>
      <div style={styles.row}>
        <label style={styles.label}>Start Opacity</label>
        <NumberInput
          value={config.startOpacity}
          onChange={(v) => onConfigChange({ startOpacity: v })}
          min={0}
          max={1}
          step={0.1}
          style={{ flex: 1 }}
        />
      </div>
      <div style={styles.row}>
        <label style={styles.label}>End Opacity</label>
        <NumberInput
          value={config.endOpacity}
          onChange={(v) => onConfigChange({ endOpacity: v })}
          min={0}
          max={1}
          step={0.1}
          style={{ flex: 1 }}
        />
      </div>
      <div style={styles.row}>
        <label style={styles.label}>Easing</label>
        <select
          value={config.easing}
          onChange={(e) => onConfigChange({ easing: e.target.value as EasingType })}
          style={styles.select}
        >
          <option value="linear">Linear</option>
          <option value="easeIn">Ease In</option>
          <option value="easeOut">Ease Out</option>
          <option value="easeInOut">Ease In Out</option>
          <option value="bounce">Bounce</option>
          <option value="elastic">Elastic</option>
        </select>
      </div>
      <div style={styles.row}>
        <label style={styles.label}>Distortion</label>
        <NumberInput
          value={config.distortion}
          onChange={(v) => onConfigChange({ distortion: v })}
          min={0}
          max={1}
          step={0.1}
          style={{ flex: 1 }}
        />
      </div>
      <div style={styles.row}>
        <label style={styles.label}>Blend Mode</label>
        <select
          value={config.blendMode}
          onChange={(e) => onConfigChange({ blendMode: e.target.value as BlendMode })}
          style={styles.select}
        >
          <option value="normal">Normal</option>
          <option value="additive">Additive</option>
          <option value="multiply">Multiply</option>
          <option value="screen">Screen</option>
        </select>
      </div>
    </div>
  )
}

function ScreenEffectPanel({
  config,
  onConfigChange,
}: {
  config: ScreenEffectConfig
  onConfigChange: (updates: Partial<ScreenEffectConfig>) => void
}) {
  return (
    <div style={styles.section}>
      <div style={styles.sectionTitle}>Screen Effect Settings</div>
      <div style={styles.row}>
        <label style={styles.label}>Name</label>
        <input
          type="text"
          value={config.name}
          onChange={(e) => onConfigChange({ name: e.target.value })}
          style={styles.input}
        />
      </div>
      <div style={styles.row}>
        <label style={styles.label}>Effect Type</label>
        <select
          value={config.effectType}
          onChange={(e) =>
            onConfigChange({
              effectType: e.target.value as ScreenEffectConfig['effectType'],
            })
          }
          style={styles.select}
        >
          <option value="shake">Shake</option>
          <option value="blur">Blur</option>
          <option value="chromatic">Chromatic Aberration</option>
          <option value="vignette">Vignette</option>
          <option value="flash">Flash</option>
        </select>
      </div>
      <div style={styles.row}>
        <label style={styles.label}>Intensity</label>
        <NumberInput
          value={config.intensity}
          onChange={(v) => onConfigChange({ intensity: v })}
          min={0}
          max={50}
          step={0.5}
          style={{ flex: 1 }}
        />
      </div>
      <div style={styles.row}>
        <label style={styles.label}>Duration</label>
        <NumberInput
          value={config.duration}
          onChange={(v) => onConfigChange({ duration: v })}
          min={0.05}
          max={5}
          step={0.05}
          style={{ flex: 1 }}
        />
      </div>
      <div style={styles.row}>
        <label style={styles.label}>Fade In</label>
        <NumberInput
          value={config.fadeIn}
          onChange={(v) => onConfigChange({ fadeIn: v })}
          min={0}
          max={2}
          step={0.05}
          style={{ flex: 1 }}
        />
      </div>
      <div style={styles.row}>
        <label style={styles.label}>Fade Out</label>
        <NumberInput
          value={config.fadeOut}
          onChange={(v) => onConfigChange({ fadeOut: v })}
          min={0}
          max={2}
          step={0.05}
          style={{ flex: 1 }}
        />
      </div>
      <div style={styles.row}>
        <label style={styles.label}>Easing</label>
        <select
          value={config.easing}
          onChange={(e) => onConfigChange({ easing: e.target.value as EasingType })}
          style={styles.select}
        >
          <option value="linear">Linear</option>
          <option value="easeIn">Ease In</option>
          <option value="easeOut">Ease Out</option>
          <option value="easeInOut">Ease In Out</option>
        </select>
      </div>
      {config.effectType === 'shake' && (
        <div style={styles.row}>
          <label style={styles.label}>Frequency</label>
          <NumberInput
            value={config.frequency}
            onChange={(v) => onConfigChange({ frequency: v })}
            min={1}
            max={100}
            style={{ flex: 1 }}
          />
        </div>
      )}
      {config.effectType === 'blur' && (
        <div style={styles.row}>
          <label style={styles.label}>Blur Radius</label>
          <NumberInput
            value={config.blurRadius}
            onChange={(v) => onConfigChange({ blurRadius: v })}
            min={1}
            max={50}
            style={{ flex: 1 }}
          />
        </div>
      )}
      {config.effectType === 'chromatic' && (
        <div style={styles.row}>
          <label style={styles.label}>Chromatic Offset</label>
          <NumberInput
            value={config.chromaticOffset}
            onChange={(v) => onConfigChange({ chromaticOffset: v })}
            min={1}
            max={20}
            style={{ flex: 1 }}
          />
        </div>
      )}
      {config.effectType === 'vignette' && (
        <div style={styles.row}>
          <label style={styles.label}>Vignette Color</label>
          <input
            type="color"
            value={config.vignetteColor}
            onChange={(e) => onConfigChange({ vignetteColor: e.target.value })}
            style={styles.colorInput}
          />
        </div>
      )}
    </div>
  )
}

export function VfxConfigPanel({ config, type, onConfigChange }: VfxConfigPanelProps) {
  return (
    <div data-testid="vfx-config-panel" style={styles.container}>
      {type === 'particle' && (
        <EnhancedParticlePanel
          config={config as ParticleSystemConfig}
          onConfigChange={onConfigChange as (updates: Partial<ParticleSystemConfig>) => void}
        />
      )}
      {type === 'explosion' && (
        <ExplosionPanel
          config={config as ExplosionConfig}
          onConfigChange={onConfigChange as (updates: Partial<ExplosionConfig>) => void}
        />
      )}
      {type === 'trail' && (
        <TrailPanel
          config={config as TrailConfig}
          onConfigChange={onConfigChange as (updates: Partial<TrailConfig>) => void}
        />
      )}
      {type === 'flash' && (
        <FlashPanel
          config={config as FlashConfig}
          onConfigChange={onConfigChange as (updates: Partial<FlashConfig>) => void}
        />
      )}
      {type === 'shockwave' && (
        <ShockwavePanel
          config={config as ShockwaveConfig}
          onConfigChange={onConfigChange as (updates: Partial<ShockwaveConfig>) => void}
        />
      )}
      {type === 'screen' && (
        <ScreenEffectPanel
          config={config as ScreenEffectConfig}
          onConfigChange={onConfigChange as (updates: Partial<ScreenEffectConfig>) => void}
        />
      )}
    </div>
  )
}

export default VfxConfigPanel
