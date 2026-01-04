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
import { TimelineService } from '../services/TimelineService'
import {
  createDefaultTimeline,
  createDefaultPlaybackState,
  createDefaultSelection,
  createDefaultViewport,
  createDefaultSnapSettings,
  type Timeline,
  type Track,
  type TrackType,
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

      const updated = TimelineService.addTrack(
        timeline,
        TimelineService.createTrack(name, type)
      )
      saveTimeline(updated)
    },
    [timeline, saveTimeline]
  )

  const handleTrackRemove = useCallback(
    (trackId: string) => {
      if (!timeline) return

      const updated = TimelineService.removeTrack(timeline, trackId)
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

      const updated = TimelineService.updateTrack(timeline, trackId, updates)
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

      const updated = TimelineService.addTrack(timeline, duplicated)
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
    <div style={styles.container}>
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
        </div>
        <div style={styles.headerRight}>
          <button style={styles.button} onClick={handleAddMarker}>
            + Marker
          </button>
          <button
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
                          const updated = TimelineService.updateEvent(
                            timeline,
                            selectedTrack.id,
                            selectedEvent.id,
                            { time: parseInt(e.target.value, 10) }
                          )
                          saveTimeline(updated)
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
                          const updated = TimelineService.updateEvent(
                            timeline,
                            selectedTrack.id,
                            selectedEvent.id,
                            { duration: parseInt(e.target.value, 10) }
                          )
                          saveTimeline(updated)
                        }}
                      />
                    </div>
                    <div style={styles.propertyRow}>
                      <span style={styles.propertyLabel}>Label:</span>
                      <input
                        style={styles.propertyInput}
                        value={selectedEvent.label || ''}
                        onChange={(e) => {
                          const updated = TimelineService.updateEvent(
                            timeline,
                            selectedTrack.id,
                            selectedEvent.id,
                            { label: e.target.value }
                          )
                          saveTimeline(updated)
                        }}
                      />
                    </div>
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
                          const updated = TimelineService.updateKeyframe(
                            timeline,
                            selectedTrack.id,
                            selectedKeyframe.id,
                            { time: parseInt(e.target.value, 10) }
                          )
                          saveTimeline(updated)
                        }}
                      />
                    </div>
                    <div style={styles.propertyRow}>
                      <span style={styles.propertyLabel}>Easing:</span>
                      <select
                        style={styles.propertyInput}
                        value={selectedKeyframe.easing}
                        onChange={(e) => {
                          const updated = TimelineService.updateKeyframe(
                            timeline,
                            selectedTrack.id,
                            selectedKeyframe.id,
                            { easing: e.target.value as typeof selectedKeyframe.easing }
                          )
                          saveTimeline(updated)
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
