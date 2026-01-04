import { useState, type CSSProperties } from 'react'
import type { EnemyConfig, EnemyVisualType, EnemySizeCategory } from '../types/enemy'

export interface EnemyConfigPanelProps {
  config: EnemyConfig | null
  onConfigChange: (updates: Partial<EnemyConfig>) => void
  disabled?: boolean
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
}

const styles: Record<string, CSSProperties> = {
  container: {
    padding: '16px',
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
  },
  section: {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
  },
  sectionTitle: {
    fontSize: '11px',
    fontWeight: 600,
    color: colors.overlay,
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
    paddingBottom: '8px',
    borderBottom: `1px solid ${colors.surface0}`,
  },
  field: {
    display: 'flex',
    flexDirection: 'column',
    gap: '4px',
  },
  fieldRow: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: '8px',
  },
  label: {
    fontSize: '12px',
    color: colors.subtext,
    fontWeight: 500,
  },
  input: {
    flex: 1,
    padding: '6px 10px',
    backgroundColor: colors.surface0,
    border: `1px solid ${colors.surface1}`,
    borderRadius: '4px',
    color: colors.text,
    fontSize: '12px',
    outline: 'none',
    transition: 'border-color 0.15s ease',
  },
  inputFocus: {
    borderColor: colors.blue,
  },
  select: {
    flex: 1,
    padding: '6px 10px',
    backgroundColor: colors.surface0,
    border: `1px solid ${colors.surface1}`,
    borderRadius: '4px',
    color: colors.text,
    fontSize: '12px',
    cursor: 'pointer',
    outline: 'none',
  },
  numberInput: {
    width: '80px',
    padding: '6px 10px',
    backgroundColor: colors.surface0,
    border: `1px solid ${colors.surface1}`,
    borderRadius: '4px',
    color: colors.text,
    fontSize: '12px',
    textAlign: 'right',
    outline: 'none',
  },
  checkbox: {
    width: '16px',
    height: '16px',
    accentColor: colors.blue,
    cursor: 'pointer',
  },
  colorInput: {
    width: '40px',
    height: '28px',
    padding: '0',
    border: `2px solid ${colors.surface1}`,
    borderRadius: '4px',
    cursor: 'pointer',
    backgroundColor: 'transparent',
  },
  colorPreview: {
    width: '28px',
    height: '28px',
    borderRadius: '4px',
    border: `2px solid ${colors.surface1}`,
  },
  disabledText: {
    fontSize: '13px',
    color: colors.overlay,
    textAlign: 'center',
    padding: '32px 16px',
  },
}

const visualTypes: { value: EnemyVisualType; label: string }[] = [
  { value: 'basic', label: 'Basic' },
  { value: 'elite', label: 'Elite' },
  { value: 'miniboss', label: 'Mini Boss' },
  { value: 'boss', label: 'Boss' },
  { value: 'turret', label: 'Turret' },
]

const sizeCategories: { value: EnemySizeCategory; label: string }[] = [
  { value: 'small', label: 'Small' },
  { value: 'medium', label: 'Medium' },
  { value: 'large', label: 'Large' },
  { value: 'huge', label: 'Huge' },
]

