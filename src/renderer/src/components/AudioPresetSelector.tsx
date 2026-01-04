/**
 * Audio preset selector component.
 *
 * Provides quick access to audio configuration presets.
 *
 * @module components/AudioPresetSelector
 */

import { useState, type CSSProperties } from 'react'
import type { AudioCategory, AudioConfig } from '../types/audio'
import { AUDIO_PRESETS, AUDIO_CATEGORY_INFO } from '../types/audio'

export interface AudioPresetSelectorProps {
  currentCategory: AudioCategory
  onPresetSelect: (config: Partial<AudioConfig>) => void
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
  yellow: '#f9e2af',
  crust: '#11111b',
}

const styles: Record<string, CSSProperties> = {
  container: {
    padding: '16px',
    backgroundColor: colors.mantle,
    borderRadius: '8px',
  },
  title: {
    fontSize: '13px',
    fontWeight: 600,
    color: colors.text,
    marginBottom: '12px',
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  },
  tabs: {
    display: 'flex',
    gap: '4px',
    marginBottom: '12px',
    flexWrap: 'wrap',
  },
  tab: {
    padding: '6px 10px',
    backgroundColor: colors.surface0,
    border: 'none',
    borderRadius: '4px',
    color: colors.subtext,
    fontSize: '10px',
    cursor: 'pointer',
    transition: 'all 0.15s ease',
  },
  tabActive: {
    backgroundColor: colors.blue,
    color: colors.crust,
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(2, 1fr)',
    gap: '8px',
  },
  preset: {
    padding: '10px',
    backgroundColor: colors.base,
    border: `1px solid ${colors.surface0}`,
    borderRadius: '6px',
    cursor: 'pointer',
    transition: 'all 0.15s ease',
    textAlign: 'left',
  },
  presetName: {
    fontSize: '12px',
    fontWeight: 500,
    color: colors.text,
    marginBottom: '4px',
  },
  presetDescription: {
    fontSize: '10px',
    color: colors.overlay,
    lineHeight: 1.4,
  },
  presetValues: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '4px',
    marginTop: '8px',
  },
  presetValue: {
    padding: '2px 6px',
    backgroundColor: colors.surface0,
    borderRadius: '3px',
    fontSize: '9px',
    color: colors.subtext,
  },
  emptyState: {
    padding: '24px',
    textAlign: 'center',
    color: colors.overlay,
    fontSize: '12px',
  },
}

const CATEGORIES: AudioCategory[] = ['sfx', 'music', 'ambient', 'ui', 'voice']

export function AudioPresetSelector({
  currentCategory,
  onPresetSelect,
}: AudioPresetSelectorProps) {
  const [selectedCategory, setSelectedCategory] = useState<AudioCategory | 'all'>(currentCategory)

  const filteredPresets = AUDIO_PRESETS.filter(
    (preset) => selectedCategory === 'all' || preset.category === selectedCategory
  )

  const formatValue = (key: string, value: unknown): string => {
    if (typeof value === 'number') {
      if (key.includes('volume') || key.includes('Variation')) {
        return `${Math.round((value as number) * 100)}%`
      }
      return value.toString()
    }
    return String(value)
  }

  return (
    <div data-testid="audio-preset-selector" style={styles.container}>
      <div style={styles.title}>
        <span>⚡</span>
        Quick Presets
      </div>

      <div style={styles.tabs}>
        <button
          type="button"
          style={{
            ...styles.tab,
            ...(selectedCategory === 'all' ? styles.tabActive : {}),
          }}
          onClick={() => setSelectedCategory('all')}
        >
          All
        </button>
        {CATEGORIES.map((category) => {
          const info = AUDIO_CATEGORY_INFO[category]
          return (
            <button
              key={category}
              type="button"
              style={{
                ...styles.tab,
                ...(selectedCategory === category ? styles.tabActive : {}),
              }}
              onClick={() => setSelectedCategory(category)}
            >
              {info.icon} {info.label}
            </button>
          )
        })}
      </div>

      {filteredPresets.length > 0 ? (
        <div style={styles.grid}>
          {filteredPresets.map((preset, index) => {
            const info = AUDIO_CATEGORY_INFO[preset.category]
            const configEntries = Object.entries(preset.config).slice(0, 3)

            return (
              <button
                key={index}
                type="button"
                style={styles.preset}
                onClick={() => onPresetSelect(preset.config)}
                onMouseEnter={(e) => {
                  e.currentTarget.style.borderColor = colors.blue
                  e.currentTarget.style.backgroundColor = colors.surface0
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.borderColor = colors.surface0
                  e.currentTarget.style.backgroundColor = colors.base
                }}
              >
                <div style={styles.presetName}>
                  {info.icon} {preset.name}
                </div>
                <div style={styles.presetDescription}>{preset.description}</div>
                <div style={styles.presetValues}>
                  {configEntries.map(([key, value]) => (
                    <span key={key} style={styles.presetValue}>
                      {key}: {formatValue(key, value)}
                    </span>
                  ))}
                </div>
              </button>
            )
          })}
        </div>
      ) : (
        <div style={styles.emptyState}>No presets for this category</div>
      )}
    </div>
  )
}

export default AudioPresetSelector
