/**
 * Pattern executor for running bullet patterns in preview.
 *
 * Converts pattern definitions into spawned bullets with proper
 * motion and timing.
 *
 * @module services/PatternExecutor
 */

import type { BulletEntity, Vector2 } from '../types/preview'
import { BULLET_COLORS } from '../types/preview'
import type { Pattern, PatternData, EmitterConfig } from './PatternService'
import type { MotionConfig } from '../types/motion'
import { EventBus, type PatternEventData } from './EventBus'

/**
 * Active pattern instance being executed.
 */
export interface ActivePattern {
  /** Unique instance ID */
  instanceId: string
  /** Pattern ID being executed */
  patternId: string
  /** Pattern data */
  data: PatternData
  /** Center position */
  position: Vector2
  /** Base rotation offset */
  rotation: number
  /** Speed multiplier */
  speedMultiplier: number
  /** Whether pattern is looping */
  looping: boolean
  /** Whether pattern is paused */
  paused: boolean
  /** Time elapsed in pattern (ms) */
  elapsedTime: number
  /** Emitter states */
  emitterStates: EmitterState[]
}

/**
 * State for a single emitter.
 */
interface EmitterState {
  /** Emitter config */
  config: EmitterConfig
  /** Time since last fire */
  timeSinceLastFire: number
  /** Current rotation for spiral/rotating patterns */
  currentRotation: number
  /** Accumulated angle for continuous rotation */
  accumulatedAngle: number
}

/**
 * Result of spawning bullets.
 */
export interface SpawnResult {
  bullets: BulletEntity[]
  patternsCompleted: string[]
}

/**
 * Pattern executor class.
 */
export class PatternExecutor {
  private activePatterns: Map<string, ActivePattern> = new Map()
  private bulletIdCounter: number = 0
  private eventBus?: EventBus

  constructor(eventBus?: EventBus) {
    this.eventBus = eventBus
  }

  /**
   * Sets the event bus for notifications.
   */
  setEventBus(eventBus: EventBus): void {
    this.eventBus = eventBus
  }

  /**
   * Starts executing a pattern.
   */
  startPattern(
    pattern: Pattern,
    position: Vector2,
    options: {
      rotation?: number
      speedMultiplier?: number
      looping?: boolean
    } = {}
  ): string {
    const instanceId = `pattern-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`

    const activePattern: ActivePattern = {
      instanceId,
      patternId: pattern.id,
      data: pattern.data,
      position: { ...position },
      rotation: options.rotation ?? 0,
      speedMultiplier: options.speedMultiplier ?? 1,
      looping: options.looping ?? pattern.data.looping,
      paused: false,
      elapsedTime: 0,
      emitterStates: pattern.data.emitters.map((emitter) => ({
        config: emitter,
        timeSinceLastFire: 0,
        currentRotation: emitter.startAngle,
        accumulatedAngle: 0,
      })),
    }

    this.activePatterns.set(instanceId, activePattern)

    this.eventBus?.emit('pattern:start', {
      timestamp: Date.now(),
      patternId: pattern.id,
      position,
      source: 'PatternExecutor',
    } as PatternEventData)

    return instanceId
  }

  /**
   * Stops a pattern instance.
   */
  stopPattern(instanceId: string): boolean {
    const pattern = this.activePatterns.get(instanceId)
    if (!pattern) return false

    this.activePatterns.delete(instanceId)

    this.eventBus?.emit('pattern:stop', {
      timestamp: Date.now(),
      patternId: pattern.patternId,
      position: pattern.position,
      source: 'PatternExecutor',
    } as PatternEventData)

    return true
  }

  /**
   * Stops all patterns.
   */
  stopAllPatterns(): void {
    for (const instanceId of this.activePatterns.keys()) {
      this.stopPattern(instanceId)
    }
  }

