/**
 * VFX editor page.
 *
 * Main editor interface for creating and configuring visual effects.
 *
 * @module pages/VfxEditor
 */

import { useState, useEffect, type CSSProperties } from 'react'
import type { Vfx, VfxType, VfxConfig } from '../types/vfx'
import { VFX_PRESETS } from '../types/vfx'
import { VfxService } from '../services/VfxService'
import { VfxList } from '../components/VfxList'
import { EnhancedVfxPreview } from '../components/EnhancedVfxPreview'
import { VfxConfigPanel } from '../components/VfxConfigPanel'

export interface VfxEditorProps {
  projectId: string
}

const colors = {
  base: '#1e1e2e',
  mantle: '#181825',
  crust: '#11111b',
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
    height: '100%',
    backgroundColor: colors.base,
  },
  sidebar: {
    width: '280px',
    borderRight: `1px solid ${colors.surface0}`,
    flexShrink: 0,
  },
  main: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    overflow: 'hidden',
  },
  header: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '16px 24px',
    borderBottom: `1px solid ${colors.surface0}`,
    backgroundColor: colors.mantle,
  },
  headerTitle: {
    fontSize: '18px',
    fontWeight: 600,
    color: colors.text,
    margin: 0,
  },
  headerSubtitle: {
    fontSize: '12px',
    color: colors.overlay,
    marginTop: '4px',
  },
  headerActions: {
    display: 'flex',
    gap: '8px',
  },
  presetButton: {
    padding: '6px 12px',
    backgroundColor: colors.surface0,
    border: 'none',
    borderRadius: '6px',
    color: colors.text,
    fontSize: '12px',
    fontWeight: 500,
    cursor: 'pointer',
    transition: 'all 0.15s ease',
  },
  content: {
    flex: 1,
    display: 'flex',
    overflow: 'hidden',
  },
  editorPanel: {
    flex: 1,
    overflow: 'auto',
    padding: '24px',
  },
  previewPanel: {
    width: '350px',
    borderLeft: `1px solid ${colors.surface0}`,
    padding: '24px',
    backgroundColor: colors.mantle,
    overflow: 'auto',
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
  },
  previewTitle: {
    fontSize: '14px',
    fontWeight: 600,
    color: colors.text,
  },
  previewControls: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
    marginTop: '8px',
    padding: '12px',
    backgroundColor: colors.base,
    borderRadius: '8px',
  },
  controlRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    fontSize: '12px',
    color: colors.text,
  },
  controlButton: {
    flex: 1,
    padding: '8px 12px',
    backgroundColor: colors.surface0,
    border: 'none',
    borderRadius: '6px',
    color: colors.text,
    fontSize: '12px',
    cursor: 'pointer',
    transition: 'all 0.15s ease',
  },
  controlButtonActive: {
    backgroundColor: colors.blue,
    color: colors.crust,
  },
  emptyState: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '40px',
    textAlign: 'center',
  },
  emptyIcon: {
    fontSize: '64px',
    marginBottom: '16px',
    opacity: 0.5,
  },
  emptyText: {
    fontSize: '16px',
    color: colors.overlay,
    marginBottom: '8px',
  },
  emptyHint: {
    fontSize: '13px',
    color: colors.overlay,
    opacity: 0.7,
  },
  presetModal: {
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
  presetContent: {
    backgroundColor: colors.mantle,
    borderRadius: '12px',
    padding: '24px',
    width: '500px',
    maxHeight: '70vh',
    overflow: 'auto',
    border: `1px solid ${colors.surface0}`,
  },
  presetTitle: {
    fontSize: '16px',
    fontWeight: 600,
    color: colors.text,
    marginBottom: '16px',
  },
  presetGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(2, 1fr)',
    gap: '12px',
  },
  presetCard: {
    padding: '12px',
    backgroundColor: colors.base,
    border: `1px solid ${colors.surface0}`,
    borderRadius: '8px',
    cursor: 'pointer',
    transition: 'all 0.15s ease',
  },
  presetCardName: {
    fontSize: '13px',
    fontWeight: 500,
    color: colors.text,
    marginBottom: '4px',
  },
  presetCardDescription: {
    fontSize: '11px',
    color: colors.overlay,
  },
  presetCardType: {
    fontSize: '10px',
    color: colors.blue,
    marginTop: '8px',
    textTransform: 'uppercase',
  },
  closeButton: {
    position: 'absolute',
    top: '16px',
    right: '16px',
    padding: '4px 8px',
    backgroundColor: 'transparent',
    border: 'none',
    color: colors.overlay,
    fontSize: '18px',
    cursor: 'pointer',
  },
  tagsSection: {
    padding: '12px',
    backgroundColor: colors.base,
    borderRadius: '8px',
  },
  tagsTitle: {
    fontSize: '12px',
    fontWeight: 500,
    color: colors.subtext,
    marginBottom: '8px',
  },
  tagsList: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '6px',
  },
  tag: {
    padding: '4px 8px',
    backgroundColor: colors.surface0,
    borderRadius: '4px',
    fontSize: '11px',
    color: colors.text,
    display: 'flex',
    alignItems: 'center',
    gap: '4px',
  },
  tagRemove: {
    cursor: 'pointer',
    opacity: 0.7,
  },
  tagInput: {
    padding: '4px 8px',
    backgroundColor: colors.surface0,
    border: `1px solid ${colors.surface1}`,
    borderRadius: '4px',
    fontSize: '11px',
    color: colors.text,
    width: '80px',
  },
}

