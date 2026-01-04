/**
 * Audio list component.
 *
 * Displays and manages audio assets in a sidebar list.
 *
 * @module components/AudioList
 */

import { useState, type CSSProperties } from 'react'
import type { AudioAsset, AudioCategory } from '../types/audio'
import { AUDIO_CATEGORY_INFO } from '../types/audio'

export interface AudioListProps {
  audio: AudioAsset[]
  selectedAudioId: string | null
  onAudioSelect: (audioId: string) => void
  onAudioAdd: (category: AudioCategory) => void
  onAudioDelete: (audioId: string) => void
  onAudioDuplicate: (audioId: string) => void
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
  searchInput: {
    width: '100%',
    padding: '8px 12px',
    backgroundColor: colors.surface0,
    border: `1px solid ${colors.surface1}`,
    borderRadius: '6px',
    color: colors.text,
    fontSize: '12px',
    outline: 'none',
  },
  filterBar: {
    display: 'flex',
    gap: '4px',
    marginTop: '12px',
    flexWrap: 'wrap',
  },
  filterButton: {
    padding: '4px 8px',
    backgroundColor: colors.surface0,
    border: 'none',
    borderRadius: '4px',
    color: colors.subtext,
    fontSize: '10px',
    cursor: 'pointer',
    transition: 'all 0.15s ease',
  },
  filterButtonActive: {
    backgroundColor: colors.blue,
    color: colors.crust,
  },
  list: {
    flex: 1,
    overflow: 'auto',
    padding: '8px',
  },
  item: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    padding: '10px 12px',
    marginBottom: '4px',
    backgroundColor: colors.base,
    borderRadius: '6px',
    cursor: 'pointer',
    transition: 'all 0.15s ease',
    border: '1px solid transparent',
  },
  itemSelected: {
    backgroundColor: colors.surface0,
    borderColor: colors.blue,
  },
  itemIcon: {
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
  },
  itemMeta: {
    fontSize: '10px',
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
  footer: {
    padding: '12px',
    borderTop: `1px solid ${colors.surface0}`,
  },
  addButton: {
    width: '100%',
    padding: '10px',
    backgroundColor: colors.surface0,
    border: 'none',
    borderRadius: '6px',
    color: colors.text,
    fontSize: '12px',
    fontWeight: 500,
    cursor: 'pointer',
    transition: 'all 0.15s ease',
  },
  dropdown: {
    position: 'absolute',
    top: '100%',
    left: 0,
    right: 0,
    marginTop: '4px',
    backgroundColor: colors.surface0,
    borderRadius: '6px',
    overflow: 'hidden',
    boxShadow: '0 4px 12px rgba(0, 0, 0, 0.3)',
    zIndex: 10,
  },
  dropdownItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    padding: '10px 12px',
    backgroundColor: 'transparent',
    border: 'none',
    width: '100%',
    color: colors.text,
    fontSize: '12px',
    cursor: 'pointer',
    transition: 'background-color 0.15s ease',
    textAlign: 'left',
  },
  placeholder: {
    fontSize: '10px',
    color: colors.overlay,
    fontStyle: 'italic',
  },
  duration: {
    fontSize: '10px',
    color: colors.subtext,
  },
}

const CATEGORIES: AudioCategory[] = ['sfx', 'music', 'ambient', 'ui', 'voice']

function formatDuration(seconds: number): string {
  if (seconds <= 0) return '--:--'
  const mins = Math.floor(seconds / 60)
  const secs = Math.floor(seconds % 60)
  return `${mins}:${secs.toString().padStart(2, '0')}`
}

export function AudioList({
  audio,
  selectedAudioId,
  onAudioSelect,
  onAudioAdd,
  onAudioDelete,
  onAudioDuplicate,
}: AudioListProps) {
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState<AudioCategory | 'all'>('all')
  const [showDropdown, setShowDropdown] = useState(false)
  const [hoveredId, setHoveredId] = useState<string | null>(null)

  const filteredAudio = audio.filter((a) => {
    const matchesSearch =
      search === '' ||
      a.name.toLowerCase().includes(search.toLowerCase()) ||
      a.tags.some((t) => t.toLowerCase().includes(search.toLowerCase()))
    const matchesFilter = filter === 'all' || a.category === filter
    return matchesSearch && matchesFilter
  })

  return (
    <div data-testid="audio-list" style={styles.container}>
      <div style={styles.header}>
        <div style={styles.title}>Audio Library</div>
        <input
          type="text"
          placeholder="Search audio..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={styles.searchInput}
        />
        <div style={styles.filterBar}>
          <button
            type="button"
            style={{
              ...styles.filterButton,
              ...(filter === 'all' ? styles.filterButtonActive : {}),
            }}
            onClick={() => setFilter('all')}
          >
            All
          </button>
          {CATEGORIES.map((category) => (
            <button
              key={category}
              type="button"
              style={{
                ...styles.filterButton,
                ...(filter === category ? styles.filterButtonActive : {}),
              }}
              onClick={() => setFilter(category)}
            >
              {AUDIO_CATEGORY_INFO[category].icon} {AUDIO_CATEGORY_INFO[category].label}
            </button>
          ))}
        </div>
      </div>

      <div style={styles.list}>
        {filteredAudio.map((a) => {
          const isSelected = a.id === selectedAudioId
          const isHovered = a.id === hoveredId
          const info = AUDIO_CATEGORY_INFO[a.category]

          return (
            <div
              key={a.id}
              style={{
                ...styles.item,
                ...(isSelected ? styles.itemSelected : {}),
              }}
              onClick={() => onAudioSelect(a.id)}
              onMouseEnter={() => setHoveredId(a.id)}
              onMouseLeave={() => setHoveredId(null)}
            >
              <div style={{ ...styles.itemIcon, color: info.color }}>{info.icon}</div>
              <div style={styles.itemContent}>
                <div style={styles.itemName}>{a.name}</div>
                <div style={styles.itemMeta}>
                  {a.isPlaceholder ? (
                    <span style={styles.placeholder}>No audio file</span>
                  ) : (
                    <span style={styles.duration}>{formatDuration(a.metadata.duration)}</span>
                  )}
                  {' · '}
                  {info.label}
                </div>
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
                  onClick={(e) => {
                    e.stopPropagation()
                    onAudioDuplicate(a.id)
                  }}
                  title="Duplicate"
                >
                  ⊕
                </button>
                <button
                  type="button"
                  style={{ ...styles.actionButton, color: colors.red }}
                  onClick={(e) => {
                    e.stopPropagation()
                    onAudioDelete(a.id)
                  }}
                  title="Delete"
                >
                  ×
                </button>
              </div>
            </div>
          )
        })}
      </div>

      <div style={{ ...styles.footer, position: 'relative' }}>
        <button
          type="button"
          style={styles.addButton}
          onClick={() => setShowDropdown(!showDropdown)}
        >
          + Add Audio
        </button>
        {showDropdown && (
          <div style={styles.dropdown}>
            {CATEGORIES.map((category) => {
              const info = AUDIO_CATEGORY_INFO[category]
              return (
                <button
                  key={category}
                  type="button"
                  style={styles.dropdownItem}
                  onClick={() => {
                    onAudioAdd(category)
                    setShowDropdown(false)
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = colors.surface1
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = 'transparent'
                  }}
                >
                  <span style={{ color: info.color }}>{info.icon}</span>
                  {info.label}
                </button>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}

export default AudioList
