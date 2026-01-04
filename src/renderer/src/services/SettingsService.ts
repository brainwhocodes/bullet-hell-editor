/**
 * Settings service for managing application and project settings.
 *
 * Provides CRUD operations for settings stored in localStorage.
 *
 * @module services/SettingsService
 */

import type {
  Settings,
  AppSettings,
  EditorSettings,
  KeyboardSettings,
  AudioSettings,
  PreviewSettings,
  GameSettings,
  ExportSettings,
  SettingsCategory,
} from '../types/settings'
import {
  createDefaultSettings,
  createDefaultAppSettings,
  createDefaultEditorSettings,
  createDefaultKeyboardSettings,
  createDefaultAudioSettings,
  createDefaultPreviewSettings,
  createDefaultGameSettings,
  createDefaultExportSettings,
} from '../types/settings'

const STORAGE_KEY = 'bullet-editor-settings'
const PROJECT_SETTINGS_KEY = 'bullet-editor-project-settings'

/**
 * Gets settings from storage.
 */
function getSettingsFromStorage(): Settings {
  try {
    const data = localStorage.getItem(STORAGE_KEY)
    if (data) {
      const parsed = JSON.parse(data)
      // Merge with defaults to ensure all fields exist
      return mergeWithDefaults(parsed)
    }
  } catch {
    console.error('Failed to parse settings from storage')
  }
  return createDefaultSettings()
}

/**
 * Saves settings to storage.
 */
function saveSettingsToStorage(settings: Settings): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(settings))
}

/**
 * Gets project settings from storage.
 */
function getProjectSettingsFromStorage(projectId: string): GameSettings {
  try {
    const data = localStorage.getItem(`${PROJECT_SETTINGS_KEY}-${projectId}`)
    if (data) {
      const parsed = JSON.parse(data)
      return { ...createDefaultGameSettings(), ...parsed }
    }
  } catch {
    console.error('Failed to parse project settings from storage')
  }
  return createDefaultGameSettings()
}

/**
 * Saves project settings to storage.
 */
function saveProjectSettingsToStorage(projectId: string, settings: GameSettings): void {
  localStorage.setItem(`${PROJECT_SETTINGS_KEY}-${projectId}`, JSON.stringify(settings))
}

/**
 * Merges partial settings with defaults.
 */
function mergeWithDefaults(partial: Partial<Settings>): Settings {
  const defaults = createDefaultSettings()
  return {
    app: { ...defaults.app, ...partial.app },
    editor: { ...defaults.editor, ...partial.editor },
    keyboard: { ...defaults.keyboard, ...partial.keyboard },
    audio: { ...defaults.audio, ...partial.audio },
    preview: { ...defaults.preview, ...partial.preview },
    game: { ...defaults.game, ...partial.game },
    export: { ...defaults.export, ...partial.export },
  }
}

/**
 * Settings service for CRUD operations.
 */
