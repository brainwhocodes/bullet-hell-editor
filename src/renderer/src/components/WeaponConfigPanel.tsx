/**
 * Weapon configuration panel component.
 *
 * Provides comprehensive controls for configuring player weapons and shot streams.
 *
 * @module components/WeaponConfigPanel
 */

import { useState, type CSSProperties } from 'react'
import type { WeaponConfig, ShotStream, ShotType } from '../types/player'

export interface WeaponConfigPanelProps {
  weapons: WeaponConfig[]
  onWeaponAdd: () => void
  onWeaponUpdate: (weaponId: string, updates: Partial<WeaponConfig>) => void
  onWeaponRemove: (weaponId: string) => void
  onStreamAdd: (weaponId: string) => void
  onStreamUpdate: (weaponId: string, streamId: string, updates: Partial<ShotStream>) => void
  onStreamRemove: (weaponId: string, streamId: string) => void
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
  mauve: '#cba6f7',
  peach: '#fab387',
  teal: '#94e2d5',
}

const shotTypeColors: Record<ShotType, string> = {
  straight: colors.blue,
  spread: colors.green,
  homing: colors.yellow,
  laser: colors.red,
  wave: colors.mauve,
}

const styles: Record<string, CSSProperties> = {
  container: {
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
  },
  header: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  title: {
    fontSize: '14px',
    fontWeight: 600,
    color: colors.text,
  },
  addButton: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    padding: '8px 16px',
    backgroundColor: colors.blue,
    border: 'none',
    borderRadius: '6px',
    color: colors.base,
    fontSize: '12px',
    fontWeight: 500,
    cursor: 'pointer',
    transition: 'background-color 0.15s ease',
  },
  weaponCard: {
    backgroundColor: colors.mantle,
    borderRadius: '8px',
    overflow: 'hidden',
    border: `1px solid ${colors.surface0}`,
  },
  weaponCardPrimary: {
    borderColor: colors.green,
  },
  weaponHeader: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '12px 16px',
    cursor: 'pointer',
    backgroundColor: colors.base,
    transition: 'background-color 0.15s ease',
  },
  weaponHeaderExpanded: {
    borderBottom: `1px solid ${colors.surface0}`,
  },
  weaponTitleRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
  },
  weaponName: {
    fontSize: '13px',
    fontWeight: 500,
    color: colors.text,
  },
  badge: {
    padding: '2px 8px',
    borderRadius: '10px',
    fontSize: '10px',
    fontWeight: 500,
    textTransform: 'uppercase',
  },
  primaryBadge: {
    backgroundColor: colors.green,
    color: colors.base,
  },
  streamCountBadge: {
    backgroundColor: colors.surface0,
    color: colors.subtext,
  },
  expandIcon: {
    color: colors.overlay,
    fontSize: '12px',
    transition: 'transform 0.15s ease',
  },
  weaponContent: {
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
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    fontSize: '11px',
    fontWeight: 600,
    color: colors.overlay,
    textTransform: 'uppercase',
    letterSpacing: '0.3px',
  },
  field: {
    display: 'flex',
    flexDirection: 'column',
    gap: '6px',
  },
  label: {
    fontSize: '11px',
    color: colors.overlay,
    textTransform: 'uppercase',
    letterSpacing: '0.3px',
  },
  input: {
    padding: '8px 10px',
    backgroundColor: colors.base,
    border: `1px solid ${colors.surface0}`,
    borderRadius: '6px',
    color: colors.text,
    fontSize: '12px',
    outline: 'none',
    width: '100%',
    boxSizing: 'border-box',
  },
  row: {
    display: 'flex',
    gap: '12px',
  },
  select: {
    padding: '8px 10px',
    backgroundColor: colors.base,
    border: `1px solid ${colors.surface0}`,
    borderRadius: '6px',
    color: colors.text,
    fontSize: '12px',
    outline: 'none',
    width: '100%',
    boxSizing: 'border-box',
    cursor: 'pointer',
  },
  checkbox: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    cursor: 'pointer',
  },
  checkboxInput: {
    width: '16px',
    height: '16px',
    accentColor: colors.blue,
  },
  checkboxLabel: {
    fontSize: '12px',
    color: colors.text,
  },
  streamCard: {
    backgroundColor: colors.base,
    borderRadius: '6px',
    overflow: 'hidden',
    border: `1px solid ${colors.surface0}`,
  },
  streamHeader: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '10px 12px',
    backgroundColor: colors.surface0,
  },
  streamTitle: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    fontSize: '12px',
    fontWeight: 500,
    color: colors.text,
  },
  streamTypeDot: {
    width: '8px',
    height: '8px',
    borderRadius: '50%',
  },
  streamContent: {
    padding: '12px',
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
  },
  smallButton: {
    padding: '4px 10px',
    backgroundColor: colors.surface0,
    border: 'none',
    borderRadius: '4px',
    color: colors.subtext,
    fontSize: '11px',
    cursor: 'pointer',
    transition: 'all 0.15s ease',
  },
  deleteButton: {
    padding: '6px 12px',
    backgroundColor: colors.red,
    border: 'none',
    borderRadius: '4px',
    color: colors.base,
    fontSize: '11px',
    fontWeight: 500,
    cursor: 'pointer',
    transition: 'background-color 0.15s ease',
  },
  emptyState: {
    padding: '32px',
    textAlign: 'center',
    color: colors.overlay,
    fontSize: '13px',
  },
  fieldGroup: {
    display: 'grid',
    gridTemplateColumns: 'repeat(3, 1fr)',
    gap: '8px',
  },
  actionBar: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: '12px',
    borderTop: `1px solid ${colors.surface0}`,
    marginTop: '8px',
  },
}

