/**
 * Embedded Timeline Editor component for use within Level Editor.
 *
 * Provides a compact timeline editing experience with the ability to
 * create, edit, and manage timeline events associated with a level.
 *
 * @module components/EmbeddedTimelineEditor
 */

import { useState, useCallback, useEffect, type CSSProperties } from 'react'
import { TimelineCanvas } from './TimelineCanvas'
import { TrackList } from './TrackList'
import { TimelineControls } from './TimelineControls'
import { SpawnEventPanel } from './SpawnEventPanel'
import { TimelineService } from '../services/TimelineService'
import levelService from '../services/LevelService'
import {
  createDefaultTimeline,
  createDefaultTrack,
  createDefaultPlaybackState,
  createDefaultSelection,
  createDefaultViewport,
  createDefaultSnapSettings,
  type Timeline,
  type Track,
  type TrackType,
  type TimelineEvent,
  type TimelinePlaybackState,
  type TimelineSelection,
  type TimelineViewport,
  type TimelineSnapSettings,
} from '../types/timeline'
import { colors } from '../theme/colors'

export interface EmbeddedTimelineEditorProps {
  projectId: string
  timelineId: string | null
  levelName: string
  onCreateTimeline: () => void
  onTimelineChange?: (timeline: Timeline) => void
}

const styles: Record<string, CSSProperties> = {
  container: {
    display: 'flex',
    flexDirection: 'column',
    height: '100%',
    backgroundColor: colors.base,
    overflow: 'hidden',
  },
  emptyState: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '48px',
    textAlign: 'center',
    backgroundColor: colors.mantle,
  },
  emptyIcon: {
    fontSize: '48px',
    color: colors.surface1,
    marginBottom: '16px',
  },
  emptyTitle: {
    fontSize: '18px',
    fontWeight: 600,
    color: colors.text,
    marginBottom: '8px',
  },
  emptyDescription: {
    fontSize: '14px',
    color: colors.subtext0,
    maxWidth: '400px',
    lineHeight: 1.6,
    marginBottom: '24px',
  },
  createButton: {
    padding: '12px 24px',
    backgroundColor: colors.blue,
    color: colors.base,
    border: 'none',
    borderRadius: '6px',
    fontSize: '14px',
    fontWeight: 600,
    cursor: 'pointer',
    transition: 'opacity 0.15s ease',
  },
  header: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '8px 16px',
    backgroundColor: colors.mantle,
    borderBottom: `1px solid ${colors.surface0}`,
  },
  headerTitle: {
    fontSize: '14px',
    fontWeight: 600,
    color: colors.text,
    margin: 0,
  },
  headerInfo: {
    fontSize: '12px',
    color: colors.subtext0,
  },
  content: {
    flex: 1,
    display: 'flex',
    overflow: 'hidden',
  },
  trackListSection: {
    width: '180px',
    flexShrink: 0,
  },
  timelineSection: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    overflow: 'hidden',
  },
  propertiesSection: {
    width: '220px',
    flexShrink: 0,
    backgroundColor: colors.mantle,
    borderLeft: `1px solid ${colors.surface0}`,
    padding: '12px',
    overflow: 'auto',
  },
  propertiesEmpty: {
    color: colors.overlay0,
    fontSize: '12px',
    textAlign: 'center',
    paddingTop: '16px',
  },
}

