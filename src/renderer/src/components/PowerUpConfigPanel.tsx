/**
 * Power-up configuration panel component.
 *
 * @module components/PowerUpConfigPanel
 */

import { useCallback, type CSSProperties } from 'react'
import type {
  PowerUpConfig,
  PowerUpCategory,
  PowerUpRarity,
  StackingBehavior,
  StatModifier,
  StatModifierType,
  ModifierOperation,
} from '../types/powerup'
import { RARITY_COLORS, CATEGORY_ICONS, createDefaultStatModifier } from '../types/powerup'
import { getModifierDescription } from '../utils/powerupValidation'

/**
 * Props for the PowerUpConfigPanel component.
 */
export interface PowerUpConfigPanelProps {
  config: PowerUpConfig
  onConfigChange: (updates: Partial<PowerUpConfig>) => void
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
  red: '#f38ba8',
  green: '#a6e3a1',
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
    transition: 'border-color 0.15s ease',
  },
  textarea: {
    width: '100%',
    padding: '8px 10px',
    backgroundColor: colors.surface0,
    border: `1px solid ${colors.surface1}`,
    borderRadius: '6px',
    color: colors.text,
    fontSize: '13px',
    outline: 'none',
    boxSizing: 'border-box',
    resize: 'vertical',
    minHeight: '60px',
    fontFamily: 'inherit',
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
  modifierList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
  },
  modifierItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    padding: '8px',
    backgroundColor: colors.surface0,
    borderRadius: '6px',
  },
  modifierDescription: {
    flex: 1,
    fontSize: '12px',
    color: colors.text,
  },
  removeButton: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: '24px',
    height: '24px',
    backgroundColor: 'transparent',
    border: 'none',
    borderRadius: '4px',
    color: colors.red,
    fontSize: '12px',
    cursor: 'pointer',
  },
  addButton: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '6px',
    padding: '8px 12px',
    backgroundColor: colors.surface0,
    border: `1px dashed ${colors.surface1}`,
    borderRadius: '6px',
    color: colors.subtext,
    fontSize: '12px',
    cursor: 'pointer',
    transition: 'all 0.15s ease',
  },
  colorPreview: {
    width: '24px',
    height: '24px',
    borderRadius: '4px',
    border: `1px solid ${colors.surface1}`,
    cursor: 'pointer',
  },
}

const CATEGORIES: PowerUpCategory[] = ['weapon', 'defense', 'mobility', 'utility', 'score']
const RARITIES: PowerUpRarity[] = ['common', 'uncommon', 'rare', 'legendary']
const STACKING_BEHAVIORS: StackingBehavior[] = ['replace', 'stack', 'refresh', 'ignore']
const STAT_TYPES: StatModifierType[] = [
  'damage', 'fire_rate', 'bullet_speed', 'bullet_size', 'spread',
  'health', 'shield', 'speed', 'hitbox_size', 'score_multiplier',
  'bomb_count', 'lives', 'invincibility',
]
const OPERATIONS: ModifierOperation[] = ['add', 'multiply', 'set']