  /**
   * Pauses a pattern instance.
   */
  pausePattern(instanceId: string): boolean {
    const pattern = this.activePatterns.get(instanceId)
    if (!pattern) return false

    pattern.paused = true

    this.eventBus?.emit('pattern:pause', {
      timestamp: Date.now(),
      patternId: pattern.patternId,
      position: pattern.position,
      source: 'PatternExecutor',
    } as PatternEventData)

    return true
  }

  /**
   * Resumes a paused pattern.
   */
  resumePattern(instanceId: string): boolean {
    const pattern = this.activePatterns.get(instanceId)
    if (!pattern) return false

    pattern.paused = false
    return true
  }

  /**
   * Updates pattern position.
   */
  updatePatternPosition(instanceId: string, position: Vector2): boolean {
    const pattern = this.activePatterns.get(instanceId)
    if (!pattern) return false

    pattern.position = { ...position }
    return true
  }

  /**
   * Updates all active patterns and spawns bullets.
   */
  update(deltaTime: number, playerPosition?: Vector2): SpawnResult {
    const result: SpawnResult = {
      bullets: [],
      patternsCompleted: [],
    }

    for (const [instanceId, pattern] of this.activePatterns) {
      if (pattern.paused) continue

      pattern.elapsedTime += deltaTime

      // Check if pattern duration exceeded (non-looping)
      if (!pattern.looping && pattern.elapsedTime >= pattern.data.duration) {
        result.patternsCompleted.push(instanceId)
        continue
      }

      // Loop back if needed
      if (pattern.looping && pattern.elapsedTime >= pattern.data.duration) {
        pattern.elapsedTime = pattern.elapsedTime % pattern.data.duration
      }

      // Process each emitter
      for (const emitterState of pattern.emitterStates) {
        const bullets = this.processEmitter(
          emitterState,
          pattern,
          deltaTime,
          playerPosition
        )
        result.bullets.push(...bullets)
      }
    }

    // Clean up completed patterns
    for (const instanceId of result.patternsCompleted) {
      this.stopPattern(instanceId)
    }

    return result
  }

  /**
   * Processes a single emitter and returns spawned bullets.
   */
  private processEmitter(
    emitterState: EmitterState,
    pattern: ActivePattern,
    deltaTime: number,
    playerPosition?: Vector2
  ): BulletEntity[] {
    const bullets: BulletEntity[] = []
    const config = emitterState.config

    // Update fire timer
    const fireInterval = 1000 / config.fireRate
    emitterState.timeSinceLastFire += deltaTime

    // Update rotation for spiral/rotating patterns
    emitterState.accumulatedAngle += (config.rotationSpeed * deltaTime) / 1000

    // Fire if ready
    while (emitterState.timeSinceLastFire >= fireInterval) {
      emitterState.timeSinceLastFire -= fireInterval

      // Calculate bullet directions based on emitter type
      const bulletAngles = this.calculateBulletAngles(
        config,
        emitterState,
        pattern,
        playerPosition
      )

      // Spawn bullets
      for (const angle of bulletAngles) {
        const bullet = this.createBullet(
          pattern.position,
          angle,
          config.bulletSpeed * pattern.speedMultiplier,
          config.motion,
          pattern.patternId
        )
        bullets.push(bullet)
      }
    }

    return bullets
  }

