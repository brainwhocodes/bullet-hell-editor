/**
 * Color gradient editor component.
 *
 * Visual editor for color gradients with stops and preview.
 *
 * @module components/ColorGradientEditor
 */

import { useState, useRef, type CSSProperties, type MouseEvent } from 'react'
import type { ColorStop } from '../types/vfx'

export interface ColorGradientEditorProps {
  stops: ColorStop[]
  onChange: (stops: ColorStop[]) => void
  label?: string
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
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
  },
  label: {
    fontSize: '12px',
    fontWeight: 500,
    color: colors.subtext,
  },
  gradientBar: {
    position: 'relative',
    height: '24px',
    borderRadius: '4px',
    cursor: 'crosshair',
    border: `1px solid ${colors.surface0}`,
  },
  gradientPreview: {
    width: '100%',
    height: '100%',
    borderRadius: '3px',
  },
  stopMarker: {
    position: 'absolute',
    width: '12px',
    height: '28px',
    top: '-2px',
    marginLeft: '-6px',
    cursor: 'grab',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
  },
  stopColor: {
    width: '10px',
    height: '10px',
    borderRadius: '2px',
    border: '2px solid white',
    boxShadow: '0 1px 3px rgba(0,0,0,0.3)',
  },
  stopArrow: {
    width: 0,
    height: 0,
    borderLeft: '4px solid transparent',
    borderRight: '4px solid transparent',
    borderBottom: '6px solid white',
  },
  stopList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
    maxHeight: '200px',
    overflow: 'auto',
  },
  stopRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    padding: '8px',
    backgroundColor: colors.base,
    borderRadius: '4px',
  },
  stopRowSelected: {
    borderColor: colors.blue,
    border: `1px solid ${colors.blue}`,
  },
  colorInput: {
    width: '32px',
    height: '24px',
    padding: '2px',
    backgroundColor: 'transparent',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
  },
  numberInput: {
    width: '60px',
    padding: '4px 8px',
    backgroundColor: colors.mantle,
    border: `1px solid ${colors.surface0}`,
    borderRadius: '4px',
    color: colors.text,
    fontSize: '11px',
    textAlign: 'center',
  },
  inputLabel: {
    fontSize: '10px',
    color: colors.overlay,
    marginRight: '4px',
  },
  removeButton: {
    padding: '2px 6px',
    backgroundColor: 'transparent',
    border: 'none',
    color: colors.red,
    fontSize: '14px',
    cursor: 'pointer',
    marginLeft: 'auto',
  },
  addButton: {
    padding: '6px 12px',
    backgroundColor: colors.surface0,
    border: 'none',
    borderRadius: '4px',
    color: colors.text,
    fontSize: '11px',
    cursor: 'pointer',
    alignSelf: 'flex-start',
  },
  presets: {
    display: 'flex',
    gap: '8px',
    flexWrap: 'wrap',
    marginTop: '8px',
  },
  presetButton: {
    padding: '4px 8px',
    backgroundColor: colors.base,
    border: `1px solid ${colors.surface0}`,
    borderRadius: '4px',
    fontSize: '10px',
    color: colors.text,
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    gap: '4px',
  },
  presetPreview: {
    width: '20px',
    height: '12px',
    borderRadius: '2px',
  },
}

