/**
 * VFX list component.
 *
 * Displays a list of VFX effects with filtering and management controls.
 *
 * @module components/VfxList
 */

import { useState, type CSSProperties } from 'react'
import type { Vfx, VfxType } from '../types/vfx'

export interface VfxListProps {
  vfx: Vfx[]
  selectedVfxId: string | null
  onVfxSelect: (vfxId: string) => void
  onVfxAdd: (type: VfxType) => void
  onVfxDelete: (vfxId: string) => void
  onVfxDuplicate: (vfxId: string) => void
}

const colors = {
  base: '#1e1e2e',
  mantle: '#181825',
  crust: '#11111b',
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
  peach: '#fab387',
  teal: '#94e2d5',
  pink: '#f5c2e7',
}

const VFX_TYPE_INFO: Record<VfxType, { label: string; icon: string; color: string }> = {
  particle: { label: 'Particle System', icon: '✨', color: colors.yellow },
  explosion: { label: 'Explosion', icon: '💥', color: colors.peach },
  trail: { label: 'Trail', icon: '〰️', color: colors.blue },
  flash: { label: 'Flash', icon: '⚡', color: colors.text },
  shockwave: { label: 'Shockwave', icon: '◎', color: colors.teal },
  screen: { label: 'Screen Effect', icon: '📺', color: colors.mauve },
}

const styles: Record<string, CSSProperties> = {
  container: {
    display: 'flex',
    flexDirection: 'column',
    height: '100%',
    backgroundColor: colors.mantle,
  },
  header: {
    padding: '16px',
    borderBottom: `1px solid ${colors.surface0}`,
  },
  title: {
    fontSize: '14px',
    fontWeight: 600,
    color: colors.text,
    marginBottom: '12px',
  },
  addSection: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
  },
  addButton: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '6px',
    width: '100%',
    padding: '8px 12px',
    backgroundColor: colors.blue,
    border: 'none',
    borderRadius: '6px',
    color: colors.crust,
    fontSize: '12px',
    fontWeight: 600,
    cursor: 'pointer',
    transition: 'opacity 0.15s ease',
  },
  typeGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(3, 1fr)',
    gap: '4px',
    marginTop: '8px',
    padding: '8px',
    backgroundColor: colors.base,
    borderRadius: '6px',
  },
  typeButton: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '4px',
    padding: '8px 4px',
    backgroundColor: 'transparent',
    border: `1px solid ${colors.surface0}`,
    borderRadius: '4px',
    color: colors.text,
    fontSize: '10px',
    cursor: 'pointer',
    transition: 'all 0.15s ease',
  },
  typeIcon: {
    fontSize: '16px',
  },
  filterSection: {
    padding: '12px 16px',
    borderBottom: `1px solid ${colors.surface0}`,
  },
  filterLabel: {
    fontSize: '11px',
    fontWeight: 600,
    color: colors.overlay,
    marginBottom: '8px',
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
  },
  filterTabs: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '4px',
  },
  filterTab: {
    padding: '4px 8px',
    backgroundColor: 'transparent',
    border: `1px solid ${colors.surface0}`,
    borderRadius: '4px',
    color: colors.overlay,
    fontSize: '11px',
    cursor: 'pointer',
    transition: 'all 0.15s ease',
  },
  filterTabActive: {
    backgroundColor: colors.surface0,
    color: colors.text,
    borderColor: colors.surface1,
  },
  list: {
    flex: 1,
    overflow: 'auto',
    padding: '8px',
  },
  listEmpty: {
    padding: '24px 16px',
    textAlign: 'center',
    color: colors.overlay,
    fontSize: '12px',
  },
  item: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    padding: '10px 12px',
    marginBottom: '4px',
    backgroundColor: 'transparent',
    border: `1px solid transparent`,
    borderRadius: '6px',
    cursor: 'pointer',
    transition: 'all 0.15s ease',
  },
  itemSelected: {
    backgroundColor: colors.surface0,
    borderColor: colors.blue,
  },
  itemIcon: {
    width: '32px',
    height: '32px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: '6px',
    fontSize: '16px',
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
  },
  itemType: {
    fontSize: '11px',
    color: colors.overlay,
    marginTop: '2px',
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
    padding: '4px 6px',
    backgroundColor: 'transparent',
    border: 'none',
    borderRadius: '4px',
    color: colors.overlay,
    fontSize: '12px',
    cursor: 'pointer',
    transition: 'all 0.15s ease',
  },
  searchInput: {
    width: '100%',
    padding: '8px 10px',
    backgroundColor: colors.base,
    border: `1px solid ${colors.surface0}`,
    borderRadius: '6px',
    color: colors.text,
    fontSize: '12px',
    marginBottom: '8px',
  },
}

