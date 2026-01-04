/**
 * Script editor page.
 *
 * Main page for visual script editing with node graphs.
 *
 * @module pages/ScriptEditor
 */

import { useState, useCallback, useEffect, type CSSProperties } from 'react'
import { ScriptNodeEditor } from '../components/ScriptNodeEditor'
import { ScriptNodeService } from '../services/ScriptNodeService'
import type {
  ScriptGraph,
  ScriptVariable,
  PortDataType,
  ScriptEditorSelection,
} from '../types/scriptNode'
import {
  createDefaultScriptGraph,
  createDefaultScriptSelection,
  PORT_TYPE_COLORS,
} from '../types/scriptNode'

export interface ScriptEditorProps {
  projectId: string
  scriptId?: string
  onScriptChange?: (script: ScriptGraph) => void
}

const styles: Record<string, CSSProperties> = {
  container: {
    display: 'flex',
    height: '100%',
    backgroundColor: '#1e1e2e',
  },
  sidebar: {
    width: '240px',
    backgroundColor: '#181825',
    borderRight: '1px solid #313244',
    display: 'flex',
    flexDirection: 'column',
    overflow: 'hidden',
  },
  sidebarHeader: {
    padding: '12px',
    borderBottom: '1px solid #313244',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sidebarTitle: {
    color: '#cdd6f4',
    fontSize: '14px',
    fontWeight: 600,
    margin: 0,
  },
  newButton: {
    backgroundColor: '#89b4fa',
    color: '#1e1e2e',
    border: 'none',
    borderRadius: '4px',
    padding: '4px 8px',
    fontSize: '11px',
    cursor: 'pointer',
  },
  scriptList: {
    flex: 1,
    overflowY: 'auto',
    padding: '8px',
  },
  scriptItem: {
    padding: '8px 12px',
    borderRadius: '4px',
    cursor: 'pointer',
    marginBottom: '4px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    fontSize: '12px',
    color: '#a6adc8',
    backgroundColor: 'transparent',
    border: 'none',
    width: '100%',
    textAlign: 'left',
  },
  scriptItemActive: {
    backgroundColor: '#313244',
    color: '#cdd6f4',
  },
  deleteButton: {
    backgroundColor: 'transparent',
    border: 'none',
    color: '#6c7086',
    cursor: 'pointer',
    fontSize: '12px',
    padding: '2px 6px',
    borderRadius: '2px',
  },
  mainArea: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    overflow: 'hidden',
  },
  toolbar: {
    display: 'flex',
    alignItems: 'center',
    padding: '8px 12px',
    backgroundColor: '#181825',
    borderBottom: '1px solid #313244',
    gap: '8px',
  },
  toolbarButton: {
    backgroundColor: '#1e1e2e',
    border: '1px solid #313244',
    borderRadius: '4px',
    color: '#cdd6f4',
    padding: '6px 12px',
    fontSize: '12px',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    gap: '4px',
  },
  scriptNameInput: {
    backgroundColor: '#1e1e2e',
    border: '1px solid #313244',
    borderRadius: '4px',
    color: '#cdd6f4',
    padding: '6px 12px',
    fontSize: '14px',
    fontWeight: 600,
    outline: 'none',
    flex: 1,
    maxWidth: '300px',
  },
  validationBadge: {
    padding: '4px 8px',
    borderRadius: '4px',
    fontSize: '11px',
    marginLeft: 'auto',
  },
  validBadge: {
    backgroundColor: '#a6e3a1',
    color: '#1e1e2e',
  },
  invalidBadge: {
    backgroundColor: '#f38ba8',
    color: '#1e1e2e',
  },
  editorContainer: {
    flex: 1,
    display: 'flex',
    overflow: 'hidden',
  },
  propertiesPanel: {
    width: '240px',
    backgroundColor: '#181825',
    borderLeft: '1px solid #313244',
    overflow: 'auto',
    padding: '12px',
  },
  propertySection: {
    marginBottom: '16px',
  },
  propertyTitle: {
    color: '#cdd6f4',
    fontSize: '12px',
    fontWeight: 600,
    marginBottom: '8px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  addVariableButton: {
    backgroundColor: 'transparent',
    border: '1px solid #313244',
    borderRadius: '4px',
    color: '#89b4fa',
    padding: '2px 6px',
    fontSize: '10px',
    cursor: 'pointer',
  },
  variableItem: {
    display: 'flex',
    alignItems: 'center',
    padding: '6px 8px',
    backgroundColor: '#1e1e2e',
    borderRadius: '4px',
    marginBottom: '4px',
    gap: '8px',
  },
  variableType: {
    width: '8px',
    height: '8px',
    borderRadius: '50%',
  },
  variableName: {
    flex: 1,
    backgroundColor: 'transparent',
    border: 'none',
    color: '#cdd6f4',
    fontSize: '11px',
    outline: 'none',
  },
  variableTypeSelect: {
    backgroundColor: '#181825',
    border: '1px solid #313244',
    borderRadius: '2px',
    color: '#a6adc8',
    fontSize: '10px',
    padding: '2px 4px',
    outline: 'none',
    cursor: 'pointer',
  },
  emptyState: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    height: '100%',
    color: '#6c7086',
    fontSize: '14px',
    textAlign: 'center',
    padding: '40px',
  },
  infoSection: {
    fontSize: '11px',
    color: '#6c7086',
    lineHeight: 1.5,
  },
}

