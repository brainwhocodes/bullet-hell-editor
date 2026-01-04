import { useState, type CSSProperties } from 'react'
import type { PatternAssignment } from '../types/enemy'
import { createDefaultPatternAssignment } from '../types/enemy'

export interface PhasePatternPanelProps {
  patterns: PatternAssignment[]
  availablePatterns: { id: string; name: string }[]
  onPatternsChange: (patterns: PatternAssignment[]) => void
}

const colors = {
  base: '#1e1e2e',
  mantle: '#181825',
  surface0: '#313244',
  surface1: '#45475a',
  text: '#cdd6f4',
  subtext: '#a6adc8',
  overlay: '#6c7086',
  red: '#f38ba8',
  green: '#a6e3a1',
  yellow: '#f9e2af',
  blue: '#89b4fa',
  mauve: '#cba6f7',
}

const styles: Record<string, CSSProperties> = {
  container: {
    display: 'flex',
    flexDirection: 'column',
    backgroundColor: colors.mantle,
    borderRadius: '8px',
    overflow: 'hidden',
  },
  header: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '12px 16px',
    borderBottom: `1px solid ${colors.surface0}`,
  },
  title: {
    fontSize: '13px',
    fontWeight: 600,
    color: colors.text,
    margin: 0,
  },
  addButton: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: '28px',
    height: '28px',
    backgroundColor: colors.blue,
    border: 'none',
    borderRadius: '4px',
    color: colors.base,
    fontSize: '16px',
    fontWeight: 600,
    cursor: 'pointer',
    transition: 'background-color 0.15s ease',
  },
  addButtonHover: {
    backgroundColor: '#7aa8e8',
  },
  list: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
    padding: '12px',
    maxHeight: '300px',
    overflow: 'auto',
  },
  emptyState: {
    padding: '24px 16px',
    textAlign: 'center',
    color: colors.overlay,
    fontSize: '13px',
  },
  patternItem: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
    padding: '12px',
    backgroundColor: colors.base,
    borderRadius: '6px',
    border: `1px solid ${colors.surface0}`,
  },
  patternHeader: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  patternNumber: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: '20px',
    height: '20px',
    backgroundColor: colors.blue,
    borderRadius: '4px',
    fontSize: '11px',
    fontWeight: 600,
    color: colors.base,
  },
  deleteButton: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: '24px',
    height: '24px',
    backgroundColor: 'transparent',
    border: 'none',
    borderRadius: '4px',
    color: colors.overlay,
    fontSize: '12px',
    cursor: 'pointer',
    transition: 'all 0.15s ease',
  },
  deleteButtonHover: {
    backgroundColor: colors.red,
    color: colors.base,
  },
  field: {
    display: 'flex',
    flexDirection: 'column',
    gap: '4px',
  },
  label: {
    fontSize: '11px',
    color: colors.overlay,
    textTransform: 'uppercase',
    letterSpacing: '0.3px',
  },
  select: {
    padding: '6px 10px',
    backgroundColor: colors.mantle,
    border: `1px solid ${colors.surface0}`,
    borderRadius: '4px',
    color: colors.text,
    fontSize: '12px',
    outline: 'none',
    cursor: 'pointer',
  },
  input: {
    padding: '6px 10px',
    backgroundColor: colors.mantle,
    border: `1px solid ${colors.surface0}`,
    borderRadius: '4px',
    color: colors.text,
    fontSize: '12px',
    outline: 'none',
    width: '100%',
    boxSizing: 'border-box',
  },
  row: {
    display: 'flex',
    gap: '8px',
  },
  halfField: {
    flex: 1,
  },
  checkbox: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    cursor: 'pointer',
  },
  checkboxInput: {
    width: '14px',
    height: '14px',
    accentColor: colors.blue,
    cursor: 'pointer',
  },
  checkboxLabel: {
    fontSize: '12px',
    color: colors.text,
  },
  triggerBadge: {
    fontSize: '10px',
    padding: '2px 6px',
    borderRadius: '4px',
    textTransform: 'uppercase',
    letterSpacing: '0.3px',
    fontWeight: 600,
  },
}

const triggerOptions = [
  { value: 'spawn', label: 'On Phase Start' },
  { value: 'timer', label: 'After Delay' },
  { value: 'health', label: 'At Health %' },
  { value: 'proximity', label: 'Player Proximity' },
]

const triggerColors: Record<string, string> = {
  spawn: colors.green,
  timer: colors.yellow,
  health: colors.red,
  proximity: colors.mauve,
}

