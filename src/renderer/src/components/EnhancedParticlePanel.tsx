/**
 * Enhanced particle panel component.
 *
 * Combines particle property editor, emitter editor, and color gradient
 * editor into a cohesive particle system editing experience.
 *
 * @module components/EnhancedParticlePanel
 */

import { useState, type CSSProperties } from 'react'
import type { ParticleSystemConfig } from '../types/vfx'
import { ParticleEmitterEditor } from './ParticleEmitterEditor'
import { ParticlePropertyEditor } from './ParticlePropertyEditor'

export interface EnhancedParticlePanelProps {
  config: ParticleSystemConfig
  onConfigChange: (updates: Partial<ParticleSystemConfig>) => void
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
}

const styles: Record<string, CSSProperties> = {
  container: {
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
  },
  header: {
    backgroundColor: colors.mantle,
    borderRadius: '8px',
    padding: '16px',
    border: `1px solid ${colors.surface0}`,
  },
  headerRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    marginBottom: '12px',
  },
  label: {
    flex: '0 0 100px',
    fontSize: '12px',
    color: colors.subtext,
  },
  input: {
    flex: 1,
    padding: '6px 10px',
    backgroundColor: colors.base,
    border: `1px solid ${colors.surface0}`,
    borderRadius: '4px',
    color: colors.text,
    fontSize: '12px',
  },
  inputSmall: {
    width: '80px',
    padding: '6px 10px',
    backgroundColor: colors.base,
    border: `1px solid ${colors.surface0}`,
    borderRadius: '4px',
    color: colors.text,
    fontSize: '12px',
    textAlign: 'center',
  },
  checkbox: {
    width: '16px',
    height: '16px',
  },
  tabs: {
    display: 'flex',
    gap: '4px',
    marginBottom: '16px',
  },
  tab: {
    flex: 1,
    padding: '10px 16px',
    backgroundColor: colors.base,
    border: `1px solid ${colors.surface0}`,
    borderRadius: '6px',
    color: colors.overlay,
    fontSize: '12px',
    fontWeight: 500,
    cursor: 'pointer',
    transition: 'all 0.15s ease',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '6px',
  },
  tabActive: {
    backgroundColor: colors.surface0,
    color: colors.text,
    borderColor: colors.blue,
  },
  checkboxRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
  },
  checkboxLabel: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    fontSize: '12px',
    color: colors.subtext,
    cursor: 'pointer',
  },
}

type TabId = 'emitter' | 'particle'

export function EnhancedParticlePanel({ config, onConfigChange }: EnhancedParticlePanelProps) {
  const [activeTab, setActiveTab] = useState<TabId>('emitter')

  const updateParticle = (updates: Partial<typeof config.particle>) => {
    onConfigChange({
      particle: { ...config.particle, ...updates },
    })
  }

  const updateEmitter = (updates: Partial<typeof config.emitter>) => {
    onConfigChange({
      emitter: { ...config.emitter, ...updates },
    })
  }

  return (
    <div data-testid="enhanced-particle-panel" style={styles.container}>
      {/* General Settings Header */}
      <div style={styles.header}>
        <div style={styles.headerRow}>
          <label style={styles.label}>Name</label>
          <input
            type="text"
            value={config.name}
            onChange={(e) => onConfigChange({ name: e.target.value })}
            style={styles.input}
          />
        </div>
        <div style={styles.headerRow}>
          <label style={styles.label}>Max Particles</label>
          <input
            type="number"
            value={config.maxParticles}
            onChange={(e) => onConfigChange({ maxParticles: parseInt(e.target.value) || 100 })}
            min={1}
            max={1000}
            style={styles.inputSmall}
          />
          <label style={styles.label}>Playback Speed</label>
          <input
            type="number"
            value={config.playbackSpeed}
            onChange={(e) => onConfigChange({ playbackSpeed: parseFloat(e.target.value) || 1 })}
            min={0.1}
            max={5}
            step={0.1}
            style={styles.inputSmall}
          />
        </div>
        <div style={styles.checkboxRow}>
          <label style={styles.checkboxLabel}>
            <input
              type="checkbox"
              checked={config.worldSpace}
              onChange={(e) => onConfigChange({ worldSpace: e.target.checked })}
              style={styles.checkbox}
            />
            World Space
          </label>
          <label style={styles.checkboxLabel}>
            <input
              type="checkbox"
              checked={config.prewarm}
              onChange={(e) => onConfigChange({ prewarm: e.target.checked })}
              style={styles.checkbox}
            />
            Prewarm
          </label>
        </div>
      </div>

      {/* Tabs */}
      <div style={styles.tabs}>
        <button
          type="button"
          style={{ ...styles.tab, ...(activeTab === 'emitter' ? styles.tabActive : {}) }}
          onClick={() => setActiveTab('emitter')}
        >
          <span>🔶</span>
          <span>Emitter</span>
        </button>
        <button
          type="button"
          style={{ ...styles.tab, ...(activeTab === 'particle' ? styles.tabActive : {}) }}
          onClick={() => setActiveTab('particle')}
        >
          <span>✨</span>
          <span>Particle</span>
        </button>
      </div>

      {/* Tab Content */}
      {activeTab === 'emitter' && (
        <ParticleEmitterEditor
          config={config.emitter}
          onChange={updateEmitter}
        />
      )}

      {activeTab === 'particle' && (
        <ParticlePropertyEditor
          config={config.particle}
          onChange={updateParticle}
        />
      )}
    </div>
  )
}

export default EnhancedParticlePanel
