/**
 * Keybinding editor component.
 *
 * Allows users to view and customize keyboard shortcuts.
 *
 * @module components/KeybindingEditor
 */

import { useState, useEffect, useCallback, type CSSProperties } from 'react'
import type { Keybinding, KeybindingPreset } from '../types/settings'
import { DEFAULT_KEYBINDINGS } from '../types/settings'
import { SettingsService } from '../services/SettingsService'

export interface KeybindingEditorProps {
  onKeybindingChange?: (action: string, keys: string) => void
}

const styles: Record<string, CSSProperties> = {
  container: {
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '8px',
  },
  presetSelect: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  },
  label: {
    fontSize: '13px',
    color: '#a6adc8',
  },
  select: {
    padding: '6px 12px',
    backgroundColor: '#313244',
    border: '1px solid #45475a',
    borderRadius: '4px',
    color: '#cdd6f4',
    fontSize: '13px',
    cursor: 'pointer',
  },
  resetButton: {
    padding: '6px 12px',
    backgroundColor: '#45475a',
    border: 'none',
    borderRadius: '4px',
    color: '#cdd6f4',
    fontSize: '12px',
    cursor: 'pointer',
  },
  searchContainer: {
    position: 'relative',
  },
  searchInput: {
    width: '100%',
    padding: '8px 12px',
    paddingLeft: '32px',
    backgroundColor: '#313244',
    border: '1px solid #45475a',
    borderRadius: '4px',
    color: '#cdd6f4',
    fontSize: '13px',
    boxSizing: 'border-box',
  },
  searchIcon: {
    position: 'absolute',
    left: '10px',
    top: '50%',
    transform: 'translateY(-50%)',
    color: '#6c7086',
    fontSize: '14px',
  },
  categorySection: {
    marginBottom: '16px',
  },
  categoryHeader: {
    fontSize: '13px',
    fontWeight: 600,
    color: '#89b4fa',
    marginBottom: '8px',
    padding: '4px 0',
    borderBottom: '1px solid #313244',
  },
  keybindingList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '2px',
  },
  keybindingRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '8px 12px',
    backgroundColor: '#1e1e2e',
    borderRadius: '4px',
    transition: 'background-color 0.15s',
  },
  keybindingRowHover: {
    backgroundColor: '#313244',
  },
  keybindingLabel: {
    fontSize: '13px',
    color: '#cdd6f4',
  },
  keybindingKeys: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  },
  keyBadge: {
    padding: '4px 8px',
    backgroundColor: '#45475a',
    borderRadius: '4px',
    fontSize: '12px',
    fontFamily: 'monospace',
    color: '#cdd6f4',
    cursor: 'pointer',
    border: '1px solid transparent',
    transition: 'border-color 0.15s, background-color 0.15s',
  },
  keyBadgeEditing: {
    backgroundColor: '#89b4fa',
    color: '#1e1e2e',
    borderColor: '#b4befe',
  },
  keyBadgeCustom: {
    backgroundColor: '#a6e3a1',
    color: '#1e1e2e',
  },
  resetIcon: {
    padding: '4px',
    backgroundColor: 'transparent',
    border: 'none',
    borderRadius: '4px',
    color: '#6c7086',
    cursor: 'pointer',
    fontSize: '12px',
    opacity: 0.7,
    transition: 'opacity 0.15s',
  },
  modal: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1000,
  },
  modalContent: {
    backgroundColor: '#1e1e2e',
    borderRadius: '8px',
    padding: '24px',
    minWidth: '300px',
    border: '1px solid #45475a',
  },
  modalTitle: {
    fontSize: '16px',
    fontWeight: 600,
    color: '#cdd6f4',
    marginBottom: '8px',
  },
  modalSubtitle: {
    fontSize: '13px',
    color: '#6c7086',
    marginBottom: '16px',
  },
  modalKeys: {
    padding: '16px',
    backgroundColor: '#313244',
    borderRadius: '4px',
    textAlign: 'center',
    marginBottom: '16px',
  },
  modalKeysText: {
    fontSize: '18px',
    fontFamily: 'monospace',
    color: '#89b4fa',
  },
  modalButtons: {
    display: 'flex',
    justifyContent: 'flex-end',
    gap: '8px',
  },
  modalButton: {
    padding: '8px 16px',
    borderRadius: '4px',
    fontSize: '13px',
    cursor: 'pointer',
    border: 'none',
  },
  modalCancelButton: {
    backgroundColor: '#45475a',
    color: '#cdd6f4',
  },
  modalClearButton: {
    backgroundColor: '#f38ba8',
    color: '#1e1e2e',
  },
  noResults: {
    padding: '24px',
    textAlign: 'center',
    color: '#6c7086',
    fontSize: '13px',
  },
}

