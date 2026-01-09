/**
 * Game preview page.
 *
 * Main interface for testing patterns, enemies, and levels in real-time.
 * Uses GameRuntime for full game simulation with player input handling,
 * pattern execution, and entity management.
 *
 * @module pages/GamePreview
 */

import { useState, useCallback, useMemo, useEffect, type CSSProperties } from 'react'
import type {
  PreviewState,
  PreviewStats,
  SpeedPreset,
  DebugOverlayOptions,
  PreviewContext,
  EffectEntity,
} from '../types/preview'
import {
  createDefaultDebugOptions,
  createDefaultViewport,
} from '../types/preview'
import { PreviewCanvas } from '../components/PreviewCanvas'
import { PreviewControls } from '../components/PreviewControls'
import { PreviewDebugPanel } from '../components/PreviewDebugPanel'
import { useGameRuntime, useGameInput } from '../hooks/useGameRuntime'
import type { GameState, AssetLookup } from '../services/GameRuntime'
import patternService, { type Pattern } from '../services/PatternService'
import enemyService, { type Enemy } from '../services/EnemyService'
import bossService from '../services/BossService'
import levelService from '../services/LevelService'
import timelineService from '../services/TimelineService'
import { PlayerService } from '../services/PlayerService'
import type { Level } from '../types/level'
import type { Boss } from '../types/boss'
import type { Timeline } from '../types/timeline'
import type { Player } from '../types/player'
import { colors } from '../theme/colors'

/**
 * Props for the GamePreview component.
 */
export interface GamePreviewProps {
  /** ID of the current project */
  projectId: string
  /** Optional context specifying what to preview (pattern, enemy, level, etc.) */
  context?: PreviewContext
}

const styles: Record<string, CSSProperties> = {
  container: {
    display: 'flex',
    height: '100%',
    backgroundColor: colors.base,
    overflow: 'hidden',
  },
  canvasArea: {
    flex: 1,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.crust,
    padding: '16px',
    overflow: 'hidden',
  },
  sidebar: {
    width: '240px',
    display: 'flex',
    flexDirection: 'column',
    backgroundColor: colors.mantle,
    borderLeft: `1px solid ${colors.surface0}`,
    overflow: 'hidden',
  },
  sidebarHeader: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '10px 12px',
    borderBottom: `1px solid ${colors.surface0}`,
  },
  sidebarTitle: {
    fontSize: '13px',
    fontWeight: 600,
    color: colors.text,
    margin: 0,
  },
  sidebarContent: {
    flex: 1,
    overflowY: 'auto',
    padding: '10px',
    display: 'flex',
    flexDirection: 'column',
    gap: '10px',
  },
  actionButton: {
    padding: '4px 10px',
    backgroundColor: colors.surface0,
    border: 'none',
    borderRadius: '4px',
    color: colors.text,
    fontSize: '10px',
    fontWeight: 500,
    cursor: 'pointer',
  },
  section: {
    padding: '8px',
    backgroundColor: colors.base,
    borderRadius: '6px',
    fontSize: '10px',
    color: colors.subtext0,
  },
  sectionTitle: {
    fontSize: '10px',
    fontWeight: 600,
    color: colors.overlay0,
    marginBottom: '6px',
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
  },
  patternButtons: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '4px',
  },
  patternButton: {
    padding: '4px 8px',
    backgroundColor: colors.surface0,
    border: 'none',
    borderRadius: '4px',
    color: colors.text,
    fontSize: '10px',
    cursor: 'pointer',
  },
  levelSelect: {
    width: '100%',
    padding: '6px 8px',
    backgroundColor: colors.surface0,
    border: `1px solid ${colors.surface1}`,
    borderRadius: '4px',
    color: colors.text,
    fontSize: '10px',
    cursor: 'pointer',
  },
}

/**
 * Converts GameState to PreviewState for canvas rendering.
 */
