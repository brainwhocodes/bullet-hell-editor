/**
 * Export dialog component.
 *
 * Provides UI for configuring and executing project exports.
 *
 * @module components/ExportDialog
 */

import { useState, useEffect, useCallback, type CSSProperties } from 'react'
import type {
  ExportConfig,
  ExportFormat,
  ExportPlatform,
  CompressionLevel,
  ExportProgress,
  ExportPreset,
} from '../types/export'
import {
  createDefaultExportConfig,
  createDefaultMetadata,
  DEFAULT_EXPORT_PRESETS,
} from '../types/export'
import { ExportService } from '../services/ExportService'
import { ValidationPanel } from './ValidationPanel'
import type { ValidationResult } from '../services/ValidationService'

export interface ExportDialogProps {
  projectId: string
  projectName: string
  isOpen: boolean
  onClose: () => void
  onExportComplete?: (success: boolean) => void
}

const styles: Record<string, CSSProperties> = {
  overlay: {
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
  dialog: {
    backgroundColor: '#1e1e2e',
    borderRadius: '8px',
    padding: '24px',
    width: '500px',
    maxHeight: '80vh',
    overflow: 'auto',
    border: '1px solid #45475a',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '20px',
  },
  title: {
    fontSize: '18px',
    fontWeight: 600,
    color: '#cdd6f4',
    margin: 0,
  },
  closeButton: {
    background: 'none',
    border: 'none',
    color: '#6c7086',
    fontSize: '20px',
    cursor: 'pointer',
    padding: '4px',
  },
  section: {
    marginBottom: '20px',
  },
  sectionTitle: {
    fontSize: '13px',
    fontWeight: 600,
    color: '#89b4fa',
    marginBottom: '12px',
  },
  field: {
    display: 'flex',
    flexDirection: 'column',
    gap: '4px',
    marginBottom: '12px',
  },
  fieldRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '12px',
  },
  label: {
    fontSize: '13px',
    color: '#a6adc8',
  },
  select: {
    padding: '8px 12px',
    backgroundColor: '#313244',
    border: '1px solid #45475a',
    borderRadius: '4px',
    color: '#cdd6f4',
    fontSize: '13px',
    width: '180px',
    cursor: 'pointer',
  },
  input: {
    padding: '8px 12px',
    backgroundColor: '#313244',
    border: '1px solid #45475a',
    borderRadius: '4px',
    color: '#cdd6f4',
    fontSize: '13px',
    width: '180px',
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
  presetList: {
    display: 'grid',
    gridTemplateColumns: 'repeat(2, 1fr)',
    gap: '8px',
  },
  presetCard: {
    padding: '12px',
    backgroundColor: '#313244',
    border: '1px solid #45475a',
    borderRadius: '6px',
    cursor: 'pointer',
    transition: 'border-color 0.15s, background-color 0.15s',
  },
  presetCardSelected: {
    borderColor: '#89b4fa',
    backgroundColor: '#313244',
  },
  presetName: {
    fontSize: '13px',
    fontWeight: 500,
    color: '#cdd6f4',
    marginBottom: '4px',
  },
  presetDescription: {
    fontSize: '11px',
    color: '#6c7086',
  },
  progressSection: {
    marginTop: '20px',
  },
  progressBar: {
    height: '8px',
    backgroundColor: '#313244',
    borderRadius: '4px',
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#89b4fa',
    transition: 'width 0.3s',
  },
  progressText: {
    fontSize: '12px',
    color: '#6c7086',
    marginTop: '8px',
    textAlign: 'center',
  },
  footer: {
    display: 'flex',
    justifyContent: 'flex-end',
    gap: '12px',
    marginTop: '24px',
    paddingTop: '16px',
    borderTop: '1px solid #313244',
  },
  button: {
    padding: '10px 20px',
    borderRadius: '4px',
    fontSize: '13px',
    fontWeight: 500,
    cursor: 'pointer',
    border: 'none',
    transition: 'background-color 0.15s',
  },
  cancelButton: {
    backgroundColor: '#45475a',
    color: '#cdd6f4',
  },
  exportButton: {
    backgroundColor: '#89b4fa',
    color: '#1e1e2e',
  },
  exportButtonDisabled: {
    backgroundColor: '#45475a',
    color: '#6c7086',
    cursor: 'not-allowed',
  },
  resultSection: {
    padding: '16px',
    borderRadius: '6px',
    marginTop: '16px',
  },
  resultSuccess: {
    backgroundColor: 'rgba(166, 227, 161, 0.1)',
    border: '1px solid #a6e3a1',
  },
  resultError: {
    backgroundColor: 'rgba(243, 139, 168, 0.1)',
    border: '1px solid #f38ba8',
  },
  resultTitle: {
    fontSize: '14px',
    fontWeight: 500,
    marginBottom: '8px',
  },
  resultSuccessTitle: {
    color: '#a6e3a1',
  },
  resultErrorTitle: {
    color: '#f38ba8',
  },
  resultDetails: {
    fontSize: '12px',
    color: '#a6adc8',
  },
  validationSection: {
    marginTop: '16px',
    marginBottom: '16px',
  },
  validationWarning: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    padding: '10px 12px',
    backgroundColor: 'rgba(249, 226, 175, 0.1)',
    border: '1px solid #f9e2af',
    borderRadius: '6px',
    fontSize: '12px',
    color: '#f9e2af',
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

export function ExportDialog({
  projectId,
  projectName,
  isOpen,
  onClose,
  onExportComplete,
}: ExportDialogProps) {
  const [config, setConfig] = useState<ExportConfig>(() => ({
    ...createDefaultExportConfig(projectId),
    metadata: createDefaultMetadata(projectName),
  }))
  const [selectedPreset, setSelectedPreset] = useState<string | null>('development')
  const [isExporting, setIsExporting] = useState(false)
  const [progress, setProgress] = useState<ExportProgress | null>(null)
  const [result, setResult] = useState<{ success: boolean; message: string } | null>(null)
  const [validationResult, setValidationResult] = useState<ValidationResult | null>(null)
  const [hasValidationErrors, setHasValidationErrors] = useState(false)

  const handleValidationComplete = useCallback((result: ValidationResult) => {
    setValidationResult(result)
    setHasValidationErrors(result.errorCount > 0)
  }, [])

  // Apply preset when selected
  useEffect(() => {
    if (selectedPreset) {
      const preset = DEFAULT_EXPORT_PRESETS.find((p) => p.id === selectedPreset)
      if (preset) {
        setConfig((prev) => ({
          ...prev,
          ...preset.config,
        }))
      }
    }
  }, [selectedPreset])

  const handleExport = async () => {
    setIsExporting(true)
    setProgress(null)
    setResult(null)

    // Add progress listener
    const unsubscribe = ExportService.addProgressListener(config.id, (p) => {
      setProgress(p)
    })

    try {
      const exportResult = await ExportService.startExport(config)

      if (exportResult.success) {
        setResult({
          success: true,
          message: `Exported ${exportResult.stats?.totalAssets || 0} assets (${formatBytes(exportResult.totalSize)}) in ${exportResult.duration}ms`,
        })
      } else {
        setResult({
          success: false,
          message: exportResult.error || 'Export failed',
        })
      }

      onExportComplete?.(exportResult.success)
    } catch (error) {
      setResult({
        success: false,
        message: error instanceof Error ? error.message : 'Export failed',
      })
      onExportComplete?.(false)
    } finally {
      unsubscribe()
      setIsExporting(false)
    }
  }

  const handleClose = () => {
    if (isExporting) {
      ExportService.cancelExport(config.id)
    }
    setResult(null)
    setProgress(null)
    onClose()
  }

  if (!isOpen) return null

  return (
    <div style={styles.overlay} onClick={handleClose}>
      <div style={styles.dialog} onClick={(e) => e.stopPropagation()}>
        <div style={styles.header}>
          <h2 style={styles.title}>Export Project</h2>
          <button style={styles.closeButton} onClick={handleClose}>
            &times;
          </button>
        </div>

        {/* Presets */}
        <div style={styles.section}>
          <div style={styles.sectionTitle}>Quick Presets</div>
          <div style={styles.presetList}>
            {DEFAULT_EXPORT_PRESETS.map((preset) => (
              <div
                key={preset.id}
                style={{
                  ...styles.presetCard,
                  ...(selectedPreset === preset.id ? styles.presetCardSelected : {}),
                }}
                onClick={() => setSelectedPreset(preset.id)}
              >
                <div style={styles.presetName}>{preset.name}</div>
                <div style={styles.presetDescription}>{preset.description}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Format Options */}
        <div style={styles.section}>
          <div style={styles.sectionTitle}>Format Options</div>

          <div style={styles.fieldRow}>
            <span style={styles.label}>Export Format</span>
            <select
              style={styles.select}
              value={config.format}
              onChange={(e) => {
                setConfig((prev) => ({ ...prev, format: e.target.value as ExportFormat }))
                setSelectedPreset(null)
              }}
            >
              <option value="json">JSON</option>
              <option value="typescript">TypeScript</option>
              <option value="lua">Lua</option>
              <option value="binary">Binary</option>
            </select>
          </div>

          <div style={styles.fieldRow}>
            <span style={styles.label}>Target Platform</span>
            <select
              style={styles.select}
              value={config.platform}
              onChange={(e) => {
                setConfig((prev) => ({ ...prev, platform: e.target.value as ExportPlatform }))
                setSelectedPreset(null)
              }}
            >
              <option value="all">All Platforms</option>
              <option value="windows">Windows</option>
              <option value="mac">macOS</option>
              <option value="linux">Linux</option>
              <option value="web">Web</option>
            </select>
          </div>

          <div style={styles.fieldRow}>
            <span style={styles.label}>Compression</span>
            <select
              style={styles.select}
              value={config.compression}
              onChange={(e) => {
                setConfig((prev) => ({
                  ...prev,
                  compression: e.target.value as CompressionLevel,
                }))
                setSelectedPreset(null)
              }}
            >
              <option value="none">None</option>
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>
          </div>
        </div>

        {/* Build Options */}
        <div style={styles.section}>
          <div style={styles.sectionTitle}>Build Options</div>

          <div style={styles.fieldRow}>
            <span style={styles.label}>Include Debug Info</span>
            <Toggle
              checked={config.includeDebug}
              onChange={(checked) => {
                setConfig((prev) => ({ ...prev, includeDebug: checked }))
                setSelectedPreset(null)
              }}
            />
          </div>

          <div style={styles.fieldRow}>
            <span style={styles.label}>Minify Output</span>
            <Toggle
              checked={config.minify}
              onChange={(checked) => {
                setConfig((prev) => ({ ...prev, minify: checked }))
                setSelectedPreset(null)
              }}
            />
          </div>

          <div style={styles.fieldRow}>
            <span style={styles.label}>Include Source Maps</span>
            <Toggle
              checked={config.sourceMaps}
              onChange={(checked) => {
                setConfig((prev) => ({ ...prev, sourceMaps: checked }))
                setSelectedPreset(null)
              }}
            />
          </div>
        </div>

        {/* Pre-Export Validation */}
        <div style={styles.validationSection}>
          <div style={styles.sectionTitle}>Pre-Export Validation</div>
          <ValidationPanel
            projectId={projectId}
            onValidationComplete={handleValidationComplete}
            autoValidate={true}
            compact={false}
          />
          {hasValidationErrors && (
            <div style={styles.validationWarning}>
              ⚠️ Fix validation errors before exporting
            </div>
          )}
        </div>

        {/* Metadata */}
        <div style={styles.section}>
          <div style={styles.sectionTitle}>Metadata</div>

          <div style={styles.fieldRow}>
            <span style={styles.label}>Version</span>
            <input
              type="text"
              style={styles.input}
              value={config.metadata?.version || '1.0.0'}
              onChange={(e) =>
                setConfig((prev) => ({
                  ...prev,
                  metadata: {
                    ...createDefaultMetadata(projectName),
                    ...prev.metadata,
                    version: e.target.value,
                  },
                }))
              }
            />
          </div>

          <div style={styles.fieldRow}>
            <span style={styles.label}>Author</span>
            <input
              type="text"
              style={styles.input}
              value={config.metadata?.author || ''}
              onChange={(e) =>
                setConfig((prev) => ({
                  ...prev,
                  metadata: {
                    ...createDefaultMetadata(projectName),
                    ...prev.metadata,
                    author: e.target.value,
                  },
                }))
              }
              placeholder="Optional"
            />
          </div>
        </div>

        {/* Progress */}
        {isExporting && progress && (
          <div style={styles.progressSection}>
            <div style={styles.progressBar}>
              <div
                style={{
                  ...styles.progressFill,
                  width: `${progress.progress}%`,
                }}
              />
            </div>
            <div style={styles.progressText}>{progress.currentOperation}</div>
          </div>
        )}

        {/* Result */}
        {result && (
          <div
            style={{
              ...styles.resultSection,
              ...(result.success ? styles.resultSuccess : styles.resultError),
            }}
          >
            <div
              style={{
                ...styles.resultTitle,
                ...(result.success ? styles.resultSuccessTitle : styles.resultErrorTitle),
              }}
            >
              {result.success ? 'Export Complete' : 'Export Failed'}
            </div>
            <div style={styles.resultDetails}>{result.message}</div>
          </div>
        )}

        {/* Footer */}
        <div style={styles.footer}>
          <button
            style={{ ...styles.button, ...styles.cancelButton }}
            onClick={handleClose}
          >
            {result ? 'Close' : 'Cancel'}
          </button>
          {!result && (
            <button
              data-testid="export-button"
              style={{
                ...styles.button,
                ...(isExporting || hasValidationErrors ? styles.exportButtonDisabled : styles.exportButton),
              }}
              onClick={handleExport}
              disabled={isExporting || hasValidationErrors}
              title={hasValidationErrors ? 'Fix validation errors before exporting' : 'Export project'}
            >
              {isExporting ? 'Exporting...' : 'Export'}
            </button>
          )}
        </div>
      </div>
    </div>
  )
}

function formatBytes(bytes: number): string {
  if (bytes === 0) return '0 B'
  const k = 1024
  const sizes = ['B', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(2))} ${sizes[i]}`
}

export default ExportDialog
