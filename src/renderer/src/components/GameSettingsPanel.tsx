/**
 * Game settings panel component.
 *
 * Configures project-specific game settings including
 * resolution, difficulty levels, and export options.
 *
 * @module components/GameSettingsPanel
 */

import { useState, useEffect, type CSSProperties } from 'react'
import type { GameSettings, DifficultyLevel, ExportSettings, ExportPlatform } from '../types/settings'
import { createDefaultGameSettings, createDefaultExportSettings } from '../types/settings'
import { SettingsService } from '../services/SettingsService'

export interface GameSettingsPanelProps {
  projectId?: string
  onSettingsChange?: (settings: GameSettings) => void
}

const styles: Record<string, CSSProperties> = {
  container: {
    display: 'flex',
    flexDirection: 'column',
    gap: '24px',
  },
  section: {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
  },
  sectionTitle: {
    fontSize: '14px',
    fontWeight: 600,
    color: '#89b4fa',
    marginBottom: '4px',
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
  },
  label: {
    fontSize: '13px',
    color: '#a6adc8',
  },
  input: {
    padding: '6px 10px',
    backgroundColor: '#313244',
    border: '1px solid #45475a',
    borderRadius: '4px',
    color: '#cdd6f4',
    fontSize: '13px',
    width: '120px',
    textAlign: 'right',
  },
  inputWide: {
    width: '200px',
    textAlign: 'left',
  },
  select: {
    padding: '6px 10px',
    backgroundColor: '#313244',
    border: '1px solid #45475a',
    borderRadius: '4px',
    color: '#cdd6f4',
    fontSize: '13px',
    width: '140px',
    cursor: 'pointer',
  },
  toggle: {
    position: 'relative',
    width: '40px',
    height: '20px',
    backgroundColor: '#45475a',
    borderRadius: '10px',
    cursor: 'pointer',
    transition: 'background-color 0.2s',
  },
  toggleActive: {
    backgroundColor: '#89b4fa',
  },
  toggleKnob: {
    position: 'absolute',
    top: '2px',
    left: '2px',
    width: '16px',
    height: '16px',
    backgroundColor: '#cdd6f4',
    borderRadius: '50%',
    transition: 'transform 0.2s',
  },
  toggleKnobActive: {
    transform: 'translateX(20px)',
  },
  resolutionRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  },
  resolutionInput: {
    width: '80px',
    textAlign: 'center',
  },
  resolutionX: {
    color: '#6c7086',
    fontSize: '13px',
  },
  difficultyList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
  },
  difficultyCard: {
    backgroundColor: '#1e1e2e',
    borderRadius: '6px',
    padding: '12px',
    border: '1px solid #313244',
  },
  difficultyHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '12px',
  },
  difficultyName: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  },
  difficultyNameInput: {
    padding: '4px 8px',
    backgroundColor: '#313244',
    border: '1px solid #45475a',
    borderRadius: '4px',
    color: '#cdd6f4',
    fontSize: '13px',
    fontWeight: 500,
    width: '120px',
  },
  difficultyActions: {
    display: 'flex',
    gap: '4px',
  },
  iconButton: {
    padding: '4px 8px',
    backgroundColor: 'transparent',
    border: 'none',
    borderRadius: '4px',
    color: '#6c7086',
    cursor: 'pointer',
    fontSize: '12px',
    transition: 'color 0.15s, background-color 0.15s',
  },
  difficultyStats: {
    display: 'grid',
    gridTemplateColumns: 'repeat(2, 1fr)',
    gap: '8px',
  },
  statField: {
    display: 'flex',
    flexDirection: 'column',
    gap: '2px',
  },
  statLabel: {
    fontSize: '11px',
    color: '#6c7086',
  },
  statInput: {
    padding: '4px 8px',
    backgroundColor: '#313244',
    border: '1px solid #45475a',
    borderRadius: '4px',
    color: '#cdd6f4',
    fontSize: '12px',
    width: '100%',
    boxSizing: 'border-box',
  },
  addButton: {
    padding: '8px 16px',
    backgroundColor: '#313244',
    border: '1px solid #45475a',
    borderRadius: '4px',
    color: '#a6adc8',
    fontSize: '13px',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '8px',
    transition: 'background-color 0.15s',
  },
  platformList: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '8px',
  },
  platformChip: {
    padding: '6px 12px',
    backgroundColor: '#313244',
    border: '1px solid #45475a',
    borderRadius: '4px',
    color: '#a6adc8',
    fontSize: '12px',
    cursor: 'pointer',
    transition: 'background-color 0.15s, border-color 0.15s',
  },
  platformChipActive: {
    backgroundColor: '#89b4fa',
    borderColor: '#89b4fa',
    color: '#1e1e2e',
  },
  hint: {
    fontSize: '11px',
    color: '#6c7086',
    marginTop: '2px',
  },
}