const COLOR_PRESETS: { name: string; stops: ColorStop[] }[] = [
  {
    name: 'Fire',
    stops: [
      { position: 0, color: '#ffff00', alpha: 1 },
      { position: 0.3, color: '#ff8800', alpha: 1 },
      { position: 0.7, color: '#ff2200', alpha: 0.5 },
      { position: 1, color: '#220000', alpha: 0 },
    ],
  },
  {
    name: 'Ice',
    stops: [
      { position: 0, color: '#ffffff', alpha: 1 },
      { position: 0.5, color: '#88ddff', alpha: 0.8 },
      { position: 1, color: '#0066ff', alpha: 0 },
    ],
  },
  {
    name: 'Smoke',
    stops: [
      { position: 0, color: '#888888', alpha: 0.8 },
      { position: 0.5, color: '#444444', alpha: 0.5 },
      { position: 1, color: '#222222', alpha: 0 },
    ],
  },
  {
    name: 'Magic',
    stops: [
      { position: 0, color: '#ff88ff', alpha: 1 },
      { position: 0.5, color: '#8888ff', alpha: 0.8 },
      { position: 1, color: '#4444ff', alpha: 0 },
    ],
  },
  {
    name: 'Electric',
    stops: [
      { position: 0, color: '#ffffff', alpha: 1 },
      { position: 0.2, color: '#88ffff', alpha: 1 },
      { position: 0.6, color: '#0088ff', alpha: 0.7 },
      { position: 1, color: '#004488', alpha: 0 },
    ],
  },
  {
    name: 'Poison',
    stops: [
      { position: 0, color: '#88ff88', alpha: 1 },
      { position: 0.5, color: '#44aa44', alpha: 0.7 },
      { position: 1, color: '#224422', alpha: 0 },
    ],
  },
]

