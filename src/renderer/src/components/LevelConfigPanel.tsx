import { type CSSProperties } from 'react'
import type { LevelConfig, LevelEndCondition } from '../types/level'
import type { Timeline } from '../types/timeline'
import { colors } from '../theme/colors'

export interface LevelConfigPanelProps {
  level: LevelConfig
  onConfigChange: (updates: Partial<LevelConfig>) => void
  timelines?: Timeline[]
}

const styles: Record<string, CSSProperties> = {
  container: {
    display: 'flex',
    flexDirection: 'column',
    height: '100%',
    backgroundColor: colors.mantle,
    borderRadius: '8px',
    overflow: 'hidden',
  },
  header: {
    padding: '16px',
    borderBottom: `1px solid ${colors.surface0}`,
  },
  title: {
    fontSize: '14px',
    fontWeight: 600,
    color: colors.text,
    margin: 0,
  },
  subtitle: {
    fontSize: '12px',
    color: colors.overlay0,
    marginTop: '4px',
  },
  content: {
    flex: 1,
    overflow: 'auto',
    padding: '16px',
  },
  section: {
    marginBottom: '20px',
  },
  sectionTitle: {
    fontSize: '11px',
    fontWeight: 600,
    color: colors.overlay0,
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
    color: colors.subtext0,
    marginBottom: '6px',
  },
  input: {
    width: '100%',
    padding: '8px 12px',
    backgroundColor: colors.base,
    border: `1px solid ${colors.surface0}`,
    borderRadius: '6px',
    color: colors.text,
    fontSize: '13px',
    outline: 'none',
    boxSizing: 'border-box',
    transition: 'border-color 0.15s ease',
  },
  inputFocus: {
    borderColor: colors.blue,
  },
  textarea: {
    width: '100%',
    padding: '8px 12px',
    backgroundColor: colors.base,
    border: `1px solid ${colors.surface0}`,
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
    padding: '8px 12px',
    backgroundColor: colors.base,
    border: `1px solid ${colors.surface0}`,
    borderRadius: '6px',
    color: colors.text,
    fontSize: '13px',
    outline: 'none',
    cursor: 'pointer',
  },
  row: {
    display: 'flex',
    gap: '12px',
  },
  halfField: {
    flex: 1,
  },
  slider: {
    width: '100%',
    height: '4px',
    accentColor: colors.blue,
    cursor: 'pointer',
  },
  sliderValue: {
    display: 'flex',
    justifyContent: 'space-between',
    fontSize: '11px',
    color: colors.overlay0,
    marginTop: '4px',
  },
  toggle: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    cursor: 'pointer',
  },
  toggleInput: {
    width: '16px',
    height: '16px',
    accentColor: colors.blue,
    cursor: 'pointer',
  },
  toggleLabel: {
    fontSize: '12px',
    color: colors.text,
  },
  colorInput: {
    width: '100%',
    height: '36px',
    padding: '4px',
    backgroundColor: colors.base,
    border: `1px solid ${colors.surface0}`,
    borderRadius: '6px',
    cursor: 'pointer',
  },
  infoBox: {
    padding: '12px',
    backgroundColor: `${colors.blue}10`,
    borderRadius: '6px',
    border: `1px solid ${colors.blue}30`,
    fontSize: '12px',
    color: colors.subtext0,
    marginBottom: '12px',
  },
}

const endConditionOptions: { value: LevelEndCondition; label: string }[] = [
  { value: 'waves_complete', label: 'All Waves Complete' },
  { value: 'boss_defeated', label: 'Boss Defeated' },
  { value: 'timer', label: 'Time Limit Reached' },
  { value: 'score', label: 'Score Target Reached' },
]

