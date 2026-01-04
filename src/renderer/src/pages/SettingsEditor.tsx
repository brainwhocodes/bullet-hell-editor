/**
 * Settings editor page.
 *
 * Main settings interface with categorized panels for
 * application, editor, keyboard, and game settings.
 *
 * @module pages/SettingsEditor
 */

import { useState, type CSSProperties } from 'react'
import type { SettingsCategory } from '../types/settings'
import { SETTINGS_CATEGORIES } from '../types/settings'
import { SettingsPanel } from '../components/SettingsPanel'
import { KeybindingEditor } from '../components/KeybindingEditor'
import { GameSettingsPanel } from '../components/GameSettingsPanel'
import { SettingsService } from '../services/SettingsService'

export interface SettingsEditorProps {
  projectId?: string
  initialCategory?: SettingsCategory
}

const styles: Record<string, CSSProperties> = {
  container: {
    display: 'flex',
    height: '100%',
    backgroundColor: '#1e1e2e',
  },
  sidebar: {
    width: '200px',
    backgroundColor: '#181825',
    borderRight: '1px solid #313244',
    padding: '16px 0',
    flexShrink: 0,
    overflowY: 'auto',
  },
  sidebarTitle: {
    fontSize: '12px',
    fontWeight: 600,
    color: '#6c7086',
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
    padding: '0 16px',
    marginBottom: '12px',
  },
  navList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '2px',
  },
  navItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    padding: '10px 16px',
    color: '#a6adc8',
    fontSize: '13px',
    cursor: 'pointer',
    transition: 'background-color 0.15s, color 0.15s',
    borderLeftWidth: '3px',
    borderLeftStyle: 'solid',
    borderLeftColor: 'transparent',
  },
  navItemActive: {
    backgroundColor: '#313244',
    color: '#cdd6f4',
    borderLeftColor: '#89b4fa',
  },
  navIcon: {
    fontSize: '16px',
    width: '20px',
    textAlign: 'center',
  },
  navLabel: {
    flex: 1,
  },
  mainContent: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    overflow: 'hidden',
  },
  header: {
    padding: '20px 24px',
    borderBottom: '1px solid #313244',
    backgroundColor: '#181825',
  },
  headerTitle: {
    fontSize: '20px',
    fontWeight: 600,
    color: '#cdd6f4',
    marginBottom: '4px',
  },
  headerDescription: {
    fontSize: '13px',
    color: '#6c7086',
  },
  contentArea: {
    flex: 1,
    padding: '24px',
    overflowY: 'auto',
  },
  footer: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '12px 24px',
    borderTop: '1px solid #313244',
    backgroundColor: '#181825',
  },
  footerLeft: {
    display: 'flex',
    gap: '12px',
  },
  footerRight: {
    display: 'flex',
    gap: '12px',
  },
  footerButton: {
    padding: '8px 16px',
    borderRadius: '4px',
    fontSize: '13px',
    cursor: 'pointer',
    border: 'none',
    transition: 'background-color 0.15s',
  },
  importButton: {
    backgroundColor: '#313244',
    color: '#a6adc8',
  },
  exportButton: {
    backgroundColor: '#313244',
    color: '#a6adc8',
  },
  resetButton: {
    backgroundColor: '#f38ba8',
    color: '#1e1e2e',
  },
  saveButton: {
    backgroundColor: '#89b4fa',
    color: '#1e1e2e',
  },
  divider: {
    height: '1px',
    backgroundColor: '#313244',
    margin: '24px 0',
  },
  sectionHeader: {
    fontSize: '14px',
    fontWeight: 600,
    color: '#89b4fa',
    marginBottom: '16px',
  },
}

const categories: SettingsCategory[] = ['app', 'editor', 'keyboard', 'audio', 'preview', 'game', 'export']

