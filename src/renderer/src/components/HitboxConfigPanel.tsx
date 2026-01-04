import { useState, type CSSProperties } from 'react'
import type { HitboxConfig, HitboxShape } from '../types/enemy'

export interface HitboxConfigPanelProps {
  config: HitboxConfig | null
  onConfigChange: (updates: Partial<HitboxConfig>) => void
  disabled?: boolean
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
  red: '#f38ba8',
}

const styles: Record<string, CSSProperties> = {
  container: {
    padding: '16px',
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
  },
  section: {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
  },
  sectionTitle: {
    fontSize: '11px',
    fontWeight: 600,
    color: colors.overlay,
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
    paddingBottom: '8px',
    borderBottom: `1px solid ${colors.surface0}`,
  },
  field: {
    display: 'flex',
    flexDirection: 'column',
    gap: '4px',
  },
  fieldRow: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: '8px',
  },
  label: {
    fontSize: '12px',
    color: colors.subtext,
    fontWeight: 500,
  },
  select: {
    flex: 1,
    padding: '6px 10px',
    backgroundColor: colors.surface0,
    border: `1px solid ${colors.surface1}`,
    borderRadius: '4px',
    color: colors.text,
    fontSize: '12px',
    cursor: 'pointer',
    outline: 'none',
  },
  numberInput: {
    width: '80px',
    padding: '6px 10px',
    backgroundColor: colors.surface0,
    border: `1px solid ${colors.surface1}`,
    borderRadius: '4px',
    color: colors.text,
    fontSize: '12px',
    textAlign: 'right',
    outline: 'none',
  },
  previewContainer: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '16px',
    backgroundColor: colors.mantle,
    borderRadius: '8px',
    marginTop: '8px',
  },
  previewCanvas: {
    backgroundColor: colors.base,
    borderRadius: '4px',
  },
  disabledText: {
    fontSize: '13px',
    color: colors.overlay,
    textAlign: 'center',
    padding: '32px 16px',
  },
  infoText: {
    fontSize: '11px',
    color: colors.overlay,
    fontStyle: 'italic',
  },
}

const hitboxShapes: { value: HitboxShape; label: string }[] = [
  { value: 'circle', label: 'Circle' },
  { value: 'rectangle', label: 'Rectangle' },
  { value: 'polygon', label: 'Polygon (future)' },
]

