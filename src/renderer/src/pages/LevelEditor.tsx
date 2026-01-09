/**
 * Level Editor page.
 *
 * Main interface for creating and editing game levels, including
 * wave configuration, enemy spawning, and timeline integration.
 *
 * @module pages/LevelEditor
 */

import { useState, useEffect, useCallback, type CSSProperties } from 'react'
import type { Level, LevelConfig, LevelWave, EnemySpawn } from '../types/level'
import type { LevelListItem } from '../components/LevelList'
import { LevelList } from '../components/LevelList'
import { LevelPreview } from '../components/LevelPreview'
import { LevelConfigPanel } from '../components/LevelConfigPanel'
import { WaveListPanel } from '../components/WaveListPanel'
import { WaveConfigPanel } from '../components/WaveConfigPanel'
import { WaveSpawnPanel } from '../components/WaveSpawnPanel'
import { SpawnPointPanel } from '../components/SpawnPointPanel'
import { EmbeddedTimelineEditor } from '../components/EmbeddedTimelineEditor'
import levelService from '../services/LevelService'
import enemyService from '../services/EnemyService'
import { TimelineService } from '../services/TimelineService'
import type { SpawnPoint } from '../types/level'
import type { Timeline } from '../types/timeline'
import { colors } from '../theme/colors'

/**
 * Props for the LevelEditor component.
 */
export interface LevelEditorProps {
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
  waveEditorContainer: {
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
    height: '100%',
    overflow: 'auto',
    padding: '16px',
  },
}

type EditorTab = 'overview' | 'waves' | 'spawns' | 'background' | 'timeline'

