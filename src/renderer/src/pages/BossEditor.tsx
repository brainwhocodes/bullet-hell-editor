/**
 * Boss Editor page.
 *
 * Main interface for creating and editing boss configurations,
 * including multi-phase setups, patterns, and health settings.
 *
 * @module pages/BossEditor
 */

import { useState, useEffect, useCallback, type CSSProperties } from 'react'
import type { Boss, BossConfig, BossPhaseConfig } from '../types/boss'
import type { PatternAssignment } from '../types/enemy'
import type { BossListItem } from '../components/BossList'
import { BossList } from '../components/BossList'
import { BossPreview } from '../components/BossPreview'
import { BossConfigPanel } from '../components/BossConfigPanel'
import { PhaseListPanel } from '../components/PhaseListPanel'
import { PhaseConfigPanel } from '../components/PhaseConfigPanel'
import { PhasePatternPanel } from '../components/PhasePatternPanel'
import bossService from '../services/BossService'
import patternService from '../services/PatternService'
import { colors } from '../theme/colors'

/**
 * Props for the BossEditor component.
 */
export interface BossEditorProps {
  /** ID of the current project */
  projectId: string
}

const styles: Record<string, CSSProperties> = {
  container: {
    display: 'flex',
    height: '100%',
    backgroundColor: colors.base,
  },
  sidebar: {
    width: '260px',
    flexShrink: 0,
  },
  mainContent: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    overflow: 'hidden',
  },
  header: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '12px 20px',
    backgroundColor: colors.mantle,
    borderBottom: `1px solid ${colors.surface0}`,
  },
  headerTitle: {
    fontSize: '16px',
    fontWeight: 600,
    color: colors.text,
    margin: 0,
  },
  headerSubtitle: {
    fontSize: '12px',
    color: colors.subtext0,
    marginTop: '2px',
  },
  contentArea: {
    flex: 1,
    display: 'flex',
    overflow: 'hidden',
  },
  previewSection: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    padding: '20px',
    overflow: 'hidden',
  },
  configSection: {
    width: '320px',
    flexShrink: 0,
    height: '100%',
    overflow: 'hidden',
  },
  tabBar: {
    display: 'flex',
    gap: '4px',
    padding: '12px 20px',
    backgroundColor: colors.mantle,
    borderBottom: `1px solid ${colors.surface0}`,
  },
  tab: {
    padding: '8px 16px',
    backgroundColor: 'transparent',
    border: 'none',
    borderRadius: '4px',
    color: colors.subtext0,
    fontSize: '13px',
    cursor: 'pointer',
    transition: 'all 0.15s ease',
  },
  tabActive: {
    backgroundColor: colors.surface0,
    color: colors.text,
  },
  tabHover: {
    backgroundColor: colors.surface0,
  },
  phaseSelector: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    padding: '12px 20px',
    backgroundColor: colors.base,
    borderBottom: `1px solid ${colors.surface0}`,
  },
  phaseSelectorLabel: {
    fontSize: '12px',
    color: colors.subtext0,
  },
  phaseButton: {
    padding: '6px 12px',
    backgroundColor: colors.surface0,
    border: 'none',
    borderRadius: '4px',
    color: colors.subtext0,
    fontSize: '12px',
    cursor: 'pointer',
    transition: 'all 0.15s ease',
  },
  phaseButtonActive: {
    backgroundColor: colors.red,
    color: colors.base,
  },
  emptyState: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '48px',
    textAlign: 'center',
  },
  emptyIcon: {
    fontSize: '64px',
    color: colors.surface1,
    marginBottom: '24px',
  },
  emptyTitle: {
    fontSize: '20px',
    fontWeight: 600,
    color: colors.text,
    marginBottom: '8px',
  },
  emptyDescription: {
    fontSize: '14px',
    color: colors.subtext0,
    maxWidth: '400px',
    lineHeight: 1.6,
  },
  phaseEditorContainer: {
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
    height: '100%',
    overflow: 'auto',
    padding: '16px',
    boxSizing: 'border-box',
  },
}

type EditorTab = 'properties' | 'phases' | 'hitbox'