export function EmbeddedTimelineEditor({
  projectId,
  timelineId,
  levelName,
  onCreateTimeline,
  onTimelineChange,
}: EmbeddedTimelineEditorProps) {
  const [timeline, setTimeline] = useState<Timeline | null>(null)
  const [playbackState, setPlaybackState] = useState<TimelinePlaybackState>(
    createDefaultPlaybackState()
  )
  const [selection, setSelection] = useState<TimelineSelection>(createDefaultSelection())
  const [viewport, setViewport] = useState<TimelineViewport>(createDefaultViewport())
  const [snapSettings, setSnapSettings] = useState<TimelineSnapSettings>(
    createDefaultSnapSettings()
  )
  const [spawnPoints, setSpawnPoints] = useState<{ id: string; name: string; x: number; y: number }[]>([])

  // Load spawn points from associated level
  useEffect(() => {
    const loadSpawnPoints = async () => {
      if (!timelineId) {
        setSpawnPoints([])
        return
      }
      const levels = await levelService.getLevels(projectId)
      const associatedLevel = levels.find((l) => l.config.timelineId === timelineId)
      if (associatedLevel) {
        setSpawnPoints(
          associatedLevel.config.spawnPoints.map((sp) => ({
            id: sp.id,
            name: sp.name,
            x: sp.x,
            y: sp.y,
          }))
        )
      }
    }
    loadSpawnPoints()
  }, [projectId, timelineId])

  // Load timeline when timelineId changes
  useEffect(() => {
    if (timelineId) {
      const loaded = TimelineService.getById(projectId, timelineId)
      if (loaded) {
        setTimeline(loaded)
      }
    } else {
      setTimeline(null)
    }
  }, [projectId, timelineId])

  // Save timeline changes
  const saveTimeline = useCallback(
    (updated: Timeline) => {
      setTimeline(updated)
      if (timelineId) {
        TimelineService.update(projectId, timelineId, updated)
      }
      onTimelineChange?.(updated)
    },
    [projectId, timelineId, onTimelineChange]
  )

  // Track handlers
  const handleTrackSelect = useCallback((trackId: string, multiSelect?: boolean) => {
    setSelection((prev) => {
      if (multiSelect) {
        const isSelected = prev.trackIds.includes(trackId)
        return {
          ...prev,
          trackIds: isSelected
            ? prev.trackIds.filter((id) => id !== trackId)
            : [...prev.trackIds, trackId],
        }
      }
      return { trackIds: [trackId], eventIds: [], keyframeIds: [] }
    })
  }, [])

  const handleTrackAdd = useCallback(
    (type: TrackType, name: string) => {
      if (!timeline) return

      const newTrack = createDefaultTrack(name, type)
      saveTimeline({ ...timeline, tracks: [...timeline.tracks, newTrack] })
    },
    [timeline, saveTimeline]
  )

  const handleTrackRemove = useCallback(
    (trackId: string) => {
      if (!timeline) return

      saveTimeline({
        ...timeline,
        tracks: timeline.tracks.filter((t) => t.id !== trackId),
      })

      setSelection((prev) => ({
        ...prev,
        trackIds: prev.trackIds.filter((id) => id !== trackId),
      }))
    },
    [timeline, saveTimeline]
  )

  const handleTrackUpdate = useCallback(
    (trackId: string, updates: Partial<Track>) => {
      if (!timeline) return

      saveTimeline({
        ...timeline,
        tracks: timeline.tracks.map((t) => (t.id === trackId ? { ...t, ...updates } : t)),
      })
    },
    [timeline, saveTimeline]
  )

  const handleTrackReorder = useCallback(
    (trackId: string, newIndex: number) => {
      if (!timeline) return

      const currentIndex = timeline.tracks.findIndex((t) => t.id === trackId)
      if (currentIndex === -1 || currentIndex === newIndex) return

      const newTracks = [...timeline.tracks]
      const [removed] = newTracks.splice(currentIndex, 1)
      newTracks.splice(newIndex, 0, removed)

      saveTimeline({ ...timeline, tracks: newTracks })
    },
    [timeline, saveTimeline]
  )

  const handleTrackDuplicate = useCallback(
    (trackId: string) => {
      if (!timeline) return

      const track = timeline.tracks.find((t) => t.id === trackId)
      if (!track) return

      const newTrack: Track = {
        ...track,
        id: crypto.randomUUID(),
        name: `${track.name} (Copy)`,
        events: track.events.map((e) => ({ ...e, id: crypto.randomUUID() })),
        keyframes: track.keyframes.map((k) => ({ ...k, id: crypto.randomUUID() })),
      }

      saveTimeline({ ...timeline, tracks: [...timeline.tracks, newTrack] })
    },
    [timeline, saveTimeline]
  )

  // Viewport handlers
  const handleViewportChange = useCallback((updates: Partial<TimelineViewport>) => {
    setViewport((prev) => ({ ...prev, ...updates }))
  }, [])

  const handleSelectionChange = useCallback((updates: Partial<TimelineSelection>) => {
    setSelection((prev) => ({ ...prev, ...updates }))
  }, [])

  // Time click handler
  const handleTimeClick = useCallback((time: number) => {
    setPlaybackState((prev) => ({ ...prev, currentTime: time }))
  }, [])

  // Event handlers
  const handleEventClick = useCallback((trackId: string, eventId: string) => {
    setSelection({
      trackIds: [trackId],
      eventIds: [eventId],
      keyframeIds: [],
    })
  }, [])

  const handleKeyframeClick = useCallback((trackId: string, keyframeId: string) => {
    setSelection({
      trackIds: [trackId],
      eventIds: [],
      keyframeIds: [keyframeId],
    })
  }, [])

  const handleMarkerClick = useCallback(
    (markerId: string) => {
      if (!timeline) return

      const marker = timeline.markers.find((m) => m.id === markerId)
      if (marker) {
        setPlaybackState((prev) => ({ ...prev, currentTime: marker.time }))
      }
    },
    [timeline]
  )

  // Add event to track
  const handleAddEvent = useCallback(
    (trackId: string, time: number) => {
      if (!timeline) return

      const track = timeline.tracks.find((t) => t.id === trackId)
      if (!track) return

      const eventType =
        track.type === 'spawn'
          ? 'spawn'
          : track.type === 'pattern'
            ? 'pattern'
            : track.type === 'audio'
              ? 'audio'
              : track.type === 'vfx'
                ? 'vfx'
                : track.type === 'camera'
                  ? 'camera'
                  : track.type === 'script'
                    ? 'script'
                    : 'generic'

      const newEvent: TimelineEvent = {
        id: crypto.randomUUID(),
        type: eventType,
        time: Math.round(time),
        duration: 1000,
        data: {},
        enabled: true,
      }

      const updatedTracks = timeline.tracks.map((t) =>
        t.id === trackId
          ? { ...t, events: [...t.events, newEvent].sort((a, b) => a.time - b.time) }
          : t
      )

      saveTimeline({ ...timeline, tracks: updatedTracks })

      setSelection({
        trackIds: [trackId],
        eventIds: [newEvent.id],
        keyframeIds: [],
      })
    },
    [timeline, saveTimeline]
  )

  // Helper to update an event
  const updateEvent = useCallback(
    (trackId: string, eventId: string, updates: Record<string, unknown>) => {
      if (!timeline) return
      const updated = {
        ...timeline,
        tracks: timeline.tracks.map((t) =>
          t.id === trackId
            ? {
                ...t,
                events: t.events.map((e) =>
                  e.id === eventId ? { ...e, ...updates } : e
                ),
              }
            : t
        ),
      }
      saveTimeline(updated)
    },
    [timeline, saveTimeline]
  )

  // Playback controls
  const handlePlay = useCallback(() => {
    setPlaybackState((prev) => ({ ...prev, isPlaying: true }))
  }, [])

  const handlePause = useCallback(() => {
    setPlaybackState((prev) => ({ ...prev, isPlaying: false }))
  }, [])

  const handleStop = useCallback(() => {
    setPlaybackState((prev) => ({ ...prev, isPlaying: false, currentTime: 0 }))
  }, [])

  const handleSeek = useCallback((time: number) => {
    setPlaybackState((prev) => ({ ...prev, currentTime: time }))
  }, [])

  const handleSpeedChange = useCallback((speed: number) => {
    setPlaybackState((prev) => ({ ...prev, speed }))
  }, [])

  const handleLoopToggle = useCallback(() => {
    setPlaybackState((prev) => ({ ...prev, looping: !prev.looping }))
  }, [])

  const handleSnapSettingsChange = useCallback((updates: Partial<TimelineSnapSettings>) => {
    setSnapSettings((prev) => ({ ...prev, ...updates }))
  }, [])

  // If no timeline, show empty state
  if (!timeline) {
    return (
      <div style={styles.container} data-testid="embedded-timeline-editor">
        <div style={styles.emptyState}>
          <div style={styles.emptyIcon}>&#128340;</div>
          <div style={styles.emptyTitle}>No Timeline Assigned</div>
          <div style={styles.emptyDescription}>
            Create a timeline to sequence spawns, patterns, audio, and visual effects for this
            level.
          </div>
          <button
            type="button"
            style={styles.createButton}
            onClick={onCreateTimeline}
            data-testid="create-timeline-button"
          >
            Create Timeline for {levelName}
          </button>
        </div>
      </div>
    )
  }

  return (
    <div style={styles.container} data-testid="embedded-timeline-editor">
      {/* Header */}
      <div style={styles.header}>
        <h3 style={styles.headerTitle}>{timeline.name}</h3>
        <span style={styles.headerInfo}>
          {timeline.tracks.length} track{timeline.tracks.length !== 1 ? 's' : ''} | Duration:{' '}
          {(timeline.duration / 1000).toFixed(1)}s
        </span>
      </div>

      {/* Controls */}
      <TimelineControls
        playbackState={playbackState}
        duration={timeline.duration}
        snapSettings={snapSettings}
        onPlay={handlePlay}
        onPause={handlePause}
        onStop={handleStop}
        onSeek={handleSeek}
        onSpeedChange={handleSpeedChange}
        onLoopToggle={handleLoopToggle}
        onSnapSettingsChange={handleSnapSettingsChange}
      />

      {/* Main Content */}
      <div style={styles.content}>
        {/* Track List */}
        <div style={styles.trackListSection}>
          <TrackList
            tracks={timeline.tracks}
            selectedTrackIds={selection.trackIds}
            onTrackSelect={handleTrackSelect}
            onTrackAdd={handleTrackAdd}
            onTrackRemove={handleTrackRemove}
            onTrackUpdate={handleTrackUpdate}
            onTrackReorder={handleTrackReorder}
            onTrackDuplicate={handleTrackDuplicate}
          />
        </div>

        {/* Timeline Canvas */}
        <div style={styles.timelineSection}>
          <TimelineCanvas
            timeline={timeline}
            viewport={viewport}
            selection={selection}
            playbackState={playbackState}
            onViewportChange={handleViewportChange}
            onSelectionChange={handleSelectionChange}
            onEventClick={handleEventClick}
            onKeyframeClick={handleKeyframeClick}
            onMarkerClick={handleMarkerClick}
            onTimeClick={handleTimeClick}
            onAddEvent={handleAddEvent}
          />
        </div>

        {/* Properties Panel */}
        <div style={styles.propertiesSection}>
          {(() => {
            const selectedTrack =
              selection.trackIds.length === 1
                ? timeline.tracks.find((t) => t.id === selection.trackIds[0])
                : null
            const selectedEvent =
              selection.eventIds.length === 1 && selectedTrack
                ? selectedTrack.events.find((e) => e.id === selection.eventIds[0])
                : null

            if (selectedEvent && selectedTrack?.type === 'spawn') {
              return (
                <SpawnEventPanel
                  projectId={projectId}
                  event={selectedEvent}
                  spawnPoints={spawnPoints}
                  onEventChange={(updates) =>
                    updateEvent(selectedTrack.id, selectedEvent.id, updates)
                  }
                />
              )
            }

            return (
              <div style={styles.propertiesEmpty}>
                Select a spawn event to edit its properties
              </div>
            )
          })()}
        </div>
      </div>
    </div>
  )
}

export default EmbeddedTimelineEditor
