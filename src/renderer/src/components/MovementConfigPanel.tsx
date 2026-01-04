import { useState, type CSSProperties } from 'react'
import type { MovementConfig, MovementType } from '../types/enemy'

export interface MovementConfigPanelProps {
  config: MovementConfig | null
  onConfigChange: (updates: Partial<MovementConfig>) => void
  disabled?: boolean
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
  peach: '#fab387',
  red: '#f38ba8',
  mauve: '#cba6f7',
}

const movementTypeColors: Record<MovementType, string> = {
  static: colors.overlay,
  linear: colors.blue,
  patrol: colors.green,
  follow: colors.red,
  orbit: colors.mauve,
  custom: colors.peach,
}

const styles: Record<string, CSSProperties> = {
  container: {
    padding: '16px',
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
  },
  section: {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
  },
  sectionTitle: {
    fontSize: '11px',
    fontWeight: 600,
    color: colors.overlay,
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
    paddingBottom: '8px',
    borderBottom: `1px solid ${colors.surface0}`,
  },
  field: {
    display: 'flex',
    flexDirection: 'column',
    gap: '4px',
  },
  fieldRow: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: '8px',
  },
  label: {
    fontSize: '12px',
    color: colors.subtext,
    fontWeight: 500,
  },
  select: {
    flex: 1,
    padding: '6px 10px',
    backgroundColor: colors.surface0,
    border: `1px solid ${colors.surface1}`,
    borderRadius: '4px',
    color: colors.text,
    fontSize: '12px',
    cursor: 'pointer',
    outline: 'none',
  },
  numberInput: {
    width: '80px',
    padding: '6px 10px',
    backgroundColor: colors.surface0,
    border: `1px solid ${colors.surface1}`,
    borderRadius: '4px',
    color: colors.text,
    fontSize: '12px',
    textAlign: 'right',
    outline: 'none',
  },
  checkbox: {
    width: '16px',
    height: '16px',
    accentColor: colors.blue,
    cursor: 'pointer',
  },
  typeCard: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    padding: '12px',
    backgroundColor: colors.surface0,
    borderRadius: '6px',
    border: `1px solid ${colors.surface1}`,
  },
  typeIcon: {
    fontSize: '24px',
  },
  typeInfo: {
    flex: 1,
  },
  typeName: {
    fontSize: '13px',
    fontWeight: 600,
    color: colors.text,
    marginBottom: '2px',
  },
  typeDescription: {
    fontSize: '11px',
    color: colors.overlay,
  },
  waypointList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
    padding: '8px',
    backgroundColor: colors.mantle,
    borderRadius: '6px',
    maxHeight: '150px',
    overflowY: 'auto',
  },
  waypointItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    padding: '6px 8px',
    backgroundColor: colors.surface0,
    borderRadius: '4px',
  },
  waypointLabel: {
    fontSize: '11px',
    color: colors.overlay,
    width: '20px',
  },
  waypointInput: {
    width: '60px',
    padding: '4px 6px',
    backgroundColor: colors.base,
    border: `1px solid ${colors.surface1}`,
    borderRadius: '4px',
    color: colors.text,
    fontSize: '11px',
    textAlign: 'center',
  },
  waypointButton: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: '20px',
    height: '20px',
    backgroundColor: 'transparent',
    border: 'none',
    borderRadius: '4px',
    color: colors.overlay,
    fontSize: '12px',
    cursor: 'pointer',
    transition: 'all 0.15s ease',
  },
  addButton: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '6px 12px',
    backgroundColor: colors.blue,
    border: 'none',
    borderRadius: '4px',
    color: colors.base,
    fontSize: '11px',
    fontWeight: 500,
    cursor: 'pointer',
    transition: 'background-color 0.15s ease',
  },
  disabledText: {
    fontSize: '13px',
    color: colors.overlay,
    textAlign: 'center',
    padding: '32px 16px',
  },
  previewContainer: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '16px',
    backgroundColor: colors.mantle,
    borderRadius: '8px',
  },
}

