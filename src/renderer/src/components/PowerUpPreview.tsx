/**
 * Power-up preview component for visualizing power-up appearance.
 *
 * @module components/PowerUpPreview
 */

import { useRef, useEffect, type CSSProperties } from 'react'
import type { PowerUpConfig } from '../types/powerup'
import { RARITY_COLORS } from '../types/powerup'

/**
 * Props for the PowerUpPreview component.
 */
export interface PowerUpPreviewProps {
  config: PowerUpConfig | null
  showGrid?: boolean
  animate?: boolean
}

const colors = {
  base: '#1e1e2e',
  mantle: '#181825',
  surface0: '#313244',
  grid: '#2a2a3c',
  text: '#cdd6f4',
  subtext: '#a6adc8',
}

const styles: Record<string, CSSProperties> = {
  container: {
    width: '100%',
    height: '100%',
    display: 'flex',
    flexDirection: 'column',
    backgroundColor: colors.mantle,
    overflow: 'hidden',
  },
  canvas: {
    flex: 1,
    width: '100%',
    backgroundColor: colors.base,
  },
  infoBar: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '8px 12px',
    backgroundColor: colors.surface0,
    borderTop: `1px solid ${colors.base}`,
  },
  infoItem: {
    fontSize: '11px',
    color: colors.subtext,
  },
  noSelection: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    height: '100%',
    padding: '32px',
    textAlign: 'center',
  },
  noSelectionIcon: {
    fontSize: '48px',
    color: colors.surface0,
    marginBottom: '16px',
  },
  noSelectionText: {
    fontSize: '14px',
    color: colors.subtext,
  },
}

export function PowerUpPreview({
  config,
  showGrid = true,
  animate = true,
}: PowerUpPreviewProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const animationRef = useRef<number>(0)
  const timeRef = useRef<number>(0)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas || !config) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const resizeCanvas = () => {
      const rect = canvas.getBoundingClientRect()
      const dpr = window.devicePixelRatio || 1
      canvas.width = rect.width * dpr
      canvas.height = rect.height * dpr
      ctx.scale(dpr, dpr)
    }

    resizeCanvas()
    window.addEventListener('resize', resizeCanvas)

    const drawGrid = (width: number, height: number) => {
      if (!showGrid) return

      ctx.strokeStyle = colors.grid
      ctx.lineWidth = 1

      const gridSize = 20
      for (let x = 0; x <= width; x += gridSize) {
        ctx.beginPath()
        ctx.moveTo(x, 0)
        ctx.lineTo(x, height)
        ctx.stroke()
      }
      for (let y = 0; y <= height; y += gridSize) {
        ctx.beginPath()
        ctx.moveTo(0, y)
        ctx.lineTo(width, y)
        ctx.stroke()
      }
    }

    const drawPowerUp = (time: number) => {
      const rect = canvas.getBoundingClientRect()
      const width = rect.width
      const height = rect.height
      const centerX = width / 2
      const centerY = height / 2

      // Calculate animation values
      const bobbingOffset = animate && config.visual.bobbing
        ? Math.sin(time * config.visual.bobbingSpeed) * config.visual.bobbingAmplitude
        : 0
      const rotation = animate && config.visual.rotating
        ? (time * config.visual.rotationSpeed * Math.PI) / 180
        : 0

      // Draw glow effect
      if (config.visual.glowEnabled) {
        const gradient = ctx.createRadialGradient(
          centerX,
          centerY + bobbingOffset,
          0,
          centerX,
          centerY + bobbingOffset,
          config.visual.size * 1.5
        )
        gradient.addColorStop(0, config.visual.glowColor + '40')
        gradient.addColorStop(0.5, config.visual.glowColor + '20')
        gradient.addColorStop(1, 'transparent')

        ctx.fillStyle = gradient
        ctx.fillRect(0, 0, width, height)
      }

      // Draw power-up
      ctx.save()
      ctx.translate(centerX, centerY + bobbingOffset)
      ctx.rotate(rotation)

      // Draw outer ring (rarity indicator)
      ctx.beginPath()
      ctx.arc(0, 0, config.visual.size / 2 + 4, 0, Math.PI * 2)
      ctx.strokeStyle = RARITY_COLORS[config.rarity]
      ctx.lineWidth = 2
      ctx.stroke()

      // Draw main body
      ctx.beginPath()
      ctx.arc(0, 0, config.visual.size / 2, 0, Math.PI * 2)
      ctx.fillStyle = config.visual.color
      ctx.fill()

      // Draw inner highlight
      const highlightGradient = ctx.createRadialGradient(
        -config.visual.size / 6,
        -config.visual.size / 6,
        0,
        0,
        0,
        config.visual.size / 2
      )
      highlightGradient.addColorStop(0, 'rgba(255, 255, 255, 0.4)')
      highlightGradient.addColorStop(0.5, 'rgba(255, 255, 255, 0.1)')
      highlightGradient.addColorStop(1, 'transparent')

      ctx.beginPath()
      ctx.arc(0, 0, config.visual.size / 2, 0, Math.PI * 2)
      ctx.fillStyle = highlightGradient
      ctx.fill()

      // Draw category icon (simplified)
      ctx.fillStyle = colors.base
      ctx.font = `${config.visual.size / 2}px sans-serif`
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'

      const icons: Record<string, string> = {
        weapon: '⚔',
        defense: '🛡',
        mobility: '↑',
        utility: '★',
        score: '✦',
      }
      ctx.fillText(icons[config.category] || '?', 0, 2)

      ctx.restore()
    }

    const render = (timestamp: number) => {
      const rect = canvas.getBoundingClientRect()
      const width = rect.width
      const height = rect.height

      timeRef.current = timestamp / 1000

      ctx.clearRect(0, 0, width, height)
      ctx.fillStyle = colors.base
      ctx.fillRect(0, 0, width, height)

      drawGrid(width, height)
      drawPowerUp(timeRef.current)

      if (animate) {
        animationRef.current = requestAnimationFrame(render)
      }
    }

    animationRef.current = requestAnimationFrame(render)

    return () => {
      window.removeEventListener('resize', resizeCanvas)
      cancelAnimationFrame(animationRef.current)
    }
  }, [config, showGrid, animate])

  if (!config) {
    return (
      <div data-testid="powerup-preview" style={styles.container}>
        <div style={styles.noSelection}>
          <div style={styles.noSelectionIcon}>⚡</div>
          <div style={styles.noSelectionText}>
            Select a power-up to preview
          </div>
        </div>
      </div>
    )
  }

  return (
    <div data-testid="powerup-preview" style={styles.container}>
      <canvas ref={canvasRef} style={styles.canvas} />
      <div style={styles.infoBar}>
        <span style={styles.infoItem}>
          Size: {config.visual.size}px
        </span>
        <span style={styles.infoItem}>
          {config.permanent ? 'Permanent' : `Duration: ${config.duration}s`}
        </span>
        <span style={styles.infoItem}>
          {config.modifiers.length} modifier{config.modifiers.length !== 1 ? 's' : ''}
        </span>
      </div>
    </div>
  )
}

export default PowerUpPreview
