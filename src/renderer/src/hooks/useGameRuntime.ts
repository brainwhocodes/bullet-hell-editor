/**
 * React hook for using GameRuntime.
 *
 * Provides reactive game state and controls for preview components.
 *
 * @module hooks/useGameRuntime
 */

import { useRef, useEffect, useState, useCallback } from 'react'
import {
  GameRuntime,
  createGameRuntime,
  type GameRuntimeConfig,
  type GameState,
  type AssetLookup,
} from '../services/GameRuntime'
import type { Pattern } from '../services/PatternService'
import type { Timeline } from '../types/timeline'
import type { Level } from '../types/level'
import type { ScriptGraph } from '../types/scriptNode'
import type { PreviewInput, SpeedPreset } from '../types/preview'
import type { PlayerConfig } from '../types/player'

/**
 * Options for the game runtime hook.
 */
export interface UseGameRuntimeOptions {
  /** Runtime configuration */
  config?: Partial<GameRuntimeConfig>
  /** Asset lookup functions */
  assetLookup?: AssetLookup
  /** Initial patterns to register */
  patterns?: Pattern[]
  /** Initial level to load */
  level?: Level
  /** Initial timeline to load */
  timeline?: Timeline
  /** Initial script to load */
  script?: ScriptGraph
  /** Auto-create player */
  autoCreatePlayer?: boolean
  /** Initial player configuration */
  playerConfig?: PlayerConfig
}

/**
 * Return type for the game runtime hook.
 */
export interface UseGameRuntimeReturn {
  /** Current game state */
  state: GameState | null
  /** Start playback */
  start: () => void
  /** Pause playback */
  pause: () => void
  /** Resume playback */
  resume: () => void
  /** Stop playback */
  stop: () => void
  /** Step one frame */
  step: () => void
  /** Reset runtime */
  reset: () => void
  /** Set playback speed */
  setSpeed: (speed: SpeedPreset) => void
  /** Set player input */
  setInput: (input: Partial<PreviewInput>) => void
  /** Set invincibility mode */
  setInvincibleMode: (enabled: boolean) => void
  /** Register a pattern */
  registerPattern: (pattern: Pattern) => void
  /** Load a level */
  loadLevel: (level: Level) => void
  /** Load a timeline */
  loadTimeline: (timeline: Timeline) => void
  /** Load a script */
  loadScript: (script: ScriptGraph) => void
  /** Create the player */
  createPlayer: (config?: PlayerConfig) => void
  /** Set player configuration */
  setPlayerConfig: (config: PlayerConfig) => void
  /** The runtime instance */
  runtime: GameRuntime | null
}

/**
 * Hook for using GameRuntime in React components.
 */