export function WeaponConfigPanel({
  weapons,
  onWeaponAdd,
  onWeaponUpdate,
  onWeaponRemove,
  onStreamAdd,
  onStreamUpdate,
  onStreamRemove,
}: WeaponConfigPanelProps) {
  const [expandedWeaponIds, setExpandedWeaponIds] = useState<Set<string>>(
    new Set(weapons.length > 0 ? [weapons[0].id] : [])
  )

  const toggleWeapon = (weaponId: string) => {
    setExpandedWeaponIds((prev) => {
      const next = new Set(prev)
      if (next.has(weaponId)) {
        next.delete(weaponId)
      } else {
        next.add(weaponId)
      }
      return next
    })
  }

  const handleSetPrimary = (weaponId: string) => {
    // First, set all weapons to non-primary
    weapons.forEach((w) => {
      if (w.isPrimary) {
        onWeaponUpdate(w.id, { isPrimary: false })
      }
    })
    // Then set the selected weapon as primary
    onWeaponUpdate(weaponId, { isPrimary: true })
  }

  return (
    <div data-testid="weapon-config-panel" style={styles.container}>
      <div style={styles.header}>
        <div style={styles.title}>Weapon Configuration</div>
        <button
          type="button"
          data-testid="add-weapon-button"
          style={styles.addButton}
          onClick={onWeaponAdd}
        >
          + Add Weapon
        </button>
      </div>

      {weapons.length === 0 ? (
        <div style={styles.emptyState}>
          No weapons configured.
          <br />
          Add a weapon to get started.
        </div>
      ) : (
        weapons.map((weapon) => {
          const isExpanded = expandedWeaponIds.has(weapon.id)

          return (
            <div
              key={weapon.id}
              data-testid={`weapon-card-${weapon.id}`}
              style={{
                ...styles.weaponCard,
                ...(weapon.isPrimary ? styles.weaponCardPrimary : {}),
              }}
            >
              {/* Weapon Header */}
              <div
                style={{
                  ...styles.weaponHeader,
                  ...(isExpanded ? styles.weaponHeaderExpanded : {}),
                }}
                onClick={() => toggleWeapon(weapon.id)}
              >
                <div style={styles.weaponTitleRow}>
                  <span style={styles.weaponName}>{weapon.name}</span>
                  {weapon.isPrimary && (
                    <span style={{ ...styles.badge, ...styles.primaryBadge }}>Primary</span>
                  )}
                  <span style={{ ...styles.badge, ...styles.streamCountBadge }}>
                    {weapon.streams.length} stream{weapon.streams.length !== 1 ? 's' : ''}
                  </span>
                </div>
                <span
                  style={{
                    ...styles.expandIcon,
                    transform: isExpanded ? 'rotate(180deg)' : 'rotate(0deg)',
                  }}
                >
                  &#9660;
                </span>
              </div>

              {/* Weapon Content */}
              {isExpanded && (
                <div style={styles.weaponContent}>
                  {/* Basic Settings */}
                  <div style={styles.section}>
                    <div style={styles.sectionTitle}>Basic Settings</div>
                    <div style={styles.field}>
                      <label style={styles.label}>Weapon Name</label>
                      <input
                        type="text"
                        data-testid={`weapon-name-${weapon.id}`}
                        style={styles.input}
                        value={weapon.name}
                        onChange={(e) => onWeaponUpdate(weapon.id, { name: e.target.value })}
                        placeholder="Enter weapon name..."
                      />
                    </div>

                    <div style={styles.row}>
                      <div style={{ ...styles.field, flex: 1 }}>
                        <label style={styles.label}>Power Required</label>
                        <input
                          type="number"
                          data-testid={`weapon-power-${weapon.id}`}
                          style={styles.input}
                          value={weapon.powerRequired}
                          onChange={(e) =>
                            onWeaponUpdate(weapon.id, {
                              powerRequired: Math.max(0, parseInt(e.target.value) || 0),
                            })
                          }
                          min={0}
                        />
                      </div>
                      <div style={{ ...styles.field, flex: 1 }}>
                        <label style={styles.label}>Cooldown (seconds)</label>
                        <input
                          type="number"
                          data-testid={`weapon-cooldown-${weapon.id}`}
                          style={styles.input}
                          value={weapon.cooldown}
                          onChange={(e) =>
                            onWeaponUpdate(weapon.id, {
                              cooldown: Math.max(0, parseFloat(e.target.value) || 0),
                            })
                          }
                          min={0}
                          step={0.1}
                        />
                      </div>
                    </div>

                    {!weapon.isPrimary && (
                      <button
                        type="button"
                        style={styles.smallButton}
                        onClick={() => handleSetPrimary(weapon.id)}
                      >
                        Set as Primary Weapon
                      </button>
                    )}
                  </div>

                  {/* Shot Streams Section */}
                  <div style={styles.section}>
                    <div style={styles.sectionTitle}>
                      <span>Shot Streams</span>
                      <button
                        type="button"
                        data-testid={`add-stream-${weapon.id}`}
                        style={styles.smallButton}
                        onClick={() => onStreamAdd(weapon.id)}
                      >
                        + Add Stream
                      </button>
                    </div>

                    {weapon.streams.length === 0 ? (
                      <div style={{ ...styles.emptyState, padding: '16px' }}>
                        No shot streams. Add a stream to configure firing behavior.
                      </div>
                    ) : (
                      weapon.streams.map((stream, index) => (
                        <StreamEditor
                          key={stream.id}
                          stream={stream}
                          index={index}
                          onUpdate={(updates) => onStreamUpdate(weapon.id, stream.id, updates)}
                          onRemove={() => onStreamRemove(weapon.id, stream.id)}
                        />
                      ))
                    )}
                  </div>

                  {/* Action Bar */}
                  <div style={styles.actionBar}>
                    <div style={{ fontSize: '11px', color: colors.overlay }}>
                      Created with {weapon.streams.length} stream
                      {weapon.streams.length !== 1 ? 's' : ''}
                    </div>
                    <button
                      type="button"
                      data-testid={`delete-weapon-${weapon.id}`}
                      style={styles.deleteButton}
                      onClick={() => onWeaponRemove(weapon.id)}
                    >
                      Delete Weapon
                    </button>
                  </div>
                </div>
              )}
            </div>
          )
        })
      )}
    </div>
  )
}

