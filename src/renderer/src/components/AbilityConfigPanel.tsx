/**
 * Ability configuration panel component.
 *
 * Provides comprehensive controls for configuring player abilities like bombs, shields, and dashes.
 *
 * @module components/AbilityConfigPanel
 */

import { useState, type CSSProperties } from 'react'
import type { AbilityConfig, AbilityType } from '../types/player'

export interface AbilityConfigPanelProps {
  abilities: AbilityConfig[]
  onAbilityAdd: () => void
  onAbilityUpdate: (abilityId: string, updates: Partial<AbilityConfig>) => void
  onAbilityRemove: (abilityId: string) => void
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
  sky: '#89dceb',
}

const abilityTypeColors: Record<AbilityType, string> = {
  bomb: colors.red,
  shield: colors.blue,
  slowmo: colors.mauve,
  dash: colors.peach,
  absorb: colors.teal,
}

const abilityTypeIcons: Record<AbilityType, string> = {
  bomb: '💥',
  shield: '🛡️',
  slowmo: '⏱️',
  dash: '💨',
  absorb: '🔮',
}

const abilityTypeDescriptions: Record<AbilityType, string> = {
  bomb: 'Deals area damage and clears bullets',
  shield: 'Protects player from damage',
  slowmo: 'Slows down time temporarily',
  dash: 'Quick invincible movement',
  absorb: 'Converts bullets to power/score',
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
    backgroundColor: colors.mauve,
    border: 'none',
    borderRadius: '6px',
    color: colors.base,
    fontSize: '12px',
    fontWeight: 500,
    cursor: 'pointer',
    transition: 'background-color 0.15s ease',
  },
  abilityCard: {
    backgroundColor: colors.mantle,
    borderRadius: '8px',
    overflow: 'hidden',
    border: `1px solid ${colors.surface0}`,
  },
  abilityHeader: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '12px 16px',
    cursor: 'pointer',
    backgroundColor: colors.base,
    transition: 'background-color 0.15s ease',
  },
  abilityHeaderExpanded: {
    borderBottom: `1px solid ${colors.surface0}`,
  },
  abilityTitleRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
  },
  abilityIcon: {
    width: '32px',
    height: '32px',
    borderRadius: '6px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '16px',
  },
  abilityInfo: {
    display: 'flex',
    flexDirection: 'column',
    gap: '2px',
  },
  abilityName: {
    fontSize: '13px',
    fontWeight: 500,
    color: colors.text,
  },
  abilityType: {
    fontSize: '11px',
    color: colors.overlay,
  },
  stockBadge: {
    padding: '4px 10px',
    borderRadius: '12px',
    fontSize: '11px',
    fontWeight: 500,
    backgroundColor: colors.surface0,
    color: colors.subtext,
  },
  expandIcon: {
    color: colors.overlay,
    fontSize: '12px',
    transition: 'transform 0.15s ease',
  },
  abilityContent: {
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
    gap: '10px',
    padding: '8px 12px',
    backgroundColor: colors.base,
    borderRadius: '6px',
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
  checkboxDescription: {
    fontSize: '10px',
    color: colors.overlay,
    marginTop: '2px',
  },
  typeSelector: {
    display: 'grid',
    gridTemplateColumns: 'repeat(5, 1fr)',
    gap: '8px',
  },
  typeOption: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '4px',
    padding: '12px 8px',
    backgroundColor: colors.base,
    border: `2px solid ${colors.surface0}`,
    borderRadius: '8px',
    cursor: 'pointer',
    transition: 'all 0.15s ease',
  },
  typeOptionSelected: {
    borderColor: colors.mauve,
    backgroundColor: colors.surface0,
  },
  typeIcon: {
    fontSize: '20px',
  },
  typeName: {
    fontSize: '10px',
    color: colors.text,
    fontWeight: 500,
  },
  deleteButton: {
    padding: '8px 16px',
    backgroundColor: colors.red,
    border: 'none',
    borderRadius: '6px',
    color: colors.base,
    fontSize: '12px',
    fontWeight: 500,
    cursor: 'pointer',
    transition: 'background-color 0.15s ease',
  },
  emptyState: {
    padding: '40px',
    textAlign: 'center',
    color: colors.overlay,
    fontSize: '13px',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '12px',
  },
  emptyIcon: {
    fontSize: '48px',
    opacity: 0.5,
  },
  actionBar: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'flex-end',
    paddingTop: '12px',
    borderTop: `1px solid ${colors.surface0}`,
    marginTop: '8px',
  },
  presetGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(3, 1fr)',
    gap: '8px',
    marginTop: '8px',
  },
  presetButton: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '4px',
    padding: '10px 8px',
    backgroundColor: colors.base,
    border: `1px solid ${colors.surface0}`,
    borderRadius: '6px',
    cursor: 'pointer',
    transition: 'all 0.15s ease',
  },
  presetButtonHover: {
    backgroundColor: colors.surface0,
    borderColor: colors.surface1,
  },
}