export function useGameRuntime(
  options: UseGameRuntimeOptions = {}
): UseGameRuntimeReturn {
  const {
    config,
    assetLookup,
    patterns = [],
    level,
    timeline,
    script,
    autoCreatePlayer = true,
    playerConfig,
  } = options

  const runtimeRef = useRef<GameRuntime | null>(null)
  const playerConfigRef = useRef<PlayerConfig | undefined>(playerConfig)
  const [state, setState] = useState<GameState | null>(null)

  // Keep player config ref updated
  playerConfigRef.current = playerConfig

  // Initialize runtime
  useEffect(() => {
    const runtime = createGameRuntime(config)
    runtimeRef.current = runtime

    // Set up state change callback
    runtime.setOnStateChange((newState) => {
      setState(newState)
    })

    // Set asset lookup if provided
    if (assetLookup) {
      runtime.setAssetLookup(assetLookup)
    }

    // Register initial patterns
    for (const pattern of patterns) {
      runtime.registerPattern(pattern)
    }

    // Load level if provided
    if (level) {
      runtime.loadLevel(level)
    }

    // Load timeline if provided
    if (timeline) {
      runtime.loadTimeline(timeline)
    }

    // Load script if provided
    if (script) {
      runtime.loadScript(script)
    }

    // Create player if auto-create is enabled
    if (autoCreatePlayer) {
      runtime.createPlayer(undefined, playerConfigRef.current)
    }

    // Get initial state
    setState(runtime.getState())

    // Cleanup
    return () => {
      runtime.destroy()
      runtimeRef.current = null
    }
  }, []) // Only run once on mount

  // Update asset lookup when it changes
  useEffect(() => {
    if (runtimeRef.current && assetLookup) {
      runtimeRef.current.setAssetLookup(assetLookup)
    }
  }, [assetLookup])

  // Callbacks
  const start = useCallback(() => {
    runtimeRef.current?.start()
  }, [])

  const pause = useCallback(() => {
    runtimeRef.current?.pause()
  }, [])

  const resume = useCallback(() => {
    runtimeRef.current?.resume()
  }, [])

  const stop = useCallback(() => {
    runtimeRef.current?.stop()
  }, [])

  const step = useCallback(() => {
    runtimeRef.current?.step()
  }, [])

  const reset = useCallback(() => {
    runtimeRef.current?.reset()
    if (autoCreatePlayer) {
      runtimeRef.current?.createPlayer(undefined, playerConfigRef.current)
    }
    setState(runtimeRef.current?.getState() ?? null)
  }, [autoCreatePlayer])

  const setSpeed = useCallback((speed: SpeedPreset) => {
    runtimeRef.current?.setSpeed(speed)
  }, [])

  const setInput = useCallback((input: Partial<PreviewInput>) => {
    runtimeRef.current?.setInput(input)
  }, [])

  const setInvincibleMode = useCallback((enabled: boolean) => {
    runtimeRef.current?.setInvincibleMode(enabled)
  }, [])

  const registerPattern = useCallback((pattern: Pattern) => {
    runtimeRef.current?.registerPattern(pattern)
  }, [])

  const loadLevel = useCallback((levelToLoad: Level) => {
    runtimeRef.current?.loadLevel(levelToLoad)
  }, [])

  const loadTimeline = useCallback((timelineToLoad: Timeline) => {
    runtimeRef.current?.loadTimeline(timelineToLoad)
  }, [])

  const loadScript = useCallback((scriptToLoad: ScriptGraph) => {
    runtimeRef.current?.loadScript(scriptToLoad)
  }, [])

  const createPlayer = useCallback((config?: PlayerConfig) => {
    runtimeRef.current?.createPlayer(undefined, config ?? playerConfigRef.current)
  }, [])

  const setPlayerConfig = useCallback((config: PlayerConfig) => {
    playerConfigRef.current = config
    runtimeRef.current?.setPlayerConfig(config)
  }, [])

  return {
    state,
    start,
    pause,
    resume,
    stop,
    step,
    reset,
    setSpeed,
    setInput,
    setInvincibleMode,
    registerPattern,
    loadLevel,
    loadTimeline,
    loadScript,
    createPlayer,
    setPlayerConfig,
    runtime: runtimeRef.current,
  }
}

/**
 * Hook for keyboard input mapping.
 */
export function useGameInput(
  setInput: (input: Partial<PreviewInput>) => void,
  enabled: boolean = true
): void {
  useEffect(() => {
    if (!enabled) return

    const keys = new Set<string>()

    const updateInput = () => {
      const movement = {
        x: 0,
        y: 0,
      }

      if (keys.has('ArrowLeft') || keys.has('a')) movement.x -= 1
      if (keys.has('ArrowRight') || keys.has('d')) movement.x += 1
      if (keys.has('ArrowUp') || keys.has('w')) movement.y -= 1
      if (keys.has('ArrowDown') || keys.has('s')) movement.y += 1

      // Normalize diagonal movement
      if (movement.x !== 0 && movement.y !== 0) {
        const mag = Math.sqrt(movement.x ** 2 + movement.y ** 2)
        movement.x /= mag
        movement.y /= mag
      }

      setInput({
        movement,
        fire: keys.has('z') || keys.has(' '),
        focus: keys.has('Shift'),
        bomb: keys.has('x'),
      })
    }

    const handleKeyDown = (e: KeyboardEvent) => {
      // Ignore if in an input field
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement
      ) {
        return
      }

      keys.add(e.key)
      updateInput()

      // Prevent default for game keys
      if (
        ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', ' '].includes(e.key)
      ) {
        e.preventDefault()
      }
    }

    const handleKeyUp = (e: KeyboardEvent) => {
      keys.delete(e.key)
      updateInput()
    }

    const handleBlur = () => {
      keys.clear()
      setInput({
        movement: { x: 0, y: 0 },
        fire: false,
        focus: false,
        bomb: false,
      })
    }

    window.addEventListener('keydown', handleKeyDown)
    window.addEventListener('keyup', handleKeyUp)
    window.addEventListener('blur', handleBlur)

    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      window.removeEventListener('keyup', handleKeyUp)
      window.removeEventListener('blur', handleBlur)
    }
  }, [setInput, enabled])
}

export default useGameRuntime