function gameStateToPreviewState(
  gameState: GameState,
  debugOptions: DebugOverlayOptions,
  invincibleMode: boolean,
  showPlayer: boolean
): PreviewState {
  // Convert VFX entities to effect entities for canvas
  const effects: EffectEntity[] = gameState.entities
    .filter((e) => e.type === 'vfx')
    .map((vfx) => ({
      id: vfx.id,
      type: 'effect' as const,
      position: vfx.position,
      velocity: vfx.velocity,
      rotation: 0,
      scale: 1,
      active: true,
      age: vfx.age,
      effectType: (vfx as { vfxId?: string }).vfxId || 'explosion',
      duration: (vfx as { duration?: number }).duration || 500,
      color: (vfx as { color?: string }).color || '#f38ba8',
    }))

  return {
    playbackState: gameState.playbackState,
    speed: gameState.speed,
    frame: gameState.frame,
    elapsedTime: gameState.elapsedTime,
    deltaTime: gameState.deltaTime,
    player: gameState.player
      ? {
          id: gameState.player.id,
          type: 'player' as const,
          position: gameState.player.position,
          velocity: gameState.player.velocity,
          rotation: 0,
          scale: 1,
          active: gameState.player.active,
          age: 0,
          health: gameState.player.health,
          maxHealth: gameState.player.maxHealth,
          invincibilityFrames: gameState.player.invulnerableTime,
          firing: false,
          focused: gameState.player.focused,
          hitboxRadius: gameState.player.hitboxRadius,
          grazeRadius: 24, // Default graze radius from EntityRuntime
          lives: gameState.player.lives,
          bombs: gameState.player.bombs,
          power: gameState.player.power,
          invulnerableTime: gameState.player.invulnerableTime,
        }
      : null,
    enemies: gameState.enemies.map((e) => ({
      id: e.id,
      type: 'enemy' as const,
      position: e.position,
      velocity: e.velocity,
      rotation: 0,
      scale: 1,
      active: e.active,
      age: e.age,
      enemyTypeId: e.enemyTypeId,
      health: e.health,
      maxHealth: e.maxHealth,
      hitboxRadius: e.hitboxRadius,
      currentPatternIndex: 0,
      patternTimer: 0,
    })),
    bullets: gameState.bullets,
    effects,
    score: gameState.score,
    grazeCount: gameState.grazeCount,
    debugOptions,
    viewport: createDefaultViewport(),
    invincibleMode,
    showPlayer,
  }
}

/**
 * Extracts PreviewStats from GameState.
 */
function gameStateToPreviewStats(gameState: GameState): PreviewStats {
  return gameState.stats
}

