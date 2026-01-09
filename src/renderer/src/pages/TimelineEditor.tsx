/**
 * Timeline editor page.
 *
 * Main page for editing timeline-based event sequences and animations.
 *
 * @module pages/TimelineEditor
 */

import {
  useState,
  useCallback,
  useEffect,
  useRef,
  type CSSProperties,
} from 'react'
import { TimelineCanvas } from '../components/TimelineCanvas'
import { TrackList } from '../components/TrackList'
import { TimelineControls } from '../components/TimelineControls'
import { SpawnEventPanel } from '../components/SpawnEventPanel'
import { TimelineService } from '../services/TimelineService'
import levelService from '../services/LevelService'
import type { Level } from '../types/level'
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
  type TimelineMarker,
} from '../types/timeline'

export interface TimelineEditorProps {
  projectId: string
  timelineId?: string
  onTimelineChange?: (timeline: Timeline) => void
}

const styles: Record<string, CSSProperties> = {
  container: {
    display: 'flex',
    flexDirection: 'column',
    height: '100%',
    backgroundColor: '#1e1e2e',
  },
  header: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '8px 16px',
    backgroundColor: '#181825',
    borderBottom: '1px solid #313244',
  },
  headerLeft: {
    display: 'flex',
    alignItems: 'center',
    gap: '16px',
  },
  title: {
    color: '#cdd6f4',
    fontSize: '16px',
    fontWeight: 600,
    margin: 0,
  },
  titleInput: {
    backgroundColor: '#1e1e2e',
    border: '1px solid #313244',
    borderRadius: '4px',
    color: '#cdd6f4',
    fontSize: '16px',
    fontWeight: 600,
    padding: '4px 8px',
    outline: 'none',
  },
  durationLabel: {
    color: '#6c7086',
    fontSize: '12px',
  },
  headerRight: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  },
  button: {
    backgroundColor: '#1e1e2e',
    border: '1px solid #313244',
    borderRadius: '4px',
    color: '#cdd6f4',
    padding: '6px 12px',
    fontSize: '12px',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    gap: '4px',
  },
  primaryButton: {
    backgroundColor: '#89b4fa',
    color: '#1e1e2e',
    borderColor: '#89b4fa',
  },
  mainContent: {
    display: 'flex',
    flex: 1,
    overflow: 'hidden',
  },
  propertiesPanel: {
    width: '280px',
    backgroundColor: '#181825',
    borderLeft: '1px solid #313244',
    overflow: 'auto',
    padding: '12px',
  },
  propertySection: {
    marginBottom: '16px',
  },
  propertyTitle: {
    color: '#cdd6f4',
    fontSize: '12px',
    fontWeight: 600,
    marginBottom: '8px',
  },
  propertyRow: {
    display: 'flex',
    alignItems: 'center',
    marginBottom: '8px',
  },
  propertyLabel: {
    color: '#6c7086',
    fontSize: '11px',
    width: '80px',
  },
  propertyInput: {
    flex: 1,
    backgroundColor: '#1e1e2e',
    border: '1px solid #313244',
    borderRadius: '4px',
    color: '#cdd6f4',
    fontSize: '11px',
    padding: '4px 8px',
    outline: 'none',
  },
  timelineSection: {
    display: 'flex',
    flexDirection: 'column',
    flex: 1,
    overflow: 'hidden',
  },
  emptyState: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    height: '100%',
    color: '#6c7086',
    fontSize: '14px',
    textAlign: 'center' as const,
    padding: '40px',
  },
}

