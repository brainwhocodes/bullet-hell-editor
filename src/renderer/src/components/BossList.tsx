import { useState, type CSSProperties } from 'react'
import type { BossTier } from '../types/boss'

export interface BossListItem {
  id: string
  name: string
  tier?: BossTier
  phaseCount?: number
}

export interface BossListProps {
  bosses: BossListItem[]
  selectedBossId?: string
  onBossSelect: (boss: BossListItem) => void
  onBossCreate: () => void
  onBossDelete: (bossId: string) => void
  onBossRename: (bossId: string, newName: string) => void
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
  yellow: '#f9e2af',
  peach: '#fab387',
  mauve: '#cba6f7',
}

// Tier colors for badges
const tierColors: Record<BossTier, string> = {
  miniboss: colors.peach,
  boss: colors.red,
  superboss: colors.mauve,
  finalboss: colors.yellow,
}

const styles: Record<string, CSSProperties> = {
  container: {
    display: 'flex',
    flexDirection: 'column',
    height: '100%',
    backgroundColor: colors.mantle,
    borderRight: `1px solid ${colors.surface0}`,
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
  createButton: {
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
  createButtonHover: {
    backgroundColor: '#e07a96',
  },
  list: {
    flex: 1,
    overflow: 'auto',
    padding: '8px 0',
  },
  emptyState: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '32px 16px',
    textAlign: 'center',
  },
  emptyIcon: {
    fontSize: '32px',
    color: colors.surface1,
    marginBottom: '12px',
  },
  emptyTitle: {
    fontSize: '14px',
    color: colors.subtext,
    marginBottom: '8px',
  },
  emptyDescription: {
    fontSize: '12px',
    color: colors.overlay,
  },
  item: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '10px 16px',
    cursor: 'pointer',
    transition: 'background-color 0.15s ease',
    borderLeftWidth: '3px',
    borderLeftStyle: 'solid',
    borderLeftColor: 'transparent',
  },
  itemHover: {
    backgroundColor: colors.surface0,
  },
  itemSelected: {
    backgroundColor: colors.surface0,
    borderLeftColor: colors.red,
  },
  itemContent: {
    display: 'flex',
    flexDirection: 'column',
    gap: '4px',
    flex: 1,
    minWidth: 0,
  },
  itemHeader: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  },
  itemName: {
    fontSize: '13px',
    color: colors.subtext,
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  },
  itemNameSelected: {
    color: colors.text,
    fontWeight: 500,
  },
  tierBadge: {
    fontSize: '9px',
    padding: '2px 6px',
    borderRadius: '4px',
    textTransform: 'uppercase',
    letterSpacing: '0.3px',
    fontWeight: 600,
    flexShrink: 0,
  },
  itemMeta: {
    fontSize: '11px',
    color: colors.overlay,
  },
  itemActions: {
    display: 'flex',
    alignItems: 'center',
    gap: '4px',
    marginLeft: '8px',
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
    fontSize: '12px',
    cursor: 'pointer',
    transition: 'all 0.15s ease',
  },
  deleteButtonHover: {
    backgroundColor: colors.red,
    color: colors.base,
  },
  nameInput: {
    flex: 1,
    padding: '4px 8px',
    backgroundColor: colors.base,
    border: `1px solid ${colors.red}`,
    borderRadius: '4px',
    color: colors.text,
    fontSize: '13px',
    outline: 'none',
  },
}

