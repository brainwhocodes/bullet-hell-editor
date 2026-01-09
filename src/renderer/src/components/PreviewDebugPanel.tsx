/**
 * Preview debug panel component.
 *
 * Displays detailed statistics and debug information during game preview,
 * including FPS, bullet counts, enemy counts, score, time, and player stats.
 *
 * @module components/PreviewDebugPanel
 */

import { type CSSProperties } from 'react'
import type { PreviewState, PreviewStats } from '../types/preview'
import { colors } from '../theme/colors'

/**
 * Props for the PreviewDebugPanel component.
 */
export interface PreviewDebugPanelProps {
  /** Current game preview state including player, enemies, bullets, score */
  state: PreviewState
  /** Performance and gameplay statistics */
  stats: PreviewStats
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
    color: colors.overlay0,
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
            <span style={styles.label}>Lives</span>
            <span style={{ ...styles.value, color: (player.lives ?? 0) > 1 ? colors.green : colors.red }}>
              {player.lives ?? 0}
            </span>
          </div>
          <div style={styles.row}>
            <span style={styles.label}>Bombs</span>
            <span style={{ ...styles.value, color: (player.bombs ?? 0) > 0 ? colors.blue : colors.overlay0 }}>
              {player.bombs ?? 0}
            </span>
          </div>
          <div style={styles.row}>
            <span style={styles.label}>Power</span>
            <span style={styles.value}>{player.power ?? 0}</span>
          </div>
          <div style={styles.row}>
            <span style={styles.label}>Graze</span>
            <span style={styles.value}>{state.grazeCount}</span>
          </div>
          {player.invulnerableTime && player.invulnerableTime > 0 && (
            <div style={styles.row}>
              <span style={styles.label}>Invuln</span>
              <span style={{ ...styles.value, color: colors.yellow }}>
                {(player.invulnerableTime / 1000).toFixed(1)}s
              </span>
            </div>
          )}
        </>
      )}
    </div>
  )
}

export default PreviewDebugPanel