export function VfxEditor({ projectId }: VfxEditorProps) {
  const [vfxList, setVfxList] = useState<Vfx[]>([])
  const [selectedVfxId, setSelectedVfxId] = useState<string | null>(null)
  const [showPresets, setShowPresets] = useState(false)
  const [newTag, setNewTag] = useState('')

  // Load VFX on mount
  useEffect(() => {
    const loaded = VfxService.getAll(projectId)
    setVfxList(loaded)
    if (loaded.length > 0 && !selectedVfxId) {
      setSelectedVfxId(loaded[0].id)
    }
  }, [projectId])

  const selectedVfx = vfxList.find((v) => v.id === selectedVfxId) || null

  const handleVfxAdd = (type: VfxType) => {
    const typeNames: Record<VfxType, string> = {
      particle: 'New Particle System',
      explosion: 'New Explosion',
      trail: 'New Trail',
      flash: 'New Flash',
      shockwave: 'New Shockwave',
      screen: 'New Screen Effect',
    }
    const vfx = VfxService.create(projectId, type, typeNames[type])
    setVfxList([...vfxList, vfx])
    setSelectedVfxId(vfx.id)
  }

  const handleVfxDelete = (vfxId: string) => {
    VfxService.delete(vfxId)
    setVfxList(vfxList.filter((v) => v.id !== vfxId))
    if (selectedVfxId === vfxId) {
      setSelectedVfxId(vfxList.length > 1 ? vfxList[0].id : null)
    }
  }

  const handleVfxDuplicate = (vfxId: string) => {
    const duplicated = VfxService.duplicate(vfxId)
    setVfxList([...vfxList, duplicated])
    setSelectedVfxId(duplicated.id)
  }

  const handleConfigChange = (updates: Partial<VfxConfig>) => {
    if (!selectedVfxId) return
    const updated = VfxService.updateConfig(selectedVfxId, updates)
    setVfxList(vfxList.map((v) => (v.id === selectedVfxId ? updated : v)))
  }

  const handlePresetSelect = (preset: (typeof VFX_PRESETS)[0]) => {
    const vfx = VfxService.createFromPreset(projectId, preset)
    setVfxList([...vfxList, vfx])
    setSelectedVfxId(vfx.id)
    setShowPresets(false)
  }

  const handleAddTag = () => {
    if (!selectedVfxId || !newTag.trim()) return
    const updated = VfxService.addTag(selectedVfxId, newTag.trim())
    setVfxList(vfxList.map((v) => (v.id === selectedVfxId ? updated : v)))
    setNewTag('')
  }

  const handleRemoveTag = (tag: string) => {
    if (!selectedVfxId) return
    const updated = VfxService.removeTag(selectedVfxId, tag)
    setVfxList(vfxList.map((v) => (v.id === selectedVfxId ? updated : v)))
  }

  return (
    <div data-testid="vfx-editor" style={styles.container}>
      {/* Sidebar with VFX list */}
      <div style={styles.sidebar}>
        <VfxList
          vfx={vfxList}
          selectedVfxId={selectedVfxId}
          onVfxSelect={setSelectedVfxId}
          onVfxAdd={handleVfxAdd}
          onVfxDelete={handleVfxDelete}
          onVfxDuplicate={handleVfxDuplicate}
        />
      </div>

      {/* Main editor area */}
      <div style={styles.main}>
        {selectedVfx ? (
          <>
            {/* Header */}
            <div style={styles.header}>
              <div>
                <h2 style={styles.headerTitle}>{selectedVfx.name}</h2>
                <div style={styles.headerSubtitle}>
                  {selectedVfx.type.charAt(0).toUpperCase() + selectedVfx.type.slice(1)} Effect
                </div>
              </div>
              <div style={styles.headerActions}>
                <button
                  type="button"
                  style={styles.presetButton}
                  onClick={() => setShowPresets(true)}
                >
                  Load Preset
                </button>
              </div>
            </div>

            {/* Content area */}
            <div style={styles.content}>
              <div style={styles.editorPanel}>
                <VfxConfigPanel
                  config={selectedVfx.config}
                  type={selectedVfx.type}
                  onConfigChange={handleConfigChange}
                />
              </div>

              {/* Preview panel */}
              <div style={styles.previewPanel}>
                <div style={styles.previewTitle}>Preview</div>
                <EnhancedVfxPreview
                  config={selectedVfx.config}
                  type={selectedVfx.type}
                  width={300}
                  height={300}
                />

                {/* Tags */}
                <div style={styles.tagsSection}>
                  <div style={styles.tagsTitle}>Tags</div>
                  <div style={styles.tagsList}>
                    {selectedVfx.tags.map((tag) => (
                      <span key={tag} style={styles.tag}>
                        {tag}
                        <span
                          style={styles.tagRemove}
                          onClick={() => handleRemoveTag(tag)}
                        >
                          ×
                        </span>
                      </span>
                    ))}
                    <input
                      type="text"
                      placeholder="Add tag..."
                      value={newTag}
                      onChange={(e) => setNewTag(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          handleAddTag()
                        }
                      }}
                      style={styles.tagInput}
                    />
                  </div>
                </div>
              </div>
            </div>
          </>
        ) : (
          <div style={styles.emptyState}>
            <div style={styles.emptyIcon}>✨</div>
            <div style={styles.emptyText}>No VFX selected</div>
            <div style={styles.emptyHint}>
              Select a VFX from the list or create a new one to start editing.
            </div>
          </div>
        )}
      </div>

      {/* Preset modal */}
      {showPresets && (
        <div style={styles.presetModal} onClick={() => setShowPresets(false)}>
          <div
            style={{ ...styles.presetContent, position: 'relative' }}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              style={styles.closeButton}
              onClick={() => setShowPresets(false)}
            >
              ×
            </button>
            <div style={styles.presetTitle}>VFX Presets</div>
            <div style={styles.presetGrid}>
              {VFX_PRESETS.map((preset, index) => (
                <div
                  key={index}
                  style={styles.presetCard}
                  onClick={() => handlePresetSelect(preset)}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.borderColor = colors.blue
                    e.currentTarget.style.backgroundColor = colors.surface0
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.borderColor = colors.surface0
                    e.currentTarget.style.backgroundColor = colors.base
                  }}
                >
                  <div style={styles.presetCardName}>{preset.name}</div>
                  <div style={styles.presetCardDescription}>{preset.description}</div>
                  <div style={styles.presetCardType}>{preset.type}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default VfxEditor
