/**
 * Script node editor component.
 *
 * Visual node-based editor for creating scripts.
 *
 * @module components/ScriptNodeEditor
 */

import {
  useRef,
  useEffect,
  useCallback,
  useState,
  type CSSProperties,
} from 'react'
import type {
  ScriptGraph,
  ScriptNode,
  NodeConnection,
  NodeDefinition,
  NodePort,
  ScriptEditorSelection,
  ScriptEditorViewport,
} from '../types/scriptNode'
import {
  PORT_TYPE_COLORS,
  createDefaultScriptSelection,
  createDefaultScriptViewport,
} from '../types/scriptNode'
import { ScriptNodeService } from '../services/ScriptNodeService'

export interface ScriptNodeEditorProps {
  graph: ScriptGraph
  onGraphChange: (graph: ScriptGraph) => void
  selection?: ScriptEditorSelection
  onSelectionChange?: (selection: ScriptEditorSelection) => void
}

const styles: Record<string, CSSProperties> = {
  container: {
    flex: 1,
    backgroundColor: '#1e1e2e',
    overflow: 'hidden',
    position: 'relative',
  },
  canvas: {
    width: '100%',
    height: '100%',
    cursor: 'grab',
  },
  nodeContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: '100%',
    height: '100%',
    pointerEvents: 'none',
  },
  node: {
    position: 'absolute',
    backgroundColor: '#313244',
    borderRadius: '8px',
    border: '2px solid #45475a',
    minWidth: '160px',
    pointerEvents: 'auto',
    boxShadow: '0 4px 12px rgba(0,0,0,0.3)',
  },
  nodeSelected: {
    borderColor: '#89b4fa',
    boxShadow: '0 0 0 2px rgba(137,180,250,0.3)',
  },
  nodeHeader: {
    padding: '8px 12px',
    borderRadius: '6px 6px 0 0',
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    cursor: 'move',
  },
  nodeTitle: {
    color: '#cdd6f4',
    fontSize: '12px',
    fontWeight: 600,
    flex: 1,
  },
  nodeBody: {
    padding: '8px 0',
  },
  portRow: {
    display: 'flex',
    alignItems: 'center',
    padding: '4px 12px',
    fontSize: '11px',
    color: '#a6adc8',
  },
  portRowInput: {
    justifyContent: 'flex-start',
  },
  portRowOutput: {
    justifyContent: 'flex-end',
  },
  port: {
    width: '12px',
    height: '12px',
    borderRadius: '50%',
    border: '2px solid',
    backgroundColor: '#1e1e2e',
    cursor: 'pointer',
  },
  portInput: {
    marginRight: '8px',
    marginLeft: '-18px',
  },
  portOutput: {
    marginLeft: '8px',
    marginRight: '-18px',
  },
  portLabel: {
    flex: 1,
  },
  portValue: {
    backgroundColor: '#1e1e2e',
    border: '1px solid #45475a',
    borderRadius: '4px',
    color: '#cdd6f4',
    fontSize: '10px',
    padding: '2px 6px',
    width: '60px',
    outline: 'none',
  },
  contextMenu: {
    position: 'fixed',
    backgroundColor: '#1e1e2e',
    border: '1px solid #313244',
    borderRadius: '8px',
    padding: '8px 0',
    minWidth: '200px',
    zIndex: 1000,
    boxShadow: '0 8px 24px rgba(0,0,0,0.4)',
    maxHeight: '400px',
    overflow: 'auto',
  },
  contextMenuCategory: {
    padding: '4px 12px',
    fontSize: '10px',
    fontWeight: 600,
    color: '#6c7086',
    textTransform: 'uppercase',
  },
  contextMenuItem: {
    display: 'flex',
    alignItems: 'center',
    padding: '8px 12px',
    cursor: 'pointer',
    fontSize: '12px',
    color: '#cdd6f4',
    gap: '8px',
    border: 'none',
    backgroundColor: 'transparent',
    width: '100%',
    textAlign: 'left',
  },
  connectionLine: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: '100%',
    height: '100%',
    pointerEvents: 'none',
    zIndex: -1,
  },
}

