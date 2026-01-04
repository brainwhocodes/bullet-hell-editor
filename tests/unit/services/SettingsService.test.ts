/**
 * Settings service unit tests.
 *
 * @module tests/unit/services/SettingsService
 */

import { describe, it, expect, beforeEach, afterEach } from 'vitest'
import { SettingsService } from '../../../src/renderer/src/services/SettingsService'
import {
  createDefaultSettings,
  createDefaultAppSettings,
  createDefaultEditorSettings,
  createDefaultKeyboardSettings,
  createDefaultAudioSettings,
  createDefaultPreviewSettings,
  createDefaultGameSettings,
  createDefaultExportSettings,
} from '../../../src/renderer/src/types/settings'

describe('SettingsService', () => {
  beforeEach(() => {
    // Clear localStorage before each test
    localStorage.clear()
  })

  afterEach(() => {
    localStorage.clear()
  })

  describe('getAll', () => {
    it('should return default settings when storage is empty', () => {
      const settings = SettingsService.getAll()
      expect(settings).toEqual(createDefaultSettings())
    })

    it('should return stored settings', () => {
      const customSettings = createDefaultSettings()
      customSettings.app.theme = 'light'
      localStorage.setItem('bullet-editor-settings', JSON.stringify(customSettings))

      const settings = SettingsService.getAll()
      expect(settings.app.theme).toBe('light')
    })

    it('should merge partial settings with defaults', () => {
      localStorage.setItem('bullet-editor-settings', JSON.stringify({ app: { theme: 'light' } }))

      const settings = SettingsService.getAll()
      expect(settings.app.theme).toBe('light')
      expect(settings.app.uiScale).toBe(1) // Default value
      expect(settings.editor).toEqual(createDefaultEditorSettings())
    })

    it('should handle invalid JSON gracefully', () => {
      localStorage.setItem('bullet-editor-settings', 'invalid json')

      const settings = SettingsService.getAll()
      expect(settings).toEqual(createDefaultSettings())
    })
  })

  describe('getCategory', () => {
    it('should return app settings', () => {
      const appSettings = SettingsService.getCategory('app')
      expect(appSettings).toEqual(createDefaultAppSettings())
    })

    it('should return editor settings', () => {
      const editorSettings = SettingsService.getCategory('editor')
      expect(editorSettings).toEqual(createDefaultEditorSettings())
    })

    it('should return keyboard settings', () => {
      const keyboardSettings = SettingsService.getCategory('keyboard')
      expect(keyboardSettings).toEqual(createDefaultKeyboardSettings())
    })

    it('should return audio settings', () => {
      const audioSettings = SettingsService.getCategory('audio')
      expect(audioSettings).toEqual(createDefaultAudioSettings())
    })

    it('should return preview settings', () => {
      const previewSettings = SettingsService.getCategory('preview')
      expect(previewSettings).toEqual(createDefaultPreviewSettings())
    })

    it('should return game settings', () => {
      const gameSettings = SettingsService.getCategory('game')
      expect(gameSettings).toEqual(createDefaultGameSettings())
    })

    it('should return export settings', () => {
      const exportSettings = SettingsService.getCategory('export')
      expect(exportSettings).toEqual(createDefaultExportSettings())
    })
  })

  describe('getAppSettings', () => {
    it('should return default app settings', () => {
      const settings = SettingsService.getAppSettings()
      expect(settings.theme).toBe('dark')
      expect(settings.uiScale).toBe(1)
      expect(settings.layout).toBe('default')
      expect(settings.language).toBe('en')
    })

    it('should return stored app settings', () => {
      const customSettings = createDefaultSettings()
      customSettings.app.theme = 'system'
      customSettings.app.uiScale = 1.2
      localStorage.setItem('bullet-editor-settings', JSON.stringify(customSettings))

      const settings = SettingsService.getAppSettings()
      expect(settings.theme).toBe('system')
      expect(settings.uiScale).toBe(1.2)
    })
  })

  describe('getEditorSettings', () => {
    it('should return default editor settings', () => {
      const settings = SettingsService.getEditorSettings()
      expect(settings.autosaveInterval).toBe(60)
      expect(settings.showGrid).toBe(true)
      expect(settings.gridSize).toBe(16)
      expect(settings.snapToGrid).toBe(true)
    })

    it('should return stored editor settings', () => {
      const customSettings = createDefaultSettings()
      customSettings.editor.gridSize = 32
      customSettings.editor.snapToGrid = false
      localStorage.setItem('bullet-editor-settings', JSON.stringify(customSettings))

      const settings = SettingsService.getEditorSettings()
      expect(settings.gridSize).toBe(32)
      expect(settings.snapToGrid).toBe(false)
    })
  })

  describe('getKeyboardSettings', () => {
    it('should return default keyboard settings', () => {
      const settings = SettingsService.getKeyboardSettings()
      expect(settings.preset).toBe('default')
      expect(settings.customBindings).toEqual({})
    })
  })

  describe('getAudioSettings', () => {
    it('should return default audio settings', () => {
      const settings = SettingsService.getAudioSettings()
      expect(settings.masterVolume).toBe(1)
      expect(settings.sfxVolume).toBe(1)
      expect(settings.musicVolume).toBe(0.7)
      expect(settings.muted).toBe(false)
    })
  })

  describe('getPreviewSettings', () => {
    it('should return default preview settings', () => {
      const settings = SettingsService.getPreviewSettings()
      expect(settings.showHitboxes).toBe(false)
      expect(settings.showFps).toBe(true)
      expect(settings.showEntityCount).toBe(true)
      expect(settings.defaultInvincible).toBe(false)
    })
  })

  describe('getGameSettings', () => {
    it('should return default game settings', () => {
      const settings = SettingsService.getGameSettings()
      expect(settings.title).toBe('Untitled Game')
      expect(settings.width).toBe(480)
      expect(settings.height).toBe(640)
      expect(settings.targetFps).toBe(60)
      expect(settings.difficulties).toHaveLength(4)
    })
  })

  describe('getExportSettings', () => {
    it('should return default export settings', () => {
      const settings = SettingsService.getExportSettings()
      expect(settings.outputDir).toBe('./build')
      expect(settings.includeDebug).toBe(false)
      expect(settings.compressAssets).toBe(true)
      expect(settings.platforms).toEqual(['windows'])
    })
  })

  describe('updateAppSettings', () => {
    it('should update app settings', () => {
      const result = SettingsService.updateAppSettings({ theme: 'light' })

      expect(result.theme).toBe('light')
      expect(result.uiScale).toBe(1) // Other settings preserved
    })

    it('should persist changes to storage', () => {
      SettingsService.updateAppSettings({ language: 'ja' })

      const storedData = localStorage.getItem('bullet-editor-settings')
      expect(storedData).not.toBeNull()
      const stored = JSON.parse(storedData!)
      expect(stored.app.language).toBe('ja')
    })

    it('should return updated settings', () => {
      const result = SettingsService.updateAppSettings({
        theme: 'system',
        uiScale: 1.5,
      })

      expect(result.theme).toBe('system')
      expect(result.uiScale).toBe(1.5)
    })
  })

  describe('updateEditorSettings', () => {
    it('should update editor settings', () => {
      const result = SettingsService.updateEditorSettings({ gridSize: 24 })

      expect(result.gridSize).toBe(24)
      expect(result.showGrid).toBe(true) // Other settings preserved
    })

    it('should persist changes to storage', () => {
      SettingsService.updateEditorSettings({ autosaveInterval: 120 })

      const storedData = localStorage.getItem('bullet-editor-settings')
      expect(storedData).not.toBeNull()
      const stored = JSON.parse(storedData!)
      expect(stored.editor.autosaveInterval).toBe(120)
    })
  })

  describe('updateKeyboardSettings', () => {
    it('should update keyboard settings', () => {
      const result = SettingsService.updateKeyboardSettings({ preset: 'vim' })

      expect(result.preset).toBe('vim')
    })
  })

  describe('updateAudioSettings', () => {
    it('should update audio settings', () => {
      const result = SettingsService.updateAudioSettings({ masterVolume: 0.8 })

      expect(result.masterVolume).toBe(0.8)
      expect(result.sfxVolume).toBe(1) // Other settings preserved
    })

    it('should update muted state', () => {
      const result = SettingsService.updateAudioSettings({ muted: true })

      expect(result.muted).toBe(true)
    })
  })

  describe('updatePreviewSettings', () => {
    it('should update preview settings', () => {
      const result = SettingsService.updatePreviewSettings({ showHitboxes: true })

      expect(result.showHitboxes).toBe(true)
      expect(result.showFps).toBe(true) // Other settings preserved
    })
  })

  describe('updateGameSettings', () => {
    it('should update game settings', () => {
      const result = SettingsService.updateGameSettings({ title: 'My Game' })

      expect(result.title).toBe('My Game')
      expect(result.width).toBe(480) // Other settings preserved
    })

    it('should update resolution', () => {
      const result = SettingsService.updateGameSettings({
        width: 1920,
        height: 1080,
      })

      expect(result.width).toBe(1920)
      expect(result.height).toBe(1080)
    })
  })

  describe('updateExportSettings', () => {
    it('should update export settings', () => {
      const result = SettingsService.updateExportSettings({
        platforms: ['windows', 'mac', 'linux'],
      })

      expect(result.platforms).toEqual(['windows', 'mac', 'linux'])
    })
  })

  describe('setKeybinding', () => {
    it('should set a custom keybinding', () => {
      SettingsService.setKeybinding('file.save', 'Ctrl+Alt+S')

      const settings = SettingsService.getKeyboardSettings()
      expect(settings.customBindings['file.save']).toBe('Ctrl+Alt+S')
    })

    it('should set preset to custom', () => {
      SettingsService.setKeybinding('file.open', 'Ctrl+Shift+O')

      const settings = SettingsService.getKeyboardSettings()
      expect(settings.preset).toBe('custom')
    })

    it('should persist to storage', () => {
      SettingsService.setKeybinding('edit.undo', 'Ctrl+U')

      const storedData = localStorage.getItem('bullet-editor-settings')
      expect(storedData).not.toBeNull()
      const stored = JSON.parse(storedData!)
      expect(stored.keyboard.customBindings['edit.undo']).toBe('Ctrl+U')
    })
  })

  describe('removeKeybinding', () => {
    it('should remove a custom keybinding', () => {
      SettingsService.setKeybinding('file.save', 'Ctrl+Alt+S')
      SettingsService.removeKeybinding('file.save')

      const settings = SettingsService.getKeyboardSettings()
      expect(settings.customBindings['file.save']).toBeUndefined()
    })
  })

  describe('resetKeybindings', () => {
    it('should reset keybindings to default', () => {
      SettingsService.setKeybinding('file.save', 'Ctrl+Alt+S')
      SettingsService.setKeybinding('file.open', 'Ctrl+Alt+O')
      SettingsService.resetKeybindings()

      const settings = SettingsService.getKeyboardSettings()
      expect(settings.preset).toBe('default')
      expect(settings.customBindings).toEqual({})
    })
  })

  describe('resetCategory', () => {
    it('should reset app settings to defaults', () => {
      SettingsService.updateAppSettings({ theme: 'light', uiScale: 1.5 })
      SettingsService.resetCategory('app')

      const settings = SettingsService.getAppSettings()
      expect(settings.theme).toBe('dark')
      expect(settings.uiScale).toBe(1)
    })

    it('should reset editor settings to defaults', () => {
      SettingsService.updateEditorSettings({ gridSize: 32, showGrid: false })
      SettingsService.resetCategory('editor')

      const settings = SettingsService.getEditorSettings()
      expect(settings.gridSize).toBe(16)
      expect(settings.showGrid).toBe(true)
    })

    it('should reset keyboard settings to defaults', () => {
      SettingsService.setKeybinding('file.save', 'Ctrl+Alt+S')
      SettingsService.resetCategory('keyboard')

      const settings = SettingsService.getKeyboardSettings()
      expect(settings.preset).toBe('default')
      expect(settings.customBindings).toEqual({})
    })

    it('should reset audio settings to defaults', () => {
      SettingsService.updateAudioSettings({ masterVolume: 0.5, muted: true })
      SettingsService.resetCategory('audio')

      const settings = SettingsService.getAudioSettings()
      expect(settings.masterVolume).toBe(1)
      expect(settings.muted).toBe(false)
    })

    it('should reset preview settings to defaults', () => {
      SettingsService.updatePreviewSettings({ showHitboxes: true, showFps: false })
      SettingsService.resetCategory('preview')

      const settings = SettingsService.getPreviewSettings()
      expect(settings.showHitboxes).toBe(false)
      expect(settings.showFps).toBe(true)
    })

    it('should reset game settings to defaults', () => {
      SettingsService.updateGameSettings({ title: 'Custom Game', width: 800 })
      SettingsService.resetCategory('game')

      const settings = SettingsService.getGameSettings()
      expect(settings.title).toBe('Untitled Game')
      expect(settings.width).toBe(480)
    })

    it('should reset export settings to defaults', () => {
      SettingsService.updateExportSettings({ outputDir: '/custom/path' })
      SettingsService.resetCategory('export')

      const settings = SettingsService.getExportSettings()
      expect(settings.outputDir).toBe('./build')
    })

    it('should preserve other categories when resetting one', () => {
      SettingsService.updateAppSettings({ theme: 'light' })
      SettingsService.updateEditorSettings({ gridSize: 32 })
      SettingsService.resetCategory('app')

      const editorSettings = SettingsService.getEditorSettings()
      expect(editorSettings.gridSize).toBe(32) // Preserved
    })
  })

  describe('resetAll', () => {
    it('should reset all settings to defaults', () => {
      SettingsService.updateAppSettings({ theme: 'light' })
      SettingsService.updateEditorSettings({ gridSize: 32 })
      SettingsService.setKeybinding('file.save', 'Ctrl+Alt+S')
      SettingsService.resetAll()

      const settings = SettingsService.getAll()
      expect(settings).toEqual(createDefaultSettings())
    })
  })

  describe('exportSettings', () => {
    it('should export settings as JSON string', () => {
      SettingsService.updateAppSettings({ theme: 'light' })

      const json = SettingsService.exportSettings()
      const parsed = JSON.parse(json)

      expect(parsed.app.theme).toBe('light')
    })

    it('should export formatted JSON', () => {
      const json = SettingsService.exportSettings()

      expect(json).toContain('\n') // Formatted with indentation
    })
  })

  describe('importSettings', () => {
    it('should import settings from JSON string', () => {
      const settings = createDefaultSettings()
      settings.app.theme = 'system'
      settings.editor.gridSize = 24

      SettingsService.importSettings(JSON.stringify(settings))

      const result = SettingsService.getAll()
      expect(result.app.theme).toBe('system')
      expect(result.editor.gridSize).toBe(24)
    })

    it('should merge partial settings with defaults', () => {
      const partial = { app: { theme: 'light' } }

      SettingsService.importSettings(JSON.stringify(partial))

      const result = SettingsService.getAll()
      expect(result.app.theme).toBe('light')
      expect(result.app.uiScale).toBe(1) // Default
      expect(result.editor.gridSize).toBe(16) // Default
    })

    it('should throw on invalid JSON', () => {
      expect(() => {
        SettingsService.importSettings('invalid json')
      }).toThrow()
    })
  })

  describe('Project Settings', () => {
    const projectId = 'test-project-123'

    describe('getProjectSettings', () => {
      it('should return default game settings for new project', () => {
        const settings = SettingsService.getProjectSettings(projectId)
        expect(settings).toEqual(createDefaultGameSettings())
      })

      it('should return stored project settings', () => {
        const customSettings = createDefaultGameSettings()
        customSettings.title = 'Project Game'
        localStorage.setItem(`bullet-editor-project-settings-${projectId}`, JSON.stringify(customSettings))

        const settings = SettingsService.getProjectSettings(projectId)
        expect(settings.title).toBe('Project Game')
      })

      it('should merge partial project settings with defaults', () => {
        localStorage.setItem(`bullet-editor-project-settings-${projectId}`, JSON.stringify({
          title: 'Custom Title',
        }))

        const settings = SettingsService.getProjectSettings(projectId)
        expect(settings.title).toBe('Custom Title')
        expect(settings.width).toBe(480) // Default
      })
    })

    describe('updateProjectSettings', () => {
      it('should update project settings', () => {
        const result = SettingsService.updateProjectSettings(projectId, {
          title: 'Updated Title',
        })

        expect(result.title).toBe('Updated Title')
      })

      it('should persist project settings to storage', () => {
        SettingsService.updateProjectSettings(projectId, { width: 640 })

        const key = `bullet-editor-project-settings-${projectId}`
        const storedData = localStorage.getItem(key)
        expect(storedData).not.toBeNull()
        const stored = JSON.parse(storedData!)
        expect(stored.width).toBe(640)
      })

      it('should preserve existing project settings', () => {
        SettingsService.updateProjectSettings(projectId, { title: 'First Update' })
        SettingsService.updateProjectSettings(projectId, { width: 800 })

        const settings = SettingsService.getProjectSettings(projectId)
        expect(settings.title).toBe('First Update') // Preserved
        expect(settings.width).toBe(800) // Updated
      })
    })

    describe('resetProjectSettings', () => {
      it('should reset project settings to defaults', () => {
        SettingsService.updateProjectSettings(projectId, {
          title: 'Custom Game',
          width: 800,
        })
        SettingsService.resetProjectSettings(projectId)

        const settings = SettingsService.getProjectSettings(projectId)
        expect(settings).toEqual(createDefaultGameSettings())
      })
    })

    describe('deleteProjectSettings', () => {
      it('should delete project settings from storage', () => {
        SettingsService.updateProjectSettings(projectId, { title: 'Test' })
        SettingsService.deleteProjectSettings(projectId)

        expect(localStorage.getItem(`bullet-editor-project-settings-${projectId}`)).toBeNull()
      })

      it('should return defaults after deletion', () => {
        SettingsService.updateProjectSettings(projectId, { title: 'Test' })
        SettingsService.deleteProjectSettings(projectId)

        const settings = SettingsService.getProjectSettings(projectId)
        expect(settings).toEqual(createDefaultGameSettings())
      })
    })

    describe('multiple projects', () => {
      const project1 = 'project-1'
      const project2 = 'project-2'

      it('should maintain separate settings per project', () => {
        SettingsService.updateProjectSettings(project1, { title: 'Game 1' })
        SettingsService.updateProjectSettings(project2, { title: 'Game 2' })

        expect(SettingsService.getProjectSettings(project1).title).toBe('Game 1')
        expect(SettingsService.getProjectSettings(project2).title).toBe('Game 2')
      })

      it('should not affect other projects when updating one', () => {
        SettingsService.updateProjectSettings(project1, { title: 'Game 1', width: 640 })
        SettingsService.updateProjectSettings(project2, { title: 'Game 2' })

        expect(SettingsService.getProjectSettings(project1).width).toBe(640)
        expect(SettingsService.getProjectSettings(project2).width).toBe(480) // Default
      })

      it('should not affect other projects when resetting one', () => {
        SettingsService.updateProjectSettings(project1, { title: 'Game 1' })
        SettingsService.updateProjectSettings(project2, { title: 'Game 2' })
        SettingsService.resetProjectSettings(project1)

        expect(SettingsService.getProjectSettings(project1).title).toBe('Untitled Game')
        expect(SettingsService.getProjectSettings(project2).title).toBe('Game 2')
      })
    })
  })

  describe('difficulty levels', () => {
    beforeEach(() => {
      // Reset to defaults before each difficulty test
      SettingsService.resetCategory('game')
    })

    it('should have default difficulty levels', () => {
      const settings = SettingsService.getGameSettings()

      expect(settings.difficulties).toHaveLength(4)
      expect(settings.difficulties.map((d) => d.id)).toEqual([
        'easy',
        'normal',
        'hard',
        'lunatic',
      ])
    })

    it('should update difficulty levels', () => {
      SettingsService.updateGameSettings({
        difficulties: [
          {
            id: 'custom',
            name: 'Custom',
            bulletSpeedMultiplier: 1.5,
            enemyHealthMultiplier: 1.5,
            scoreMultiplier: 2,
            bulletDensityMultiplier: 1.5,
          },
        ],
      })

      const settings = SettingsService.getGameSettings()
      expect(settings.difficulties).toHaveLength(1)
      expect(settings.difficulties[0].name).toBe('Custom')
    })

    it('should preserve difficulty multipliers', () => {
      const settings = SettingsService.getGameSettings()
      const lunatic = settings.difficulties.find((d) => d.id === 'lunatic')

      expect(lunatic).toBeDefined()
      expect(lunatic!.bulletSpeedMultiplier).toBe(1.5)
      expect(lunatic!.enemyHealthMultiplier).toBe(1.6)
      expect(lunatic!.scoreMultiplier).toBe(2)
      expect(lunatic!.bulletDensityMultiplier).toBe(1.8)
    })
  })
})
