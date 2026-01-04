import { useState, type CSSProperties, type ChangeEvent } from 'react'
import type { BossConfig, BossTier } from '../types/boss'

export interface BossConfigPanelProps {
  boss: BossConfig | null
  onConfigChange: (updates: Partial<BossConfig>) => void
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
  yellow: '#f9e2af',
  peach: '#fab387',
  mauve: '#cba6f7',
}

const tierColors: Record<BossTier, string> = {
  miniboss: colors.peach,
  boss: colors.red,
  superboss: colors.mauve,
  finalboss: colors.yellow,
}

const styles: Record<string, CSSProperties> = {
  container: {
    display: 'flex',
    flexDirection: 'column',
    height: '100%',
    backgroundColor: colors.mantle,
    borderLeft: `1px solid ${colors.surface0}`,
    overflow: 'hidden',
  },
  header: {
    padding: '12px 16px',
    borderBottom: `1px solid ${colors.surface0}`,
  },
  title: {
    fontSize: '13px',
    fontWeight: 600,
    color: colors.text,
    margin: 0,
  },
  content: {
    flex: 1,
    overflow: 'auto',
    padding: '16px',
  },
  placeholder: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    height: '100%',
    textAlign: 'center',
    padding: '32px',
  },
  placeholderIcon: {
    fontSize: '48px',
    color: colors.surface1,
    marginBottom: '16px',
  },
  placeholderText: {
    fontSize: '14px',
    color: colors.subtext,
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
    color: colors.subtext,
    marginBottom: '6px',
  },
  input: {
    width: '100%',
    padding: '8px 12px',
    backgroundColor: colors.base,
    border: `1px solid ${colors.surface0}`,
    borderRadius: '4px',
    color: colors.text,
    fontSize: '13px',
    outline: 'none',
    boxSizing: 'border-box',
  },
  inputFocus: {
    borderColor: colors.red,
  },
  select: {
    width: '100%',
    padding: '8px 12px',
    backgroundColor: colors.base,
    border: `1px solid ${colors.surface0}`,
    borderRadius: '4px',
    color: colors.text,
    fontSize: '13px',
    outline: 'none',
    cursor: 'pointer',
    boxSizing: 'border-box',
  },
  row: {
    display: 'flex',
    gap: '12px',
  },
  halfField: {
    flex: 1,
  },
  colorInput: {
    width: '100%',
    height: '36px',
    padding: '2px',
    backgroundColor: colors.base,
    border: `1px solid ${colors.surface0}`,
    borderRadius: '4px',
    cursor: 'pointer',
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
    accentColor: colors.red,
    cursor: 'pointer',
  },
  checkboxLabel: {
    fontSize: '13px',
    color: colors.text,
  },
  tierBadge: {
    display: 'inline-block',
    fontSize: '10px',
    padding: '2px 8px',
    borderRadius: '4px',
    textTransform: 'uppercase',
    letterSpacing: '0.3px',
    fontWeight: 600,
    marginLeft: '8px',
  },
  statRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '8px 0',
    borderBottom: `1px solid ${colors.surface0}`,
  },
  statLabel: {
    fontSize: '12px',
    color: colors.subtext,
  },
  statValue: {
    fontSize: '13px',
    color: colors.text,
    fontWeight: 500,
  },
}

const tierOptions: { value: BossTier; label: string }[] = [
  { value: 'miniboss', label: 'Mini Boss' },
  { value: 'boss', label: 'Boss' },
  { value: 'superboss', label: 'Super Boss' },
  { value: 'finalboss', label: 'Final Boss' },
]

