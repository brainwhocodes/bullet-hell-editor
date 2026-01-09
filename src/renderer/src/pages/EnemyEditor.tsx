/**
 * Enemy Editor page.
 *
 * Main interface for creating and editing enemy configurations,
 * including hitbox, patterns, movement, and visual settings.
 *
 * @module pages/EnemyEditor
 */

import { useState, useCallback, type CSSProperties } from 'react'
import { EnemyList, type EnemyListItem } from '../components/EnemyList'
import { EnemyPreview } from '../components/EnemyPreview'
import { EnemyConfigPanel } from '../components/EnemyConfigPanel'
import { HitboxConfigPanel } from '../components/HitboxConfigPanel'
import { PatternAssignmentPanel } from '../components/PatternAssignmentPanel'
import { MovementConfigPanel } from '../components/MovementConfigPanel'
import type { EnemyConfig, HitboxConfig, PatternAssignment, MovementConfig } from '../types/enemy'
import { createDefaultEnemyConfig } from '../types/enemy'
import { colors } from '../theme/colors'

/**
 * Extended enemy type with full configuration data.
 */
interface EnemyWithConfig extends EnemyListItem {
  /** Complete enemy configuration */
  config: EnemyConfig
}

const styles: Record<string, CSSProperties> = {
  container: {
    display: 'flex',
    height: '100%',
    width: '100%',
    backgroundColor: colors.base,
    overflow: 'hidden',
  },
  leftPanel: {
    width: '260px',
    flexShrink: 0,
    display: 'flex',
    flexDirection: 'column',
    overflow: 'hidden',
  },
  centerArea: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    overflow: 'hidden',
    padding: '16px',
  },
  header: {
    display: 'flex',
    alignItems: 'center',
    gap: '16px',
    marginBottom: '16px',
    flexShrink: 0,
  },
  nameInputContainer: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    flex: 1,
    maxWidth: '400px',
  },
  nameLabel: {
    fontSize: '13px',
    fontWeight: 500,
    color: colors.subtext0,
    flexShrink: 0,
  },
  nameInput: {
    flex: 1,
    padding: '8px 12px',
    backgroundColor: colors.surface0,
    border: `1px solid ${colors.surface1}`,
    borderRadius: '6px',
    color: colors.text,
    fontSize: '14px',
    outline: 'none',
    transition: 'border-color 0.15s ease',
  },
  nameInputFocus: {
    borderColor: colors.blue,
  },
  previewContainer: {
    flex: 1,
    display: 'flex',
    overflow: 'hidden',
    backgroundColor: colors.mantle,
    borderRadius: '8px',
    border: `1px solid ${colors.surface0}`,
  },
  rightPanel: {
    width: '300px',
    flexShrink: 0,
    display: 'flex',
    flexDirection: 'column',
    backgroundColor: colors.mantle,
    borderLeft: `1px solid ${colors.surface0}`,
    overflow: 'hidden',
  },
  rightPanelHeader: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '12px 16px',
    borderBottom: `1px solid ${colors.surface0}`,
  },
  rightPanelTitle: {
    fontSize: '13px',
    fontWeight: 600,
    color: colors.text,
    margin: 0,
  },
  configArea: {
    flex: 1,
    overflowY: 'auto',
  },
  tabContainer: {
    display: 'flex',
    borderBottom: `1px solid ${colors.surface0}`,
    backgroundColor: colors.base,
  },
  tab: {
    flex: 1,
    padding: '10px 16px',
    border: 'none',
    backgroundColor: 'transparent',
    color: colors.overlay0,
    fontSize: '12px',
    fontWeight: 500,
    cursor: 'pointer',
    transition: 'all 0.15s ease',
    borderBottom: '2px solid transparent',
  },
  tabActive: {
    color: colors.text,
    borderBottomColor: colors.blue,
    backgroundColor: colors.mantle,
  },
  tabHover: {
    color: colors.subtext0,
    backgroundColor: '#252536',
  },
  noSelection: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    height: '100%',
    padding: '32px 16px',
    textAlign: 'center',
  },
  noSelectionIcon: {
    fontSize: '32px',
    color: colors.surface1,
    marginBottom: '12px',
  },
  noSelectionText: {
    fontSize: '13px',
    color: colors.overlay0,
  },
}

