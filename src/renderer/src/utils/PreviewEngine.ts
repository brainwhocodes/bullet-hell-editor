/**
 * Preview engine for bullet pattern animation and simulation.
 *
 * Manages bullet state, spawning, motion, and rendering loop for the
 * bullet pattern preview system.
 *
 * @module utils/PreviewEngine
 *
 * Color references (Catppuccin Mocha):
 * - Bullets could be rendered in Mauve (#cba6f7) or Pink (#f5c2e7)
 * - Background typically uses Base (#1e1e2e) or Mantle (#181825)
 * - UI elements use Surface colors (#313244, #45475a)
 */

import type { PatternData, EmitterConfig } from '../services/PatternService'
import type { MotionConfig } from '../types/motion'
import {
  calculateRadialPositions,
  calculateArcPositions,
  calculateSpiralPositions,
  calculateAimedPositions,
  calculateRingPositions,
  type BulletPosition,
} from './emitterCalculations'
import { calculateLinearMotion, type Vector2D } from './motionCalculations'
import { applySymmetryFromConfig } from './symmetryCalculations'

/**
 * Represents a single bullet in the preview.
 */
export interface Bullet {
  /** Unique identifier for the bullet */
  id: string
  /** Current X position in canvas coordinates */
  x: number
  /** Current Y position in canvas coordinates */
  y: number
  /** Current angle in degrees (direction of travel) */
  angle: number
  /** Current speed in pixels per second */
  speed: number
  /** Time since spawn in seconds */
  age: number
  /** Index of the emitter that spawned this bullet */
  emitterIndex: number
}

/**
 * Current state of the preview engine.
 */
export interface PreviewState {
  /** All active bullets */
  bullets: Bullet[]
  /** Whether the animation is currently playing */
  isPlaying: boolean
  /** Total elapsed time since start/reset in seconds */
  elapsedTime: number
  /** Current number of active bullets */
  bulletCount: number
}

/**
 * Internal state for tracking emitter timing.
 */
interface EmitterState {
  /** Time until next bullet spawn in seconds */
  timeSinceLastFire: number
  /** Accumulated time for spiral rotation */
  spiralTime: number
}

/**
 * Preview engine for animating bullet patterns.
 *
 * Handles the complete lifecycle of bullet simulation including:
 * - Spawning bullets based on emitter configurations
 * - Applying motion calculations each frame
 * - Managing play/pause/reset controls
 * - Removing off-screen bullets
 *
 * @example
 * ```typescript
 * const engine = new PreviewEngine(800, 600);
 * engine.setPatternData(patternData);
 * engine.onStateChange = (state) => {
 *   // Update UI with new state
 *   renderBullets(state.bullets);
 * };
 * engine.play();
 * ```
 */
export class PreviewEngine {
  /** Canvas width in pixels */
  private canvasWidth: number

  /** Canvas height in pixels */
  private canvasHeight: number

  /** Center point of the canvas (emitter origin) */
  private center: Vector2D

  /** Current pattern data being simulated */
  private patternData: PatternData | null = null

  /** Array of all active bullets */
  private bullets: Bullet[] = []

  /** Whether the engine is currently playing */
  private isPlaying: boolean = false

  /** Total elapsed time since start/reset */
  private elapsedTime: number = 0

  /** Timestamp of the last frame for delta calculation */
  private lastFrameTime: number = 0

  /** Animation frame request ID for cancellation */
  private animationFrameId: number | null = null

  /** Counter for generating unique bullet IDs */
  private bulletIdCounter: number = 0

  /** State for each emitter (timing, spiral rotation, etc.) */
  private emitterStates: EmitterState[] = []

  /** Off-screen margin before bullets are removed (Catppuccin: beyond the Crust) */
  private readonly offScreenMargin: number = 100

  /** Default target position for aimed bullets (center of canvas) */
  private targetPosition: Vector2D

  /**
   * Optional callback triggered when the preview state changes.
   * Called each frame during playback.
   */
  onStateChange?: (state: PreviewState) => void

  /**
   * Creates a new PreviewEngine instance.
   *
   * @param canvasWidth - Width of the preview canvas in pixels
   * @param canvasHeight - Height of the preview canvas in pixels
   */
  constructor(canvasWidth: number, canvasHeight: number) {
    this.canvasWidth = canvasWidth
    this.canvasHeight = canvasHeight
    this.center = {
      x: canvasWidth / 2,
      y: canvasHeight / 2,
    }
    // Default target for aimed bullets is at the bottom center
    // (simulating a player position)
    this.targetPosition = {
      x: canvasWidth / 2,
      y: canvasHeight * 0.8,
    }
  }

