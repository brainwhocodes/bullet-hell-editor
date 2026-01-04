/**
 * Debug toolbar component for GamePreview debug controls.
 *
 * @module components/DebugToolbar
 */

import { useState, type CSSProperties } from 'react'
import type { DebugOverlayOptions } from '../types/preview'

/**
 * Extended debug options for advanced visualization.
 */
export interface ExtendedDebugOptions extends DebugOverlayOptions {
  showHeatmap: boolean
  showTrajectories: boolean
  showSpawnPoints: boolean
  showGrid: boolean
  showFPS: boolean
  slowMotionOnHit: boolean
  highlightDangerZones: boolean
}

/**
 * Props for the DebugToolbar component.
 */
export interface DebugToolbarProps {
  options: ExtendedDebugOptions
  onOptionChange: (key: keyof ExtendedDebugOptions, value: boolean) => void
  isExpanded?: boolean
  onToggleExpanded?: () => void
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
  yellow: '#f9e2af',
  red: '#f38ba8',
}

const styles: Record<string, CSSProperties> = {
  container: {
    backgroundColor: colors.mantle,
    borderRadius: '8px',
    border: `1px solid ${colors.surface0}`,
    overflow: 'hidden',
  },
  header: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '10px 12px',
    backgroundColor: colors.surface0,
    cursor: 'pointer',
  },
  headerTitle: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    fontSize: '12px',
    fontWeight: 600,
    color: colors.text,
  },
  headerIcon: {
    fontSize: '14px',
  },
  expandIcon: {
    fontSize: '12px',
    color: colors.overlay,
    transition: 'transform 0.2s ease',
  },
  content: {
    padding: '12px',
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
  },
  section: {
    marginBottom: '8px',
  },
  sectionTitle: {
    fontSize: '10px',
    fontWeight: 600,
    color: colors.overlay,
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
    marginBottom: '8px',
  },
  optionRow: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '6px 0',
  },
  optionLabel: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    fontSize: '12px',
    color: colors.text,
  },
  optionIcon: {
    fontSize: '12px',
  },
  toggle: {
    position: 'relative',
    width: '36px',
    height: '18px',
    backgroundColor: colors.surface1,
    borderRadius: '9px',
    cursor: 'pointer',
    transition: 'background-color 0.15s ease',
  },
  toggleActive: {
    backgroundColor: colors.blue,
  },
  toggleKnob: {
    position: 'absolute',
    top: '2px',
    left: '2px',
    width: '14px',
    height: '14px',
    backgroundColor: colors.text,
    borderRadius: '50%',
    transition: 'transform 0.15s ease',
  },
  toggleKnobActive: {
    transform: 'translateX(18px)',
  },
  quickActions: {
    display: 'flex',
    gap: '6px',
    flexWrap: 'wrap',
    marginTop: '8px',
    paddingTop: '8px',
    borderTop: `1px solid ${colors.surface0}`,
  },
  quickButton: {
    padding: '4px 8px',
    backgroundColor: colors.surface0,
    border: 'none',
    borderRadius: '4px',
    color: colors.subtext,
    fontSize: '10px',
    fontWeight: 500,
    cursor: 'pointer',
    transition: 'all 0.15s ease',
  },
}

const DEBUG_OPTIONS: Array<{
  key: keyof ExtendedDebugOptions
  label: string
  icon: string
  category: 'visualization' | 'hitboxes' | 'performance'
}> = [
  { key: 'showHitboxes', label: 'Show Hitboxes', icon: '⭕', category: 'hitboxes' },
  { key: 'showBulletPaths', label: 'Bullet Paths', icon: '→', category: 'visualization' },
  { key: 'showTrajectories', label: 'Trajectories', icon: '〰️', category: 'visualization' },
  { key: 'showSpawnPoints', label: 'Spawn Points', icon: '📍', category: 'visualization' },
  { key: 'showGrid', label: 'Show Grid', icon: '▦', category: 'visualization' },
  { key: 'showVelocityVectors', label: 'Velocity Vectors', icon: '➡️', category: 'visualization' },
  { key: 'showCollisionBoxes', label: 'Collision Boxes', icon: '▢', category: 'hitboxes' },
  { key: 'showHeatmap', label: 'Bullet Heatmap', icon: '🔥', category: 'performance' },
  { key: 'showFPS', label: 'Show FPS', icon: '⚡', category: 'performance' },
  { key: 'highlightDangerZones', label: 'Danger Zones', icon: '⚠️', category: 'performance' },
  { key: 'slowMotionOnHit', label: 'Slow on Hit', icon: '🐌', category: 'performance' },
]