function Toggle({
  checked,
  onChange,
}: {
  checked: boolean
  onChange: (checked: boolean) => void
}) {
  return (
    <div
      style={{ ...styles.toggle, ...(checked ? styles.toggleActive : {}) }}
      onClick={() => onChange(!checked)}
    >
      <div style={{ ...styles.toggleKnob, ...(checked ? styles.toggleKnobActive : {}) }} />
    </div>
  )
}

export function GameSettingsPanel({ projectId, onSettingsChange }: GameSettingsPanelProps) {
  const [gameSettings, setGameSettings] = useState<GameSettings>(createDefaultGameSettings())
  const [exportSettings, setExportSettings] = useState<ExportSettings>(createDefaultExportSettings())

  useEffect(() => {
    if (projectId) {
      setGameSettings(SettingsService.getProjectSettings(projectId))
    } else {
      setGameSettings(SettingsService.getGameSettings())
    }
    setExportSettings(SettingsService.getExportSettings())
  }, [projectId])

  const updateGameSetting = <K extends keyof GameSettings>(key: K, value: GameSettings[K]) => {
    const updated = { ...gameSettings, [key]: value }
    setGameSettings(updated)
    if (projectId) {
      SettingsService.updateProjectSettings(projectId, { [key]: value })
    } else {
      SettingsService.updateGameSettings({ [key]: value })
    }
    onSettingsChange?.(updated)
  }

  const updateExportSetting = <K extends keyof ExportSettings>(key: K, value: ExportSettings[K]) => {
    setExportSettings((prev) => ({ ...prev, [key]: value }))
    SettingsService.updateExportSettings({ [key]: value })
  }

  const updateDifficulty = (index: number, updates: Partial<DifficultyLevel>) => {
    const newDifficulties = [...gameSettings.difficulties]
    newDifficulties[index] = { ...newDifficulties[index], ...updates }
    updateGameSetting('difficulties', newDifficulties)
  }

  const addDifficulty = () => {
    const newDifficulty: DifficultyLevel = {
      id: `custom-${Date.now()}`,
      name: 'Custom',
      bulletSpeedMultiplier: 1,
      enemyHealthMultiplier: 1,
      scoreMultiplier: 1,
      bulletDensityMultiplier: 1,
    }
    updateGameSetting('difficulties', [...gameSettings.difficulties, newDifficulty])
  }

  const removeDifficulty = (index: number) => {
    const newDifficulties = gameSettings.difficulties.filter((_, i) => i !== index)
    updateGameSetting('difficulties', newDifficulties)
    // Update default difficulty if needed
    if (gameSettings.defaultDifficulty === gameSettings.difficulties[index]?.id) {
      updateGameSetting('defaultDifficulty', newDifficulties[0]?.id || 'normal')
    }
  }

  const togglePlatform = (platform: ExportPlatform) => {
    const current = exportSettings.platforms
    const newPlatforms = current.includes(platform)
      ? current.filter((p) => p !== platform)
      : [...current, platform]
    updateExportSetting('platforms', newPlatforms)
  }

  const platforms: { id: ExportPlatform; label: string }[] = [
    { id: 'windows', label: 'Windows' },
    { id: 'mac', label: 'macOS' },
    { id: 'linux', label: 'Linux' },
    { id: 'web', label: 'Web' },
  ]

  return (
    <div style={styles.container}>
      {/* Basic Game Settings */}
      <div style={styles.section}>
        <div style={styles.sectionTitle}>Game Information</div>

        <div style={styles.fieldRow}>
          <span style={styles.label}>Game Title</span>
          <input
            type="text"
            style={{ ...styles.input, ...styles.inputWide }}
            value={gameSettings.title}
            onChange={(e) => updateGameSetting('title', e.target.value)}
          />
        </div>

        <div style={styles.fieldRow}>
          <span style={styles.label}>Resolution</span>
          <div style={styles.resolutionRow}>
            <input
              type="number"
              style={{ ...styles.input, ...styles.resolutionInput }}
              value={gameSettings.width}
              onChange={(e) => updateGameSetting('width', parseInt(e.target.value) || 480)}
              min={240}
              max={1920}
            />
            <span style={styles.resolutionX}>x</span>
            <input
              type="number"
              style={{ ...styles.input, ...styles.resolutionInput }}
              value={gameSettings.height}
              onChange={(e) => updateGameSetting('height', parseInt(e.target.value) || 640)}
              min={320}
              max={1080}
            />
          </div>
        </div>

        <div style={styles.fieldRow}>
          <span style={styles.label}>Target FPS</span>
          <select
            style={styles.select}
            value={gameSettings.targetFps}
            onChange={(e) => updateGameSetting('targetFps', parseInt(e.target.value))}
          >
            <option value={30}>30 FPS</option>
            <option value={60}>60 FPS</option>
            <option value={120}>120 FPS</option>
          </select>
        </div>

        <div style={styles.fieldRow}>
          <span style={styles.label}>Fullscreen</span>
          <Toggle
            checked={gameSettings.fullscreen}
            onChange={(checked) => updateGameSetting('fullscreen', checked)}
          />
        </div>

        <div style={styles.fieldRow}>
          <span style={styles.label}>VSync</span>
          <Toggle
            checked={gameSettings.vsync}
            onChange={(checked) => updateGameSetting('vsync', checked)}
          />
        </div>
      </div>

      {/* Gameplay Settings */}
      <div style={styles.section}>
        <div style={styles.sectionTitle}>Gameplay</div>

        <div style={styles.fieldRow}>
          <span style={styles.label}>Starting Lives</span>
          <input
            type="number"
            style={styles.input}
            value={gameSettings.startingLives}
            onChange={(e) => updateGameSetting('startingLives', parseInt(e.target.value) || 3)}
            min={1}
            max={9}
          />
        </div>

        <div style={styles.fieldRow}>
          <span style={styles.label}>Continues</span>
          <input
            type="number"
            style={styles.input}
            value={gameSettings.continues}
            onChange={(e) => updateGameSetting('continues', parseInt(e.target.value) || 3)}
            min={0}
            max={9}
          />
        </div>

        <div style={styles.fieldRow}>
          <span style={styles.label}>Default Difficulty</span>
          <select
            style={styles.select}
            value={gameSettings.defaultDifficulty}
            onChange={(e) => updateGameSetting('defaultDifficulty', e.target.value)}
          >
            {gameSettings.difficulties.map((diff) => (
              <option key={diff.id} value={diff.id}>
                {diff.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Difficulty Levels */}
      <div style={styles.section}>
        <div style={styles.sectionTitle}>Difficulty Levels</div>
        <div style={styles.difficultyList}>
          {gameSettings.difficulties.map((difficulty, index) => (
            <div key={difficulty.id} style={styles.difficultyCard}>
              <div style={styles.difficultyHeader}>
                <div style={styles.difficultyName}>
                  <input
                    type="text"
                    style={styles.difficultyNameInput}
                    value={difficulty.name}
                    onChange={(e) => updateDifficulty(index, { name: e.target.value })}
                  />
                </div>
                <div style={styles.difficultyActions}>
                  <button
                    style={styles.iconButton}
                    onClick={() => removeDifficulty(index)}
                    title="Remove difficulty"
                  >
                    &#10005;
                  </button>
                </div>
              </div>
              <div style={styles.difficultyStats}>
                <div style={styles.statField}>
                  <span style={styles.statLabel}>Bullet Speed</span>
                  <input
                    type="number"
                    style={styles.statInput}
                    value={difficulty.bulletSpeedMultiplier}
                    onChange={(e) =>
                      updateDifficulty(index, {
                        bulletSpeedMultiplier: parseFloat(e.target.value) || 1,
                      })
                    }
                    step={0.1}
                    min={0.1}
                    max={3}
                  />
                </div>
                <div style={styles.statField}>
                  <span style={styles.statLabel}>Enemy Health</span>
                  <input
                    type="number"
                    style={styles.statInput}
                    value={difficulty.enemyHealthMultiplier}
                    onChange={(e) =>
                      updateDifficulty(index, {
                        enemyHealthMultiplier: parseFloat(e.target.value) || 1,
                      })
                    }
                    step={0.1}
                    min={0.1}
                    max={3}
                  />
                </div>
                <div style={styles.statField}>
                  <span style={styles.statLabel}>Score</span>
                  <input
                    type="number"
                    style={styles.statInput}
                    value={difficulty.scoreMultiplier}
                    onChange={(e) =>
                      updateDifficulty(index, {
                        scoreMultiplier: parseFloat(e.target.value) || 1,
                      })
                    }
                    step={0.1}
                    min={0.1}
                    max={3}
                  />
                </div>
                <div style={styles.statField}>
                  <span style={styles.statLabel}>Bullet Density</span>
                  <input
                    type="number"
                    style={styles.statInput}
                    value={difficulty.bulletDensityMultiplier}
                    onChange={(e) =>
                      updateDifficulty(index, {
                        bulletDensityMultiplier: parseFloat(e.target.value) || 1,
                      })
                    }
                    step={0.1}
                    min={0.1}
                    max={3}
                  />
                </div>
              </div>
            </div>
          ))}
          <button style={styles.addButton} onClick={addDifficulty}>
            + Add Difficulty
          </button>
        </div>
      </div>

      {/* Export Settings */}
      <div style={styles.section}>
        <div style={styles.sectionTitle}>Export Settings</div>

        <div style={styles.fieldRow}>
          <span style={styles.label}>Output Directory</span>
          <input
            type="text"
            style={{ ...styles.input, ...styles.inputWide }}
            value={exportSettings.outputDir}
            onChange={(e) => updateExportSetting('outputDir', e.target.value)}
          />
        </div>

        <div style={styles.fieldRow}>
          <span style={styles.label}>Include Debug Symbols</span>
          <Toggle
            checked={exportSettings.includeDebug}
            onChange={(checked) => updateExportSetting('includeDebug', checked)}
          />
        </div>

        <div style={styles.fieldRow}>
          <span style={styles.label}>Compress Assets</span>
          <Toggle
            checked={exportSettings.compressAssets}
            onChange={(checked) => updateExportSetting('compressAssets', checked)}
          />
        </div>

        <div style={styles.field}>
          <span style={styles.label}>Target Platforms</span>
          <div style={styles.platformList}>
            {platforms.map((platform) => (
              <div
                key={platform.id}
                style={{
                  ...styles.platformChip,
                  ...(exportSettings.platforms.includes(platform.id)
                    ? styles.platformChipActive
                    : {}),
                }}
                onClick={() => togglePlatform(platform.id)}
              >
                {platform.label}
              </div>
            ))}
          </div>
          <span style={styles.hint}>Select one or more platforms for export</span>
        </div>
      </div>
    </div>
  )
}

export default GameSettingsPanel
