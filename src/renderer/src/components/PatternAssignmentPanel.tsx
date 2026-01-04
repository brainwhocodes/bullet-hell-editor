import { useState, type CSSProperties } from 'react'
import type { PatternAssignment } from '../types/enemy'
import { createDefaultPatternAssignment } from '../types/enemy'

export interface PatternAssignmentPanelProps {
  patterns: PatternAssignment[]
  availablePatterns: { id: string; name: string }[]
  onPatternsChange: (patterns: PatternAssignment[]) => void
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
  yellow: '#f9e2af',
  peach: '#fab387',
}

const triggerColors: Record<string, string> = {
  spawn: colors.green,
  health: colors.red,
  timer: colors.yellow,
  proximity: colors.peach,
}

const styles: Record<string, CSSProperties> = {
  container: {
    padding: '16px',
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
  },
  header: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  title: {
    fontSize: '11px',
    fontWeight: 600,
    color: colors.overlay,
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
  },
  addButton: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: '24px',
    height: '24px',
    backgroundColor: colors.blue,
    border: 'none',
    borderRadius: '4px',
    color: colors.base,
    fontSize: '14px',
    fontWeight: 600,
    cursor: 'pointer',
    transition: 'background-color 0.15s ease',
  },
  addButtonHover: {
    backgroundColor: '#74a8f7',
  },
  list: {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
  },
  emptyState: {
    textAlign: 'center',
    padding: '24px 16px',
    color: colors.overlay,
    fontSize: '12px',
  },
  patternCard: {
    backgroundColor: colors.surface0,
    borderRadius: '6px',
    overflow: 'hidden',
    border: `1px solid ${colors.surface1}`,
  },
  patternHeader: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '8px 12px',
    backgroundColor: colors.mantle,
    borderBottom: `1px solid ${colors.surface1}`,
  },
  patternIndex: {
    fontSize: '11px',
    color: colors.overlay,
    fontWeight: 500,
  },
  deleteButton: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: '20px',
    height: '20px',
    backgroundColor: 'transparent',
    border: 'none',
    borderRadius: '4px',
    color: colors.overlay,
    fontSize: '11px',
    cursor: 'pointer',
    transition: 'all 0.15s ease',
  },
  deleteButtonHover: {
    backgroundColor: colors.red,
    color: colors.base,
  },
  patternBody: {
    padding: '12px',
    display: 'flex',
    flexDirection: 'column',
    gap: '10px',
  },
  field: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: '8px',
  },
  label: {
    fontSize: '11px',
    color: colors.subtext,
    fontWeight: 500,
  },
  select: {
    flex: 1,
    maxWidth: '140px',
    padding: '4px 8px',
    backgroundColor: colors.base,
    border: `1px solid ${colors.surface1}`,
    borderRadius: '4px',
    color: colors.text,
    fontSize: '11px',
    cursor: 'pointer',
    outline: 'none',
  },
  numberInput: {
    width: '60px',
    padding: '4px 8px',
    backgroundColor: colors.base,
    border: `1px solid ${colors.surface1}`,
    borderRadius: '4px',
    color: colors.text,
    fontSize: '11px',
    textAlign: 'right',
    outline: 'none',
  },
  checkbox: {
    width: '14px',
    height: '14px',
    accentColor: colors.blue,
    cursor: 'pointer',
  },
  triggerBadge: {
    display: 'inline-block',
    fontSize: '9px',
    padding: '2px 6px',
    borderRadius: '4px',
    textTransform: 'uppercase',
    letterSpacing: '0.3px',
    fontWeight: 600,
  },
  disabledText: {
    fontSize: '13px',
    color: colors.overlay,
    textAlign: 'center',
    padding: '32px 16px',
  },
}

const triggerOptions: { value: PatternAssignment['trigger']; label: string; description: string }[] = [
  { value: 'spawn', label: 'On Spawn', description: 'Triggers when enemy spawns' },
  { value: 'health', label: 'Health %', description: 'Triggers at health threshold' },
  { value: 'timer', label: 'Timer', description: 'Triggers after delay' },
  { value: 'proximity', label: 'Proximity', description: 'Triggers when player is near' },
]