interface EditingState {
  action: string
  label: string
  keys: string
}

export function KeybindingEditor({ onKeybindingChange }: KeybindingEditorProps) {
  const [preset, setPreset] = useState<KeybindingPreset>('default')
  const [customBindings, setCustomBindings] = useState<Record<string, string>>({})
  const [searchQuery, setSearchQuery] = useState('')
  const [editing, setEditing] = useState<EditingState | null>(null)
  const [hoveredRow, setHoveredRow] = useState<string | null>(null)
  const [pressedKeys, setPressedKeys] = useState<string[]>([])

  // Load settings on mount
  useEffect(() => {
    const settings = SettingsService.getKeyboardSettings()
    setPreset(settings.preset)
    setCustomBindings(settings.customBindings)
  }, [])

  // Group keybindings by category
  const groupedBindings = DEFAULT_KEYBINDINGS.reduce(
    (acc, binding) => {
      if (!acc[binding.category]) {
        acc[binding.category] = []
      }
      acc[binding.category].push(binding)
      return acc
    },
    {} as Record<string, Keybinding[]>
  )

  // Filter bindings by search query
  const filteredGroups = Object.entries(groupedBindings).reduce(
    (acc, [category, bindings]) => {
      const filtered = bindings.filter(
        (b) =>
          b.label.toLowerCase().includes(searchQuery.toLowerCase()) ||
          b.keys.toLowerCase().includes(searchQuery.toLowerCase()) ||
          b.action.toLowerCase().includes(searchQuery.toLowerCase())
      )
      if (filtered.length > 0) {
        acc[category] = filtered
      }
      return acc
    },
    {} as Record<string, Keybinding[]>
  )

  const getEffectiveKeys = (action: string, defaultKeys: string): string => {
    return customBindings[action] || defaultKeys
  }

  const isCustomized = (action: string): boolean => {
    return action in customBindings
  }

  const handlePresetChange = (newPreset: KeybindingPreset) => {
    setPreset(newPreset)
    SettingsService.updateKeyboardSettings({ preset: newPreset })
    if (newPreset !== 'custom') {
      setCustomBindings({})
    }
  }

  const handleResetAll = () => {
    SettingsService.resetKeybindings()
    setPreset('default')
    setCustomBindings({})
  }

  const handleResetBinding = (action: string) => {
    SettingsService.removeKeybinding(action)
    setCustomBindings((prev) => {
      const next = { ...prev }
      delete next[action]
      return next
    })
  }

  const startEditing = (binding: Keybinding) => {
    setEditing({
      action: binding.action,
      label: binding.label,
      keys: getEffectiveKeys(binding.action, binding.keys),
    })
    setPressedKeys([])
  }

  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (!editing) return

      e.preventDefault()
      e.stopPropagation()

      const key = e.key
      const modifiers: string[] = []

      if (e.ctrlKey || e.metaKey) modifiers.push('Ctrl')
      if (e.altKey) modifiers.push('Alt')
      if (e.shiftKey) modifiers.push('Shift')

      // Ignore standalone modifier keys
      if (['Control', 'Alt', 'Shift', 'Meta'].includes(key)) {
        return
      }

      // Format key name
      let keyName = key
      if (key === ' ') keyName = 'Space'
      else if (key === 'Escape') keyName = 'Escape'
      else if (key.length === 1) keyName = key.toUpperCase()

      const fullKey = [...modifiers, keyName].join('+')
      setPressedKeys([fullKey])
    },
    [editing]
  )

  const handleKeyUp = useCallback(() => {
    // Key up handling - keys are captured on keydown
  }, [])

  useEffect(() => {
    if (editing) {
      window.addEventListener('keydown', handleKeyDown)
      window.addEventListener('keyup', handleKeyUp)
      return () => {
        window.removeEventListener('keydown', handleKeyDown)
        window.removeEventListener('keyup', handleKeyUp)
      }
    }
  }, [editing, handleKeyDown, handleKeyUp])

  const saveKeybinding = () => {
    if (!editing || pressedKeys.length === 0) return

    const newKeys = pressedKeys[0]
    SettingsService.setKeybinding(editing.action, newKeys)
    setCustomBindings((prev) => ({
      ...prev,
      [editing.action]: newKeys,
    }))
    setPreset('custom')
    onKeybindingChange?.(editing.action, newKeys)
    setEditing(null)
    setPressedKeys([])
  }

  const cancelEditing = () => {
    setEditing(null)
    setPressedKeys([])
  }

  const clearKeybinding = () => {
    if (!editing) return
    SettingsService.setKeybinding(editing.action, '')
    setCustomBindings((prev) => ({
      ...prev,
      [editing.action]: '',
    }))
    setPreset('custom')
    onKeybindingChange?.(editing.action, '')
    setEditing(null)
    setPressedKeys([])
  }

  const hasResults = Object.keys(filteredGroups).length > 0

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <div style={styles.presetSelect}>
          <span style={styles.label}>Preset:</span>
          <select
            style={styles.select}
            value={preset}
            onChange={(e) => handlePresetChange(e.target.value as KeybindingPreset)}
          >
            <option value="default">Default</option>
            <option value="vim">Vim</option>
            <option value="emacs">Emacs</option>
            <option value="custom">Custom</option>
          </select>
        </div>
        <button style={styles.resetButton} onClick={handleResetAll}>
          Reset All
        </button>
      </div>

      <div style={styles.searchContainer}>
        <span style={styles.searchIcon}>&#128269;</span>
        <input
          type="text"
          placeholder="Search keybindings..."
          style={styles.searchInput}
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
      </div>

      {hasResults ? (
        Object.entries(filteredGroups).map(([category, bindings]) => (
          <div key={category} style={styles.categorySection}>
            <div style={styles.categoryHeader}>{category}</div>
            <div style={styles.keybindingList}>
              {bindings.map((binding) => {
                const effectiveKeys = getEffectiveKeys(binding.action, binding.keys)
                const customized = isCustomized(binding.action)
                const isHovered = hoveredRow === binding.action

                return (
                  <div
                    key={binding.action}
                    style={{
                      ...styles.keybindingRow,
                      ...(isHovered ? styles.keybindingRowHover : {}),
                    }}
                    onMouseEnter={() => setHoveredRow(binding.action)}
                    onMouseLeave={() => setHoveredRow(null)}
                  >
                    <span style={styles.keybindingLabel}>{binding.label}</span>
                    <div style={styles.keybindingKeys}>
                      <span
                        style={{
                          ...styles.keyBadge,
                          ...(customized ? styles.keyBadgeCustom : {}),
                        }}
                        onClick={() => startEditing(binding)}
                        title="Click to edit"
                      >
                        {effectiveKeys || 'Unbound'}
                      </span>
                      {customized && (
                        <button
                          style={styles.resetIcon}
                          onClick={() => handleResetBinding(binding.action)}
                          title="Reset to default"
                        >
                          &#8634;
                        </button>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        ))
      ) : (
        <div style={styles.noResults}>No keybindings match your search</div>
      )}

      {editing && (
        <div style={styles.modal} onClick={cancelEditing}>
          <div style={styles.modalContent} onClick={(e) => e.stopPropagation()}>
            <div style={styles.modalTitle}>Edit Keybinding</div>
            <div style={styles.modalSubtitle}>{editing.label}</div>
            <div style={styles.modalKeys}>
              <span style={styles.modalKeysText}>
                {pressedKeys.length > 0 ? pressedKeys[0] : 'Press a key combination...'}
              </span>
            </div>
            <div style={styles.modalButtons}>
              <button
                style={{ ...styles.modalButton, ...styles.modalClearButton }}
                onClick={clearKeybinding}
              >
                Clear
              </button>
              <button
                style={{ ...styles.modalButton, ...styles.modalCancelButton }}
                onClick={cancelEditing}
              >
                Cancel
              </button>
              <button
                style={{
                  ...styles.modalButton,
                  backgroundColor: pressedKeys.length > 0 ? '#89b4fa' : '#45475a',
                  color: pressedKeys.length > 0 ? '#1e1e2e' : '#6c7086',
                  cursor: pressedKeys.length > 0 ? 'pointer' : 'not-allowed',
                }}
                onClick={saveKeybinding}
                disabled={pressedKeys.length === 0}
              >
                Save
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default KeybindingEditor
