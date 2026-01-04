/**
 * Settings panel component.
 *
 * Provides UI controls for editing various settings categories.
 *
 * @module components/SettingsPanel
 */

import { type CSSProperties } from 'react'
import type {
  AppSettings,
  EditorSettings,
  AudioSettings,
  PreviewSettings,
  ThemeMode,
  EditorLayout,
  AutosaveInterval,
  Language,
} from '../types/settings'

export interface SettingsPanelProps {
  category: 'app' | 'editor' | 'audio' | 'preview'
  appSettings?: AppSettings
  editorSettings?: EditorSettings
  audioSettings?: AudioSettings
  previewSettings?: PreviewSettings
  onAppChange?: (updates: Partial<AppSettings>) => void
  onEditorChange?: (updates: Partial<EditorSettings>) => void
  onAudioChange?: (updates: Partial<AudioSettings>) => void
  onPreviewChange?: (updates: Partial<PreviewSettings>) => void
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
  crust: '#11111b',
}

const styles: Record<string, CSSProperties> = {
  container: {
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
  },
  section: {
    padding: '16px',
    backgroundColor: colors.mantle,
    borderRadius: '8px',
  },
  sectionTitle: {
    fontSize: '13px',
    fontWeight: 600,
    color: colors.text,
    marginBottom: '16px',
  },
  row: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: '12px',
  },
  label: {
    fontSize: '12px',
    color: colors.subtext,
  },
  description: {
    fontSize: '10px',
    color: colors.overlay,
    marginTop: '2px',
  },
  input: {
    width: '200px',
    padding: '8px 12px',
    backgroundColor: colors.surface0,
    border: `1px solid ${colors.surface1}`,
    borderRadius: '6px',
    color: colors.text,
    fontSize: '12px',
  },
  select: {
    width: '200px',
    padding: '8px 12px',
    backgroundColor: colors.surface0,
    border: `1px solid ${colors.surface1}`,
    borderRadius: '6px',
    color: colors.text,
    fontSize: '12px',
    cursor: 'pointer',
  },
  checkbox: {
    width: '18px',
    height: '18px',
    cursor: 'pointer',
    accentColor: colors.blue,
  },
  slider: {
    width: '150px',
    height: '4px',
    appearance: 'none',
    backgroundColor: colors.surface0,
    borderRadius: '2px',
    cursor: 'pointer',
  },
  sliderValue: {
    width: '50px',
    textAlign: 'right',
    fontSize: '12px',
    color: colors.text,
    marginLeft: '8px',
  },
  sliderGroup: {
    display: 'flex',
    alignItems: 'center',
  },
  colorInput: {
    width: '40px',
    height: '30px',
    padding: '2px',
    backgroundColor: colors.surface0,
    border: `1px solid ${colors.surface1}`,
    borderRadius: '4px',
    cursor: 'pointer',
  },
  toggle: {
    position: 'relative',
    width: '44px',
    height: '24px',
    backgroundColor: colors.surface0,
    borderRadius: '12px',
    cursor: 'pointer',
    transition: 'background-color 0.2s ease',
  },
  toggleActive: {
    backgroundColor: colors.blue,
  },
  toggleKnob: {
    position: 'absolute',
    top: '2px',
    left: '2px',
    width: '20px',
    height: '20px',
    backgroundColor: colors.text,
    borderRadius: '50%',
    transition: 'left 0.2s ease',
  },
  toggleKnobActive: {
    left: '22px',
  },
}

const THEME_OPTIONS: { value: ThemeMode; label: string }[] = [
  { value: 'dark', label: 'Dark' },
  { value: 'light', label: 'Light' },
  { value: 'system', label: 'System' },
]

const LAYOUT_OPTIONS: { value: EditorLayout; label: string }[] = [
  { value: 'default', label: 'Default' },
  { value: 'compact', label: 'Compact' },
  { value: 'wide', label: 'Wide' },
]

const LANGUAGE_OPTIONS: { value: Language; label: string }[] = [
  { value: 'en', label: 'English' },
  { value: 'ja', label: '日本語' },
  { value: 'zh', label: '中文' },
  { value: 'ko', label: '한국어' },
  { value: 'es', label: 'Español' },
  { value: 'fr', label: 'Français' },
  { value: 'de', label: 'Deutsch' },
]