const NODE_WIDTH = 180
const PORT_HEIGHT = 24
const HEADER_HEIGHT = 36
const GRID_SIZE = 20

interface DragState {
  type: 'none' | 'pan' | 'node' | 'connection'
  nodeId?: string
  startX: number
  startY: number
  offsetX?: number
  offsetY?: number
  sourceNodeId?: string
  sourcePortId?: string
  currentX?: number
  currentY?: number
}

export function ScriptNodeEditor({
  graph,
  onGraphChange,
  selection: externalSelection,
  onSelectionChange,
}: ScriptNodeEditorProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const svgRef = useRef<SVGSVGElement>(null)

  const [viewport, setViewport] = useState<ScriptEditorViewport>(
    createDefaultScriptViewport()
  )
  const [internalSelection, setInternalSelection] =
    useState<ScriptEditorSelection>(createDefaultScriptSelection())
  const [dragState, setDragState] = useState<DragState>({
    type: 'none',
    startX: 0,
    startY: 0,
  })
  const [contextMenu, setContextMenu] = useState<{
    x: number
    y: number
    graphX: number
    graphY: number
  } | null>(null)

  const selection = externalSelection ?? internalSelection
  const setSelection = onSelectionChange ?? setInternalSelection

  // Convert screen coordinates to graph coordinates
  const screenToGraph = useCallback(
    (screenX: number, screenY: number) => {
      return {
        x: (screenX - viewport.panX) / viewport.zoom,
        y: (screenY - viewport.panY) / viewport.zoom,
      }
    },
    [viewport]
  )

  // Convert graph coordinates to screen coordinates
  const graphToScreen = useCallback(
    (graphX: number, graphY: number) => {
      return {
        x: graphX * viewport.zoom + viewport.panX,
        y: graphY * viewport.zoom + viewport.panY,
      }
    },
    [viewport]
  )

  // Get node definition
  const getNodeDef = useCallback((nodeType: string): NodeDefinition | undefined => {
    return ScriptNodeService.getNodeDefinition(nodeType)
  }, [])

  // Calculate node height
  const getNodeHeight = useCallback(
    (node: ScriptNode): number => {
      const def = getNodeDef(node.type)
      if (!def) return HEADER_HEIGHT

      const inputCount = def.inputs.length
      const outputCount = def.outputs.length
      const portCount = Math.max(inputCount, outputCount)

      return HEADER_HEIGHT + portCount * PORT_HEIGHT + 8
    },
    [getNodeDef]
  )

  // Get port position on node
  const getPortPosition = useCallback(
    (
      node: ScriptNode,
      portId: string,
      direction: 'input' | 'output'
    ): { x: number; y: number } | null => {
      const def = getNodeDef(node.type)
      if (!def) return null

      const ports = direction === 'input' ? def.inputs : def.outputs
      const portIndex = ports.findIndex((p) => p.id === portId)
      if (portIndex === -1) return null

      const x =
        direction === 'input'
          ? node.position.x
          : node.position.x + NODE_WIDTH
      const y = node.position.y + HEADER_HEIGHT + portIndex * PORT_HEIGHT + 12

      return { x, y }
    },
    [getNodeDef]
  )

  // Handle mouse down
  const handleMouseDown = useCallback(
    (e: React.MouseEvent) => {
      if (e.button === 2) return // Right click handled by context menu

      const container = containerRef.current
      if (!container) return

      const rect = container.getBoundingClientRect()
      const x = e.clientX - rect.left
      const y = e.clientY - rect.top

      // Start panning
      setDragState({
        type: 'pan',
        startX: e.clientX,
        startY: e.clientY,
        offsetX: viewport.panX,
        offsetY: viewport.panY,
      })

      // Clear selection when clicking empty space
      setSelection({ nodeIds: [], connectionIds: [] })
    },
    [viewport, setSelection]
  )

  // Handle mouse move
  const handleMouseMove = useCallback(
    (e: React.MouseEvent) => {
      if (dragState.type === 'none') return

      if (dragState.type === 'pan') {
        const deltaX = e.clientX - dragState.startX
        const deltaY = e.clientY - dragState.startY
        setViewport((prev) => ({
          ...prev,
          panX: (dragState.offsetX ?? 0) + deltaX,
          panY: (dragState.offsetY ?? 0) + deltaY,
        }))
      } else if (dragState.type === 'node' && dragState.nodeId) {
        const container = containerRef.current
        if (!container) return

        const rect = container.getBoundingClientRect()
        const graphPos = screenToGraph(
          e.clientX - rect.left,
          e.clientY - rect.top
        )

        // Snap to grid
        const snappedX =
          Math.round((graphPos.x - (dragState.offsetX ?? 0)) / GRID_SIZE) *
          GRID_SIZE
        const snappedY =
          Math.round((graphPos.y - (dragState.offsetY ?? 0)) / GRID_SIZE) *
          GRID_SIZE

        const updated = ScriptNodeService.updateNode(graph, dragState.nodeId, {
          position: { x: snappedX, y: snappedY },
        })
        onGraphChange(updated)
      } else if (dragState.type === 'connection') {
        const container = containerRef.current
        if (!container) return

        const rect = container.getBoundingClientRect()
        setDragState((prev) => ({
          ...prev,
          currentX: e.clientX - rect.left,
          currentY: e.clientY - rect.top,
        }))
      }
    },
    [dragState, screenToGraph, graph, onGraphChange]
  )

  // Handle mouse up
  const handleMouseUp = useCallback(
    (e: React.MouseEvent) => {
      if (dragState.type === 'connection' && dragState.sourceNodeId && dragState.sourcePortId) {
        // Check if we're over a port
        const container = containerRef.current
        if (container) {
          const rect = container.getBoundingClientRect()
          const graphPos = screenToGraph(
            e.clientX - rect.left,
            e.clientY - rect.top
          )

          // Find target port
          for (const node of graph.nodes) {
            const def = getNodeDef(node.type)
            if (!def) continue

            for (const port of def.inputs) {
              const portPos = getPortPosition(node, port.id, 'input')
              if (!portPos) continue

              const dist = Math.sqrt(
                Math.pow(graphPos.x - portPos.x, 2) +
                  Math.pow(graphPos.y - portPos.y, 2)
              )

              if (dist < 15) {
                // Create connection
                const updated = ScriptNodeService.createConnection(
                  graph,
                  dragState.sourceNodeId,
                  dragState.sourcePortId,
                  node.id,
                  port.id
                )
                onGraphChange(updated)
                break
              }
            }
          }
        }
      }

      setDragState({ type: 'none', startX: 0, startY: 0 })
    },
    [dragState, graph, screenToGraph, getNodeDef, getPortPosition, onGraphChange]
  )

  // Handle wheel for zooming
  const handleWheel = useCallback(
    (e: React.WheelEvent) => {
      e.preventDefault()

      const container = containerRef.current
      if (!container) return

      const rect = container.getBoundingClientRect()
      const mouseX = e.clientX - rect.left
      const mouseY = e.clientY - rect.top

      const zoomFactor = e.deltaY > 0 ? 0.9 : 1.1
      const newZoom = Math.max(0.25, Math.min(2, viewport.zoom * zoomFactor))

      // Zoom centered on mouse position
      const mouseGraphX = (mouseX - viewport.panX) / viewport.zoom
      const mouseGraphY = (mouseY - viewport.panY) / viewport.zoom

      setViewport({
        zoom: newZoom,
        panX: mouseX - mouseGraphX * newZoom,
        panY: mouseY - mouseGraphY * newZoom,
      })
    },
    [viewport]
  )

  // Handle context menu
  const handleContextMenu = useCallback(
    (e: React.MouseEvent) => {
      e.preventDefault()

      const container = containerRef.current
      if (!container) return

      const rect = container.getBoundingClientRect()
      const graphPos = screenToGraph(
        e.clientX - rect.left,
        e.clientY - rect.top
      )

      setContextMenu({
        x: e.clientX,
        y: e.clientY,
        graphX: graphPos.x,
        graphY: graphPos.y,
      })
    },
    [screenToGraph]
  )

  // Handle node mouse down
  const handleNodeMouseDown = useCallback(
    (e: React.MouseEvent, nodeId: string) => {
      e.stopPropagation()

      const container = containerRef.current
      if (!container) return

      const node = graph.nodes.find((n) => n.id === nodeId)
      if (!node) return

      const rect = container.getBoundingClientRect()
      const graphPos = screenToGraph(
        e.clientX - rect.left,
        e.clientY - rect.top
      )

      setDragState({
        type: 'node',
        nodeId,
        startX: e.clientX,
        startY: e.clientY,
        offsetX: graphPos.x - node.position.x,
        offsetY: graphPos.y - node.position.y,
      })

      setSelection({
        nodeIds: [nodeId],
        connectionIds: [],
      })
    },
    [graph.nodes, screenToGraph, setSelection]
  )

  // Handle port mouse down (start connection)
  const handlePortMouseDown = useCallback(
    (e: React.MouseEvent, nodeId: string, portId: string) => {
      e.stopPropagation()

      const container = containerRef.current
      if (!container) return

      const rect = container.getBoundingClientRect()

      setDragState({
        type: 'connection',
        startX: e.clientX,
        startY: e.clientY,
        sourceNodeId: nodeId,
        sourcePortId: portId,
        currentX: e.clientX - rect.left,
        currentY: e.clientY - rect.top,
      })
    },
    []
  )

  // Handle add node
  const handleAddNode = useCallback(
    (nodeType: string) => {
      if (!contextMenu) return

      const updated = ScriptNodeService.createNode(graph, nodeType, {
        x: Math.round(contextMenu.graphX / GRID_SIZE) * GRID_SIZE,
        y: Math.round(contextMenu.graphY / GRID_SIZE) * GRID_SIZE,
      })
      onGraphChange(updated)
      setContextMenu(null)
    },
    [contextMenu, graph, onGraphChange]
  )

  // Handle delete selected
  const handleDeleteSelected = useCallback(() => {
    let updated = graph
    for (const nodeId of selection.nodeIds) {
      updated = ScriptNodeService.removeNode(updated, nodeId)
    }
    for (const connId of selection.connectionIds) {
      updated = ScriptNodeService.removeConnection(updated, connId)
    }
    onGraphChange(updated)
    setSelection({ nodeIds: [], connectionIds: [] })
  }, [graph, selection, onGraphChange, setSelection])

  // Handle keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Delete' || e.key === 'Backspace') {
        if (selection.nodeIds.length > 0 || selection.connectionIds.length > 0) {
          handleDeleteSelected()
        }
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [selection, handleDeleteSelected])

  // Close context menu on click outside
  useEffect(() => {
    const handleClick = () => setContextMenu(null)
    if (contextMenu) {
      window.addEventListener('click', handleClick)
      return () => window.removeEventListener('click', handleClick)
    }
  }, [contextMenu])

  // Render connection line
  const renderConnection = useCallback(
    (conn: NodeConnection) => {
      const sourceNode = graph.nodes.find((n) => n.id === conn.sourceNodeId)
      const targetNode = graph.nodes.find((n) => n.id === conn.targetNodeId)
      if (!sourceNode || !targetNode) return null

      const sourcePos = getPortPosition(sourceNode, conn.sourcePortId, 'output')
      const targetPos = getPortPosition(targetNode, conn.targetPortId, 'input')
      if (!sourcePos || !targetPos) return null

      const sourceScreen = graphToScreen(sourcePos.x, sourcePos.y)
      const targetScreen = graphToScreen(targetPos.x, targetPos.y)

      const sourceDef = getNodeDef(sourceNode.type)
      const sourcePort = sourceDef?.outputs.find((p) => p.id === conn.sourcePortId)
      const color = sourcePort
        ? PORT_TYPE_COLORS[sourcePort.dataType]
        : '#6c7086'

      const dx = targetScreen.x - sourceScreen.x
      const controlOffset = Math.min(Math.abs(dx) * 0.5, 100)

      const path = `M ${sourceScreen.x} ${sourceScreen.y} C ${sourceScreen.x + controlOffset} ${sourceScreen.y}, ${targetScreen.x - controlOffset} ${targetScreen.y}, ${targetScreen.x} ${targetScreen.y}`

      const isSelected = selection.connectionIds.includes(conn.id)

      return (
        <path
          key={conn.id}
          d={path}
          fill="none"
          stroke={isSelected ? '#89b4fa' : color}
          strokeWidth={isSelected ? 3 : 2}
          onClick={(e) => {
            e.stopPropagation()
            setSelection({ nodeIds: [], connectionIds: [conn.id] })
          }}
          style={{ cursor: 'pointer', pointerEvents: 'stroke' }}
        />
      )
    },
    [graph.nodes, getPortPosition, graphToScreen, getNodeDef, selection, setSelection]
  )

  // Render dragging connection
  const renderDraggingConnection = useCallback(() => {
    if (
      dragState.type !== 'connection' ||
      !dragState.sourceNodeId ||
      !dragState.sourcePortId
    )
      return null

    const sourceNode = graph.nodes.find((n) => n.id === dragState.sourceNodeId)
    if (!sourceNode) return null

    const sourcePos = getPortPosition(
      sourceNode,
      dragState.sourcePortId,
      'output'
    )
    if (!sourcePos) return null

    const sourceScreen = graphToScreen(sourcePos.x, sourcePos.y)
    const targetX = dragState.currentX ?? 0
    const targetY = dragState.currentY ?? 0

    const dx = targetX - sourceScreen.x
    const controlOffset = Math.min(Math.abs(dx) * 0.5, 100)

    const path = `M ${sourceScreen.x} ${sourceScreen.y} C ${sourceScreen.x + controlOffset} ${sourceScreen.y}, ${targetX - controlOffset} ${targetY}, ${targetX} ${targetY}`

    return (
      <path
        d={path}
        fill="none"
        stroke="#89b4fa"
        strokeWidth={2}
        strokeDasharray="5,5"
      />
    )
  }, [dragState, graph.nodes, getPortPosition, graphToScreen])

  // Render node
  const renderNode = useCallback(
    (node: ScriptNode) => {
      const def = getNodeDef(node.type)
      if (!def) return null

      const screenPos = graphToScreen(node.position.x, node.position.y)
      const isSelected = selection.nodeIds.includes(node.id)

      return (
        <div
          key={node.id}
          style={{
            ...styles.node,
            ...(isSelected ? styles.nodeSelected : {}),
            left: screenPos.x,
            top: screenPos.y,
            width: NODE_WIDTH * viewport.zoom,
            transform: `scale(${viewport.zoom})`,
            transformOrigin: 'top left',
          }}
          onMouseDown={(e) => handleNodeMouseDown(e, node.id)}
        >
          <div
            style={{
              ...styles.nodeHeader,
              backgroundColor: def.color,
            }}
          >
            <span style={styles.nodeTitle}>{node.label || def.name}</span>
          </div>
          <div style={styles.nodeBody}>
            {def.inputs.map((port, i) => (
              <div
                key={port.id}
                style={{ ...styles.portRow, ...styles.portRowInput }}
              >
                <div
                  style={{
                    ...styles.port,
                    ...styles.portInput,
                    borderColor: PORT_TYPE_COLORS[port.dataType],
                  }}
                  onMouseDown={(e) => e.stopPropagation()}
                />
                <span style={styles.portLabel}>{port.name}</span>
                {port.dataType !== 'flow' && !graph.connections.some(
                  (c) => c.targetNodeId === node.id && c.targetPortId === port.id
                ) && (
                  <input
                    style={styles.portValue}
                    value={String(node.values[port.id] ?? port.defaultValue ?? '')}
                    onChange={(e) => {
                      const updated = ScriptNodeService.updateNode(graph, node.id, {
                        values: {
                          ...node.values,
                          [port.id]: e.target.value,
                        },
                      })
                      onGraphChange(updated)
                    }}
                    onClick={(e) => e.stopPropagation()}
                    onMouseDown={(e) => e.stopPropagation()}
                  />
                )}
              </div>
            ))}
            {def.outputs.map((port) => (
              <div
                key={port.id}
                style={{ ...styles.portRow, ...styles.portRowOutput }}
              >
                <span style={styles.portLabel}>{port.name}</span>
                <div
                  style={{
                    ...styles.port,
                    ...styles.portOutput,
                    borderColor: PORT_TYPE_COLORS[port.dataType],
                  }}
                  onMouseDown={(e) =>
                    handlePortMouseDown(e, node.id, port.id)
                  }
                />
              </div>
            ))}
          </div>
        </div>
      )
    },
    [
      getNodeDef,
      graphToScreen,
      selection.nodeIds,
      viewport.zoom,
      graph,
      handleNodeMouseDown,
      handlePortMouseDown,
      onGraphChange,
    ]
  )

  // Group node definitions by category
  const nodesByCategory = ScriptNodeService.getCategories().map((category) => ({
    category,
    nodes: ScriptNodeService.getNodeDefinitionsByCategory(category),
  }))

  return (
    <div
      ref={containerRef}
      style={styles.container}
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onWheel={handleWheel}
      onContextMenu={handleContextMenu}
    >
      {/* Grid background */}
      <svg
        style={{
          position: 'absolute',
          width: '100%',
          height: '100%',
          pointerEvents: 'none',
        }}
      >
        <defs>
          <pattern
            id="grid"
            width={GRID_SIZE * viewport.zoom}
            height={GRID_SIZE * viewport.zoom}
            patternUnits="userSpaceOnUse"
            x={viewport.panX % (GRID_SIZE * viewport.zoom)}
            y={viewport.panY % (GRID_SIZE * viewport.zoom)}
          >
            <circle
              cx={GRID_SIZE * viewport.zoom / 2}
              cy={GRID_SIZE * viewport.zoom / 2}
              r={1}
              fill="#313244"
            />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#grid)" />
      </svg>

      {/* Connections */}
      <svg
        ref={svgRef}
        style={{
          position: 'absolute',
          width: '100%',
          height: '100%',
          pointerEvents: 'none',
          overflow: 'visible',
        }}
      >
        {graph.connections.map(renderConnection)}
        {renderDraggingConnection()}
      </svg>

      {/* Nodes */}
      <div style={styles.nodeContainer}>
        {graph.nodes.map(renderNode)}
      </div>

      {/* Context menu */}
      {contextMenu && (
        <div
          style={{
            ...styles.contextMenu,
            left: contextMenu.x,
            top: contextMenu.y,
          }}
          onClick={(e) => e.stopPropagation()}
        >
          {nodesByCategory.map(({ category, nodes }) => (
            <div key={category}>
              <div style={styles.contextMenuCategory}>{category}</div>
              {nodes.map((nodeDef) => (
                <button
                  key={nodeDef.type}
                  style={styles.contextMenuItem}
                  onClick={() => handleAddNode(nodeDef.type)}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = '#313244'
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = 'transparent'
                  }}
                >
                  <span
                    style={{
                      width: '8px',
                      height: '8px',
                      borderRadius: '50%',
                      backgroundColor: nodeDef.color,
                    }}
                  />
                  {nodeDef.name}
                </button>
              ))}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default ScriptNodeEditor
