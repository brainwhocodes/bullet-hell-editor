import { useState, type CSSProperties } from 'react'
import type { EnemySpawn, SpawnPoint } from '../types/level'

export interface WaveSpawnPanelProps {
  spawns: EnemySpawn[]
  spawnPoints: SpawnPoint[]
  availableEnemies: { id: string; name: string }[]
  onSpawnAdd: () => void
  onSpawnRemove: (spawnId: string) => void
  onSpawnChange: (spawnId: string, updates: Partial<EnemySpawn>) => void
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
  red: '#f38ba8',
  yellow: '#f9e2af',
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
    backgroundColor: colors.green,
    border: 'none',
    borderRadius: '4px',
    color: colors.base,
    fontSize: '16px',
    fontWeight: 600,
    cursor: 'pointer',
    transition: 'background-color 0.15s ease',
  },
  addButtonHover: {
    backgroundColor: '#94d69a',
  },
  list: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
    padding: '12px',
    maxHeight: '300px',
    overflow: 'auto',
  },
  spawnItem: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
    padding: '12px',
    backgroundColor: colors.base,
    borderRadius: '6px',
    border: `1px solid ${colors.surface0}`,
  },
  spawnHeader: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  spawnNumber: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: '20px',
    height: '20px',
    backgroundColor: colors.red,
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
    fontSize: '10px',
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
  thirdField: {
    flex: 1,
  },
  emptyState: {
    padding: '24px 16px',
    textAlign: 'center',
    color: colors.overlay,
    fontSize: '12px',
  },
  formationBadge: {
    fontSize: '9px',
    padding: '2px 6px',
    borderRadius: '4px',
    textTransform: 'uppercase',
    fontWeight: 600,
  },
}

type Formation = 'single' | 'line' | 'v-shape' | 'circle' | 'random'

const formationOptions: { value: Formation; label: string }[] = [
  { value: 'single', label: 'Single' },
  { value: 'line', label: 'Line' },
  { value: 'v-shape', label: 'V-Shape' },
  { value: 'circle', label: 'Circle' },
  { value: 'random', label: 'Random' },
]

const formationColors: Record<Formation, string> = {
  single: colors.overlay,
  line: colors.blue,
  'v-shape': colors.mauve,
  circle: colors.yellow,
  random: colors.green,
}