export function GamePreview({ projectId, context }: GamePreviewProps) {
  // Debug and display options (local state)
  const [debugOptions, setDebugOptions] = useState<DebugOverlayOptions>(
    createDefaultDebugOptions()
  )
  const [invincibleMode, setLocalInvincibleMode] = useState(false)
  const [showPlayer, setShowPlayer] = useState(true)

  // Project data
  const [patterns, setPatterns] = useState<Pattern[]>([])
  const [enemies, setEnemies] = useState<Enemy[]>([])
  const [bosses, setBosses] = useState<Boss[]>([])
  const [levels, setLevels] = useState<Level[]>([])
  const [timelines, setTimelines] = useState<Timeline[]>([])
  const [players, setPlayers] = useState<Player[]>([])
  const [selectedLevelId, setSelectedLevelId] = useState<string | null>(null)
  const [selectedPlayerId, setSelectedPlayerId] = useState<string | null>(null)

  // Get selected player config
  const selectedPlayerConfig = useMemo(() => {
    if (!selectedPlayerId) return undefined
    const player = players.find(p => p.id === selectedPlayerId)
    return player?.config
  }, [selectedPlayerId, players])

  // Create asset lookup for runtime
  const assetLookup = useMemo((): AssetLookup => ({
    getPattern: (id: string) => {
      const pattern = patterns.find((p) => p.id === id)
      return pattern || undefined
    },
    getEnemy: (id: string) => {
      const enemy = enemies.find((e) => e.id === id)
      if (!enemy) return undefined
      return {
        health: enemy.health,
        patterns: enemy.patterns || [],
      }
    },
    getBoss: (id: string) => {
      const boss = bosses.find((b) => b.id === id)
      if (!boss) return undefined
      return {
        phases: boss.config.phases.map((phase) => ({
          name: phase.name,
          health: phase.health || 1000,
          patterns: phase.patterns.map((pa) => pa.patternId),
        })),
      }
    },
    getTimeline: (id: string) => {
      const timeline = timelines.find((t) => t.id === id)
      return timeline || undefined
    },
  }), [patterns, enemies, bosses, timelines])

  // Use GameRuntime hook with asset lookup
  const {
    state: gameState,
    start,
    pause,
    resume,
    stop,
    step,
    reset,
    setSpeed,
    setInput,
    setInvincibleMode,
    runtime,
    loadLevel,
    registerPattern,
    setPlayerConfig,
  } = useGameRuntime({
    config: { screenWidth: 480, screenHeight: 640 },
    autoCreatePlayer: true,
    assetLookup,
    playerConfig: selectedPlayerConfig,
  })

  // Load project data on mount
  useEffect(() => {
    const loadProjectData = async () => {
      const [loadedPatterns, loadedEnemies, loadedBosses, loadedLevels, loadedTimelines] = await Promise.all([
        patternService.getPatterns(projectId),
        enemyService.getEnemies(projectId),
        bossService.getBosses(projectId),
        levelService.getLevels(projectId),
        timelineService.getAll(projectId),
      ])
      const loadedPlayers = PlayerService.getAll(projectId)
      setPatterns(loadedPatterns)
      setEnemies(loadedEnemies)
      setBosses(loadedBosses)
      setLevels(loadedLevels)
      setTimelines(loadedTimelines)
      setPlayers(loadedPlayers)

      // Auto-select first player if available
      if (loadedPlayers.length > 0) {
        setSelectedPlayerId(loadedPlayers[0].id)
      }
    }
    loadProjectData()
  }, [projectId])

  // Update player config when selection changes
  useEffect(() => {
    if (selectedPlayerConfig && runtime) {
      setPlayerConfig(selectedPlayerConfig)
    }
  }, [selectedPlayerConfig, runtime, setPlayerConfig])

  // Register all patterns with runtime when they load
  useEffect(() => {
    if (!runtime) return
    for (const pattern of patterns) {
      registerPattern(pattern)
    }
  }, [patterns, runtime, registerPattern])

  // Auto-start the game when runtime is ready
  useEffect(() => {
    if (runtime && gameState?.playbackState === 'stopped') {
      start()
    }
  }, [runtime, gameState?.playbackState, start])

  // Handle level selection
  const handleLevelSelect = useCallback((levelId: string) => {
    const level = levels.find((l) => l.id === levelId)
    if (level && runtime) {
      setSelectedLevelId(levelId)
      loadLevel(level)
    }
  }, [levels, runtime, loadLevel])

  // Convert GameState to PreviewState for canvas
  const previewState = useMemo((): PreviewState => {
    if (!gameState) {
      return {
        playbackState: 'stopped',
        speed: 1,
        frame: 0,
        elapsedTime: 0,
        deltaTime: 0,
        player: null,
        enemies: [],
        bullets: [],
        effects: [],
        score: 0,
        grazeCount: 0,
        debugOptions,
        viewport: createDefaultViewport(),
        invincibleMode,
        showPlayer,
      }
    }
    return gameStateToPreviewState(gameState, debugOptions, invincibleMode, showPlayer)
  }, [gameState, debugOptions, invincibleMode, showPlayer])

  const previewStats = useMemo((): PreviewStats => {
    if (!gameState) {
      return {
        fps: 60,
        frameTime: 16.67,
        bulletsSpawned: 0,
        bulletsOnScreen: 0,
        peakBullets: 0,
        enemiesSpawned: 0,
        enemiesDestroyed: 0,
        playerDeaths: 0,
        totalGraze: 0,
      }
    }
    return gameStateToPreviewStats(gameState)
  }, [gameState])

  // Use keyboard input hook
  useGameInput(setInput, true)

  // Control handlers
  const handlePlay = useCallback(() => {
    if (gameState?.playbackState === 'paused') {
      resume()
    } else {
      start()
    }
  }, [gameState?.playbackState, start, resume])

  const handlePause = useCallback(() => {
    pause()
  }, [pause])

  const handleStop = useCallback(() => {
    stop()
  }, [stop])

  const handleStep = useCallback(() => {
    step()
  }, [step])

  const handleSpeedChange = useCallback(
    (speed: SpeedPreset) => {
      setSpeed(speed)
    },
    [setSpeed]
  )

  const handleDebugOptionChange = useCallback(
    (option: keyof DebugOverlayOptions, value: boolean) => {
      setDebugOptions((prev) => ({ ...prev, [option]: value }))
    },
    []
  )

  const handleToggleInvincible = useCallback(() => {
    setLocalInvincibleMode((prev) => {
      const newValue = !prev
      setInvincibleMode(newValue)
      return newValue
    })
  }, [setInvincibleMode])

  const handleTogglePlayer = useCallback(() => {
    setShowPlayer((prev) => !prev)
  }, [])

  const handleReset = useCallback(() => {
    reset()
  }, [reset])

  // Demo pattern spawners using runtime
  const spawnRing = useCallback(() => {
    if (!runtime) return
    const patternExecutor = runtime.getPatternExecutor()
    // Create a simple ring pattern
    const ringPattern = {
      id: `demo-ring-${Date.now()}`,
      projectId,
      name: 'Demo Ring',
      createdAt: Date.now(),
      updatedAt: Date.now(),
      data: {
        duration: 3000,
        looping: false,
        emitters: [
          {
            id: 'ring-emitter-1',
            type: 'radial' as const,
            bulletCount: 16,
            bulletSpeed: 180,
            fireRate: 2,
            startAngle: 0,
            endAngle: 360,
            spreadAngle: 360,
            rotationSpeed: 0,
            aimAtPlayer: false,
            motion: {
              type: 'linear' as const,
              speedCurve: 'constant' as const,
              acceleration: 0,
              curvature: 0,
              waveAmplitude: 0,
              waveFrequency: 0,
              spiralExpansion: 0,
              initialSpeed: 180,
              finalSpeed: 180,
              rotationSpeed: 0,
              inheritAngle: true,
            },
            symmetry: {
              enabled: false,
              type: 'radial' as const,
              count: 2,
            },
          },
        ],
      },
    }
    runtime.registerPattern(ringPattern)
    patternExecutor.startPattern(ringPattern, { x: 240, y: 100 })
  }, [runtime, projectId])

  const spawnSpiral = useCallback(() => {
    if (!runtime) return
    const patternExecutor = runtime.getPatternExecutor()
    const spiralPattern = {
      id: `demo-spiral-${Date.now()}`,
      projectId,
      name: 'Demo Spiral',
      createdAt: Date.now(),
      updatedAt: Date.now(),
      data: {
        duration: 5000,
        looping: false,
        emitters: [
          {
            id: 'spiral-emitter-1',
            type: 'spiral' as const,
            bulletCount: 4,
            bulletSpeed: 150,
            fireRate: 10,
            startAngle: 0,
            endAngle: 360,
            spreadAngle: 360,
            rotationSpeed: 120,
            aimAtPlayer: false,
            motion: {
              type: 'linear' as const,
              speedCurve: 'constant' as const,
              acceleration: 0,
              curvature: 0,
              waveAmplitude: 0,
              waveFrequency: 0,
              spiralExpansion: 0,
              initialSpeed: 150,
              finalSpeed: 150,
              rotationSpeed: 0,
              inheritAngle: true,
            },
            symmetry: {
              enabled: false,
              type: 'radial' as const,
              count: 2,
            },
          },
        ],
      },
    }
    runtime.registerPattern(spiralPattern)
    patternExecutor.startPattern(spiralPattern, { x: 240, y: 100 })
  }, [runtime, projectId])

  const spawnEnemy = useCallback(() => {
    if (!runtime) return
    const entityRuntime = runtime.getEntityRuntime()
    entityRuntime.spawnEnemy(
      { x: 120 + Math.random() * 240, y: 80 },
      'basic-enemy',
      { health: 20, maxHealth: 20 }
    )
  }, [runtime])

  return (
    <div data-testid="game-preview" style={styles.container}>
      {/* Canvas Area - Takes remaining space */}
      <div style={styles.canvasArea}>
        <PreviewCanvas
          state={previewState}
          stats={previewStats}
          width={480}
          height={640}
        />
      </div>

      {/* Right Sidebar */}
      <div style={styles.sidebar}>
        <div style={styles.sidebarHeader}>
          <h3 style={styles.sidebarTitle}>
            {context ? context.targetName : 'Game Preview'}
          </h3>
          <button
            type="button"
            style={styles.actionButton}
            onClick={handleReset}
          >
            Reset
          </button>
        </div>

        <div style={styles.sidebarContent}>
          {/* Controls */}
          <PreviewControls
            playbackState={previewState.playbackState}
            speed={previewState.speed}
            debugOptions={previewState.debugOptions}
            invincibleMode={previewState.invincibleMode}
            showPlayer={previewState.showPlayer}
            onPlay={handlePlay}
            onPause={handlePause}
            onStop={handleStop}
            onStep={handleStep}
            onSpeedChange={handleSpeedChange}
            onDebugOptionChange={handleDebugOptionChange}
            onToggleInvincible={handleToggleInvincible}
            onTogglePlayer={handleTogglePlayer}
          />

          {/* Player Selector */}
          <div style={styles.section} data-testid="player-selector-section">
            <div style={styles.sectionTitle}>Player</div>
            <select
              style={styles.levelSelect}
              value={selectedPlayerId || ''}
              onChange={(e) => setSelectedPlayerId(e.target.value || null)}
              data-testid="player-select"
            >
              <option value="">Default player</option>
              {players.map((player) => (
                <option key={player.id} value={player.id}>{player.name}</option>
              ))}
            </select>
            {selectedPlayerConfig && (
              <div style={{ marginTop: '6px', fontSize: '9px', color: colors.subtext }}>
                Speed: {selectedPlayerConfig.movement.baseSpeed} |
                Weapons: {selectedPlayerConfig.weapons.length} |
                Bombs: {selectedPlayerConfig.abilities.find(a => a.type === 'bomb')?.startingStock ?? 0}
              </div>
            )}
          </div>

          {/* Level Selector */}
          {levels.length > 0 && (
            <div style={styles.section}>
              <div style={styles.sectionTitle}>Level</div>
              <select
                style={styles.levelSelect}
                value={selectedLevelId || ''}
                onChange={(e) => e.target.value && handleLevelSelect(e.target.value)}
                data-testid="level-select"
              >
                <option value="">Select level...</option>
                {levels.map((level) => (
                  <option key={level.id} value={level.id}>{level.name}</option>
                ))}
              </select>
            </div>
          )}

          {/* Spawn buttons */}
          <div style={styles.section}>
            <div style={styles.sectionTitle}>Spawn</div>
            <div style={styles.patternButtons}>
              <button type="button" style={styles.patternButton} onClick={spawnRing}>Ring</button>
              <button type="button" style={styles.patternButton} onClick={spawnSpiral}>Spiral</button>
              <button type="button" style={styles.patternButton} onClick={spawnEnemy}>Enemy</button>
              {patterns.slice(0, 3).map((pattern) => (
                <button
                  key={pattern.id}
                  type="button"
                  style={styles.patternButton}
                  onClick={() => {
                    if (!runtime) return
                    const patternExecutor = runtime.getPatternExecutor()
                    patternExecutor.startPattern(pattern, { x: 240, y: 100 })
                  }}
                >
                  {pattern.name}
                </button>
              ))}
            </div>
          </div>

          {/* Debug Panel */}
          <PreviewDebugPanel state={previewState} stats={previewStats} />
        </div>
      </div>
    </div>
  )
}

export default GamePreview
