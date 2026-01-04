/**
 * Power-up list component for displaying and managing power-ups.
 *
 * @module components/PowerUpList
 */

import { useState, useCallback, type CSSProperties } from 'react'
import type { PowerUpCategory, PowerUpRarity } from '../types/powerup'
import { RARITY_COLORS, CATEGORY_ICONS } from '../types/powerup'

/**
 * Power-up list item data.
 */
export interface PowerUpListItem {
  id: string
  name: string
  category: PowerUpCategory
  rarity: PowerUpRarity
}

/**
 * Props for the PowerUpList component.
 */
export interface PowerUpListProps {
  powerUps: PowerUpListItem[]
  selectedPowerUpId?: string
  onPowerUpSelect: (powerUp: PowerUpListItem) => void
  onPowerUpCreate: () => void
  onPowerUpDelete: (powerUpId: string) => void
  onPowerUpRename: (powerUpId: string, newName: string) => void
  onPowerUpDuplicate?: (powerUpId: string) => void
}

const colors = {
  base: '#1e1e2e',
  mantle: '#181825',
  surface0: '#313244',
  surface1: '#45475a',
  surface2: '#585b70',
  text: '#cdd6f4',
  subtext: '#a6adc8',
  overlay: '#6c7086',
  blue: '#89b4fa',
  red: '#f38ba8',
  green: '#a6e3a1',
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
    borderRadius: '6px',
    color: colors.base,
    fontSize: '18px',
    fontWeight: 600,
    cursor: 'pointer',
    transition: 'all 0.15s ease',
  },
  searchContainer: {
    padding: '8px 12px',
    borderBottom: `1px solid ${colors.surface0}`,
  },
  searchInput: {
    width: '100%',
    padding: '8px 10px',
    backgroundColor: colors.surface0,
    border: `1px solid ${colors.surface1}`,
    borderRadius: '6px',
    color: colors.text,
    fontSize: '12px',
    outline: 'none',
    boxSizing: 'border-box',
  },
  list: {
    flex: 1,
    overflowY: 'auto',
    padding: '8px',
  },
  listItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    padding: '10px 12px',
    marginBottom: '4px',
    borderRadius: '6px',
    cursor: 'pointer',
    transition: 'all 0.1s ease',
    border: '1px solid transparent',
  },
  listItemSelected: {
    backgroundColor: colors.surface0,
    borderColor: colors.blue,
  },
  listItemHover: {
    backgroundColor: '#252536',
  },
  categoryIcon: {
    fontSize: '16px',
    width: '24px',
    textAlign: 'center',
  },
  itemContent: {
    flex: 1,
    minWidth: 0,
  },
  itemName: {
    fontSize: '13px',
    fontWeight: 500,
    color: colors.text,
    whiteSpace: 'nowrap',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    marginBottom: '2px',
  },
  itemMeta: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    fontSize: '11px',
    color: colors.overlay,
  },
  rarityBadge: {
    padding: '1px 6px',
    borderRadius: '4px',
    fontSize: '10px',
    fontWeight: 600,
    textTransform: 'uppercase',
  },
  itemActions: {
    display: 'flex',
    gap: '4px',
    opacity: 0,
    transition: 'opacity 0.15s ease',
  },
  itemActionsVisible: {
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
    transition: 'all 0.1s ease',
  },
  deleteButton: {
    color: colors.red,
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
    marginBottom: '16px',
  },
  renameInput: {
    flex: 1,
    padding: '4px 8px',
    backgroundColor: colors.surface0,
    border: `1px solid ${colors.blue}`,
    borderRadius: '4px',
    color: colors.text,
    fontSize: '13px',
    outline: 'none',
  },
}

