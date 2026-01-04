/**
 * VFX preview component.
 *
 * Renders a visual preview of VFX effects on a canvas.
 *
 * @module components/VfxPreview
 */

import { useRef, useEffect, type CSSProperties } from 'react'
import type {
  VfxConfig,
  ParticleSystemConfig,
  ExplosionConfig,
  TrailConfig,
  FlashConfig,
  ShockwaveConfig,
  ScreenEffectConfig,
  VfxType,
} from '../types/vfx'

export interface VfxPreviewProps {
  config: VfxConfig
  type: VfxType
  width?: number
  height?: number
  animate?: boolean
  showEmitter?: boolean
}

const colors = {
  base: '#1e1e2e',
  surface0: '#313244',
  overlay: '#6c7086',
}

const styles: Record<string, CSSProperties> = {
  container: {
    position: 'relative',
    borderRadius: '8px',
    overflow: 'hidden',
    backgroundColor: colors.base,
    border: `1px solid ${colors.surface0}`,
  },
  canvas: {
    display: 'block',
  },
  controls: {
    position: 'absolute',
    bottom: '8px',
    right: '8px',
    display: 'flex',
    gap: '4px',
  },
  controlButton: {
    padding: '4px 8px',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    border: 'none',
    borderRadius: '4px',
    color: '#fff',
    fontSize: '12px',
    cursor: 'pointer',
  },
}

interface Particle {
  x: number
  y: number
  vx: number
  vy: number
  life: number
  maxLife: number
  size: number
  rotation: number
  angularVelocity: number
  color: string
  alpha: number
}

function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex)
  return result
    ? {
        r: parseInt(result[1], 16),
        g: parseInt(result[2], 16),
        b: parseInt(result[3], 16),
      }
    : { r: 255, g: 255, b: 255 }
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t
}

function randomRange(min: number, max: number): number {
  return min + Math.random() * (max - min)
}

