import { useState, type CSSProperties, type ChangeEvent } from 'react'
import type { BossPhaseConfig, PhaseTransitionTrigger } from '../types/boss'

export interface PhaseConfigPanelProps {
  phase: BossPhaseConfig | null
  onPhaseChange: (updates: Partial<BossPhaseConfig>) => void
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
  phaseNumber: {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: '20px',
    height: '20px',
    backgroundColor: colors.red,
    borderRadius: '4px',
    fontSize: '11px',
    fontWeight: 600,
    color: colors.base,
    marginLeft: '8px',
  },
  content: {
    padding: '16px',
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
  },
  placeholder: {
    padding: '32px 16px',
    textAlign: 'center',
    color: colors.overlay,
    fontSize: '13px',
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
  },
  field: {
    display: 'flex',
    flexDirection: 'column',
    gap: '6px',
  },
  label: {
    fontSize: '12px',
    color: colors.subtext,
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
  slider: {
    width: '100%',
    height: '6px',
    appearance: 'none',
    backgroundColor: colors.surface0,
    borderRadius: '3px',
    cursor: 'pointer',
    outline: 'none',
  },
  sliderValue: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    fontSize: '12px',
    color: colors.subtext,
    marginTop: '4px',
  },
  healthPreview: {
    height: '8px',
    backgroundColor: colors.surface0,
    borderRadius: '4px',
    overflow: 'hidden',
    marginTop: '8px',
  },
  healthFill: {
    height: '100%',
    backgroundColor: colors.green,
    borderRadius: '4px',
    transition: 'width 0.2s ease',
  },
  infoBox: {
    padding: '12px',
    backgroundColor: colors.base,
    borderRadius: '6px',
    borderLeft: `3px solid ${colors.blue}`,
  },
  infoText: {
    fontSize: '12px',
    color: colors.subtext,
    lineHeight: 1.5,
  },
}

const transitionTriggerOptions: { value: PhaseTransitionTrigger; label: string; description: string }[] = [
  { value: 'health', label: 'Health Threshold', description: 'Phase ends when boss health drops below threshold' },
  { value: 'time', label: 'Time-Based', description: 'Phase ends after specified duration' },
  { value: 'manual', label: 'Manual/Scripted', description: 'Phase transition is triggered by game logic' },
]

const transitionEffectOptions = [
  { value: 'none', label: 'None' },
  { value: 'flash', label: 'Flash' },
  { value: 'shake', label: 'Screen Shake' },
  { value: 'explosion', label: 'Explosion' },
]