export function BossEditor({ projectId }: BossEditorProps) {
  const [bosses, setBosses] = useState<Boss[]>([])
  const [selectedBoss, setSelectedBoss] = useState<Boss | null>(null)
  const [selectedPhaseIndex, setSelectedPhaseIndex] = useState(0)
  const [activeTab, setActiveTab] = useState<EditorTab>('properties')
  const [hoveredTab, setHoveredTab] = useState<EditorTab | null>(null)
  const [availablePatterns, setAvailablePatterns] = useState<{ id: string; name: string }[]>([])

  // Load bosses and patterns on mount
  useEffect(() => {
    const loadData = async () => {
      const [loadedBosses, loadedPatterns] = await Promise.all([
        bossService.getBosses(projectId),
        patternService.getPatterns(projectId),
      ])
      setBosses(loadedBosses)
      setAvailablePatterns(loadedPatterns.map((p) => ({ id: p.id, name: p.name })))
    }
    loadData()
  }, [projectId])

  // Convert Boss[] to BossListItem[]
  const bossListItems: BossListItem[] = bosses.map((boss) => ({
    id: boss.id,
    name: boss.name,
    tier: boss.config.tier,
    phaseCount: boss.config.phases.length,
  }))

  const handleBossSelect = useCallback(
    (item: BossListItem) => {
      const boss = bosses.find((b) => b.id === item.id)
      setSelectedBoss(boss || null)
      setSelectedPhaseIndex(0)
    },
    [bosses]
  )

  const handleBossCreate = useCallback(async () => {
    const newBoss = await bossService.createBoss(projectId, 'New Boss')
    setBosses((prev) => [newBoss, ...prev])
    setSelectedBoss(newBoss)
    setSelectedPhaseIndex(0)
  }, [projectId])

  const handleBossDelete = useCallback(
    async (bossId: string) => {
      await bossService.deleteBoss(bossId)
      setBosses((prev) => prev.filter((b) => b.id !== bossId))
      if (selectedBoss?.id === bossId) {
        setSelectedBoss(null)
      }
    },
    [selectedBoss]
  )

  const handleBossRename = useCallback(async (bossId: string, newName: string) => {
    const updated = await bossService.renameBoss(bossId, newName)
    setBosses((prev) => prev.map((b) => (b.id === bossId ? updated : b)))
    setSelectedBoss((prev) => (prev?.id === bossId ? updated : prev))
  }, [])

  const handleConfigChange = useCallback(
    async (updates: Partial<BossConfig>) => {
      if (!selectedBoss) return

      const updated = await bossService.updateBossConfig(selectedBoss.id, updates)
      setBosses((prev) => prev.map((b) => (b.id === updated.id ? updated : b)))
      setSelectedBoss(updated)
    },
    [selectedBoss]
  )

  const handlePhaseAdd = useCallback(async () => {
    if (!selectedBoss) return

    const updated = await bossService.addPhase(selectedBoss.id)
    setBosses((prev) => prev.map((b) => (b.id === updated.id ? updated : b)))
    setSelectedBoss(updated)
    setSelectedPhaseIndex(updated.config.phases.length - 1)
  }, [selectedBoss])

  const handlePhaseRemove = useCallback(
    async (phaseId: string) => {
      if (!selectedBoss) return

      const updated = await bossService.removePhase(selectedBoss.id, phaseId)
      setBosses((prev) => prev.map((b) => (b.id === updated.id ? updated : b)))
      setSelectedBoss(updated)

      // Adjust selected phase index if needed
      if (selectedPhaseIndex >= updated.config.phases.length) {
        setSelectedPhaseIndex(Math.max(0, updated.config.phases.length - 1))
      }
    },
    [selectedBoss, selectedPhaseIndex]
  )

  const handlePhaseReorder = useCallback(
    async (fromIndex: number, toIndex: number) => {
      if (!selectedBoss) return

      // Reorder phases locally first for immediate feedback
      const phases = [...selectedBoss.config.phases]
      const [removed] = phases.splice(fromIndex, 1)
      phases.splice(toIndex, 0, removed)

      // Renumber phases
      const renumberedPhases = phases.map((phase, index) => ({
        ...phase,
        phaseNumber: index + 1,
      }))

      const updated = await bossService.updateBossConfig(selectedBoss.id, {
        phases: renumberedPhases,
      })

      setBosses((prev) => prev.map((b) => (b.id === updated.id ? updated : b)))
      setSelectedBoss(updated)

      // Update selected phase index to follow the moved phase
      if (selectedPhaseIndex === fromIndex) {
        setSelectedPhaseIndex(toIndex)
      } else if (selectedPhaseIndex > fromIndex && selectedPhaseIndex <= toIndex) {
        setSelectedPhaseIndex(selectedPhaseIndex - 1)
      } else if (selectedPhaseIndex < fromIndex && selectedPhaseIndex >= toIndex) {
        setSelectedPhaseIndex(selectedPhaseIndex + 1)
      }
    },
    [selectedBoss, selectedPhaseIndex]
  )

  const handlePhaseChange = useCallback(
    async (updates: Partial<BossPhaseConfig>) => {
      if (!selectedBoss) return

      const currentPhase = selectedBoss.config.phases[selectedPhaseIndex]
      if (!currentPhase) return

      const updated = await bossService.updatePhase(selectedBoss.id, currentPhase.id, updates)
      setBosses((prev) => prev.map((b) => (b.id === updated.id ? updated : b)))
      setSelectedBoss(updated)
    },
    [selectedBoss, selectedPhaseIndex]
  )

  const handlePhasePatternsChange = useCallback(
    async (patterns: PatternAssignment[]) => {
      if (!selectedBoss) return

      const currentPhase = selectedBoss.config.phases[selectedPhaseIndex]
      if (!currentPhase) return

      const updated = await bossService.updatePhase(selectedBoss.id, currentPhase.id, { patterns })
      setBosses((prev) => prev.map((b) => (b.id === updated.id ? updated : b)))
      setSelectedBoss(updated)
    },
    [selectedBoss, selectedPhaseIndex]
  )

  const tabs: { id: EditorTab; label: string }[] = [
    { id: 'properties', label: 'Properties' },
    { id: 'phases', label: 'Phases' },
    { id: 'hitbox', label: 'Hitbox' },
  ]

  return (
    <div data-testid="boss-editor" style={styles.container}>
      {/* Left Sidebar - Boss List */}
      <div style={styles.sidebar}>
        <BossList
          bosses={bossListItems}
          selectedBossId={selectedBoss?.id}
          onBossSelect={handleBossSelect}
          onBossCreate={handleBossCreate}
          onBossDelete={handleBossDelete}
          onBossRename={handleBossRename}
        />
      </div>

      {/* Main Content */}
      <div style={styles.mainContent}>
        {selectedBoss ? (
          <>
            {/* Header */}
            <div style={styles.header}>
              <div>
                <h2 style={styles.headerTitle}>{selectedBoss.name}</h2>
                <div style={styles.headerSubtitle}>
                  {selectedBoss.config.tier} • {selectedBoss.config.phases.length} phase
                  {selectedBoss.config.phases.length !== 1 ? 's' : ''} •{' '}
                  {selectedBoss.config.totalHealth.toLocaleString()} HP
                </div>
              </div>
            </div>

            {/* Tab Bar */}
            <div style={styles.tabBar}>
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  data-testid={`boss-tab-${tab.id}`}
                  style={{
                    ...styles.tab,
                    ...(activeTab === tab.id ? styles.tabActive : {}),
                    ...(hoveredTab === tab.id && activeTab !== tab.id ? styles.tabHover : {}),
                  }}
                  onClick={() => setActiveTab(tab.id)}
                  onMouseEnter={() => setHoveredTab(tab.id)}
                  onMouseLeave={() => setHoveredTab(null)}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Content Area */}
            <div style={styles.contentArea}>
              {/* Preview Section */}
              <div style={styles.previewSection}>
                <BossPreview
                  boss={selectedBoss.config}
                  selectedPhaseIndex={selectedPhaseIndex}
                  showHitbox={activeTab === 'hitbox'}
                  showPhaseIndicator={activeTab === 'phases'}
                />
              </div>

              {/* Config Panel - changes based on active tab */}
              <div style={styles.configSection}>
                {activeTab === 'properties' && (
                  <BossConfigPanel
                    boss={selectedBoss.config}
                    onConfigChange={handleConfigChange}
                  />
                )}
                {activeTab === 'phases' && (
                  <div style={styles.phaseEditorContainer}>
                    <PhaseListPanel
                      phases={selectedBoss.config.phases}
                      selectedPhaseIndex={selectedPhaseIndex}
                      onPhaseSelect={setSelectedPhaseIndex}
                      onPhaseAdd={handlePhaseAdd}
                      onPhaseRemove={handlePhaseRemove}
                      onPhaseReorder={handlePhaseReorder}
                    />
                    <PhaseConfigPanel
                      phase={selectedBoss.config.phases[selectedPhaseIndex] || null}
                      onPhaseChange={handlePhaseChange}
                    />
                    <PhasePatternPanel
                      patterns={selectedBoss.config.phases[selectedPhaseIndex]?.patterns || []}
                      availablePatterns={availablePatterns}
                      onPatternsChange={handlePhasePatternsChange}
                    />
                  </div>
                )}
                {activeTab === 'hitbox' && (
                  <BossConfigPanel
                    boss={selectedBoss.config}
                    onConfigChange={handleConfigChange}
                  />
                )}
              </div>
            </div>
          </>
        ) : (
          <div style={styles.emptyState}>
            <div style={styles.emptyIcon}>&#128520;</div>
            <div style={styles.emptyTitle}>No Boss Selected</div>
            <div style={styles.emptyDescription}>
              Select a boss from the list on the left to start editing, or create a new boss using
              the + button.
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default BossEditor
