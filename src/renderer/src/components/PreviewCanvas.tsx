/**
 * Preview canvas component.
 *
 * Renders the game preview with all entities and debug overlays.
 *
 * @module components/PreviewCanvas
 */

import { useRef, useEffect, type CSSProperties } from 'react'
import type {
  PreviewState,
  PreviewStats,
  PlayerEntity,
  BulletEntity,
  EnemyEntity,
  EffectEntity,
  DebugOverlayOptions,
} from '../types/preview'

export interface PreviewCanvasProps {
  state: PreviewState
  stats: PreviewStats
  width?: number
  height?: number
}

const colors = {
  background: '#11111b',
  grid: '#313244',
  player: '#89b4fa',
  playerHitbox: '#f38ba8',
  playerGraze: 'rgba(137, 180, 250, 0.2)',
  enemyBullet: '#f38ba8',
  playerBullet: '#89b4fa',
  enemy: '#fab387',
  text: '#cdd6f4',
  overlay: '#6c7086',
  danger: 'rgba(243, 139, 168, 0.1)',
}

/**
 * Draws a grid overlay.
 */
function drawGrid(ctx: CanvasRenderingContext2D, width: number, height: number, cellSize: number): void {
  ctx.strokeStyle = colors.grid
  ctx.lineWidth = 0.5
  ctx.globalAlpha = 0.3

  // Vertical lines
  for (let x = 0; x <= width; x += cellSize) {
    ctx.beginPath()
    ctx.moveTo(x, 0)
    ctx.lineTo(x, height)
    ctx.stroke()
  }

  // Horizontal lines
  for (let y = 0; y <= height; y += cellSize) {
    ctx.beginPath()
    ctx.moveTo(0, y)
    ctx.lineTo(width, y)
    ctx.stroke()
  }

  ctx.globalAlpha = 1
}

/**
 * Draws the player entity.
 */
function drawPlayer(
  ctx: CanvasRenderingContext2D,
  player: PlayerEntity,
  showHitboxes: boolean,
  visible: boolean
): void {
  if (!visible) return

  const { x, y } = player.position
  const isInvincible = player.invincibilityFrames > 0

  // Flash when invincible
  if (isInvincible && Math.floor(player.invincibilityFrames / 4) % 2 === 0) {
    ctx.globalAlpha = 0.5
  }

  // Draw graze radius
  if (showHitboxes) {
    ctx.fillStyle = colors.playerGraze
    ctx.beginPath()
    ctx.arc(x, y, player.grazeRadius, 0, Math.PI * 2)
    ctx.fill()
  }

  // Draw player body (triangle pointing up)
  ctx.fillStyle = colors.player
  ctx.beginPath()
  ctx.moveTo(x, y - 12)
  ctx.lineTo(x - 10, y + 8)
  ctx.lineTo(x + 10, y + 8)
  ctx.closePath()
  ctx.fill()

  // Draw hitbox
  if (showHitboxes) {
    ctx.strokeStyle = colors.playerHitbox
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.arc(x, y, player.hitboxRadius, 0, Math.PI * 2)
    ctx.stroke()

    // Hitbox center dot
    ctx.fillStyle = colors.playerHitbox
    ctx.beginPath()
    ctx.arc(x, y, 2, 0, Math.PI * 2)
    ctx.fill()
  }

  // Draw focus indicator
  if (player.focused) {
    ctx.strokeStyle = colors.player
    ctx.lineWidth = 1
    ctx.globalAlpha = 0.5
    ctx.beginPath()
    ctx.arc(x, y, 20, 0, Math.PI * 2)
    ctx.stroke()
  }

  ctx.globalAlpha = 1
}

/**
 * Draws a bullet entity.
 */
function drawBullet(
  ctx: CanvasRenderingContext2D,
  bullet: BulletEntity,
  showHitboxes: boolean,
  showTrajectories: boolean
): void {
  const { x, y } = bullet.position

  // Draw trajectory
  if (showTrajectories) {
    ctx.strokeStyle = bullet.color
    ctx.lineWidth = 1
    ctx.globalAlpha = 0.3
    ctx.beginPath()
    ctx.moveTo(x, y)
    ctx.lineTo(x + bullet.velocity.x * 10, y + bullet.velocity.y * 10)
    ctx.stroke()
    ctx.globalAlpha = 1
  }

  // Draw bullet glow
  const gradient = ctx.createRadialGradient(x, y, 0, x, y, bullet.visualRadius * 1.5)
  gradient.addColorStop(0, bullet.color)
  gradient.addColorStop(0.5, bullet.color + '80')
  gradient.addColorStop(1, 'transparent')

  ctx.fillStyle = gradient
  ctx.beginPath()
  ctx.arc(x, y, bullet.visualRadius * 1.5, 0, Math.PI * 2)
  ctx.fill()

  // Draw bullet core
  ctx.fillStyle = bullet.color
  ctx.beginPath()
  ctx.arc(x, y, bullet.visualRadius, 0, Math.PI * 2)
  ctx.fill()

  // Draw inner highlight
  ctx.fillStyle = '#ffffff'
  ctx.globalAlpha = 0.5
  ctx.beginPath()
  ctx.arc(x - bullet.visualRadius * 0.3, y - bullet.visualRadius * 0.3, bullet.visualRadius * 0.4, 0, Math.PI * 2)
  ctx.fill()
  ctx.globalAlpha = 1

  // Draw hitbox
  if (showHitboxes) {
    ctx.strokeStyle = '#ffffff'
    ctx.lineWidth = 1
    ctx.globalAlpha = 0.5
    ctx.beginPath()
    ctx.arc(x, y, bullet.hitboxRadius, 0, Math.PI * 2)
    ctx.stroke()
    ctx.globalAlpha = 1
  }

  // Draw graze indicator
  if (bullet.grazed) {
    ctx.strokeStyle = colors.player
    ctx.lineWidth = 2
    ctx.globalAlpha = 0.7
    ctx.beginPath()
    ctx.arc(x, y, bullet.visualRadius + 4, 0, Math.PI * 2)
    ctx.stroke()
    ctx.globalAlpha = 1
  }
}