  /**
   * Calculates bullet angles based on emitter type.
   */
  private calculateBulletAngles(
    config: EmitterConfig,
    emitterState: EmitterState,
    pattern: ActivePattern,
    playerPosition?: Vector2
  ): number[] {
    const angles: number[] = []
    const baseAngle = pattern.rotation + emitterState.accumulatedAngle

    switch (config.type) {
      case 'radial': {
        // Bullets spread evenly in all directions
        const angleStep = config.spreadAngle / config.bulletCount
        for (let i = 0; i < config.bulletCount; i++) {
          const angle = config.startAngle + baseAngle + i * angleStep
          angles.push(this.degToRad(angle))
        }
        break
      }

      case 'arc': {
        // Bullets spread in an arc
        if (config.bulletCount === 1) {
          angles.push(this.degToRad(config.startAngle + baseAngle))
        } else {
          const arcRange = config.endAngle - config.startAngle
          const angleStep = arcRange / (config.bulletCount - 1)
          for (let i = 0; i < config.bulletCount; i++) {
            const angle = config.startAngle + baseAngle + i * angleStep
            angles.push(this.degToRad(angle))
          }
        }
        break
      }

      case 'aimed': {
        // Bullets aimed at player
        let aimAngle = 0
        if (playerPosition && config.aimAtPlayer) {
          const dx = playerPosition.x - pattern.position.x
          const dy = playerPosition.y - pattern.position.y
          aimAngle = Math.atan2(dy, dx)
        }

        if (config.bulletCount === 1) {
          angles.push(aimAngle)
        } else {
          // Spread around aim angle
          const halfSpread = this.degToRad(config.spreadAngle / 2)
          const angleStep = (2 * halfSpread) / (config.bulletCount - 1)
          for (let i = 0; i < config.bulletCount; i++) {
            const angle = aimAngle - halfSpread + i * angleStep
            angles.push(angle)
          }
        }
        break
      }

      case 'ring': {
        // Bullets in a perfect circle
        const angleStep = (2 * Math.PI) / config.bulletCount
        for (let i = 0; i < config.bulletCount; i++) {
          const angle = this.degToRad(config.startAngle + baseAngle) + i * angleStep
          angles.push(angle)
        }
        break
      }

      case 'spiral': {
        // Single bullet with rotating angle
        const spiralAngle = this.degToRad(
          config.startAngle + emitterState.accumulatedAngle
        )
        for (let i = 0; i < config.bulletCount; i++) {
          angles.push(spiralAngle + (i * 2 * Math.PI) / config.bulletCount)
        }
        emitterState.currentRotation += config.rotationSpeed
        break
      }
    }

    // Apply symmetry if configured
    if (config.symmetry.enabled) {
      const symmetricAngles: number[] = []
      for (const angle of angles) {
        const mirrored = this.applySymmetry(angle, config.symmetry, pattern.position)
        symmetricAngles.push(...mirrored)
      }
      return symmetricAngles
    }

    return angles
  }

  /**
   * Applies symmetry to bullet angles.
   */
  private applySymmetry(
    angle: number,
    symmetry: EmitterConfig['symmetry'],
    _center: Vector2
  ): number[] {
    const angles: number[] = [angle]

    if (symmetry.type === 'radial') {
      const count = symmetry.count
      const step = (2 * Math.PI) / count
      for (let i = 1; i < count; i++) {
        angles.push(angle + i * step)
      }
    } else if (symmetry.type === 'mirror') {
      // Mirror across vertical axis
      angles.push(Math.PI - angle)
    } else if (symmetry.type === 'point') {
      // Point symmetry (180 degree rotation)
      angles.push(angle + Math.PI)
    }

    return angles
  }

  /**
   * Creates a bullet entity.
   */
  private createBullet(
    position: Vector2,
    angle: number,
    speed: number,
    motion: MotionConfig,
    patternId: string
  ): BulletEntity {
    const colors = Object.values(BULLET_COLORS)
    const color = colors[Math.floor(Math.random() * colors.length)]

    return {
      id: `bullet-${++this.bulletIdCounter}`,
      type: 'bullet',
      position: { ...position },
      velocity: {
        x: Math.cos(angle) * speed,
        y: Math.sin(angle) * speed,
      },
      rotation: motion.inheritAngle ? angle : 0,
      scale: 1,
      active: true,
      age: 0,
      source: 'enemy',
      damage: 1,
      hitboxRadius: 4,
      visualRadius: 6,
      color,
      patternId,
      grazed: false,
      motion, // Store motion config for runtime updates
    }
  }

