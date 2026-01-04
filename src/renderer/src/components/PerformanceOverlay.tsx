/**
 * Performance overlay component for displaying real-time performance metrics.
 *
 * @module components/PerformanceOverlay
 */

import { useState, useEffect, useRef, type CSSProperties } from 'react'
import type { PreviewStats } from '../types/preview'

/**
 * Props for the PerformanceOverlay component.
 */
export interface PerformanceOverlayProps {
  stats: PreviewStats
  visible?: boolean
  position?: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right'
  showGraph?: boolean
}

const colors = {
  background: 'rgba(17, 17, 27, 0.85)',
  text: '#cdd6f4',
  subtext: '#a6adc8',
  green: '#a6e3a1',
  yellow: '#f9e2af',
  red: '#f38ba8',
  blue: '#89b4fa',
  surface: '#313244',
}

const styles: Record<string, CSSProperties> = {
  container: {
    position: 'absolute',
    padding: '10px 14px',
    backgroundColor: colors.background,
    borderRadius: '8px',
    fontFamily: 'monospace',
    fontSize: '11px',
    color: colors.text,
    pointerEvents: 'none',
    zIndex: 100,
    minWidth: '140px',
  },
  title: {
    fontSize: '10px',
    fontWeight: 600,
    color: colors.subtext,
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
    marginBottom: '8px',
    borderBottom: `1px solid ${colors.surface}`,
    paddingBottom: '6px',
  },
  row: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '4px',
  },
  label: {
    color: colors.subtext,
  },
  value: {
    fontWeight: 600,
    textAlign: 'right',
  },
  graphContainer: {
    marginTop: '8px',
    paddingTop: '8px',
    borderTop: `1px solid ${colors.surface}`,
  },
  graphLabel: {
    fontSize: '10px',
    color: colors.subtext,
    marginBottom: '4px',
  },
  graph: {
    height: '30px',
    backgroundColor: colors.surface,
    borderRadius: '4px',
    overflow: 'hidden',
    display: 'flex',
    alignItems: 'flex-end',
    padding: '2px',
    gap: '1px',
  },
  graphBar: {
    width: '3px',
    backgroundColor: colors.green,
    borderRadius: '1px',
    transition: 'height 0.1s ease',
  },
  warning: {
    marginTop: '8px',
    padding: '6px 8px',
    backgroundColor: 'rgba(249, 226, 175, 0.1)',
    borderRadius: '4px',
    fontSize: '10px',
    color: colors.yellow,
    display: 'flex',
    alignItems: 'center',
    gap: '4px',
  },
}

const POSITION_STYLES: Record<string, CSSProperties> = {
  'top-left': { top: '10px', left: '10px' },
  'top-right': { top: '10px', right: '10px' },
  'bottom-left': { bottom: '10px', left: '10px' },
  'bottom-right': { bottom: '10px', right: '10px' },
}

/**
 * Returns the color based on FPS value.
 */
function getFpsColor(fps: number): string {
  if (fps >= 55) return colors.green
  if (fps >= 30) return colors.yellow
  return colors.red
}

/**
 * Returns the color based on frame time.
 */
function getFrameTimeColor(frameTime: number): string {
  if (frameTime <= 17) return colors.green
  if (frameTime <= 33) return colors.yellow
  return colors.red
}

const MAX_HISTORY_LENGTH = 30

export function PerformanceOverlay({
  stats,
  visible = true,
  position = 'top-right',
  showGraph = true,
}: PerformanceOverlayProps) {
  const [fpsHistory, setFpsHistory] = useState<number[]>([])
  const prevFpsRef = useRef(stats.fps)

  // Track FPS history for graph
  useEffect(() => {
    if (stats.fps !== prevFpsRef.current) {
      setFpsHistory((prev) => {
        const newHistory = [...prev, stats.fps]
        if (newHistory.length > MAX_HISTORY_LENGTH) {
          newHistory.shift()
        }
        return newHistory
      })
      prevFpsRef.current = stats.fps
    }
  }, [stats.fps])

  if (!visible) return null

  const hasPerformanceIssue = stats.fps < 30 || stats.frameTime > 33

  return (
    <div
      data-testid="performance-overlay"
      style={{
        ...styles.container,
        ...POSITION_STYLES[position],
      }}
    >
      <div style={styles.title}>Performance</div>

      <div style={styles.row}>
        <span style={styles.label}>FPS</span>
        <span style={{ ...styles.value, color: getFpsColor(stats.fps) }}>
          {stats.fps.toFixed(0)}
        </span>
      </div>

      <div style={styles.row}>
        <span style={styles.label}>Frame Time</span>
        <span style={{ ...styles.value, color: getFrameTimeColor(stats.frameTime) }}>
          {stats.frameTime.toFixed(1)}ms
        </span>
      </div>

      <div style={styles.row}>
        <span style={styles.label}>Bullets</span>
        <span style={styles.value}>{stats.bulletsOnScreen}</span>
      </div>

      <div style={styles.row}>
        <span style={styles.label}>Peak</span>
        <span style={styles.value}>{stats.peakBullets}</span>
      </div>

      <div style={styles.row}>
        <span style={styles.label}>Enemies</span>
        <span style={styles.value}>{stats.enemiesSpawned - stats.enemiesDestroyed}</span>
      </div>

      <div style={styles.row}>
        <span style={styles.label}>Total Spawned</span>
        <span style={styles.value}>{stats.bulletsSpawned}</span>
      </div>

      <div style={styles.row}>
        <span style={styles.label}>Graze</span>
        <span style={{ ...styles.value, color: colors.blue }}>{stats.totalGraze}</span>
      </div>

      <div style={styles.row}>
        <span style={styles.label}>Deaths</span>
        <span style={{ ...styles.value, color: stats.playerDeaths > 0 ? colors.red : colors.text }}>
          {stats.playerDeaths}
        </span>
      </div>

      {showGraph && fpsHistory.length > 0 && (
        <div style={styles.graphContainer}>
          <div style={styles.graphLabel}>FPS History</div>
          <div style={styles.graph}>
            {fpsHistory.map((fps, index) => (
              <div
                key={index}
                style={{
                  ...styles.graphBar,
                  height: `${Math.min(100, (fps / 60) * 100)}%`,
                  backgroundColor: getFpsColor(fps),
                }}
              />
            ))}
          </div>
        </div>
      )}

      {hasPerformanceIssue && (
        <div style={styles.warning}>
          ⚠️ Performance issue detected
        </div>
      )}
    </div>
  )
}

export default PerformanceOverlay
