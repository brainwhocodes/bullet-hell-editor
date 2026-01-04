/**
 * Player configuration panel component.
 *
 * Provides controls for editing basic player settings like name, lives, power, and movement.
 *
 * @module components/PlayerConfigPanel
 */

import { useState, type CSSProperties } from 'react'
import type { PlayerConfig, PlayerMovementConfig, DeathPenaltyConfig, PowerUpEffect } from '../types/player'

export interface PlayerConfigPanelProps {
  config: PlayerConfig
  onConfigChange: (updates: Partial<PlayerConfig>) => void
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
    padding: '16px',
  },
  section: {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
    padding: '16px',
    backgroundColor: colors.mantle,
    borderRadius: '8px',
  },
  sectionTitle: {
    fontSize: '12px',
    fontWeight: 600,
    color: colors.text,
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
    marginBottom: '4px',
  },
  field: {
    display: 'flex',
    flexDirection: 'column',
    gap: '6px',
  },
  label: {
    fontSize: '11px',
    color: colors.overlay,
    textTransform: 'uppercase',
    letterSpacing: '0.3px',
  },
  input: {
    padding: '10px 12px',
    backgroundColor: colors.base,
    border: `1px solid ${colors.surface0}`,
    borderRadius: '6px',
    color: colors.text,
    fontSize: '13px',
    outline: 'none',
    width: '100%',
    boxSizing: 'border-box',
  },
  textarea: {
    padding: '10px 12px',
    backgroundColor: colors.base,
    border: `1px solid ${colors.surface0}`,
    borderRadius: '6px',
    color: colors.text,
    fontSize: '13px',
    outline: 'none',
    width: '100%',
    boxSizing: 'border-box',
    resize: 'vertical',
    minHeight: '60px',
    fontFamily: 'inherit',
  },
  row: {
    display: 'flex',
    gap: '12px',
  },
  halfField: {
    flex: 1,
  },
  colorPreview: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
  },
  colorSwatch: {
    width: '40px',
    height: '40px',
    borderRadius: '8px',
    border: `2px solid ${colors.surface0}`,
    cursor: 'pointer',
  },
  colorInput: {
    flex: 1,
  },
  slider: {
    width: '100%',
    accentColor: colors.blue,
  },
  sliderValue: {
    fontSize: '12px',
    color: colors.subtext,
    marginTop: '4px',
  },
  select: {
    padding: '10px 12px',
    backgroundColor: colors.base,
    border: `1px solid ${colors.surface0}`,
    borderRadius: '6px',
    color: colors.text,
    fontSize: '13px',
    outline: 'none',
    width: '100%',
    boxSizing: 'border-box',
    cursor: 'pointer',
  },
  checkbox: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    cursor: 'pointer',
  },
  checkboxInput: {
    width: '16px',
    height: '16px',
    accentColor: colors.blue,
  },
  checkboxLabel: {
    fontSize: '12px',
    color: colors.text,
  },
}

