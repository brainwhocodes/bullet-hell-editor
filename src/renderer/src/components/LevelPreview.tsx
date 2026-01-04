import { useRef, useEffect, type CSSProperties } from 'react'
import type { LevelConfig, LevelWave, SpawnPoint } from '../types/level'

export interface LevelPreviewProps {
  level: LevelConfig
  selectedWaveIndex: number
  showSpawnPoints: boolean
  onSpawnPointClick?: (spawnPointId: string) => void
}

const colors = {
  base: '#1e1e2e',
  mantle: '#181825',
  surface0: '#313244',
  surface1: '#45475a',
  text: '#cdd6f4',
  subtext: '#a6adc8',
  overlay: '#6c7086',
  blue: '#89b4fa',
  green: '#a6e3a1',
  red: '#f38ba8',
  yellow: '#f9e2af',
  mauve: '#cba6f7',
}

const styles: Record<string, CSSProperties> = {
  container: {
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
    height: '100%',
    overflow: 'hidden',
  },
  previewArea: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
    minHeight: 0,
  },
  canvasContainer: {
    flex: 1,
    backgroundColor: colors.base,
    borderRadius: '8px',
    border: `1px solid ${colors.surface0}`,
    overflow: 'hidden',
    position: 'relative',
  },
  canvas: {
    width: '100%',
    height: '100%',
    display: 'block',
  },
  timeline: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
    backgroundColor: colors.mantle,
    borderRadius: '8px',
    padding: '12px',
    maxHeight: '150px',
    overflow: 'auto',
  },
  timelineHeader: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    fontSize: '12px',
    color: colors.subtext,
    marginBottom: '4px',
  },
  waveBar: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    padding: '8px 10px',
    backgroundColor: colors.surface0,
    borderRadius: '6px',
    cursor: 'pointer',
    transition: 'all 0.15s ease',
  },
  waveBarSelected: {
    backgroundColor: colors.blue,
  },
  waveNumber: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: '24px',
    height: '24px',
    backgroundColor: colors.mantle,
    borderRadius: '4px',
    fontSize: '12px',
    fontWeight: 600,
    color: colors.text,
  },
  waveNumberSelected: {
    backgroundColor: 'rgba(0,0,0,0.3)',
    color: colors.base,
  },
  waveInfo: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    gap: '2px',
  },
  waveName: {
    fontSize: '12px',
    fontWeight: 500,
    color: colors.text,
  },
  waveNameSelected: {
    color: colors.base,
  },
  waveMeta: {
    fontSize: '10px',
    color: colors.overlay,
  },
  waveMetaSelected: {
    color: 'rgba(0,0,0,0.6)',
  },
  stats: {
    display: 'flex',
    gap: '16px',
    padding: '8px 12px',
    backgroundColor: colors.mantle,
    borderRadius: '6px',
    fontSize: '11px',
    color: colors.subtext,
  },
  stat: {
    display: 'flex',
    alignItems: 'center',
    gap: '4px',
  },
  statValue: {
    color: colors.text,
    fontWeight: 500,
  },
}

