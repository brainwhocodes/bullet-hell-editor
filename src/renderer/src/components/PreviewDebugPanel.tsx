/**
 * Preview debug panel component.
 *
 * Displays detailed statistics and debug information.
 *
 * @module components/PreviewDebugPanel
 */

import { type CSSProperties } from 'react'
import type { PreviewState, PreviewStats } from '../types/preview'

export interface PreviewDebugPanelProps {
  state: PreviewState
  stats: PreviewStats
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
    padding: '8px',
    backgroundColor: colors.base,
    borderRadius: '6px',
    fontSize: '10px',
    fontFamily: 'monospace',
  },
  row: {
    display: 'flex',
    justifyContent: 'space-between',
    padding: '2px 0',
  },
  label: {
    color: colors.overlay,
  },
  value: {
    color: colors.text,
    fontWeight: 500,
  },
  healthBar: {
    height: '4px',
    backgroundColor: colors.surface0,
    borderRadius: '2px',
    overflow: 'hidden',
    marginTop: '4px',
  },
  healthFill: {
    height: '100%',
  },
}

function formatTime(ms: number): string {
  const seconds = Math.floor(ms / 1000)
  const minutes = Math.floor(seconds / 60)
  const remainingSeconds = seconds % 60
  return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`
}

export function PreviewDebugPanel({ state, stats }: PreviewDebugPanelProps) {
  const player = state.player
  const healthPercent = player ? (player.health / player.maxHealth) * 100 : 0

  return (
    <div data-testid="preview-debug-panel" style={styles.container}>
      <div style={styles.row}>
        <span style={styles.label}>FPS</span>
        <span style={{ ...styles.value, color: stats.fps >= 55 ? colors.green : stats.fps >= 30 ? colors.yellow : colors.red }}>
          {stats.fps}
        </span>
      </div>
      <div style={styles.row}>
        <span style={styles.label}>Bullets</span>
        <span style={styles.value}>{stats.bulletsOnScreen} / {stats.peakBullets} peak</span>
      </div>
      <div style={styles.row}>
        <span style={styles.label}>Enemies</span>
        <span style={styles.value}>{state.enemies.length}</span>
      </div>
      <div style={styles.row}>
        <span style={styles.label}>Score</span>
        <span style={styles.value}>{state.score.toLocaleString()}</span>
      </div>
      <div style={styles.row}>
        <span style={styles.label}>Time</span>
        <span style={styles.value}>{formatTime(state.elapsedTime)}</span>
      </div>
      {player && (
        <>
          <div style={styles.row}>
            <span style={styles.label}>HP</span>
            <span style={styles.value}>{player.health}/{player.maxHealth}</span>
          </div>
          <div style={styles.healthBar}>
            <div
              style={{
                ...styles.healthFill,
                width: `${healthPercent}%`,
                backgroundColor: healthPercent > 30 ? colors.green : colors.red,
              }}
            />
          </div>
        </>
      )}
    </div>
  )
}

export default PreviewDebugPanel