export const SettingsService = {
  /**
   * Gets all settings.
   *
   * @returns Complete settings object
   */
  getAll(): Settings {
    return getSettingsFromStorage()
  },

  /**
   * Gets settings for a specific category.
   *
   * @param category - The settings category
   * @returns Category settings
   */
  getCategory<T extends SettingsCategory>(category: T): Settings[T] {
    const settings = getSettingsFromStorage()
    return settings[category]
  },

  /**
   * Gets app settings.
   *
   * @returns App settings
   */
  getAppSettings(): AppSettings {
    return getSettingsFromStorage().app
  },

  /**
   * Gets editor settings.
   *
   * @returns Editor settings
   */
  getEditorSettings(): EditorSettings {
    return getSettingsFromStorage().editor
  },

  /**
   * Gets keyboard settings.
   *
   * @returns Keyboard settings
   */
  getKeyboardSettings(): KeyboardSettings {
    return getSettingsFromStorage().keyboard
  },

  /**
   * Gets audio settings.
   *
   * @returns Audio settings
   */
  getAudioSettings(): AudioSettings {
    return getSettingsFromStorage().audio
  },

  /**
   * Gets preview settings.
   *
   * @returns Preview settings
   */
  getPreviewSettings(): PreviewSettings {
    return getSettingsFromStorage().preview
  },

  /**
   * Gets game settings.
   *
   * @returns Game settings
   */
  getGameSettings(): GameSettings {
    return getSettingsFromStorage().game
  },

  /**
   * Gets export settings.
   *
   * @returns Export settings
   */
  getExportSettings(): ExportSettings {
    return getSettingsFromStorage().export
  },

  /**
   * Updates app settings.
   *
   * @param updates - Partial app settings to update
   * @returns Updated app settings
   */
  updateAppSettings(updates: Partial<AppSettings>): AppSettings {
    const settings = getSettingsFromStorage()
    settings.app = { ...settings.app, ...updates }
    saveSettingsToStorage(settings)
    return settings.app
  },

  /**
   * Updates editor settings.
   *
   * @param updates - Partial editor settings to update
   * @returns Updated editor settings
   */
  updateEditorSettings(updates: Partial<EditorSettings>): EditorSettings {
    const settings = getSettingsFromStorage()
    settings.editor = { ...settings.editor, ...updates }
    saveSettingsToStorage(settings)
    return settings.editor
  },

  /**
   * Updates keyboard settings.
   *
   * @param updates - Partial keyboard settings to update
   * @returns Updated keyboard settings
   */
  updateKeyboardSettings(updates: Partial<KeyboardSettings>): KeyboardSettings {
    const settings = getSettingsFromStorage()
    settings.keyboard = { ...settings.keyboard, ...updates }
    saveSettingsToStorage(settings)
    return settings.keyboard
  },

  /**
   * Updates audio settings.
   *
   * @param updates - Partial audio settings to update
   * @returns Updated audio settings
   */
  updateAudioSettings(updates: Partial<AudioSettings>): AudioSettings {
    const settings = getSettingsFromStorage()
    settings.audio = { ...settings.audio, ...updates }
    saveSettingsToStorage(settings)
    return settings.audio
  },

  /**
   * Updates preview settings.
   *
   * @param updates - Partial preview settings to update
   * @returns Updated preview settings
   */
  updatePreviewSettings(updates: Partial<PreviewSettings>): PreviewSettings {
    const settings = getSettingsFromStorage()
    settings.preview = { ...settings.preview, ...updates }
    saveSettingsToStorage(settings)
    return settings.preview
  },

  /**
   * Updates game settings.
   *
   * @param updates - Partial game settings to update
   * @returns Updated game settings
   */
  updateGameSettings(updates: Partial<GameSettings>): GameSettings {
    const settings = getSettingsFromStorage()
    settings.game = { ...settings.game, ...updates }
    saveSettingsToStorage(settings)
    return settings.game
  },

  /**
   * Updates export settings.
   *
   * @param updates - Partial export settings to update
   * @returns Updated export settings
   */
  updateExportSettings(updates: Partial<ExportSettings>): ExportSettings {
    const settings = getSettingsFromStorage()
    settings.export = { ...settings.export, ...updates }
    saveSettingsToStorage(settings)
    return settings.export
  },

  /**
   * Sets a custom keybinding.
   *
   * @param action - Action identifier
   * @param keys - Key combination
   */
  setKeybinding(action: string, keys: string): void {
    const settings = getSettingsFromStorage()
    settings.keyboard.customBindings[action] = keys
    settings.keyboard.preset = 'custom'
    saveSettingsToStorage(settings)
  },

  /**
   * Removes a custom keybinding.
   *
   * @param action - Action identifier
   */
  removeKeybinding(action: string): void {
    const settings = getSettingsFromStorage()
    delete settings.keyboard.customBindings[action]
    saveSettingsToStorage(settings)
  },

  /**
   * Resets keybindings to default.
   */
  resetKeybindings(): void {
    const settings = getSettingsFromStorage()
    settings.keyboard = createDefaultKeyboardSettings()
    saveSettingsToStorage(settings)
  },

  /**
   * Resets a settings category to defaults.
   *
   * @param category - The category to reset
   */
  resetCategory(category: SettingsCategory): void {
    const settings = getSettingsFromStorage()

    switch (category) {
      case 'app':
        settings.app = createDefaultAppSettings()
        break
      case 'editor':
        settings.editor = createDefaultEditorSettings()
        break
      case 'keyboard':
        settings.keyboard = createDefaultKeyboardSettings()
        break
      case 'audio':
        settings.audio = createDefaultAudioSettings()
        break
      case 'preview':
        settings.preview = createDefaultPreviewSettings()
        break
      case 'game':
        settings.game = createDefaultGameSettings()
        break
      case 'export':
        settings.export = createDefaultExportSettings()
        break
    }

    saveSettingsToStorage(settings)
  },

  /**
   * Resets all settings to defaults.
   */
  resetAll(): void {
    saveSettingsToStorage(createDefaultSettings())
  },

  /**
   * Exports settings as JSON string.
   *
   * @returns JSON string of settings
   */
  exportSettings(): string {
    return JSON.stringify(getSettingsFromStorage(), null, 2)
  },

  /**
   * Imports settings from JSON string.
   *
   * @param json - JSON string of settings
   * @throws Error if JSON is invalid
   */
  importSettings(json: string): void {
    const parsed = JSON.parse(json)
    const merged = mergeWithDefaults(parsed)
    saveSettingsToStorage(merged)
  },

  // ==================== Project Settings ====================

  /**
   * Gets project-specific game settings.
   *
   * @param projectId - The project ID
   * @returns Project game settings
   */
  getProjectSettings(projectId: string): GameSettings {
    return getProjectSettingsFromStorage(projectId)
  },

  /**
   * Updates project-specific game settings.
   *
   * @param projectId - The project ID
   * @param updates - Partial settings to update
   * @returns Updated project settings
   */
  updateProjectSettings(projectId: string, updates: Partial<GameSettings>): GameSettings {
    const current = getProjectSettingsFromStorage(projectId)
    const updated = { ...current, ...updates }
    saveProjectSettingsToStorage(projectId, updated)
    return updated
  },

  /**
   * Resets project settings to defaults.
   *
   * @param projectId - The project ID
   */
  resetProjectSettings(projectId: string): void {
    saveProjectSettingsToStorage(projectId, createDefaultGameSettings())
  },

  /**
   * Deletes project settings.
   *
   * @param projectId - The project ID
   */
  deleteProjectSettings(projectId: string): void {
    localStorage.removeItem(`${PROJECT_SETTINGS_KEY}-${projectId}`)
  },
}

export default SettingsService