export function LevelPreview({
  level,
  selectedWaveIndex,
  showSpawnPoints,
  onSpawnPointClick,
}: LevelPreviewProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)

  // Draw the level preview
  useEffect(() => {
    const canvas = canvasRef.current
    const container = containerRef.current
    if (!canvas || !container) return

    const rect = container.getBoundingClientRect()
    canvas.width = rect.width
    canvas.height = rect.height

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    // Clear canvas
    ctx.fillStyle = colors.base
    ctx.fillRect(0, 0, canvas.width, canvas.height)

    // Draw grid
    ctx.strokeStyle = colors.surface0
    ctx.lineWidth = 1
    const gridSize = 40
    for (let x = 0; x <= canvas.width; x += gridSize) {
      ctx.beginPath()
      ctx.moveTo(x, 0)
      ctx.lineTo(x, canvas.height)
      ctx.stroke()
    }
    for (let y = 0; y <= canvas.height; y += gridSize) {
      ctx.beginPath()
      ctx.moveTo(0, y)
      ctx.lineTo(canvas.width, y)
      ctx.stroke()
    }

    // Draw play area boundary
    const padding = 20
    ctx.strokeStyle = colors.overlay
    ctx.lineWidth = 2
    ctx.setLineDash([5, 5])
    ctx.strokeRect(padding, padding, canvas.width - padding * 2, canvas.height - padding * 2)
    ctx.setLineDash([])

    // Draw spawn points if enabled
    if (showSpawnPoints) {
      level.spawnPoints.forEach((sp, index) => {
        const x = (sp.x / 100) * (canvas.width - padding * 2) + padding
        const y = (sp.y / 100) * (canvas.height - padding * 2) + padding

        // Spawn point marker
        ctx.fillStyle = colors.green
        ctx.beginPath()
        ctx.arc(x, y, 12, 0, Math.PI * 2)
        ctx.fill()

        // Inner circle
        ctx.fillStyle = colors.base
        ctx.beginPath()
        ctx.arc(x, y, 6, 0, Math.PI * 2)
        ctx.fill()

        // Label
        ctx.fillStyle = colors.text
        ctx.font = '10px system-ui'
        ctx.textAlign = 'center'
        ctx.fillText(sp.name, x, y + 24)
      })
    }

    // Draw current wave's enemy spawns
    const currentWave = level.waves[selectedWaveIndex]
    if (currentWave) {
      currentWave.spawns.forEach((spawn, index) => {
        let x: number
        let y: number

        if (spawn.spawnPointId === 'custom') {
          x = (spawn.customX / 100) * (canvas.width - padding * 2) + padding
          y = (spawn.customY / 100) * (canvas.height - padding * 2) + padding
        } else {
          const spawnPoint = level.spawnPoints.find((sp) => sp.id === spawn.spawnPointId)
          if (spawnPoint) {
            x = (spawnPoint.x / 100) * (canvas.width - padding * 2) + padding
            y = (spawnPoint.y / 100) * (canvas.height - padding * 2) + padding
          } else {
            x = canvas.width / 2
            y = padding
          }
        }

        // Draw enemy marker
        ctx.fillStyle = colors.red
        ctx.beginPath()
        ctx.arc(x, y + index * 5, 8, 0, Math.PI * 2)
        ctx.fill()

        // Formation indicator
        if (spawn.formation !== 'single' && spawn.count > 1) {
          ctx.strokeStyle = colors.yellow
          ctx.lineWidth = 2
          ctx.beginPath()
          ctx.arc(x, y + index * 5, 16, 0, Math.PI * 2)
          ctx.stroke()

          ctx.fillStyle = colors.text
          ctx.font = '10px system-ui'
          ctx.textAlign = 'center'
          ctx.fillText(`x${spawn.count}`, x, y + index * 5 + 28)
        }
      })
    }

    // Draw boss indicator if level has a boss
    if (level.bossId) {
      const bossX = canvas.width / 2
      const bossY = canvas.height - 60

      ctx.fillStyle = `${colors.mauve}40`
      ctx.beginPath()
      ctx.arc(bossX, bossY, 40, 0, Math.PI * 2)
      ctx.fill()

      ctx.strokeStyle = colors.mauve
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.arc(bossX, bossY, 40, 0, Math.PI * 2)
      ctx.stroke()

      ctx.fillStyle = colors.mauve
      ctx.font = '16px system-ui'
      ctx.textAlign = 'center'
      ctx.fillText('BOSS', bossX, bossY + 5)
    }
  }, [level, selectedWaveIndex, showSpawnPoints])

  // Handle canvas click for spawn point selection
  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!showSpawnPoints || !onSpawnPointClick) return

    const canvas = canvasRef.current
    if (!canvas) return

    const rect = canvas.getBoundingClientRect()
    const x = ((e.clientX - rect.left) / rect.width) * 100
    const y = ((e.clientY - rect.top) / rect.height) * 100

    // Check if click is near any spawn point
    for (const sp of level.spawnPoints) {
      const dx = Math.abs(sp.x - x)
      const dy = Math.abs(sp.y - y)
      if (dx < 5 && dy < 5) {
        onSpawnPointClick(sp.id)
        return
      }
    }
  }

  // Calculate level statistics
  const totalSpawns = level.waves.reduce(
    (sum, wave) => sum + wave.spawns.reduce((s, spawn) => s + spawn.count, 0),
    0
  )
  const estimatedDuration = level.waves.reduce((sum, wave) => sum + wave.startDelay + 10, 0)

  return (
    <div data-testid="level-preview" style={styles.container}>
      {/* Statistics bar */}
      <div style={styles.stats}>
        <div style={styles.stat}>
          <span>Waves:</span>
          <span style={styles.statValue}>{level.waves.length}</span>
        </div>
        <div style={styles.stat}>
          <span>Enemies:</span>
          <span style={styles.statValue}>{totalSpawns}</span>
        </div>
        <div style={styles.stat}>
          <span>Est. Duration:</span>
          <span style={styles.statValue}>{estimatedDuration}s</span>
        </div>
        <div style={styles.stat}>
          <span>Spawn Points:</span>
          <span style={styles.statValue}>{level.spawnPoints.length}</span>
        </div>
      </div>

      {/* Preview area */}
      <div style={styles.previewArea}>
        <div ref={containerRef} style={styles.canvasContainer}>
          <canvas
            ref={canvasRef}
            style={styles.canvas}
            onClick={handleCanvasClick}
            data-testid="level-preview-canvas"
          />
        </div>

        {/* Wave timeline */}
        <div data-testid="wave-timeline" style={styles.timeline}>
          <div style={styles.timelineHeader}>
            <span>Wave Timeline</span>
            <span>{level.waves.length} waves</span>
          </div>
          {level.waves.map((wave, index) => {
            const isSelected = index === selectedWaveIndex
            const spawnCount = wave.spawns.reduce((sum, s) => sum + s.count, 0)

            return (
              <div
                key={wave.id}
                data-testid={`wave-timeline-item-${index}`}
                style={{
                  ...styles.waveBar,
                  ...(isSelected ? styles.waveBarSelected : {}),
                }}
              >
                <div
                  style={{
                    ...styles.waveNumber,
                    ...(isSelected ? styles.waveNumberSelected : {}),
                  }}
                >
                  {index + 1}
                </div>
                <div style={styles.waveInfo}>
                  <div
                    style={{
                      ...styles.waveName,
                      ...(isSelected ? styles.waveNameSelected : {}),
                    }}
                  >
                    {wave.name}
                  </div>
                  <div
                    style={{
                      ...styles.waveMeta,
                      ...(isSelected ? styles.waveMetaSelected : {}),
                    }}
                  >
                    {spawnCount} enemies | {wave.startDelay}s delay
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}

export default LevelPreview