export function WaveSpawnPanel({
  spawns,
  spawnPoints,
  availableEnemies,
  onSpawnAdd,
  onSpawnRemove,
  onSpawnChange,
}: WaveSpawnPanelProps) {
  const [isAddHovered, setIsAddHovered] = useState(false)
  const [deleteHoveredId, setDeleteHoveredId] = useState<string | null>(null)

  const totalEnemies = spawns.reduce((sum, s) => sum + s.count, 0)

  return (
    <div data-testid="wave-spawn-panel" style={styles.container}>
      <div style={styles.header}>
        <h4 style={styles.title}>Enemy Spawns ({totalEnemies})</h4>
        <button
          type="button"
          data-testid="add-spawn-button"
          style={{
            ...styles.addButton,
            ...(isAddHovered ? styles.addButtonHover : {}),
          }}
          onClick={onSpawnAdd}
          onMouseEnter={() => setIsAddHovered(true)}
          onMouseLeave={() => setIsAddHovered(false)}
          aria-label="Add spawn"
          title="Add enemy spawn"
        >
          +
        </button>
      </div>

      <div style={styles.list}>
        {spawns.length === 0 ? (
          <div style={styles.emptyState}>
            No enemies assigned to this wave.
            <br />
            Click + to add an enemy spawn.
          </div>
        ) : (
          spawns.map((spawn, index) => {
            const isDeleteHovered = deleteHoveredId === spawn.id
            const formationColor = formationColors[spawn.formation]
            const showFormationOptions = spawn.formation !== 'single'

            return (
              <div key={spawn.id} data-testid={`spawn-item-${index}`} style={styles.spawnItem}>
                <div style={styles.spawnHeader}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span style={styles.spawnNumber}>{index + 1}</span>
                    <span
                      style={{
                        ...styles.formationBadge,
                        backgroundColor: `${formationColor}20`,
                        color: formationColor,
                      }}
                    >
                      {spawn.formation}
                      {spawn.formation !== 'single' && ` x${spawn.count}`}
                    </span>
                  </div>
                  <button
                    type="button"
                    data-testid={`delete-spawn-${index}`}
                    style={{
                      ...styles.deleteButton,
                      ...(isDeleteHovered ? styles.deleteButtonHover : {}),
                    }}
                    onClick={() => onSpawnRemove(spawn.id)}
                    onMouseEnter={() => setDeleteHoveredId(spawn.id)}
                    onMouseLeave={() => setDeleteHoveredId(null)}
                    aria-label="Delete spawn"
                    title="Remove spawn"
                  >
                    &#128465;
                  </button>
                </div>

                <div style={styles.field}>
                  <label style={styles.label}>Enemy Type</label>
                  <select
                    data-testid={`spawn-enemy-select-${index}`}
                    style={styles.select}
                    value={spawn.enemyId}
                    onChange={(e) => onSpawnChange(spawn.id, { enemyId: e.target.value })}
                  >
                    <option value="">Select an enemy...</option>
                    {availableEnemies.map((enemy) => (
                      <option key={enemy.id} value={enemy.id}>
                        {enemy.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div style={styles.row}>
                  <div style={{ ...styles.field, ...styles.halfField }}>
                    <label style={styles.label}>Spawn Point</label>
                    <select
                      data-testid={`spawn-point-select-${index}`}
                      style={styles.select}
                      value={spawn.spawnPointId}
                      onChange={(e) => onSpawnChange(spawn.id, { spawnPointId: e.target.value })}
                    >
                      <option value="">Select...</option>
                      <option value="custom">Custom Position</option>
                      {spawnPoints.map((sp) => (
                        <option key={sp.id} value={sp.id}>
                          {sp.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div style={{ ...styles.field, ...styles.halfField }}>
                    <label style={styles.label}>Delay (s)</label>
                    <input
                      type="number"
                      data-testid={`spawn-delay-${index}`}
                      style={styles.input}
                      value={spawn.delay}
                      onChange={(e) =>
                        onSpawnChange(spawn.id, { delay: parseFloat(e.target.value) || 0 })
                      }
                      min={0}
                      step={0.5}
                    />
                  </div>
                </div>

                {spawn.spawnPointId === 'custom' && (
                  <div style={styles.row}>
                    <div style={{ ...styles.field, ...styles.halfField }}>
                      <label style={styles.label}>Custom X (%)</label>
                      <input
                        type="number"
                        data-testid={`spawn-custom-x-${index}`}
                        style={styles.input}
                        value={spawn.customX}
                        onChange={(e) =>
                          onSpawnChange(spawn.id, {
                            customX: Math.min(100, Math.max(0, parseFloat(e.target.value) || 0)),
                          })
                        }
                        min={0}
                        max={100}
                      />
                    </div>
                    <div style={{ ...styles.field, ...styles.halfField }}>
                      <label style={styles.label}>Custom Y (%)</label>
                      <input
                        type="number"
                        data-testid={`spawn-custom-y-${index}`}
                        style={styles.input}
                        value={spawn.customY}
                        onChange={(e) =>
                          onSpawnChange(spawn.id, {
                            customY: Math.min(100, Math.max(0, parseFloat(e.target.value) || 0)),
                          })
                        }
                        min={0}
                        max={100}
                      />
                    </div>
                  </div>
                )}

                <div style={styles.row}>
                  <div style={{ ...styles.field, ...styles.thirdField }}>
                    <label style={styles.label}>Formation</label>
                    <select
                      data-testid={`spawn-formation-${index}`}
                      style={styles.select}
                      value={spawn.formation}
                      onChange={(e) =>
                        onSpawnChange(spawn.id, { formation: e.target.value as Formation })
                      }
                    >
                      {formationOptions.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  {showFormationOptions && (
                    <>
                      <div style={{ ...styles.field, ...styles.thirdField }}>
                        <label style={styles.label}>Count</label>
                        <input
                          type="number"
                          data-testid={`spawn-count-${index}`}
                          style={styles.input}
                          value={spawn.count}
                          onChange={(e) =>
                            onSpawnChange(spawn.id, {
                              count: Math.max(1, parseInt(e.target.value) || 1),
                            })
                          }
                          min={1}
                        />
                      </div>
                      <div style={{ ...styles.field, ...styles.thirdField }}>
                        <label style={styles.label}>Spacing</label>
                        <input
                          type="number"
                          data-testid={`spawn-spacing-${index}`}
                          style={styles.input}
                          value={spawn.spacing}
                          onChange={(e) =>
                            onSpawnChange(spawn.id, { spacing: parseFloat(e.target.value) || 0 })
                          }
                          min={0}
                        />
                      </div>
                    </>
                  )}
                </div>
              </div>
            )
          })
        )}
      </div>
    </div>
  )
}

export default WaveSpawnPanel
