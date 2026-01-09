/**
 * Panel for editing spawn event properties.
 *
 * Allows configuring enemy type, spawn position, count, and formation
 * for timeline spawn events.
 *
 * @module components/SpawnEventPanel
 */

import { useState, useEffect, type CSSProperties } from 'react'
import type { TimelineEvent } from '../types/timeline'
import enemyService from '../services/EnemyService'
import { colors } from '../theme/colors'

export interface SpawnEventData {
  enemyId?: string
  position?: { x: number; y: number }
  count?: number
  formation?: 'single' | 'line' | 'v-shape' | 'circle' | 'random'
  spawnPointId?: string
  delay?: number
}

export interface SpawnEventPanelProps {
  projectId: string
  event: TimelineEvent
  spawnPoints?: { id: string; name: string; x: number; y: number }[]
  onEventChange: (updates: Partial<TimelineEvent>) => void
}

const styles: Record<string, CSSProperties> = {
  container: {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
  },
  title: {
    fontSize: '12px',
    fontWeight: 600,
    color: colors.text,
    marginBottom: '4px',
  },
  row: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  },
  label: {
    width: '80px',
    fontSize: '11px',
    color: colors.overlay0,
    flexShrink: 0,
  },
  input: {
    flex: 1,
    backgroundColor: colors.base,
    border: `1px solid ${colors.surface0}`,
    borderRadius: '4px',
    color: colors.text,
    fontSize: '11px',
    padding: '4px 8px',
    outline: 'none',
  },
  select: {
    flex: 1,
    backgroundColor: colors.base,
    border: `1px solid ${colors.surface0}`,
    borderRadius: '4px',
    color: colors.text,
    fontSize: '11px',
    padding: '4px 8px',
    cursor: 'pointer',
  },
  smallInput: {
    width: '60px',
    backgroundColor: colors.base,
    border: `1px solid ${colors.surface0}`,
    borderRadius: '4px',
    color: colors.text,
    fontSize: '11px',
    padding: '4px 8px',
    textAlign: 'center' as const,
  },
  positionGroup: {
    display: 'flex',
    alignItems: 'center',
    gap: '4px',
    flex: 1,
  },
  positionLabel: {
    fontSize: '10px',
    color: colors.subtext0,
    width: '12px',
  },
  section: {
    borderTop: `1px solid ${colors.surface0}`,
    paddingTop: '12px',
    marginTop: '4px',
  },
  warning: {
    fontSize: '10px',
    color: colors.red,
    padding: '4px 8px',
    backgroundColor: `${colors.red}15`,
    borderRadius: '4px',
    marginTop: '8px',
  },
}

const formations = [
  { value: 'single', label: 'Single' },
  { value: 'line', label: 'Line' },
  { value: 'v-shape', label: 'V-Shape' },
  { value: 'circle', label: 'Circle' },
  { value: 'random', label: 'Random' },
]

export function SpawnEventPanel({
  projectId,
  event,
  spawnPoints = [],
  onEventChange,
}: SpawnEventPanelProps) {
  const [enemies, setEnemies] = useState<{ id: string; name: string }[]>([])

  // Load available enemies
  useEffect(() => {
    const loadEnemies = async () => {
      const loadedEnemies = await enemyService.getEnemies(projectId)
      setEnemies(loadedEnemies.map((e) => ({ id: e.id, name: e.name })))
    }
    loadEnemies()
  }, [projectId])

  const data = (event.data || {}) as SpawnEventData

  const updateData = (updates: Partial<SpawnEventData>) => {
    onEventChange({
      data: { ...data, ...updates },
    })
  }

  return (
    <div style={styles.container} data-testid="spawn-event-panel">
      <div style={styles.title}>Spawn Event</div>

      {/* Enemy Selection */}
      <div style={styles.row}>
        <span style={styles.label}>Enemy:</span>
        <select
          style={styles.select}
          value={data.enemyId || ''}
          onChange={(e) => updateData({ enemyId: e.target.value || undefined })}
          data-testid="spawn-enemy-select"
        >
          <option value="">Select Enemy...</option>
          {enemies.map((enemy) => (
            <option key={enemy.id} value={enemy.id}>
              {enemy.name}
            </option>
          ))}
        </select>
      </div>

      {!data.enemyId && (
        <div style={styles.warning}>
          No enemy selected. This spawn event won't create any entities.
        </div>
      )}

      {/* Count */}
      <div style={styles.row}>
        <span style={styles.label}>Count:</span>
        <input
          type="number"
          style={styles.input}
          value={data.count ?? 1}
          min={1}
          max={50}
          onChange={(e) => updateData({ count: parseInt(e.target.value, 10) || 1 })}
          data-testid="spawn-count-input"
        />
      </div>

      {/* Formation */}
      <div style={styles.row}>
        <span style={styles.label}>Formation:</span>
        <select
          style={styles.select}
          value={data.formation || 'single'}
          onChange={(e) => updateData({ formation: e.target.value as SpawnEventData['formation'] })}
          data-testid="spawn-formation-select"
        >
          {formations.map((f) => (
            <option key={f.value} value={f.value}>
              {f.label}
            </option>
          ))}
        </select>
      </div>

      {/* Position Section */}
      <div style={styles.section}>
        <div style={styles.title}>Position</div>

        {/* Spawn Point Selector */}
        <div style={styles.row}>
          <span style={styles.label}>Spawn Point:</span>
          <select
            style={styles.select}
            value={data.spawnPointId || 'custom'}
            onChange={(e) => {
              const value = e.target.value
              if (value === 'custom') {
                updateData({ spawnPointId: undefined })
              } else {
                const sp = spawnPoints.find((p) => p.id === value)
                if (sp) {
                  updateData({
                    spawnPointId: value,
                    position: { x: sp.x, y: sp.y },
                  })
                }
              }
            }}
            data-testid="spawn-point-select"
          >
            <option value="custom">Custom Position</option>
            {spawnPoints.map((sp) => (
              <option key={sp.id} value={sp.id}>
                {sp.name} ({sp.x}, {sp.y})
              </option>
            ))}
          </select>
        </div>

        {/* Custom Position */}
        {(!data.spawnPointId || data.spawnPointId === 'custom') && (
          <div style={styles.row}>
            <span style={styles.label}>Coords:</span>
            <div style={styles.positionGroup}>
              <span style={styles.positionLabel}>X</span>
              <input
                type="number"
                style={styles.smallInput}
                value={data.position?.x ?? 240}
                onChange={(e) =>
                  updateData({
                    position: {
                      x: parseInt(e.target.value, 10) || 0,
                      y: data.position?.y ?? 100,
                    },
                  })
                }
                data-testid="spawn-position-x"
              />
              <span style={styles.positionLabel}>Y</span>
              <input
                type="number"
                style={styles.smallInput}
                value={data.position?.y ?? 100}
                onChange={(e) =>
                  updateData({
                    position: {
                      x: data.position?.x ?? 240,
                      y: parseInt(e.target.value, 10) || 0,
                    },
                  })
                }
                data-testid="spawn-position-y"
              />
            </div>
          </div>
        )}
      </div>

      {/* Timing */}
      <div style={styles.section}>
        <div style={styles.title}>Timing</div>
        <div style={styles.row}>
          <span style={styles.label}>Delay (ms):</span>
          <input
            type="number"
            style={styles.input}
            value={data.delay ?? 0}
            min={0}
            step={100}
            onChange={(e) => updateData({ delay: parseInt(e.target.value, 10) || 0 })}
            data-testid="spawn-delay-input"
          />
        </div>
      </div>
    </div>
  )
}

export default SpawnEventPanel