export function PlayerConfigPanel({ config, onConfigChange }: PlayerConfigPanelProps) {
  const [activeTab, setActiveTab] = useState<'basic' | 'movement' | 'death' | 'powerup'>('basic')

  const handleMovementChange = (updates: Partial<PlayerMovementConfig>) => {
    onConfigChange({
      movement: { ...config.movement, ...updates },
    })
  }

  const handleDeathPenaltyChange = (updates: Partial<DeathPenaltyConfig>) => {
    onConfigChange({
      deathPenalty: { ...config.deathPenalty, ...updates },
    })
  }

  const handlePowerUpChange = (updates: Partial<PowerUpEffect>) => {
    onConfigChange({
      powerUpEffect: { ...config.powerUpEffect, ...updates },
    })
  }

  const tabStyle = (tab: string): CSSProperties => ({
    padding: '8px 16px',
    backgroundColor: activeTab === tab ? colors.surface0 : 'transparent',
    border: 'none',
    borderRadius: '6px',
    color: activeTab === tab ? colors.text : colors.overlay,
    fontSize: '12px',
    fontWeight: 500,
    cursor: 'pointer',
    transition: 'all 0.15s ease',
  })

  return (
    <div data-testid="player-config-panel" style={styles.container}>
      {/* Tab Navigation */}
      <div style={{ display: 'flex', gap: '4px', backgroundColor: colors.mantle, padding: '4px', borderRadius: '8px' }}>
        <button type="button" style={tabStyle('basic')} onClick={() => setActiveTab('basic')}>
          Basic
        </button>
        <button type="button" style={tabStyle('movement')} onClick={() => setActiveTab('movement')}>
          Movement
        </button>
        <button type="button" style={tabStyle('death')} onClick={() => setActiveTab('death')}>
          Death Penalty
        </button>
        <button type="button" style={tabStyle('powerup')} onClick={() => setActiveTab('powerup')}>
          Power-ups
        </button>
      </div>

      {/* Basic Tab */}
      {activeTab === 'basic' && (
        <div style={styles.section}>
          <div style={styles.sectionTitle}>Basic Information</div>

          <div style={styles.field}>
            <label style={styles.label}>Name</label>
            <input
              type="text"
              data-testid="player-name-input"
              style={styles.input}
              value={config.name}
              onChange={(e) => onConfigChange({ name: e.target.value })}
              placeholder="Enter player name..."
            />
          </div>

          <div style={styles.field}>
            <label style={styles.label}>Description</label>
            <textarea
              data-testid="player-description-input"
              style={styles.textarea}
              value={config.description}
              onChange={(e) => onConfigChange({ description: e.target.value })}
              placeholder="Enter player description..."
            />
          </div>

          <div style={styles.row}>
            <div style={{ ...styles.field, ...styles.halfField }}>
              <label style={styles.label}>Starting Lives</label>
              <input
                type="number"
                data-testid="player-starting-lives-input"
                style={styles.input}
                value={config.startingLives}
                onChange={(e) => onConfigChange({ startingLives: Math.max(1, parseInt(e.target.value) || 1) })}
                min={1}
                max={config.maxLives}
              />
            </div>
            <div style={{ ...styles.field, ...styles.halfField }}>
              <label style={styles.label}>Max Lives</label>
              <input
                type="number"
                data-testid="player-max-lives-input"
                style={styles.input}
                value={config.maxLives}
                onChange={(e) => onConfigChange({ maxLives: Math.max(1, parseInt(e.target.value) || 1) })}
                min={1}
              />
            </div>
          </div>

          <div style={styles.row}>
            <div style={{ ...styles.field, ...styles.halfField }}>
              <label style={styles.label}>Starting Power</label>
              <input
                type="number"
                data-testid="player-starting-power-input"
                style={styles.input}
                value={config.startingPower}
                onChange={(e) => onConfigChange({ startingPower: Math.max(0, parseInt(e.target.value) || 0) })}
                min={0}
                max={config.maxPower}
              />
            </div>
            <div style={{ ...styles.field, ...styles.halfField }}>
              <label style={styles.label}>Max Power</label>
              <input
                type="number"
                data-testid="player-max-power-input"
                style={styles.input}
                value={config.maxPower}
                onChange={(e) => onConfigChange({ maxPower: Math.max(1, parseInt(e.target.value) || 1) })}
                min={1}
              />
            </div>
          </div>

          <div style={styles.row}>
            <div style={{ ...styles.field, ...styles.halfField }}>
              <label style={styles.label}>Graze Bonus (points)</label>
              <input
                type="number"
                data-testid="player-graze-bonus-input"
                style={styles.input}
                value={config.grazeBonus}
                onChange={(e) => onConfigChange({ grazeBonus: Math.max(0, parseInt(e.target.value) || 0) })}
                min={0}
              />
            </div>
            <div style={{ ...styles.field, ...styles.halfField }}>
              <label style={styles.label}>Graze Radius (px)</label>
              <input
                type="number"
                data-testid="player-graze-radius-input"
                style={styles.input}
                value={config.grazeRadius}
                onChange={(e) => onConfigChange({ grazeRadius: Math.max(0, parseInt(e.target.value) || 0) })}
                min={0}
              />
            </div>
          </div>

          <div style={styles.field}>
            <label style={styles.label}>Preview Color</label>
            <div style={styles.colorPreview}>
              <input
                type="color"
                data-testid="player-color-input"
                style={styles.colorSwatch}
                value={config.previewColor}
                onChange={(e) => onConfigChange({ previewColor: e.target.value })}
              />
              <input
                type="text"
                style={{ ...styles.input, ...styles.colorInput }}
                value={config.previewColor}
                onChange={(e) => onConfigChange({ previewColor: e.target.value })}
                placeholder="#89b4fa"
              />
            </div>
          </div>

          <div style={styles.row}>
            <div style={{ ...styles.field, ...styles.halfField }}>
              <label style={styles.label}>Hitbox Radius</label>
              <input
                type="number"
                data-testid="player-hitbox-radius-input"
                style={styles.input}
                value={config.hitbox.radius}
                onChange={(e) => onConfigChange({ hitbox: { ...config.hitbox, radius: Math.max(1, parseFloat(e.target.value) || 1) } })}
                min={1}
                step={0.5}
              />
            </div>
          </div>
        </div>
      )}

      {/* Movement Tab */}
      {activeTab === 'movement' && (
        <div style={styles.section}>
          <div style={styles.sectionTitle}>Movement Configuration</div>

          <div style={styles.row}>
            <div style={{ ...styles.field, ...styles.halfField }}>
              <label style={styles.label}>Base Speed (px/s)</label>
              <input
                type="number"
                data-testid="player-base-speed-input"
                style={styles.input}
                value={config.movement.baseSpeed}
                onChange={(e) => handleMovementChange({ baseSpeed: Math.max(0, parseFloat(e.target.value) || 0) })}
                min={0}
              />
            </div>
            <div style={{ ...styles.field, ...styles.halfField }}>
              <label style={styles.label}>Focused Speed (px/s)</label>
              <input
                type="number"
                data-testid="player-focused-speed-input"
                style={styles.input}
                value={config.movement.focusedSpeed}
                onChange={(e) => handleMovementChange({ focusedSpeed: Math.max(0, parseFloat(e.target.value) || 0) })}
                min={0}
              />
            </div>
          </div>

          <div style={styles.row}>
            <div style={{ ...styles.field, ...styles.halfField }}>
              <label style={styles.label}>Acceleration</label>
              <input
                type="number"
                data-testid="player-acceleration-input"
                style={styles.input}
                value={config.movement.acceleration}
                onChange={(e) => handleMovementChange({ acceleration: Math.max(0, parseFloat(e.target.value) || 0) })}
                min={0}
              />
            </div>
            <div style={{ ...styles.field, ...styles.halfField }}>
              <label style={styles.label}>Deceleration</label>
              <input
                type="number"
                data-testid="player-deceleration-input"
                style={styles.input}
                value={config.movement.deceleration}
                onChange={(e) => handleMovementChange({ deceleration: Math.max(0, parseFloat(e.target.value) || 0) })}
                min={0}
              />
            </div>
          </div>

          <div style={styles.checkbox}>
            <input
              type="checkbox"
              data-testid="player-diagonal-correction-input"
              style={styles.checkboxInput}
              checked={config.movement.diagonalCorrection}
              onChange={(e) => handleMovementChange({ diagonalCorrection: e.target.checked })}
            />
            <span style={styles.checkboxLabel}>Diagonal Movement Correction</span>
          </div>
          <div style={{ fontSize: '10px', color: colors.overlay, marginTop: '-8px' }}>
            Normalize diagonal movement to prevent faster diagonal speed
          </div>
        </div>
      )}

      {/* Death Penalty Tab */}
      {activeTab === 'death' && (
        <div style={styles.section}>
          <div style={styles.sectionTitle}>Death Penalty Configuration</div>

          <div style={styles.row}>
            <div style={{ ...styles.field, ...styles.halfField }}>
              <label style={styles.label}>Power Loss</label>
              <input
                type="number"
                data-testid="player-power-loss-input"
                style={styles.input}
                value={config.deathPenalty.powerLoss}
                onChange={(e) => handleDeathPenaltyChange({ powerLoss: Math.max(0, parseInt(e.target.value) || 0) })}
                min={0}
              />
            </div>
            <div style={{ ...styles.field, ...styles.halfField }}>
              <label style={styles.label}>Score Loss (%)</label>
              <input
                type="number"
                data-testid="player-score-loss-input"
                style={styles.input}
                value={config.deathPenalty.scoreLoss * 100}
                onChange={(e) => handleDeathPenaltyChange({ scoreLoss: Math.max(0, Math.min(100, parseFloat(e.target.value) || 0)) / 100 })}
                min={0}
                max={100}
              />
            </div>
          </div>

          <div style={styles.checkbox}>
            <input
              type="checkbox"
              data-testid="player-loses-all-power-input"
              style={styles.checkboxInput}
              checked={config.deathPenalty.losesAllPower}
              onChange={(e) => handleDeathPenaltyChange({ losesAllPower: e.target.checked })}
            />
            <span style={styles.checkboxLabel}>Lose All Power on Death</span>
          </div>

          <div style={styles.field}>
            <label style={styles.label}>Respawn Invincibility (seconds)</label>
            <input
              type="number"
              data-testid="player-respawn-invincibility-input"
              style={styles.input}
              value={config.deathPenalty.respawnInvincibility}
              onChange={(e) => handleDeathPenaltyChange({ respawnInvincibility: Math.max(0, parseFloat(e.target.value) || 0) })}
              min={0}
              step={0.5}
            />
          </div>

          <div style={styles.field}>
            <label style={styles.label}>Respawn Position</label>
            <select
              data-testid="player-respawn-position-select"
              style={styles.select}
              value={config.deathPenalty.respawnPosition}
              onChange={(e) => handleDeathPenaltyChange({ respawnPosition: e.target.value as 'center' | 'death' | 'bottom' })}
            >
              <option value="bottom">Bottom of Screen</option>
              <option value="center">Center of Screen</option>
              <option value="death">Death Location</option>
            </select>
          </div>
        </div>
      )}

      {/* Power-up Tab */}
      {activeTab === 'powerup' && (
        <div style={styles.section}>
          <div style={styles.sectionTitle}>Power-Up Effects</div>
          <div style={{ fontSize: '11px', color: colors.overlay, marginBottom: '8px' }}>
            Configure what happens when player collects a power-up
          </div>

          <div style={styles.row}>
            <div style={{ ...styles.field, ...styles.halfField }}>
              <label style={styles.label}>Power Gain</label>
              <input
                type="number"
                data-testid="player-powerup-power-gain-input"
                style={styles.input}
                value={config.powerUpEffect.powerGain}
                onChange={(e) => handlePowerUpChange({ powerGain: parseInt(e.target.value) || 0 })}
              />
            </div>
            <div style={{ ...styles.field, ...styles.halfField }}>
              <label style={styles.label}>Score Gain</label>
              <input
                type="number"
                data-testid="player-powerup-score-gain-input"
                style={styles.input}
                value={config.powerUpEffect.scoreGain}
                onChange={(e) => handlePowerUpChange({ scoreGain: parseInt(e.target.value) || 0 })}
                min={0}
              />
            </div>
          </div>

          <div style={styles.row}>
            <div style={{ ...styles.field, ...styles.halfField }}>
              <label style={styles.label}>Bomb Stock Gain</label>
              <input
                type="number"
                data-testid="player-powerup-bomb-gain-input"
                style={styles.input}
                value={config.powerUpEffect.bombGain}
                onChange={(e) => handlePowerUpChange({ bombGain: parseInt(e.target.value) || 0 })}
                min={0}
              />
            </div>
            <div style={{ ...styles.field, ...styles.halfField }}>
              <label style={styles.label}>Life Gain</label>
              <input
                type="number"
                data-testid="player-powerup-life-gain-input"
                style={styles.input}
                value={config.powerUpEffect.lifeGain}
                onChange={(e) => handlePowerUpChange({ lifeGain: parseInt(e.target.value) || 0 })}
                min={0}
              />
            </div>
          </div>

          <div style={{ ...styles.sectionTitle, marginTop: '16px' }}>Temporary Effects</div>

          <div style={styles.row}>
            <div style={{ ...styles.field, ...styles.halfField }}>
              <label style={styles.label}>Speed Multiplier</label>
              <input
                type="number"
                data-testid="player-powerup-speed-mult-input"
                style={styles.input}
                value={config.powerUpEffect.speedMultiplier}
                onChange={(e) => handlePowerUpChange({ speedMultiplier: Math.max(0, parseFloat(e.target.value) || 1) })}
                min={0}
                step={0.1}
              />
            </div>
            <div style={{ ...styles.field, ...styles.halfField }}>
              <label style={styles.label}>Damage Multiplier</label>
              <input
                type="number"
                data-testid="player-powerup-damage-mult-input"
                style={styles.input}
                value={config.powerUpEffect.damageMultiplier}
                onChange={(e) => handlePowerUpChange({ damageMultiplier: Math.max(0, parseFloat(e.target.value) || 1) })}
                min={0}
                step={0.1}
              />
            </div>
          </div>

          <div style={styles.field}>
            <label style={styles.label}>Effect Duration (seconds, 0 = permanent)</label>
            <input
              type="number"
              data-testid="player-powerup-duration-input"
              style={styles.input}
              value={config.powerUpEffect.effectDuration}
              onChange={(e) => handlePowerUpChange({ effectDuration: Math.max(0, parseFloat(e.target.value) || 0) })}
              min={0}
              step={0.5}
            />
          </div>
        </div>
      )}
    </div>
  )
}

export default PlayerConfigPanel
