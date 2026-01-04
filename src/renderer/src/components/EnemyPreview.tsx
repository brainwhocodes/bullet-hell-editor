import { useRef, useEffect, type CSSProperties } from 'react'
import type { EnemyConfig, HitboxConfig } from '../types/enemy'

export interface EnemyPreviewProps {
  enemy: EnemyConfig | null
  showHitbox?: boolean
  showGrid?: boolean
}

const colors = {
  base: '#1e1e2e',
  mantle: '#181825',
  surface0: '#313244',
  surface1: '#45475a',
  text: '#cdd6f4',
  subtext: '#6c7086',
  blue: '#89b4fa',
  red: '#f38ba8',
  green: '#a6e3a1',
}

const styles: Record<string, CSSProperties> = {
  container: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    backgroundColor: colors.base,
    borderRadius: '8px',
    overflow: 'hidden',
    position: 'relative',
  },
  canvasWrapper: {
    flex: 1,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    overflow: 'hidden',
  },
  canvas: {
    backgroundColor: colors.mantle,
    borderRadius: '4px',
  },
  placeholder: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '32px',
    textAlign: 'center',
  },
  placeholderIcon: {
    fontSize: '64px',
    color: colors.surface1,
    marginBottom: '16px',
  },
  placeholderTitle: {
    fontSize: '18px',
    fontWeight: 600,
    color: colors.text,
    marginBottom: '8px',
  },
  placeholderDescription: {
    fontSize: '14px',
    color: colors.subtext,
    maxWidth: '320px',
  },
  infoBar: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '8px 16px',
    backgroundColor: colors.mantle,
    borderTop: `1px solid ${colors.surface0}`,
  },
  infoSection: {
    display: 'flex',
    alignItems: 'center',
    gap: '16px',
  },
  infoItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '4px',
  },
  infoLabel: {
    fontSize: '11px',
    color: colors.subtext,
    textTransform: 'uppercase',
    letterSpacing: '0.3px',
  },
  infoValue: {
    fontSize: '12px',
    color: colors.text,
    fontWeight: 500,
  },
}

/**
 * Draws a grid pattern on the canvas.
 */
function drawGrid(ctx: CanvasRenderingContext2D, width: number, height: number) {
  const gridSize = 20
  ctx.strokeStyle = 'rgba(69, 71, 90, 0.3)'
  ctx.lineWidth = 1

  // Vertical lines
  for (let x = gridSize; x < width; x += gridSize) {
    ctx.beginPath()
    ctx.moveTo(x, 0)
    ctx.lineTo(x, height)
    ctx.stroke()
  }

  // Horizontal lines
  for (let y = gridSize; y < height; y += gridSize) {
    ctx.beginPath()
    ctx.moveTo(0, y)
    ctx.lineTo(width, y)
    ctx.stroke()
  }
}

/**
 * Draws the hitbox visualization.
 */
function drawHitbox(
  ctx: CanvasRenderingContext2D,
  hitbox: HitboxConfig,
  centerX: number,
  centerY: number
) {
  const x = centerX + hitbox.offsetX
  const y = centerY + hitbox.offsetY

  ctx.strokeStyle = colors.red
  ctx.lineWidth = 2
  ctx.setLineDash([4, 4])

  if (hitbox.shape === 'circle') {
    ctx.beginPath()
    ctx.arc(x, y, hitbox.radius, 0, Math.PI * 2)
    ctx.stroke()
  } else if (hitbox.shape === 'rectangle') {
    ctx.strokeRect(
      x - hitbox.width / 2,
      y - hitbox.height / 2,
      hitbox.width,
      hitbox.height
    )
  }

  ctx.setLineDash([])
}

/**
 * Draws an enemy representation on the canvas.
 */
