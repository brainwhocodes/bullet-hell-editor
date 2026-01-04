/**
 * Settings type definitions.
 *
 * Defines interfaces for application and project settings.
 *
 * @module types/settings
 */

/**
 * Theme options.
 */
export type ThemeMode = 'dark' | 'light' | 'system'

/**
 * Editor layout options.
 */
export type EditorLayout = 'default' | 'compact' | 'wide'

/**
 * Autosave interval options (in seconds).
 */
export type AutosaveInterval = 0 | 30 | 60 | 120 | 300

/**
 * Language options.
 */
export type Language = 'en' | 'ja' | 'zh' | 'ko' | 'es' | 'fr' | 'de'

/**
 * Keybinding preset.
 */
export type KeybindingPreset = 'default' | 'vim' | 'emacs' | 'custom'

/**
 * Application settings.
 */
export interface AppSettings {
  /** Theme mode */
  theme: ThemeMode
  /** UI scale factor (0.8 to 1.5) */
  uiScale: number
  /** Editor layout */
  layout: EditorLayout
  /** Language */
  language: Language
  /** Show welcome screen on startup */
  showWelcome: boolean
  /** Check for updates automatically */
  checkUpdates: boolean
  /** Send anonymous usage statistics */
  sendAnalytics: boolean
}

/**
 * Creates default app settings.
 */
export function createDefaultAppSettings(): AppSettings {
  return {
    theme: 'dark',
    uiScale: 1,
    layout: 'default',
    language: 'en',
    showWelcome: true,
    checkUpdates: true,
    sendAnalytics: false,
  }
}

/**
 * Editor settings.
 */
export interface EditorSettings {
  /** Autosave interval in seconds (0 = disabled) */
  autosaveInterval: AutosaveInterval
  /** Show grid in editors */
  showGrid: boolean
  /** Grid size in pixels */
  gridSize: number
  /** Snap to grid */
  snapToGrid: boolean
  /** Show rulers */
  showRulers: boolean
  /** Undo history limit */
  undoLimit: number
  /** Confirm before deleting */
  confirmDelete: boolean
  /** Show tooltips */
  showTooltips: boolean
  /** Animation preview speed */
  previewSpeed: number
  /** Default zoom level */
  defaultZoom: number
}

/**
 * Creates default editor settings.
 */
export function createDefaultEditorSettings(): EditorSettings {
  return {
    autosaveInterval: 60,
    showGrid: true,
    gridSize: 16,
    snapToGrid: true,
    showRulers: false,
    undoLimit: 100,
    confirmDelete: true,
    showTooltips: true,
    previewSpeed: 1,
    defaultZoom: 1,
  }
}

/**
 * Keybinding definition.
 */
export interface Keybinding {
  /** Action identifier */
  action: string
  /** Display name */
  label: string
  /** Key combination */
  keys: string
  /** Category */
  category: string
}

/**
 * Keyboard settings.
 */
export interface KeyboardSettings {
  /** Keybinding preset */
  preset: KeybindingPreset
  /** Custom keybindings (action -> keys) */
  customBindings: Record<string, string>
}

/**
 * Creates default keyboard settings.
 */
export function createDefaultKeyboardSettings(): KeyboardSettings {
  return {
    preset: 'default',
    customBindings: {},
  }
}

/**
 * Audio settings.
 */
export interface AudioSettings {
  /** Master volume (0-1) */
  masterVolume: number
  /** SFX volume (0-1) */
  sfxVolume: number
  /** Music volume (0-1) */
  musicVolume: number
  /** Mute all audio */
  muted: boolean
  /** Audio device ID */
  outputDevice: string
}

/**
 * Creates default audio settings.
 */
export function createDefaultAudioSettings(): AudioSettings {
  return {
    masterVolume: 1,
    sfxVolume: 1,
    musicVolume: 0.7,
    muted: false,
    outputDevice: 'default',
  }
}

/**
 * Preview settings.
 */
export interface PreviewSettings {
  /** Show hitboxes by default */
  showHitboxes: boolean
  /** Show FPS counter */
  showFps: boolean
  /** Show entity count */
  showEntityCount: boolean
  /** Default invincible mode */
  defaultInvincible: boolean
  /** Default playback speed */
  defaultSpeed: number
  /** Background color */
  backgroundColor: string
}