  /**
   * Sets the pattern data to simulate.
   * This will reset the current simulation state.
   *
   * @param data - The pattern data containing emitter configurations
   */
  setPatternData(data: PatternData): void {
    this.patternData = data
    this.reset()

    // Initialize emitter states
    this.emitterStates = data.emitters.map(() => ({
      timeSinceLastFire: 0,
      spiralTime: 0,
    }))
  }

  /**
   * Starts or resumes the animation.
   * Begins the requestAnimationFrame loop.
   */
  play(): void {
    if (this.isPlaying) return

    this.isPlaying = true
    this.lastFrameTime = performance.now()
    this.animationLoop()
  }

  /**
   * Pauses the animation.
   * The current state is preserved and can be resumed with play().
   */
  pause(): void {
    this.isPlaying = false

    if (this.animationFrameId !== null) {
      cancelAnimationFrame(this.animationFrameId)
      this.animationFrameId = null
    }

    this.notifyStateChange()
  }

  /**
   * Resets the simulation to initial state.
   * Clears all bullets and resets timing.
   */
  reset(): void {
    this.isPlaying = false
    this.elapsedTime = 0
    this.bullets = []
    this.bulletIdCounter = 0

    if (this.animationFrameId !== null) {
      cancelAnimationFrame(this.animationFrameId)
      this.animationFrameId = null
    }

    // Reset emitter states
    if (this.patternData) {
      this.emitterStates = this.patternData.emitters.map(() => ({
        timeSinceLastFire: 0,
        spiralTime: 0,
      }))
    }

    this.notifyStateChange()
  }

  /**
   * Updates the simulation by the given delta time.
   * This is called automatically during playback, but can also be
   * called manually for step-by-step simulation.
   *
   * @param deltaTime - Time elapsed since last update in seconds
   */
  update(deltaTime: number): void {
    if (!this.patternData) return

    this.elapsedTime += deltaTime

    // Update emitter states and spawn new bullets
    this.patternData.emitters.forEach((emitter, index) => {
      this.updateEmitter(emitter, index, deltaTime)
    })

    // Update bullet positions
    this.updateBullets(deltaTime)

    // Remove off-screen bullets
    this.removeOffScreenBullets()

    // Notify listeners of state change
    this.notifyStateChange()
  }

  /**
   * Returns the current preview state.
   *
   * @returns The current PreviewState
   */
  getState(): PreviewState {
    return {
      bullets: [...this.bullets],
      isPlaying: this.isPlaying,
      elapsedTime: this.elapsedTime,
      bulletCount: this.bullets.length,
    }
  }

  /**
   * Returns the current array of bullets.
   * This is a shallow copy of the internal bullets array.
   *
   * @returns Array of current bullets
   */
  getBullets(): Bullet[] {
    return [...this.bullets]
  }

  /**
   * Sets the target position for aimed bullets.
   *
   * @param x - X coordinate of the target
   * @param y - Y coordinate of the target
   */
  setTargetPosition(x: number, y: number): void {
    this.targetPosition = { x, y }
  }

  /**
   * Updates canvas dimensions.
   * Call this if the canvas is resized.
   *
   * @param width - New canvas width
   * @param height - New canvas height
   */
  setCanvasSize(width: number, height: number): void {
    this.canvasWidth = width
    this.canvasHeight = height
    this.center = {
      x: width / 2,
      y: height / 2,
    }
  }

  /**
   * The main animation loop using requestAnimationFrame.
   */
  private animationLoop = (): void => {
    if (!this.isPlaying) return

    const currentTime = performance.now()
    const deltaTime = (currentTime - this.lastFrameTime) / 1000 // Convert to seconds
    this.lastFrameTime = currentTime

    // Cap delta time to prevent large jumps (e.g., when tab is backgrounded)
    const cappedDeltaTime = Math.min(deltaTime, 0.1)

    this.update(cappedDeltaTime)

    this.animationFrameId = requestAnimationFrame(this.animationLoop)
  }

  /**
   * Updates a single emitter, spawning bullets when the fire rate timer expires.
   *
   * @param emitter - The emitter configuration
   * @param emitterIndex - Index of this emitter in the pattern
   * @param deltaTime - Time elapsed since last update in seconds
   */
  private updateEmitter(emitter: EmitterConfig, emitterIndex: number, deltaTime: number): void {
    const state = this.emitterStates[emitterIndex]
    if (!state) return

    // Update timing
    state.timeSinceLastFire += deltaTime
    state.spiralTime += deltaTime

    // Calculate fire interval from fire rate (bullets per second)
    const fireInterval = emitter.fireRate > 0 ? 1 / emitter.fireRate : Infinity

    // Check if it's time to fire
    if (state.timeSinceLastFire >= fireInterval) {
      state.timeSinceLastFire = 0
      this.spawnBullets(emitter, emitterIndex, state.spiralTime)
    }
  }