export function SettingsEditor({ projectId, initialCategory = 'app' }: SettingsEditorProps) {
  const [activeCategory, setActiveCategory] = useState<SettingsCategory>(initialCategory)
  const [importError, setImportError] = useState<string | null>(null)

  const categoryInfo = SETTINGS_CATEGORIES[activeCategory]

  const handleExport = () => {
    const json = SettingsService.exportSettings()
    const blob = new Blob([json], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'bullet-editor-settings.json'
    a.click()
    URL.revokeObjectURL(url)
  }

  const handleImport = () => {
    const input = document.createElement('input')
    input.type = 'file'
    input.accept = '.json'
    input.onchange = async (e) => {
      const file = (e.target as HTMLInputElement).files?.[0]
      if (!file) return

      try {
        const text = await file.text()
        SettingsService.importSettings(text)
        setImportError(null)
        // Force re-render by toggling category
        setActiveCategory((prev) => {
          const newCat = prev === 'app' ? 'editor' : 'app'
          setTimeout(() => setActiveCategory(prev), 0)
          return newCat
        })
      } catch {
        setImportError('Invalid settings file')
        setTimeout(() => setImportError(null), 3000)
      }
    }
    input.click()
  }

  const handleResetCategory = () => {
    if (confirm(`Reset ${categoryInfo.label} settings to defaults?`)) {
      SettingsService.resetCategory(activeCategory)
      // Force re-render
      setActiveCategory((prev) => {
        const newCat = prev === 'app' ? 'editor' : 'app'
        setTimeout(() => setActiveCategory(prev), 0)
        return newCat
      })
    }
  }

  const handleResetAll = () => {
    if (confirm('Reset ALL settings to defaults? This cannot be undone.')) {
      SettingsService.resetAll()
      setActiveCategory('app')
    }
  }

  const renderContent = () => {
    switch (activeCategory) {
      case 'app':
      case 'editor':
      case 'audio':
      case 'preview':
        return <SettingsPanel category={activeCategory} />
      case 'keyboard':
        return <KeybindingEditor />
      case 'game':
      case 'export':
        return <GameSettingsPanel projectId={projectId} />
      default:
        return <div>Select a category</div>
    }
  }

  return (
    <div style={styles.container}>
      {/* Sidebar Navigation */}
      <div style={styles.sidebar}>
        <div style={styles.sidebarTitle}>Settings</div>
        <div style={styles.navList}>
          {categories.map((cat) => {
            const info = SETTINGS_CATEGORIES[cat]
            const isActive = cat === activeCategory
            return (
              <div
                key={cat}
                style={{
                  ...styles.navItem,
                  ...(isActive ? styles.navItemActive : {}),
                }}
                onClick={() => setActiveCategory(cat)}
              >
                <span style={styles.navIcon}>{info.icon}</span>
                <span style={styles.navLabel}>{info.label}</span>
              </div>
            )
          })}
        </div>
      </div>

      {/* Main Content */}
      <div style={styles.mainContent}>
        <div style={styles.header}>
          <div style={styles.headerTitle}>
            {categoryInfo.icon} {categoryInfo.label}
          </div>
          <div style={styles.headerDescription}>{categoryInfo.description}</div>
          {importError && (
            <div style={{ color: '#f38ba8', fontSize: '12px', marginTop: '8px' }}>
              {importError}
            </div>
          )}
        </div>

        <div style={styles.contentArea}>{renderContent()}</div>

        <div style={styles.footer}>
          <div style={styles.footerLeft}>
            <button
              style={{ ...styles.footerButton, ...styles.importButton }}
              onClick={handleImport}
            >
              Import
            </button>
            <button
              style={{ ...styles.footerButton, ...styles.exportButton }}
              onClick={handleExport}
            >
              Export
            </button>
          </div>
          <div style={styles.footerRight}>
            <button
              style={{ ...styles.footerButton, ...styles.resetButton }}
              onClick={handleResetCategory}
              title={`Reset ${categoryInfo.label} to defaults`}
            >
              Reset Category
            </button>
            <button
              style={{ ...styles.footerButton, backgroundColor: '#45475a', color: '#cdd6f4' }}
              onClick={handleResetAll}
            >
              Reset All
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default SettingsEditor
