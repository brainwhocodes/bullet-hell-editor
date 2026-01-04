/**
 * Player list component.
 *
 * Displays a list of players with selection, add, and delete functionality.
 *
 * @module components/PlayerList
 */

import { useState, type CSSProperties } from 'react'
import type { Player } from '../types/player'

export interface PlayerListProps {
  players: Player[]
  selectedPlayerId: string | null
  onPlayerSelect: (playerId: string) => void
  onPlayerAdd: () => void
  onPlayerDelete: (playerId: string) => void
  onPlayerDuplicate: (playerId: string) => void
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
  mauve: '#cba6f7',
}

const styles: Record<string, CSSProperties> = {
  container: {
    display: 'flex',
    flexDirection: 'column',
    height: '100%',
    backgroundColor: colors.mantle,
  },
  header: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '16px',
    borderBottom: `1px solid ${colors.surface0}`,
  },
  title: {
    fontSize: '14px',
    fontWeight: 600,
    color: colors.text,
    margin: 0,
  },
  addButton: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    padding: '6px 12px',
    backgroundColor: colors.blue,
    border: 'none',
    borderRadius: '6px',
    color: colors.base,
    fontSize: '12px',
    fontWeight: 500,
    cursor: 'pointer',
    transition: 'background-color 0.15s ease',
  },
  list: {
    flex: 1,
    overflow: 'auto',
    padding: '8px',
  },
  listItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    padding: '12px',
    backgroundColor: colors.base,
    borderRadius: '8px',
    marginBottom: '6px',
    cursor: 'pointer',
    transition: 'all 0.15s ease',
    border: '1px solid transparent',
  },
  listItemHover: {
    backgroundColor: colors.surface0,
  },
  listItemSelected: {
    backgroundColor: colors.surface0,
    borderColor: colors.blue,
  },
  playerIcon: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: '36px',
    height: '36px',
    borderRadius: '50%',
    fontSize: '18px',
  },
  playerInfo: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    gap: '2px',
    minWidth: 0,
  },
  playerName: {
    fontSize: '13px',
    fontWeight: 500,
    color: colors.text,
    whiteSpace: 'nowrap',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
  },
  playerStats: {
    fontSize: '11px',
    color: colors.overlay,
    whiteSpace: 'nowrap',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
  },
  actions: {
    display: 'flex',
    gap: '4px',
    opacity: 0,
    transition: 'opacity 0.15s ease',
  },
  actionsVisible: {
    opacity: 1,
  },
  actionButton: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: '28px',
    height: '28px',
    backgroundColor: 'transparent',
    border: 'none',
    borderRadius: '4px',
    color: colors.overlay,
    fontSize: '14px',
    cursor: 'pointer',
    transition: 'all 0.15s ease',
  },
  actionButtonHover: {
    backgroundColor: colors.surface1,
    color: colors.text,
  },
  deleteButtonHover: {
    backgroundColor: colors.red,
    color: colors.base,
  },
  emptyState: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '40px 20px',
    textAlign: 'center',
  },
  emptyIcon: {
    fontSize: '48px',
    marginBottom: '16px',
    opacity: 0.5,
  },
  emptyText: {
    fontSize: '14px',
    color: colors.overlay,
    marginBottom: '16px',
  },
}

export function PlayerList({
  players,
  selectedPlayerId,
  onPlayerSelect,
  onPlayerAdd,
  onPlayerDelete,
  onPlayerDuplicate,
}: PlayerListProps) {
  const [hoveredId, setHoveredId] = useState<string | null>(null)
  const [hoveredAction, setHoveredAction] = useState<string | null>(null)

  return (
    <div data-testid="player-list" style={styles.container}>
      <div style={styles.header}>
        <h3 style={styles.title}>Players ({players.length})</h3>
        <button
          type="button"
          data-testid="add-player-button"
          style={styles.addButton}
          onClick={onPlayerAdd}
        >
          + Add Player
        </button>
      </div>

      <div style={styles.list}>
        {players.length === 0 ? (
          <div style={styles.emptyState}>
            <div style={styles.emptyIcon}>&#128100;</div>
            <div style={styles.emptyText}>
              No players created yet.
              <br />
              Add a player to get started.
            </div>
            <button
              type="button"
              style={styles.addButton}
              onClick={onPlayerAdd}
            >
              + Create Player
            </button>
          </div>
        ) : (
          players.map((player) => {
            const isSelected = player.id === selectedPlayerId
            const isHovered = hoveredId === player.id
            const weaponCount = player.config.weapons.length
            const abilityCount = player.config.abilities.length

            return (
              <div
                key={player.id}
                data-testid={`player-item-${player.id}`}
                style={{
                  ...styles.listItem,
                  ...(isHovered && !isSelected ? styles.listItemHover : {}),
                  ...(isSelected ? styles.listItemSelected : {}),
                }}
                onClick={() => onPlayerSelect(player.id)}
                onMouseEnter={() => setHoveredId(player.id)}
                onMouseLeave={() => setHoveredId(null)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') onPlayerSelect(player.id)
                }}
              >
                <div
                  style={{
                    ...styles.playerIcon,
                    backgroundColor: player.config.previewColor,
                    color: colors.base,
                  }}
                >
                  &#9650;
                </div>
                <div style={styles.playerInfo}>
                  <div style={styles.playerName}>{player.name}</div>
                  <div style={styles.playerStats}>
                    {weaponCount} weapon{weaponCount !== 1 ? 's' : ''} &bull;{' '}
                    {abilityCount} abilit{abilityCount !== 1 ? 'ies' : 'y'} &bull;{' '}
                    {player.config.startingLives} lives
                  </div>
                </div>
                <div
                  style={{
                    ...styles.actions,
                    ...(isHovered || isSelected ? styles.actionsVisible : {}),
                  }}
                >
                  <button
                    type="button"
                    data-testid={`duplicate-player-${player.id}`}
                    style={{
                      ...styles.actionButton,
                      ...(hoveredAction === `dup-${player.id}` ? styles.actionButtonHover : {}),
                    }}
                    onClick={(e) => {
                      e.stopPropagation()
                      onPlayerDuplicate(player.id)
                    }}
                    onMouseEnter={() => setHoveredAction(`dup-${player.id}`)}
                    onMouseLeave={() => setHoveredAction(null)}
                    title="Duplicate"
                  >
                    &#128464;
                  </button>
                  <button
                    type="button"
                    data-testid={`delete-player-${player.id}`}
                    style={{
                      ...styles.actionButton,
                      ...(hoveredAction === `del-${player.id}` ? styles.deleteButtonHover : {}),
                    }}
                    onClick={(e) => {
                      e.stopPropagation()
                      onPlayerDelete(player.id)
                    }}
                    onMouseEnter={() => setHoveredAction(`del-${player.id}`)}
                    onMouseLeave={() => setHoveredAction(null)}
                    title="Delete"
                  >
                    &#128465;
                  </button>
                </div>
              </div>
            )
          })
        )}
      </div>
    </div>
  )
}

export default PlayerList