function buildGradientCSS(stops: ColorStop[]): string {
  const sortedStops = [...stops].sort((a, b) => a.position - b.position)
  const cssStops = sortedStops.map((stop) => {
    const rgb = hexToRgb(stop.color)
    return `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${stop.alpha}) ${stop.position * 100}%`
  })
  return `linear-gradient(90deg, ${cssStops.join(', ')})`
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

export function ColorGradientEditor({ stops, onChange, label }: ColorGradientEditorProps) {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null)
  const [draggingIndex, setDraggingIndex] = useState<number | null>(null)
  const barRef = useRef<HTMLDivElement>(null)

  const sortedStops = [...stops].sort((a, b) => a.position - b.position)

  const handleBarClick = (e: MouseEvent) => {
    if (draggingIndex !== null) return

    const rect = barRef.current?.getBoundingClientRect()
    if (!rect) return

    const position = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width))

    // Find colors to interpolate
    const beforeStop = sortedStops.filter((s) => s.position <= position).pop()
    const afterStop = sortedStops.find((s) => s.position > position)

    let newColor = '#ffffff'
    let newAlpha = 1

    if (beforeStop && afterStop) {
      const t = (position - beforeStop.position) / (afterStop.position - beforeStop.position)
      const beforeRgb = hexToRgb(beforeStop.color)
      const afterRgb = hexToRgb(afterStop.color)
      const r = Math.round(beforeRgb.r + (afterRgb.r - beforeRgb.r) * t)
      const g = Math.round(beforeRgb.g + (afterRgb.g - beforeRgb.g) * t)
      const b = Math.round(beforeRgb.b + (afterRgb.b - beforeRgb.b) * t)
      newColor = `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`
      newAlpha = beforeStop.alpha + (afterStop.alpha - beforeStop.alpha) * t
    } else if (beforeStop) {
      newColor = beforeStop.color
      newAlpha = beforeStop.alpha
    } else if (afterStop) {
      newColor = afterStop.color
      newAlpha = afterStop.alpha
    }

    const newStop: ColorStop = {
      position,
      color: newColor,
      alpha: newAlpha,
    }

    const newStops = [...stops, newStop].sort((a, b) => a.position - b.position)
    onChange(newStops)
    setSelectedIndex(newStops.findIndex((s) => s.position === position))
  }

  const handleStopDrag = (e: MouseEvent, index: number) => {
    e.preventDefault()
    e.stopPropagation()
    setDraggingIndex(index)
    setSelectedIndex(index)

    const handleMouseMove = (moveEvent: globalThis.MouseEvent) => {
      const rect = barRef.current?.getBoundingClientRect()
      if (!rect) return

      const position = Math.max(0, Math.min(1, (moveEvent.clientX - rect.left) / rect.width))
      const newStops = [...stops]
      newStops[index] = { ...newStops[index], position }
      onChange(newStops)
    }

    const handleMouseUp = () => {
      setDraggingIndex(null)
      document.removeEventListener('mousemove', handleMouseMove)
      document.removeEventListener('mouseup', handleMouseUp)
    }

    document.addEventListener('mousemove', handleMouseMove)
    document.addEventListener('mouseup', handleMouseUp)
  }

  const handleStopChange = (index: number, updates: Partial<ColorStop>) => {
    const newStops = [...stops]
    newStops[index] = { ...newStops[index], ...updates }
    onChange(newStops)
  }

  const handleRemoveStop = (index: number) => {
    if (stops.length <= 2) return // Keep at least 2 stops
    const newStops = stops.filter((_, i) => i !== index)
    onChange(newStops)
    setSelectedIndex(null)
  }

  const handlePresetSelect = (preset: (typeof COLOR_PRESETS)[0]) => {
    onChange(preset.stops)
    setSelectedIndex(null)
  }

  return (
    <div data-testid="color-gradient-editor" style={styles.container}>
      {label && <div style={styles.label}>{label}</div>}

      {/* Gradient preview bar */}
      <div
        ref={barRef}
        style={styles.gradientBar}
        onClick={handleBarClick}
      >
        <div
          style={{
            ...styles.gradientPreview,
            background: buildGradientCSS(sortedStops),
          }}
        />

        {/* Stop markers */}
        {sortedStops.map((stop, index) => (
          <div
            key={index}
            style={{
              ...styles.stopMarker,
              left: `${stop.position * 100}%`,
            }}
            onMouseDown={(e) => handleStopDrag(e, stops.indexOf(stop))}
            onClick={(e) => {
              e.stopPropagation()
              setSelectedIndex(stops.indexOf(stop))
            }}
          >
            <div style={styles.stopArrow} />
            <div
              style={{
                ...styles.stopColor,
                backgroundColor: stop.color,
                opacity: stop.alpha,
              }}
            />
          </div>
        ))}
      </div>

      {/* Stop list */}
      <div style={styles.stopList}>
        {sortedStops.map((stop, sortedIndex) => {
          const actualIndex = stops.indexOf(stop)
          const isSelected = selectedIndex === actualIndex

          return (
            <div
              key={sortedIndex}
              style={{
                ...styles.stopRow,
                ...(isSelected ? styles.stopRowSelected : {}),
              }}
              onClick={() => setSelectedIndex(actualIndex)}
            >
              <input
                type="color"
                value={stop.color}
                onChange={(e) => handleStopChange(actualIndex, { color: e.target.value })}
                style={styles.colorInput}
              />
              <span style={styles.inputLabel}>Pos</span>
              <input
                type="number"
                value={(stop.position * 100).toFixed(0)}
                onChange={(e) =>
                  handleStopChange(actualIndex, {
                    position: Math.max(0, Math.min(100, parseFloat(e.target.value) || 0)) / 100,
                  })
                }
                min={0}
                max={100}
                style={styles.numberInput}
              />
              <span style={{ fontSize: '10px', color: colors.overlay }}>%</span>
              <span style={styles.inputLabel}>Alpha</span>
              <input
                type="number"
                value={(stop.alpha * 100).toFixed(0)}
                onChange={(e) =>
                  handleStopChange(actualIndex, {
                    alpha: Math.max(0, Math.min(100, parseFloat(e.target.value) || 0)) / 100,
                  })
                }
                min={0}
                max={100}
                style={styles.numberInput}
              />
              <span style={{ fontSize: '10px', color: colors.overlay }}>%</span>
              <button
                type="button"
                style={styles.removeButton}
                onClick={(e) => {
                  e.stopPropagation()
                  handleRemoveStop(actualIndex)
                }}
                disabled={stops.length <= 2}
                title={stops.length <= 2 ? 'Cannot remove - minimum 2 stops required' : 'Remove stop'}
              >
                ×
              </button>
            </div>
          )
        })}
      </div>

      {/* Presets */}
      <div style={styles.presets}>
        {COLOR_PRESETS.map((preset, index) => (
          <button
            key={index}
            type="button"
            style={styles.presetButton}
            onClick={() => handlePresetSelect(preset)}
            title={preset.name}
          >
            <div
              style={{
                ...styles.presetPreview,
                background: buildGradientCSS(preset.stops),
              }}
            />
            <span>{preset.name}</span>
          </button>
        ))}
      </div>
    </div>
  )
}

export default ColorGradientEditor
