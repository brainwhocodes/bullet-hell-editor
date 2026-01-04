import { type CSSProperties } from 'react'
import type { LevelWave } from '../types/level'

export interface WaveConfigPanelProps {
  wave: LevelWave | null
  onWaveChange: (updates: Partial<LevelWave>) => void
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
    padding: '12px 16px',
    borderBottom: `1px solid ${colors.surface0}`,
  },
  title: {
    fontSize: '13px',
    fontWeight: 600,
    color: colors.text,
    margin: 0,
  },
  subtitle: {
    fontSize: '11px',
    color: colors.overlay,
    marginTop: '2px',
  },
  content: {
    padding: '12px 16px',
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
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
  input: {
    padding: '8px 10px',
    backgroundColor: colors.base,
    border: `1px solid ${colors.surface0}`,
    borderRadius: '4px',
    color: colors.text,
    fontSize: '12px',
    outline: 'none',
    width: '100%',
    boxSizing: 'border-box',
  },
  select: {
    padding: '8px 10px',
    backgroundColor: colors.base,
    border: `1px solid ${colors.surface0}`,
    borderRadius: '4px',
    color: colors.text,
    fontSize: '12px',
    outline: 'none',
    cursor: 'pointer',
  },
  row: {
    display: 'flex',
    gap: '8px',
  },
  halfField: {
    flex: 1,
  },
  emptyState: {
    padding: '24px 16px',
    textAlign: 'center',
    color: colors.overlay,
    fontSize: '12px',
  },
  triggerHelp: {
    fontSize: '10px',
    color: colors.overlay,
    marginTop: '4px',
    lineHeight: 1.4,
  },
}

type WaveTrigger = 'auto' | 'timer' | 'enemies_cleared' | 'boss_phase'

const triggerOptions: { value: WaveTrigger; label: string; description: string }[] = [
  { value: 'auto', label: 'Automatic', description: 'Starts after previous wave ends' },
  { value: 'timer', label: 'Timer', description: 'Starts after a set delay' },
  { value: 'enemies_cleared', label: 'Enemies Cleared', description: 'Starts after % of enemies defeated' },
  { value: 'boss_phase', label: 'Boss Phase', description: 'Starts when boss reaches a phase' },
]

export function WaveConfigPanel({ wave, onWaveChange }: WaveConfigPanelProps) {
  if (!wave) {
    return (
      <div data-testid="wave-config-panel" style={styles.container}>
        <div style={styles.header}>
          <h4 style={styles.title}>Wave Configuration</h4>
        </div>
        <div style={styles.emptyState}>Select a wave to configure it.</div>
      </div>
    )
  }

  const spawnCount = wave.spawns.reduce((sum, s) => sum + s.count, 0)
  const selectedTrigger = triggerOptions.find((t) => t.value === wave.trigger)

  return (
    <div data-testid="wave-config-panel" style={styles.container}>
      <div style={styles.header}>
        <h4 style={styles.title}>Wave {wave.waveNumber}</h4>
        <div style={styles.subtitle}>{spawnCount} enemies assigned</div>
      </div>

      <div style={styles.content}>
        <div style={styles.field}>
          <label style={styles.label}>Wave Name</label>
          <input
            type="text"
            data-testid="wave-name-input"
            style={styles.input}
            value={wave.name}
            onChange={(e) => onWaveChange({ name: e.target.value })}
          />
        </div>

        <div style={styles.field}>
          <label style={styles.label}>Start Delay (seconds)</label>
          <input
            type="number"
            data-testid="wave-start-delay-input"
            style={styles.input}
            value={wave.startDelay}
            onChange={(e) => onWaveChange({ startDelay: parseFloat(e.target.value) || 0 })}
            min={0}
            step={0.5}
          />
        </div>

        <div style={styles.field}>
          <label style={styles.label}>Trigger Condition</label>
          <select
            data-testid="wave-trigger-select"
            style={styles.select}
            value={wave.trigger}
            onChange={(e) => onWaveChange({ trigger: e.target.value as WaveTrigger })}
          >
            {triggerOptions.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
          {selectedTrigger && (
            <div style={styles.triggerHelp}>{selectedTrigger.description}</div>
          )}
        </div>

        {wave.trigger === 'timer' && (
          <div style={styles.field}>
            <label style={styles.label}>Timer Duration (seconds)</label>
            <input
              type="number"
              data-testid="wave-timer-value-input"
              style={styles.input}
              value={wave.timerValue}
              onChange={(e) => onWaveChange({ timerValue: parseFloat(e.target.value) || 0 })}
              min={0}
              step={1}
            />
          </div>
        )}

        {wave.trigger === 'enemies_cleared' && (
          <div style={styles.field}>
            <label style={styles.label}>Clear Percentage (%)</label>
            <input
              type="number"
              data-testid="wave-clear-percentage-input"
              style={styles.input}
              value={wave.clearPercentage}
              onChange={(e) =>
                onWaveChange({ clearPercentage: Math.min(100, Math.max(0, parseInt(e.target.value) || 0)) })
              }
              min={0}
              max={100}
              step={5}
            />
          </div>
        )}

        {wave.trigger === 'boss_phase' && (
          <div style={styles.field}>
            <label style={styles.label}>Boss Phase Number</label>
            <input
              type="number"
              data-testid="wave-boss-phase-input"
              style={styles.input}
              value={wave.bossPhaseNumber}
              onChange={(e) => onWaveChange({ bossPhaseNumber: parseInt(e.target.value) || 1 })}
              min={1}
              step={1}
            />
          </div>
        )}
      </div>
    </div>
  )
}

export default WaveConfigPanel
