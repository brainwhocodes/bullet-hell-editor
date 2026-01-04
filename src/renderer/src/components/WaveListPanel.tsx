import { useState, type CSSProperties } from 'react'
import type { LevelWave } from '../types/level'

export interface WaveListPanelProps {
  waves: LevelWave[]
  selectedWaveIndex: number
  onWaveSelect: (index: number) => void
  onWaveAdd: () => void
  onWaveRemove: (waveId: string) => void
  onWaveReorder: (fromIndex: number, toIndex: number) => void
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
    gap: '4px',
    padding: '8px',
    maxHeight: '200px',
    overflow: 'auto',
  },
  waveItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    padding: '8px 10px',
    backgroundColor: colors.base,
    borderRadius: '6px',
    cursor: 'pointer',
    transition: 'all 0.15s ease',
    border: `1px solid transparent`,
  },
  waveItemHovered: {
    backgroundColor: colors.surface0,
  },
  waveItemSelected: {
    backgroundColor: colors.surface0,
    borderColor: colors.blue,
  },
  waveNumber: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: '24px',
    height: '24px',
    backgroundColor: colors.surface1,
    borderRadius: '4px',
    fontSize: '12px',
    fontWeight: 600,
    color: colors.text,
  },
  waveNumberSelected: {
    backgroundColor: colors.blue,
    color: colors.base,
  },
  waveInfo: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    gap: '2px',
    minWidth: 0,
  },
  waveName: {
    fontSize: '12px',
    fontWeight: 500,
    color: colors.text,
    whiteSpace: 'nowrap',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
  },
  waveMeta: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    fontSize: '10px',
    color: colors.overlay,
  },
  triggerBadge: {
    padding: '2px 6px',
    borderRadius: '4px',
    fontSize: '9px',
    fontWeight: 600,
    textTransform: 'uppercase',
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
}

const triggerColors: Record<string, string> = {
  auto: colors.green,
  timer: colors.yellow,
  enemies_cleared: colors.blue,
  boss_phase: colors.red,
}

const triggerLabels: Record<string, string> = {
  auto: 'Auto',
  timer: 'Timer',
  enemies_cleared: 'Clear',
  boss_phase: 'Boss',
}

export function WaveListPanel({
  waves,
  selectedWaveIndex,
  onWaveSelect,
  onWaveAdd,
  onWaveRemove,
  onWaveReorder,
}: WaveListPanelProps) {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null)
  const [isAddHovered, setIsAddHovered] = useState(false)
  const [hoveredAction, setHoveredAction] = useState<string | null>(null)

  const handleMoveUp = (index: number) => {
    if (index > 0) {
      onWaveReorder(index, index - 1)
    }
  }

  const handleMoveDown = (index: number) => {
    if (index < waves.length - 1) {
      onWaveReorder(index, index + 1)
    }
  }

  return (
    <div data-testid="wave-list-panel" style={styles.container}>
      <div style={styles.header}>
        <h4 style={styles.title}>Waves ({waves.length})</h4>
        <button
          type="button"
          data-testid="add-wave-button"
          style={{
            ...styles.addButton,
            ...(isAddHovered ? styles.addButtonHover : {}),
          }}
          onClick={onWaveAdd}
          onMouseEnter={() => setIsAddHovered(true)}
          onMouseLeave={() => setIsAddHovered(false)}
          aria-label="Add wave"
          title="Add new wave"
        >
          +
        </button>
      </div>

      <div style={styles.list}>
        {waves.length === 0 ? (
          <div style={styles.emptyState}>
            No waves defined. Click + to add a wave.
          </div>
        ) : (
          waves.map((wave, index) => {
            const isSelected = index === selectedWaveIndex
            const isHovered = hoveredIndex === index
            const spawnCount = wave.spawns.reduce((sum, s) => sum + s.count, 0)
            const triggerColor = triggerColors[wave.trigger] || colors.overlay
            const canMoveUp = index > 0
            const canMoveDown = index < waves.length - 1
            const canDelete = waves.length > 1

            return (
              <div
                key={wave.id}
                data-testid={`wave-list-item-${index}`}
                style={{
                  ...styles.waveItem,
                  ...(isHovered && !isSelected ? styles.waveItemHovered : {}),
                  ...(isSelected ? styles.waveItemSelected : {}),
                }}
                onClick={() => onWaveSelect(index)}
                onMouseEnter={() => setHoveredIndex(index)}
                onMouseLeave={() => setHoveredIndex(null)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') onWaveSelect(index)
                }}
              >
                <div
                  style={{
                    ...styles.waveNumber,
                    ...(isSelected ? styles.waveNumberSelected : {}),
                  }}
                >
                  {index + 1}
                </div>
                <div style={styles.waveInfo}>
                  <div style={styles.waveName}>{wave.name}</div>
                  <div style={styles.waveMeta}>
                    <span>{spawnCount} enemies</span>
                    <span
                      style={{
                        ...styles.triggerBadge,
                        backgroundColor: `${triggerColor}20`,
                        color: triggerColor,
                      }}
                    >
                      {triggerLabels[wave.trigger]}
                    </span>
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
                    data-testid={`wave-move-up-${index}`}
                    style={{
                      ...styles.actionButton,
                      ...(hoveredAction === `up-${index}` ? styles.actionButtonHover : {}),
                    }}
                    onClick={(e) => {
                      e.stopPropagation()
                      handleMoveUp(index)
                    }}
                    onMouseEnter={() => setHoveredAction(`up-${index}`)}
                    onMouseLeave={() => setHoveredAction(null)}
                    disabled={!canMoveUp}
                    aria-label="Move wave up"
                    title="Move up"
                  >
                    &#9650;
                  </button>
                  <button
                    type="button"
                    data-testid={`wave-move-down-${index}`}
                    style={{
                      ...styles.actionButton,
                      ...(hoveredAction === `down-${index}` ? styles.actionButtonHover : {}),
                    }}
                    onClick={(e) => {
                      e.stopPropagation()
                      handleMoveDown(index)
                    }}
                    onMouseEnter={() => setHoveredAction(`down-${index}`)}
                    onMouseLeave={() => setHoveredAction(null)}
                    disabled={!canMoveDown}
                    aria-label="Move wave down"
                    title="Move down"
                  >
                    &#9660;
                  </button>
                  <button
                    type="button"
                    data-testid={`wave-delete-${index}`}
                    style={{
                      ...styles.actionButton,
                      ...(hoveredAction === `delete-${index}` ? styles.deleteButtonHover : {}),
                    }}
                    onClick={(e) => {
                      e.stopPropagation()
                      onWaveRemove(wave.id)
                    }}
                    onMouseEnter={() => setHoveredAction(`delete-${index}`)}
                    onMouseLeave={() => setHoveredAction(null)}
                    disabled={!canDelete}
                    aria-label="Delete wave"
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
    </div>
  )
}

export default WaveListPanel
