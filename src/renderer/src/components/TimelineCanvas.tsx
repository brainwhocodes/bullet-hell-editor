/**
 * Timeline canvas component.
 *
 * Renders the timeline tracks, events, keyframes, and markers.
 *
 * @module components/TimelineCanvas
 */

import { useRef, useEffect, useCallback, type CSSProperties } from 'react'
import type {
  Timeline,
  Track,
  TimelineEvent,
  Keyframe,
  TimelineMarker,
  TimelineViewport,
  TimelineSelection,
  TimelinePlaybackState,
} from '../types/timeline'
import { TRACK_TYPE_INFO } from '../types/timeline'

export interface TimelineCanvasProps {
  timeline: Timeline
  viewport: TimelineViewport
  selection: TimelineSelection
  playbackState: TimelinePlaybackState
  onViewportChange: (viewport: Partial<TimelineViewport>) => void
  onSelectionChange: (selection: Partial<TimelineSelection>) => void
  onEventClick?: (trackId: string, eventId: string) => void
  onEventDoubleClick?: (trackId: string, eventId: string) => void
  onKeyframeClick?: (trackId: string, keyframeId: string) => void
  onMarkerClick?: (markerId: string) => void
  onTimeClick?: (time: number) => void
  onEventMove?: (trackId: string, eventId: string, newTime: number) => void
  onKeyframeMove?: (trackId: string, keyframeId: string, newTime: number) => void
  onAddEvent?: (trackId: string, time: number) => void
  onAddKeyframe?: (trackId: string, time: number) => void
}

const styles: Record<string, CSSProperties> = {
  container: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    backgroundColor: '#1e1e2e',
    overflow: 'hidden',
  },
  ruler: {
    height: '32px',
    backgroundColor: '#181825',
    borderBottom: '1px solid #313244',
    position: 'relative',
    overflow: 'hidden',
  },
  rulerCanvas: {
    width: '100%',
    height: '100%',
  },
  tracksContainer: {
    flex: 1,
    overflow: 'auto',
    position: 'relative',
  },
  tracksCanvas: {
    minWidth: '100%',
    minHeight: '100%',
  },
  playhead: {
    position: 'absolute',
    top: 0,
    width: '2px',
    backgroundColor: '#f38ba8',
    zIndex: 10,
    pointerEvents: 'none',
  },
  playheadHandle: {
    position: 'absolute',
    top: '-8px',
    left: '-6px',
    width: '14px',
    height: '14px',
    backgroundColor: '#f38ba8',
    borderRadius: '2px',
    transform: 'rotate(45deg)',
  },
}

const TRACK_HEIGHT = 40
const RULER_HEIGHT = 32

