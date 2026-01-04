import { useState, type CSSProperties } from 'react'
import type { BossPhaseConfig } from '../types/boss'

export interface PhaseListPanelProps {
  phases: BossPhaseConfig[]
  selectedPhaseIndex: number
  onPhaseSelect: (index: number) => void
  onPhaseAdd: () => void
  onPhaseRemove: (phaseId: string) => void
  onPhaseReorder: (fromIndex: number, toIndex: number) => void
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
    backgroundColor: colors.red,
    border: 'none',
    borderRadius: '4px',
    color: colors.base,
    fontSize: '16px',
    fontWeight: 600,
    cursor: 'pointer',
    transition: 'background-color 0.15s ease',
  },
  addButtonHover: {
    backgroundColor: '#e07a96',
  },
  list: {
    display: 'flex',
    flexDirection: 'column',
    gap: '2px',
    padding: '8px',
  },
  phaseItem: {
    display: 'flex',
    alignItems: 'center',
    padding: '10px 12px',
    backgroundColor: colors.base,
    borderRadius: '6px',
    cursor: 'pointer',
    transition: 'all 0.15s ease',
    border: '2px solid transparent',
  },
  phaseItemHover: {
    backgroundColor: colors.surface0,
  },
  phaseItemSelected: {
    backgroundColor: colors.surface0,
    borderColor: colors.red,
  },
  phaseNumber: {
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
    marginRight: '12px',
    flexShrink: 0,
  },
  phaseNumberSelected: {
    backgroundColor: colors.red,
    color: colors.base,
  },
  phaseInfo: {
    flex: 1,
    minWidth: 0,
  },
  phaseName: {
    fontSize: '13px',
    color: colors.text,
    fontWeight: 500,
    marginBottom: '2px',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  },
  phaseMeta: {
    display: 'flex',
    gap: '12px',
    fontSize: '11px',
    color: colors.overlay,
  },
  phaseActions: {
    display: 'flex',
    alignItems: 'center',
    gap: '4px',
    marginLeft: '8px',
    opacity: 0,
    transition: 'opacity 0.15s ease',
  },
  phaseActionsVisible: {
    opacity: 1,
  },
  actionButton: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: '24px',
    height: '24px',
    backgroundColor: 'transparent',
    border: 'none',
    borderRadius: '4px',
    color: colors.overlay,
    fontSize: '14px',
    cursor: 'pointer',
    transition: 'all 0.15s ease',
  },
  moveButton: {
    color: colors.overlay,
  },
  moveButtonDisabled: {
    opacity: 0.3,
    cursor: 'not-allowed',
  },
  deleteButton: {
    color: colors.overlay,
  },
  deleteButtonHover: {
    backgroundColor: colors.red,
    color: colors.base,
  },
  emptyState: {
    padding: '24px 16px',
    textAlign: 'center',
    color: colors.overlay,
    fontSize: '13px',
  },
  healthThreshold: {
    display: 'flex',
    alignItems: 'center',
    gap: '4px',
  },
  healthBar: {
    width: '40px',
    height: '4px',
    backgroundColor: colors.surface0,
    borderRadius: '2px',
    overflow: 'hidden',
  },
  healthFill: {
    height: '100%',
    backgroundColor: colors.green,
    borderRadius: '2px',
    transition: 'width 0.2s ease',
  },
}