// Ability presets for quick setup
const abilityPresets = [
  { name: 'Classic Bomb', type: 'bomb' as AbilityType, duration: 1.5, damage: 100, clearsBullets: true, grantsInvincibility: true },
  { name: 'Force Shield', type: 'shield' as AbilityType, duration: 3, damage: 0, clearsBullets: false, grantsInvincibility: true },
  { name: 'Time Slow', type: 'slowmo' as AbilityType, duration: 5, damage: 0, clearsBullets: false, grantsInvincibility: false },
  { name: 'Dodge Dash', type: 'dash' as AbilityType, duration: 0.3, damage: 0, clearsBullets: false, grantsInvincibility: true },
  { name: 'Bullet Absorb', type: 'absorb' as AbilityType, duration: 2, damage: 0, clearsBullets: true, grantsInvincibility: false },
]

export function AbilityConfigPanel({
  abilities,
  onAbilityAdd,
  onAbilityUpdate,
  onAbilityRemove,
}: AbilityConfigPanelProps) {
  const [expandedAbilityIds, setExpandedAbilityIds] = useState<Set<string>>(
    new Set(abilities.length > 0 ? [abilities[0].id] : [])
  )

  const toggleAbility = (abilityId: string) => {
    setExpandedAbilityIds((prev) => {
      const next = new Set(prev)
      if (next.has(abilityId)) {
        next.delete(abilityId)
      } else {
        next.add(abilityId)
      }
      return next
    })
  }

  const applyPreset = (abilityId: string, preset: typeof abilityPresets[0]) => {
    onAbilityUpdate(abilityId, {
      name: preset.name,
      type: preset.type,
      duration: preset.duration,
      damage: preset.damage,
      clearsBullets: preset.clearsBullets,
      grantsInvincibility: preset.grantsInvincibility,
    })
  }

  return (
    <div data-testid="ability-config-panel" style={styles.container}>
      <div style={styles.header}>
        <div style={styles.title}>Ability Configuration</div>
        <button
          type="button"
          data-testid="add-ability-button"
          style={styles.addButton}
          onClick={onAbilityAdd}
        >
          + Add Ability
        </button>
      </div>

      {abilities.length === 0 ? (
        <div style={styles.emptyState}>
          <div style={styles.emptyIcon}>✨</div>
          <div>No abilities configured.</div>
          <div style={{ fontSize: '11px' }}>
            Add special abilities like bombs, shields, or dashes.
          </div>
        </div>
      ) : (
        abilities.map((ability) => {
          const isExpanded = expandedAbilityIds.has(ability.id)
          const typeColor = abilityTypeColors[ability.type]

          return (
            <div
              key={ability.id}
              data-testid={`ability-card-${ability.id}`}
              style={{
                ...styles.abilityCard,
                borderColor: isExpanded ? typeColor : colors.surface0,
              }}
            >
              {/* Ability Header */}
              <div
                style={{
                  ...styles.abilityHeader,
                  ...(isExpanded ? styles.abilityHeaderExpanded : {}),
                }}
                onClick={() => toggleAbility(ability.id)}
              >
                <div style={styles.abilityTitleRow}>
                  <div
                    style={{
                      ...styles.abilityIcon,
                      backgroundColor: typeColor,
                    }}
                  >
                    {abilityTypeIcons[ability.type]}
                  </div>
                  <div style={styles.abilityInfo}>
                    <span style={styles.abilityName}>{ability.name}</span>
                    <span style={styles.abilityType}>
                      {ability.type.charAt(0).toUpperCase() + ability.type.slice(1)} &bull;{' '}
                      {ability.duration}s duration
                    </span>
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <span style={styles.stockBadge}>
                    {ability.startingStock}/{ability.maxStock} stock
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
              </div>

              {/* Ability Content */}
              {isExpanded && (
                <div style={styles.abilityContent}>
                  {/* Basic Settings */}
                  <div style={styles.section}>
                    <div style={styles.sectionTitle}>Basic Settings</div>
                    <div style={styles.field}>
                      <label style={styles.label}>Ability Name</label>
                      <input
                        type="text"
                        data-testid={`ability-name-${ability.id}`}
                        style={styles.input}
                        value={ability.name}
                        onChange={(e) => onAbilityUpdate(ability.id, { name: e.target.value })}
                        placeholder="Enter ability name..."
                      />
                    </div>

                    <div style={styles.field}>
                      <label style={styles.label}>Ability Type</label>
                      <div style={styles.typeSelector}>
                        {(Object.keys(abilityTypeColors) as AbilityType[]).map((type) => (
                          <div
                            key={type}
                            data-testid={`ability-type-${type}-${ability.id}`}
                            style={{
                              ...styles.typeOption,
                              ...(ability.type === type ? styles.typeOptionSelected : {}),
                              ...(ability.type === type
                                ? { borderColor: abilityTypeColors[type] }
                                : {}),
                            }}
                            onClick={() => onAbilityUpdate(ability.id, { type })}
                          >
                            <span style={styles.typeIcon}>{abilityTypeIcons[type]}</span>
                            <span style={styles.typeName}>
                              {type.charAt(0).toUpperCase() + type.slice(1)}
                            </span>
                          </div>
                        ))}
                      </div>
                      <div style={{ fontSize: '10px', color: colors.overlay, marginTop: '4px' }}>
                        {abilityTypeDescriptions[ability.type]}
                      </div>
                    </div>
                  </div>

                  {/* Stock Settings */}
                  <div style={styles.section}>
                    <div style={styles.sectionTitle}>Stock Settings</div>
                    <div style={styles.row}>
                      <div style={{ ...styles.field, flex: 1 }}>
                        <label style={styles.label}>Starting Stock</label>
                        <input
                          type="number"
                          data-testid={`ability-starting-stock-${ability.id}`}
                          style={styles.input}
                          value={ability.startingStock}
                          onChange={(e) =>
                            onAbilityUpdate(ability.id, {
                              startingStock: Math.max(0, parseInt(e.target.value) || 0),
                            })
                          }
                          min={0}
                        />
                      </div>
                      <div style={{ ...styles.field, flex: 1 }}>
                        <label style={styles.label}>Maximum Stock</label>
                        <input
                          type="number"
                          data-testid={`ability-max-stock-${ability.id}`}
                          style={styles.input}
                          value={ability.maxStock}
                          onChange={(e) =>
                            onAbilityUpdate(ability.id, {
                              maxStock: Math.max(1, parseInt(e.target.value) || 1),
                            })
                          }
                          min={1}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Timing Settings */}
                  <div style={styles.section}>
                    <div style={styles.sectionTitle}>Timing</div>
                    <div style={styles.row}>
                      <div style={{ ...styles.field, flex: 1 }}>
                        <label style={styles.label}>Duration (seconds)</label>
                        <input
                          type="number"
                          data-testid={`ability-duration-${ability.id}`}
                          style={styles.input}
                          value={ability.duration}
                          onChange={(e) =>
                            onAbilityUpdate(ability.id, {
                              duration: Math.max(0, parseFloat(e.target.value) || 0),
                            })
                          }
                          min={0}
                          step={0.1}
                        />
                      </div>
                      <div style={{ ...styles.field, flex: 1 }}>
                        <label style={styles.label}>Cooldown (seconds)</label>
                        <input
                          type="number"
                          data-testid={`ability-cooldown-${ability.id}`}
                          style={styles.input}
                          value={ability.cooldown}
                          onChange={(e) =>
                            onAbilityUpdate(ability.id, {
                              cooldown: Math.max(0, parseFloat(e.target.value) || 0),
                            })
                          }
                          min={0}
                          step={0.1}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Effect Settings */}
                  <div style={styles.section}>
                    <div style={styles.sectionTitle}>Effects</div>
                    <div style={styles.row}>
                      <div style={{ ...styles.field, flex: 1 }}>
                        <label style={styles.label}>Damage</label>
                        <input
                          type="number"
                          data-testid={`ability-damage-${ability.id}`}
                          style={styles.input}
                          value={ability.damage}
                          onChange={(e) =>
                            onAbilityUpdate(ability.id, {
                              damage: Math.max(0, parseInt(e.target.value) || 0),
                            })
                          }
                          min={0}
                        />
                      </div>
                      <div style={{ ...styles.field, flex: 1 }}>
                        <label style={styles.label}>Radius (pixels)</label>
                        <input
                          type="number"
                          data-testid={`ability-radius-${ability.id}`}
                          style={styles.input}
                          value={ability.radius}
                          onChange={(e) =>
                            onAbilityUpdate(ability.id, {
                              radius: Math.max(0, parseInt(e.target.value) || 0),
                            })
                          }
                          min={0}
                        />
                      </div>
                    </div>

                    <div style={styles.checkbox}>
                      <input
                        type="checkbox"
                        data-testid={`ability-clears-bullets-${ability.id}`}
                        style={styles.checkboxInput}
                        checked={ability.clearsBullets}
                        onChange={(e) =>
                          onAbilityUpdate(ability.id, { clearsBullets: e.target.checked })
                        }
                      />
                      <div>
                        <div style={styles.checkboxLabel}>Clears Bullets</div>
                        <div style={styles.checkboxDescription}>
                          Destroys all enemy bullets on screen when activated
                        </div>
                      </div>
                    </div>

                    <div style={styles.checkbox}>
                      <input
                        type="checkbox"
                        data-testid={`ability-grants-invincibility-${ability.id}`}
                        style={styles.checkboxInput}
                        checked={ability.grantsInvincibility}
                        onChange={(e) =>
                          onAbilityUpdate(ability.id, { grantsInvincibility: e.target.checked })
                        }
                      />
                      <div>
                        <div style={styles.checkboxLabel}>Grants Invincibility</div>
                        <div style={styles.checkboxDescription}>
                          Player cannot take damage during ability
                        </div>
                      </div>
                    </div>

                    {ability.grantsInvincibility && (
                      <div style={styles.field}>
                        <label style={styles.label}>Invincibility Duration (seconds)</label>
                        <input
                          type="number"
                          data-testid={`ability-invincibility-duration-${ability.id}`}
                          style={styles.input}
                          value={ability.invincibilityDuration}
                          onChange={(e) =>
                            onAbilityUpdate(ability.id, {
                              invincibilityDuration: Math.max(0, parseFloat(e.target.value) || 0),
                            })
                          }
                          min={0}
                          step={0.1}
                        />
                      </div>
                    )}
                  </div>

                  {/* Presets */}
                  <div style={styles.section}>
                    <div style={styles.sectionTitle}>Quick Presets</div>
                    <div style={styles.presetGrid}>
                      {abilityPresets.map((preset) => (
                        <button
                          key={preset.name}
                          type="button"
                          style={styles.presetButton}
                          onClick={() => applyPreset(ability.id, preset)}
                        >
                          <span>{abilityTypeIcons[preset.type]}</span>
                          <span style={{ fontSize: '10px', color: colors.text }}>{preset.name}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Action Bar */}
                  <div style={styles.actionBar}>
                    <button
                      type="button"
                      data-testid={`delete-ability-${ability.id}`}
                      style={styles.deleteButton}
                      onClick={() => onAbilityRemove(ability.id)}
                    >
                      Delete Ability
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

export default AbilityConfigPanel