export function VfxList({
  vfx,
  selectedVfxId,
  onVfxSelect,
  onVfxAdd,
  onVfxDelete,
  onVfxDuplicate,
}: VfxListProps) {
  const [showTypeSelector, setShowTypeSelector] = useState(false)
  const [filterType, setFilterType] = useState<VfxType | 'all'>('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [hoveredId, setHoveredId] = useState<string | null>(null)

  const filteredVfx = vfx.filter((v) => {
    if (filterType !== 'all' && v.type !== filterType) return false
    if (searchQuery) {
      const query = searchQuery.toLowerCase()
      return (
        v.name.toLowerCase().includes(query) ||
        v.tags.some((t) => t.toLowerCase().includes(query))
      )
    }
    return true
  })

  const handleAddClick = () => {
    setShowTypeSelector(!showTypeSelector)
  }

  const handleTypeSelect = (type: VfxType) => {
    onVfxAdd(type)
    setShowTypeSelector(false)
  }

  const handleDelete = (e: React.MouseEvent, vfxId: string) => {
    e.stopPropagation()
    if (confirm('Delete this VFX effect?')) {
      onVfxDelete(vfxId)
    }
  }

  const handleDuplicate = (e: React.MouseEvent, vfxId: string) => {
    e.stopPropagation()
    onVfxDuplicate(vfxId)
  }

  return (
    <div data-testid="vfx-list" style={styles.container}>
      {/* Header */}
      <div style={styles.header}>
        <div style={styles.title}>VFX Library</div>
        <div style={styles.addSection}>
          <button
            type="button"
            style={styles.addButton}
            onClick={handleAddClick}
          >
            <span>+</span>
            <span>Add VFX</span>
          </button>

          {showTypeSelector && (
            <div style={styles.typeGrid}>
              {(Object.keys(VFX_TYPE_INFO) as VfxType[]).map((type) => {
                const info = VFX_TYPE_INFO[type]
                return (
                  <button
                    key={type}
                    type="button"
                    style={styles.typeButton}
                    onClick={() => handleTypeSelect(type)}
                    title={info.label}
                  >
                    <span style={styles.typeIcon}>{info.icon}</span>
                    <span>{type}</span>
                  </button>
                )
              })}
            </div>
          )}
        </div>
      </div>

      {/* Filter section */}
      <div style={styles.filterSection}>
        <input
          type="text"
          placeholder="Search VFX..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          style={styles.searchInput}
        />
        <div style={styles.filterLabel}>Filter by Type</div>
        <div style={styles.filterTabs}>
          <button
            type="button"
            style={{
              ...styles.filterTab,
              ...(filterType === 'all' ? styles.filterTabActive : {}),
            }}
            onClick={() => setFilterType('all')}
          >
            All
          </button>
          {(Object.keys(VFX_TYPE_INFO) as VfxType[]).map((type) => (
            <button
              key={type}
              type="button"
              style={{
                ...styles.filterTab,
                ...(filterType === type ? styles.filterTabActive : {}),
              }}
              onClick={() => setFilterType(type)}
            >
              {VFX_TYPE_INFO[type].icon}
            </button>
          ))}
        </div>
      </div>

      {/* VFX list */}
      <div style={styles.list}>
        {filteredVfx.length === 0 ? (
          <div style={styles.listEmpty}>
            {vfx.length === 0
              ? 'No VFX effects yet. Click "Add VFX" to create one.'
              : 'No VFX match your filters.'}
          </div>
        ) : (
          filteredVfx.map((v) => {
            const info = VFX_TYPE_INFO[v.type]
            const isSelected = v.id === selectedVfxId
            const isHovered = v.id === hoveredId

            return (
              <div
                key={v.id}
                style={{
                  ...styles.item,
                  ...(isSelected ? styles.itemSelected : {}),
                }}
                onClick={() => onVfxSelect(v.id)}
                onMouseEnter={() => setHoveredId(v.id)}
                onMouseLeave={() => setHoveredId(null)}
              >
                <div
                  style={{
                    ...styles.itemIcon,
                    backgroundColor: `${info.color}22`,
                    color: info.color,
                  }}
                >
                  {info.icon}
                </div>
                <div style={styles.itemContent}>
                  <div style={styles.itemName}>{v.name}</div>
                  <div style={styles.itemType}>{info.label}</div>
                </div>
                <div
                  style={{
                    ...styles.itemActions,
                    ...(isHovered || isSelected ? styles.itemActionsVisible : {}),
                  }}
                >
                  <button
                    type="button"
                    style={styles.actionButton}
                    onClick={(e) => handleDuplicate(e, v.id)}
                    title="Duplicate"
                  >
                    📋
                  </button>
                  <button
                    type="button"
                    style={{ ...styles.actionButton, color: colors.red }}
                    onClick={(e) => handleDelete(e, v.id)}
                    title="Delete"
                  >
                    🗑️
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

export default VfxList
