import { useState, type CSSProperties } from 'react'

export interface EnemyListItem {
  id: string
  name: string
  visualType?: string
}

export interface EnemyListProps {
  enemies: EnemyListItem[]
  selectedEnemyId?: string
  onEnemySelect: (enemy: EnemyListItem) => void
  onEnemyCreate: () => void
  onEnemyDelete: (enemyId: string) => void
  onEnemyRename: (enemyId: string, newName: string) => void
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
  peach: '#fab387',
  mauve: '#cba6f7',
}

// Visual type colors for badges
const visualTypeColors: Record<string, string> = {
  basic: colors.blue,
  elite: colors.mauve,
  boss: colors.red,
  miniboss: colors.peach,
  turret: colors.green,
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
    backgroundColor: colors.blue,
    border: 'none',
    borderRadius: '4px',
    color: colors.base,
    fontSize: '16px',
    fontWeight: 600,
    cursor: 'pointer',
    transition: 'background-color 0.15s ease',
  },
  createButtonHover: {
    backgroundColor: '#74a8f7',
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
    borderLeftColor: colors.blue,
  },
  itemContent: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    flex: 1,
    minWidth: 0,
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
  typeBadge: {
    fontSize: '10px',
    padding: '2px 6px',
    borderRadius: '4px',
    textTransform: 'uppercase',
    letterSpacing: '0.3px',
    fontWeight: 500,
    flexShrink: 0,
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
    border: `1px solid ${colors.blue}`,
    borderRadius: '4px',
    color: colors.text,
    fontSize: '13px',
    outline: 'none',
  },
}

export function EnemyList({
  enemies,
  selectedEnemyId,
  onEnemySelect,
  onEnemyCreate,
  onEnemyDelete,
  onEnemyRename,
}: EnemyListProps) {
  const [hoveredId, setHoveredId] = useState<string | null>(null)
  const [isCreateHovered, setIsCreateHovered] = useState(false)
  const [deleteHoveredId, setDeleteHoveredId] = useState<string | null>(null)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editValue, setEditValue] = useState('')

  const handleStartRename = (enemy: EnemyListItem, e: React.MouseEvent) => {
    e.stopPropagation()
    setEditingId(enemy.id)
    setEditValue(enemy.name)
  }

  const handleFinishRename = () => {
    if (editingId && editValue.trim()) {
      onEnemyRename(editingId, editValue.trim())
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

  const handleDelete = (enemyId: string, e: React.MouseEvent) => {
    e.stopPropagation()
    onEnemyDelete(enemyId)
  }

  return (
    <div data-testid="enemy-list" style={styles.container}>
      <div style={styles.header}>
        <h3 style={styles.title}>Enemies</h3>
        <button
          type="button"
          data-testid="create-enemy-button"
          style={{
            ...styles.createButton,
            ...(isCreateHovered ? styles.createButtonHover : {}),
          }}
          onClick={onEnemyCreate}
          onMouseEnter={() => setIsCreateHovered(true)}
          onMouseLeave={() => setIsCreateHovered(false)}
          aria-label="Create new enemy"
          title="Create new enemy"
        >
          +
        </button>
      </div>

      <div style={styles.list}>
        {enemies.length === 0 ? (
          <div style={styles.emptyState}>
            <div style={styles.emptyIcon}>&#128126;</div>
            <div style={styles.emptyTitle}>No Enemies</div>
            <div style={styles.emptyDescription}>
              Click the + button to create your first enemy
            </div>
          </div>
        ) : (
          enemies.map((enemy) => {
            const isSelected = selectedEnemyId === enemy.id
            const isHovered = hoveredId === enemy.id
            const isEditing = editingId === enemy.id
            const typeColor = visualTypeColors[enemy.visualType ?? 'basic'] ?? colors.blue

            return (
              <div
                key={enemy.id}
                data-testid={`enemy-item-${enemy.id}`}
                style={{
                  ...styles.item,
                  ...(isHovered && !isSelected ? styles.itemHover : {}),
                  ...(isSelected ? styles.itemSelected : {}),
                }}
                onClick={() => !isEditing && onEnemySelect(enemy)}
                onMouseEnter={() => setHoveredId(enemy.id)}
                onMouseLeave={() => setHoveredId(null)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !isEditing) {
                    onEnemySelect(enemy)
                  }
                }}
              >
                <div style={styles.itemContent}>
                  {isEditing ? (
                    <input
                      type="text"
                      data-testid={`enemy-name-input-${enemy.id}`}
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
                      <span
                        style={{
                          ...styles.itemName,
                          ...(isSelected ? styles.itemNameSelected : {}),
                        }}
                      >
                        {enemy.name}
                      </span>
                      {enemy.visualType && (
                        <span
                          style={{
                            ...styles.typeBadge,
                            backgroundColor: `${typeColor}20`,
                            color: typeColor,
                          }}
                        >
                          {enemy.visualType}
                        </span>
                      )}
                    </>
                  )}
                </div>

                {(isHovered || isSelected) && !isEditing && (
                  <div style={styles.itemActions}>
                    <button
                      type="button"
                      data-testid={`rename-enemy-${enemy.id}`}
                      style={styles.actionButton}
                      onClick={(e) => handleStartRename(enemy, e)}
                      aria-label={`Rename ${enemy.name}`}
                      title="Rename"
                    >
                      &#9998;
                    </button>
                    <button
                      type="button"
                      data-testid={`delete-enemy-${enemy.id}`}
                      style={{
                        ...styles.actionButton,
                        ...(deleteHoveredId === enemy.id ? styles.deleteButtonHover : {}),
                      }}
                      onClick={(e) => handleDelete(enemy.id, e)}
                      onMouseEnter={() => setDeleteHoveredId(enemy.id)}
                      onMouseLeave={() => setDeleteHoveredId(null)}
                      aria-label={`Delete ${enemy.name}`}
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

export default EnemyList