const movementTypes: { value: MovementType; label: string; icon: string; description: string }[] = [
  { value: 'static', label: 'Static', icon: '⊙', description: 'Enemy stays in place' },
  { value: 'linear', label: 'Linear', icon: '→', description: 'Moves in a straight line' },
  { value: 'patrol', label: 'Patrol', icon: '↔', description: 'Follows a path of waypoints' },
  { value: 'follow', label: 'Follow', icon: '⊕', description: 'Tracks toward the player' },
  { value: 'orbit', label: 'Orbit', icon: '◎', description: 'Circles around a point' },
  { value: 'custom', label: 'Custom', icon: '✦', description: 'Custom scripted movement' },
]

export function MovementConfigPanel({ config, onConfigChange, disabled }: MovementConfigPanelProps) {
  const [focusedField, setFocusedField] = useState<string | null>(null)
  const [deleteHoveredIndex, setDeleteHoveredIndex] = useState<number | null>(null)

  if (!config || disabled) {
    return (
      <div style={styles.container}>
        <div style={styles.disabledText}>Select an enemy to configure its movement</div>
      </div>
    )
  }

  const handleNumberChange = (field: keyof MovementConfig, value: string) => {
    const numValue = parseFloat(value)
    if (!isNaN(numValue)) {
      onConfigChange({ [field]: numValue })
    }
  }

  const handleAddWaypoint = () => {
    const newWaypoints: [number, number][] = [...config.waypoints, [0, 0]]
    onConfigChange({ waypoints: newWaypoints })
  }

  const handleUpdateWaypoint = (index: number, axis: 0 | 1, value: string) => {
    const numValue = parseFloat(value)
    if (isNaN(numValue)) return

    const newWaypoints = config.waypoints.map((wp, i) => {
      if (i !== index) return wp
      const updated: [number, number] = [...wp]
      updated[axis] = numValue
      return updated
    })
    onConfigChange({ waypoints: newWaypoints })
  }

  const handleDeleteWaypoint = (index: number) => {
    const newWaypoints = config.waypoints.filter((_, i) => i !== index)
    onConfigChange({ waypoints: newWaypoints })
  }

  const currentType = movementTypes.find((t) => t.value === config.type)
  const typeColor = movementTypeColors[config.type]

  return (
    <div data-testid="movement-config-panel" style={styles.container}>
      {/* Movement Type */}
      <div style={styles.section}>
        <div style={styles.sectionTitle}>Movement Type</div>

        <div style={styles.field}>
          <select
            data-testid="movement-type-select"
            style={styles.select}
            value={config.type}
            onChange={(e) => onConfigChange({ type: e.target.value as MovementType })}
          >
            {movementTypes.map((type) => (
              <option key={type.value} value={type.value}>
                {type.icon} {type.label}
              </option>
            ))}
          </select>
        </div>

        {currentType && (
          <div style={{ ...styles.typeCard, borderColor: typeColor }}>
            <span style={{ ...styles.typeIcon, color: typeColor }}>{currentType.icon}</span>
            <div style={styles.typeInfo}>
              <div style={{ ...styles.typeName, color: typeColor }}>{currentType.label}</div>
              <div style={styles.typeDescription}>{currentType.description}</div>
            </div>
          </div>
        )}
      </div>

      {/* Common Settings */}
      {config.type !== 'static' && (
        <div style={styles.section}>
          <div style={styles.sectionTitle}>Speed Settings</div>

          <div style={styles.field}>
            <div style={styles.fieldRow}>
              <label style={styles.label}>Speed (px/s)</label>
              <input
                type="number"
                data-testid="movement-speed-input"
                style={{
                  ...styles.numberInput,
                  borderColor: focusedField === 'speed' ? colors.blue : colors.surface1,
                }}
                value={config.speed}
                min={0}
                max={1000}
                onChange={(e) => handleNumberChange('speed', e.target.value)}
                onFocus={() => setFocusedField('speed')}
                onBlur={() => setFocusedField(null)}
              />
            </div>
          </div>

          <div style={styles.field}>
            <div style={styles.fieldRow}>
              <label style={styles.label}>Face Direction</label>
              <input
                type="checkbox"
                data-testid="face-direction-checkbox"
                style={styles.checkbox}
                checked={config.faceDirection}
                onChange={(e) => onConfigChange({ faceDirection: e.target.checked })}
              />
            </div>
          </div>
        </div>
      )}

      {/* Linear Settings */}
      {config.type === 'linear' && (
        <div style={styles.section}>
          <div style={styles.sectionTitle}>Direction</div>

          <div style={styles.field}>
            <div style={styles.fieldRow}>
              <label style={styles.label}>Initial Angle (°)</label>
              <input
                type="number"
                data-testid="initial-angle-input"
                style={{
                  ...styles.numberInput,
                  borderColor: focusedField === 'angle' ? colors.blue : colors.surface1,
                }}
                value={config.initialAngle}
                min={0}
                max={360}
                onChange={(e) => handleNumberChange('initialAngle', e.target.value)}
                onFocus={() => setFocusedField('angle')}
                onBlur={() => setFocusedField(null)}
              />
            </div>
          </div>
        </div>
      )}

      {/* Patrol Settings */}
      {config.type === 'patrol' && (
        <div style={styles.section}>
          <div style={styles.sectionTitle}>Waypoints</div>

          {config.waypoints.length === 0 ? (
            <div style={{ ...styles.disabledText, padding: '16px' }}>
              No waypoints defined. Add waypoints to create a patrol path.
            </div>
          ) : (
            <div style={styles.waypointList}>
              {config.waypoints.map((waypoint, index) => (
                <div key={index} data-testid={`waypoint-${index}`} style={styles.waypointItem}>
                  <span style={styles.waypointLabel}>{index + 1}.</span>
                  <span style={{ ...styles.label, fontSize: '11px' }}>X:</span>
                  <input
                    type="number"
                    data-testid={`waypoint-x-${index}`}
                    style={styles.waypointInput}
                    value={waypoint[0]}
                    onChange={(e) => handleUpdateWaypoint(index, 0, e.target.value)}
                  />
                  <span style={{ ...styles.label, fontSize: '11px' }}>Y:</span>
                  <input
                    type="number"
                    data-testid={`waypoint-y-${index}`}
                    style={styles.waypointInput}
                    value={waypoint[1]}
                    onChange={(e) => handleUpdateWaypoint(index, 1, e.target.value)}
                  />
                  <button
                    type="button"
                    data-testid={`delete-waypoint-${index}`}
                    style={{
                      ...styles.waypointButton,
                      ...(deleteHoveredIndex === index
                        ? { backgroundColor: colors.red, color: colors.base }
                        : {}),
                    }}
                    onClick={() => handleDeleteWaypoint(index)}
                    onMouseEnter={() => setDeleteHoveredIndex(index)}
                    onMouseLeave={() => setDeleteHoveredIndex(null)}
                    aria-label={`Delete waypoint ${index + 1}`}
                  >
                    ✕
                  </button>
                </div>
              ))}
            </div>
          )}

          <button
            type="button"
            data-testid="add-waypoint-button"
            style={styles.addButton}
            onClick={handleAddWaypoint}
          >
            + Add Waypoint
          </button>
        </div>
      )}

      {/* Follow Settings */}
      {config.type === 'follow' && (
        <div style={styles.section}>
          <div style={styles.sectionTitle}>Tracking</div>

          <div style={styles.field}>
            <div style={styles.fieldRow}>
              <label style={styles.label}>Follow Strength</label>
              <input
                type="number"
                data-testid="follow-strength-input"
                style={{
                  ...styles.numberInput,
                  borderColor: focusedField === 'follow' ? colors.blue : colors.surface1,
                }}
                value={config.followStrength}
                min={0}
                max={1}
                step={0.1}
                onChange={(e) => handleNumberChange('followStrength', e.target.value)}
                onFocus={() => setFocusedField('follow')}
                onBlur={() => setFocusedField(null)}
              />
            </div>
            <span style={{ ...styles.typeDescription, marginTop: '4px' }}>
              0 = no tracking, 1 = instant tracking
            </span>
          </div>
        </div>
      )}

      {/* Orbit Settings */}
      {config.type === 'orbit' && (
        <div style={styles.section}>
          <div style={styles.sectionTitle}>Orbit Parameters</div>

          <div style={styles.field}>
            <div style={styles.fieldRow}>
              <label style={styles.label}>Orbit Radius (px)</label>
              <input
                type="number"
                data-testid="orbit-radius-input"
                style={{
                  ...styles.numberInput,
                  borderColor: focusedField === 'orbitRadius' ? colors.blue : colors.surface1,
                }}
                value={config.orbitRadius}
                min={10}
                max={500}
                onChange={(e) => handleNumberChange('orbitRadius', e.target.value)}
                onFocus={() => setFocusedField('orbitRadius')}
                onBlur={() => setFocusedField(null)}
              />
            </div>
          </div>

          <div style={styles.field}>
            <div style={styles.fieldRow}>
              <label style={styles.label}>Orbit Speed (°/s)</label>
              <input
                type="number"
                data-testid="orbit-speed-input"
                style={{
                  ...styles.numberInput,
                  borderColor: focusedField === 'orbitSpeed' ? colors.blue : colors.surface1,
                }}
                value={config.orbitSpeed}
                min={-360}
                max={360}
                onChange={(e) => handleNumberChange('orbitSpeed', e.target.value)}
                onFocus={() => setFocusedField('orbitSpeed')}
                onBlur={() => setFocusedField(null)}
              />
            </div>
            <span style={{ ...styles.typeDescription, marginTop: '4px' }}>
              Positive = clockwise, Negative = counter-clockwise
            </span>
          </div>
        </div>
      )}

      {/* Custom Movement Info */}
      {config.type === 'custom' && (
        <div style={styles.section}>
          <div style={styles.sectionTitle}>Custom Movement</div>
          <div style={{ ...styles.typeDescription, padding: '16px', textAlign: 'center' }}>
            Custom movement scripts will be configurable in a future update.
          </div>
        </div>
      )}

      {/* Movement Preview */}
      <div style={styles.section}>
        <div style={styles.sectionTitle}>Preview</div>
        <div style={styles.previewContainer}>
          <MovementPreviewCanvas config={config} />
        </div>
      </div>
    </div>
  )
}