export function BossConfigPanel({ boss, onConfigChange }: BossConfigPanelProps) {
  const [focusedField, setFocusedField] = useState<string | null>(null)

  if (!boss) {
    return (
      <div data-testid="boss-config-panel" style={styles.container}>
        <div style={styles.header}>
          <h3 style={styles.title}>Boss Configuration</h3>
        </div>
        <div style={styles.placeholder}>
          <div style={styles.placeholderIcon}>&#9881;</div>
          <div style={styles.placeholderText}>
            Select a boss to edit its configuration
          </div>
        </div>
      </div>
    )
  }

  const handleNameChange = (e: ChangeEvent<HTMLInputElement>) => {
    onConfigChange({ name: e.target.value })
  }

  const handleTierChange = (e: ChangeEvent<HTMLSelectElement>) => {
    onConfigChange({ tier: e.target.value as BossTier })
  }

  const handleHealthChange = (e: ChangeEvent<HTMLInputElement>) => {
    const value = parseInt(e.target.value, 10)
    if (!isNaN(value) && value >= 0) {
      onConfigChange({ totalHealth: value })
    }
  }

  const handleScoreChange = (e: ChangeEvent<HTMLInputElement>) => {
    const value = parseInt(e.target.value, 10)
    if (!isNaN(value) && value >= 0) {
      onConfigChange({ scoreValue: value })
    }
  }

  const handleHealthBarToggle = () => {
    onConfigChange({ showHealthBar: !boss.showHealthBar })
  }

  const handleHealthBarColorChange = (e: ChangeEvent<HTMLInputElement>) => {
    onConfigChange({ healthBarColor: e.target.value })
  }

  const handlePreviewColorChange = (e: ChangeEvent<HTMLInputElement>) => {
    onConfigChange({ previewColor: e.target.value })
  }

  const handleIntroDurationChange = (e: ChangeEvent<HTMLInputElement>) => {
    const value = parseFloat(e.target.value)
    if (!isNaN(value) && value >= 0) {
      onConfigChange({ introDuration: value })
    }
  }

  const handleDefeatDurationChange = (e: ChangeEvent<HTMLInputElement>) => {
    const value = parseFloat(e.target.value)
    if (!isNaN(value) && value >= 0) {
      onConfigChange({ defeatDuration: value })
    }
  }

  const tierColor = tierColors[boss.tier]
  const totalPatterns = boss.phases.reduce((sum, phase) => sum + phase.patterns.length, 0)

  return (
    <div data-testid="boss-config-panel" style={styles.container}>
      <div style={styles.header}>
        <h3 style={styles.title}>
          Boss Configuration
          <span
            style={{
              ...styles.tierBadge,
              backgroundColor: `${tierColor}20`,
              color: tierColor,
            }}
          >
            {boss.tier}
          </span>
        </h3>
      </div>

      <div style={styles.content}>
        {/* Basic Info Section */}
        <div style={styles.section}>
          <div style={styles.sectionTitle}>Basic Info</div>

          <div style={styles.field}>
            <label style={styles.label}>Name</label>
            <input
              type="text"
              data-testid="boss-name-input"
              style={{
                ...styles.input,
                ...(focusedField === 'name' ? styles.inputFocus : {}),
              }}
              value={boss.name}
              onChange={handleNameChange}
              onFocus={() => setFocusedField('name')}
              onBlur={() => setFocusedField(null)}
              placeholder="Enter boss name"
            />
          </div>

          <div style={styles.field}>
            <label style={styles.label}>Tier</label>
            <select
              data-testid="boss-tier-select"
              style={styles.select}
              value={boss.tier}
              onChange={handleTierChange}
            >
              {tierOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Stats Section */}
        <div style={styles.section}>
          <div style={styles.sectionTitle}>Stats</div>

          <div style={styles.row}>
            <div style={{ ...styles.field, ...styles.halfField }}>
              <label style={styles.label}>Total Health</label>
              <input
                type="number"
                data-testid="boss-health-input"
                style={{
                  ...styles.input,
                  ...(focusedField === 'health' ? styles.inputFocus : {}),
                }}
                value={boss.totalHealth}
                onChange={handleHealthChange}
                onFocus={() => setFocusedField('health')}
                onBlur={() => setFocusedField(null)}
                min={1}
                step={100}
              />
            </div>
            <div style={{ ...styles.field, ...styles.halfField }}>
              <label style={styles.label}>Score Value</label>
              <input
                type="number"
                data-testid="boss-score-input"
                style={{
                  ...styles.input,
                  ...(focusedField === 'score' ? styles.inputFocus : {}),
                }}
                value={boss.scoreValue}
                onChange={handleScoreChange}
                onFocus={() => setFocusedField('score')}
                onBlur={() => setFocusedField(null)}
                min={0}
                step={1000}
              />
            </div>
          </div>
        </div>

        {/* Visual Section */}
        <div style={styles.section}>
          <div style={styles.sectionTitle}>Visual</div>

          <div style={styles.field}>
            <label style={styles.checkbox}>
              <input
                type="checkbox"
                data-testid="boss-healthbar-toggle"
                style={styles.checkboxInput}
                checked={boss.showHealthBar}
                onChange={handleHealthBarToggle}
              />
              <span style={styles.checkboxLabel}>Show Health Bar</span>
            </label>
          </div>

          {boss.showHealthBar && (
            <div style={styles.field}>
              <label style={styles.label}>Health Bar Color</label>
              <input
                type="color"
                data-testid="boss-healthbar-color"
                style={styles.colorInput}
                value={boss.healthBarColor}
                onChange={handleHealthBarColorChange}
              />
            </div>
          )}

          <div style={styles.field}>
            <label style={styles.label}>Preview Color</label>
            <input
              type="color"
              data-testid="boss-preview-color"
              style={styles.colorInput}
              value={boss.previewColor}
              onChange={handlePreviewColorChange}
            />
          </div>
        </div>

        {/* Timing Section */}
        <div style={styles.section}>
          <div style={styles.sectionTitle}>Timing</div>

          <div style={styles.row}>
            <div style={{ ...styles.field, ...styles.halfField }}>
              <label style={styles.label}>Intro Duration (s)</label>
              <input
                type="number"
                data-testid="boss-intro-duration"
                style={{
                  ...styles.input,
                  ...(focusedField === 'intro' ? styles.inputFocus : {}),
                }}
                value={boss.introDuration}
                onChange={handleIntroDurationChange}
                onFocus={() => setFocusedField('intro')}
                onBlur={() => setFocusedField(null)}
                min={0}
                max={10}
                step={0.5}
              />
            </div>
            <div style={{ ...styles.field, ...styles.halfField }}>
              <label style={styles.label}>Defeat Duration (s)</label>
              <input
                type="number"
                data-testid="boss-defeat-duration"
                style={{
                  ...styles.input,
                  ...(focusedField === 'defeat' ? styles.inputFocus : {}),
                }}
                value={boss.defeatDuration}
                onChange={handleDefeatDurationChange}
                onFocus={() => setFocusedField('defeat')}
                onBlur={() => setFocusedField(null)}
                min={0}
                max={10}
                step={0.5}
              />
            </div>
          </div>
        </div>

        {/* Summary Section */}
        <div style={styles.section}>
          <div style={styles.sectionTitle}>Summary</div>

          <div style={styles.statRow}>
            <span style={styles.statLabel}>Total Phases</span>
            <span style={styles.statValue}>{boss.phases.length}</span>
          </div>
          <div style={styles.statRow}>
            <span style={styles.statLabel}>Total Patterns</span>
            <span style={styles.statValue}>{totalPatterns}</span>
          </div>
          <div style={{ ...styles.statRow, borderBottom: 'none' }}>
            <span style={styles.statLabel}>Has Sprite</span>
            <span style={{ ...styles.statValue, color: boss.spriteId ? colors.green : colors.overlay }}>
              {boss.spriteId ? 'Yes' : 'No'}
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}

export default BossConfigPanel