// Generate a unique ID
function generateId(): string {
  return `enemy-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
}

// Sample available patterns for pattern assignment
const availablePatterns = [
  { id: 'spiral-1', name: 'Spiral Pattern' },
  { id: 'circular-1', name: 'Circular Burst' },
  { id: 'aimed-1', name: 'Aimed Shot' },
]

// Initial sample enemies
const initialEnemies: EnemyWithConfig[] = [
  {
    id: 'enemy-1',
    name: 'Basic Drone',
    visualType: 'basic',
    config: {
      ...createDefaultEnemyConfig('enemy-1'),
      name: 'Basic Drone',
      visualType: 'basic',
      size: 'small',
      health: 50,
      scoreValue: 100,
      previewColor: '#89b4fa',
    },
  },
  {
    id: 'enemy-2',
    name: 'Elite Guard',
    visualType: 'elite',
    config: {
      ...createDefaultEnemyConfig('enemy-2'),
      name: 'Elite Guard',
      visualType: 'elite',
      size: 'medium',
      health: 200,
      scoreValue: 500,
      previewColor: '#cba6f7',
    },
  },
  {
    id: 'enemy-3',
    name: 'Boss Alpha',
    visualType: 'boss',
    config: {
      ...createDefaultEnemyConfig('enemy-3'),
      name: 'Boss Alpha',
      visualType: 'boss',
      size: 'huge',
      health: 5000,
      scoreValue: 10000,
      previewColor: '#f38ba8',
    },
  },
]

export function EnemyEditor() {
  const [enemies, setEnemies] = useState<EnemyWithConfig[]>(initialEnemies)
  const [selectedEnemyId, setSelectedEnemyId] = useState<string | null>(
    initialEnemies[0]?.id ?? null
  )
  const [nameInputFocused, setNameInputFocused] = useState(false)
  const [activeTab, setActiveTab] = useState<'properties' | 'hitbox' | 'movement' | 'patterns'>('properties')
  const [hoveredTab, setHoveredTab] = useState<'properties' | 'hitbox' | 'movement' | 'patterns' | null>(null)

  const selectedEnemy = enemies.find((e) => e.id === selectedEnemyId) ?? null

  const handleEnemySelect = useCallback((enemy: EnemyListItem) => {
    setSelectedEnemyId(enemy.id)
  }, [])

  const handleEnemyCreate = useCallback(() => {
    const id = generateId()
    const newEnemy: EnemyWithConfig = {
      id,
      name: `New Enemy ${enemies.length + 1}`,
      visualType: 'basic',
      config: createDefaultEnemyConfig(id),
    }
    newEnemy.config.name = newEnemy.name
    setEnemies((prev) => [...prev, newEnemy])
    setSelectedEnemyId(id)
  }, [enemies.length])

  const handleEnemyDelete = useCallback(
    (enemyId: string) => {
      setEnemies((prev) => {
        const newEnemies = prev.filter((e) => e.id !== enemyId)
        if (selectedEnemyId === enemyId) {
          const index = prev.findIndex((e) => e.id === enemyId)
          const newSelectedIndex = Math.max(0, index - 1)
          setSelectedEnemyId(newEnemies[newSelectedIndex]?.id ?? null)
        }
        return newEnemies
      })
    },
    [selectedEnemyId]
  )

  const handleEnemyRename = useCallback((enemyId: string, newName: string) => {
    setEnemies((prev) =>
      prev.map((e) =>
        e.id === enemyId
          ? {
              ...e,
              name: newName,
              config: { ...e.config, name: newName },
            }
          : e
      )
    )
  }, [])

  const handleNameInputChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const newName = e.target.value
      if (selectedEnemyId) {
        handleEnemyRename(selectedEnemyId, newName)
      }
    },
    [selectedEnemyId, handleEnemyRename]
  )

  const handleConfigUpdate = useCallback(
    (updates: Partial<EnemyConfig>) => {
      if (!selectedEnemyId) return

      setEnemies((prev) =>
        prev.map((e) => {
          if (e.id !== selectedEnemyId) return e
          const updatedConfig = { ...e.config, ...updates }
          return {
            ...e,
            name: updates.name ?? e.name,
            visualType: updates.visualType ?? e.visualType,
            config: updatedConfig,
          }
        })
      )
    },
    [selectedEnemyId]
  )

  const handleHitboxUpdate = useCallback(
    (updates: Partial<HitboxConfig>) => {
      if (!selectedEnemyId) return

      setEnemies((prev) =>
        prev.map((e) => {
          if (e.id !== selectedEnemyId) return e
          return {
            ...e,
            config: {
              ...e.config,
              hitbox: { ...e.config.hitbox, ...updates },
            },
          }
        })
      )
    },
    [selectedEnemyId]
  )

  const handlePatternsUpdate = useCallback(
    (patterns: PatternAssignment[]) => {
      if (!selectedEnemyId) return

      setEnemies((prev) =>
        prev.map((e) => {
          if (e.id !== selectedEnemyId) return e
          return {
            ...e,
            config: {
              ...e.config,
              patterns,
            },
          }
        })
      )
    },
    [selectedEnemyId]
  )

  const handleMovementUpdate = useCallback(
    (updates: Partial<MovementConfig>) => {
      if (!selectedEnemyId) return

      setEnemies((prev) =>
        prev.map((e) => {
          if (e.id !== selectedEnemyId) return e
          return {
            ...e,
            config: {
              ...e.config,
              movement: { ...e.config.movement, ...updates },
            },
          }
        })
      )
    },
    [selectedEnemyId]
  )

  return (
    <div data-testid="enemy-editor" style={styles.container}>
      <div style={styles.leftPanel}>
        <EnemyList
          enemies={enemies}
          selectedEnemyId={selectedEnemyId ?? undefined}
          onEnemySelect={handleEnemySelect}
          onEnemyCreate={handleEnemyCreate}
          onEnemyDelete={handleEnemyDelete}
          onEnemyRename={handleEnemyRename}
        />
      </div>

      <div style={styles.centerArea}>
        <div style={styles.header}>
          <div style={styles.nameInputContainer}>
            <label style={styles.nameLabel}>Name:</label>
            <input
              type="text"
              data-testid="enemy-name-header-input"
              value={selectedEnemy?.name ?? ''}
              onChange={handleNameInputChange}
              disabled={!selectedEnemy}
              placeholder={selectedEnemy ? 'Enter enemy name' : 'No enemy selected'}
              style={{
                ...styles.nameInput,
                ...(nameInputFocused ? styles.nameInputFocus : {}),
                cursor: selectedEnemy ? 'text' : 'not-allowed',
                opacity: selectedEnemy ? 1 : 0.6,
              }}
              onFocus={() => setNameInputFocused(true)}
              onBlur={() => setNameInputFocused(false)}
            />
          </div>
        </div>

        <div style={styles.previewContainer}>
          <EnemyPreview
            enemy={selectedEnemy?.config ?? null}
            showHitbox={true}
            showGrid={true}
          />
        </div>
      </div>

      <div style={styles.rightPanel} data-testid="enemy-config-sidebar">
        <div style={styles.rightPanelHeader}>
          <h3 style={styles.rightPanelTitle}>Enemy Configuration</h3>
        </div>

        {selectedEnemy ? (
          <>
            <div style={styles.tabContainer}>
              <button
                type="button"
                data-testid="properties-tab"
                style={{
                  ...styles.tab,
                  ...(activeTab === 'properties' ? styles.tabActive : {}),
                  ...(hoveredTab === 'properties' && activeTab !== 'properties'
                    ? styles.tabHover
                    : {}),
                }}
                onClick={() => setActiveTab('properties')}
                onMouseEnter={() => setHoveredTab('properties')}
                onMouseLeave={() => setHoveredTab(null)}
              >
                Properties
              </button>
              <button
                type="button"
                data-testid="hitbox-tab"
                style={{
                  ...styles.tab,
                  ...(activeTab === 'hitbox' ? styles.tabActive : {}),
                  ...(hoveredTab === 'hitbox' && activeTab !== 'hitbox' ? styles.tabHover : {}),
                }}
                onClick={() => setActiveTab('hitbox')}
                onMouseEnter={() => setHoveredTab('hitbox')}
                onMouseLeave={() => setHoveredTab(null)}
              >
                Hitbox
              </button>
              <button
                type="button"
                data-testid="movement-tab"
                style={{
                  ...styles.tab,
                  ...(activeTab === 'movement' ? styles.tabActive : {}),
                  ...(hoveredTab === 'movement' && activeTab !== 'movement'
                    ? styles.tabHover
                    : {}),
                }}
                onClick={() => setActiveTab('movement')}
                onMouseEnter={() => setHoveredTab('movement')}
                onMouseLeave={() => setHoveredTab(null)}
              >
                Movement
              </button>
              <button
                type="button"
                data-testid="patterns-tab"
                style={{
                  ...styles.tab,
                  ...(activeTab === 'patterns' ? styles.tabActive : {}),
                  ...(hoveredTab === 'patterns' && activeTab !== 'patterns'
                    ? styles.tabHover
                    : {}),
                }}
                onClick={() => setActiveTab('patterns')}
                onMouseEnter={() => setHoveredTab('patterns')}
                onMouseLeave={() => setHoveredTab(null)}
              >
                Patterns
              </button>
            </div>

            <div style={styles.configArea}>
              {activeTab === 'properties' && (
                <EnemyConfigPanel
                  config={selectedEnemy.config}
                  onConfigChange={handleConfigUpdate}
                  disabled={!selectedEnemy}
                />
              )}
              {activeTab === 'hitbox' && (
                <HitboxConfigPanel
                  config={selectedEnemy.config.hitbox}
                  onConfigChange={handleHitboxUpdate}
                  disabled={!selectedEnemy}
                />
              )}
              {activeTab === 'movement' && (
                <MovementConfigPanel
                  config={selectedEnemy.config.movement}
                  onConfigChange={handleMovementUpdate}
                  disabled={!selectedEnemy}
                />
              )}
              {activeTab === 'patterns' && (
                <PatternAssignmentPanel
                  patterns={selectedEnemy.config.patterns}
                  availablePatterns={availablePatterns}
                  onPatternsChange={handlePatternsUpdate}
                  disabled={!selectedEnemy}
                />
              )}
            </div>
          </>
        ) : (
          <div style={styles.noSelection}>
            <div style={styles.noSelectionIcon}>&#128126;</div>
            <div style={styles.noSelectionText}>
              Select an enemy to configure its properties
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default EnemyEditor
