/**
 * Player editor page.
 *
 * Main editor interface for creating and configuring player characters.
 *
 * @module pages/PlayerEditor
 */

import { useState, useEffect, type CSSProperties } from 'react'
import type { Player, PlayerConfig, WeaponConfig, AbilityConfig, ShotStream } from '../types/player'
import { PlayerService } from '../services/PlayerService'
import { PlayerList } from '../components/PlayerList'
import { PlayerPreview } from '../components/PlayerPreview'
import { PlayerConfigPanel } from '../components/PlayerConfigPanel'

export interface PlayerEditorProps {
  projectId: string
}

const colors = {
  base: '#1e1e2e',
  mantle: '#181825',
  crust: '#11111b',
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
}

const styles: Record<string, CSSProperties> = {
  container: {
    display: 'flex',
    height: '100%',
    backgroundColor: colors.base,
  },
  sidebar: {
    width: '280px',
    borderRight: `1px solid ${colors.surface0}`,
    flexShrink: 0,
  },
  main: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    overflow: 'hidden',
  },
  header: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '16px 24px',
    borderBottom: `1px solid ${colors.surface0}`,
    backgroundColor: colors.mantle,
  },
  headerTitle: {
    fontSize: '18px',
    fontWeight: 600,
    color: colors.text,
    margin: 0,
  },
  headerSubtitle: {
    fontSize: '12px',
    color: colors.overlay,
    marginTop: '4px',
  },
  tabs: {
    display: 'flex',
    gap: '4px',
    padding: '12px 24px',
    backgroundColor: colors.mantle,
    borderBottom: `1px solid ${colors.surface0}`,
  },
  tab: {
    padding: '8px 16px',
    backgroundColor: 'transparent',
    border: 'none',
    borderRadius: '6px',
    color: colors.overlay,
    fontSize: '13px',
    fontWeight: 500,
    cursor: 'pointer',
    transition: 'all 0.15s ease',
  },
  tabActive: {
    backgroundColor: colors.surface0,
    color: colors.text,
  },
  content: {
    flex: 1,
    display: 'flex',
    overflow: 'hidden',
  },
  editorPanel: {
    flex: 1,
    overflow: 'auto',
    padding: '24px',
  },
  previewPanel: {
    width: '350px',
    borderLeft: `1px solid ${colors.surface0}`,
    padding: '24px',
    backgroundColor: colors.mantle,
    overflow: 'auto',
  },
  previewTitle: {
    fontSize: '14px',
    fontWeight: 600,
    color: colors.text,
    marginBottom: '16px',
  },
  previewOptions: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
    marginTop: '16px',
    padding: '12px',
    backgroundColor: colors.base,
    borderRadius: '8px',
  },
  previewOption: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    fontSize: '12px',
    color: colors.text,
  },
  emptyState: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '40px',
    textAlign: 'center',
  },
  emptyIcon: {
    fontSize: '64px',
    marginBottom: '16px',
    opacity: 0.5,
  },
  emptyText: {
    fontSize: '16px',
    color: colors.overlay,
    marginBottom: '8px',
  },
  emptyHint: {
    fontSize: '13px',
    color: colors.overlay,
    opacity: 0.7,
  },
}

type EditorTab = 'config' | 'weapons' | 'abilities'

