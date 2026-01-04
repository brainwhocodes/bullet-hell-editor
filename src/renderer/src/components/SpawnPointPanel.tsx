import { useState, type CSSProperties } from 'react'
import type { SpawnPoint } from '../types/level'

export interface SpawnPointPanelProps {
  spawnPoints: SpawnPoint[]
  selectedSpawnPointId: string | null
  onSpawnPointSelect: (spawnPointId: string) => void
  onSpawnPointAdd: (x: number, y: number) => void
  onSpawnPointRemove: (spawnPointId: string) => void
  onSpawnPointChange: (spawnPointId: string, updates: Partial<SpawnPoint>) => void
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
    gap: '4px',
    padding: '8px',
    maxHeight: '200px',
    overflow: 'auto',
  },
  spawnPointItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    padding: '10px 12px',
    backgroundColor: colors.base,
    borderRadius: '6px',
    cursor: 'pointer',
    transition: 'all 0.15s ease',
    border: `1px solid transparent`,
  },
  spawnPointItemHovered: {
    backgroundColor: colors.surface0,
  },
  spawnPointItemSelected: {
    backgroundColor: colors.surface0,
    borderColor: colors.green,
  },
  spawnPointIcon: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: '28px',
    height: '28px',
    backgroundColor: colors.green,
    borderRadius: '50%',
    fontSize: '14px',
  },
  spawnPointInfo: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    gap: '2px',
    minWidth: 0,
  },
  spawnPointName: {
    fontSize: '12px',
    fontWeight: 500,
    color: colors.text,
    whiteSpace: 'nowrap',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
  },
  spawnPointCoords: {
    fontSize: '10px',
    color: colors.overlay,
  },
  actions: {
    display: 'flex',
    gap: '2px',
    opacity: 0,
    transition: 'opacity 0.15s ease',
  },
  actionsVisible: {
    opacity: 1,
  },
  actionButton: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: '22px',
    height: '22px',
    backgroundColor: 'transparent',
    border: 'none',
    borderRadius: '4px',
    color: colors.overlay,
    fontSize: '11px',
    cursor: 'pointer',
    transition: 'all 0.15s ease',
  },
  actionButtonHover: {
    backgroundColor: colors.surface1,
    color: colors.text,
  },
  deleteButtonHover: {
    backgroundColor: colors.red,
    color: colors.base,
  },
  emptyState: {
    padding: '24px 16px',
    textAlign: 'center',
    color: colors.overlay,
    fontSize: '12px',
  },
  editSection: {
    padding: '12px 16px',
    borderTop: `1px solid ${colors.surface0}`,
    display: 'flex',
    flexDirection: 'column',
    gap: '10px',
  },
  editTitle: {
    fontSize: '11px',
    fontWeight: 600,
    color: colors.overlay,
    textTransform: 'uppercase',
    letterSpacing: '0.3px',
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
  row: {
    display: 'flex',
    gap: '8px',
  },
  halfField: {
    flex: 1,
  },
  presetButtons: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '6px',
    marginTop: '8px',
  },
  presetButton: {
    padding: '6px 10px',
    backgroundColor: colors.surface0,
    border: 'none',
    borderRadius: '4px',
    color: colors.subtext,
    fontSize: '10px',
    cursor: 'pointer',
    transition: 'all 0.15s ease',
  },
  presetButtonHover: {
    backgroundColor: colors.surface1,
    color: colors.text,
  },
}

const presetPositions = [
  { name: 'Top Left', x: 20, y: 5 },
  { name: 'Top Center', x: 50, y: 5 },
  { name: 'Top Right', x: 80, y: 5 },
  { name: 'Center Left', x: 10, y: 50 },
  { name: 'Center', x: 50, y: 50 },
  { name: 'Center Right', x: 90, y: 50 },
]