/**
 * Draws an enemy entity.
 */
function drawEnemy(ctx: CanvasRenderingContext2D, enemy: EnemyEntity, showHitboxes: boolean): void {
  const { x, y } = enemy.position

  // Draw enemy body
  ctx.fillStyle = colors.enemy
  ctx.beginPath()
  ctx.arc(x, y, 16, 0, Math.PI * 2)
  ctx.fill()

  // Draw health bar
  const healthPercent = enemy.health / enemy.maxHealth
  const barWidth = 30
  const barHeight = 4
  const barX = x - barWidth / 2
  const barY = y - 24

  ctx.fillStyle = '#313244'
  ctx.fillRect(barX, barY, barWidth, barHeight)
  ctx.fillStyle = healthPercent > 0.3 ? '#a6e3a1' : '#f38ba8'
  ctx.fillRect(barX, barY, barWidth * healthPercent, barHeight)

  // Draw hitbox
  if (showHitboxes) {
    ctx.strokeStyle = '#ffffff'
    ctx.lineWidth = 1
    ctx.globalAlpha = 0.5
    ctx.beginPath()
    ctx.arc(x, y, enemy.hitboxRadius, 0, Math.PI * 2)
    ctx.stroke()
    ctx.globalAlpha = 1
  }
}

/**
 * Draws an effect entity.
 */
function drawEffect(ctx: CanvasRenderingContext2D, effect: EffectEntity): void {
  const { x, y } = effect.position
  const progress = effect.age / effect.duration
  const alpha = 1 - progress
  const scale = 1 + progress * 2

  ctx.globalAlpha = alpha

  if (effect.effectType === 'explosion') {
    // Draw explosion rings
    const radius = 20 * scale
    ctx.strokeStyle = effect.color
    ctx.lineWidth = 3 * (1 - progress)
    ctx.beginPath()
    ctx.arc(x, y, radius, 0, Math.PI * 2)
    ctx.stroke()

    // Inner fill
    const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius)
    gradient.addColorStop(0, effect.color + '80')
    gradient.addColorStop(1, 'transparent')
    ctx.fillStyle = gradient
    ctx.beginPath()
    ctx.arc(x, y, radius, 0, Math.PI * 2)
    ctx.fill()
  }

  ctx.globalAlpha = 1
}

/**
 * Draws debug overlay information.
 */
function drawDebugOverlay(
  ctx: CanvasRenderingContext2D,
  state: PreviewState,
  stats: PreviewStats,
  debugOptions: DebugOverlayOptions
): void {
  const x = 8
  let y = 20
  const lineHeight = 14

  ctx.font = '11px monospace'
  ctx.textAlign = 'left'

  // Background for readability
  ctx.fillStyle = 'rgba(17, 17, 27, 0.8)'
  ctx.fillRect(4, 4, 120, debugOptions.showPatternTiming ? 140 : 100)

  // FPS
  if (debugOptions.showFps) {
    ctx.fillStyle = stats.fps >= 55 ? '#a6e3a1' : stats.fps >= 30 ? '#f9e2af' : '#f38ba8'
    ctx.fillText(`FPS: ${stats.fps}`, x, y)
    y += lineHeight
  }

  // Entity count
  if (debugOptions.showEntityCount) {
    ctx.fillStyle = colors.text
    ctx.fillText(`Bullets: ${state.bullets.length}`, x, y)
    y += lineHeight
    ctx.fillText(`Peak: ${stats.peakBullets}`, x, y)
    y += lineHeight
    ctx.fillText(`Enemies: ${state.enemies.length}`, x, y)
    y += lineHeight
  }

  // Pattern timing
  if (debugOptions.showPatternTiming) {
    ctx.fillStyle = colors.text
    ctx.fillText(`Frame: ${state.frame}`, x, y)
    y += lineHeight
    ctx.fillText(`Time: ${(state.elapsedTime / 1000).toFixed(1)}s`, x, y)
    y += lineHeight
  }

  // Player stats
  if (state.player) {
    ctx.fillStyle = colors.text
    ctx.fillText(`HP: ${state.player.health}/${state.player.maxHealth}`, x, y)
    y += lineHeight
    ctx.fillText(`Graze: ${state.grazeCount}`, x, y)
  }
}

