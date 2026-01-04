/**
 * Power-up visual configuration panel component.
 *
 * @module components/PowerUpVisualPanel
 */

import { useCallback, type CSSProperties } from 'react'
import type { PowerUpVisual, CollectionEffect, CollectionEffectType } from '../types/powerup'

/**
 * Props for the PowerUpVisualPanel component.
 */
export interface PowerUpVisualPanelProps {
  visual: PowerUpVisual
  collectionEffect: CollectionEffect
  onVisualChange: (updates: Partial<PowerUpVisual>) => void
  onEffectChange: (updates: Partial<CollectionEffect>) => void
  disabled?: boolean
}

const colors = {
  surface0: '#313244',
  surface1: '#45475a',
  text: '#cdd6f4',
  subtext: '#a6adc8',
  overlay: '#6c7086',
}

const styles: Record<string, CSSProperties> = {
  container: {
    padding: '16px',
  },
  section: {
    marginBottom: '20px',
  },
  sectionTitle: {
    fontSize: '11px',
    fontWeight: 600,
    color: colors.overlay,
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
    marginBottom: '12px',
  },
  field: {
    marginBottom: '12px',
  },
  label: {
    display: 'block',
    fontSize: '12px',
    fontWeight: 500,
    color: colors.subtext,
    marginBottom: '6px',
  },
  input: {
    width: '100%',
    padding: '8px 10px',
    backgroundColor: colors.surface0,
    border: `1px solid ${colors.surface1}`,
    borderRadius: '6px',
    color: colors.text,
    fontSize: '13px',
    outline: 'none',
    boxSizing: 'border-box',
  },
  select: {
    width: '100%',
    padding: '8px 10px',
    backgroundColor: colors.surface0,
    border: `1px solid ${colors.surface1}`,
    borderRadius: '6px',
    color: colors.text,
    fontSize: '13px',
    outline: 'none',
    boxSizing: 'border-box',
    cursor: 'pointer',
  },
  row: {
    display: 'flex',
    gap: '12px',
  },
  column: {
    flex: 1,
  },
  checkbox: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    cursor: 'pointer',
    marginBottom: '8px',
  },
  checkboxInput: {
    width: '16px',
    height: '16px',
    cursor: 'pointer',
  },
  checkboxLabel: {
    fontSize: '13px',
    color: colors.text,
  },
  colorRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  },
  colorInput: {
    width: '40px',
    height: '32px',
    padding: '2px',
    backgroundColor: colors.surface0,
    border: `1px solid ${colors.surface1}`,
    borderRadius: '6px',
    cursor: 'pointer',
  },
  colorHex: {
    flex: 1,
    padding: '8px 10px',
    backgroundColor: colors.surface0,
    border: `1px solid ${colors.surface1}`,
    borderRadius: '6px',
    color: colors.text,
    fontSize: '13px',
    outline: 'none',
    boxSizing: 'border-box',
  },
  slider: {
    width: '100%',
    height: '4px',
    backgroundColor: colors.surface1,
    borderRadius: '2px',
    appearance: 'none',
    cursor: 'pointer',
  },
  sliderValue: {
    fontSize: '11px',
    color: colors.overlay,
    marginTop: '4px',
    textAlign: 'right',
  },
}

const EFFECT_TYPES: CollectionEffectType[] = ['none', 'flash', 'particles', 'aura', 'custom']