export function SpawnPointPanel({
  spawnPoints,
  selectedSpawnPointId,
  onSpawnPointSelect,
  onSpawnPointAdd,
  onSpawnPointRemove,
  onSpawnPointChange,
}: SpawnPointPanelProps) {
  const [hoveredId, setHoveredId] = useState<string | null>(null)
  const [isAddHovered, setIsAddHovered] = useState(false)
  const [hoveredAction, setHoveredAction] = useState<string | null>(null)
  const [hoveredPreset, setHoveredPreset] = useState<string | null>(null)

  const selectedSpawnPoint = spawnPoints.find((sp) => sp.id === selectedSpawnPointId)

  const handleAddClick = () => {
    // Add at default center-top position
    onSpawnPointAdd(50, 10)
  }

  const handlePresetClick = (preset: { name: string; x: number; y: number }) => {
    onSpawnPointAdd(preset.x, preset.y)
  }

  return (
    <div data-testid="spawn-point-panel" style={styles.container}>
      <div style={styles.header}>
        <h4 style={styles.title}>Spawn Points ({spawnPoints.length})</h4>
        <button
          type="button"
          data-testid="add-spawn-point-button"
          style={{
            ...styles.addButton,
            ...(isAddHovered ? styles.addButtonHover : {}),
          }}
          onClick={handleAddClick}
          onMouseEnter={() => setIsAddHovered(true)}
          onMouseLeave={() => setIsAddHovered(false)}
          aria-label="Add spawn point"
          title="Add spawn point"
        >
          +
        </button>
      </div>

      <div style={styles.list}>
        {spawnPoints.length === 0 ? (
          <div style={styles.emptyState}>
            No spawn points defined.
            <br />
            Click + to add a spawn point.
          </div>
        ) : (
          spawnPoints.map((sp) => {
            const isSelected = sp.id === selectedSpawnPointId
            const isHovered = hoveredId === sp.id

            return (
              <div
                key={sp.id}
                data-testid={`spawn-point-item-${sp.id}`}
                style={{
                  ...styles.spawnPointItem,
                  ...(isHovered && !isSelected ? styles.spawnPointItemHovered : {}),
                  ...(isSelected ? styles.spawnPointItemSelected : {}),
                }}
                onClick={() => onSpawnPointSelect(sp.id)}
                onMouseEnter={() => setHoveredId(sp.id)}
                onMouseLeave={() => setHoveredId(null)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') onSpawnPointSelect(sp.id)
                }}
              >
                <div style={styles.spawnPointIcon}>&#8982;</div>
                <div style={styles.spawnPointInfo}>
                  <div style={styles.spawnPointName}>{sp.name}</div>
                  <div style={styles.spawnPointCoords}>
                    X: {sp.x}% | Y: {sp.y}%
                  </div>
                </div>
                <div
                  style={{
                    ...styles.actions,
                    ...(isHovered ? styles.actionsVisible : {}),
                  }}
                >
                  <button
                    type="button"
                    data-testid={`spawn-point-delete-${sp.id}`}
                    style={{
                      ...styles.actionButton,
                      ...(hoveredAction === `delete-${sp.id}` ? styles.deleteButtonHover : {}),
                    }}
                    onClick={(e) => {
                      e.stopPropagation()
                      onSpawnPointRemove(sp.id)
                    }}
                    onMouseEnter={() => setHoveredAction(`delete-${sp.id}`)}
                    onMouseLeave={() => setHoveredAction(null)}
                    aria-label="Delete spawn point"
                    title="Delete"
                  >
                    &#128465;
                  </button>
                </div>
              </div>
            )
          })
        )}
      </div>

      {/* Edit selected spawn point */}
      {selectedSpawnPoint && (
        <div style={styles.editSection}>
          <div style={styles.editTitle}>Edit Spawn Point</div>
          <div style={styles.field}>
            <label style={styles.label}>Name</label>
            <input
              type="text"
              data-testid="spawn-point-name-input"
              style={styles.input}
              value={selectedSpawnPoint.name}
              onChange={(e) => onSpawnPointChange(selectedSpawnPoint.id, { name: e.target.value })}
            />
          </div>
          <div style={styles.row}>
            <div style={{ ...styles.field, ...styles.halfField }}>
              <label style={styles.label}>X Position (%)</label>
              <input
                type="number"
                data-testid="spawn-point-x-input"
                style={styles.input}
                value={selectedSpawnPoint.x}
                onChange={(e) =>
                  onSpawnPointChange(selectedSpawnPoint.id, {
                    x: Math.min(100, Math.max(0, parseFloat(e.target.value) || 0)),
                  })
                }
                min={0}
                max={100}
              />
            </div>
            <div style={{ ...styles.field, ...styles.halfField }}>
              <label style={styles.label}>Y Position (%)</label>
              <input
                type="number"
                data-testid="spawn-point-y-input"
                style={styles.input}
                value={selectedSpawnPoint.y}
                onChange={(e) =>
                  onSpawnPointChange(selectedSpawnPoint.id, {
                    y: Math.min(100, Math.max(0, parseFloat(e.target.value) || 0)),
                  })
                }
                min={0}
                max={100}
              />
            </div>
          </div>
        </div>
      )}

      {/* Quick add presets */}
      <div style={{ ...styles.editSection, borderTop: `1px solid ${colors.surface0}` }}>
        <div style={styles.editTitle}>Quick Add Presets</div>
        <div style={styles.presetButtons}>
          {presetPositions.map((preset) => (
            <button
              key={preset.name}
              type="button"
              data-testid={`preset-${preset.name.toLowerCase().replace(' ', '-')}`}
              style={{
                ...styles.presetButton,
                ...(hoveredPreset === preset.name ? styles.presetButtonHover : {}),
              }}
              onClick={() => handlePresetClick(preset)}
              onMouseEnter={() => setHoveredPreset(preset.name)}
              onMouseLeave={() => setHoveredPreset(null)}
            >
              {preset.name}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}

export default SpawnPointPanel
