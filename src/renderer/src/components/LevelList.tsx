import { useState, type CSSProperties } from 'react'

export interface LevelListItem {
  id: string
  name: string
  waveCount: number
  hasBoss: boolean
  sortOrder: number
}

export interface LevelListProps {
  levels: LevelListItem[]
  selectedLevelId?: string
  onLevelSelect: (level: LevelListItem) => void
  onLevelCreate: () => void
  onLevelDelete: (levelId: string) => void
  onLevelRename: (levelId: string, newName: string) => void
  onLevelReorder?: (fromIndex: number, toIndex: number) => void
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
    height: '100%',
    backgroundColor: colors.mantle,
    borderRight: `1px solid ${colors.surface0}`,
  },
  header: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '16px',
    borderBottom: `1px solid ${colors.surface0}`,
  },
  title: {
    fontSize: '14px',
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
    fontSize: '18px',
    fontWeight: 600,
    cursor: 'pointer',
    transition: 'background-color 0.15s ease',
  },
  createButtonHover: {
    backgroundColor: '#7aa8e8',
  },
  list: {
    flex: 1,
    overflow: 'auto',
    padding: '8px',
  },
  listItem: {
    display: 'flex',
    alignItems: 'center',
    padding: '10px 12px',
    marginBottom: '4px',
    backgroundColor: 'transparent',
    border: 'none',
    borderRadius: '6px',
    cursor: 'pointer',
    transition: 'all 0.15s ease',
    width: '100%',
    textAlign: 'left',
  },
  listItemHovered: {
    backgroundColor: colors.surface0,
  },
  listItemSelected: {
    backgroundColor: colors.surface1,
  },
  levelIcon: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: '32px',
    height: '32px',
    backgroundColor: colors.surface0,
    borderRadius: '6px',
    marginRight: '12px',
    fontSize: '16px',
  },
  levelInfo: {
    flex: 1,
    minWidth: 0,
  },
  levelName: {
    fontSize: '13px',
    fontWeight: 500,
    color: colors.text,
    marginBottom: '2px',
    whiteSpace: 'nowrap',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
  },
  levelMeta: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    fontSize: '11px',
    color: colors.overlay,
  },
  badge: {
    display: 'flex',
    alignItems: 'center',
    gap: '4px',
    padding: '2px 6px',
    borderRadius: '4px',
    fontSize: '10px',
    fontWeight: 500,
  },
  waveBadge: {
    backgroundColor: `${colors.blue}20`,
    color: colors.blue,
  },
  bossBadge: {
    backgroundColor: `${colors.red}20`,
    color: colors.red,
  },
  actions: {
    display: 'flex',
    gap: '4px',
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
  actionButtonHover: {
    backgroundColor: colors.surface0,
    color: colors.text,
  },
  deleteButtonHover: {
    backgroundColor: colors.red,
    color: colors.base,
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
  emptyText: {
    fontSize: '13px',
    color: colors.overlay,
    maxWidth: '180px',
  },
  renameInput: {
    flex: 1,
    padding: '4px 8px',
    backgroundColor: colors.base,
    border: `1px solid ${colors.blue}`,
    borderRadius: '4px',
    color: colors.text,
    fontSize: '13px',
    outline: 'none',
    minWidth: 0,
  },
  sortNumber: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: '20px',
    height: '20px',
    backgroundColor: colors.surface1,
    borderRadius: '4px',
    fontSize: '10px',
    fontWeight: 600,
    color: colors.subtext,
    marginRight: '8px',
  },
}