  /**
   * Updates bullet motion based on motion config.
   */
  updateBulletMotion(bullet: BulletEntity, motion: MotionConfig, deltaTime: number): void {
    const dt = deltaTime / 1000 // Convert to seconds

    switch (motion.type) {
      case 'linear':
        // No change needed, just apply velocity
        break

      case 'curved': {
        // Rotate velocity
        const cos = Math.cos(motion.curvature * dt)
        const sin = Math.sin(motion.curvature * dt)
        const vx = bullet.velocity.x
        const vy = bullet.velocity.y
        bullet.velocity.x = vx * cos - vy * sin
        bullet.velocity.y = vx * sin + vy * cos
        break
      }

      case 'wave': {
        // Add perpendicular wave motion
        const baseAngle = Math.atan2(bullet.velocity.y, bullet.velocity.x)
        const waveOffset =
          Math.sin((bullet.age / 1000) * motion.waveFrequency * Math.PI * 2) *
          motion.waveAmplitude
        bullet.position.x += Math.cos(baseAngle + Math.PI / 2) * waveOffset * dt
        bullet.position.y += Math.sin(baseAngle + Math.PI / 2) * waveOffset * dt
        break
      }

      case 'spiral': {
        // Expand outward while rotating
        const angle = Math.atan2(bullet.velocity.y, bullet.velocity.x)
        const newAngle = angle + motion.curvature * dt
        const speed = Math.sqrt(
          bullet.velocity.x ** 2 + bullet.velocity.y ** 2
        )
        const newSpeed = speed + motion.spiralExpansion * dt
        bullet.velocity.x = Math.cos(newAngle) * newSpeed
        bullet.velocity.y = Math.sin(newAngle) * newSpeed
        break
      }

      case 'homing': {
        // Handled externally with target position
        break
      }
    }

    // Apply speed curve
    const speed = Math.sqrt(bullet.velocity.x ** 2 + bullet.velocity.y ** 2)
    let targetSpeed = speed

    switch (motion.speedCurve) {
      case 'accelerating':
        targetSpeed = speed + motion.acceleration * dt
        break
      case 'decelerating':
        targetSpeed = Math.max(0, speed - motion.acceleration * dt)
        break
      case 'easeIn': {
        const t = Math.min(bullet.age / 1000, 1)
        targetSpeed = motion.initialSpeed + (motion.finalSpeed - motion.initialSpeed) * t * t
        break
      }
      case 'easeOut': {
        const t = Math.min(bullet.age / 1000, 1)
        targetSpeed = motion.initialSpeed + (motion.finalSpeed - motion.initialSpeed) * (1 - (1 - t) * (1 - t))
        break
      }
      case 'easeInOut': {
        const t = Math.min(bullet.age / 1000, 1)
        const ease = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2
        targetSpeed = motion.initialSpeed + (motion.finalSpeed - motion.initialSpeed) * ease
        break
      }
    }

    // Apply new speed while maintaining direction
    if (speed > 0) {
      const ratio = targetSpeed / speed
      bullet.velocity.x *= ratio
      bullet.velocity.y *= ratio
    }

    // Apply rotation
    if (motion.rotationSpeed !== 0) {
      bullet.rotation += this.degToRad(motion.rotationSpeed * dt)
    }

    if (motion.inheritAngle) {
      bullet.rotation = Math.atan2(bullet.velocity.y, bullet.velocity.x)
    }
  }

  /**
   * Gets all active patterns.
   */
  getActivePatterns(): ActivePattern[] {
    return Array.from(this.activePatterns.values())
  }

  /**
   * Gets a specific active pattern.
   */
  getPattern(instanceId: string): ActivePattern | undefined {
    return this.activePatterns.get(instanceId)
  }

  /**
   * Checks if any patterns are active.
   */
  hasActivePatterns(): boolean {
    return this.activePatterns.size > 0
  }

  /**
   * Resets the executor.
   */
  reset(): void {
    this.activePatterns.clear()
    this.bulletIdCounter = 0
  }

  /**
   * Converts degrees to radians.
   */
  private degToRad(degrees: number): number {
    return (degrees * Math.PI) / 180
  }
}

/**
 * Global pattern executor instance.
 */
export const globalPatternExecutor = new PatternExecutor()

export default PatternExecutor