function drawEnemy(
  ctx: CanvasRenderingContext2D,
  enemy: EnemyConfig,
  centerX: number,
  centerY: number
) {
  // Determine size based on size category
  const sizeMap: Record<string, number> = {
    small: 20,
    medium: 32,
    large: 48,
    huge: 72,
  }
  const size = sizeMap[enemy.size] ?? 32

  // Draw enemy body
  ctx.fillStyle = enemy.previewColor
  ctx.beginPath()
  ctx.arc(centerX, centerY, size / 2, 0, Math.PI * 2)
  ctx.fill()

  // Draw visual type indicator
  if (enemy.visualType === 'boss' || enemy.visualType === 'miniboss') {
    // Draw crown-like indicator for bosses
    ctx.strokeStyle = colors.red
    ctx.lineWidth = 3
    ctx.beginPath()
    ctx.moveTo(centerX - size / 2, centerY - size / 2 - 8)
    ctx.lineTo(centerX - size / 4, centerY - size / 2 - 16)
    ctx.lineTo(centerX, centerY - size / 2 - 8)
    ctx.lineTo(centerX + size / 4, centerY - size / 2 - 16)
    ctx.lineTo(centerX + size / 2, centerY - size / 2 - 8)
    ctx.stroke()
  } else if (enemy.visualType === 'elite') {
    // Draw star for elite
    ctx.fillStyle = colors.green
    ctx.beginPath()
    ctx.arc(centerX, centerY - size / 2 - 10, 6, 0, Math.PI * 2)
    ctx.fill()
  } else if (enemy.visualType === 'turret') {
    // Draw barrel for turret
    ctx.fillStyle = colors.surface0
    ctx.fillRect(centerX - 4, centerY - size / 2 - 20, 8, 24)
  }

  // Draw direction indicator
  ctx.strokeStyle = 'white'
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.moveTo(centerX, centerY)
  ctx.lineTo(centerX, centerY - size / 2 + 4)
  ctx.stroke()

  // Draw center point
  ctx.fillStyle = 'white'
  ctx.beginPath()
  ctx.arc(centerX, centerY, 3, 0, Math.PI * 2)
  ctx.fill()
}

export function EnemyPreview({ enemy, showHitbox = true, showGrid = true }: EnemyPreviewProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const canvasWidth = 300
  const canvasHeight = 300

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    // Clear canvas
    ctx.fillStyle = colors.mantle
    ctx.fillRect(0, 0, canvasWidth, canvasHeight)

    // Draw grid
    if (showGrid) {
      drawGrid(ctx, canvasWidth, canvasHeight)
    }

    // Draw center crosshair
    const centerX = canvasWidth / 2
    const centerY = canvasHeight / 2

    ctx.strokeStyle = colors.surface1
    ctx.lineWidth = 1
    ctx.beginPath()
    ctx.moveTo(centerX - 20, centerY)
    ctx.lineTo(centerX + 20, centerY)
    ctx.stroke()
    ctx.beginPath()
    ctx.moveTo(centerX, centerY - 20)
    ctx.lineTo(centerX, centerY + 20)
    ctx.stroke()

    // Draw enemy if provided
    if (enemy) {
      drawEnemy(ctx, enemy, centerX, centerY)

      // Draw hitbox if enabled
      if (showHitbox && enemy.hitbox) {
        drawHitbox(ctx, enemy.hitbox, centerX, centerY)
      }
    }
  }, [enemy, showHitbox, showGrid])

  return (
    <div data-testid="enemy-preview" style={styles.container}>
      <div style={styles.canvasWrapper}>
        {enemy ? (
          <canvas
            ref={canvasRef}
            width={canvasWidth}
            height={canvasHeight}
            style={styles.canvas}
            data-testid="enemy-preview-canvas"
          />
        ) : (
          <div style={styles.placeholder}>
            <div style={styles.placeholderIcon}>&#128126;</div>
            <div style={styles.placeholderTitle}>No Enemy Selected</div>
            <div style={styles.placeholderDescription}>
              Select an enemy from the list or create a new one to start editing.
            </div>
          </div>
        )}
      </div>

      {enemy && (
        <div style={styles.infoBar}>
          <div style={styles.infoSection}>
            <div style={styles.infoItem}>
              <span style={styles.infoLabel}>Type</span>
              <span style={styles.infoValue}>{enemy.visualType}</span>
            </div>
            <div style={styles.infoItem}>
              <span style={styles.infoLabel}>Size</span>
              <span style={styles.infoValue}>{enemy.size}</span>
            </div>
            <div style={styles.infoItem}>
              <span style={styles.infoLabel}>Health</span>
              <span style={styles.infoValue}>{enemy.health}</span>
            </div>
          </div>
          <div style={styles.infoSection}>
            <div style={styles.infoItem}>
              <span style={styles.infoLabel}>Patterns</span>
              <span style={styles.infoValue}>{enemy.patterns.length}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default EnemyPreview