export function PhaseConfigPanel({ phase, onPhaseChange }: PhaseConfigPanelProps) {
  const [focusedField, setFocusedField] = useState<string | null>(null)

  if (!phase) {
    return (
      <div data-testid="phase-config-panel" style={styles.container}>
        <div style={styles.header}>
          <h3 style={styles.title}>Phase Configuration</h3>
        </div>
        <div style={styles.placeholder}>Select a phase to edit its configuration</div>
      </div>
    )
  }

  const handleNameChange = (e: ChangeEvent<HTMLInputElement>) => {
    onPhaseChange({ name: e.target.value })
  }

  const handleHealthThresholdChange = (e: ChangeEvent<HTMLInputElement>) => {
    const value = parseInt(e.target.value, 10)
    if (!isNaN(value) && value >= 0 && value <= 100) {
      onPhaseChange({ healthThreshold: value })
    }
  }

  const handleDurationChange = (e: ChangeEvent<HTMLInputElement>) => {
    const value = parseFloat(e.target.value)
    if (!isNaN(value) && value >= 0) {
      onPhaseChange({ duration: value })
    }
  }

  const handleTransitionTriggerChange = (e: ChangeEvent<HTMLSelectElement>) => {
    onPhaseChange({ transitionTrigger: e.target.value as PhaseTransitionTrigger })
  }

  const handleTransitionEffectChange = (e: ChangeEvent<HTMLSelectElement>) => {
    onPhaseChange({ transitionEffect: e.target.value as 'none' | 'flash' | 'shake' | 'explosion' })
  }

  const handleInvulnerableToggle = () => {
    onPhaseChange({ invulnerable: !phase.invulnerable })
  }

  const selectedTrigger = transitionTriggerOptions.find((t) => t.value === phase.transitionTrigger)

  return (
    <div data-testid="phase-config-panel" style={styles.container}>
      <div style={styles.header}>
        <h3 style={styles.title}>
          Phase Configuration
          <span style={styles.phaseNumber}>{phase.phaseNumber}</span>
        </h3>
      </div>

      <div style={styles.content}>
        {/* Basic Info Section */}
        <div style={styles.section}>
          <div style={styles.sectionTitle}>Basic Info</div>

          <div style={styles.field}>
            <label style={styles.label}>Phase Name</label>
            <input
              type="text"
              data-testid="phase-name-input"
              style={{
                ...styles.input,
                ...(focusedField === 'name' ? styles.inputFocus : {}),
              }}
              value={phase.name}
              onChange={handleNameChange}
              onFocus={() => setFocusedField('name')}
              onBlur={() => setFocusedField(null)}
              placeholder="Enter phase name"
            />
          </div>

          <div style={styles.field}>
            <label style={styles.checkbox}>
              <input
                type="checkbox"
                data-testid="phase-invulnerable-toggle"
                style={styles.checkboxInput}
                checked={phase.invulnerable}
                onChange={handleInvulnerableToggle}
              />
              <span style={styles.checkboxLabel}>Invulnerable during this phase</span>
            </label>
          </div>
        </div>

        {/* Health Threshold Section */}
        <div style={styles.section}>
          <div style={styles.sectionTitle}>Health Threshold</div>

          <div style={styles.field}>
            <label style={styles.label}>Phase starts at {phase.healthThreshold}% health</label>
            <input
              type="range"
              data-testid="phase-health-threshold"
              style={styles.slider}
              value={phase.healthThreshold}
              onChange={handleHealthThresholdChange}
              min={0}
              max={100}
              step={5}
            />
            <div style={styles.sliderValue}>
              <span>0%</span>
              <span style={{ color: colors.text, fontWeight: 500 }}>{phase.healthThreshold}%</span>
              <span>100%</span>
            </div>
            <div style={styles.healthPreview}>
              <div
                style={{
                  ...styles.healthFill,
                  width: `${phase.healthThreshold}%`,
                }}
              />
            </div>
          </div>
        </div>

        {/* Transition Section */}
        <div style={styles.section}>
          <div style={styles.sectionTitle}>Phase Transition</div>

          <div style={styles.field}>
            <label style={styles.label}>Transition Trigger</label>
            <select
              data-testid="phase-transition-trigger"
              style={styles.select}
              value={phase.transitionTrigger}
              onChange={handleTransitionTriggerChange}
            >
              {transitionTriggerOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          {selectedTrigger && (
            <div style={styles.infoBox}>
              <div style={styles.infoText}>{selectedTrigger.description}</div>
            </div>
          )}

          {phase.transitionTrigger === 'time' && (
            <div style={styles.field}>
              <label style={styles.label}>Duration (seconds)</label>
              <input
                type="number"
                data-testid="phase-duration-input"
                style={{
                  ...styles.input,
                  ...(focusedField === 'duration' ? styles.inputFocus : {}),
                }}
                value={phase.duration}
                onChange={handleDurationChange}
                onFocus={() => setFocusedField('duration')}
                onBlur={() => setFocusedField(null)}
                min={0}
                step={1}
              />
            </div>
          )}

          <div style={styles.field}>
            <label style={styles.label}>Transition Effect</label>
            <select
              data-testid="phase-transition-effect"
              style={styles.select}
              value={phase.transitionEffect}
              onChange={handleTransitionEffectChange}
            >
              {transitionEffectOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Summary Section */}
        <div style={styles.section}>
          <div style={styles.sectionTitle}>Summary</div>
          <div style={styles.infoBox}>
            <div style={styles.infoText}>
              <strong>{phase.name}</strong> activates at {phase.healthThreshold}% boss health
              {phase.invulnerable && ' (boss is invulnerable)'}.
              {phase.transitionTrigger === 'health' && ' Ends when health drops further.'}
              {phase.transitionTrigger === 'time' && ` Lasts ${phase.duration} seconds.`}
              {phase.transitionTrigger === 'manual' && ' Transition is script-controlled.'}
              <br />
              Currently has {phase.patterns.length} attack pattern{phase.patterns.length !== 1 ? 's' : ''} assigned.
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default PhaseConfigPanel