/**
 * Creates default extended debug options.
 */
export function createExtendedDebugOptions(): ExtendedDebugOptions {
  return {
    showHitboxes: false,
    showBulletPaths: false,
    showVelocityVectors: false,
    showSpawnPoints: false,
    showCollisionBoxes: false,
    showFrameRate: true,
    showEntityCount: true,
    showHeatmap: false,
    showTrajectories: false,
    showGrid: false,
    showFPS: true,
    slowMotionOnHit: false,
    highlightDangerZones: false,
  }
}

function Toggle({
  checked,
  onChange,
}: {
  checked: boolean
  onChange: () => void
}) {
  return (
    <div
      style={{
        ...styles.toggle,
        ...(checked ? styles.toggleActive : {}),
      }}
      onClick={onChange}
    >
      <div
        style={{
          ...styles.toggleKnob,
          ...(checked ? styles.toggleKnobActive : {}),
        }}
      />
    </div>
  )
}

export function DebugToolbar({
  options,
  onOptionChange,
  isExpanded = true,
  onToggleExpanded,
}: DebugToolbarProps) {
  const visualizationOptions = DEBUG_OPTIONS.filter((o) => o.category === 'visualization')
  const hitboxOptions = DEBUG_OPTIONS.filter((o) => o.category === 'hitboxes')
  const performanceOptions = DEBUG_OPTIONS.filter((o) => o.category === 'performance')

  const enableAll = () => {
    DEBUG_OPTIONS.forEach((opt) => {
      onOptionChange(opt.key, true)
    })
  }

  const disableAll = () => {
    DEBUG_OPTIONS.forEach((opt) => {
      onOptionChange(opt.key, false)
    })
  }

  const enableHitboxesOnly = () => {
    disableAll()
    onOptionChange('showHitboxes', true)
    onOptionChange('showCollisionBoxes', true)
  }

  return (
    <div data-testid="debug-toolbar" style={styles.container}>
      <div
        style={styles.header}
        onClick={onToggleExpanded}
      >
        <span style={styles.headerTitle}>
          <span style={styles.headerIcon}>🔧</span>
          Debug Tools
        </span>
        <span
          style={{
            ...styles.expandIcon,
            transform: isExpanded ? 'rotate(180deg)' : 'rotate(0deg)',
          }}
        >
          ▼
        </span>
      </div>

      {isExpanded && (
        <div style={styles.content}>
          {/* Visualization Options */}
          <div style={styles.section}>
            <div style={styles.sectionTitle}>Visualization</div>
            {visualizationOptions.map((opt) => (
              <div key={opt.key} style={styles.optionRow}>
                <span style={styles.optionLabel}>
                  <span style={styles.optionIcon}>{opt.icon}</span>
                  {opt.label}
                </span>
                <Toggle
                  checked={options[opt.key]}
                  onChange={() => onOptionChange(opt.key, !options[opt.key])}
                />
              </div>
            ))}
          </div>

          {/* Hitbox Options */}
          <div style={styles.section}>
            <div style={styles.sectionTitle}>Hitboxes</div>
            {hitboxOptions.map((opt) => (
              <div key={opt.key} style={styles.optionRow}>
                <span style={styles.optionLabel}>
                  <span style={styles.optionIcon}>{opt.icon}</span>
                  {opt.label}
                </span>
                <Toggle
                  checked={options[opt.key]}
                  onChange={() => onOptionChange(opt.key, !options[opt.key])}
                />
              </div>
            ))}
          </div>

          {/* Performance Options */}
          <div style={styles.section}>
            <div style={styles.sectionTitle}>Performance</div>
            {performanceOptions.map((opt) => (
              <div key={opt.key} style={styles.optionRow}>
                <span style={styles.optionLabel}>
                  <span style={styles.optionIcon}>{opt.icon}</span>
                  {opt.label}
                </span>
                <Toggle
                  checked={options[opt.key]}
                  onChange={() => onOptionChange(opt.key, !options[opt.key])}
                />
              </div>
            ))}
          </div>

          {/* Quick Actions */}
          <div style={styles.quickActions}>
            <button
              type="button"
              style={styles.quickButton}
              onClick={enableAll}
            >
              Enable All
            </button>
            <button
              type="button"
              style={styles.quickButton}
              onClick={disableAll}
            >
              Disable All
            </button>
            <button
              type="button"
              style={styles.quickButton}
              onClick={enableHitboxesOnly}
            >
              Hitboxes Only
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

export default DebugToolbar
