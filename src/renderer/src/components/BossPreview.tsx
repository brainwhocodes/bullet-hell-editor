import { useRef, useEffect, type CSSProperties } from 'react'
import type { BossConfig, BossPhaseConfig } from '../types/boss'

export interface BossPreviewProps {
  boss: BossConfig | null
  selectedPhaseIndex?: number
  showHitbox?: boolean
  showPhaseIndicator?: boolean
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
  yellow: '#f9e2af',
  peach: '#fab387',
  mauve: '#cba6f7',
}

const tierColors: Record<string, string> = {
  miniboss: colors.peach,
  boss: colors.red,
  superboss: colors.mauve,
  finalboss: colors.yellow,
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
  phaseIndicator: {
    display: 'flex',
    gap: '4px',
    padding: '8px 16px',
    backgroundColor: colors.mantle,
    borderTop: `1px solid ${colors.surface0}`,
  },
  phaseDot: {
    width: '8px',
    height: '8px',
    borderRadius: '50%',
    backgroundColor: colors.surface1,
    transition: 'all 0.2s ease',
  },
  phaseDotActive: {
    backgroundColor: colors.red,
    boxShadow: `0 0 8px ${colors.red}`,
  },
  healthBar: {
    position: 'absolute',
    bottom: '16px',
    left: '50%',
    transform: 'translateX(-50%)',
    width: '200px',
    height: '12px',
    backgroundColor: colors.surface0,
    borderRadius: '6px',
    overflow: 'hidden',
  },
  healthFill: {
    height: '100%',
    borderRadius: '6px',
    transition: 'width 0.3s ease',
  },
}

/**
 * Draws the boss on the canvas.
 */
function drawBoss(
  ctx: CanvasRenderingContext2D,
  boss: BossConfig,
  centerX: number,
  centerY: number,
  showHitbox: boolean
) {
  const tierColor = tierColors[boss.tier] ?? colors.red

  // Boss size based on tier
  const sizeMap: Record<string, number> = {
    miniboss: 40,
    boss: 60,
    superboss: 80,
    finalboss: 100,
  }
  const size = sizeMap[boss.tier] ?? 60

  // Draw boss body with glow
  ctx.shadowColor = tierColor
  ctx.shadowBlur = 20
  ctx.fillStyle = boss.previewColor
  ctx.beginPath()
  ctx.arc(centerX, centerY, size / 2, 0, Math.PI * 2)
  ctx.fill()
  ctx.shadowBlur = 0

  // Draw inner circle
  ctx.fillStyle = colors.mantle
  ctx.beginPath()
  ctx.arc(centerX, centerY, size / 3, 0, Math.PI * 2)
  ctx.fill()

  // Draw tier indicator (crown for boss tiers)
  if (boss.tier === 'boss' || boss.tier === 'superboss' || boss.tier === 'finalboss') {
    const crownY = centerY - size / 2 - 15
    ctx.fillStyle = tierColor
    ctx.beginPath()
    ctx.moveTo(centerX - 15, crownY + 10)
    ctx.lineTo(centerX - 10, crownY)
    ctx.lineTo(centerX - 5, crownY + 8)
    ctx.lineTo(centerX, crownY - 5)
    ctx.lineTo(centerX + 5, crownY + 8)
    ctx.lineTo(centerX + 10, crownY)
    ctx.lineTo(centerX + 15, crownY + 10)
    ctx.closePath()
    ctx.fill()
  }

  // Draw hitbox if enabled
  if (showHitbox && boss.hitbox) {
    const hitbox = boss.hitbox
    const hx = centerX + hitbox.offsetX
    const hy = centerY + hitbox.offsetY

    ctx.strokeStyle = colors.green
    ctx.lineWidth = 2
    ctx.setLineDash([4, 4])

    if (hitbox.shape === 'circle') {
      ctx.beginPath()
      ctx.arc(hx, hy, hitbox.radius, 0, Math.PI * 2)
      ctx.stroke()
    } else if (hitbox.shape === 'rectangle') {
      ctx.strokeRect(
        hx - hitbox.width / 2,
        hy - hitbox.height / 2,
        hitbox.width,
        hitbox.height
      )
    }

    ctx.setLineDash([])
  }

  // Draw direction indicator
  ctx.strokeStyle = 'white'
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.moveTo(centerX, centerY)
  ctx.lineTo(centerX, centerY - size / 2 + 8)
  ctx.stroke()
}

