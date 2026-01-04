/**
 * Player preview component.
 *
 * Renders a visual preview of a player configuration on a canvas.
 *
 * @module components/PlayerPreview
 */

import { useRef, useEffect, type CSSProperties } from 'react'
import type { PlayerConfig } from '../types/player'

export interface PlayerPreviewProps {
  config: PlayerConfig
  width?: number
  height?: number
  showHitbox?: boolean
  showGrazeRadius?: boolean
  showWeaponStreams?: boolean
  animate?: boolean
}

const colors = {
  base: '#1e1e2e',
  surface0: '#313244',
  text: '#cdd6f4',
  overlay: '#6c7086',
  red: '#f38ba8',
  green: '#a6e3a1',
  blue: '#89b4fa',
  yellow: '#f9e2af',
  mauve: '#cba6f7',
}

const styles: Record<string, CSSProperties> = {
  container: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
  },
  canvas: {
    borderRadius: '8px',
    backgroundColor: colors.base,
    border: `1px solid ${colors.surface0}`,
  },
  legend: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '12px',
    padding: '8px 0',
  },
  legendItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    fontSize: '10px',
    color: colors.overlay,
  },
  legendDot: {
    width: '8px',
    height: '8px',
    borderRadius: '50%',
  },
}

export function PlayerPreview({
  config,
  width = 300,
  height = 300,
  showHitbox = true,
  showGrazeRadius = true,
  showWeaponStreams = true,
  animate = false,
}: PlayerPreviewProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const animationRef = useRef<number>(0)
  const timeRef = useRef<number>(0)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const centerX = width / 2
    const centerY = height / 2

    const render = (timestamp: number) => {
      if (animate) {
        timeRef.current = timestamp / 1000
      }

      ctx.clearRect(0, 0, width, height)

      // Draw background grid
      ctx.strokeStyle = colors.surface0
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

      // Animation offset for breathing effect
      const breatheOffset = animate ? Math.sin(timeRef.current * 2) * 2 : 0

      // Draw graze radius
      if (showGrazeRadius && config.grazeRadius > 0) {
        ctx.beginPath()
        ctx.arc(centerX, centerY, config.grazeRadius * 2 + breatheOffset, 0, Math.PI * 2)
        ctx.strokeStyle = colors.mauve
        ctx.lineWidth = 1
        ctx.setLineDash([4, 4])
        ctx.stroke()
        ctx.setLineDash([])

        // Label
        ctx.fillStyle = colors.mauve
        ctx.font = '10px monospace'
        ctx.textAlign = 'center'
        ctx.fillText('Graze', centerX, centerY + config.grazeRadius * 2 + 15 + breatheOffset)
      }

      // Draw weapon streams
      if (showWeaponStreams) {
        config.weapons.forEach((weapon) => {
          weapon.streams.forEach((stream) => {
            const streamX = centerX + stream.offsetX
            const streamY = centerY + stream.offsetY
            const angle = (stream.angle * Math.PI) / 180

            // Draw stream direction line
            ctx.beginPath()
            ctx.moveTo(streamX, streamY)
            const lineLength = 40
            ctx.lineTo(
              streamX + Math.cos(angle) * lineLength,
              streamY + Math.sin(angle) * lineLength
            )

            // Color based on shot type
            const streamColors: Record<string, string> = {
              straight: colors.blue,
              spread: colors.green,
              homing: colors.yellow,
              laser: colors.red,
              wave: colors.mauve,
            }
            ctx.strokeStyle = streamColors[stream.type] || colors.blue
            ctx.lineWidth = 2
            ctx.stroke()

            // Draw arrow head
            const arrowSize = 6
            const arrowX = streamX + Math.cos(angle) * lineLength
            const arrowY = streamY + Math.sin(angle) * lineLength
            ctx.beginPath()
            ctx.moveTo(arrowX, arrowY)
            ctx.lineTo(
              arrowX - Math.cos(angle - 0.5) * arrowSize,
              arrowY - Math.sin(angle - 0.5) * arrowSize
            )
            ctx.lineTo(
              arrowX - Math.cos(angle + 0.5) * arrowSize,
              arrowY - Math.sin(angle + 0.5) * arrowSize
            )
            ctx.closePath()
            ctx.fillStyle = streamColors[stream.type] || colors.blue
            ctx.fill()

            // Draw stream origin point
            ctx.beginPath()
            ctx.arc(streamX, streamY, 3, 0, Math.PI * 2)
            ctx.fillStyle = streamColors[stream.type] || colors.blue
            ctx.fill()

            // Draw spread visualization
            if (stream.type === 'spread' && stream.spreadCount > 1) {
              const totalSpread = ((stream.spreadCount - 1) * stream.spreadAngle * Math.PI) / 180
              const startAngle = angle - totalSpread / 2

              for (let i = 0; i < stream.spreadCount; i++) {
                const bulletAngle = startAngle + (i * stream.spreadAngle * Math.PI) / 180
                ctx.beginPath()
                ctx.moveTo(streamX, streamY)
                ctx.lineTo(
                  streamX + Math.cos(bulletAngle) * 25,
                  streamY + Math.sin(bulletAngle) * 25
                )
                ctx.strokeStyle = colors.green
                ctx.lineWidth = 1
                ctx.globalAlpha = 0.5
                ctx.stroke()
                ctx.globalAlpha = 1
              }
            }
          })
        })
      }

      // Draw player body (triangle ship shape)
      const shipSize = 20
      ctx.beginPath()
      ctx.moveTo(centerX, centerY - shipSize) // Top
      ctx.lineTo(centerX - shipSize * 0.7, centerY + shipSize * 0.5) // Bottom left
      ctx.lineTo(centerX, centerY + shipSize * 0.2) // Bottom center indent
      ctx.lineTo(centerX + shipSize * 0.7, centerY + shipSize * 0.5) // Bottom right
      ctx.closePath()
      ctx.fillStyle = config.previewColor
      ctx.fill()
      ctx.strokeStyle = colors.text
      ctx.lineWidth = 1
      ctx.stroke()

      // Draw hitbox
      if (showHitbox) {
        ctx.beginPath()
        if (config.hitbox.shape === 'circle') {
          ctx.arc(centerX, centerY, config.hitbox.radius * 3, 0, Math.PI * 2)
        } else {
          const hw = config.hitbox.width * 1.5
          const hh = config.hitbox.height * 1.5
          ctx.rect(centerX - hw, centerY - hh, hw * 2, hh * 2)
        }
        ctx.fillStyle = 'rgba(243, 139, 168, 0.3)'
        ctx.fill()
        ctx.strokeStyle = colors.red
        ctx.lineWidth = 2
        ctx.stroke()
      }

      // Animate
      if (animate) {
        animationRef.current = requestAnimationFrame(render)
      }
    }

    render(0)

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current)
      }
    }
  }, [config, width, height, showHitbox, showGrazeRadius, showWeaponStreams, animate])

  return (
    <div data-testid="player-preview" style={styles.container}>
      <canvas
        ref={canvasRef}
        width={width}
        height={height}
        style={styles.canvas}
      />
      <div style={styles.legend}>
        {showHitbox && (
          <div style={styles.legendItem}>
            <div style={{ ...styles.legendDot, backgroundColor: colors.red }} />
            Hitbox
          </div>
        )}
        {showGrazeRadius && (
          <div style={styles.legendItem}>
            <div style={{ ...styles.legendDot, backgroundColor: colors.mauve }} />
            Graze Radius
          </div>
        )}
        {showWeaponStreams && (
          <>
            <div style={styles.legendItem}>
              <div style={{ ...styles.legendDot, backgroundColor: colors.blue }} />
              Straight
            </div>
            <div style={styles.legendItem}>
              <div style={{ ...styles.legendDot, backgroundColor: colors.green }} />
              Spread
            </div>
            <div style={styles.legendItem}>
              <div style={{ ...styles.legendDot, backgroundColor: colors.yellow }} />
              Homing
            </div>
          </>
        )}
      </div>
    </div>
  )
}

export default PlayerPreview