// Simple preview canvas for movement path
function MovementPreviewCanvas({ config }: { config: MovementConfig }) {
  const canvasSize = 120
  const centerX = canvasSize / 2
  const centerY = canvasSize / 2

  return (
    <canvas
      data-testid="movement-preview-canvas"
      width={canvasSize}
      height={canvasSize}
      style={{ backgroundColor: colors.base, borderRadius: '4px' }}
      ref={(canvas) => {
        if (!canvas) return
        const ctx = canvas.getContext('2d')
        if (!ctx) return

        // Clear
        ctx.fillStyle = colors.base
        ctx.fillRect(0, 0, canvasSize, canvasSize)

        // Draw grid
        ctx.strokeStyle = 'rgba(69, 71, 90, 0.3)'
        ctx.lineWidth = 1
        for (let i = 20; i < canvasSize; i += 20) {
          ctx.beginPath()
          ctx.moveTo(i, 0)
          ctx.lineTo(i, canvasSize)
          ctx.stroke()
          ctx.beginPath()
          ctx.moveTo(0, i)
          ctx.lineTo(canvasSize, i)
          ctx.stroke()
        }

        const typeColor = movementTypeColors[config.type]

        if (config.type === 'static') {
          // Draw stationary enemy
          ctx.fillStyle = typeColor
          ctx.beginPath()
          ctx.arc(centerX, centerY, 8, 0, Math.PI * 2)
          ctx.fill()
        } else if (config.type === 'linear') {
          // Draw arrow
          const angleRad = (config.initialAngle * Math.PI) / 180
          const length = 40
          const endX = centerX + Math.cos(angleRad) * length
          const endY = centerY + Math.sin(angleRad) * length

          ctx.strokeStyle = typeColor
          ctx.lineWidth = 2
          ctx.beginPath()
          ctx.moveTo(centerX, centerY)
          ctx.lineTo(endX, endY)
          ctx.stroke()

          // Arrowhead
          ctx.fillStyle = typeColor
          ctx.beginPath()
          ctx.moveTo(endX, endY)
          ctx.lineTo(
            endX - 8 * Math.cos(angleRad - 0.5),
            endY - 8 * Math.sin(angleRad - 0.5)
          )
          ctx.lineTo(
            endX - 8 * Math.cos(angleRad + 0.5),
            endY - 8 * Math.sin(angleRad + 0.5)
          )
          ctx.fill()
        } else if (config.type === 'patrol' && config.waypoints.length > 0) {
          // Draw patrol path
          ctx.strokeStyle = typeColor
          ctx.lineWidth = 2
          ctx.setLineDash([4, 4])

          const scale = 0.3
          let prevX = centerX
          let prevY = centerY

          config.waypoints.forEach((wp, i) => {
            const x = centerX + wp[0] * scale
            const y = centerY + wp[1] * scale

            ctx.beginPath()
            ctx.moveTo(prevX, prevY)
            ctx.lineTo(x, y)
            ctx.stroke()

            // Draw waypoint marker
            ctx.fillStyle = i === 0 ? colors.green : typeColor
            ctx.beginPath()
            ctx.arc(x, y, 4, 0, Math.PI * 2)
            ctx.fill()

            prevX = x
            prevY = y
          })

          ctx.setLineDash([])
        } else if (config.type === 'orbit') {
          // Draw orbit path
          const radius = Math.min(config.orbitRadius * 0.3, 45)
          ctx.strokeStyle = typeColor
          ctx.lineWidth = 2
          ctx.setLineDash([4, 4])
          ctx.beginPath()
          ctx.arc(centerX, centerY, radius, 0, Math.PI * 2)
          ctx.stroke()
          ctx.setLineDash([])

          // Draw enemy on orbit
          ctx.fillStyle = typeColor
          ctx.beginPath()
          ctx.arc(centerX + radius, centerY, 6, 0, Math.PI * 2)
          ctx.fill()

          // Draw center
          ctx.strokeStyle = colors.overlay
          ctx.lineWidth = 1
          ctx.beginPath()
          ctx.moveTo(centerX - 6, centerY)
          ctx.lineTo(centerX + 6, centerY)
          ctx.stroke()
          ctx.beginPath()
          ctx.moveTo(centerX, centerY - 6)
          ctx.lineTo(centerX, centerY + 6)
          ctx.stroke()
        } else if (config.type === 'follow') {
          // Draw follow indicator
          ctx.strokeStyle = typeColor
          ctx.lineWidth = 2

          // Enemy
          ctx.fillStyle = typeColor
          ctx.beginPath()
          ctx.arc(centerX - 20, centerY, 6, 0, Math.PI * 2)
          ctx.fill()

          // Target (player)
          ctx.strokeStyle = colors.green
          ctx.setLineDash([2, 2])
          ctx.beginPath()
          ctx.arc(centerX + 20, centerY, 6, 0, Math.PI * 2)
          ctx.stroke()
          ctx.setLineDash([])

          // Arrow
          ctx.strokeStyle = typeColor
          ctx.beginPath()
          ctx.moveTo(centerX - 10, centerY)
          ctx.lineTo(centerX + 10, centerY)
          ctx.stroke()
          ctx.fillStyle = typeColor
          ctx.beginPath()
          ctx.moveTo(centerX + 10, centerY)
          ctx.lineTo(centerX + 4, centerY - 4)
          ctx.lineTo(centerX + 4, centerY + 4)
          ctx.fill()
        }
      }}
    />
  )
}

export default MovementConfigPanel