export function PowerUpList({
  powerUps,
  selectedPowerUpId,
  onPowerUpSelect,
  onPowerUpCreate,
  onPowerUpDelete,
  onPowerUpRename,
  onPowerUpDuplicate,
}: PowerUpListProps) {
  const [searchQuery, setSearchQuery] = useState('')
  const [hoveredId, setHoveredId] = useState<string | null>(null)
  const [renamingId, setRenamingId] = useState<string | null>(null)
  const [renameValue, setRenameValue] = useState('')

  const filteredPowerUps = powerUps.filter((p) =>
    p.name.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const handleRenameStart = useCallback((powerUp: PowerUpListItem, e: React.MouseEvent) => {
    e.stopPropagation()
    setRenamingId(powerUp.id)
    setRenameValue(powerUp.name)
  }, [])

  const handleRenameComplete = useCallback(() => {
    if (renamingId && renameValue.trim()) {
      onPowerUpRename(renamingId, renameValue.trim())
    }
    setRenamingId(null)
    setRenameValue('')
  }, [renamingId, renameValue, onPowerUpRename])

  const handleRenameKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === 'Enter') {
        handleRenameComplete()
      } else if (e.key === 'Escape') {
        setRenamingId(null)
        setRenameValue('')
      }
    },
    [handleRenameComplete]
  )

  const handleDelete = useCallback(
    (powerUpId: string, e: React.MouseEvent) => {
      e.stopPropagation()
      onPowerUpDelete(powerUpId)
    },
    [onPowerUpDelete]
  )

  const handleDuplicate = useCallback(
    (powerUpId: string, e: React.MouseEvent) => {
      e.stopPropagation()
      onPowerUpDuplicate?.(powerUpId)
    },
    [onPowerUpDuplicate]
  )

  return (
    <div data-testid="powerup-list" style={styles.container}>
      <div style={styles.header}>
        <h3 style={styles.title}>Power-Ups</h3>
        <button
          type="button"
          data-testid="powerup-create-button"
          style={styles.createButton}
          onClick={onPowerUpCreate}
          title="Create new power-up"
        >
          +
        </button>
      </div>

      <div style={styles.searchContainer}>
        <input
          type="text"
          data-testid="powerup-search-input"
          placeholder="Search power-ups..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          style={styles.searchInput}
        />
      </div>

      <div style={styles.list}>
        {filteredPowerUps.length === 0 ? (
          <div style={styles.emptyState}>
            <div style={styles.emptyIcon}>⚡</div>
            <div style={styles.emptyText}>
              {searchQuery
                ? 'No power-ups match your search'
                : 'No power-ups yet. Create one to get started!'}
            </div>
            {!searchQuery && (
              <button
                type="button"
                style={styles.createButton}
                onClick={onPowerUpCreate}
              >
                +
              </button>
            )}
          </div>
        ) : (
          filteredPowerUps.map((powerUp) => (
            <div
              key={powerUp.id}
              data-testid={`powerup-list-item-${powerUp.id}`}
              style={{
                ...styles.listItem,
                ...(selectedPowerUpId === powerUp.id ? styles.listItemSelected : {}),
                ...(hoveredId === powerUp.id && selectedPowerUpId !== powerUp.id
                  ? styles.listItemHover
                  : {}),
              }}
              onClick={() => onPowerUpSelect(powerUp)}
              onMouseEnter={() => setHoveredId(powerUp.id)}
              onMouseLeave={() => setHoveredId(null)}
            >
              <span style={styles.categoryIcon}>
                {CATEGORY_ICONS[powerUp.category]}
              </span>

              <div style={styles.itemContent}>
                {renamingId === powerUp.id ? (
                  <input
                    type="text"
                    data-testid="powerup-rename-input"
                    value={renameValue}
                    onChange={(e) => setRenameValue(e.target.value)}
                    onBlur={handleRenameComplete}
                    onKeyDown={handleRenameKeyDown}
                    onClick={(e) => e.stopPropagation()}
                    style={styles.renameInput}
                    autoFocus
                  />
                ) : (
                  <>
                    <div style={styles.itemName}>{powerUp.name}</div>
                    <div style={styles.itemMeta}>
                      <span
                        style={{
                          ...styles.rarityBadge,
                          backgroundColor: RARITY_COLORS[powerUp.rarity] + '20',
                          color: RARITY_COLORS[powerUp.rarity],
                        }}
                      >
                        {powerUp.rarity}
                      </span>
                    </div>
                  </>
                )}
              </div>

              {renamingId !== powerUp.id && (
                <div
                  style={{
                    ...styles.itemActions,
                    ...(hoveredId === powerUp.id || selectedPowerUpId === powerUp.id
                      ? styles.itemActionsVisible
                      : {}),
                  }}
                >
                  <button
                    type="button"
                    data-testid={`powerup-rename-${powerUp.id}`}
                    style={styles.actionButton}
                    onClick={(e) => handleRenameStart(powerUp, e)}
                    title="Rename"
                  >
                    ✏️
                  </button>
                  {onPowerUpDuplicate && (
                    <button
                      type="button"
                      data-testid={`powerup-duplicate-${powerUp.id}`}
                      style={styles.actionButton}
                      onClick={(e) => handleDuplicate(powerUp.id, e)}
                      title="Duplicate"
                    >
                      📋
                    </button>
                  )}
                  <button
                    type="button"
                    data-testid={`powerup-delete-${powerUp.id}`}
                    style={{ ...styles.actionButton, ...styles.deleteButton }}
                    onClick={(e) => handleDelete(powerUp.id, e)}
                    title="Delete"
                  >
                    🗑️
                  </button>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  )
}

export default PowerUpList