const DATA_TYPES: PortDataType[] = [
  'number',
  'string',
  'boolean',
  'vector2',
  'color',
  'entity',
]

export function ScriptEditor({
  projectId,
  scriptId,
  onScriptChange,
}: ScriptEditorProps) {
  const [scripts, setScripts] = useState<ScriptGraph[]>([])
  const [activeScript, setActiveScript] = useState<ScriptGraph | null>(null)
  const [selection, setSelection] = useState<ScriptEditorSelection>(
    createDefaultScriptSelection()
  )
  const [showProperties, setShowProperties] = useState(true)
  const [validationResult, setValidationResult] = useState<{
    valid: boolean
    errors: string[]
  } | null>(null)

  // Load scripts
  useEffect(() => {
    const loaded = ScriptNodeService.getAll(projectId)
    setScripts(loaded)

    if (scriptId) {
      const script = loaded.find((s) => s.id === scriptId)
      if (script) {
        setActiveScript(script)
      }
    } else if (loaded.length > 0) {
      setActiveScript(loaded[0])
    }
  }, [projectId, scriptId])

  // Validate script when it changes
  useEffect(() => {
    if (activeScript) {
      const result = ScriptNodeService.validateGraph(activeScript)
      setValidationResult(result)
    } else {
      setValidationResult(null)
    }
  }, [activeScript])

  // Save script
  const saveScript = useCallback(
    (script: ScriptGraph) => {
      const saved = ScriptNodeService.save(projectId, script)
      setActiveScript(saved)
      setScripts((prev) => {
        const index = prev.findIndex((s) => s.id === saved.id)
        if (index === -1) {
          return [...prev, saved]
        }
        const updated = [...prev]
        updated[index] = saved
        return updated
      })
      onScriptChange?.(saved)
    },
    [projectId, onScriptChange]
  )

  // Handle graph change from editor
  const handleGraphChange = useCallback(
    (graph: ScriptGraph) => {
      saveScript(graph)
    },
    [saveScript]
  )

  // Create new script
  const handleNewScript = useCallback(() => {
    const script = createDefaultScriptGraph(`Script ${scripts.length + 1}`)
    saveScript(script)
  }, [scripts.length, saveScript])

  // Delete script
  const handleDeleteScript = useCallback(
    (id: string) => {
      ScriptNodeService.delete(projectId, id)
      setScripts((prev) => prev.filter((s) => s.id !== id))
      if (activeScript?.id === id) {
        const remaining = scripts.filter((s) => s.id !== id)
        setActiveScript(remaining[0] || null)
      }
    },
    [projectId, activeScript, scripts]
  )

  // Handle script name change
  const handleNameChange = useCallback(
    (name: string) => {
      if (!activeScript) return
      saveScript({ ...activeScript, name })
    },
    [activeScript, saveScript]
  )

  // Handle add variable
  const handleAddVariable = useCallback(() => {
    if (!activeScript) return
    const updated = ScriptNodeService.createVariable(
      activeScript,
      `Variable${activeScript.variables.length + 1}`,
      'number'
    )
    saveScript(updated)
  }, [activeScript, saveScript])

  // Handle update variable
  const handleUpdateVariable = useCallback(
    (variableId: string, updates: Partial<ScriptVariable>) => {
      if (!activeScript) return
      const updated = ScriptNodeService.updateVariable(
        activeScript,
        variableId,
        updates
      )
      saveScript(updated)
    },
    [activeScript, saveScript]
  )

  // Handle delete variable
  const handleDeleteVariable = useCallback(
    (variableId: string) => {
      if (!activeScript) return
      const updated = ScriptNodeService.removeVariable(activeScript, variableId)
      saveScript(updated)
    },
    [activeScript, saveScript]
  )

  // Get selected node info
  const selectedNode =
    selection.nodeIds.length === 1 && activeScript
      ? activeScript.nodes.find((n) => n.id === selection.nodeIds[0])
      : null

  const selectedNodeDef = selectedNode
    ? ScriptNodeService.getNodeDefinition(selectedNode.type)
    : null

  return (
    <div style={styles.container}>
      {/* Script List Sidebar */}
      <div style={styles.sidebar}>
        <div style={styles.sidebarHeader}>
          <h3 style={styles.sidebarTitle}>Scripts</h3>
          <button style={styles.newButton} onClick={handleNewScript}>
            + New
          </button>
        </div>
        <div style={styles.scriptList}>
          {scripts.map((script) => (
            <button
              key={script.id}
              style={{
                ...styles.scriptItem,
                ...(activeScript?.id === script.id
                  ? styles.scriptItemActive
                  : {}),
              }}
              onClick={() => setActiveScript(script)}
            >
              <span>{script.name}</span>
              <span
                style={styles.deleteButton}
                onClick={(e) => {
                  e.stopPropagation()
                  handleDeleteScript(script.id)
                }}
              >
                ×
              </span>
            </button>
          ))}
          {scripts.length === 0 && (
            <div
              style={{
                color: '#6c7086',
                fontSize: '12px',
                textAlign: 'center',
                padding: '20px',
              }}
            >
              No scripts yet
            </div>
          )}
        </div>
      </div>

      {/* Main Editor Area */}
      <div style={styles.mainArea}>
        {activeScript ? (
          <>
            {/* Toolbar */}
            <div style={styles.toolbar}>
              <input
                style={styles.scriptNameInput}
                value={activeScript.name}
                onChange={(e) => handleNameChange(e.target.value)}
              />
              <button
                style={styles.toolbarButton}
                onClick={() => setShowProperties(!showProperties)}
              >
                {showProperties ? 'Hide' : 'Show'} Properties
              </button>
              {validationResult && (
                <span
                  style={{
                    ...styles.validationBadge,
                    ...(validationResult.valid
                      ? styles.validBadge
                      : styles.invalidBadge),
                  }}
                >
                  {validationResult.valid
                    ? 'Valid'
                    : `${validationResult.errors.length} Error(s)`}
                </span>
              )}
            </div>

            {/* Editor */}
            <div style={styles.editorContainer}>
              <ScriptNodeEditor
                graph={activeScript}
                onGraphChange={handleGraphChange}
                selection={selection}
                onSelectionChange={setSelection}
              />

              {/* Properties Panel */}
              {showProperties && (
                <div style={styles.propertiesPanel}>
                  {/* Variables Section */}
                  <div style={styles.propertySection}>
                    <div style={styles.propertyTitle}>
                      <span>Variables</span>
                      <button
                        style={styles.addVariableButton}
                        onClick={handleAddVariable}
                      >
                        + Add
                      </button>
                    </div>
                    {activeScript.variables.map((variable) => (
                      <div key={variable.id} style={styles.variableItem}>
                        <span
                          style={{
                            ...styles.variableType,
                            backgroundColor: PORT_TYPE_COLORS[variable.dataType],
                          }}
                        />
                        <input
                          style={styles.variableName}
                          value={variable.name}
                          onChange={(e) =>
                            handleUpdateVariable(variable.id, {
                              name: e.target.value,
                            })
                          }
                        />
                        <select
                          style={styles.variableTypeSelect}
                          value={variable.dataType}
                          onChange={(e) =>
                            handleUpdateVariable(variable.id, {
                              dataType: e.target.value as PortDataType,
                            })
                          }
                        >
                          {DATA_TYPES.map((type) => (
                            <option key={type} value={type}>
                              {type}
                            </option>
                          ))}
                        </select>
                        <button
                          style={styles.deleteButton}
                          onClick={() => handleDeleteVariable(variable.id)}
                        >
                          ×
                        </button>
                      </div>
                    ))}
                    {activeScript.variables.length === 0 && (
                      <div style={{ color: '#6c7086', fontSize: '11px' }}>
                        No variables defined
                      </div>
                    )}
                  </div>

                  {/* Selected Node Section */}
                  {selectedNode && selectedNodeDef && (
                    <div style={styles.propertySection}>
                      <div style={styles.propertyTitle}>Selected Node</div>
                      <div style={styles.infoSection}>
                        <div>
                          <strong>Type:</strong> {selectedNodeDef.name}
                        </div>
                        <div>
                          <strong>Category:</strong> {selectedNodeDef.category}
                        </div>
                        <div style={{ marginTop: '8px' }}>
                          {selectedNodeDef.description}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Validation Errors */}
                  {validationResult && !validationResult.valid && (
                    <div style={styles.propertySection}>
                      <div style={styles.propertyTitle}>Validation Errors</div>
                      <div style={{ ...styles.infoSection, color: '#f38ba8' }}>
                        {validationResult.errors.map((error, i) => (
                          <div key={i}>• {error}</div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Help Section */}
                  <div style={styles.propertySection}>
                    <div style={styles.propertyTitle}>Help</div>
                    <div style={styles.infoSection}>
                      <div>
                        <strong>Right-click:</strong> Add nodes
                      </div>
                      <div>
                        <strong>Drag:</strong> Move nodes
                      </div>
                      <div>
                        <strong>Drag port:</strong> Connect nodes
                      </div>
                      <div>
                        <strong>Scroll:</strong> Pan view
                      </div>
                      <div>
                        <strong>Ctrl+Scroll:</strong> Zoom
                      </div>
                      <div>
                        <strong>Delete:</strong> Remove selected
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </>
        ) : (
          <div style={styles.emptyState}>
            <p>No script selected</p>
            <button
              style={{ ...styles.toolbarButton, marginTop: '12px' }}
              onClick={handleNewScript}
            >
              Create New Script
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

export default ScriptEditor