export function LevelConfigPanel({ level, onConfigChange, timelines = [] }: LevelConfigPanelProps) {
  const handleInputChange = (field: keyof LevelConfig, value: string | number | boolean | null) => {
    onConfigChange({ [field]: value })
  }

  const handleBackgroundChange = (field: string, value: number | string | boolean) => {
    onConfigChange({
      background: {
        ...level.background,
        [field]: value,
      },
    })
  }

  return (
    <div data-testid="level-config-panel" style={styles.container}>
      <div style={styles.header}>
        <h3 style={styles.title}>Level Properties</h3>
        <div style={styles.subtitle}>{level.name}</div>
      </div>

      <div style={styles.content}>
        {/* Basic Info */}
        <div style={styles.section}>
          <div style={styles.sectionTitle}>Basic Info</div>

          <div style={styles.field}>
            <label style={styles.label}>Level Name</label>
            <input
              type="text"
              data-testid="level-name-input"
              style={styles.input}
              value={level.name}
              onChange={(e) => handleInputChange('name', e.target.value)}
            />
          </div>

          <div style={styles.field}>
            <label style={styles.label}>Description</label>
            <textarea
              data-testid="level-description-input"
              style={styles.textarea}
              value={level.description}
              onChange={(e) => handleInputChange('description', e.target.value)}
              placeholder="Optional level description..."
            />
          </div>

          <div style={styles.row}>
            <div style={{ ...styles.field, ...styles.halfField }}>
              <label style={styles.label}>Difficulty (1-10)</label>
              <input
                type="range"
                data-testid="level-difficulty-slider"
                style={styles.slider}
                min={1}
                max={10}
                value={level.difficulty}
                onChange={(e) => handleInputChange('difficulty', parseInt(e.target.value))}
              />
              <div style={styles.sliderValue}>
                <span>Easy</span>
                <span>{level.difficulty}</span>
                <span>Hard</span>
              </div>
            </div>
            <div style={{ ...styles.field, ...styles.halfField }}>
              <label style={styles.label}>Duration (0 = unlimited)</label>
              <input
                type="number"
                data-testid="level-duration-input"
                style={styles.input}
                value={level.duration}
                onChange={(e) => handleInputChange('duration', parseInt(e.target.value) || 0)}
                min={0}
                step={10}
              />
            </div>
          </div>
        </div>

        {/* Completion Settings */}
        <div style={styles.section}>
          <div style={styles.sectionTitle}>Completion</div>

          <div style={styles.field}>
            <label style={styles.label}>End Condition</label>
            <select
              data-testid="level-end-condition-select"
              style={styles.select}
              value={level.endCondition}
              onChange={(e) => handleInputChange('endCondition', e.target.value as LevelEndCondition)}
            >
              {endConditionOptions.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          {(level.endCondition === 'timer' || level.endCondition === 'score') && (
            <div style={styles.field}>
              <label style={styles.label}>
                {level.endCondition === 'timer' ? 'Time Limit (seconds)' : 'Target Score'}
              </label>
              <input
                type="number"
                data-testid="level-end-value-input"
                style={styles.input}
                value={level.endConditionValue}
                onChange={(e) => handleInputChange('endConditionValue', parseInt(e.target.value) || 0)}
                min={0}
              />
            </div>
          )}

          <div style={styles.field}>
            <label style={styles.toggle}>
              <input
                type="checkbox"
                data-testid="level-checkpoints-toggle"
                style={styles.toggleInput}
                checked={level.hasCheckpoints}
                onChange={(e) => handleInputChange('hasCheckpoints', e.target.checked)}
              />
              <span style={styles.toggleLabel}>Enable Checkpoints</span>
            </label>
          </div>
        </div>

        {/* Boss Settings */}
        <div style={styles.section}>
          <div style={styles.sectionTitle}>Boss</div>

          {level.bossId ? (
            <>
              <div style={styles.infoBox}>
                Boss assigned to this level. Configure when it appears below.
              </div>
              <div style={styles.field}>
                <label style={styles.label}>Appear After Wave</label>
                <input
                  type="number"
                  data-testid="level-boss-wave-input"
                  style={styles.input}
                  value={level.bossAppearAfterWave}
                  onChange={(e) =>
                    handleInputChange('bossAppearAfterWave', parseInt(e.target.value) || 0)
                  }
                  min={0}
                  max={level.waves.length}
                />
              </div>
            </>
          ) : (
            <div style={styles.infoBox}>
              No boss assigned. Select a boss to add it to this level.
            </div>
          )}
        </div>

        {/* Background Settings */}
        <div style={styles.section}>
          <div style={styles.sectionTitle}>Background</div>

          <div style={styles.row}>
            <div style={{ ...styles.field, ...styles.halfField }}>
              <label style={styles.label}>Scroll Speed</label>
              <input
                type="number"
                data-testid="level-scroll-speed-input"
                style={styles.input}
                value={level.background.scrollSpeed}
                onChange={(e) => handleBackgroundChange('scrollSpeed', parseInt(e.target.value) || 0)}
                min={0}
                max={500}
              />
            </div>
            <div style={{ ...styles.field, ...styles.halfField }}>
              <label style={styles.label}>Scroll Angle</label>
              <input
                type="number"
                data-testid="level-scroll-angle-input"
                style={styles.input}
                value={level.background.scrollAngle}
                onChange={(e) => handleBackgroundChange('scrollAngle', parseInt(e.target.value) || 0)}
                min={0}
                max={360}
              />
            </div>
          </div>

          <div style={styles.field}>
            <label style={styles.toggle}>
              <input
                type="checkbox"
                data-testid="level-background-loop-toggle"
                style={styles.toggleInput}
                checked={level.background.loop}
                onChange={(e) => handleBackgroundChange('loop', e.target.checked)}
              />
              <span style={styles.toggleLabel}>Loop Background</span>
            </label>
          </div>
        </div>

        {/* Audio Settings */}
        <div style={styles.section}>
          <div style={styles.sectionTitle}>Audio</div>

          <div style={styles.field}>
            <label style={styles.label}>Music Volume</label>
            <input
              type="range"
              data-testid="level-music-volume-slider"
              style={styles.slider}
              min={0}
              max={1}
              step={0.1}
              value={level.musicVolume}
              onChange={(e) => handleInputChange('musicVolume', parseFloat(e.target.value))}
            />
            <div style={styles.sliderValue}>
              <span>0%</span>
              <span>{Math.round(level.musicVolume * 100)}%</span>
              <span>100%</span>
            </div>
          </div>
        </div>

        {/* Timeline Settings */}
        <div style={styles.section}>
          <div style={styles.sectionTitle}>Timeline</div>

          <div style={styles.infoBox}>
            Timelines provide scripted events like spawns, patterns, audio, and VFX triggers during gameplay.
          </div>

          <div style={styles.field}>
            <label style={styles.label}>Assigned Timeline</label>
            <select
              data-testid="level-timeline-select"
              style={styles.select}
              value={level.timelineId || ''}
              onChange={(e) => handleInputChange('timelineId', e.target.value || null)}
            >
              <option value="">No Timeline</option>
              {timelines.map((timeline) => (
                <option key={timeline.id} value={timeline.id}>
                  {timeline.name}
                </option>
              ))}
            </select>
          </div>

          {level.timelineId && (
            <div style={styles.infoBox}>
              Timeline will run automatically when the level starts.
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default LevelConfigPanel