export function BossList({
  bosses,
  selectedBossId,
  onBossSelect,
  onBossCreate,
  onBossDelete,
  onBossRename,
}: BossListProps) {
  const [hoveredId, setHoveredId] = useState<string | null>(null)
  const [isCreateHovered, setIsCreateHovered] = useState(false)
  const [deleteHoveredId, setDeleteHoveredId] = useState<string | null>(null)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editValue, setEditValue] = useState('')

  const handleStartRename = (boss: BossListItem, e: React.MouseEvent) => {
    e.stopPropagation()
    setEditingId(boss.id)
    setEditValue(boss.name)
  }

  const handleFinishRename = () => {
    if (editingId && editValue.trim()) {
      onBossRename(editingId, editValue.trim())
    }
    setEditingId(null)
    setEditValue('')
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleFinishRename()
    } else if (e.key === 'Escape') {
      setEditingId(null)
      setEditValue('')
    }
  }

  const handleDelete = (bossId: string, e: React.MouseEvent) => {
    e.stopPropagation()
    onBossDelete(bossId)
  }

  return (
    <div data-testid="boss-list" style={styles.container}>
      <div style={styles.header}>
        <h3 style={styles.title}>Bosses</h3>
        <button
          type="button"
          data-testid="create-boss-button"
          style={{
            ...styles.createButton,
            ...(isCreateHovered ? styles.createButtonHover : {}),
          }}
          onClick={onBossCreate}
          onMouseEnter={() => setIsCreateHovered(true)}
          onMouseLeave={() => setIsCreateHovered(false)}
          aria-label="Create new boss"
          title="Create new boss"
        >
          +
        </button>
      </div>

      <div style={styles.list}>
        {bosses.length === 0 ? (
          <div style={styles.emptyState}>
            <div style={styles.emptyIcon}>&#128520;</div>
            <div style={styles.emptyTitle}>No Bosses</div>
            <div style={styles.emptyDescription}>
              Click the + button to create your first boss
            </div>
          </div>
        ) : (
          bosses.map((boss) => {
            const isSelected = selectedBossId === boss.id
            const isHovered = hoveredId === boss.id
            const isEditing = editingId === boss.id
            const tierColor = tierColors[boss.tier ?? 'boss']

            return (
              <div
                key={boss.id}
                data-testid={`boss-item-${boss.id}`}
                style={{
                  ...styles.item,
                  ...(isHovered && !isSelected ? styles.itemHover : {}),
                  ...(isSelected ? styles.itemSelected : {}),
                }}
                onClick={() => !isEditing && onBossSelect(boss)}
                onMouseEnter={() => setHoveredId(boss.id)}
                onMouseLeave={() => setHoveredId(null)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !isEditing) {
                    onBossSelect(boss)
                  }
                }}
              >
                <div style={styles.itemContent}>
                  {isEditing ? (
                    <input
                      type="text"
                      data-testid={`boss-name-input-${boss.id}`}
                      style={styles.nameInput}
                      value={editValue}
                      onChange={(e) => setEditValue(e.target.value)}
                      onBlur={handleFinishRename}
                      onKeyDown={handleKeyDown}
                      autoFocus
                      onClick={(e) => e.stopPropagation()}
                    />
                  ) : (
                    <>
                      <div style={styles.itemHeader}>
                        <span
                          style={{
                            ...styles.itemName,
                            ...(isSelected ? styles.itemNameSelected : {}),
                          }}
                        >
                          {boss.name}
                        </span>
                        {boss.tier && (
                          <span
                            style={{
                              ...styles.tierBadge,
                              backgroundColor: `${tierColor}20`,
                              color: tierColor,
                            }}
                          >
                            {boss.tier}
                          </span>
                        )}
                      </div>
                      <div style={styles.itemMeta}>
                        {boss.phaseCount ?? 1} phase{(boss.phaseCount ?? 1) !== 1 ? 's' : ''}
                      </div>
                    </>
                  )}
                </div>

                {(isHovered || isSelected) && !isEditing && (
                  <div style={styles.itemActions}>
                    <button
                      type="button"
                      data-testid={`rename-boss-${boss.id}`}
                      style={styles.actionButton}
                      onClick={(e) => handleStartRename(boss, e)}
                      aria-label={`Rename ${boss.name}`}
                      title="Rename"
                    >
                      &#9998;
                    </button>
                    <button
                      type="button"
                      data-testid={`delete-boss-${boss.id}`}
                      style={{
                        ...styles.actionButton,
                        ...(deleteHoveredId === boss.id ? styles.deleteButtonHover : {}),
                      }}
                      onClick={(e) => handleDelete(boss.id, e)}
                      onMouseEnter={() => setDeleteHoveredId(boss.id)}
                      onMouseLeave={() => setDeleteHoveredId(null)}
                      aria-label={`Delete ${boss.name}`}
                      title="Delete"
                    >
                      &#128465;
                    </button>
                  </div>
                )}
              </div>
            )
          })
        )}
      </div>
    </div>
  )
}

export default BossList
