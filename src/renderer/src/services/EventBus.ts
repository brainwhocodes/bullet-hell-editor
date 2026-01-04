/**
 * Event bus for cross-system communication.
 *
 * Provides pub/sub messaging between game systems like
 * timeline, scripts, patterns, and preview.
 *
 * @module services/EventBus
 */

/**
 * Event types that can be dispatched through the event bus.
 */
export type GameEventType =
  // Timeline events
  | 'timeline:start'
  | 'timeline:stop'
  | 'timeline:pause'
  | 'timeline:resume'
  | 'timeline:seek'
  | 'timeline:marker'
  // Spawn events
  | 'spawn:enemy'
  | 'spawn:boss'
  | 'spawn:pattern'
  | 'spawn:item'
  // Pattern events
  | 'pattern:start'
  | 'pattern:stop'
  | 'pattern:pause'
  // Audio events
  | 'audio:play'
  | 'audio:stop'
  | 'audio:pause'
  | 'audio:volume'
  // VFX events
  | 'vfx:play'
  | 'vfx:stop'
  // Camera events
  | 'camera:move'
  | 'camera:shake'
  | 'camera:zoom'
  | 'camera:reset'
  // Game state events
  | 'game:start'
  | 'game:pause'
  | 'game:resume'
  | 'game:stop'
  | 'game:reset'
  // Entity events
  | 'entity:damage'
  | 'entity:destroy'
  | 'entity:spawn'
  // Player events
  | 'player:damage'
  | 'player:death'
  | 'player:powerup'
  | 'player:weapon'
  // Score events
  | 'score:add'
  | 'score:multiply'
  | 'score:reset'
  // Level events
  | 'level:start'
  | 'level:complete'
  | 'level:wave'
  // Script events
  | 'script:execute'
  | 'script:stop'
  // Custom events
  | `custom:${string}`

/**
 * Base event data interface.
 */
export interface GameEventData {
  /** Event timestamp */
  timestamp: number
  /** Source system that dispatched the event */
  source?: string
}

/**
 * Timeline event data.
 */
export interface TimelineEventData extends GameEventData {
  timelineId: string
  time: number
  markerId?: string
  markerLabel?: string
}

/**
 * Spawn event data.
 */
export interface SpawnEventData extends GameEventData {
  entityType: 'enemy' | 'boss' | 'pattern' | 'item'
  entityId: string
  position: { x: number; y: number }
  count?: number
  formation?: 'single' | 'line' | 'arc' | 'grid'
  delay?: number
  data?: Record<string, unknown>
}

/**
 * Pattern event data.
 */
export interface PatternEventData extends GameEventData {
  patternId: string
  position: { x: number; y: number }
  rotation?: number
  speed?: number
  loop?: boolean
}

/**
 * Audio event data.
 */
export interface AudioEventData extends GameEventData {
  audioId: string
  action: 'play' | 'stop' | 'pause' | 'fadeIn' | 'fadeOut'
  volume?: number
  loop?: boolean
  fadeDuration?: number
}

/**
 * VFX event data.
 */
export interface VfxEventData extends GameEventData {
  vfxId: string
  position: { x: number; y: number }
  scale?: number
  rotation?: number
  attachTo?: string
}

/**
 * Camera event data.
 */
export interface CameraEventData extends GameEventData {
  action: 'move' | 'shake' | 'zoom' | 'reset'
  position?: { x: number; y: number }
  zoom?: number
  intensity?: number
  duration?: number
}

/**
 * Entity event data.
 */
export interface EntityEventData extends GameEventData {
  entityId: string
  entityType: string
  damage?: number
  position?: { x: number; y: number }
}

/**
 * Score event data.
 */
export interface ScoreEventData extends GameEventData {
  amount: number
  multiplier?: number
  reason?: string
}

/**
 * Level event data.
 */
export interface LevelEventData extends GameEventData {
  levelId: string
  waveIndex?: number
  waveName?: string
}

/**
 * Script event data.
 */
export interface ScriptEventData extends GameEventData {
  scriptId: string
  parameters?: Record<string, unknown>
}

/**
 * Union type for all event data.
 */
export type AnyEventData =
  | GameEventData
  | TimelineEventData
  | SpawnEventData
  | PatternEventData
  | AudioEventData
  | VfxEventData
  | CameraEventData
  | EntityEventData
  | ScoreEventData
  | LevelEventData
  | ScriptEventData

/**
 * Event listener callback type.
 */
export type EventListener<T extends AnyEventData = AnyEventData> = (
  event: T
) => void

/**
 * Subscription handle for unsubscribing.
 */
export interface Subscription {
  unsubscribe: () => void
}

/**
 * Event bus class for managing game events.
 */
export class EventBus {
  private listeners: Map<GameEventType, Set<EventListener>> = new Map()
  private allListeners: Set<EventListener> = new Set()
  private eventHistory: Array<{ type: GameEventType; data: AnyEventData }> = []
  private maxHistorySize: number = 100
  private paused: boolean = false