export function LevelList({
  levels,
  selectedLevelId,
  onLevelSelect,
  onLevelCreate,
  onLevelDelete,
  onLevelRename,
}: LevelListProps) {
  const [hoveredId, setHoveredId] = useState<string | null>(null)
  const [isCreateHovered, setIsCreateHovered] = useState(false)
  const [hoveredAction, setHoveredAction] = useState<string | null>(null)
  const [renamingId, setRenamingId] = useState<string | null>(null)
  const [renameValue, setRenameValue] = useState('')

  const handleRenameStart = (level: LevelListItem) => {
    setRenamingId(level.id)
    setRenameValue(level.name)
  }

  const handleRenameSubmit = (levelId: string) => {
    if (renameValue.trim()) {
      onLevelRename(levelId, renameValue.trim())
    }
    setRenamingId(null)
    setRenameValue('')
  }

  const handleRenameKeyDown = (e: React.KeyboardEvent, levelId: string) => {
    if (e.key === 'Enter') {
      handleRenameSubmit(levelId)
    } else if (e.key === 'Escape') {
      setRenamingId(null)
      setRenameValue('')
    }
  }

  return (
    <div data-testid="level-list" style={styles.container}>
      <div style={styles.header}>
        <h3 style={styles.title}>Levels</h3>
        <button
          type="button"
          data-testid="create-level-button"
          style={{
            ...styles.createButton,
            ...(isCreateHovered ? styles.createButtonHover : {}),
          }}
          onClick={onLevelCreate}
          onMouseEnter={() => setIsCreateHovered(true)}
          onMouseLeave={() => setIsCreateHovered(false)}
          aria-label="Create new level"
          title="Create new level"
        >
          +
        </button>
      </div>

      <div style={styles.list}>
        {levels.length === 0 ? (
          <div style={styles.emptyState}>
            <div style={styles.emptyIcon}>&#127919;</div>
            <div style={styles.emptyText}>
              No levels yet. Create your first level to get started.
            </div>
          </div>
        ) : (
          levels.map((level, index) => {
            const isSelected = level.id === selectedLevelId
            const isHovered = hoveredId === level.id
            const isRenaming = renamingId === level.id

            return (
              <div
                key={level.id}
                data-testid={`level-item-${level.id}`}
                style={{
                  ...styles.listItem,
                  ...(isHovered && !isSelected ? styles.listItemHovered : {}),
                  ...(isSelected ? styles.listItemSelected : {}),
                }}
                onClick={() => !isRenaming && onLevelSelect(level)}
                onMouseEnter={() => setHoveredId(level.id)}
                onMouseLeave={() => setHoveredId(null)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !isRenaming) {
                    onLevelSelect(level)
                  }
                }}
              >
                <div style={styles.sortNumber}>{index + 1}</div>
                <div style={styles.levelIcon}>&#127919;</div>
                <div style={styles.levelInfo}>
                  {isRenaming ? (
                    <input
                      type="text"
                      data-testid={`level-rename-input-${level.id}`}
                      style={styles.renameInput}
                      value={renameValue}
                      onChange={(e) => setRenameValue(e.target.value)}
                      onBlur={() => handleRenameSubmit(level.id)}
                      onKeyDown={(e) => handleRenameKeyDown(e, level.id)}
                      onClick={(e) => e.stopPropagation()}
                      autoFocus
                    />
                  ) : (
                    <>
                      <div style={styles.levelName}>{level.name}</div>
                      <div style={styles.levelMeta}>
                        <span style={{ ...styles.badge, ...styles.waveBadge }}>
                          {level.waveCount} wave{level.waveCount !== 1 ? 's' : ''}
                        </span>
                        {level.hasBoss && (
                          <span style={{ ...styles.badge, ...styles.bossBadge }}>
                            Boss
                          </span>
                        )}
                      </div>
                    </>
                  )}
                </div>
                <div
                  style={{
                    ...styles.actions,
                    ...(isHovered ? styles.actionsVisible : {}),
                  }}
                >
                  <button
                    type="button"
                    data-testid={`level-rename-${level.id}`}
                    style={{
                      ...styles.actionButton,
                      ...(hoveredAction === `rename-${level.id}` ? styles.actionButtonHover : {}),
                    }}
                    onClick={(e) => {
                      e.stopPropagation()
                      handleRenameStart(level)
                    }}
                    onMouseEnter={() => setHoveredAction(`rename-${level.id}`)}
                    onMouseLeave={() => setHoveredAction(null)}
                    aria-label="Rename level"
                    title="Rename"
                  >
                    &#9998;
                  </button>
                  <button
                    type="button"
                    data-testid={`level-delete-${level.id}`}
                    style={{
                      ...styles.actionButton,
                      ...(hoveredAction === `delete-${level.id}` ? styles.deleteButtonHover : {}),
                    }}
                    onClick={(e) => {
                      e.stopPropagation()
                      onLevelDelete(level.id)
                    }}
                    onMouseEnter={() => setHoveredAction(`delete-${level.id}`)}
                    onMouseLeave={() => setHoveredAction(null)}
                    aria-label="Delete level"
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

export default LevelList