export function PhasePatternPanel({
  patterns,
  availablePatterns,
  onPatternsChange,
}: PhasePatternPanelProps) {
  const [isAddHovered, setIsAddHovered] = useState(false)
  const [deleteHoveredIndex, setDeleteHoveredIndex] = useState<number | null>(null)

  const handleAddPattern = () => {
    const newPattern = createDefaultPatternAssignment()
    onPatternsChange([...patterns, newPattern])
  }

  const handleRemovePattern = (index: number) => {
    const updated = patterns.filter((_, i) => i !== index)
    onPatternsChange(updated)
  }

  const handlePatternChange = (index: number, field: keyof PatternAssignment, value: unknown) => {
    const updated = patterns.map((pattern, i) => {
      if (i !== index) return pattern
      return { ...pattern, [field]: value }
    })
    onPatternsChange(updated)
  }

  return (
    <div data-testid="phase-pattern-panel" style={styles.container}>
      <div style={styles.header}>
        <h3 style={styles.title}>Attack Patterns ({patterns.length})</h3>
        <button
          type="button"
          data-testid="add-pattern-button"
          style={{
            ...styles.addButton,
            ...(isAddHovered ? styles.addButtonHover : {}),
          }}
          onClick={handleAddPattern}
          onMouseEnter={() => setIsAddHovered(true)}
          onMouseLeave={() => setIsAddHovered(false)}
          aria-label="Add pattern"
          title="Add attack pattern"
        >
          +
        </button>
      </div>

      <div style={styles.list}>
        {patterns.length === 0 ? (
          <div style={styles.emptyState}>
            No attack patterns assigned to this phase.
            <br />
            Click + to add a pattern.
          </div>
        ) : (
          patterns.map((pattern, index) => {
            const isDeleteHovered = deleteHoveredIndex === index
            const triggerColor = triggerColors[pattern.trigger] || colors.overlay

            return (
              <div
                key={`pattern-${index}`}
                data-testid={`phase-pattern-${index}`}
                style={styles.patternItem}
              >
                <div style={styles.patternHeader}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span style={styles.patternNumber}>{index + 1}</span>
                    <span
                      style={{
                        ...styles.triggerBadge,
                        backgroundColor: `${triggerColor}20`,
                        color: triggerColor,
                      }}
                    >
                      {pattern.trigger}
                    </span>
                  </div>
                  <button
                    type="button"
                    data-testid={`delete-pattern-${index}`}
                    style={{
                      ...styles.deleteButton,
                      ...(isDeleteHovered ? styles.deleteButtonHover : {}),
                    }}
                    onClick={() => handleRemovePattern(index)}
                    onMouseEnter={() => setDeleteHoveredIndex(index)}
                    onMouseLeave={() => setDeleteHoveredIndex(null)}
                    aria-label="Delete pattern"
                    title="Remove pattern"
                  >
                    &#128465;
                  </button>
                </div>

                <div style={styles.field}>
                  <label style={styles.label}>Pattern</label>
                  <select
                    data-testid={`pattern-select-${index}`}
                    style={styles.select}
                    value={pattern.patternId}
                    onChange={(e) => handlePatternChange(index, 'patternId', e.target.value)}
                  >
                    <option value="">Select a pattern...</option>
                    {availablePatterns.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div style={styles.row}>
                  <div style={{ ...styles.field, ...styles.halfField }}>
                    <label style={styles.label}>Trigger</label>
                    <select
                      data-testid={`trigger-select-${index}`}
                      style={styles.select}
                      value={pattern.trigger}
                      onChange={(e) =>
                        handlePatternChange(
                          index,
                          'trigger',
                          e.target.value as PatternAssignment['trigger']
                        )
                      }
                    >
                      {triggerOptions.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div style={{ ...styles.field, ...styles.halfField }}>
                    <label style={styles.label}>
                      {pattern.trigger === 'timer'
                        ? 'Delay (s)'
                        : pattern.trigger === 'health'
                          ? 'Health %'
                          : pattern.trigger === 'proximity'
                            ? 'Distance'
                            : 'Value'}
                    </label>
                    <input
                      type="number"
                      data-testid={`trigger-value-${index}`}
                      style={styles.input}
                      value={pattern.triggerValue}
                      onChange={(e) =>
                        handlePatternChange(index, 'triggerValue', parseFloat(e.target.value) || 0)
                      }
                      min={0}
                      step={pattern.trigger === 'health' ? 5 : 0.5}
                      disabled={pattern.trigger === 'spawn'}
                    />
                  </div>
                </div>

                <div style={styles.row}>
                  <div style={{ ...styles.field, ...styles.halfField }}>
                    <label style={styles.label}>Start Delay (s)</label>
                    <input
                      type="number"
                      data-testid={`start-delay-${index}`}
                      style={styles.input}
                      value={pattern.startDelay}
                      onChange={(e) =>
                        handlePatternChange(index, 'startDelay', parseFloat(e.target.value) || 0)
                      }
                      min={0}
                      step={0.1}
                    />
                  </div>
                  <div style={{ ...styles.field, flex: 0, minWidth: '80px' }}>
                    <label style={styles.label}>&nbsp;</label>
                    <label style={styles.checkbox}>
                      <input
                        type="checkbox"
                        data-testid={`loop-checkbox-${index}`}
                        style={styles.checkboxInput}
                        checked={pattern.loop}
                        onChange={(e) => handlePatternChange(index, 'loop', e.target.checked)}
                      />
                      <span style={styles.checkboxLabel}>Loop</span>
                    </label>
                  </div>
                </div>
              </div>
            )
          })
        )}
      </div>
    </div>
  )
}

export default PhasePatternPanel