export function PlayerEditor({ projectId }: PlayerEditorProps) {
  const [players, setPlayers] = useState<Player[]>([])
  const [selectedPlayerId, setSelectedPlayerId] = useState<string | null>(null)
  const [activeTab, setActiveTab] = useState<EditorTab>('config')
  const [showHitbox, setShowHitbox] = useState(true)
  const [showGrazeRadius, setShowGrazeRadius] = useState(true)
  const [showWeaponStreams, setShowWeaponStreams] = useState(true)

  // Load players on mount
  useEffect(() => {
    const loadedPlayers = PlayerService.getAll(projectId)
    setPlayers(loadedPlayers)
    if (loadedPlayers.length > 0 && !selectedPlayerId) {
      setSelectedPlayerId(loadedPlayers[0].id)
    }
  }, [projectId])

  const selectedPlayer = players.find((p) => p.id === selectedPlayerId) || null

  const handlePlayerAdd = () => {
    const player = PlayerService.create(projectId, 'New Player')
    setPlayers([...players, player])
    setSelectedPlayerId(player.id)
  }

  const handlePlayerDelete = (playerId: string) => {
    PlayerService.delete(playerId)
    setPlayers(players.filter((p) => p.id !== playerId))
    if (selectedPlayerId === playerId) {
      setSelectedPlayerId(players.length > 1 ? players[0].id : null)
    }
  }

  const handlePlayerDuplicate = (playerId: string) => {
    const duplicated = PlayerService.duplicate(playerId)
    setPlayers([...players, duplicated])
    setSelectedPlayerId(duplicated.id)
  }

  const handleConfigChange = (updates: Partial<PlayerConfig>) => {
    if (!selectedPlayerId) return
    const updatedPlayer = PlayerService.updateConfig(selectedPlayerId, updates)
    setPlayers(players.map((p) => (p.id === selectedPlayerId ? updatedPlayer : p)))
  }

  const handleWeaponAdd = () => {
    if (!selectedPlayerId) return
    const updatedPlayer = PlayerService.addWeapon(selectedPlayerId, 'New Weapon')
    setPlayers(players.map((p) => (p.id === selectedPlayerId ? updatedPlayer : p)))
  }

  const handleWeaponUpdate = (weaponId: string, updates: Partial<WeaponConfig>) => {
    if (!selectedPlayerId) return
    const updatedPlayer = PlayerService.updateWeapon(selectedPlayerId, weaponId, updates)
    setPlayers(players.map((p) => (p.id === selectedPlayerId ? updatedPlayer : p)))
  }

  const handleWeaponRemove = (weaponId: string) => {
    if (!selectedPlayerId) return
    const updatedPlayer = PlayerService.removeWeapon(selectedPlayerId, weaponId)
    setPlayers(players.map((p) => (p.id === selectedPlayerId ? updatedPlayer : p)))
  }

  const handleStreamAdd = (weaponId: string) => {
    if (!selectedPlayerId) return
    const updatedPlayer = PlayerService.addShotStream(selectedPlayerId, weaponId)
    setPlayers(players.map((p) => (p.id === selectedPlayerId ? updatedPlayer : p)))
  }

  const handleStreamUpdate = (weaponId: string, streamId: string, updates: Partial<ShotStream>) => {
    if (!selectedPlayerId) return
    const updatedPlayer = PlayerService.updateShotStream(selectedPlayerId, weaponId, streamId, updates)
    setPlayers(players.map((p) => (p.id === selectedPlayerId ? updatedPlayer : p)))
  }

  const handleStreamRemove = (weaponId: string, streamId: string) => {
    if (!selectedPlayerId) return
    const updatedPlayer = PlayerService.removeShotStream(selectedPlayerId, weaponId, streamId)
    setPlayers(players.map((p) => (p.id === selectedPlayerId ? updatedPlayer : p)))
  }

  const handleAbilityAdd = () => {
    if (!selectedPlayerId) return
    const updatedPlayer = PlayerService.addAbility(selectedPlayerId)
    setPlayers(players.map((p) => (p.id === selectedPlayerId ? updatedPlayer : p)))
  }

  const handleAbilityUpdate = (abilityId: string, updates: Partial<AbilityConfig>) => {
    if (!selectedPlayerId) return
    const updatedPlayer = PlayerService.updateAbility(selectedPlayerId, abilityId, updates)
    setPlayers(players.map((p) => (p.id === selectedPlayerId ? updatedPlayer : p)))
  }

  const handleAbilityRemove = (abilityId: string) => {
    if (!selectedPlayerId) return
    const updatedPlayer = PlayerService.removeAbility(selectedPlayerId, abilityId)
    setPlayers(players.map((p) => (p.id === selectedPlayerId ? updatedPlayer : p)))
  }

  return (
    <div data-testid="player-editor" style={styles.container}>
      {/* Sidebar with player list */}
      <div style={styles.sidebar}>
        <PlayerList
          players={players}
          selectedPlayerId={selectedPlayerId}
          onPlayerSelect={setSelectedPlayerId}
          onPlayerAdd={handlePlayerAdd}
          onPlayerDelete={handlePlayerDelete}
          onPlayerDuplicate={handlePlayerDuplicate}
        />
      </div>

      {/* Main editor area */}
      <div style={styles.main}>
        {selectedPlayer ? (
          <>
            {/* Header */}
            <div style={styles.header}>
              <div>
                <h2 style={styles.headerTitle}>{selectedPlayer.name}</h2>
                <div style={styles.headerSubtitle}>
                  {selectedPlayer.config.weapons.length} weapons &bull;{' '}
                  {selectedPlayer.config.abilities.length} abilities
                </div>
              </div>
            </div>

            {/* Tabs */}
            <div style={styles.tabs}>
              <button
                type="button"
                style={{ ...styles.tab, ...(activeTab === 'config' ? styles.tabActive : {}) }}
                onClick={() => setActiveTab('config')}
              >
                Configuration
              </button>
              <button
                type="button"
                style={{ ...styles.tab, ...(activeTab === 'weapons' ? styles.tabActive : {}) }}
                onClick={() => setActiveTab('weapons')}
              >
                Weapons ({selectedPlayer.config.weapons.length})
              </button>
              <button
                type="button"
                style={{ ...styles.tab, ...(activeTab === 'abilities' ? styles.tabActive : {}) }}
                onClick={() => setActiveTab('abilities')}
              >
                Abilities ({selectedPlayer.config.abilities.length})
              </button>
            </div>

            {/* Content area */}
            <div style={styles.content}>
              <div style={styles.editorPanel}>
                {activeTab === 'config' && (
                  <PlayerConfigPanel
                    config={selectedPlayer.config}
                    onConfigChange={handleConfigChange}
                  />
                )}

                {activeTab === 'weapons' && (
                  <WeaponsPanel
                    weapons={selectedPlayer.config.weapons}
                    onWeaponAdd={handleWeaponAdd}
                    onWeaponUpdate={handleWeaponUpdate}
                    onWeaponRemove={handleWeaponRemove}
                    onStreamAdd={handleStreamAdd}
                    onStreamUpdate={handleStreamUpdate}
                    onStreamRemove={handleStreamRemove}
                  />
                )}

                {activeTab === 'abilities' && (
                  <AbilitiesPanel
                    abilities={selectedPlayer.config.abilities}
                    onAbilityAdd={handleAbilityAdd}
                    onAbilityUpdate={handleAbilityUpdate}
                    onAbilityRemove={handleAbilityRemove}
                  />
                )}
              </div>

              {/* Preview panel */}
              <div style={styles.previewPanel}>
                <div style={styles.previewTitle}>Preview</div>
                <PlayerPreview
                  config={selectedPlayer.config}
                  width={300}
                  height={300}
                  showHitbox={showHitbox}
                  showGrazeRadius={showGrazeRadius}
                  showWeaponStreams={showWeaponStreams}
                  animate={true}
                />
                <div style={styles.previewOptions}>
                  <label style={styles.previewOption}>
                    <input
                      type="checkbox"
                      checked={showHitbox}
                      onChange={(e) => setShowHitbox(e.target.checked)}
                    />
                    Show Hitbox
                  </label>
                  <label style={styles.previewOption}>
                    <input
                      type="checkbox"
                      checked={showGrazeRadius}
                      onChange={(e) => setShowGrazeRadius(e.target.checked)}
                    />
                    Show Graze Radius
                  </label>
                  <label style={styles.previewOption}>
                    <input
                      type="checkbox"
                      checked={showWeaponStreams}
                      onChange={(e) => setShowWeaponStreams(e.target.checked)}
                    />
                    Show Weapon Streams
                  </label>
                </div>
              </div>
            </div>
          </>
        ) : (
          <div style={styles.emptyState}>
            <div style={styles.emptyIcon}>&#128100;</div>
            <div style={styles.emptyText}>No player selected</div>
            <div style={styles.emptyHint}>
              Select a player from the list or create a new one to start editing.
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

// Weapons Panel Component (inline for now, will be extracted in Commit 7.2)
interface WeaponsPanelProps {
  weapons: WeaponConfig[]
  onWeaponAdd: () => void
  onWeaponUpdate: (weaponId: string, updates: Partial<WeaponConfig>) => void
  onWeaponRemove: (weaponId: string) => void
  onStreamAdd: (weaponId: string) => void
  onStreamUpdate: (weaponId: string, streamId: string, updates: Partial<ShotStream>) => void
  onStreamRemove: (weaponId: string, streamId: string) => void
}

function WeaponsPanel({
  weapons,
  onWeaponAdd,
  onWeaponUpdate,
  onWeaponRemove,
  onStreamAdd,
  onStreamUpdate,
  onStreamRemove,
}: WeaponsPanelProps) {
  const [expandedWeaponId, setExpandedWeaponId] = useState<string | null>(
    weapons.length > 0 ? weapons[0].id : null
  )

  const panelStyles: Record<string, CSSProperties> = {
    container: {
      display: 'flex',
      flexDirection: 'column',
      gap: '12px',
    },
    header: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: '8px',
    },
    title: {
      fontSize: '14px',
      fontWeight: 600,
      color: colors.text,
    },
    addButton: {
      padding: '8px 16px',
      backgroundColor: colors.blue,
      border: 'none',
      borderRadius: '6px',
      color: colors.base,
      fontSize: '12px',
      fontWeight: 500,
      cursor: 'pointer',
    },
    weapon: {
      backgroundColor: colors.mantle,
      borderRadius: '8px',
      overflow: 'hidden',
    },
    weaponHeader: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '12px 16px',
      cursor: 'pointer',
      borderBottom: `1px solid ${colors.surface0}`,
    },
    weaponName: {
      fontSize: '13px',
      fontWeight: 500,
      color: colors.text,
    },
    weaponContent: {
      padding: '16px',
    },
    field: {
      display: 'flex',
      flexDirection: 'column',
      gap: '6px',
      marginBottom: '12px',
    },
    label: {
      fontSize: '11px',
      color: colors.overlay,
      textTransform: 'uppercase',
    },
    input: {
      padding: '8px 10px',
      backgroundColor: colors.base,
      border: `1px solid ${colors.surface0}`,
      borderRadius: '6px',
      color: colors.text,
      fontSize: '12px',
    },
    streamSection: {
      marginTop: '16px',
      paddingTop: '16px',
      borderTop: `1px solid ${colors.surface0}`,
    },
    stream: {
      backgroundColor: colors.base,
      borderRadius: '6px',
      padding: '12px',
      marginBottom: '8px',
    },
    row: {
      display: 'flex',
      gap: '8px',
    },
    select: {
      padding: '8px 10px',
      backgroundColor: colors.base,
      border: `1px solid ${colors.surface0}`,
      borderRadius: '6px',
      color: colors.text,
      fontSize: '12px',
      flex: 1,
    },
    deleteButton: {
      padding: '6px 12px',
      backgroundColor: colors.red,
      border: 'none',
      borderRadius: '4px',
      color: colors.base,
      fontSize: '11px',
      cursor: 'pointer',
    },
    emptyState: {
      padding: '40px',
      textAlign: 'center',
      color: colors.overlay,
    },
  }

  return (
    <div style={panelStyles.container}>
      <div style={panelStyles.header}>
        <div style={panelStyles.title}>Weapon Configuration</div>
        <button type="button" style={panelStyles.addButton} onClick={onWeaponAdd}>
          + Add Weapon
        </button>
      </div>

      {weapons.length === 0 ? (
        <div style={panelStyles.emptyState}>
          No weapons configured. Add a weapon to get started.
        </div>
      ) : (
        weapons.map((weapon) => (
          <div key={weapon.id} style={panelStyles.weapon}>
            <div
              style={panelStyles.weaponHeader}
              onClick={() => setExpandedWeaponId(expandedWeaponId === weapon.id ? null : weapon.id)}
            >
              <span style={panelStyles.weaponName}>
                {weapon.name} ({weapon.streams.length} stream{weapon.streams.length !== 1 ? 's' : ''})
              </span>
              <span>{expandedWeaponId === weapon.id ? '▼' : '▶'}</span>
            </div>

            {expandedWeaponId === weapon.id && (
              <div style={panelStyles.weaponContent}>
                <div style={panelStyles.field}>
                  <label style={panelStyles.label}>Name</label>
                  <input
                    type="text"
                    style={panelStyles.input}
                    value={weapon.name}
                    onChange={(e) => onWeaponUpdate(weapon.id, { name: e.target.value })}
                  />
                </div>

                <div style={panelStyles.row}>
                  <div style={{ ...panelStyles.field, flex: 1 }}>
                    <label style={panelStyles.label}>Power Required</label>
                    <input
                      type="number"
                      style={panelStyles.input}
                      value={weapon.powerRequired}
                      onChange={(e) => onWeaponUpdate(weapon.id, { powerRequired: parseInt(e.target.value) || 0 })}
                      min={0}
                    />
                  </div>
                  <div style={{ ...panelStyles.field, flex: 1 }}>
                    <label style={panelStyles.label}>Cooldown (s)</label>
                    <input
                      type="number"
                      style={panelStyles.input}
                      value={weapon.cooldown}
                      onChange={(e) => onWeaponUpdate(weapon.id, { cooldown: parseFloat(e.target.value) || 0 })}
                      min={0}
                      step={0.1}
                    />
                  </div>
                </div>

                <div style={panelStyles.streamSection}>
                  <div style={{ ...panelStyles.header, marginBottom: '12px' }}>
                    <span style={{ fontSize: '12px', color: colors.subtext }}>Shot Streams</span>
                    <button
                      type="button"
                      style={{ ...panelStyles.addButton, padding: '4px 8px', fontSize: '11px' }}
                      onClick={() => onStreamAdd(weapon.id)}
                    >
                      + Stream
                    </button>
                  </div>

                  {weapon.streams.map((stream, index) => (
                    <div key={stream.id} style={panelStyles.stream}>
                      <div style={{ ...panelStyles.header, marginBottom: '8px' }}>
                        <span style={{ fontSize: '11px', color: colors.overlay }}>Stream {index + 1}</span>
                        <button
                          type="button"
                          style={panelStyles.deleteButton}
                          onClick={() => onStreamRemove(weapon.id, stream.id)}
                        >
                          Remove
                        </button>
                      </div>

                      <div style={panelStyles.row}>
                        <div style={{ ...panelStyles.field, flex: 1 }}>
                          <label style={panelStyles.label}>Type</label>
                          <select
                            style={panelStyles.select}
                            value={stream.type}
                            onChange={(e) => onStreamUpdate(weapon.id, stream.id, { type: e.target.value as ShotStream['type'] })}
                          >
                            <option value="straight">Straight</option>
                            <option value="spread">Spread</option>
                            <option value="homing">Homing</option>
                            <option value="laser">Laser</option>
                            <option value="wave">Wave</option>
                          </select>
                        </div>
                        <div style={{ ...panelStyles.field, flex: 1 }}>
                          <label style={panelStyles.label}>Damage</label>
                          <input
                            type="number"
                            style={panelStyles.input}
                            value={stream.damage}
                            onChange={(e) => onStreamUpdate(weapon.id, stream.id, { damage: parseInt(e.target.value) || 0 })}
                            min={0}
                          />
                        </div>
                      </div>

                      <div style={panelStyles.row}>
                        <div style={{ ...panelStyles.field, flex: 1 }}>
                          <label style={panelStyles.label}>Fire Rate</label>
                          <input
                            type="number"
                            style={panelStyles.input}
                            value={stream.fireRate}
                            onChange={(e) => onStreamUpdate(weapon.id, stream.id, { fireRate: parseFloat(e.target.value) || 0 })}
                            min={0}
                          />
                        </div>
                        <div style={{ ...panelStyles.field, flex: 1 }}>
                          <label style={panelStyles.label}>Bullet Speed</label>
                          <input
                            type="number"
                            style={panelStyles.input}
                            value={stream.bulletSpeed}
                            onChange={(e) => onStreamUpdate(weapon.id, stream.id, { bulletSpeed: parseInt(e.target.value) || 0 })}
                            min={0}
                          />
                        </div>
                      </div>

                      <div style={panelStyles.row}>
                        <div style={{ ...panelStyles.field, flex: 1 }}>
                          <label style={panelStyles.label}>Offset X</label>
                          <input
                            type="number"
                            style={panelStyles.input}
                            value={stream.offsetX}
                            onChange={(e) => onStreamUpdate(weapon.id, stream.id, { offsetX: parseInt(e.target.value) || 0 })}
                          />
                        </div>
                        <div style={{ ...panelStyles.field, flex: 1 }}>
                          <label style={panelStyles.label}>Offset Y</label>
                          <input
                            type="number"
                            style={panelStyles.input}
                            value={stream.offsetY}
                            onChange={(e) => onStreamUpdate(weapon.id, stream.id, { offsetY: parseInt(e.target.value) || 0 })}
                          />
                        </div>
                        <div style={{ ...panelStyles.field, flex: 1 }}>
                          <label style={panelStyles.label}>Angle</label>
                          <input
                            type="number"
                            style={panelStyles.input}
                            value={stream.angle}
                            onChange={(e) => onStreamUpdate(weapon.id, stream.id, { angle: parseInt(e.target.value) || 0 })}
                          />
                        </div>
                      </div>

                      {stream.type === 'spread' && (
                        <div style={panelStyles.row}>
                          <div style={{ ...panelStyles.field, flex: 1 }}>
                            <label style={panelStyles.label}>Spread Count</label>
                            <input
                              type="number"
                              style={panelStyles.input}
                              value={stream.spreadCount}
                              onChange={(e) => onStreamUpdate(weapon.id, stream.id, { spreadCount: parseInt(e.target.value) || 1 })}
                              min={1}
                            />
                          </div>
                          <div style={{ ...panelStyles.field, flex: 1 }}>
                            <label style={panelStyles.label}>Spread Angle</label>
                            <input
                              type="number"
                              style={panelStyles.input}
                              value={stream.spreadAngle}
                              onChange={(e) => onStreamUpdate(weapon.id, stream.id, { spreadAngle: parseInt(e.target.value) || 0 })}
                            />
                          </div>
                        </div>
                      )}

                      {stream.type === 'homing' && (
                        <div style={panelStyles.field}>
                          <label style={panelStyles.label}>Homing Strength (deg/s)</label>
                          <input
                            type="number"
                            style={panelStyles.input}
                            value={stream.homingStrength}
                            onChange={(e) => onStreamUpdate(weapon.id, stream.id, { homingStrength: parseInt(e.target.value) || 0 })}
                            min={0}
                          />
                        </div>
                      )}
                    </div>
                  ))}
                </div>

                <button
                  type="button"
                  style={{ ...panelStyles.deleteButton, marginTop: '12px' }}
                  onClick={() => onWeaponRemove(weapon.id)}
                >
                  Delete Weapon
                </button>
              </div>
            )}
          </div>
        ))
      )}
    </div>
  )
}

// Abilities Panel Component (inline for now, will be extracted in Commit 7.3)
interface AbilitiesPanelProps {
  abilities: AbilityConfig[]
  onAbilityAdd: () => void
  onAbilityUpdate: (abilityId: string, updates: Partial<AbilityConfig>) => void
  onAbilityRemove: (abilityId: string) => void
}

function AbilitiesPanel({
  abilities,
  onAbilityAdd,
  onAbilityUpdate,
  onAbilityRemove,
}: AbilitiesPanelProps) {
  const panelStyles: Record<string, CSSProperties> = {
    container: {
      display: 'flex',
      flexDirection: 'column',
      gap: '12px',
    },
    header: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: '8px',
    },
    title: {
      fontSize: '14px',
      fontWeight: 600,
      color: colors.text,
    },
    addButton: {
      padding: '8px 16px',
      backgroundColor: colors.mauve,
      border: 'none',
      borderRadius: '6px',
      color: colors.base,
      fontSize: '12px',
      fontWeight: 500,
      cursor: 'pointer',
    },
    ability: {
      backgroundColor: colors.mantle,
      borderRadius: '8px',
      padding: '16px',
    },
    field: {
      display: 'flex',
      flexDirection: 'column',
      gap: '6px',
      marginBottom: '12px',
    },
    label: {
      fontSize: '11px',
      color: colors.overlay,
      textTransform: 'uppercase',
    },
    input: {
      padding: '8px 10px',
      backgroundColor: colors.base,
      border: `1px solid ${colors.surface0}`,
      borderRadius: '6px',
      color: colors.text,
      fontSize: '12px',
    },
    select: {
      padding: '8px 10px',
      backgroundColor: colors.base,
      border: `1px solid ${colors.surface0}`,
      borderRadius: '6px',
      color: colors.text,
      fontSize: '12px',
    },
    row: {
      display: 'flex',
      gap: '8px',
    },
    checkbox: {
      display: 'flex',
      alignItems: 'center',
      gap: '8px',
      marginBottom: '8px',
    },
    deleteButton: {
      padding: '6px 12px',
      backgroundColor: colors.red,
      border: 'none',
      borderRadius: '4px',
      color: colors.base,
      fontSize: '11px',
      cursor: 'pointer',
    },
    emptyState: {
      padding: '40px',
      textAlign: 'center',
      color: colors.overlay,
    },
  }

  return (
    <div style={panelStyles.container}>
      <div style={panelStyles.header}>
        <div style={panelStyles.title}>Ability Configuration</div>
        <button type="button" style={panelStyles.addButton} onClick={onAbilityAdd}>
          + Add Ability
        </button>
      </div>

      {abilities.length === 0 ? (
        <div style={panelStyles.emptyState}>
          No abilities configured. Add an ability to get started.
        </div>
      ) : (
        abilities.map((ability) => (
          <div key={ability.id} style={panelStyles.ability}>
            <div style={panelStyles.row}>
              <div style={{ ...panelStyles.field, flex: 1 }}>
                <label style={panelStyles.label}>Name</label>
                <input
                  type="text"
                  style={panelStyles.input}
                  value={ability.name}
                  onChange={(e) => onAbilityUpdate(ability.id, { name: e.target.value })}
                />
              </div>
              <div style={{ ...panelStyles.field, flex: 1 }}>
                <label style={panelStyles.label}>Type</label>
                <select
                  style={panelStyles.select}
                  value={ability.type}
                  onChange={(e) => onAbilityUpdate(ability.id, { type: e.target.value as AbilityConfig['type'] })}
                >
                  <option value="bomb">Bomb</option>
                  <option value="shield">Shield</option>
                  <option value="slowmo">Slow Motion</option>
                  <option value="dash">Dash</option>
                  <option value="absorb">Absorb</option>
                </select>
              </div>
            </div>

            <div style={panelStyles.row}>
              <div style={{ ...panelStyles.field, flex: 1 }}>
                <label style={panelStyles.label}>Starting Stock</label>
                <input
                  type="number"
                  style={panelStyles.input}
                  value={ability.startingStock}
                  onChange={(e) => onAbilityUpdate(ability.id, { startingStock: parseInt(e.target.value) || 0 })}
                  min={0}
                />
              </div>
              <div style={{ ...panelStyles.field, flex: 1 }}>
                <label style={panelStyles.label}>Max Stock</label>
                <input
                  type="number"
                  style={panelStyles.input}
                  value={ability.maxStock}
                  onChange={(e) => onAbilityUpdate(ability.id, { maxStock: parseInt(e.target.value) || 1 })}
                  min={1}
                />
              </div>
            </div>

            <div style={panelStyles.row}>
              <div style={{ ...panelStyles.field, flex: 1 }}>
                <label style={panelStyles.label}>Duration (s)</label>
                <input
                  type="number"
                  style={panelStyles.input}
                  value={ability.duration}
                  onChange={(e) => onAbilityUpdate(ability.id, { duration: parseFloat(e.target.value) || 0 })}
                  min={0}
                  step={0.1}
                />
              </div>
              <div style={{ ...panelStyles.field, flex: 1 }}>
                <label style={panelStyles.label}>Cooldown (s)</label>
                <input
                  type="number"
                  style={panelStyles.input}
                  value={ability.cooldown}
                  onChange={(e) => onAbilityUpdate(ability.id, { cooldown: parseFloat(e.target.value) || 0 })}
                  min={0}
                  step={0.1}
                />
              </div>
            </div>

            <div style={panelStyles.row}>
              <div style={{ ...panelStyles.field, flex: 1 }}>
                <label style={panelStyles.label}>Damage</label>
                <input
                  type="number"
                  style={panelStyles.input}
                  value={ability.damage}
                  onChange={(e) => onAbilityUpdate(ability.id, { damage: parseInt(e.target.value) || 0 })}
                  min={0}
                />
              </div>
              <div style={{ ...panelStyles.field, flex: 1 }}>
                <label style={panelStyles.label}>Radius (px)</label>
                <input
                  type="number"
                  style={panelStyles.input}
                  value={ability.radius}
                  onChange={(e) => onAbilityUpdate(ability.id, { radius: parseInt(e.target.value) || 0 })}
                  min={0}
                />
              </div>
            </div>

            <div style={panelStyles.checkbox}>
              <input
                type="checkbox"
                checked={ability.clearsBullets}
                onChange={(e) => onAbilityUpdate(ability.id, { clearsBullets: e.target.checked })}
              />
              <span style={{ fontSize: '12px', color: colors.text }}>Clears Bullets on Screen</span>
            </div>

            <div style={panelStyles.checkbox}>
              <input
                type="checkbox"
                checked={ability.grantsInvincibility}
                onChange={(e) => onAbilityUpdate(ability.id, { grantsInvincibility: e.target.checked })}
              />
              <span style={{ fontSize: '12px', color: colors.text }}>Grants Invincibility</span>
            </div>

            {ability.grantsInvincibility && (
              <div style={panelStyles.field}>
                <label style={panelStyles.label}>Invincibility Duration (s)</label>
                <input
                  type="number"
                  style={panelStyles.input}
                  value={ability.invincibilityDuration}
                  onChange={(e) => onAbilityUpdate(ability.id, { invincibilityDuration: parseFloat(e.target.value) || 0 })}
                  min={0}
                  step={0.1}
                />
              </div>
            )}

            <button
              type="button"
              style={panelStyles.deleteButton}
              onClick={() => onAbilityRemove(ability.id)}
            >
              Delete Ability
            </button>
          </div>
        ))
      )}
    </div>
  )
}

export default PlayerEditor