export function HitboxConfigPanel({ config, onConfigChange, disabled }: HitboxConfigPanelProps) {
  const [focusedField, setFocusedField] = useState<string | null>(null)

  if (!config || disabled) {
    return (
      <div style={styles.container}>
        <div style={styles.disabledText}>Select an enemy to configure its hitbox</div>
      </div>
    )
  }

  const handleNumberChange = (field: keyof HitboxConfig, value: string) => {
    const numValue = parseFloat(value)
    if (!isNaN(numValue)) {
      onConfigChange({ [field]: numValue })
    }
  }

  return (
    <div data-testid="hitbox-config-panel" style={styles.container}>
      {/* Shape Selection */}
      <div style={styles.section}>
        <div style={styles.sectionTitle}>Hitbox Shape</div>

        <div style={styles.field}>
          <div style={styles.fieldRow}>
            <label style={styles.label}>Shape</label>
            <select
              data-testid="hitbox-shape-select"
              style={styles.select}
              value={config.shape}
              onChange={(e) => onConfigChange({ shape: e.target.value as HitboxShape })}
            >
              {hitboxShapes.map((shape) => (
                <option key={shape.value} value={shape.value}>
                  {shape.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Dimensions */}
      <div style={styles.section}>
        <div style={styles.sectionTitle}>Dimensions</div>

        {config.shape === 'circle' && (
          <div style={styles.field}>
            <div style={styles.fieldRow}>
              <label style={styles.label}>Radius</label>
              <input
                type="number"
                data-testid="hitbox-radius-input"
                style={{
                  ...styles.numberInput,
                  borderColor: focusedField === 'radius' ? colors.blue : colors.surface1,
                }}
                value={config.radius}
                min={1}
                max={500}
                onChange={(e) => handleNumberChange('radius', e.target.value)}
                onFocus={() => setFocusedField('radius')}
                onBlur={() => setFocusedField(null)}
              />
            </div>
          </div>
        )}

        {config.shape === 'rectangle' && (
          <>
            <div style={styles.field}>
              <div style={styles.fieldRow}>
                <label style={styles.label}>Width</label>
                <input
                  type="number"
                  data-testid="hitbox-width-input"
                  style={{
                    ...styles.numberInput,
                    borderColor: focusedField === 'width' ? colors.blue : colors.surface1,
                  }}
                  value={config.width}
                  min={1}
                  max={500}
                  onChange={(e) => handleNumberChange('width', e.target.value)}
                  onFocus={() => setFocusedField('width')}
                  onBlur={() => setFocusedField(null)}
                />
              </div>
            </div>

            <div style={styles.field}>
              <div style={styles.fieldRow}>
                <label style={styles.label}>Height</label>
                <input
                  type="number"
                  data-testid="hitbox-height-input"
                  style={{
                    ...styles.numberInput,
                    borderColor: focusedField === 'height' ? colors.blue : colors.surface1,
                  }}
                  value={config.height}
                  min={1}
                  max={500}
                  onChange={(e) => handleNumberChange('height', e.target.value)}
                  onFocus={() => setFocusedField('height')}
                  onBlur={() => setFocusedField(null)}
                />
              </div>
            </div>
          </>
        )}

        {config.shape === 'polygon' && (
          <div style={styles.infoText}>
            Polygon hitbox editing will be available in a future update.
          </div>
        )}
      </div>

      {/* Offset */}
      <div style={styles.section}>
        <div style={styles.sectionTitle}>Offset from Center</div>

        <div style={styles.field}>
          <div style={styles.fieldRow}>
            <label style={styles.label}>Offset X</label>
            <input
              type="number"
              data-testid="hitbox-offset-x-input"
              style={{
                ...styles.numberInput,
                borderColor: focusedField === 'offsetX' ? colors.blue : colors.surface1,
              }}
              value={config.offsetX}
              min={-200}
              max={200}
              onChange={(e) => handleNumberChange('offsetX', e.target.value)}
              onFocus={() => setFocusedField('offsetX')}
              onBlur={() => setFocusedField(null)}
            />
          </div>
        </div>

        <div style={styles.field}>
          <div style={styles.fieldRow}>
            <label style={styles.label}>Offset Y</label>
            <input
              type="number"
              data-testid="hitbox-offset-y-input"
              style={{
                ...styles.numberInput,
                borderColor: focusedField === 'offsetY' ? colors.blue : colors.surface1,
              }}
              value={config.offsetY}
              min={-200}
              max={200}
              onChange={(e) => handleNumberChange('offsetY', e.target.value)}
              onFocus={() => setFocusedField('offsetY')}
              onBlur={() => setFocusedField(null)}
            />
          </div>
        </div>
      </div>

      {/* Preview */}
      <div style={styles.section}>
        <div style={styles.sectionTitle}>Preview</div>
        <div style={styles.previewContainer}>
          <HitboxPreviewCanvas config={config} />
        </div>
      </div>
    </div>
  )
}

// Simple canvas preview of the hitbox
function HitboxPreviewCanvas({ config }: { config: HitboxConfig }) {
  const canvasSize = 120
  const centerX = canvasSize / 2
  const centerY = canvasSize / 2

  return (
    <canvas
      data-testid="hitbox-preview-canvas"
      width={canvasSize}
      height={canvasSize}
      style={styles.previewCanvas}
      ref={(canvas) => {
        if (!canvas) return
        const ctx = canvas.getContext('2d')
        if (!ctx) return

        // Clear
        ctx.fillStyle = colors.base
        ctx.fillRect(0, 0, canvasSize, canvasSize)

        // Draw grid
        ctx.strokeStyle = 'rgba(69, 71, 90, 0.3)'
        ctx.lineWidth = 1
        for (let i = 20; i < canvasSize; i += 20) {
          ctx.beginPath()
          ctx.moveTo(i, 0)
          ctx.lineTo(i, canvasSize)
          ctx.stroke()
          ctx.beginPath()
          ctx.moveTo(0, i)
          ctx.lineTo(canvasSize, i)
          ctx.stroke()
        }

        // Draw center crosshair
        ctx.strokeStyle = colors.surface1
        ctx.beginPath()
        ctx.moveTo(centerX - 10, centerY)
        ctx.lineTo(centerX + 10, centerY)
        ctx.stroke()
        ctx.beginPath()
        ctx.moveTo(centerX, centerY - 10)
        ctx.lineTo(centerX, centerY + 10)
        ctx.stroke()

        // Draw hitbox
        const x = centerX + config.offsetX
        const y = centerY + config.offsetY

        ctx.strokeStyle = colors.red
        ctx.lineWidth = 2
        ctx.setLineDash([4, 4])

        if (config.shape === 'circle') {
          ctx.beginPath()
          ctx.arc(x, y, Math.min(config.radius, 50), 0, Math.PI * 2)
          ctx.stroke()
        } else if (config.shape === 'rectangle') {
          const w = Math.min(config.width, 100)
          const h = Math.min(config.height, 100)
          ctx.strokeRect(x - w / 2, y - h / 2, w, h)
        }

        ctx.setLineDash([])
      }}
    />
  )
}

export default HitboxConfigPanel
