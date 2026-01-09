/**
 * Power-up editor page component.
 *
 * Provides a comprehensive interface for creating and editing power-ups,
 * including visual configuration and collection effects.
 *
 * @module pages/PowerUpEditor
 */

import { useState, useCallback, useEffect, type CSSProperties } from 'react'
import { PowerUpList, type PowerUpListItem } from '../components/PowerUpList'
import { PowerUpPreview } from '../components/PowerUpPreview'
import { PowerUpConfigPanel } from '../components/PowerUpConfigPanel'
import { PowerUpVisualPanel } from '../components/PowerUpVisualPanel'
import powerUpService from '../services/PowerUpService'
import type { PowerUp, PowerUpConfig, PowerUpVisual, CollectionEffect } from '../types/powerup'
import { colors } from '../theme/colors'

/**
 * Props for the PowerUpEditor component.
 */
export interface PowerUpEditorProps {
  /** ID of the current project */
  projectId: string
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
    width: '320px',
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

export function PowerUpEditor({ projectId }: PowerUpEditorProps) {
  const [powerUps, setPowerUps] = useState<PowerUp[]>([])
  const [selectedPowerUpId, setSelectedPowerUpId] = useState<string | null>(null)
  const [nameInputFocused, setNameInputFocused] = useState(false)
  const [activeTab, setActiveTab] = useState<'properties' | 'visual'>('properties')
  const [hoveredTab, setHoveredTab] = useState<'properties' | 'visual' | null>(null)

  // Load power-ups on mount
  useEffect(() => {
    const loadPowerUps = async () => {
      const loaded = await powerUpService.getPowerUps(projectId)
      setPowerUps(loaded)
      if (loaded.length > 0 && !selectedPowerUpId) {
        setSelectedPowerUpId(loaded[0].id)
      }
    }
    loadPowerUps()
  }, [projectId])

  const selectedPowerUp = powerUps.find((p) => p.id === selectedPowerUpId) ?? null

  const powerUpListItems: PowerUpListItem[] = powerUps.map((p) => ({
    id: p.id,
    name: p.name,
    category: p.config.category,
    rarity: p.config.rarity,
  }))

  const handlePowerUpSelect = useCallback((item: PowerUpListItem) => {
    setSelectedPowerUpId(item.id)
  }, [])

  const handlePowerUpCreate = useCallback(async () => {
    const newPowerUp = await powerUpService.createPowerUp(
      projectId,
      `New Power-Up ${powerUps.length + 1}`
    )
    setPowerUps((prev) => [newPowerUp, ...prev])
    setSelectedPowerUpId(newPowerUp.id)
  }, [projectId, powerUps.length])

  const handlePowerUpDelete = useCallback(
    async (powerUpId: string) => {
      await powerUpService.deletePowerUp(powerUpId)
      setPowerUps((prev) => {
        const newPowerUps = prev.filter((p) => p.id !== powerUpId)
        if (selectedPowerUpId === powerUpId) {
          const index = prev.findIndex((p) => p.id === powerUpId)
          const newSelectedIndex = Math.max(0, index - 1)
          setSelectedPowerUpId(newPowerUps[newSelectedIndex]?.id ?? null)
        }
        return newPowerUps
      })
    },
    [selectedPowerUpId]
  )

  const handlePowerUpRename = useCallback(async (powerUpId: string, newName: string) => {
    const updated = await powerUpService.renamePowerUp(powerUpId, newName)
    setPowerUps((prev) =>
      prev.map((p) => (p.id === powerUpId ? updated : p))
    )
  }, [])

  const handlePowerUpDuplicate = useCallback(
    async (powerUpId: string) => {
      const duplicated = await powerUpService.duplicatePowerUp(powerUpId)
      setPowerUps((prev) => [duplicated, ...prev])
      setSelectedPowerUpId(duplicated.id)
    },
    []
  )

  const handleNameInputChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const newName = e.target.value
      if (selectedPowerUpId) {
        handlePowerUpRename(selectedPowerUpId, newName)
      }
    },
    [selectedPowerUpId, handlePowerUpRename]
  )

  const handleConfigUpdate = useCallback(
    async (updates: Partial<PowerUpConfig>) => {
      if (!selectedPowerUpId) return

      const updated = await powerUpService.updatePowerUpConfig(selectedPowerUpId, updates)
      setPowerUps((prev) =>
        prev.map((p) => (p.id === selectedPowerUpId ? updated : p))
      )
    },
    [selectedPowerUpId]
  )

  const handleVisualUpdate = useCallback(
    async (updates: Partial<PowerUpVisual>) => {
      if (!selectedPowerUpId || !selectedPowerUp) return

      const updatedVisual = { ...selectedPowerUp.config.visual, ...updates }
      await handleConfigUpdate({ visual: updatedVisual })
    },
    [selectedPowerUpId, selectedPowerUp, handleConfigUpdate]
  )

  const handleEffectUpdate = useCallback(
    async (updates: Partial<CollectionEffect>) => {
      if (!selectedPowerUpId || !selectedPowerUp) return

      const updatedEffect = { ...selectedPowerUp.config.collectionEffect, ...updates }
      await handleConfigUpdate({ collectionEffect: updatedEffect })
    },
    [selectedPowerUpId, selectedPowerUp, handleConfigUpdate]
  )

  return (
    <div data-testid="powerup-editor" style={styles.container}>
      <div style={styles.leftPanel}>
        <PowerUpList
          powerUps={powerUpListItems}
          selectedPowerUpId={selectedPowerUpId ?? undefined}
          onPowerUpSelect={handlePowerUpSelect}
          onPowerUpCreate={handlePowerUpCreate}
          onPowerUpDelete={handlePowerUpDelete}
          onPowerUpRename={handlePowerUpRename}
          onPowerUpDuplicate={handlePowerUpDuplicate}
        />
      </div>

      <div style={styles.centerArea}>
        <div style={styles.header}>
          <div style={styles.nameInputContainer}>
            <label style={styles.nameLabel}>Name:</label>
            <input
              type="text"
              data-testid="powerup-name-header-input"
              value={selectedPowerUp?.name ?? ''}
              onChange={handleNameInputChange}
              disabled={!selectedPowerUp}
              placeholder={selectedPowerUp ? 'Enter power-up name' : 'No power-up selected'}
              style={{
                ...styles.nameInput,
                ...(nameInputFocused ? styles.nameInputFocus : {}),
                cursor: selectedPowerUp ? 'text' : 'not-allowed',
                opacity: selectedPowerUp ? 1 : 0.6,
              }}
              onFocus={() => setNameInputFocused(true)}
              onBlur={() => setNameInputFocused(false)}
            />
          </div>
        </div>

        <div style={styles.previewContainer}>
          <PowerUpPreview
            config={selectedPowerUp?.config ?? null}
            showGrid={true}
            animate={true}
          />
        </div>
      </div>

      <div style={styles.rightPanel} data-testid="powerup-config-sidebar">
        <div style={styles.rightPanelHeader}>
          <h3 style={styles.rightPanelTitle}>Power-Up Configuration</h3>
        </div>

        {selectedPowerUp ? (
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
                data-testid="visual-tab"
                style={{
                  ...styles.tab,
                  ...(activeTab === 'visual' ? styles.tabActive : {}),
                  ...(hoveredTab === 'visual' && activeTab !== 'visual'
                    ? styles.tabHover
                    : {}),
                }}
                onClick={() => setActiveTab('visual')}
                onMouseEnter={() => setHoveredTab('visual')}
                onMouseLeave={() => setHoveredTab(null)}
              >
                Visual
              </button>
            </div>

            <div style={styles.configArea}>
              {activeTab === 'properties' && (
                <PowerUpConfigPanel
                  config={selectedPowerUp.config}
                  onConfigChange={handleConfigUpdate}
                  disabled={!selectedPowerUp}
                />
              )}
              {activeTab === 'visual' && (
                <PowerUpVisualPanel
                  visual={selectedPowerUp.config.visual}
                  collectionEffect={selectedPowerUp.config.collectionEffect}
                  onVisualChange={handleVisualUpdate}
                  onEffectChange={handleEffectUpdate}
                  disabled={!selectedPowerUp}
                />
              )}
            </div>
          </>
        ) : (
          <div style={styles.noSelection}>
            <div style={styles.noSelectionIcon}>⚡</div>
            <div style={styles.noSelectionText}>
              Select a power-up to configure its properties
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default PowerUpEditor