export function PatternAssignmentPanel({
  patterns,
  availablePatterns,
  onPatternsChange,
  disabled,
}: PatternAssignmentPanelProps) {
  const [isAddHovered, setIsAddHovered] = useState(false)
  const [deleteHoveredIndex, setDeleteHoveredIndex] = useState<number | null>(null)

  if (disabled) {
    return (
      <div style={styles.container}>
        <div style={styles.disabledText}>Select an enemy to assign patterns</div>
      </div>
    )
  }

  const handleAddPattern = () => {
    const newPattern = createDefaultPatternAssignment()
    // Assign first available pattern if any
    if (availablePatterns.length > 0) {
      newPattern.patternId = availablePatterns[0].id
    }
    onPatternsChange([...patterns, newPattern])
  }

  const handleDeletePattern = (index: number) => {
    const newPatterns = patterns.filter((_, i) => i !== index)
    onPatternsChange(newPatterns)
  }

  const handlePatternUpdate = (index: number, updates: Partial<PatternAssignment>) => {
    const newPatterns = patterns.map((pattern, i) =>
      i === index ? { ...pattern, ...updates } : pattern
    )
    onPatternsChange(newPatterns)
  }

  return (
    <div data-testid="pattern-assignment-panel" style={styles.container}>
      <div style={styles.header}>
        <span style={styles.title}>Assigned Patterns</span>
        <button
          type="button"
          data-testid="add-pattern-assignment-button"
          style={{
            ...styles.addButton,
            ...(isAddHovered ? styles.addButtonHover : {}),
          }}
          onClick={handleAddPattern}
          onMouseEnter={() => setIsAddHovered(true)}
          onMouseLeave={() => setIsAddHovered(false)}
          aria-label="Add pattern assignment"
        >
          +
        </button>
      </div>

      <div style={styles.list}>
        {patterns.length === 0 ? (
          <div style={styles.emptyState}>
            No patterns assigned. Click + to add a pattern.
          </div>
        ) : (
          patterns.map((pattern, index) => {
            const triggerColor = triggerColors[pattern.trigger] ?? colors.blue
            const patternName =
              availablePatterns.find((p) => p.id === pattern.patternId)?.name ?? 'Unknown Pattern'

            return (
              <div key={index} data-testid={`pattern-assignment-${index}`} style={styles.patternCard}>
                <div style={styles.patternHeader}>
                  <span style={styles.patternIndex}>
                    Pattern {index + 1}: {patternName}
                  </span>
                  <button
                    type="button"
                    data-testid={`delete-pattern-assignment-${index}`}
                    style={{
                      ...styles.deleteButton,
                      ...(deleteHoveredIndex === index ? styles.deleteButtonHover : {}),
                    }}
                    onClick={() => handleDeletePattern(index)}
                    onMouseEnter={() => setDeleteHoveredIndex(index)}
                    onMouseLeave={() => setDeleteHoveredIndex(null)}
                    aria-label={`Delete pattern ${index + 1}`}
                  >
                    &#10005;
                  </button>
                </div>

                <div style={styles.patternBody}>
                  {/* Pattern Selection */}
                  <div style={styles.field}>
                    <label style={styles.label}>Pattern</label>
                    <select
                      data-testid={`pattern-select-${index}`}
                      style={styles.select}
                      value={pattern.patternId}
                      onChange={(e) => handlePatternUpdate(index, { patternId: e.target.value })}
                    >
                      {availablePatterns.length === 0 ? (
                        <option value="">No patterns available</option>
                      ) : (
                        availablePatterns.map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.name}
                          </option>
                        ))
                      )}
                    </select>
                  </div>

                  {/* Trigger */}
                  <div style={styles.field}>
                    <label style={styles.label}>Trigger</label>
                    <select
                      data-testid={`trigger-select-${index}`}
                      style={styles.select}
                      value={pattern.trigger}
                      onChange={(e) =>
                        handlePatternUpdate(index, {
                          trigger: e.target.value as PatternAssignment['trigger'],
                        })
                      }
                    >
                      {triggerOptions.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Trigger Value */}
                  {pattern.trigger !== 'spawn' && (
                    <div style={styles.field}>
                      <label style={styles.label}>
                        {pattern.trigger === 'health'
                          ? 'Health %'
                          : pattern.trigger === 'timer'
                            ? 'Delay (s)'
                            : 'Distance (px)'}
                      </label>
                      <input
                        type="number"
                        data-testid={`trigger-value-${index}`}
                        style={styles.numberInput}
                        value={pattern.triggerValue}
                        min={0}
                        max={pattern.trigger === 'health' ? 100 : 9999}
                        onChange={(e) => {
                          const value = parseFloat(e.target.value)
                          if (!isNaN(value)) {
                            handlePatternUpdate(index, { triggerValue: value })
                          }
                        }}
                      />
                    </div>
                  )}

                  {/* Start Delay */}
                  <div style={styles.field}>
                    <label style={styles.label}>Start Delay (s)</label>
                    <input
                      type="number"
                      data-testid={`start-delay-${index}`}
                      style={styles.numberInput}
                      value={pattern.startDelay}
                      min={0}
                      max={60}
                      step={0.1}
                      onChange={(e) => {
                        const value = parseFloat(e.target.value)
                        if (!isNaN(value)) {
                          handlePatternUpdate(index, { startDelay: value })
                        }
                      }}
                    />
                  </div>

                  {/* Loop */}
                  <div style={styles.field}>
                    <label style={styles.label}>Loop Pattern</label>
                    <input
                      type="checkbox"
                      data-testid={`loop-checkbox-${index}`}
                      style={styles.checkbox}
                      checked={pattern.loop}
                      onChange={(e) => handlePatternUpdate(index, { loop: e.target.checked })}
                    />
                  </div>

                  {/* Trigger Badge */}
                  <div style={{ marginTop: '4px' }}>
                    <span
                      style={{
                        ...styles.triggerBadge,
                        backgroundColor: `${triggerColor}20`,
                        color: triggerColor,
                      }}
                    >
                      {pattern.trigger}
                      {pattern.trigger === 'health' && ` @ ${pattern.triggerValue}%`}
                      {pattern.trigger === 'timer' && ` after ${pattern.triggerValue}s`}
                      {pattern.trigger === 'proximity' && ` < ${pattern.triggerValue}px`}
                    </span>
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

export default PatternAssignmentPanel