export function VfxPreview({
  config,
  type,
  width = 200,
  height = 200,
  animate = true,
  showEmitter = true,
}: VfxPreviewProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const particlesRef = useRef<Particle[]>([])
  const animationRef = useRef<number | null>(null)
  const lastTimeRef = useRef<number>(0)
  const emitAccumulatorRef = useRef<number>(0)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    // Reset particles when config changes
    particlesRef.current = []
    emitAccumulatorRef.current = 0

    const createParticle = (centerX: number, centerY: number, cfg: ParticleSystemConfig | ExplosionConfig): Particle => {
      const particleCfg = cfg.particle
      const angle = randomRange(particleCfg.angle.min, particleCfg.angle.max) * (Math.PI / 180)
      const speed = randomRange(particleCfg.speed.min, particleCfg.speed.max)
      const life = randomRange(particleCfg.lifetime.min, particleCfg.lifetime.max)

      // Get initial color
      const colorStops = particleCfg.colorOverLifetime
      const initialColor = colorStops.length > 0 ? colorStops[0].color : '#ffffff'

      return {
        x: centerX,
        y: centerY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life,
        maxLife: life,
        size: randomRange(particleCfg.size.min, particleCfg.size.max),
        rotation: 0,
        angularVelocity: randomRange(particleCfg.angularVelocity.min, particleCfg.angularVelocity.max),
        color: initialColor,
        alpha: colorStops.length > 0 ? colorStops[0].alpha : 1,
      }
    }

    const updateParticle = (particle: Particle, dt: number, cfg: ParticleSystemConfig | ExplosionConfig): boolean => {
      const particleCfg = cfg.particle

      // Update position
      particle.x += particle.vx * dt
      particle.y += particle.vy * dt

      // Apply gravity
      particle.vy += particleCfg.gravity * dt

      // Apply drag
      const drag = 1 - particleCfg.drag * dt
      particle.vx *= drag
      particle.vy *= drag

      // Update rotation
      particle.rotation += particle.angularVelocity * dt

      // Update life
      particle.life -= dt

      // Interpolate color over lifetime
      const lifeProgress = 1 - particle.life / particle.maxLife
      const colorStops = particleCfg.colorOverLifetime

      if (colorStops.length >= 2) {
        // Find the two color stops to interpolate between
        let startStop = colorStops[0]
        let endStop = colorStops[colorStops.length - 1]

        for (let i = 0; i < colorStops.length - 1; i++) {
          if (lifeProgress >= colorStops[i].position && lifeProgress <= colorStops[i + 1].position) {
            startStop = colorStops[i]
            endStop = colorStops[i + 1]
            break
          }
        }

        const segmentProgress =
          (lifeProgress - startStop.position) / (endStop.position - startStop.position || 1)

        const startRgb = hexToRgb(startStop.color)
        const endRgb = hexToRgb(endStop.color)

        const r = Math.round(lerp(startRgb.r, endRgb.r, segmentProgress))
        const g = Math.round(lerp(startRgb.g, endRgb.g, segmentProgress))
        const b = Math.round(lerp(startRgb.b, endRgb.b, segmentProgress))

        particle.color = `rgb(${r}, ${g}, ${b})`
        particle.alpha = lerp(startStop.alpha, endStop.alpha, segmentProgress)
      }

      // Update size over lifetime
      if (particleCfg.sizeOverLifetime !== 1) {
        const initialSize = randomRange(particleCfg.size.min, particleCfg.size.max)
        particle.size = initialSize * lerp(1, particleCfg.sizeOverLifetime, lifeProgress)
      }

      return particle.life > 0
    }

    const renderParticleSystem = (ctx: CanvasRenderingContext2D, dt: number) => {
      const cfg = config as ParticleSystemConfig
      const centerX = width / 2
      const centerY = height / 2

      // Emit particles
      const emissionRate = cfg.emitter.emissionRate
      emitAccumulatorRef.current += dt * emissionRate

      while (emitAccumulatorRef.current >= 1 && particlesRef.current.length < cfg.maxParticles) {
        particlesRef.current.push(createParticle(centerX, centerY, cfg))
        emitAccumulatorRef.current -= 1
      }

      // Update and render particles
      particlesRef.current = particlesRef.current.filter((p) => {
        const alive = updateParticle(p, dt, cfg)
        if (alive) {
          ctx.save()
          ctx.globalAlpha = p.alpha
          ctx.fillStyle = p.color
          ctx.translate(p.x, p.y)
          ctx.rotate((p.rotation * Math.PI) / 180)
          ctx.beginPath()
          ctx.arc(0, 0, p.size / 2, 0, Math.PI * 2)
          ctx.fill()
          ctx.restore()
        }
        return alive
      })

      // Draw emitter indicator
      if (showEmitter) {
        ctx.strokeStyle = colors.overlay
        ctx.lineWidth = 1
        ctx.setLineDash([4, 4])
        ctx.beginPath()
        ctx.arc(centerX, centerY, 4, 0, Math.PI * 2)
        ctx.stroke()
        ctx.setLineDash([])
      }
    }

    const renderExplosion = (ctx: CanvasRenderingContext2D, dt: number) => {
      const cfg = config as ExplosionConfig
      const centerX = width / 2
      const centerY = height / 2

      // Burst particles if none exist
      if (particlesRef.current.length === 0) {
        for (let i = 0; i < cfg.particleCount; i++) {
          const particle = createParticle(centerX, centerY, cfg)
          particle.vx *= cfg.burstForce
          particle.vy *= cfg.burstForce
          particlesRef.current.push(particle)
        }
      }

      // Update and render particles
      particlesRef.current = particlesRef.current.filter((p) => {
        const alive = updateParticle(p, dt, cfg)
        if (alive) {
          ctx.save()
          ctx.globalAlpha = p.alpha
          ctx.fillStyle = p.color
          ctx.beginPath()
          ctx.arc(p.x, p.y, p.size / 2, 0, Math.PI * 2)
          ctx.fill()
          ctx.restore()
        }
        return alive
      })

      // Reset explosion when all particles gone
      if (particlesRef.current.length === 0) {
        setTimeout(() => {
          particlesRef.current = []
        }, 500)
      }
    }

    const renderTrail = (ctx: CanvasRenderingContext2D, time: number) => {
      const cfg = config as TrailConfig
      const centerX = width / 2
      const centerY = height / 2

      // Simulate a moving point
      const angle = time * 2
      const radius = 60
      const x = centerX + Math.cos(angle) * radius
      const y = centerY + Math.sin(angle) * radius

      // Add point to trail
      particlesRef.current.push({
        x,
        y,
        vx: 0,
        vy: 0,
        life: cfg.lifetime,
        maxLife: cfg.lifetime,
        size: cfg.startWidth,
        rotation: 0,
        angularVelocity: 0,
        color: cfg.colorOverLength[0]?.color || '#ffffff',
        alpha: 1,
      })

      // Update trail points
      particlesRef.current = particlesRef.current.filter((p, idx) => {
        p.life -= 0.016
        const progress = 1 - p.life / p.maxLife

        // Interpolate color and size
        const colorStops = cfg.colorOverLength
        if (colorStops.length >= 2) {
          let startStop = colorStops[0]
          let endStop = colorStops[colorStops.length - 1]

          for (let i = 0; i < colorStops.length - 1; i++) {
            if (progress >= colorStops[i].position && progress <= colorStops[i + 1].position) {
              startStop = colorStops[i]
              endStop = colorStops[i + 1]
              break
            }
          }

          const segmentProgress =
            (progress - startStop.position) / (endStop.position - startStop.position || 1)
          p.alpha = lerp(startStop.alpha, endStop.alpha, segmentProgress)
        }

        p.size = lerp(cfg.startWidth, cfg.endWidth, progress)

        return p.life > 0
      })

      // Render trail
      if (particlesRef.current.length > 1) {
        ctx.lineCap = 'round'
        ctx.lineJoin = 'round'

        for (let i = 1; i < particlesRef.current.length; i++) {
          const p1 = particlesRef.current[i - 1]
          const p2 = particlesRef.current[i]

          ctx.strokeStyle = p2.color
          ctx.globalAlpha = p2.alpha
          ctx.lineWidth = p2.size

          ctx.beginPath()
          ctx.moveTo(p1.x, p1.y)
          ctx.lineTo(p2.x, p2.y)
          ctx.stroke()
        }
      }
    }

    const renderFlash = (ctx: CanvasRenderingContext2D, time: number) => {
      const cfg = config as FlashConfig
      const totalDuration = cfg.fadeInDuration + cfg.holdDuration + cfg.fadeOutDuration
      const cycleTime = time % (totalDuration + 0.5)

      let opacity = 0
      if (cycleTime < cfg.fadeInDuration) {
        opacity = (cycleTime / cfg.fadeInDuration) * cfg.maxOpacity
      } else if (cycleTime < cfg.fadeInDuration + cfg.holdDuration) {
        opacity = cfg.maxOpacity
      } else if (cycleTime < totalDuration) {
        const fadeProgress = (cycleTime - cfg.fadeInDuration - cfg.holdDuration) / cfg.fadeOutDuration
        opacity = cfg.maxOpacity * (1 - fadeProgress)
      }

      if (opacity > 0) {
        ctx.fillStyle = cfg.color
        ctx.globalAlpha = opacity
        ctx.fillRect(0, 0, width, height)
      }
    }

    const renderShockwave = (ctx: CanvasRenderingContext2D, time: number) => {
      const cfg = config as ShockwaveConfig
      const cycleTime = time % (cfg.duration + 0.5)
      const progress = Math.min(cycleTime / cfg.duration, 1)

      if (progress < 1) {
        const centerX = width / 2
        const centerY = height / 2
        const radius = lerp(cfg.startRadius, cfg.endRadius, progress)
        const opacity = lerp(cfg.startOpacity, cfg.endOpacity, progress)

        ctx.strokeStyle = cfg.color
        ctx.globalAlpha = opacity
        ctx.lineWidth = cfg.thickness
        ctx.beginPath()
        ctx.arc(centerX, centerY, radius, 0, Math.PI * 2)
        ctx.stroke()
      }
    }

    const renderScreenEffect = (ctx: CanvasRenderingContext2D, time: number) => {
      const cfg = config as ScreenEffectConfig
      const cycleTime = time % (cfg.duration + 0.5)
      const progress = Math.min(cycleTime / cfg.duration, 1)

      let intensity = cfg.intensity
      if (cycleTime < cfg.fadeIn) {
        intensity *= cycleTime / cfg.fadeIn
      } else if (cycleTime > cfg.duration - cfg.fadeOut) {
        intensity *= (cfg.duration - cycleTime) / cfg.fadeOut
      }

      const centerX = width / 2
      const centerY = height / 2

      switch (cfg.effectType) {
        case 'shake': {
          const shakeX = (Math.random() - 0.5) * intensity * 2
          const shakeY = (Math.random() - 0.5) * intensity * 2
          ctx.translate(shakeX, shakeY)

          // Draw reference rect to show shake
          ctx.strokeStyle = colors.overlay
          ctx.lineWidth = 2
          ctx.strokeRect(centerX - 30, centerY - 30, 60, 60)
          break
        }
        case 'vignette': {
          const gradient = ctx.createRadialGradient(
            centerX,
            centerY,
            0,
            centerX,
            centerY,
            Math.max(width, height) / 2
          )
          gradient.addColorStop(0, 'transparent')
          gradient.addColorStop(0.5, 'transparent')
          gradient.addColorStop(1, cfg.vignetteColor)
          ctx.fillStyle = gradient
          ctx.globalAlpha = intensity / 10
          ctx.fillRect(0, 0, width, height)
          break
        }
        default: {
          // Generic indicator
          ctx.fillStyle = colors.overlay
          ctx.font = '12px sans-serif'
          ctx.textAlign = 'center'
          ctx.fillText(`${cfg.effectType} effect`, centerX, centerY)
        }
      }
    }

    const render = (timestamp: number) => {
      if (!animate) return

      const dt = lastTimeRef.current ? (timestamp - lastTimeRef.current) / 1000 : 0.016
      lastTimeRef.current = timestamp
      const time = timestamp / 1000

      // Clear canvas
      ctx.clearRect(0, 0, width, height)
      ctx.globalAlpha = 1

      // Draw grid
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

      // Render based on type
      switch (type) {
        case 'particle':
          renderParticleSystem(ctx, dt)
          break
        case 'explosion':
          renderExplosion(ctx, dt)
          break
        case 'trail':
          renderTrail(ctx, time)
          break
        case 'flash':
          renderFlash(ctx, time)
          break
        case 'shockwave':
          renderShockwave(ctx, time)
          break
        case 'screen':
          renderScreenEffect(ctx, time)
          break
      }

      animationRef.current = requestAnimationFrame(render)
    }

    if (animate) {
      animationRef.current = requestAnimationFrame(render)
    } else {
      // Static render
      ctx.clearRect(0, 0, width, height)
      ctx.fillStyle = colors.surface0
      ctx.fillRect(0, 0, width, height)
      ctx.fillStyle = colors.overlay
      ctx.font = '12px sans-serif'
      ctx.textAlign = 'center'
      ctx.fillText('Preview Paused', width / 2, height / 2)
    }

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current)
      }
    }
  }, [config, type, width, height, animate, showEmitter])

  return (
    <div data-testid="vfx-preview" style={{ ...styles.container, width, height }}>
      <canvas
        ref={canvasRef}
        width={width}
        height={height}
        style={styles.canvas}
      />
    </div>
  )
}

export default VfxPreview