export function TimelineEditor({
  projectId,
  timelineId,
  onTimelineChange,
}: TimelineEditorProps) {
  // Core state
  const [timeline, setTimeline] = useState<Timeline | null>(null)
  const [playbackState, setPlaybackState] = useState<TimelinePlaybackState>(
    createDefaultPlaybackState()
  )
  const [selection, setSelection] = useState<TimelineSelection>(
    createDefaultSelection()
  )
  const [viewport, setViewport] = useState<TimelineViewport>(
    createDefaultViewport()
  )
  const [snapSettings, setSnapSettings] = useState<TimelineSnapSettings>(
    createDefaultSnapSettings()
  )

  // UI state
  const [isEditingTitle, setIsEditingTitle] = useState(false)
  const [showProperties, setShowProperties] = useState(true)

  // Level integration
  const [allLevels, setAllLevels] = useState<Level[]>([])
  const [associatedLevels, setAssociatedLevels] = useState<Level[]>([])

  // Refs
  const playbackIntervalRef = useRef<number | null>(null)
  const lastFrameTimeRef = useRef<number>(0)

  // Load timeline
  useEffect(() => {
    if (timelineId) {
      const loaded = TimelineService.getById(projectId, timelineId)
      if (loaded) {
        setTimeline(loaded)
        setViewport((prev) => ({
          ...prev,
          endTime: Math.min(loaded.duration, prev.endTime),
        }))
      }
    } else {
      // Create new timeline
      const newTimeline = createDefaultTimeline()
      setTimeline(newTimeline)
    }
  }, [projectId, timelineId])

  // Load all levels and identify which use this timeline
  useEffect(() => {
    const loadLevels = async () => {
      const levels = await levelService.getLevels(projectId)
      setAllLevels(levels)
      if (timeline?.id) {
        const associated = levels.filter(
          (level) => level.config.timelineId === timeline.id
        )
        setAssociatedLevels(associated)
      } else {
        setAssociatedLevels([])
      }
    }
    loadLevels()
  }, [projectId, timeline?.id])

  // Handler to assign timeline to a level
  const handleAssignToLevel = useCallback(
    async (levelId: string) => {
      if (!timeline?.id) return
      const level = allLevels.find((l) => l.id === levelId)
      if (!level) return

      await levelService.updateLevelConfig(levelId, { timelineId: timeline.id })

      // Refresh levels
      const levels = await levelService.getLevels(projectId)
      setAllLevels(levels)
      setAssociatedLevels(levels.filter((l) => l.config.timelineId === timeline.id))
    },
    [timeline?.id, allLevels, projectId]
  )

  // Handler to unassign timeline from a level
  const handleUnassignFromLevel = useCallback(
    async (levelId: string) => {
      const level = allLevels.find((l) => l.id === levelId)
      if (!level) return

      await levelService.updateLevelConfig(levelId, { timelineId: null })

      // Refresh levels
      const levels = await levelService.getLevels(projectId)
      setAllLevels(levels)
      setAssociatedLevels(levels.filter((l) => l.config.timelineId === timeline?.id))
    },
    [timeline?.id, allLevels, projectId]
  )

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

  // Playback controls
  const handlePlay = useCallback(() => {
    if (!timeline) return

    setPlaybackState((prev) => ({ ...prev, isPlaying: true, isPaused: false }))
    lastFrameTimeRef.current = performance.now()

    playbackIntervalRef.current = window.setInterval(() => {
      const now = performance.now()
      const delta = now - lastFrameTimeRef.current
      lastFrameTimeRef.current = now

      setPlaybackState((prev) => {
        if (!prev.isPlaying) return prev

        let newTime = prev.currentTime + delta * prev.speed

        // Handle looping
        if (timeline.loop && newTime >= timeline.loopEnd) {
          newTime = timeline.loopStart + (newTime - timeline.loopEnd)
        } else if (newTime >= timeline.duration) {
          if (prev.looping) {
            newTime = 0
          } else {
            // Stop at end
            return {
              ...prev,
              isPlaying: false,
              currentTime: timeline.duration,
            }
          }
        }

        return { ...prev, currentTime: newTime }
      })
    }, 1000 / 60) // 60fps update rate
  }, [timeline])

  const handlePause = useCallback(() => {
    if (playbackIntervalRef.current) {
      clearInterval(playbackIntervalRef.current)
      playbackIntervalRef.current = null
    }
    setPlaybackState((prev) => ({ ...prev, isPlaying: false, isPaused: true }))
  }, [])

  const handleStop = useCallback(() => {
    if (playbackIntervalRef.current) {
      clearInterval(playbackIntervalRef.current)
      playbackIntervalRef.current = null
    }
    setPlaybackState((prev) => ({
      ...prev,
      isPlaying: false,
      isPaused: false,
      currentTime: 0,
    }))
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

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (playbackIntervalRef.current) {
        clearInterval(playbackIntervalRef.current)
      }
    }
  }, [])

  // Track operations
  const handleTrackSelect = useCallback(
    (trackId: string, multiSelect?: boolean) => {
      setSelection((prev) => {
        if (multiSelect) {
          const newIds = prev.trackIds.includes(trackId)
            ? prev.trackIds.filter((id) => id !== trackId)
            : [...prev.trackIds, trackId]
          return { ...prev, trackIds: newIds }
        }
        return { ...prev, trackIds: [trackId], eventIds: [], keyframeIds: [] }
      })
    },
    []
  )

  const handleTrackAdd = useCallback(
    (type: TrackType, name: string) => {
      if (!timeline) return

      const newTrack = createDefaultTrack(name, type)
      const updated: Timeline = {
        ...timeline,
        tracks: [...timeline.tracks, newTrack],
      }
      saveTimeline(updated)
    },
    [timeline, saveTimeline]
  )

  const handleTrackRemove = useCallback(
    (trackId: string) => {
      if (!timeline) return

      const updated: Timeline = {
        ...timeline,
        tracks: timeline.tracks.filter((t) => t.id !== trackId),
      }
      saveTimeline(updated)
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

      const updated: Timeline = {
        ...timeline,
        tracks: timeline.tracks.map((t) =>
          t.id === trackId ? { ...t, ...updates } : t
        ),
      }
      saveTimeline(updated)
    },
    [timeline, saveTimeline]
  )

  const handleTrackReorder = useCallback(
    (trackId: string, newIndex: number) => {
      if (!timeline) return

      const trackIndex = timeline.tracks.findIndex((t) => t.id === trackId)
      if (trackIndex === -1 || trackIndex === newIndex) return

      const newTracks = [...timeline.tracks]
      const [track] = newTracks.splice(trackIndex, 1)
      newTracks.splice(newIndex, 0, track)

      saveTimeline({ ...timeline, tracks: newTracks })
    },
    [timeline, saveTimeline]
  )

  const handleTrackDuplicate = useCallback(
    (trackId: string) => {
      if (!timeline) return

      const track = timeline.tracks.find((t) => t.id === trackId)
      if (!track) return

      const duplicated: Track = {
        ...track,
        id: crypto.randomUUID(),
        name: `${track.name} (Copy)`,
        events: track.events.map((e) => ({ ...e, id: crypto.randomUUID() })),
        keyframes: track.keyframes.map((k) => ({
          ...k,
          id: crypto.randomUUID(),
        })),
      }

      const updated: Timeline = {
        ...timeline,
        tracks: [...timeline.tracks, duplicated],
      }
      saveTimeline(updated)
    },
    [timeline, saveTimeline]
  )

  // Selection and viewport handlers
  const handleSelectionChange = useCallback(
    (updates: Partial<TimelineSelection>) => {
      setSelection((prev) => ({ ...prev, ...updates }))
    },
    []
  )

  const handleViewportChange = useCallback(
    (updates: Partial<TimelineViewport>) => {
      setViewport((prev) => ({ ...prev, ...updates }))
    },
    []
  )

  const handleSnapSettingsChange = useCallback(
    (updates: Partial<TimelineSnapSettings>) => {
      setSnapSettings((prev) => ({ ...prev, ...updates }))
    },
    []
  )

  // Helper to update an event in the timeline
  const updateEvent = useCallback(
    (trackId: string, eventId: string, updates: Record<string, unknown>) => {
      if (!timeline) return
      const updated: Timeline = {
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

  // Helper to update a keyframe in the timeline
  const updateKeyframe = useCallback(
    (trackId: string, keyframeId: string, updates: Record<string, unknown>) => {
      if (!timeline) return
      const updated: Timeline = {
        ...timeline,
        tracks: timeline.tracks.map((t) =>
          t.id === trackId
            ? {
                ...t,
                keyframes: t.keyframes.map((k) =>
                  k.id === keyframeId ? { ...k, ...updates } : k
                ),
              }
            : t
        ),
      }
      saveTimeline(updated)
    },
    [timeline, saveTimeline]
  )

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

  const handleKeyframeClick = useCallback(
    (trackId: string, keyframeId: string) => {
      setSelection({
        trackIds: [trackId],
        eventIds: [],
        keyframeIds: [keyframeId],
      })
    },
    []
  )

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

      // Create event based on track type
      const eventType = track.type === 'spawn' ? 'spawn' :
                        track.type === 'pattern' ? 'pattern' :
                        track.type === 'audio' ? 'audio' :
                        track.type === 'vfx' ? 'vfx' :
                        track.type === 'camera' ? 'camera' :
                        track.type === 'script' ? 'script' : 'generic'

      const newEvent: TimelineEvent = {
        id: crypto.randomUUID(),
        type: eventType,
        time: Math.round(time), // Round to nearest ms
        duration: 1000, // Default 1 second duration
        data: {},
        enabled: true,
      }

      const updatedTracks = timeline.tracks.map((t) =>
        t.id === trackId
          ? { ...t, events: [...t.events, newEvent].sort((a, b) => a.time - b.time) }
          : t
      )

      saveTimeline({ ...timeline, tracks: updatedTracks })

      // Select the new event
      setSelection({
        trackIds: [trackId],
        eventIds: [newEvent.id],
        keyframeIds: [],
      })
    },
    [timeline, saveTimeline]
  )

  // Title editing
  const handleTitleChange = useCallback(
    (name: string) => {
      if (!timeline) return
      saveTimeline({ ...timeline, name })
      setIsEditingTitle(false)
    },
    [timeline, saveTimeline]
  )

  // Duration editing
  const handleDurationChange = useCallback(
    (duration: number) => {
      if (!timeline) return
      saveTimeline({
        ...timeline,
        duration,
        loopEnd: Math.min(timeline.loopEnd, duration),
      })
    },
    [timeline, saveTimeline]
  )

  // Add marker
  const handleAddMarker = useCallback(() => {
    if (!timeline) return

    const marker: TimelineMarker = {
      id: crypto.randomUUID(),
      time: playbackState.currentTime,
      label: `Marker ${timeline.markers.length + 1}`,
      color: '#89b4fa',
    }

    saveTimeline({ ...timeline, markers: [...timeline.markers, marker] })
  }, [timeline, playbackState.currentTime, saveTimeline])

  // Create new timeline
  const handleNewTimeline = useCallback(() => {
    const newTimeline = createDefaultTimeline()
    setTimeline(newTimeline)
    setPlaybackState(createDefaultPlaybackState())
    setSelection(createDefaultSelection())
    setViewport(createDefaultViewport())
  }, [])

  if (!timeline) {
    return (
      <div style={styles.emptyState}>
        <p>No timeline loaded.</p>
        <button
          style={{ ...styles.button, ...styles.primaryButton }}
          onClick={handleNewTimeline}
        >
          Create New Timeline
        </button>
      </div>
    )
  }

  // Get selected track for properties panel
  const selectedTrack =
    selection.trackIds.length === 1
      ? timeline.tracks.find((t) => t.id === selection.trackIds[0])
      : null

  const selectedEvent =
    selection.eventIds.length === 1 && selectedTrack
      ? selectedTrack.events.find((e) => e.id === selection.eventIds[0])
      : null

  const selectedKeyframe =
    selection.keyframeIds.length === 1 && selectedTrack
      ? selectedTrack.keyframes.find((k) => k.id === selection.keyframeIds[0])
      : null

  return (
    <div style={styles.container} data-testid="timeline-editor">
      {/* Header */}
      <div style={styles.header}>
        <div style={styles.headerLeft}>
          {isEditingTitle ? (
            <input
              style={styles.titleInput}
              defaultValue={timeline.name}
              autoFocus
              onBlur={(e) => handleTitleChange(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  handleTitleChange(e.currentTarget.value)
                } else if (e.key === 'Escape') {
                  setIsEditingTitle(false)
                }
              }}
            />
          ) : (
            <h2
              style={styles.title}
              onClick={() => setIsEditingTitle(true)}
              title="Click to edit name"
            >
              {timeline.name}
            </h2>
          )}
          <span style={styles.durationLabel}>
            Duration: {(timeline.duration / 1000).toFixed(1)}s
          </span>
          {/* Level selector */}
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
            }}
          >
            <select
              data-testid="level-selector"
              style={{
                backgroundColor: '#1e1e2e',
                border: '1px solid #313244',
                borderRadius: '4px',
                color: '#cdd6f4',
                padding: '4px 8px',
                fontSize: '12px',
                cursor: 'pointer',
              }}
              value=""
              onChange={(e) => {
                if (e.target.value) {
                  handleAssignToLevel(e.target.value)
                }
              }}
            >
              <option value="">+ Assign to Level</option>
              {allLevels
                .filter((l) => l.config.timelineId !== timeline?.id)
                .map((level) => (
                  <option key={level.id} value={level.id}>
                    {level.name}
                  </option>
                ))}
            </select>
            {associatedLevels.map((level) => (
              <span
                key={level.id}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '4px',
                  padding: '4px 8px',
                  backgroundColor: '#89b4fa20',
                  borderRadius: '4px',
                  fontSize: '12px',
                  color: '#89b4fa',
                }}
                title={`Click × to unassign from ${level.name}`}
              >
                🎮 {level.name}
                <button
                  data-testid={`unassign-level-${level.id}`}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: '#f38ba8',
                    cursor: 'pointer',
                    padding: '0 2px',
                    fontSize: '14px',
                    lineHeight: 1,
                  }}
                  onClick={() => handleUnassignFromLevel(level.id)}
                >
                  ×
                </button>
              </span>
            ))}
          </div>
        </div>
        <div style={styles.headerRight}>
          <button
            data-testid="add-marker-button"
            style={styles.button}
            onClick={handleAddMarker}
          >
            + Marker
          </button>
          <button
            data-testid="toggle-properties-button"
            style={styles.button}
            onClick={() => setShowProperties(!showProperties)}
          >
            {showProperties ? 'Hide' : 'Show'} Properties
          </button>
        </div>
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
      <div style={styles.mainContent}>
        {/* Track List */}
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
        {showProperties && (
          <div style={styles.propertiesPanel}>
            {selectedTrack ? (
              <>
                <div style={styles.propertySection}>
                  <div style={styles.propertyTitle}>Track Properties</div>
                  <div style={styles.propertyRow}>
                    <span style={styles.propertyLabel}>Name:</span>
                    <input
                      style={styles.propertyInput}
                      value={selectedTrack.name}
                      onChange={(e) =>
                        handleTrackUpdate(selectedTrack.id, {
                          name: e.target.value,
                        })
                      }
                    />
                  </div>
                  <div style={styles.propertyRow}>
                    <span style={styles.propertyLabel}>Color:</span>
                    <input
                      type="color"
                      style={{ ...styles.propertyInput, padding: '0' }}
                      value={selectedTrack.color}
                      onChange={(e) =>
                        handleTrackUpdate(selectedTrack.id, {
                          color: e.target.value,
                        })
                      }
                    />
                  </div>
                </div>

                {selectedEvent && (
                  <div style={styles.propertySection}>
                    <div style={styles.propertyTitle}>Event Properties</div>
                    <div style={styles.propertyRow}>
                      <span style={styles.propertyLabel}>Time:</span>
                      <input
                        type="number"
                        style={styles.propertyInput}
                        value={selectedEvent.time}
                        onChange={(e) => {
                          updateEvent(
                            selectedTrack.id,
                            selectedEvent.id,
                            { time: parseInt(e.target.value, 10) }
                          )
                        }}
                      />
                    </div>
                    <div style={styles.propertyRow}>
                      <span style={styles.propertyLabel}>Duration:</span>
                      <input
                        type="number"
                        style={styles.propertyInput}
                        value={selectedEvent.duration}
                        onChange={(e) => {
                          updateEvent(
                            selectedTrack.id,
                            selectedEvent.id,
                            { duration: parseInt(e.target.value, 10) }
                          )
                        }}
                      />
                    </div>
                    <div style={styles.propertyRow}>
                      <span style={styles.propertyLabel}>Label:</span>
                      <input
                        style={styles.propertyInput}
                        value={selectedEvent.label || ''}
                        onChange={(e) => {
                          updateEvent(
                            selectedTrack.id,
                            selectedEvent.id,
                            { label: e.target.value }
                          )
                        }}
                      />
                    </div>

                    {/* Type-specific event panels */}
                    {selectedTrack.type === 'spawn' && (
                      <div style={{ marginTop: '16px' }}>
                        <SpawnEventPanel
                          projectId={projectId}
                          event={selectedEvent}
                          spawnPoints={
                            associatedLevels.length > 0
                              ? associatedLevels[0].config.spawnPoints.map((sp) => ({
                                  id: sp.id,
                                  name: sp.name,
                                  x: sp.x,
                                  y: sp.y,
                                }))
                              : []
                          }
                          onEventChange={(updates) =>
                            updateEvent(selectedTrack.id, selectedEvent.id, updates)
                          }
                        />
                      </div>
                    )}
                  </div>
                )}

                {selectedKeyframe && (
                  <div style={styles.propertySection}>
                    <div style={styles.propertyTitle}>Keyframe Properties</div>
                    <div style={styles.propertyRow}>
                      <span style={styles.propertyLabel}>Time:</span>
                      <input
                        type="number"
                        style={styles.propertyInput}
                        value={selectedKeyframe.time}
                        onChange={(e) => {
                          updateKeyframe(
                            selectedTrack.id,
                            selectedKeyframe.id,
                            { time: parseInt(e.target.value, 10) }
                          )
                        }}
                      />
                    </div>
                    <div style={styles.propertyRow}>
                      <span style={styles.propertyLabel}>Easing:</span>
                      <select
                        style={styles.propertyInput}
                        value={selectedKeyframe.easing}
                        onChange={(e) => {
                          updateKeyframe(
                            selectedTrack.id,
                            selectedKeyframe.id,
                            { easing: e.target.value as typeof selectedKeyframe.easing }
                          )
                        }}
                      >
                        <option value="linear">Linear</option>
                        <option value="easeIn">Ease In</option>
                        <option value="easeOut">Ease Out</option>
                        <option value="easeInOut">Ease In/Out</option>
                        <option value="easeInQuad">Ease In Quad</option>
                        <option value="easeOutQuad">Ease Out Quad</option>
                        <option value="easeInOutQuad">Ease In/Out Quad</option>
                        <option value="easeInCubic">Ease In Cubic</option>
                        <option value="easeOutCubic">Ease Out Cubic</option>
                        <option value="easeInOutCubic">Ease In/Out Cubic</option>
                        <option value="easeInElastic">Ease In Elastic</option>
                        <option value="easeOutElastic">Ease Out Elastic</option>
                        <option value="easeInOutElastic">Ease In/Out Elastic</option>
                        <option value="easeInBounce">Ease In Bounce</option>
                        <option value="easeOutBounce">Ease Out Bounce</option>
                      </select>
                    </div>
                  </div>
                )}
              </>
            ) : (
              <div
                style={{
                  color: '#6c7086',
                  fontSize: '12px',
                  textAlign: 'center',
                  paddingTop: '20px',
                }}
              >
                Select a track, event, or keyframe to view properties.
              </div>
            )}

            {/* Timeline Settings */}
            <div style={{ ...styles.propertySection, marginTop: '24px' }}>
              <div style={styles.propertyTitle}>Timeline Settings</div>
              <div style={styles.propertyRow}>
                <span style={styles.propertyLabel}>Duration:</span>
                <input
                  type="number"
                  style={styles.propertyInput}
                  value={timeline.duration}
                  onChange={(e) =>
                    handleDurationChange(parseInt(e.target.value, 10))
                  }
                />
              </div>
              <div style={styles.propertyRow}>
                <span style={styles.propertyLabel}>FPS:</span>
                <input
                  type="number"
                  style={styles.propertyInput}
                  value={timeline.fps}
                  onChange={(e) =>
                    saveTimeline({
                      ...timeline,
                      fps: parseInt(e.target.value, 10),
                    })
                  }
                />
              </div>
              <div style={styles.propertyRow}>
                <span style={styles.propertyLabel}>Loop:</span>
                <input
                  type="checkbox"
                  checked={timeline.loop}
                  onChange={(e) =>
                    saveTimeline({ ...timeline, loop: e.target.checked })
                  }
                />
              </div>
              {timeline.loop && (
                <>
                  <div style={styles.propertyRow}>
                    <span style={styles.propertyLabel}>Loop Start:</span>
                    <input
                      type="number"
                      style={styles.propertyInput}
                      value={timeline.loopStart}
                      onChange={(e) =>
                        saveTimeline({
                          ...timeline,
                          loopStart: parseInt(e.target.value, 10),
                        })
                      }
                    />
                  </div>
                  <div style={styles.propertyRow}>
                    <span style={styles.propertyLabel}>Loop End:</span>
                    <input
                      type="number"
                      style={styles.propertyInput}
                      value={timeline.loopEnd}
                      onChange={(e) =>
                        saveTimeline({
                          ...timeline,
                          loopEnd: parseInt(e.target.value, 10),
                        })
                      }
                    />
                  </div>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default TimelineEditor