export function LevelEditor({ projectId }: LevelEditorProps) {
  const [levels, setLevels] = useState<Level[]>([])
  const [selectedLevel, setSelectedLevel] = useState<Level | null>(null)
  const [selectedWaveIndex, setSelectedWaveIndex] = useState(0)
  const [selectedSpawnPointId, setSelectedSpawnPointId] = useState<string | null>(null)
  const [activeTab, setActiveTab] = useState<EditorTab>('overview')
  const [hoveredTab, setHoveredTab] = useState<EditorTab | null>(null)
  const [availableEnemies, setAvailableEnemies] = useState<{ id: string; name: string }[]>([])
  const [timelines, setTimelines] = useState<Timeline[]>([])

  // Load levels, enemies, and timelines on mount
  useEffect(() => {
    const loadData = async () => {
      const [loadedLevels, loadedEnemies] = await Promise.all([
        levelService.getLevels(projectId),
        enemyService.getEnemies(projectId),
      ])
      const loadedTimelines = TimelineService.getAll(projectId)
      setLevels(loadedLevels)
      setAvailableEnemies(loadedEnemies.map((e) => ({ id: e.id, name: e.name })))
      setTimelines(loadedTimelines)
    }
    loadData()
  }, [projectId])

  // Reload timelines when they might have changed
  const reloadTimelines = useCallback(() => {
    setTimelines(TimelineService.getAll(projectId))
  }, [projectId])

  // Convert Level[] to LevelListItem[]
  const levelListItems: LevelListItem[] = levels.map((level) => ({
    id: level.id,
    name: level.name,
    waveCount: level.config.waves.length,
    hasBoss: level.config.bossId !== null,
    sortOrder: level.sortOrder,
  }))

  const handleLevelSelect = useCallback(
    (item: LevelListItem) => {
      const level = levels.find((l) => l.id === item.id)
      setSelectedLevel(level || null)
      setSelectedWaveIndex(0)
    },
    [levels]
  )

  const handleLevelCreate = useCallback(async () => {
    const newLevel = await levelService.createLevel(projectId, 'New Level')
    setLevels((prev) => [...prev, newLevel])
    setSelectedLevel(newLevel)
    setSelectedWaveIndex(0)
  }, [projectId])

  const handleLevelDelete = useCallback(
    async (levelId: string) => {
      await levelService.deleteLevel(levelId)
      setLevels((prev) => prev.filter((l) => l.id !== levelId))
      if (selectedLevel?.id === levelId) {
        setSelectedLevel(null)
      }
    },
    [selectedLevel]
  )

  const handleLevelRename = useCallback(async (levelId: string, newName: string) => {
    const updated = await levelService.renameLevel(levelId, newName)
    setLevels((prev) => prev.map((l) => (l.id === levelId ? updated : l)))
    setSelectedLevel((prev) => (prev?.id === levelId ? updated : prev))
  }, [])

  const handleConfigChange = useCallback(
    async (updates: Partial<LevelConfig>) => {
      if (!selectedLevel) return

      const updated = await levelService.updateLevelConfig(selectedLevel.id, updates)
      setLevels((prev) => prev.map((l) => (l.id === updated.id ? updated : l)))
      setSelectedLevel(updated)
    },
    [selectedLevel]
  )

  const handleSpawnPointClick = useCallback((spawnPointId: string) => {
    setSelectedSpawnPointId(spawnPointId)
    setActiveTab('spawns')
  }, [])

  // Wave handlers
  const handleWaveAdd = useCallback(async () => {
    if (!selectedLevel) return

    const updated = await levelService.addWave(selectedLevel.id)
    setLevels((prev) => prev.map((l) => (l.id === updated.id ? updated : l)))
    setSelectedLevel(updated)
    setSelectedWaveIndex(updated.config.waves.length - 1)
  }, [selectedLevel])

  const handleWaveRemove = useCallback(
    async (waveId: string) => {
      if (!selectedLevel) return

      const updated = await levelService.removeWave(selectedLevel.id, waveId)
      setLevels((prev) => prev.map((l) => (l.id === updated.id ? updated : l)))
      setSelectedLevel(updated)

      // Adjust selected wave index if needed
      if (selectedWaveIndex >= updated.config.waves.length) {
        setSelectedWaveIndex(Math.max(0, updated.config.waves.length - 1))
      }
    },
    [selectedLevel, selectedWaveIndex]
  )

  const handleWaveReorder = useCallback(
    async (fromIndex: number, toIndex: number) => {
      if (!selectedLevel) return

      const waveIds = [...selectedLevel.config.waves.map((w) => w.id)]
      const [removed] = waveIds.splice(fromIndex, 1)
      waveIds.splice(toIndex, 0, removed)

      const updated = await levelService.reorderWaves(selectedLevel.id, waveIds)
      setLevels((prev) => prev.map((l) => (l.id === updated.id ? updated : l)))
      setSelectedLevel(updated)

      // Follow the selected wave
      if (selectedWaveIndex === fromIndex) {
        setSelectedWaveIndex(toIndex)
      } else if (selectedWaveIndex > fromIndex && selectedWaveIndex <= toIndex) {
        setSelectedWaveIndex(selectedWaveIndex - 1)
      } else if (selectedWaveIndex < fromIndex && selectedWaveIndex >= toIndex) {
        setSelectedWaveIndex(selectedWaveIndex + 1)
      }
    },
    [selectedLevel, selectedWaveIndex]
  )

  const handleWaveChange = useCallback(
    async (updates: Partial<LevelWave>) => {
      if (!selectedLevel) return

      const currentWave = selectedLevel.config.waves[selectedWaveIndex]
      if (!currentWave) return

      const updated = await levelService.updateWave(selectedLevel.id, currentWave.id, updates)
      setLevels((prev) => prev.map((l) => (l.id === updated.id ? updated : l)))
      setSelectedLevel(updated)
    },
    [selectedLevel, selectedWaveIndex]
  )

  // Spawn handlers
  const handleSpawnAdd = useCallback(async () => {
    if (!selectedLevel) return

    const currentWave = selectedLevel.config.waves[selectedWaveIndex]
    if (!currentWave) return

    const updated = await levelService.addSpawn(selectedLevel.id, currentWave.id)
    setLevels((prev) => prev.map((l) => (l.id === updated.id ? updated : l)))
    setSelectedLevel(updated)
  }, [selectedLevel, selectedWaveIndex])

  const handleSpawnRemove = useCallback(
    async (spawnId: string) => {
      if (!selectedLevel) return

      const currentWave = selectedLevel.config.waves[selectedWaveIndex]
      if (!currentWave) return

      const updated = await levelService.removeSpawn(selectedLevel.id, currentWave.id, spawnId)
      setLevels((prev) => prev.map((l) => (l.id === updated.id ? updated : l)))
      setSelectedLevel(updated)
    },
    [selectedLevel, selectedWaveIndex]
  )

  const handleSpawnChange = useCallback(
    async (spawnId: string, updates: Partial<EnemySpawn>) => {
      if (!selectedLevel) return

      const currentWave = selectedLevel.config.waves[selectedWaveIndex]
      if (!currentWave) return

      const updated = await levelService.updateSpawn(
        selectedLevel.id,
        currentWave.id,
        spawnId,
        updates
      )
      setLevels((prev) => prev.map((l) => (l.id === updated.id ? updated : l)))
      setSelectedLevel(updated)
    },
    [selectedLevel, selectedWaveIndex]
  )

  // Spawn point handlers
  const handleSpawnPointAdd = useCallback(
    async (x: number, y: number) => {
      if (!selectedLevel) return

      const updated = await levelService.addSpawnPoint(selectedLevel.id, x, y)
      setLevels((prev) => prev.map((l) => (l.id === updated.id ? updated : l)))
      setSelectedLevel(updated)
      // Select the newly added spawn point
      const newSpawnPoint = updated.config.spawnPoints[updated.config.spawnPoints.length - 1]
      if (newSpawnPoint) {
        setSelectedSpawnPointId(newSpawnPoint.id)
      }
    },
    [selectedLevel]
  )

  const handleSpawnPointRemove = useCallback(
    async (spawnPointId: string) => {
      if (!selectedLevel) return

      const updated = await levelService.removeSpawnPoint(selectedLevel.id, spawnPointId)
      setLevels((prev) => prev.map((l) => (l.id === updated.id ? updated : l)))
      setSelectedLevel(updated)
      if (selectedSpawnPointId === spawnPointId) {
        setSelectedSpawnPointId(null)
      }
    },
    [selectedLevel, selectedSpawnPointId]
  )

  const handleSpawnPointChange = useCallback(
    async (spawnPointId: string, updates: Partial<SpawnPoint>) => {
      if (!selectedLevel) return

      const updated = await levelService.updateSpawnPoint(selectedLevel.id, spawnPointId, updates)
      setLevels((prev) => prev.map((l) => (l.id === updated.id ? updated : l)))
      setSelectedLevel(updated)
    },
    [selectedLevel]
  )

  // Handler to create and assign a new timeline to the level
  const handleCreateTimeline = useCallback(async () => {
    if (!selectedLevel) return

    const newTimeline = TimelineService.create(projectId, `${selectedLevel.name} Timeline`)
    await levelService.updateLevelConfig(selectedLevel.id, { timelineId: newTimeline.id })

    // Reload data
    const updatedLevel = await levelService.getLevel(selectedLevel.id)
    if (updatedLevel) {
      setSelectedLevel(updatedLevel)
      setLevels((prev) => prev.map((l) => (l.id === updatedLevel.id ? updatedLevel : l)))
    }
    reloadTimelines()
  }, [selectedLevel, projectId, reloadTimelines])

  // Handler when timeline is modified in embedded editor
  const handleTimelineChange = useCallback((timeline: Timeline) => {
    reloadTimelines()
  }, [reloadTimelines])

  // Get the current level's timeline
  const levelTimeline = selectedLevel?.config.timelineId
    ? timelines.find((t) => t.id === selectedLevel.config.timelineId)
    : null

  const tabs: { id: EditorTab; label: string }[] = [
    { id: 'overview', label: 'Overview' },
    { id: 'waves', label: 'Waves' },
    { id: 'spawns', label: 'Spawn Points' },
    { id: 'timeline', label: 'Timeline' },
    { id: 'background', label: 'Background' },
  ]

  return (
    <div data-testid="level-editor" style={styles.container}>
      {/* Left Sidebar - Level List */}
      <div style={styles.sidebar}>
        <LevelList
          levels={levelListItems}
          selectedLevelId={selectedLevel?.id}
          onLevelSelect={handleLevelSelect}
          onLevelCreate={handleLevelCreate}
          onLevelDelete={handleLevelDelete}
          onLevelRename={handleLevelRename}
        />
      </div>

      {/* Main Content */}
      <div style={styles.mainContent}>
        {selectedLevel ? (
          <>
            {/* Header */}
            <div style={styles.header}>
              <div>
                <h2 style={styles.headerTitle}>{selectedLevel.name}</h2>
                <div style={styles.headerSubtitle}>
                  {selectedLevel.config.waves.length} wave
                  {selectedLevel.config.waves.length !== 1 ? 's' : ''} |{' '}
                  Difficulty {selectedLevel.config.difficulty}/10
                  {selectedLevel.config.bossId && ' | Has Boss'}
                </div>
              </div>
            </div>

            {/* Tab Bar */}
            <div style={styles.tabBar}>
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  data-testid={`level-tab-${tab.id}`}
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
              {activeTab === 'timeline' ? (
                /* Timeline takes full width */
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
                  <EmbeddedTimelineEditor
                    projectId={projectId}
                    timelineId={selectedLevel.config.timelineId}
                    levelName={selectedLevel.name}
                    onCreateTimeline={handleCreateTimeline}
                    onTimelineChange={handleTimelineChange}
                  />
                </div>
              ) : (
                <>
                  {/* Preview Section */}
                  <div style={styles.previewSection}>
                    <LevelPreview
                      level={selectedLevel.config}
                      selectedWaveIndex={selectedWaveIndex}
                      showSpawnPoints={activeTab === 'spawns' || activeTab === 'overview'}
                      onSpawnPointClick={handleSpawnPointClick}
                    />
                  </div>

                  {/* Config Panel */}
                  <div style={styles.configSection}>
                {activeTab === 'overview' && (
                  <LevelConfigPanel
                    level={selectedLevel.config}
                    onConfigChange={handleConfigChange}
                    timelines={timelines}
                  />
                )}
                {activeTab === 'waves' && (
                  <div style={styles.waveEditorContainer}>
                    <WaveListPanel
                      waves={selectedLevel.config.waves}
                      selectedWaveIndex={selectedWaveIndex}
                      onWaveSelect={setSelectedWaveIndex}
                      onWaveAdd={handleWaveAdd}
                      onWaveRemove={handleWaveRemove}
                      onWaveReorder={handleWaveReorder}
                    />
                    <WaveConfigPanel
                      wave={selectedLevel.config.waves[selectedWaveIndex] || null}
                      onWaveChange={handleWaveChange}
                    />
                    <WaveSpawnPanel
                      spawns={selectedLevel.config.waves[selectedWaveIndex]?.spawns || []}
                      spawnPoints={selectedLevel.config.spawnPoints}
                      availableEnemies={availableEnemies}
                      onSpawnAdd={handleSpawnAdd}
                      onSpawnRemove={handleSpawnRemove}
                      onSpawnChange={handleSpawnChange}
                    />
                  </div>
                )}
                {activeTab === 'spawns' && (
                  <div style={styles.waveEditorContainer}>
                    <SpawnPointPanel
                      spawnPoints={selectedLevel.config.spawnPoints}
                      selectedSpawnPointId={selectedSpawnPointId}
                      onSpawnPointSelect={setSelectedSpawnPointId}
                      onSpawnPointAdd={handleSpawnPointAdd}
                      onSpawnPointRemove={handleSpawnPointRemove}
                      onSpawnPointChange={handleSpawnPointChange}
                    />
                  </div>
                )}
                {activeTab === 'background' && (
                  <LevelConfigPanel
                    level={selectedLevel.config}
                    onConfigChange={handleConfigChange}
                    timelines={timelines}
                  />
                )}
                  </div>
                </>
              )}
            </div>
          </>
        ) : (
          <div style={styles.emptyState}>
            <div style={styles.emptyIcon}>&#127919;</div>
            <div style={styles.emptyTitle}>No Level Selected</div>
            <div style={styles.emptyDescription}>
              Select a level from the list on the left to start editing, or create a new level
              using the + button.
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default LevelEditor
