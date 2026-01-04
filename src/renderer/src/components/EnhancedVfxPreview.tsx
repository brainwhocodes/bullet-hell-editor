/**
 * Enhanced VFX preview component.
 *
 * Provides a canvas preview with playback controls and animation support.
 *
 * @module components/EnhancedVfxPreview
 */

import { useRef, useEffect, useState, useCallback, type CSSProperties } from 'react'
import type {
  VfxConfig,
  VfxType,
  ParticleSystemConfig,
  ExplosionConfig,
  TrailConfig,
  FlashConfig,
  ShockwaveConfig,
  ScreenEffectConfig,
} from '../types/vfx'
import { VfxPreviewControls } from './VfxPreviewControls'

export interface EnhancedVfxPreviewProps {
  config: VfxConfig
  type: VfxType
  width?: number
  height?: number
}

const colors = {
  base: '#1e1e2e',
  surface0: '#313244',
  overlay: '#6c7086',
}

const styles: Record<string, CSSProperties> = {
  container: {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
  },
  canvasContainer: {
    position: 'relative',
    borderRadius: '8px',
    overflow: 'hidden',
    backgroundColor: colors.base,
    border: `1px solid ${colors.surface0}`,
  },
  canvas: {
    display: 'block',
  },
  overlay: {
    position: 'absolute',
    top: '8px',
    left: '8px',
    padding: '4px 8px',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    borderRadius: '4px',
    fontSize: '10px',
    color: '#fff',
    fontFamily: 'monospace',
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
  initialSize: number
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

export function EnhancedVfxPreview({
  config,
  type,
  width = 300,
  height = 300,
}: EnhancedVfxPreviewProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const particlesRef = useRef<Particle[]>([])
  const animationRef = useRef<number | null>(null)
  const lastTimeRef = useRef<number>(0)
  const currentTimeRef = useRef<number>(0)
  const emitAccumulatorRef = useRef<number>(0)

  const [isPlaying, setIsPlaying] = useState(true)
  const [playbackSpeed, setPlaybackSpeed] = useState(1)
  const [currentTime, setCurrentTime] = useState(0)
  const [loop, setLoop] = useState(true)
  const [particleCount, setParticleCount] = useState(0)

  // Get duration based on VFX type
  const getDuration = useCallback(() => {
    switch (type) {
      case 'particle': {
        const cfg = config as ParticleSystemConfig
        return cfg.emitter.duration > 0 ? cfg.emitter.duration + cfg.particle.lifetime.max : 0
      }
      case 'explosion': {
        const cfg = config as ExplosionConfig
        return cfg.particle.lifetime.max + 0.5
      }
      case 'trail':
        return 0 // Continuous
      case 'flash': {
        const cfg = config as FlashConfig
        return cfg.fadeInDuration + cfg.holdDuration + cfg.fadeOutDuration + 0.5
      }
      case 'shockwave': {
        const cfg = config as ShockwaveConfig
        return cfg.duration + 0.5
      }
      case 'screen': {
        const cfg = config as ScreenEffectConfig
        return cfg.duration + 0.5
      }
      default:
        return 0
    }
  }, [config, type])

  const duration = getDuration()

  const restart = useCallback(() => {
    particlesRef.current = []
    emitAccumulatorRef.current = 0
    currentTimeRef.current = 0
    setCurrentTime(0)
  }, [])

  const handlePlayPause = useCallback(() => {
    setIsPlaying((prev) => !prev)
  }, [])

  const handleSeek = useCallback((time: number) => {
    currentTimeRef.current = time
    setCurrentTime(time)
  }, [])

  useEffect(() => {
    restart()
  }, [config, type, restart])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const createParticle = (
      centerX: number,
      centerY: number,
      cfg: ParticleSystemConfig | ExplosionConfig
    ): Particle => {
      const particleCfg = cfg.particle
      const angle =
        randomRange(particleCfg.angle.min, particleCfg.angle.max) * (Math.PI / 180)
      const speed = randomRange(particleCfg.speed.min, particleCfg.speed.max)
      const life = randomRange(particleCfg.lifetime.min, particleCfg.lifetime.max)
      const size = randomRange(particleCfg.size.min, particleCfg.size.max)

      const colorStops = particleCfg.colorOverLifetime
      const initialColor = colorStops.length > 0 ? colorStops[0].color : '#ffffff'

      return {
        x: centerX,
        y: centerY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life,
        maxLife: life,
        size,
        initialSize: size,
        rotation: 0,
        angularVelocity: randomRange(
          particleCfg.angularVelocity.min,
          particleCfg.angularVelocity.max
        ),
        color: initialColor,
        alpha: colorStops.length > 0 ? colorStops[0].alpha : 1,
      }
    }

    const updateParticle = (
      particle: Particle,
      dt: number,
      cfg: ParticleSystemConfig | ExplosionConfig
    ): boolean => {
      const particleCfg = cfg.particle

      particle.x += particle.vx * dt
      particle.y += particle.vy * dt
      particle.vy += particleCfg.gravity * dt

      const drag = 1 - particleCfg.drag * dt
      particle.vx *= drag
      particle.vy *= drag

      particle.rotation += particle.angularVelocity * dt
      particle.life -= dt

      const lifeProgress = 1 - particle.life / particle.maxLife
      const colorStops = particleCfg.colorOverLifetime

      if (colorStops.length >= 2) {
        let startStop = colorStops[0]
        let endStop = colorStops[colorStops.length - 1]

        for (let i = 0; i < colorStops.length - 1; i++) {
          if (
            lifeProgress >= colorStops[i].position &&
            lifeProgress <= colorStops[i + 1].position
          ) {
            startStop = colorStops[i]
            endStop = colorStops[i + 1]
            break
          }
        }

        const segmentProgress =
          (lifeProgress - startStop.position) /
          (endStop.position - startStop.position || 1)

        const startRgb = hexToRgb(startStop.color)
        const endRgb = hexToRgb(endStop.color)

        const r = Math.round(lerp(startRgb.r, endRgb.r, segmentProgress))
        const g = Math.round(lerp(startRgb.g, endRgb.g, segmentProgress))
        const b = Math.round(lerp(startRgb.b, endRgb.b, segmentProgress))

        particle.color = `rgb(${r}, ${g}, ${b})`
        particle.alpha = lerp(startStop.alpha, endStop.alpha, segmentProgress)
      }

      if (particleCfg.sizeOverLifetime !== 1) {
        particle.size = particle.initialSize * lerp(1, particleCfg.sizeOverLifetime, lifeProgress)
      }

      return particle.life > 0
    }

    const renderParticleSystem = (ctx: CanvasRenderingContext2D, dt: number) => {
      const cfg = config as ParticleSystemConfig
      const centerX = width / 2
      const centerY = height / 2

      const emissionRate = cfg.emitter.emissionRate
      emitAccumulatorRef.current += dt * emissionRate

      while (
        emitAccumulatorRef.current >= 1 &&
        particlesRef.current.length < cfg.maxParticles
      ) {
        particlesRef.current.push(createParticle(centerX, centerY, cfg))
        emitAccumulatorRef.current -= 1
      }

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

      setParticleCount(particlesRef.current.length)
    }

    const renderExplosion = (ctx: CanvasRenderingContext2D, dt: number) => {
      const cfg = config as ExplosionConfig
      const centerX = width / 2
      const centerY = height / 2

      if (particlesRef.current.length === 0 && currentTimeRef.current < 0.1) {
        for (let i = 0; i < cfg.particleCount; i++) {
          const particle = createParticle(centerX, centerY, cfg)
          particle.vx *= cfg.burstForce
          particle.vy *= cfg.burstForce
          particlesRef.current.push(particle)
        }
      }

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

      setParticleCount(particlesRef.current.length)
    }

    const renderTrail = (ctx: CanvasRenderingContext2D, time: number) => {
      const cfg = config as TrailConfig
      const centerX = width / 2
      const centerY = height / 2
      const angle = time * 2
      const radius = 60
      const x = centerX + Math.cos(angle) * radius
      const y = centerY + Math.sin(angle) * radius

      particlesRef.current.push({
        x,
        y,
        vx: 0,
        vy: 0,
        life: cfg.lifetime,
        maxLife: cfg.lifetime,
        size: cfg.startWidth,
        initialSize: cfg.startWidth,
        rotation: 0,
        angularVelocity: 0,
        color: cfg.colorOverLength[0]?.color || '#ffffff',
        alpha: 1,
      })

      particlesRef.current = particlesRef.current.filter((p) => {
        p.life -= 0.016
        const progress = 1 - p.life / p.maxLife

        const colorStops = cfg.colorOverLength
        if (colorStops.length >= 2) {
          let startStop = colorStops[0]
          let endStop = colorStops[colorStops.length - 1]

          for (let i = 0; i < colorStops.length - 1; i++) {
            if (
              progress >= colorStops[i].position &&
              progress <= colorStops[i + 1].position
            ) {
              startStop = colorStops[i]
              endStop = colorStops[i + 1]
              break
            }
          }

          const segmentProgress =
            (progress - startStop.position) /
            (endStop.position - startStop.position || 1)
          p.alpha = lerp(startStop.alpha, endStop.alpha, segmentProgress)
        }

        p.size = lerp(cfg.startWidth, cfg.endWidth, progress)

        return p.life > 0
      })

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
      const cycleTime = loop ? time % (totalDuration + 0.5) : time

      let opacity = 0
      if (cycleTime < cfg.fadeInDuration) {
        opacity = (cycleTime / cfg.fadeInDuration) * cfg.maxOpacity
      } else if (cycleTime < cfg.fadeInDuration + cfg.holdDuration) {
        opacity = cfg.maxOpacity
      } else if (cycleTime < totalDuration) {
        const fadeProgress =
          (cycleTime - cfg.fadeInDuration - cfg.holdDuration) / cfg.fadeOutDuration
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
      const cycleTime = loop ? time % (cfg.duration + 0.5) : time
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
      const cycleTime = loop ? time % (cfg.duration + 0.5) : time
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
          ctx.fillStyle = colors.overlay
          ctx.font = '12px sans-serif'
          ctx.textAlign = 'center'
          ctx.fillText(`${cfg.effectType} effect`, centerX, centerY)
        }
      }
    }

    const render = (timestamp: number) => {
      if (!isPlaying) {
        animationRef.current = requestAnimationFrame(render)
        return
      }

      const rawDt = lastTimeRef.current
        ? (timestamp - lastTimeRef.current) / 1000
        : 0.016
      const dt = rawDt * playbackSpeed
      lastTimeRef.current = timestamp
      currentTimeRef.current += dt
      setCurrentTime(currentTimeRef.current)

      // Handle duration and loop
      if (duration > 0 && currentTimeRef.current >= duration) {
        if (loop) {
          restart()
        } else {
          setIsPlaying(false)
        }
      }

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

      switch (type) {
        case 'particle':
          renderParticleSystem(ctx, dt)
          break
        case 'explosion':
          renderExplosion(ctx, dt)
          break
        case 'trail':
          renderTrail(ctx, currentTimeRef.current)
          break
        case 'flash':
          renderFlash(ctx, currentTimeRef.current)
          break
        case 'shockwave':
          renderShockwave(ctx, currentTimeRef.current)
          break
        case 'screen':
          renderScreenEffect(ctx, currentTimeRef.current)
          break
      }

      animationRef.current = requestAnimationFrame(render)
    }

    animationRef.current = requestAnimationFrame(render)

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current)
      }
    }
  }, [
    config,
    type,
    width,
    height,
    isPlaying,
    playbackSpeed,
    loop,
    duration,
    restart,
  ])

  return (
    <div data-testid="enhanced-vfx-preview" style={styles.container}>
      <div style={{ ...styles.canvasContainer, width, height }}>
        <canvas
          ref={canvasRef}
          width={width}
          height={height}
          style={styles.canvas}
        />
        <div style={styles.overlay}>
          {type === 'particle' && `Particles: ${particleCount}`}
          {type === 'explosion' && `Particles: ${particleCount}`}
          {type !== 'particle' && type !== 'explosion' && type.toUpperCase()}
        </div>
      </div>

      <VfxPreviewControls
        isPlaying={isPlaying}
        onPlayPause={handlePlayPause}
        onRestart={restart}
        playbackSpeed={playbackSpeed}
        onSpeedChange={setPlaybackSpeed}
        duration={duration}
        currentTime={currentTime}
        onSeek={handleSeek}
        loop={loop}
        onLoopChange={setLoop}
      />
    </div>
  )
}

export default EnhancedVfxPreview