/**
 * Creates default preview settings.
 */
export function createDefaultPreviewSettings(): PreviewSettings {
  return {
    showHitboxes: false,
    showFps: true,
    showEntityCount: true,
    defaultInvincible: false,
    defaultSpeed: 1,
    backgroundColor: '#11111b',
  }
}

/**
 * Project game settings.
 */
export interface GameSettings {
  /** Game title */
  title: string
  /** Game resolution width */
  width: number
  /** Game resolution height */
  height: number
  /** Target frame rate */
  targetFps: number
  /** Enable fullscreen */
  fullscreen: boolean
  /** Enable vsync */
  vsync: boolean
  /** Player starting lives */
  startingLives: number
  /** Initial continues */
  continues: number
  /** Difficulty levels available */
  difficulties: DifficultyLevel[]
  /** Default difficulty */
  defaultDifficulty: string
}

/**
 * Difficulty level definition.
 */
export interface DifficultyLevel {
  /** Difficulty ID */
  id: string
  /** Display name */
  name: string
  /** Bullet speed multiplier */
  bulletSpeedMultiplier: number
  /** Enemy health multiplier */
  enemyHealthMultiplier: number
  /** Score multiplier */
  scoreMultiplier: number
  /** Bullet density multiplier */
  bulletDensityMultiplier: number
}

/**
 * Creates default difficulty levels.
 */
export function createDefaultDifficulties(): DifficultyLevel[] {
  return [
    {
      id: 'easy',
      name: 'Easy',
      bulletSpeedMultiplier: 0.7,
      enemyHealthMultiplier: 0.7,
      scoreMultiplier: 0.5,
      bulletDensityMultiplier: 0.6,
    },
    {
      id: 'normal',
      name: 'Normal',
      bulletSpeedMultiplier: 1,
      enemyHealthMultiplier: 1,
      scoreMultiplier: 1,
      bulletDensityMultiplier: 1,
    },
    {
      id: 'hard',
      name: 'Hard',
      bulletSpeedMultiplier: 1.2,
      enemyHealthMultiplier: 1.3,
      scoreMultiplier: 1.5,
      bulletDensityMultiplier: 1.3,
    },
    {
      id: 'lunatic',
      name: 'Lunatic',
      bulletSpeedMultiplier: 1.5,
      enemyHealthMultiplier: 1.6,
      scoreMultiplier: 2,
      bulletDensityMultiplier: 1.8,
    },
  ]
}

/**
 * Creates default game settings.
 */
export function createDefaultGameSettings(): GameSettings {
  return {
    title: 'Untitled Game',
    width: 480,
    height: 640,
    targetFps: 60,
    fullscreen: false,
    vsync: true,
    startingLives: 3,
    continues: 3,
    difficulties: createDefaultDifficulties(),
    defaultDifficulty: 'normal',
  }
}

/**
 * Export settings.
 */
export interface ExportSettings {
  /** Output directory */
  outputDir: string
  /** Include debug symbols */
  includeDebug: boolean
  /** Compress assets */
  compressAssets: boolean
  /** Target platforms */
  platforms: ExportPlatform[]
}

/**
 * Export platform options.
 */
export type ExportPlatform = 'windows' | 'mac' | 'linux' | 'web'

/**
 * Creates default export settings.
 */
export function createDefaultExportSettings(): ExportSettings {
  return {
    outputDir: './build',
    includeDebug: false,
    compressAssets: true,
    platforms: ['windows'],
  }
}

/**
 * Complete settings object.
 */
export interface Settings {
  app: AppSettings
  editor: EditorSettings
  keyboard: KeyboardSettings
  audio: AudioSettings
  preview: PreviewSettings
  game: GameSettings
  export: ExportSettings
}

/**
 * Creates default settings.
 */
export function createDefaultSettings(): Settings {
  return {
    app: createDefaultAppSettings(),
    editor: createDefaultEditorSettings(),
    keyboard: createDefaultKeyboardSettings(),
    audio: createDefaultAudioSettings(),
    preview: createDefaultPreviewSettings(),
    game: createDefaultGameSettings(),
    export: createDefaultExportSettings(),
  }
}

