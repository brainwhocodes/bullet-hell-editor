import { useState, useEffect, useCallback, type CSSProperties } from 'react'
import type { Boss, BossConfig } from '../types/boss'
import type { BossListItem } from '../components/BossList'
import { BossList } from '../components/BossList'
import { BossPreview } from '../components/BossPreview'
import { BossConfigPanel } from '../components/BossConfigPanel'
import bossService from '../services/BossService'

export interface BossEditorProps {
  projectId: string
}

const colors = {
  base: '#1e1e2e',
  mantle: '#181825',
  surface0: '#313244',
  surface1: '#45475a',
  text: '#cdd6f4',
  subtext: '#a6adc8',
  overlay: '#6c7086',
  red: '#f38ba8',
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
    color: colors.subtext,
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
    color: colors.subtext,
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
    color: colors.subtext,
  },
  phaseButton: {
    padding: '6px 12px',
    backgroundColor: colors.surface0,
    border: 'none',
    borderRadius: '4px',
    color: colors.subtext,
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
    color: colors.subtext,
    maxWidth: '400px',
    lineHeight: 1.6,
  },
}

type EditorTab = 'properties' | 'phases' | 'hitbox'

export function BossEditor({ projectId }: BossEditorProps) {
  const [bosses, setBosses] = useState<Boss[]>([])
  const [selectedBoss, setSelectedBoss] = useState<Boss | null>(null)
  const [selectedPhaseIndex, setSelectedPhaseIndex] = useState(0)
  const [activeTab, setActiveTab] = useState<EditorTab>('properties')
  const [hoveredTab, setHoveredTab] = useState<EditorTab | null>(null)

  // Load bosses on mount
  useEffect(() => {
    const loadBosses = async () => {
      const loadedBosses = await bossService.getBosses(projectId)
      setBosses(loadedBosses)
    }
    loadBosses()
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

            {/* Phase Selector (for phases tab) */}
            {activeTab === 'phases' && selectedBoss.config.phases.length > 0 && (
              <div style={styles.phaseSelector}>
                <span style={styles.phaseSelectorLabel}>Phase:</span>
                {selectedBoss.config.phases.map((phase, index) => (
                  <button
                    key={phase.id}
                    type="button"
                    data-testid={`phase-button-${index}`}
                    style={{
                      ...styles.phaseButton,
                      ...(selectedPhaseIndex === index ? styles.phaseButtonActive : {}),
                    }}
                    onClick={() => setSelectedPhaseIndex(index)}
                  >
                    {phase.name}
                  </button>
                ))}
              </div>
            )}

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

              {/* Config Panel */}
              <div style={styles.configSection}>
                <BossConfigPanel
                  boss={selectedBoss.config}
                  onConfigChange={handleConfigChange}
                />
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