  /**
   * Subscribes to a specific event type.
   */
  on<T extends AnyEventData>(
    eventType: GameEventType,
    listener: EventListener<T>
  ): Subscription {
    if (!this.listeners.has(eventType)) {
      this.listeners.set(eventType, new Set())
    }
    this.listeners.get(eventType)!.add(listener as EventListener)

    return {
      unsubscribe: () => {
        this.listeners.get(eventType)?.delete(listener as EventListener)
      },
    }
  }

  /**
   * Subscribes to all events.
   */
  onAll(listener: EventListener): Subscription {
    this.allListeners.add(listener)

    return {
      unsubscribe: () => {
        this.allListeners.delete(listener)
      },
    }
  }

  /**
   * Subscribes to an event once.
   */
  once<T extends AnyEventData>(
    eventType: GameEventType,
    listener: EventListener<T>
  ): Subscription {
    const wrappedListener: EventListener = (event) => {
      this.listeners.get(eventType)?.delete(wrappedListener)
      listener(event as T)
    }

    return this.on(eventType, wrappedListener)
  }

  /**
   * Removes all listeners for an event type.
   */
  off(eventType: GameEventType): void {
    this.listeners.delete(eventType)
  }

  /**
   * Removes all listeners.
   */
  clear(): void {
    this.listeners.clear()
    this.allListeners.clear()
  }

  /**
   * Dispatches an event to all listeners.
   */
  emit<T extends AnyEventData>(eventType: GameEventType, data: T): void {
    if (this.paused) return

    // Add timestamp if not present
    const eventData = {
      ...data,
      timestamp: data.timestamp ?? Date.now(),
    }

    // Store in history
    this.eventHistory.push({ type: eventType, data: eventData })
    if (this.eventHistory.length > this.maxHistorySize) {
      this.eventHistory.shift()
    }

    // Notify specific listeners
    const listeners = this.listeners.get(eventType)
    if (listeners) {
      for (const listener of listeners) {
        try {
          listener(eventData)
        } catch (error) {
          console.error(`Error in event listener for ${eventType}:`, error)
        }
      }
    }

    // Notify all listeners
    for (const listener of this.allListeners) {
      try {
        listener(eventData)
      } catch (error) {
        console.error(`Error in global event listener for ${eventType}:`, error)
      }
    }
  }

  /**
   * Pauses event dispatching.
   */
  pause(): void {
    this.paused = true
  }

  /**
   * Resumes event dispatching.
   */
  resume(): void {
    this.paused = false
  }

  /**
   * Returns whether the event bus is paused.
   */
  isPaused(): boolean {
    return this.paused
  }

  /**
   * Gets the event history.
   */
  getHistory(): Array<{ type: GameEventType; data: AnyEventData }> {
    return [...this.eventHistory]
  }

  /**
   * Clears the event history.
   */
  clearHistory(): void {
    this.eventHistory = []
  }

  /**
   * Gets the number of listeners for an event type.
   */
  listenerCount(eventType: GameEventType): number {
    return this.listeners.get(eventType)?.size ?? 0
  }

  /**
   * Gets all event types that have listeners.
   */
  eventTypes(): GameEventType[] {
    return Array.from(this.listeners.keys())
  }
}

/**
 * Global event bus instance for the application.
 */
export const globalEventBus = new EventBus()

/**
 * Helper function to create spawn event data.
 */
export function createSpawnEvent(
  entityType: SpawnEventData['entityType'],
  entityId: string,
  position: { x: number; y: number },
  options: Partial<SpawnEventData> = {}
): SpawnEventData {
  return {
    timestamp: Date.now(),
    entityType,
    entityId,
    position,
    ...options,
  }
}

/**
 * Helper function to create pattern event data.
 */
export function createPatternEvent(
  patternId: string,
  position: { x: number; y: number },
  options: Partial<PatternEventData> = {}
): PatternEventData {
  return {
    timestamp: Date.now(),
    patternId,
    position,
    ...options,
  }
}

/**
 * Helper function to create audio event data.
 */
export function createAudioEvent(
  audioId: string,
  action: AudioEventData['action'],
  options: Partial<AudioEventData> = {}
): AudioEventData {
  return {
    timestamp: Date.now(),
    audioId,
    action,
    ...options,
  }
}

/**
 * Helper function to create VFX event data.
 */
export function createVfxEvent(
  vfxId: string,
  position: { x: number; y: number },
  options: Partial<VfxEventData> = {}
): VfxEventData {
  return {
    timestamp: Date.now(),
    vfxId,
    position,
    ...options,
  }
}

/**
 * Helper function to create camera event data.
 */
export function createCameraEvent(
  action: CameraEventData['action'],
  options: Partial<CameraEventData> = {}
): CameraEventData {
  return {
    timestamp: Date.now(),
    action,
    ...options,
  }
}

export default EventBus