/**
 * Settings category for UI organization.
 */
export type SettingsCategory = 'app' | 'editor' | 'keyboard' | 'audio' | 'preview' | 'game' | 'export'

/**
 * Settings category info for display.
 */
export const SETTINGS_CATEGORIES: Record<SettingsCategory, { label: string; icon: string; description: string }> = {
  app: {
    label: 'Application',
    icon: '⚙️',
    description: 'General application settings',
  },
  editor: {
    label: 'Editor',
    icon: '✏️',
    description: 'Editor behavior and display',
  },
  keyboard: {
    label: 'Keyboard',
    icon: '⌨️',
    description: 'Keyboard shortcuts and bindings',
  },
  audio: {
    label: 'Audio',
    icon: '🔊',
    description: 'Audio playback settings',
  },
  preview: {
    label: 'Preview',
    icon: '🎮',
    description: 'Game preview defaults',
  },
  game: {
    label: 'Game',
    icon: '🎯',
    description: 'Project game settings',
  },
  export: {
    label: 'Export',
    icon: '📦',
    description: 'Build and export options',
  },
}

/**
 * Default keybindings.
 */
export const DEFAULT_KEYBINDINGS: Keybinding[] = [
  // File operations
  { action: 'file.new', label: 'New Project', keys: 'Ctrl+N', category: 'File' },
  { action: 'file.open', label: 'Open Project', keys: 'Ctrl+O', category: 'File' },
  { action: 'file.save', label: 'Save', keys: 'Ctrl+S', category: 'File' },
  { action: 'file.saveAs', label: 'Save As', keys: 'Ctrl+Shift+S', category: 'File' },

  // Edit operations
  { action: 'edit.undo', label: 'Undo', keys: 'Ctrl+Z', category: 'Edit' },
  { action: 'edit.redo', label: 'Redo', keys: 'Ctrl+Shift+Z', category: 'Edit' },
  { action: 'edit.cut', label: 'Cut', keys: 'Ctrl+X', category: 'Edit' },
  { action: 'edit.copy', label: 'Copy', keys: 'Ctrl+C', category: 'Edit' },
  { action: 'edit.paste', label: 'Paste', keys: 'Ctrl+V', category: 'Edit' },
  { action: 'edit.delete', label: 'Delete', keys: 'Delete', category: 'Edit' },
  { action: 'edit.selectAll', label: 'Select All', keys: 'Ctrl+A', category: 'Edit' },
  { action: 'edit.duplicate', label: 'Duplicate', keys: 'Ctrl+D', category: 'Edit' },

  // View operations
  { action: 'view.zoomIn', label: 'Zoom In', keys: 'Ctrl+=', category: 'View' },
  { action: 'view.zoomOut', label: 'Zoom Out', keys: 'Ctrl+-', category: 'View' },
  { action: 'view.resetZoom', label: 'Reset Zoom', keys: 'Ctrl+0', category: 'View' },
  { action: 'view.toggleGrid', label: 'Toggle Grid', keys: 'Ctrl+G', category: 'View' },
  { action: 'view.toggleSidebar', label: 'Toggle Sidebar', keys: 'Ctrl+B', category: 'View' },

  // Preview operations
  { action: 'preview.play', label: 'Play/Pause', keys: 'Space', category: 'Preview' },
  { action: 'preview.stop', label: 'Stop', keys: 'Escape', category: 'Preview' },
  { action: 'preview.reset', label: 'Reset', keys: 'R', category: 'Preview' },
  { action: 'preview.step', label: 'Step Frame', keys: 'F', category: 'Preview' },

  // Navigation
  { action: 'nav.patterns', label: 'Go to Patterns', keys: 'Ctrl+1', category: 'Navigation' },
  { action: 'nav.enemies', label: 'Go to Enemies', keys: 'Ctrl+2', category: 'Navigation' },
  { action: 'nav.bosses', label: 'Go to Bosses', keys: 'Ctrl+3', category: 'Navigation' },
  { action: 'nav.levels', label: 'Go to Levels', keys: 'Ctrl+4', category: 'Navigation' },
  { action: 'nav.preview', label: 'Go to Preview', keys: 'Ctrl+5', category: 'Navigation' },
]