  /**
   * Spawns bullets for an emitter based on its type and configuration.
   *
   * @param emitter - The emitter configuration
   * @param emitterIndex - Index of this emitter
   * @param spiralTime - Accumulated time for spiral rotation
   */
  private spawnBullets(emitter: EmitterConfig, emitterIndex: number, spiralTime: number): void {
    // Calculate initial bullet positions based on emitter type
    let positions: BulletPosition[] = []

    switch (emitter.type) {
      case 'radial':
        positions = calculateRadialPositions(emitter.bulletCount, emitter.startAngle)
        break

      case 'arc':
        positions = calculateArcPositions(
          emitter.bulletCount,
          emitter.startAngle,
          emitter.endAngle
        )
        break

      case 'spiral':
        positions = calculateSpiralPositions(
          emitter.bulletCount,
          emitter.rotationSpeed,
          spiralTime
        )
        break

      case 'aimed':
        positions = calculateAimedPositions(
          emitter.bulletCount,
          this.center.x,
          this.center.y,
          this.targetPosition.x,
          this.targetPosition.y,
          emitter.spreadAngle
        )
        break

      case 'ring':
        positions = calculateRingPositions(emitter.bulletCount, 1, emitter.startAngle)
        break

      default:
        // Default to radial if unknown type
        positions = calculateRadialPositions(emitter.bulletCount, emitter.startAngle)
    }

    // Apply symmetry transformations
    // Create a modified symmetry config with center at canvas center
    const symmetryConfig = {
      ...emitter.symmetry,
      centerX: 0, // Positions are relative to center
      centerY: 0,
    }
    positions = applySymmetryFromConfig(positions, symmetryConfig)

    // Create bullets from positions
    for (const pos of positions) {
      const bullet: Bullet = {
        id: `bullet-${this.bulletIdCounter++}`,
        // Transform from relative position to canvas coordinates
        x: this.center.x + pos.x,
        y: this.center.y + pos.y,
        angle: pos.angle,
        speed: emitter.motion.initialSpeed,
        age: 0,
        emitterIndex,
      }

      this.bullets.push(bullet)
    }
  }

  /**
   * Updates all bullet positions based on their motion configuration.
   *
   * @param deltaTime - Time elapsed since last update in seconds
   */
  private updateBullets(deltaTime: number): void {
    if (!this.patternData) return

    for (const bullet of this.bullets) {
      // Update bullet age
      bullet.age += deltaTime

      // Get the emitter config for this bullet's motion settings
      const emitter = this.patternData.emitters[bullet.emitterIndex]
      if (!emitter) continue

      const motion = emitter.motion

      // Calculate new position based on motion type
      // For now, implementing linear motion as the base case
      const newPosition = this.calculateBulletPosition(bullet, motion, deltaTime)

      bullet.x = newPosition.x
      bullet.y = newPosition.y
    }
  }

  /**
   * Calculates the new position for a bullet based on its motion config.
   * Currently implements linear motion; can be extended for other motion types.
   *
   * @param bullet - The bullet to update
   * @param motion - Motion configuration
   * @param deltaTime - Time elapsed
   * @returns The new position
   */
  private calculateBulletPosition(
    bullet: Bullet,
    motion: MotionConfig,
    deltaTime: number
  ): Vector2D {
    // Use linear motion with the bullet's current speed and angle
    // The bullet moves from its current position in its direction
    const startPosition: Vector2D = { x: bullet.x, y: bullet.y }

    // For linear motion, calculate displacement based on speed and direction
    const newPosition = calculateLinearMotion(startPosition, bullet.angle, bullet.speed, deltaTime)

    return newPosition
  }

  /**
   * Removes bullets that have moved beyond the canvas bounds plus margin.
   * Bullets are considered off-screen when they are more than 100px outside
   * the canvas boundaries (beyond the Crust, in Catppuccin terms).
   */
  private removeOffScreenBullets(): void {
    const margin = this.offScreenMargin
    const minX = -margin
    const maxX = this.canvasWidth + margin
    const minY = -margin
    const maxY = this.canvasHeight + margin

    this.bullets = this.bullets.filter((bullet) => {
      return bullet.x >= minX && bullet.x <= maxX && bullet.y >= minY && bullet.y <= maxY
    })
  }

  /**
   * Notifies the state change callback if one is registered.
   */
  private notifyStateChange(): void {
    if (this.onStateChange) {
      this.onStateChange(this.getState())
    }
  }
}

export default PreviewEngine