/**
 * Draws the grid pattern.
 */
function drawGrid(ctx: CanvasRenderingContext2D, width: number, height: number) {
  const gridSize = 20
  ctx.strokeStyle = 'rgba(69, 71, 90, 0.3)'
  ctx.lineWidth = 1

  for (let x = gridSize; x < width; x += gridSize) {
    ctx.beginPath()
    ctx.moveTo(x, 0)
    ctx.lineTo(x, height)
    ctx.stroke()
  }

  for (let y = gridSize; y < height; y += gridSize) {
    ctx.beginPath()
    ctx.moveTo(0, y)
    ctx.lineTo(width, y)
    ctx.stroke()
  }
}

export function BossPreview({
  boss,
  selectedPhaseIndex = 0,
  showHitbox = true,
  showPhaseIndicator = true,
}: BossPreviewProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const canvasWidth = 350
  const canvasHeight = 350

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas || !boss) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    // Clear canvas
    ctx.fillStyle = colors.mantle
    ctx.fillRect(0, 0, canvasWidth, canvasHeight)

    // Draw grid
    drawGrid(ctx, canvasWidth, canvasHeight)

    // Draw boss
    const centerX = canvasWidth / 2
    const centerY = canvasHeight / 2
    drawBoss(ctx, boss, centerX, centerY, showHitbox)
  }, [boss, showHitbox, selectedPhaseIndex])

  const selectedPhase = boss?.phases[selectedPhaseIndex]

  return (
    <div data-testid="boss-preview" style={styles.container}>
      <div style={styles.canvasWrapper}>
        {boss ? (
          <>
            <canvas
              ref={canvasRef}
              width={canvasWidth}
              height={canvasHeight}
              style={styles.canvas}
              data-testid="boss-preview-canvas"
            />
            {boss.showHealthBar && (
              <div style={styles.healthBar}>
                <div
                  style={{
                    ...styles.healthFill,
                    width: `${selectedPhase?.healthThreshold ?? 100}%`,
                    backgroundColor: boss.healthBarColor,
                  }}
                />
              </div>
            )}
          </>
        ) : (
          <div style={styles.placeholder}>
            <div style={styles.placeholderIcon}>&#128520;</div>
            <div style={styles.placeholderTitle}>No Boss Selected</div>
            <div style={styles.placeholderDescription}>
              Select a boss from the list or create a new one to start editing.
            </div>
          </div>
        )}
      </div>

      {boss && showPhaseIndicator && boss.phases.length > 1 && (
        <div style={styles.phaseIndicator}>
          {boss.phases.map((phase, index) => (
            <div
              key={phase.id}
              style={{
                ...styles.phaseDot,
                ...(index === selectedPhaseIndex ? styles.phaseDotActive : {}),
              }}
              title={phase.name}
            />
          ))}
        </div>
      )}

      {boss && (
        <div style={styles.infoBar}>
          <div style={styles.infoSection}>
            <div style={styles.infoItem}>
              <span style={styles.infoLabel}>Tier</span>
              <span style={{ ...styles.infoValue, color: tierColors[boss.tier] }}>
                {boss.tier}
              </span>
            </div>
            <div style={styles.infoItem}>
              <span style={styles.infoLabel}>Health</span>
              <span style={styles.infoValue}>{boss.totalHealth.toLocaleString()}</span>
            </div>
            <div style={styles.infoItem}>
              <span style={styles.infoLabel}>Phases</span>
              <span style={styles.infoValue}>{boss.phases.length}</span>
            </div>
          </div>
          {selectedPhase && (
            <div style={styles.infoSection}>
              <div style={styles.infoItem}>
                <span style={styles.infoLabel}>Current Phase</span>
                <span style={styles.infoValue}>{selectedPhase.name}</span>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export default BossPreview