export function TimelineCanvas({
  timeline,
  viewport,
  selection,
  playbackState,
  onViewportChange,
  onSelectionChange,
  onEventClick,
  onEventDoubleClick,
  onKeyframeClick,
  onMarkerClick,
  onTimeClick,
  onEventMove,
  onKeyframeMove,
  onAddEvent,
  onAddKeyframe,
}: TimelineCanvasProps) {
  const rulerRef = useRef<HTMLCanvasElement>(null)
  const tracksRef = useRef<HTMLCanvasElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)

  // Convert time to x position
  const timeToX = useCallback(
    (time: number) => {
      return (time - viewport.startTime) * viewport.scale
    },
    [viewport.startTime, viewport.scale]
  )

  // Convert x position to time
  const xToTime = useCallback(
    (x: number) => {
      return x / viewport.scale + viewport.startTime
    },
    [viewport.startTime, viewport.scale]
  )

  // Draw the ruler
  const drawRuler = useCallback(() => {
    const canvas = rulerRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const { width, height } = canvas.getBoundingClientRect()
    canvas.width = width * window.devicePixelRatio
    canvas.height = height * window.devicePixelRatio
    ctx.scale(window.devicePixelRatio, window.devicePixelRatio)

    // Clear
    ctx.fillStyle = '#181825'
    ctx.fillRect(0, 0, width, height)

    // Calculate tick intervals based on zoom
    const msPerPixel = 1 / viewport.scale
    let tickInterval = 100 // ms
    if (msPerPixel > 50) tickInterval = 1000
    else if (msPerPixel > 20) tickInterval = 500
    else if (msPerPixel > 10) tickInterval = 200
    else if (msPerPixel > 5) tickInterval = 100
    else if (msPerPixel > 2) tickInterval = 50
    else tickInterval = 10

    const majorTickInterval = tickInterval * 5

    // Draw ticks
    const startTick = Math.floor(viewport.startTime / tickInterval) * tickInterval
    const endTick = Math.ceil(viewport.endTime / tickInterval) * tickInterval

    for (let time = startTick; time <= endTick; time += tickInterval) {
      const x = timeToX(time)
      if (x < 0 || x > width) continue

      const isMajor = time % majorTickInterval === 0

      ctx.beginPath()
      ctx.strokeStyle = isMajor ? '#6c7086' : '#45475a'
      ctx.lineWidth = 1
      ctx.moveTo(x, isMajor ? 0 : height * 0.6)
      ctx.lineTo(x, height)
      ctx.stroke()

      if (isMajor) {
        ctx.fillStyle = '#a6adc8'
        ctx.font = '10px sans-serif'
        ctx.textAlign = 'center'
        ctx.fillText(formatTime(time), x, 12)
      }
    }

    // Draw markers
    for (const marker of timeline.markers) {
      const x = timeToX(marker.time)
      if (x < 0 || x > width) continue

      // Draw marker triangle at top
      ctx.beginPath()
      ctx.fillStyle = marker.color
      ctx.moveTo(x - 6, 0)
      ctx.lineTo(x + 6, 0)
      ctx.lineTo(x, 12)
      ctx.closePath()
      ctx.fill()

      // Draw vertical line extending down
      ctx.beginPath()
      ctx.strokeStyle = marker.color
      ctx.lineWidth = 2
      ctx.setLineDash([4, 4])
      ctx.moveTo(x, 12)
      ctx.lineTo(x, height)
      ctx.stroke()
      ctx.setLineDash([])
    }

    // Draw playhead position
    const playheadX = timeToX(playbackState.currentTime)
    if (playheadX >= 0 && playheadX <= width) {
      ctx.fillStyle = '#f38ba8'
      ctx.beginPath()
      ctx.moveTo(playheadX - 6, 0)
      ctx.lineTo(playheadX + 6, 0)
      ctx.lineTo(playheadX, 10)
      ctx.closePath()
      ctx.fill()
    }
  }, [timeline.markers, viewport, playbackState.currentTime, timeToX])

  // Draw the tracks
  const drawTracks = useCallback(() => {
    const canvas = tracksRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const container = containerRef.current
    if (!container) return

    const { width } = container.getBoundingClientRect()
    const height = Math.max(timeline.tracks.length * TRACK_HEIGHT, container.clientHeight)

    canvas.width = width * window.devicePixelRatio
    canvas.height = height * window.devicePixelRatio
    canvas.style.width = `${width}px`
    canvas.style.height = `${height}px`
    ctx.scale(window.devicePixelRatio, window.devicePixelRatio)

    // Clear
    ctx.fillStyle = '#1e1e2e'
    ctx.fillRect(0, 0, width, height)

    // Draw track backgrounds
    timeline.tracks.forEach((track, index) => {
      const y = index * TRACK_HEIGHT

      // Track background
      ctx.fillStyle = index % 2 === 0 ? '#1e1e2e' : '#181825'
      ctx.fillRect(0, y, width, TRACK_HEIGHT)

      // Track border
      ctx.strokeStyle = '#313244'
      ctx.beginPath()
      ctx.moveTo(0, y + TRACK_HEIGHT)
      ctx.lineTo(width, y + TRACK_HEIGHT)
      ctx.stroke()

      // Draw events
      if (!track.muted) {
        for (const event of track.events) {
          if (!event.enabled) continue
          drawEvent(ctx, track, event, y, selection.eventIds.includes(event.id))
        }
      }

      // Draw keyframes
      for (const keyframe of track.keyframes) {
        drawKeyframe(ctx, track, keyframe, y, selection.keyframeIds.includes(keyframe.id))
      }

      // Muted overlay
      if (track.muted) {
        ctx.fillStyle = 'rgba(0, 0, 0, 0.5)'
        ctx.fillRect(0, y, width, TRACK_HEIGHT)
      }
    })

    // Draw vertical grid lines
    const msPerPixel = 1 / viewport.scale
    let gridInterval = 1000
    if (msPerPixel < 5) gridInterval = 100

    ctx.strokeStyle = '#313244'
    ctx.lineWidth = 1
    const startGrid = Math.floor(viewport.startTime / gridInterval) * gridInterval
    for (let time = startGrid; time <= viewport.endTime; time += gridInterval) {
      const x = timeToX(time)
      if (x < 0 || x > width) continue

      ctx.beginPath()
      ctx.moveTo(x, 0)
      ctx.lineTo(x, height)
      ctx.stroke()
    }

    // Draw playhead
    const playheadX = timeToX(playbackState.currentTime)
    if (playheadX >= 0 && playheadX <= width) {
      ctx.strokeStyle = '#f38ba8'
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.moveTo(playheadX, 0)
      ctx.lineTo(playheadX, height)
      ctx.stroke()
    }
  }, [timeline.tracks, viewport, selection, playbackState.currentTime, timeToX])

  const drawEvent = (
    ctx: CanvasRenderingContext2D,
    track: Track,
    event: TimelineEvent,
    trackY: number,
    isSelected: boolean
  ) => {
    const x = timeToX(event.time)
    const eventWidth = Math.max(event.duration * viewport.scale, 20)
    const y = trackY + 4
    const height = TRACK_HEIGHT - 8

    // Event background
    ctx.fillStyle = isSelected ? '#89b4fa' : track.color
    ctx.fillRect(x, y, eventWidth, height)

    // Event border
    if (isSelected) {
      ctx.strokeStyle = '#cdd6f4'
      ctx.lineWidth = 2
      ctx.strokeRect(x, y, eventWidth, height)
    }

    // Event label
    if (eventWidth > 30) {
      ctx.fillStyle = '#1e1e2e'
      ctx.font = '10px sans-serif'
      ctx.textAlign = 'left'
      ctx.fillText(event.label || event.type, x + 4, y + height / 2 + 3, eventWidth - 8)
    }
  }

  const drawKeyframe = (
    ctx: CanvasRenderingContext2D,
    track: Track,
    keyframe: Keyframe,
    trackY: number,
    isSelected: boolean
  ) => {
    const x = timeToX(keyframe.time)
    const y = trackY + TRACK_HEIGHT / 2
    const size = isSelected ? 8 : 6

    ctx.save()
    ctx.translate(x, y)
    ctx.rotate(Math.PI / 4)

    ctx.fillStyle = isSelected ? '#89b4fa' : track.color
    ctx.fillRect(-size / 2, -size / 2, size, size)

    if (isSelected) {
      ctx.strokeStyle = '#cdd6f4'
      ctx.lineWidth = 2
      ctx.strokeRect(-size / 2, -size / 2, size, size)
    }

    ctx.restore()
  }

  // Handle mouse click on canvas
  const handleCanvasClick = useCallback(
    (e: React.MouseEvent<HTMLCanvasElement>) => {
      const canvas = tracksRef.current
      if (!canvas) return

      const rect = canvas.getBoundingClientRect()
      const x = e.clientX - rect.left
      const y = e.clientY - rect.top
      const time = xToTime(x)
      const trackIndex = Math.floor(y / TRACK_HEIGHT)

      if (trackIndex >= 0 && trackIndex < timeline.tracks.length) {
        const track = timeline.tracks[trackIndex]

        // Check for event click
        for (const event of track.events) {
          const eventX = timeToX(event.time)
          const eventWidth = Math.max(event.duration * viewport.scale, 20)

          if (x >= eventX && x <= eventX + eventWidth) {
            onEventClick?.(track.id, event.id)
            onSelectionChange({
              trackIds: [track.id],
              eventIds: [event.id],
              keyframeIds: [],
            })
            return
          }
        }

        // Check for keyframe click
        for (const keyframe of track.keyframes) {
          const kfX = timeToX(keyframe.time)

          if (Math.abs(x - kfX) <= 8) {
            onKeyframeClick?.(track.id, keyframe.id)
            onSelectionChange({
              trackIds: [track.id],
              eventIds: [],
              keyframeIds: [keyframe.id],
            })
            return
          }
        }
      }

      // Click on empty space - select track and update playhead
      if (trackIndex >= 0 && trackIndex < timeline.tracks.length) {
        const track = timeline.tracks[trackIndex]
        onSelectionChange({
          trackIds: [track.id],
          eventIds: [],
          keyframeIds: [],
        })
      } else {
        onSelectionChange({
          trackIds: [],
          eventIds: [],
          keyframeIds: [],
        })
      }
      onTimeClick?.(time)
    },
    [timeline.tracks, viewport, timeToX, xToTime, onEventClick, onKeyframeClick, onTimeClick, onSelectionChange]
  )

  // Handle double-click to add event
  const handleCanvasDoubleClick = useCallback(
    (e: React.MouseEvent<HTMLCanvasElement>) => {
      const canvas = tracksRef.current
      if (!canvas) return

      const rect = canvas.getBoundingClientRect()
      const x = e.clientX - rect.left
      const y = e.clientY - rect.top
      const time = Math.max(0, xToTime(x))
      const trackIndex = Math.floor(y / TRACK_HEIGHT)

      if (trackIndex >= 0 && trackIndex < timeline.tracks.length) {
        const track = timeline.tracks[trackIndex]

        // Check if clicking on existing event (don't add new one)
        for (const event of track.events) {
          const eventX = timeToX(event.time)
          const eventWidth = Math.max(event.duration * viewport.scale, 20)
          if (x >= eventX && x <= eventX + eventWidth) {
            onEventDoubleClick?.(track.id, event.id)
            return
          }
        }

        // Check if clicking near existing keyframe
        for (const keyframe of track.keyframes) {
          const kfX = timeToX(keyframe.time)
          if (Math.abs(x - kfX) <= 8) {
            return // Don't add event on keyframe
          }
        }

        // Add new event at this position
        onAddEvent?.(track.id, time)
      }
    },
    [timeline.tracks, viewport, timeToX, xToTime, onEventDoubleClick, onAddEvent]
  )

  // Handle ruler click
  const handleRulerClick = useCallback(
    (e: React.MouseEvent<HTMLCanvasElement>) => {
      const canvas = rulerRef.current
      if (!canvas) return

      const rect = canvas.getBoundingClientRect()
      const x = e.clientX - rect.left
      const time = xToTime(x)

      // Check for marker click
      for (const marker of timeline.markers) {
        const markerX = timeToX(marker.time)
        if (Math.abs(x - markerX) <= 8) {
          onMarkerClick?.(marker.id)
          return
        }
      }

      onTimeClick?.(Math.max(0, time))
    },
    [timeline.markers, timeToX, xToTime, onMarkerClick, onTimeClick]
  )

  // Handle wheel for zooming
  const handleWheel = useCallback(
    (e: React.WheelEvent) => {
      e.preventDefault()

      if (e.ctrlKey || e.metaKey) {
        // Zoom
        const zoomFactor = e.deltaY > 0 ? 0.9 : 1.1
        const newScale = Math.max(0.01, Math.min(1, viewport.scale * zoomFactor))

        // Zoom centered on mouse position
        const canvas = tracksRef.current
        if (canvas) {
          const rect = canvas.getBoundingClientRect()
          const mouseX = e.clientX - rect.left
          const mouseTime = xToTime(mouseX)

          const newStartTime = mouseTime - mouseX / newScale
          const newEndTime = newStartTime + canvas.clientWidth / newScale

          onViewportChange({
            scale: newScale,
            startTime: Math.max(0, newStartTime),
            endTime: newEndTime,
          })
        }
      } else {
        // Scroll horizontally
        const scrollAmount = e.deltaX || e.deltaY
        const timeScroll = scrollAmount / viewport.scale

        onViewportChange({
          startTime: Math.max(0, viewport.startTime + timeScroll),
          endTime: viewport.endTime + timeScroll,
        })
      }
    },
    [viewport, xToTime, onViewportChange]
  )

  // Redraw on changes
  useEffect(() => {
    drawRuler()
    drawTracks()
  }, [drawRuler, drawTracks])

  // Redraw on resize
  useEffect(() => {
    const handleResize = () => {
      drawRuler()
      drawTracks()
    }

    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [drawRuler, drawTracks])

  return (
    <div style={styles.container} onWheel={handleWheel} data-testid="timeline-canvas">
      <div style={styles.ruler}>
        <canvas
          ref={rulerRef}
          style={styles.rulerCanvas}
          onClick={handleRulerClick}
        />
      </div>
      <div ref={containerRef} style={styles.tracksContainer}>
        <canvas
          ref={tracksRef}
          style={styles.tracksCanvas}
          onClick={handleCanvasClick}
          onDoubleClick={handleCanvasDoubleClick}
        />
      </div>
    </div>
  )
}

function formatTime(ms: number): string {
  const seconds = Math.floor(ms / 1000)
  const minutes = Math.floor(seconds / 60)
  const remainingSeconds = seconds % 60
  const remainingMs = ms % 1000

  if (minutes > 0) {
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`
  }

  if (seconds > 0) {
    return `${seconds}.${Math.floor(remainingMs / 100)}`
  }

  return `${ms}ms`
}

export default TimelineCanvas