export function EnemyConfigPanel({ config, onConfigChange, disabled }: EnemyConfigPanelProps) {
  const [focusedField, setFocusedField] = useState<string | null>(null)

  if (!config || disabled) {
    return (
      <div style={styles.container}>
        <div style={styles.disabledText}>
          Select an enemy to edit its properties
        </div>
      </div>
    )
  }

  const handleNumberChange = (field: keyof EnemyConfig, value: string) => {
    const numValue = parseFloat(value)
    if (!isNaN(numValue)) {
      onConfigChange({ [field]: numValue })
    }
  }

  return (
    <div data-testid="enemy-config-panel" style={styles.container}>
      {/* Basic Properties */}
      <div style={styles.section}>
        <div style={styles.sectionTitle}>Basic Properties</div>

        <div style={styles.field}>
          <div style={styles.fieldRow}>
            <label style={styles.label}>Name</label>
            <input
              type="text"
              data-testid="enemy-name-input"
              style={{
                ...styles.input,
                ...(focusedField === 'name' ? styles.inputFocus : {}),
              }}
              value={config.name}
              onChange={(e) => onConfigChange({ name: e.target.value })}
              onFocus={() => setFocusedField('name')}
              onBlur={() => setFocusedField(null)}
            />
          </div>
        </div>

        <div style={styles.field}>
          <div style={styles.fieldRow}>
            <label style={styles.label}>Type</label>
            <select
              data-testid="enemy-type-select"
              style={styles.select}
              value={config.visualType}
              onChange={(e) => onConfigChange({ visualType: e.target.value as EnemyVisualType })}
            >
              {visualTypes.map((type) => (
                <option key={type.value} value={type.value}>
                  {type.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div style={styles.field}>
          <div style={styles.fieldRow}>
            <label style={styles.label}>Size</label>
            <select
              data-testid="enemy-size-select"
              style={styles.select}
              value={config.size}
              onChange={(e) => onConfigChange({ size: e.target.value as EnemySizeCategory })}
            >
              {sizeCategories.map((size) => (
                <option key={size.value} value={size.value}>
                  {size.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div style={styles.field}>
          <div style={styles.fieldRow}>
            <label style={styles.label}>Preview Color</label>
            <input
              type="color"
              data-testid="enemy-color-input"
              style={styles.colorInput}
              value={config.previewColor}
              onChange={(e) => onConfigChange({ previewColor: e.target.value })}
            />
          </div>
        </div>
      </div>

      {/* Stats */}
      <div style={styles.section}>
        <div style={styles.sectionTitle}>Stats</div>

        <div style={styles.field}>
          <div style={styles.fieldRow}>
            <label style={styles.label}>Health</label>
            <input
              type="number"
              data-testid="enemy-health-input"
              style={styles.numberInput}
              value={config.health}
              min={1}
              max={99999}
              onChange={(e) => handleNumberChange('health', e.target.value)}
            />
          </div>
        </div>

        <div style={styles.field}>
          <div style={styles.fieldRow}>
            <label style={styles.label}>Score Value</label>
            <input
              type="number"
              data-testid="enemy-score-input"
              style={styles.numberInput}
              value={config.scoreValue}
              min={0}
              max={999999}
              onChange={(e) => handleNumberChange('scoreValue', e.target.value)}
            />
          </div>
        </div>
      </div>

      {/* Combat */}
      <div style={styles.section}>
        <div style={styles.sectionTitle}>Combat</div>

        <div style={styles.field}>
          <div style={styles.fieldRow}>
            <label style={styles.label}>Invulnerable</label>
            <input
              type="checkbox"
              data-testid="enemy-invulnerable-checkbox"
              style={styles.checkbox}
              checked={config.invulnerable}
              onChange={(e) => onConfigChange({ invulnerable: e.target.checked })}
            />
          </div>
        </div>

        <div style={styles.field}>
          <div style={styles.fieldRow}>
            <label style={styles.label}>Contact Damage</label>
            <input
              type="checkbox"
              data-testid="enemy-contact-damage-checkbox"
              style={styles.checkbox}
              checked={config.contactDamage}
              onChange={(e) => onConfigChange({ contactDamage: e.target.checked })}
            />
          </div>
        </div>

        {config.contactDamage && (
          <div style={styles.field}>
            <div style={styles.fieldRow}>
              <label style={styles.label}>Damage Amount</label>
              <input
                type="number"
                data-testid="enemy-contact-damage-value"
                style={styles.numberInput}
                value={config.contactDamageValue}
                min={0}
                max={9999}
                onChange={(e) => handleNumberChange('contactDamageValue', e.target.value)}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default EnemyConfigPanel
