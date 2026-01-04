/**
 * Audio editor page.
 *
 * Main editor interface for creating and configuring audio assets.
 *
 * @module pages/AudioEditor
 */

import { useState, useEffect, type CSSProperties } from 'react'
import type { AudioAsset, AudioCategory, AudioConfig } from '../types/audio'
import { AUDIO_PRESETS, AUDIO_CATEGORY_INFO } from '../types/audio'
import { AudioService } from '../services/AudioService'
import { AudioList } from '../components/AudioList'
import { EnhancedAudioPlayer } from '../components/EnhancedAudioPlayer'
import { EnhancedAudioConfigPanel } from '../components/EnhancedAudioConfigPanel'

export interface AudioEditorProps {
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
  metadataSection: {
    padding: '12px',
    backgroundColor: colors.base,
    borderRadius: '8px',
  },
  metadataTitle: {
    fontSize: '12px',
    fontWeight: 500,
    color: colors.subtext,
    marginBottom: '8px',
  },
  metadataRow: {
    display: 'flex',
    justifyContent: 'space-between',
    fontSize: '11px',
    color: colors.text,
    marginBottom: '4px',
  },
  metadataLabel: {
    color: colors.overlay,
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
  presetCardCategory: {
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
  fileDropZone: {
    padding: '20px',
    backgroundColor: colors.base,
    borderRadius: '8px',
    border: `2px dashed ${colors.surface1}`,
    textAlign: 'center',
    cursor: 'pointer',
    transition: 'all 0.15s ease',
  },
  fileDropText: {
    fontSize: '12px',
    color: colors.overlay,
  },
  fileDropHint: {
    fontSize: '10px',
    color: colors.overlay,
    opacity: 0.7,
    marginTop: '4px',
  },
}

function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 B'
  const k = 1024
  const sizes = ['B', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`
}

function formatDuration(seconds: number): string {
  if (seconds <= 0) return '--:--'
  const mins = Math.floor(seconds / 60)
  const secs = Math.floor(seconds % 60)
  return `${mins}:${secs.toString().padStart(2, '0')}`
}

export function AudioEditor({ projectId }: AudioEditorProps) {
  const [audioList, setAudioList] = useState<AudioAsset[]>([])
  const [selectedAudioId, setSelectedAudioId] = useState<string | null>(null)
  const [showPresets, setShowPresets] = useState(false)
  const [newTag, setNewTag] = useState('')

  // Load audio on mount
  useEffect(() => {
    const loaded = AudioService.getAll(projectId)
    setAudioList(loaded)
    if (loaded.length > 0 && !selectedAudioId) {
      setSelectedAudioId(loaded[0].id)
    }
  }, [projectId])

  const selectedAudio = audioList.find((a) => a.id === selectedAudioId) || null

  const handleAudioAdd = (category: AudioCategory) => {
    const categoryNames: Record<AudioCategory, string> = {
      sfx: 'New Sound Effect',
      music: 'New Music Track',
      ambient: 'New Ambient Sound',
      ui: 'New UI Sound',
      voice: 'New Voice Clip',
    }
    const audio = AudioService.create(projectId, categoryNames[category], category)
    setAudioList([...audioList, audio])
    setSelectedAudioId(audio.id)
  }

  const handleAudioDelete = (audioId: string) => {
    AudioService.delete(audioId)
    setAudioList(audioList.filter((a) => a.id !== audioId))
    if (selectedAudioId === audioId) {
      setSelectedAudioId(audioList.length > 1 ? audioList[0].id : null)
    }
  }

  const handleAudioDuplicate = (audioId: string) => {
    const duplicated = AudioService.duplicate(audioId)
    setAudioList([...audioList, duplicated])
    setSelectedAudioId(duplicated.id)
  }

  const handleConfigChange = (updates: Partial<AudioConfig>) => {
    if (!selectedAudioId) return
    const updated = AudioService.updateConfig(selectedAudioId, updates)
    setAudioList(audioList.map((a) => (a.id === selectedAudioId ? updated : a)))
  }

  const handlePresetSelect = (preset: (typeof AUDIO_PRESETS)[0]) => {
    const audio = AudioService.createFromPreset(projectId, preset)
    setAudioList([...audioList, audio])
    setSelectedAudioId(audio.id)
    setShowPresets(false)
  }

  const handleAddTag = () => {
    if (!selectedAudioId || !newTag.trim()) return
    const updated = AudioService.addTag(selectedAudioId, newTag.trim())
    setAudioList(audioList.map((a) => (a.id === selectedAudioId ? updated : a)))
    setNewTag('')
  }

  const handleRemoveTag = (tag: string) => {
    if (!selectedAudioId) return
    const updated = AudioService.removeTag(selectedAudioId, tag)
    setAudioList(audioList.map((a) => (a.id === selectedAudioId ? updated : a)))
  }

  const handleFileDrop = async (e: React.DragEvent) => {
    e.preventDefault()
    if (!selectedAudioId) return

    const file = e.dataTransfer.files[0]
    if (!file || !file.type.startsWith('audio/')) return

    // Convert to data URL
    const reader = new FileReader()
    reader.onload = () => {
      const dataUrl = reader.result as string

      // Create audio element to get metadata
      const audioEl = new Audio(dataUrl)
      audioEl.onloadedmetadata = () => {
        const updated = AudioService.setSource(selectedAudioId, dataUrl, {
          duration: audioEl.duration,
          fileSize: file.size,
          format: file.name.split('.').pop() as 'mp3' | 'wav' | 'ogg' | 'webm',
        })
        setAudioList(audioList.map((a) => (a.id === selectedAudioId ? updated : a)))
      }
    }
    reader.readAsDataURL(file)
  }

  return (
    <div data-testid="audio-editor" style={styles.container}>
      {/* Sidebar with Audio list */}
      <div style={styles.sidebar}>
        <AudioList
          audio={audioList}
          selectedAudioId={selectedAudioId}
          onAudioSelect={setSelectedAudioId}
          onAudioAdd={handleAudioAdd}
          onAudioDelete={handleAudioDelete}
          onAudioDuplicate={handleAudioDuplicate}
        />
      </div>

      {/* Main editor area */}
      <div style={styles.main}>
        {selectedAudio ? (
          <>
            {/* Header */}
            <div style={styles.header}>
              <div>
                <h2 style={styles.headerTitle}>{selectedAudio.name}</h2>
                <div style={styles.headerSubtitle}>
                  {AUDIO_CATEGORY_INFO[selectedAudio.category].icon}{' '}
                  {AUDIO_CATEGORY_INFO[selectedAudio.category].label}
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
                <EnhancedAudioConfigPanel
                  config={selectedAudio.config}
                  category={selectedAudio.category}
                  onConfigChange={handleConfigChange}
                />
              </div>

              {/* Preview panel */}
              <div style={styles.previewPanel}>
                <div style={styles.previewTitle}>Preview</div>
                <EnhancedAudioPlayer audio={selectedAudio} width={300} />

                {/* File drop zone */}
                <div
                  style={styles.fileDropZone}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={handleFileDrop}
                >
                  <div style={styles.fileDropText}>
                    {selectedAudio.isPlaceholder
                      ? 'Drop audio file here'
                      : 'Drop to replace audio file'}
                  </div>
                  <div style={styles.fileDropHint}>MP3, WAV, OGG, WebM</div>
                </div>

                {/* Metadata */}
                {!selectedAudio.isPlaceholder && (
                  <div style={styles.metadataSection}>
                    <div style={styles.metadataTitle}>File Info</div>
                    <div style={styles.metadataRow}>
                      <span style={styles.metadataLabel}>Duration</span>
                      <span>{formatDuration(selectedAudio.metadata.duration)}</span>
                    </div>
                    <div style={styles.metadataRow}>
                      <span style={styles.metadataLabel}>Format</span>
                      <span>{selectedAudio.metadata.format.toUpperCase()}</span>
                    </div>
                    <div style={styles.metadataRow}>
                      <span style={styles.metadataLabel}>Size</span>
                      <span>{formatFileSize(selectedAudio.metadata.fileSize)}</span>
                    </div>
                    <div style={styles.metadataRow}>
                      <span style={styles.metadataLabel}>Sample Rate</span>
                      <span>{selectedAudio.metadata.sampleRate} Hz</span>
                    </div>
                    <div style={styles.metadataRow}>
                      <span style={styles.metadataLabel}>Channels</span>
                      <span>{selectedAudio.metadata.channels === 1 ? 'Mono' : 'Stereo'}</span>
                    </div>
                  </div>
                )}

                {/* Tags */}
                <div style={styles.tagsSection}>
                  <div style={styles.tagsTitle}>Tags</div>
                  <div style={styles.tagsList}>
                    {selectedAudio.tags.map((tag) => (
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
            <div style={styles.emptyIcon}>🔊</div>
            <div style={styles.emptyText}>No audio selected</div>
            <div style={styles.emptyHint}>
              Select an audio asset from the list or create a new one to start editing.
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
            <div style={styles.presetTitle}>Audio Presets</div>
            <div style={styles.presetGrid}>
              {AUDIO_PRESETS.map((preset, index) => {
                const info = AUDIO_CATEGORY_INFO[preset.category]
                return (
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
                    <div style={styles.presetCardName}>
                      {info.icon} {preset.name}
                    </div>
                    <div style={styles.presetCardDescription}>{preset.description}</div>
                    <div style={{ ...styles.presetCardCategory, color: info.color }}>
                      {info.label}
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default AudioEditor