export function PowerUpConfigPanel({
  config,
  onConfigChange,
  disabled = false,
}: PowerUpConfigPanelProps) {
  const handleChange = useCallback(
    <K extends keyof PowerUpConfig>(key: K, value: PowerUpConfig[K]) => {
      onConfigChange({ [key]: value })
    },
    [onConfigChange]
  )

  const handleModifierChange = useCallback(
    (index: number, updates: Partial<StatModifier>) => {
      const newModifiers = [...config.modifiers]
      newModifiers[index] = { ...newModifiers[index], ...updates }
      onConfigChange({ modifiers: newModifiers })
    },
    [config.modifiers, onConfigChange]
  )

  const handleAddModifier = useCallback(() => {
    onConfigChange({ modifiers: [...config.modifiers, createDefaultStatModifier()] })
  }, [config.modifiers, onConfigChange])

  const handleRemoveModifier = useCallback(
    (index: number) => {
      const newModifiers = config.modifiers.filter((_, i) => i !== index)
      onConfigChange({ modifiers: newModifiers })
    },
    [config.modifiers, onConfigChange]
  )

  return (
    <div data-testid="powerup-config-panel" style={styles.container}>
      {/* Basic Info */}
      <div style={styles.section}>
        <div style={styles.sectionTitle}>Basic Info</div>

        <div style={styles.field}>
          <label style={styles.label}>Name</label>
          <input
            type="text"
            data-testid="powerup-name-input"
            value={config.name}
            onChange={(e) => handleChange('name', e.target.value)}
            disabled={disabled}
            style={styles.input}
          />
        </div>

        <div style={styles.field}>
          <label style={styles.label}>Description</label>
          <textarea
            data-testid="powerup-description-input"
            value={config.description}
            onChange={(e) => handleChange('description', e.target.value)}
            disabled={disabled}
            style={styles.textarea}
          />
        </div>

        <div style={styles.row}>
          <div style={styles.column}>
            <div style={styles.field}>
              <label style={styles.label}>Category</label>
              <select
                data-testid="powerup-category-select"
                value={config.category}
                onChange={(e) => handleChange('category', e.target.value as PowerUpCategory)}
                disabled={disabled}
                style={styles.select}
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {CATEGORY_ICONS[cat]} {cat.charAt(0).toUpperCase() + cat.slice(1)}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div style={styles.column}>
            <div style={styles.field}>
              <label style={styles.label}>Rarity</label>
              <select
                data-testid="powerup-rarity-select"
                value={config.rarity}
                onChange={(e) => handleChange('rarity', e.target.value as PowerUpRarity)}
                disabled={disabled}
                style={{
                  ...styles.select,
                  borderColor: RARITY_COLORS[config.rarity],
                }}
              >
                {RARITIES.map((rarity) => (
                  <option key={rarity} value={rarity}>
                    {rarity.charAt(0).toUpperCase() + rarity.slice(1)}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Duration & Stacking */}
      <div style={styles.section}>
        <div style={styles.sectionTitle}>Duration & Stacking</div>

        <div style={styles.field}>
          <label style={styles.checkbox}>
            <input
              type="checkbox"
              data-testid="powerup-permanent-checkbox"
              checked={config.permanent}
              onChange={(e) => handleChange('permanent', e.target.checked)}
              disabled={disabled}
              style={styles.checkboxInput}
            />
            <span style={styles.checkboxLabel}>Permanent (one-time upgrade)</span>
          </label>
        </div>

        {!config.permanent && (
          <div style={styles.field}>
            <label style={styles.label}>Duration (seconds)</label>
            <input
              type="number"
              data-testid="powerup-duration-input"
              value={config.duration}
              onChange={(e) => handleChange('duration', parseFloat(e.target.value) || 0)}
              disabled={disabled}
              min={0}
              step={0.5}
              style={styles.input}
            />
          </div>
        )}

        <div style={styles.row}>
          <div style={styles.column}>
            <div style={styles.field}>
              <label style={styles.label}>Stacking</label>
              <select
                data-testid="powerup-stacking-select"
                value={config.stackingBehavior}
                onChange={(e) => handleChange('stackingBehavior', e.target.value as StackingBehavior)}
                disabled={disabled}
                style={styles.select}
              >
                {STACKING_BEHAVIORS.map((behavior) => (
                  <option key={behavior} value={behavior}>
                    {behavior.charAt(0).toUpperCase() + behavior.slice(1)}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {config.stackingBehavior === 'stack' && (
            <div style={styles.column}>
              <div style={styles.field}>
                <label style={styles.label}>Max Stacks</label>
                <input
                  type="number"
                  data-testid="powerup-maxstacks-input"
                  value={config.maxStacks}
                  onChange={(e) => handleChange('maxStacks', parseInt(e.target.value) || 1)}
                  disabled={disabled}
                  min={1}
                  max={99}
                  style={styles.input}
                />
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Stat Modifiers */}
      <div style={styles.section}>
        <div style={styles.sectionTitle}>Stat Modifiers</div>

        <div style={styles.modifierList}>
          {config.modifiers.map((modifier, index) => (
            <div key={index} style={styles.modifierItem} data-testid={`modifier-${index}`}>
              <select
                value={modifier.stat}
                onChange={(e) => handleModifierChange(index, { stat: e.target.value as StatModifierType })}
                disabled={disabled}
                style={{ ...styles.select, width: '120px' }}
              >
                {STAT_TYPES.map((stat) => (
                  <option key={stat} value={stat}>
                    {stat.replace('_', ' ')}
                  </option>
                ))}
              </select>

              <select
                value={modifier.operation}
                onChange={(e) => handleModifierChange(index, { operation: e.target.value as ModifierOperation })}
                disabled={disabled}
                style={{ ...styles.select, width: '80px' }}
              >
                {OPERATIONS.map((op) => (
                  <option key={op} value={op}>
                    {op}
                  </option>
                ))}
              </select>

              <input
                type="number"
                value={modifier.value}
                onChange={(e) => handleModifierChange(index, { value: parseFloat(e.target.value) || 0 })}
                disabled={disabled}
                step={modifier.operation === 'multiply' ? 0.1 : 1}
                style={{ ...styles.input, width: '70px' }}
              />

              <span style={styles.modifierDescription}>
                {getModifierDescription(modifier)}
              </span>

              <button
                type="button"
                onClick={() => handleRemoveModifier(index)}
                disabled={disabled}
                style={styles.removeButton}
                title="Remove modifier"
              >
                ×
              </button>
            </div>
          ))}

          <button
            type="button"
            data-testid="add-modifier-button"
            onClick={handleAddModifier}
            disabled={disabled}
            style={styles.addButton}
          >
            + Add Modifier
          </button>
        </div>
      </div>

      {/* Drop Settings */}
      <div style={styles.section}>
        <div style={styles.sectionTitle}>Drop Settings</div>

        <div style={styles.field}>
          <label style={styles.checkbox}>
            <input
              type="checkbox"
              data-testid="powerup-naturalspawn-checkbox"
              checked={config.naturalSpawn}
              onChange={(e) => handleChange('naturalSpawn', e.target.checked)}
              disabled={disabled}
              style={styles.checkboxInput}
            />
            <span style={styles.checkboxLabel}>Can spawn naturally</span>
          </label>
        </div>

        <div style={styles.row}>
          <div style={styles.column}>
            <div style={styles.field}>
              <label style={styles.label}>Drop Weight</label>
              <input
                type="number"
                data-testid="powerup-dropweight-input"
                value={config.dropWeight}
                onChange={(e) => handleChange('dropWeight', parseFloat(e.target.value) || 0)}
                disabled={disabled}
                min={0}
                step={0.1}
                style={styles.input}
              />
            </div>
          </div>

          <div style={styles.column}>
            <div style={styles.field}>
              <label style={styles.label}>Score Bonus</label>
              <input
                type="number"
                data-testid="powerup-scorebonus-input"
                value={config.scoreBonus}
                onChange={(e) => handleChange('scoreBonus', parseInt(e.target.value) || 0)}
                disabled={disabled}
                min={0}
                step={50}
                style={styles.input}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default PowerUpConfigPanel