export function PhaseListPanel({
  phases,
  selectedPhaseIndex,
  onPhaseSelect,
  onPhaseAdd,
  onPhaseRemove,
  onPhaseReorder,
}: PhaseListPanelProps) {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null)
  const [isAddHovered, setIsAddHovered] = useState(false)
  const [deleteHoveredIndex, setDeleteHoveredIndex] = useState<number | null>(null)

  const canRemove = phases.length > 1

  const handleMoveUp = (index: number, e: React.MouseEvent) => {
    e.stopPropagation()
    if (index > 0) {
      onPhaseReorder(index, index - 1)
    }
  }

  const handleMoveDown = (index: number, e: React.MouseEvent) => {
    e.stopPropagation()
    if (index < phases.length - 1) {
      onPhaseReorder(index, index + 1)
    }
  }

  const handleRemove = (phaseId: string, e: React.MouseEvent) => {
    e.stopPropagation()
    if (canRemove) {
      onPhaseRemove(phaseId)
    }
  }

  return (
    <div data-testid="phase-list-panel" style={styles.container}>
      <div style={styles.header}>
        <h3 style={styles.title}>Phases ({phases.length})</h3>
        <button
          type="button"
          data-testid="add-phase-button"
          style={{
            ...styles.addButton,
            ...(isAddHovered ? styles.addButtonHover : {}),
          }}
          onClick={onPhaseAdd}
          onMouseEnter={() => setIsAddHovered(true)}
          onMouseLeave={() => setIsAddHovered(false)}
          aria-label="Add phase"
          title="Add new phase"
        >
          +
        </button>
      </div>

      <div style={styles.list}>
        {phases.length === 0 ? (
          <div style={styles.emptyState}>No phases defined</div>
        ) : (
          phases.map((phase, index) => {
            const isSelected = index === selectedPhaseIndex
            const isHovered = index === hoveredIndex
            const isDeleteHovered = index === deleteHoveredIndex

            return (
              <div
                key={phase.id}
                data-testid={`phase-list-item-${index}`}
                style={{
                  ...styles.phaseItem,
                  ...(isHovered && !isSelected ? styles.phaseItemHover : {}),
                  ...(isSelected ? styles.phaseItemSelected : {}),
                }}
                onClick={() => onPhaseSelect(index)}
                onMouseEnter={() => setHoveredIndex(index)}
                onMouseLeave={() => setHoveredIndex(null)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    onPhaseSelect(index)
                  }
                }}
              >
                <div
                  style={{
                    ...styles.phaseNumber,
                    ...(isSelected ? styles.phaseNumberSelected : {}),
                  }}
                >
                  {phase.phaseNumber}
                </div>

                <div style={styles.phaseInfo}>
                  <div style={styles.phaseName}>{phase.name}</div>
                  <div style={styles.phaseMeta}>
                    <div style={styles.healthThreshold}>
                      <span>{phase.healthThreshold}%</span>
                      <div style={styles.healthBar}>
                        <div
                          style={{
                            ...styles.healthFill,
                            width: `${phase.healthThreshold}%`,
                          }}
                        />
                      </div>
                    </div>
                    <span>{phase.patterns.length} patterns</span>
                    {phase.invulnerable && <span style={{ color: colors.yellow }}>Invuln</span>}
                  </div>
                </div>

                <div
                  style={{
                    ...styles.phaseActions,
                    ...(isHovered || isSelected ? styles.phaseActionsVisible : {}),
                  }}
                >
                  <button
                    type="button"
                    data-testid={`phase-move-up-${index}`}
                    style={{
                      ...styles.actionButton,
                      ...styles.moveButton,
                      ...(index === 0 ? styles.moveButtonDisabled : {}),
                    }}
                    onClick={(e) => handleMoveUp(index, e)}
                    disabled={index === 0}
                    aria-label="Move phase up"
                    title="Move up"
                  >
                    &#9650;
                  </button>
                  <button
                    type="button"
                    data-testid={`phase-move-down-${index}`}
                    style={{
                      ...styles.actionButton,
                      ...styles.moveButton,
                      ...(index === phases.length - 1 ? styles.moveButtonDisabled : {}),
                    }}
                    onClick={(e) => handleMoveDown(index, e)}
                    disabled={index === phases.length - 1}
                    aria-label="Move phase down"
                    title="Move down"
                  >
                    &#9660;
                  </button>
                  <button
                    type="button"
                    data-testid={`phase-delete-${index}`}
                    style={{
                      ...styles.actionButton,
                      ...styles.deleteButton,
                      ...(isDeleteHovered && canRemove ? styles.deleteButtonHover : {}),
                      ...(!canRemove ? styles.moveButtonDisabled : {}),
                    }}
                    onClick={(e) => handleRemove(phase.id, e)}
                    onMouseEnter={() => setDeleteHoveredIndex(index)}
                    onMouseLeave={() => setDeleteHoveredIndex(null)}
                    disabled={!canRemove}
                    aria-label="Delete phase"
                    title={canRemove ? 'Delete phase' : 'Cannot delete last phase'}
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

export default PhaseListPanel
