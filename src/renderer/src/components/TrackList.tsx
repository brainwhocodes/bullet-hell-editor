/**
 * Track list component for timeline sidebar.
 *
 * Displays and manages timeline tracks with controls for visibility,
 * muting, locking, and reordering.
 *
 * @module components/TrackList
 */

import { useState, useCallback, type CSSProperties } from 'react'
import type { Track, TrackType } from '../types/timeline'
import { TRACK_TYPE_INFO } from '../types/timeline'

export interface TrackListProps {
  tracks: Track[]
  selectedTrackIds: string[]
  onTrackSelect: (trackId: string, multiSelect?: boolean) => void
  onTrackAdd: (type: TrackType, name: string) => void
  onTrackRemove: (trackId: string) => void
  onTrackUpdate: (trackId: string, updates: Partial<Track>) => void
  onTrackReorder: (trackId: string, newIndex: number) => void
  onTrackDuplicate: (trackId: string) => void
}

const styles: Record<string, CSSProperties> = {
  container: {
    width: '200px',
    backgroundColor: '#181825',
    borderRight: '1px solid #313244',
    display: 'flex',
    flexDirection: 'column',
    overflow: 'hidden',
  },
  header: {
    padding: '8px 12px',
    backgroundColor: '#1e1e2e',
    borderBottom: '1px solid #313244',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerTitle: {
    color: '#cdd6f4',
    fontSize: '12px',
    fontWeight: 600,
    margin: 0,
  },
  addButton: {
    backgroundColor: '#89b4fa',
    color: '#1e1e2e',
    border: 'none',
    borderRadius: '4px',
    padding: '4px 8px',
    fontSize: '11px',
    cursor: 'pointer',
  },
  trackList: {
    flex: 1,
    overflowY: 'auto',
  },
  track: {
    height: '40px',
    borderBottom: '1px solid #313244',
    display: 'flex',
    alignItems: 'center',
    padding: '0 8px',
    cursor: 'pointer',
    transition: 'background-color 0.1s',
  },
  trackSelected: {
    backgroundColor: '#313244',
  },
  trackIcon: {
    width: '20px',
    fontSize: '12px',
    marginRight: '8px',
    textAlign: 'center' as const,
  },
  trackName: {
    flex: 1,
    color: '#cdd6f4',
    fontSize: '12px',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap' as const,
  },
  trackControls: {
    display: 'flex',
    gap: '4px',
  },
  controlButton: {
    width: '20px',
    height: '20px',
    backgroundColor: 'transparent',
    border: 'none',
    borderRadius: '2px',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '10px',
    color: '#6c7086',
  },
  controlButtonActive: {
    color: '#89b4fa',
  },
  colorDot: {
    width: '8px',
    height: '8px',
    borderRadius: '50%',
    marginRight: '8px',
  },
  addMenu: {
    position: 'absolute' as const,
    top: '100%',
    right: 0,
    backgroundColor: '#1e1e2e',
    border: '1px solid #313244',
    borderRadius: '4px',
    padding: '4px 0',
    minWidth: '140px',
    zIndex: 100,
    boxShadow: '0 4px 12px rgba(0,0,0,0.3)',
  },
  addMenuItem: {
    display: 'flex',
    alignItems: 'center',
    padding: '6px 12px',
    cursor: 'pointer',
    fontSize: '12px',
    color: '#cdd6f4',
    backgroundColor: 'transparent',
    border: 'none',
    width: '100%',
    textAlign: 'left' as const,
  },
  menuIcon: {
    marginRight: '8px',
    fontSize: '12px',
  },
  contextMenu: {
    position: 'fixed' as const,
    backgroundColor: '#1e1e2e',
    border: '1px solid #313244',
    borderRadius: '4px',
    padding: '4px 0',
    minWidth: '120px',
    zIndex: 1000,
    boxShadow: '0 4px 12px rgba(0,0,0,0.3)',
  },
}

const TRACK_TYPES: TrackType[] = [
  'spawn',
  'pattern',
  'audio',
  'vfx',
  'camera',
  'property',
  'script',
  'marker',
]

export function TrackList({
  tracks,
  selectedTrackIds,
  onTrackSelect,
  onTrackAdd,
  onTrackRemove,
  onTrackUpdate,
  onTrackReorder,
  onTrackDuplicate,
}: TrackListProps) {
  const [showAddMenu, setShowAddMenu] = useState(false)
  const [contextMenu, setContextMenu] = useState<{
    trackId: string
    x: number
    y: number
  } | null>(null)
  const [draggedTrackId, setDraggedTrackId] = useState<string | null>(null)

  const handleTrackClick = useCallback(
    (trackId: string, event: React.MouseEvent) => {
      const multiSelect = event.ctrlKey || event.metaKey
      onTrackSelect(trackId, multiSelect)
    },
    [onTrackSelect]
  )

  const handleTrackContextMenu = useCallback(
    (trackId: string, event: React.MouseEvent) => {
      event.preventDefault()
      setContextMenu({
        trackId,
        x: event.clientX,
        y: event.clientY,
      })
    },
    []
  )

  const handleAddTrack = useCallback(
    (type: TrackType) => {
      const info = TRACK_TYPE_INFO[type]
      onTrackAdd(type, `New ${info.label} Track`)
      setShowAddMenu(false)
    },
    [onTrackAdd]
  )

  const handleToggleMute = useCallback(
    (trackId: string, event: React.MouseEvent) => {
      event.stopPropagation()
      const track = tracks.find((t) => t.id === trackId)
      if (track) {
        onTrackUpdate(trackId, { muted: !track.muted })
      }
    },
    [tracks, onTrackUpdate]
  )

  const handleToggleLock = useCallback(
    (trackId: string, event: React.MouseEvent) => {
      event.stopPropagation()
      const track = tracks.find((t) => t.id === trackId)
      if (track) {
        onTrackUpdate(trackId, { locked: !track.locked })
      }
    },
    [tracks, onTrackUpdate]
  )

  const handleToggleVisible = useCallback(
    (trackId: string, event: React.MouseEvent) => {
      event.stopPropagation()
      const track = tracks.find((t) => t.id === trackId)
      if (track) {
        onTrackUpdate(trackId, { visible: !track.visible })
      }
    },
    [tracks, onTrackUpdate]
  )

  const handleDragStart = useCallback(
    (trackId: string, event: React.DragEvent) => {
      setDraggedTrackId(trackId)
      event.dataTransfer.effectAllowed = 'move'
    },
    []
  )

  const handleDragOver = useCallback((event: React.DragEvent) => {
    event.preventDefault()
    event.dataTransfer.dropEffect = 'move'
  }, [])

  const handleDrop = useCallback(
    (targetIndex: number, event: React.DragEvent) => {
      event.preventDefault()
      if (draggedTrackId) {
        onTrackReorder(draggedTrackId, targetIndex)
        setDraggedTrackId(null)
      }
    },
    [draggedTrackId, onTrackReorder]
  )

  const closeContextMenu = useCallback(() => {
    setContextMenu(null)
  }, [])

  return (
    <div style={styles.container} onClick={closeContextMenu}>
      <div style={styles.header}>
        <h3 style={styles.headerTitle}>Tracks</h3>
        <div style={{ position: 'relative' }}>
          <button
            style={styles.addButton}
            onClick={() => setShowAddMenu(!showAddMenu)}
            data-testid="track-add-button"
          >
            + Add
          </button>
          {showAddMenu && (
            <div style={styles.addMenu}>
              {TRACK_TYPES.map((type) => {
                const info = TRACK_TYPE_INFO[type]
                return (
                  <button
                    key={type}
                    style={styles.addMenuItem}
                    onClick={() => handleAddTrack(type)}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.backgroundColor = '#313244'
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.backgroundColor = 'transparent'
                    }}
                    data-testid={`track-add-${type}`}
                  >
                    <span style={styles.menuIcon}>{info.icon}</span>
                    {info.label}
                  </button>
                )
              })}
            </div>
          )}
        </div>
      </div>

      <div style={styles.trackList}>
        {tracks.map((track, index) => {
          const isSelected = selectedTrackIds.includes(track.id)
          const info = TRACK_TYPE_INFO[track.type]

          return (
            <div
              key={track.id}
              style={{
                ...styles.track,
                ...(isSelected ? styles.trackSelected : {}),
                opacity: track.muted ? 0.5 : 1,
              }}
              onClick={(e) => handleTrackClick(track.id, e)}
              onContextMenu={(e) => handleTrackContextMenu(track.id, e)}
              draggable
              onDragStart={(e) => handleDragStart(track.id, e)}
              onDragOver={handleDragOver}
              onDrop={(e) => handleDrop(index, e)}
              data-testid={`track-item-${index}`}
            >
              <span style={styles.trackIcon}>{info.icon}</span>
              <span
                style={{
                  ...styles.colorDot,
                  backgroundColor: track.color,
                }}
              />
              <span style={styles.trackName}>{track.name}</span>
              <div style={styles.trackControls}>
                <button
                  style={{
                    ...styles.controlButton,
                    ...(track.visible ? styles.controlButtonActive : {}),
                  }}
                  onClick={(e) => handleToggleVisible(track.id, e)}
                  title={track.visible ? 'Hide' : 'Show'}
                >
                  {track.visible ? '👁' : '○'}
                </button>
                <button
                  style={{
                    ...styles.controlButton,
                    ...(track.muted ? {} : styles.controlButtonActive),
                  }}
                  onClick={(e) => handleToggleMute(track.id, e)}
                  title={track.muted ? 'Unmute' : 'Mute'}
                >
                  {track.muted ? '🔇' : '🔊'}
                </button>
                <button
                  style={{
                    ...styles.controlButton,
                    ...(track.locked ? styles.controlButtonActive : {}),
                  }}
                  onClick={(e) => handleToggleLock(track.id, e)}
                  title={track.locked ? 'Unlock' : 'Lock'}
                >
                  {track.locked ? '🔒' : '🔓'}
                </button>
              </div>
            </div>
          )
        })}

        {tracks.length === 0 && (
          <div
            style={{
              padding: '20px',
              textAlign: 'center',
              color: '#6c7086',
              fontSize: '12px',
            }}
          >
            No tracks yet.
            <br />
            Click &quot;+ Add&quot; to create one.
          </div>
        )}
      </div>

      {contextMenu && (
        <div
          style={{
            ...styles.contextMenu,
            left: contextMenu.x,
            top: contextMenu.y,
          }}
          onClick={(e) => e.stopPropagation()}
        >
          <button
            style={styles.addMenuItem}
            onClick={() => {
              onTrackDuplicate(contextMenu.trackId)
              closeContextMenu()
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = '#313244'
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = 'transparent'
            }}
          >
            Duplicate
          </button>
          <button
            style={styles.addMenuItem}
            onClick={() => {
              onTrackRemove(contextMenu.trackId)
              closeContextMenu()
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = '#313244'
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = 'transparent'
            }}
          >
            Delete
          </button>
        </div>
      )}
    </div>
  )
}

export default TrackList