export function PowerUpVisualPanel({
  visual,
  collectionEffect,
  onVisualChange,
  onEffectChange,
  disabled = false,
}: PowerUpVisualPanelProps) {
  const handleVisualChange = useCallback(
    <K extends keyof PowerUpVisual>(key: K, value: PowerUpVisual[K]) => {
      onVisualChange({ [key]: value })
    },
    [onVisualChange]
  )

  const handleEffectChange = useCallback(
    <K extends keyof CollectionEffect>(key: K, value: CollectionEffect[K]) => {
      onEffectChange({ [key]: value })
    },
    [onEffectChange]
  )

  return (
    <div data-testid="powerup-visual-panel" style={styles.container}>
      {/* Appearance */}
      <div style={styles.section}>
        <div style={styles.sectionTitle}>Appearance</div>

        <div style={styles.field}>
          <label style={styles.label}>Color</label>
          <div style={styles.colorRow}>
            <input
              type="color"
              data-testid="visual-color-picker"
              value={visual.color}
              onChange={(e) => handleVisualChange('color', e.target.value)}
              disabled={disabled}
              style={styles.colorInput}
            />
            <input
              type="text"
              data-testid="visual-color-hex"
              value={visual.color}
              onChange={(e) => handleVisualChange('color', e.target.value)}
              disabled={disabled}
              style={styles.colorHex}
              placeholder="#000000"
            />
          </div>
        </div>

        <div style={styles.field}>
          <label style={styles.label}>Size: {visual.size}px</label>
          <input
            type="range"
            data-testid="visual-size-slider"
            value={visual.size}
            onChange={(e) => handleVisualChange('size', parseInt(e.target.value))}
            disabled={disabled}
            min={8}
            max={64}
            style={styles.slider}
          />
        </div>
      </div>

      {/* Animation */}
      <div style={styles.section}>
        <div style={styles.sectionTitle}>Animation</div>

        <label style={styles.checkbox}>
          <input
            type="checkbox"
            data-testid="visual-rotating-checkbox"
            checked={visual.rotating}
            onChange={(e) => handleVisualChange('rotating', e.target.checked)}
            disabled={disabled}
            style={styles.checkboxInput}
          />
          <span style={styles.checkboxLabel}>Rotating</span>
        </label>

        {visual.rotating && (
          <div style={styles.field}>
            <label style={styles.label}>Rotation Speed: {visual.rotationSpeed}°/s</label>
            <input
              type="range"
              data-testid="visual-rotation-speed-slider"
              value={visual.rotationSpeed}
              onChange={(e) => handleVisualChange('rotationSpeed', parseInt(e.target.value))}
              disabled={disabled}
              min={0}
              max={360}
              style={styles.slider}
            />
          </div>
        )}

        <label style={styles.checkbox}>
          <input
            type="checkbox"
            data-testid="visual-bobbing-checkbox"
            checked={visual.bobbing}
            onChange={(e) => handleVisualChange('bobbing', e.target.checked)}
            disabled={disabled}
            style={styles.checkboxInput}
          />
          <span style={styles.checkboxLabel}>Bobbing</span>
        </label>

        {visual.bobbing && (
          <div style={styles.row}>
            <div style={styles.column}>
              <div style={styles.field}>
                <label style={styles.label}>Amplitude</label>
                <input
                  type="number"
                  data-testid="visual-bobbing-amplitude"
                  value={visual.bobbingAmplitude}
                  onChange={(e) => handleVisualChange('bobbingAmplitude', parseFloat(e.target.value) || 0)}
                  disabled={disabled}
                  min={0}
                  max={20}
                  step={0.5}
                  style={styles.input}
                />
              </div>
            </div>
            <div style={styles.column}>
              <div style={styles.field}>
                <label style={styles.label}>Speed</label>
                <input
                  type="number"
                  data-testid="visual-bobbing-speed"
                  value={visual.bobbingSpeed}
                  onChange={(e) => handleVisualChange('bobbingSpeed', parseFloat(e.target.value) || 0)}
                  disabled={disabled}
                  min={0}
                  max={10}
                  step={0.1}
                  style={styles.input}
                />
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Glow Effect */}
      <div style={styles.section}>
        <div style={styles.sectionTitle}>Glow Effect</div>

        <label style={styles.checkbox}>
          <input
            type="checkbox"
            data-testid="visual-glow-checkbox"
            checked={visual.glowEnabled}
            onChange={(e) => handleVisualChange('glowEnabled', e.target.checked)}
            disabled={disabled}
            style={styles.checkboxInput}
          />
          <span style={styles.checkboxLabel}>Enable Glow</span>
        </label>

        {visual.glowEnabled && (
          <div style={styles.field}>
            <label style={styles.label}>Glow Color</label>
            <div style={styles.colorRow}>
              <input
                type="color"
                data-testid="visual-glow-color-picker"
                value={visual.glowColor}
                onChange={(e) => handleVisualChange('glowColor', e.target.value)}
                disabled={disabled}
                style={styles.colorInput}
              />
              <input
                type="text"
                data-testid="visual-glow-color-hex"
                value={visual.glowColor}
                onChange={(e) => handleVisualChange('glowColor', e.target.value)}
                disabled={disabled}
                style={styles.colorHex}
                placeholder="#000000"
              />
            </div>
          </div>
        )}
      </div>

      {/* Collection Effect */}
      <div style={styles.section}>
        <div style={styles.sectionTitle}>Collection Effect</div>

        <div style={styles.field}>
          <label style={styles.label}>Effect Type</label>
          <select
            data-testid="effect-type-select"
            value={collectionEffect.type}
            onChange={(e) => handleEffectChange('type', e.target.value as CollectionEffectType)}
            disabled={disabled}
            style={styles.select}
          >
            {EFFECT_TYPES.map((type) => (
              <option key={type} value={type}>
                {type.charAt(0).toUpperCase() + type.slice(1)}
              </option>
            ))}
          </select>
        </div>

        {collectionEffect.type !== 'none' && (
          <>
            <div style={styles.field}>
              <label style={styles.label}>Effect Duration: {collectionEffect.duration}s</label>
              <input
                type="range"
                data-testid="effect-duration-slider"
                value={collectionEffect.duration}
                onChange={(e) => handleEffectChange('duration', parseFloat(e.target.value))}
                disabled={disabled}
                min={0}
                max={2}
                step={0.1}
                style={styles.slider}
              />
            </div>

            <div style={styles.field}>
              <label style={styles.label}>Effect Color</label>
              <div style={styles.colorRow}>
                <input
                  type="color"
                  data-testid="effect-color-picker"
                  value={collectionEffect.color}
                  onChange={(e) => handleEffectChange('color', e.target.value)}
                  disabled={disabled}
                  style={styles.colorInput}
                />
                <input
                  type="text"
                  data-testid="effect-color-hex"
                  value={collectionEffect.color}
                  onChange={(e) => handleEffectChange('color', e.target.value)}
                  disabled={disabled}
                  style={styles.colorHex}
                  placeholder="#ffffff"
                />
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  )
}

export default PowerUpVisualPanel
