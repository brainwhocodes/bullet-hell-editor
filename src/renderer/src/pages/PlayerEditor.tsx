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
import { WeaponConfigPanel } from '../components/WeaponConfigPanel'
import { AbilityConfigPanel } from '../components/AbilityConfigPanel'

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
                  <WeaponConfigPanel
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
                  <AbilityConfigPanel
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

export default PlayerEditor