// Stream Editor Sub-component
interface StreamEditorProps {
  stream: ShotStream
  index: number
  onUpdate: (updates: Partial<ShotStream>) => void
  onRemove: () => void
}

function StreamEditor({ stream, index, onUpdate, onRemove }: StreamEditorProps) {
  const [isExpanded, setIsExpanded] = useState(true)

  return (
    <div data-testid={`stream-card-${stream.id}`} style={styles.streamCard}>
      <div style={styles.streamHeader}>
        <div style={styles.streamTitle}>
          <div
            style={{
              ...styles.streamTypeDot,
              backgroundColor: shotTypeColors[stream.type],
            }}
          />
          <span>Stream {index + 1}</span>
          <span style={{ fontSize: '10px', color: colors.overlay }}>({stream.type})</span>
        </div>
        <div style={{ display: 'flex', gap: '4px' }}>
          <button
            type="button"
            style={styles.smallButton}
            onClick={() => setIsExpanded(!isExpanded)}
          >
            {isExpanded ? 'Collapse' : 'Expand'}
          </button>
          <button
            type="button"
            data-testid={`remove-stream-${stream.id}`}
            style={{ ...styles.smallButton, backgroundColor: colors.red, color: colors.base }}
            onClick={onRemove}
          >
            Remove
          </button>
        </div>
      </div>

      {isExpanded && (
        <div style={styles.streamContent}>
          {/* Shot Type */}
          <div style={styles.field}>
            <label style={styles.label}>Shot Type</label>
            <select
              data-testid={`stream-type-${stream.id}`}
              style={styles.select}
              value={stream.type}
              onChange={(e) => onUpdate({ type: e.target.value as ShotType })}
            >
              <option value="straight">Straight - Fires in a single direction</option>
              <option value="spread">Spread - Multiple bullets in a fan pattern</option>
              <option value="homing">Homing - Bullets track enemies</option>
              <option value="laser">Laser - Continuous beam</option>
              <option value="wave">Wave - Bullets move in wave pattern</option>
            </select>
          </div>

          {/* Core Stats */}
          <div style={styles.fieldGroup}>
            <div style={styles.field}>
              <label style={styles.label}>Damage</label>
              <input
                type="number"
                data-testid={`stream-damage-${stream.id}`}
                style={styles.input}
                value={stream.damage}
                onChange={(e) => onUpdate({ damage: Math.max(0, parseInt(e.target.value) || 0) })}
                min={0}
              />
            </div>
            <div style={styles.field}>
              <label style={styles.label}>Fire Rate</label>
              <input
                type="number"
                data-testid={`stream-firerate-${stream.id}`}
                style={styles.input}
                value={stream.fireRate}
                onChange={(e) => onUpdate({ fireRate: Math.max(0, parseFloat(e.target.value) || 0) })}
                min={0}
                step={0.5}
              />
            </div>
            <div style={styles.field}>
              <label style={styles.label}>Bullet Speed</label>
              <input
                type="number"
                data-testid={`stream-speed-${stream.id}`}
                style={styles.input}
                value={stream.bulletSpeed}
                onChange={(e) => onUpdate({ bulletSpeed: Math.max(0, parseInt(e.target.value) || 0) })}
                min={0}
              />
            </div>
          </div>

          {/* Position Offset */}
          <div style={styles.fieldGroup}>
            <div style={styles.field}>
              <label style={styles.label}>Offset X</label>
              <input
                type="number"
                data-testid={`stream-offsetx-${stream.id}`}
                style={styles.input}
                value={stream.offsetX}
                onChange={(e) => onUpdate({ offsetX: parseInt(e.target.value) || 0 })}
              />
            </div>
            <div style={styles.field}>
              <label style={styles.label}>Offset Y</label>
              <input
                type="number"
                data-testid={`stream-offsety-${stream.id}`}
                style={styles.input}
                value={stream.offsetY}
                onChange={(e) => onUpdate({ offsetY: parseInt(e.target.value) || 0 })}
              />
            </div>
            <div style={styles.field}>
              <label style={styles.label}>Angle (deg)</label>
              <input
                type="number"
                data-testid={`stream-angle-${stream.id}`}
                style={styles.input}
                value={stream.angle}
                onChange={(e) => onUpdate({ angle: parseInt(e.target.value) || 0 })}
              />
            </div>
          </div>

          {/* Spread-specific options */}
          {stream.type === 'spread' && (
            <div style={styles.row}>
              <div style={{ ...styles.field, flex: 1 }}>
                <label style={styles.label}>Spread Count</label>
                <input
                  type="number"
                  data-testid={`stream-spreadcount-${stream.id}`}
                  style={styles.input}
                  value={stream.spreadCount}
                  onChange={(e) =>
                    onUpdate({ spreadCount: Math.max(1, parseInt(e.target.value) || 1) })
                  }
                  min={1}
                />
              </div>
              <div style={{ ...styles.field, flex: 1 }}>
                <label style={styles.label}>Spread Angle (deg)</label>
                <input
                  type="number"
                  data-testid={`stream-spreadangle-${stream.id}`}
                  style={styles.input}
                  value={stream.spreadAngle}
                  onChange={(e) =>
                    onUpdate({ spreadAngle: Math.max(0, parseFloat(e.target.value) || 0) })
                  }
                  min={0}
                />
              </div>
            </div>
          )}

          {/* Homing-specific options */}
          {stream.type === 'homing' && (
            <div style={styles.field}>
              <label style={styles.label}>Homing Strength (deg/sec)</label>
              <input
                type="number"
                data-testid={`stream-homing-${stream.id}`}
                style={styles.input}
                value={stream.homingStrength}
                onChange={(e) =>
                  onUpdate({ homingStrength: Math.max(0, parseInt(e.target.value) || 0) })
                }
                min={0}
              />
              <div style={{ fontSize: '10px', color: colors.overlay, marginTop: '4px' }}>
                Higher values make bullets turn faster toward enemies
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export default WeaponConfigPanel