const AUTOSAVE_OPTIONS: { value: AutosaveInterval; label: string }[] = [
  { value: 0, label: 'Disabled' },
  { value: 30, label: '30 seconds' },
  { value: 60, label: '1 minute' },
  { value: 120, label: '2 minutes' },
  { value: 300, label: '5 minutes' },
]

interface ToggleProps {
  checked: boolean
  onChange: (checked: boolean) => void
}

function Toggle({ checked, onChange }: ToggleProps) {
  return (
    <div
      style={{
        ...styles.toggle,
        ...(checked ? styles.toggleActive : {}),
      }}
      onClick={() => onChange(!checked)}
    >
      <div
        style={{
          ...styles.toggleKnob,
          ...(checked ? styles.toggleKnobActive : {}),
        }}
      />
    </div>
  )
}

export function SettingsPanel({
  category,
  appSettings,
  editorSettings,
  audioSettings,
  previewSettings,
  onAppChange,
  onEditorChange,
  onAudioChange,
  onPreviewChange,
}: SettingsPanelProps) {
  // App Settings
  if (category === 'app' && appSettings && onAppChange) {
    return (
      <div data-testid="settings-panel-app" style={styles.container}>
        <div style={styles.section}>
          <div style={styles.sectionTitle}>Appearance</div>

          <div style={styles.row}>
            <div>
              <div style={styles.label}>Theme</div>
              <div style={styles.description}>Application color scheme</div>
            </div>
            <select
              value={appSettings.theme}
              onChange={(e) => onAppChange({ theme: e.target.value as ThemeMode })}
              style={styles.select}
            >
              {THEME_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div style={styles.row}>
            <div>
              <div style={styles.label}>UI Scale</div>
              <div style={styles.description}>Interface scaling factor</div>
            </div>
            <div style={styles.sliderGroup}>
              <input
                type="range"
                min="0.8"
                max="1.5"
                step="0.1"
                value={appSettings.uiScale}
                onChange={(e) => onAppChange({ uiScale: parseFloat(e.target.value) })}
                style={styles.slider}
              />
              <span style={styles.sliderValue}>{(appSettings.uiScale * 100).toFixed(0)}%</span>
            </div>
          </div>

          <div style={styles.row}>
            <div>
              <div style={styles.label}>Layout</div>
              <div style={styles.description}>Editor panel arrangement</div>
            </div>
            <select
              value={appSettings.layout}
              onChange={(e) => onAppChange({ layout: e.target.value as EditorLayout })}
              style={styles.select}
            >
              {LAYOUT_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div style={styles.row}>
            <div>
              <div style={styles.label}>Language</div>
              <div style={styles.description}>Interface language</div>
            </div>
            <select
              value={appSettings.language}
              onChange={(e) => onAppChange({ language: e.target.value as Language })}
              style={styles.select}
            >
              {LANGUAGE_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div style={styles.section}>
          <div style={styles.sectionTitle}>Startup</div>

          <div style={styles.row}>
            <div>
              <div style={styles.label}>Show Welcome Screen</div>
              <div style={styles.description}>Display welcome on startup</div>
            </div>
            <Toggle
              checked={appSettings.showWelcome}
              onChange={(checked) => onAppChange({ showWelcome: checked })}
            />
          </div>

          <div style={styles.row}>
            <div>
              <div style={styles.label}>Check for Updates</div>
              <div style={styles.description}>Automatically check for new versions</div>
            </div>
            <Toggle
              checked={appSettings.checkUpdates}
              onChange={(checked) => onAppChange({ checkUpdates: checked })}
            />
          </div>

          <div style={styles.row}>
            <div>
              <div style={styles.label}>Send Analytics</div>
              <div style={styles.description}>Help improve the editor with usage data</div>
            </div>
            <Toggle
              checked={appSettings.sendAnalytics}
              onChange={(checked) => onAppChange({ sendAnalytics: checked })}
            />
          </div>
        </div>
      </div>
    )
  }

  // Editor Settings
  if (category === 'editor' && editorSettings && onEditorChange) {
    return (
      <div data-testid="settings-panel-editor" style={styles.container}>
        <div style={styles.section}>
          <div style={styles.sectionTitle}>Saving</div>

          <div style={styles.row}>
            <div>
              <div style={styles.label}>Autosave</div>
              <div style={styles.description}>Automatic save interval</div>
            </div>
            <select
              value={editorSettings.autosaveInterval}
              onChange={(e) => onEditorChange({ autosaveInterval: parseInt(e.target.value) as AutosaveInterval })}
              style={styles.select}
            >
              {AUTOSAVE_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div style={styles.row}>
            <div>
              <div style={styles.label}>Undo History Limit</div>
              <div style={styles.description}>Maximum undo steps to keep</div>
            </div>
            <input
              type="number"
              value={editorSettings.undoLimit}
              onChange={(e) => onEditorChange({ undoLimit: Math.max(10, parseInt(e.target.value) || 100) })}
              style={{ ...styles.input, width: '100px' }}
              min="10"
              max="1000"
            />
          </div>

          <div style={styles.row}>
            <div>
              <div style={styles.label}>Confirm Delete</div>
              <div style={styles.description}>Ask before deleting items</div>
            </div>
            <Toggle
              checked={editorSettings.confirmDelete}
              onChange={(checked) => onEditorChange({ confirmDelete: checked })}
            />
          </div>
        </div>

        <div style={styles.section}>
          <div style={styles.sectionTitle}>Grid & Snapping</div>

          <div style={styles.row}>
            <div>
              <div style={styles.label}>Show Grid</div>
              <div style={styles.description}>Display grid in editors</div>
            </div>
            <Toggle
              checked={editorSettings.showGrid}
              onChange={(checked) => onEditorChange({ showGrid: checked })}
            />
          </div>

          <div style={styles.row}>
            <div>
              <div style={styles.label}>Grid Size</div>
              <div style={styles.description}>Grid cell size in pixels</div>
            </div>
            <input
              type="number"
              value={editorSettings.gridSize}
              onChange={(e) => onEditorChange({ gridSize: Math.max(8, parseInt(e.target.value) || 16) })}
              style={{ ...styles.input, width: '100px' }}
              min="8"
              max="64"
            />
          </div>

          <div style={styles.row}>
            <div>
              <div style={styles.label}>Snap to Grid</div>
              <div style={styles.description}>Align items to grid</div>
            </div>
            <Toggle
              checked={editorSettings.snapToGrid}
              onChange={(checked) => onEditorChange({ snapToGrid: checked })}
            />
          </div>

          <div style={styles.row}>
            <div>
              <div style={styles.label}>Show Rulers</div>
              <div style={styles.description}>Display measurement rulers</div>
            </div>
            <Toggle
              checked={editorSettings.showRulers}
              onChange={(checked) => onEditorChange({ showRulers: checked })}
            />
          </div>
        </div>

        <div style={styles.section}>
          <div style={styles.sectionTitle}>Display</div>

          <div style={styles.row}>
            <div>
              <div style={styles.label}>Show Tooltips</div>
              <div style={styles.description}>Display helpful tooltips</div>
            </div>
            <Toggle
              checked={editorSettings.showTooltips}
              onChange={(checked) => onEditorChange({ showTooltips: checked })}
            />
          </div>

          <div style={styles.row}>
            <div>
              <div style={styles.label}>Default Zoom</div>
              <div style={styles.description}>Initial zoom level for editors</div>
            </div>
            <div style={styles.sliderGroup}>
              <input
                type="range"
                min="0.5"
                max="2"
                step="0.25"
                value={editorSettings.defaultZoom}
                onChange={(e) => onEditorChange({ defaultZoom: parseFloat(e.target.value) })}
                style={styles.slider}
              />
              <span style={styles.sliderValue}>{(editorSettings.defaultZoom * 100).toFixed(0)}%</span>
            </div>
          </div>
        </div>
      </div>
    )
  }

  // Audio Settings
  if (category === 'audio' && audioSettings && onAudioChange) {
    return (
      <div data-testid="settings-panel-audio" style={styles.container}>
        <div style={styles.section}>
          <div style={styles.sectionTitle}>Volume</div>

          <div style={styles.row}>
            <div>
              <div style={styles.label}>Master Volume</div>
              <div style={styles.description}>Overall audio level</div>
            </div>
            <div style={styles.sliderGroup}>
              <input
                type="range"
                min="0"
                max="1"
                step="0.05"
                value={audioSettings.masterVolume}
                onChange={(e) => onAudioChange({ masterVolume: parseFloat(e.target.value) })}
                style={styles.slider}
              />
              <span style={styles.sliderValue}>{Math.round(audioSettings.masterVolume * 100)}%</span>
            </div>
          </div>

          <div style={styles.row}>
            <div>
              <div style={styles.label}>SFX Volume</div>
              <div style={styles.description}>Sound effects level</div>
            </div>
            <div style={styles.sliderGroup}>
              <input
                type="range"
                min="0"
                max="1"
                step="0.05"
                value={audioSettings.sfxVolume}
                onChange={(e) => onAudioChange({ sfxVolume: parseFloat(e.target.value) })}
                style={styles.slider}
              />
              <span style={styles.sliderValue}>{Math.round(audioSettings.sfxVolume * 100)}%</span>
            </div>
          </div>

          <div style={styles.row}>
            <div>
              <div style={styles.label}>Music Volume</div>
              <div style={styles.description}>Background music level</div>
            </div>
            <div style={styles.sliderGroup}>
              <input
                type="range"
                min="0"
                max="1"
                step="0.05"
                value={audioSettings.musicVolume}
                onChange={(e) => onAudioChange({ musicVolume: parseFloat(e.target.value) })}
                style={styles.slider}
              />
              <span style={styles.sliderValue}>{Math.round(audioSettings.musicVolume * 100)}%</span>
            </div>
          </div>

          <div style={styles.row}>
            <div>
              <div style={styles.label}>Mute All</div>
              <div style={styles.description}>Disable all audio</div>
            </div>
            <Toggle
              checked={audioSettings.muted}
              onChange={(checked) => onAudioChange({ muted: checked })}
            />
          </div>
        </div>
      </div>
    )
  }

  // Preview Settings
  if (category === 'preview' && previewSettings && onPreviewChange) {
    return (
      <div data-testid="settings-panel-preview" style={styles.container}>
        <div style={styles.section}>
          <div style={styles.sectionTitle}>Debug Defaults</div>

          <div style={styles.row}>
            <div>
              <div style={styles.label}>Show Hitboxes</div>
              <div style={styles.description}>Display collision bounds by default</div>
            </div>
            <Toggle
              checked={previewSettings.showHitboxes}
              onChange={(checked) => onPreviewChange({ showHitboxes: checked })}
            />
          </div>

          <div style={styles.row}>
            <div>
              <div style={styles.label}>Show FPS</div>
              <div style={styles.description}>Display frame rate counter</div>
            </div>
            <Toggle
              checked={previewSettings.showFps}
              onChange={(checked) => onPreviewChange({ showFps: checked })}
            />
          </div>

          <div style={styles.row}>
            <div>
              <div style={styles.label}>Show Entity Count</div>
              <div style={styles.description}>Display bullet/enemy counts</div>
            </div>
            <Toggle
              checked={previewSettings.showEntityCount}
              onChange={(checked) => onPreviewChange({ showEntityCount: checked })}
            />
          </div>

          <div style={styles.row}>
            <div>
              <div style={styles.label}>Default Invincible</div>
              <div style={styles.description}>Start in invincible mode</div>
            </div>
            <Toggle
              checked={previewSettings.defaultInvincible}
              onChange={(checked) => onPreviewChange({ defaultInvincible: checked })}
            />
          </div>
        </div>

        <div style={styles.section}>
          <div style={styles.sectionTitle}>Playback</div>

          <div style={styles.row}>
            <div>
              <div style={styles.label}>Default Speed</div>
              <div style={styles.description}>Initial playback speed</div>
            </div>
            <div style={styles.sliderGroup}>
              <input
                type="range"
                min="0.25"
                max="2"
                step="0.25"
                value={previewSettings.defaultSpeed}
                onChange={(e) => onPreviewChange({ defaultSpeed: parseFloat(e.target.value) })}
                style={styles.slider}
              />
              <span style={styles.sliderValue}>{previewSettings.defaultSpeed}x</span>
            </div>
          </div>

          <div style={styles.row}>
            <div>
              <div style={styles.label}>Background Color</div>
              <div style={styles.description}>Preview area background</div>
            </div>
            <input
              type="color"
              value={previewSettings.backgroundColor}
              onChange={(e) => onPreviewChange({ backgroundColor: e.target.value })}
              style={styles.colorInput}
            />
          </div>
        </div>
      </div>
    )
  }

  return null
}

export default SettingsPanel