/**
 * Draws spawn point markers.
 */
function drawSpawnPoints(ctx: CanvasRenderingContext2D, width: number, height: number): void {
  const points = [
    { x: width / 2, y: 50 },
    { x: 100, y: 100 },
    { x: width - 100, y: 100 },
  ]

  ctx.strokeStyle = '#a6e3a1'
  ctx.lineWidth = 1
  ctx.setLineDash([4, 4])

  for (const point of points) {
    ctx.beginPath()
    ctx.arc(point.x, point.y, 15, 0, Math.PI * 2)
    ctx.stroke()

    // Cross marker
    ctx.beginPath()
    ctx.moveTo(point.x - 8, point.y)
    ctx.lineTo(point.x + 8, point.y)
    ctx.moveTo(point.x, point.y - 8)
    ctx.lineTo(point.x, point.y + 8)
    ctx.stroke()
  }

  ctx.setLineDash([])
}

const styles: Record<string, CSSProperties> = {
  container: {
    position: 'relative',
    borderRadius: '8px',
    overflow: 'hidden',
    boxShadow: '0 4px 12px rgba(0, 0, 0, 0.3)',
  },
  canvas: {
    display: 'block',
  },
  border: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    border: '2px solid #313244',
    borderRadius: '8px',
    pointerEvents: 'none',
  },
}

export function PreviewCanvas({ state, stats, width, height }: PreviewCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const canvasWidth = width || state.viewport.width
  const canvasHeight = height || state.viewport.height

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    // Clear canvas
    ctx.fillStyle = state.viewport.backgroundColor
    ctx.fillRect(0, 0, canvasWidth, canvasHeight)

    const debug = state.debugOptions

    // Draw grid
    if (debug.showGrid) {
      drawGrid(ctx, canvasWidth, canvasHeight, 32)
    }

    // Draw danger zones
    if (debug.showDangerZones) {
      for (const bullet of state.bullets) {
        if (bullet.source === 'enemy') {
          ctx.fillStyle = colors.danger
          ctx.beginPath()
          ctx.arc(bullet.position.x, bullet.position.y, bullet.hitboxRadius + 20, 0, Math.PI * 2)
          ctx.fill()
        }
      }
    }

    // Draw spawn points
    if (debug.showSpawnPoints) {
      drawSpawnPoints(ctx, canvasWidth, canvasHeight)
    }

    // Draw effects (behind everything)
    for (const effect of state.effects) {
      drawEffect(ctx, effect)
    }

    // Draw enemies
    for (const enemy of state.enemies) {
      drawEnemy(ctx, enemy, debug.showHitboxes)
    }

    // Draw bullets
    for (const bullet of state.bullets) {
      drawBullet(ctx, bullet, debug.showHitboxes, debug.showTrajectories)
    }

    // Draw player
    if (state.player && state.showPlayer) {
      drawPlayer(ctx, state.player, debug.showHitboxes, true)
    }

    // Draw debug overlay
    if (debug.showFps || debug.showEntityCount || debug.showPatternTiming) {
      drawDebugOverlay(ctx, state, stats, debug)
    }

    // Draw paused overlay
    if (state.playbackState === 'paused') {
      ctx.fillStyle = 'rgba(0, 0, 0, 0.5)'
      ctx.fillRect(0, 0, canvasWidth, canvasHeight)

      ctx.fillStyle = colors.text
      ctx.font = 'bold 24px sans-serif'
      ctx.textAlign = 'center'
      ctx.fillText('PAUSED', canvasWidth / 2, canvasHeight / 2)
    }

    // Draw stopped overlay
    if (state.playbackState === 'stopped') {
      ctx.fillStyle = 'rgba(0, 0, 0, 0.3)'
      ctx.fillRect(0, 0, canvasWidth, canvasHeight)

      ctx.fillStyle = colors.text
      ctx.font = '16px sans-serif'
      ctx.textAlign = 'center'
      ctx.fillText('Press Play to Start', canvasWidth / 2, canvasHeight / 2)
    }
  }, [state, stats, canvasWidth, canvasHeight])

  return (
    <div data-testid="preview-canvas" style={{ ...styles.container, width: canvasWidth, height: canvasHeight }}>
      <canvas
        ref={canvasRef}
        width={canvasWidth}
        height={canvasHeight}
        style={styles.canvas}
      />
      <div style={styles.border} />
    </div>
  )
}

export default PreviewCanvas
