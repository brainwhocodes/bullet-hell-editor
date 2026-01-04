/**
 * Script node service for managing script graphs.
 *
 * Provides CRUD operations for script graphs, nodes, and connections.
 *
 * @module services/ScriptNodeService
 */

import type {
  ScriptGraph,
  ScriptNode,
  NodeConnection,
  ScriptVariable,
  NodeDefinition,
  PortDataType,
} from '../types/scriptNode'
import {
  BUILT_IN_NODE_DEFINITIONS,
  createDefaultScriptGraph,
  createDefaultScriptNode,
  createDefaultConnection,
  createDefaultVariable,
} from '../types/scriptNode'

const STORAGE_KEY = 'bullet-editor:scripts'

/**
 * Service for managing script graphs.
 */
export class ScriptNodeService {
  private static getStorageKey(projectId: string): string {
    return `${STORAGE_KEY}:${projectId}`
  }

  /**
   * Gets all script graphs for a project.
   */
  static getAll(projectId: string): ScriptGraph[] {
    const stored = localStorage.getItem(this.getStorageKey(projectId))
    return stored ? JSON.parse(stored) : []
  }

  /**
   * Gets a script graph by ID.
   */
  static getById(projectId: string, graphId: string): ScriptGraph | undefined {
    const graphs = this.getAll(projectId)
    return graphs.find((g) => g.id === graphId)
  }

  /**
   * Creates a new script graph.
   */
  static create(projectId: string, name: string): ScriptGraph {
    const graph = createDefaultScriptGraph(name)
    const graphs = this.getAll(projectId)
    graphs.push(graph)
    localStorage.setItem(this.getStorageKey(projectId), JSON.stringify(graphs))
    return graph
  }

  /**
   * Updates an existing script graph.
   */
  static update(
    projectId: string,
    graphId: string,
    updates: Partial<ScriptGraph>
  ): ScriptGraph | undefined {
    const graphs = this.getAll(projectId)
    const index = graphs.findIndex((g) => g.id === graphId)
    if (index === -1) return undefined

    const updated = {
      ...graphs[index],
      ...updates,
      updatedAt: new Date().toISOString(),
    }
    graphs[index] = updated
    localStorage.setItem(this.getStorageKey(projectId), JSON.stringify(graphs))
    return updated
  }

  /**
   * Deletes a script graph.
   */
  static delete(projectId: string, graphId: string): boolean {
    const graphs = this.getAll(projectId)
    const index = graphs.findIndex((g) => g.id === graphId)
    if (index === -1) return false

    graphs.splice(index, 1)
    localStorage.setItem(this.getStorageKey(projectId), JSON.stringify(graphs))
    return true
  }

  /**
   * Saves a complete script graph.
   */
  static save(projectId: string, graph: ScriptGraph): ScriptGraph {
    const graphs = this.getAll(projectId)
    const index = graphs.findIndex((g) => g.id === graph.id)

    const updated = {
      ...graph,
      updatedAt: new Date().toISOString(),
    }

    if (index === -1) {
      graphs.push(updated)
    } else {
      graphs[index] = updated
    }

    localStorage.setItem(this.getStorageKey(projectId), JSON.stringify(graphs))
    return updated
  }

  // Node operations

  /**
   * Adds a node to a graph.
   */
  static addNode(graph: ScriptGraph, node: ScriptNode): ScriptGraph {
    return {
      ...graph,
      nodes: [...graph.nodes, node],
      updatedAt: new Date().toISOString(),
    }
  }

  /**
   * Creates and adds a node to a graph.
   */
  static createNode(
    graph: ScriptGraph,
    nodeType: string,
    position: { x: number; y: number }
  ): ScriptGraph {
    const node = createDefaultScriptNode(nodeType, position)
    return this.addNode(graph, node)
  }

  /**
   * Updates a node in a graph.
   */
  static updateNode(
    graph: ScriptGraph,
    nodeId: string,
    updates: Partial<ScriptNode>
  ): ScriptGraph {
    return {
      ...graph,
      nodes: graph.nodes.map((node) =>
        node.id === nodeId ? { ...node, ...updates } : node
      ),
      updatedAt: new Date().toISOString(),
    }
  }

  /**
   * Removes a node and its connections from a graph.
   */
  static removeNode(graph: ScriptGraph, nodeId: string): ScriptGraph {
    return {
      ...graph,
      nodes: graph.nodes.filter((node) => node.id !== nodeId),
      connections: graph.connections.filter(
        (conn) => conn.sourceNodeId !== nodeId && conn.targetNodeId !== nodeId
      ),
      updatedAt: new Date().toISOString(),
    }
  }

  /**
   * Duplicates a node.
   */
  static duplicateNode(
    graph: ScriptGraph,
    nodeId: string,
    offset: { x: number; y: number } = { x: 50, y: 50 }
  ): ScriptGraph {
    const node = graph.nodes.find((n) => n.id === nodeId)
    if (!node) return graph

    const duplicated: ScriptNode = {
      ...node,
      id: crypto.randomUUID(),
      position: {
        x: node.position.x + offset.x,
        y: node.position.y + offset.y,
      },
    }

    return this.addNode(graph, duplicated)
  }

  // Connection operations

  /**
   * Adds a connection to a graph.
   */
  static addConnection(
    graph: ScriptGraph,
    connection: NodeConnection
  ): ScriptGraph {
    // Validate connection
    if (!this.validateConnection(graph, connection)) {
      return graph
    }

    return {
      ...graph,
      connections: [...graph.connections, connection],
      updatedAt: new Date().toISOString(),
    }
  }

  /**
   * Creates and adds a connection to a graph.
   */
  static createConnection(
    graph: ScriptGraph,
    sourceNodeId: string,
    sourcePortId: string,
    targetNodeId: string,
    targetPortId: string
  ): ScriptGraph {
    const connection = createDefaultConnection(
      sourceNodeId,
      sourcePortId,
      targetNodeId,
      targetPortId
    )
    return this.addConnection(graph, connection)
  }

  /**
   * Removes a connection from a graph.
   */
  static removeConnection(
    graph: ScriptGraph,
    connectionId: string
  ): ScriptGraph {
    return {
      ...graph,
      connections: graph.connections.filter((conn) => conn.id !== connectionId),
      updatedAt: new Date().toISOString(),
    }
  }

  /**
   * Removes all connections to/from a port.
   */
  static removePortConnections(
    graph: ScriptGraph,
    nodeId: string,
    portId: string
  ): ScriptGraph {
    return {
      ...graph,
      connections: graph.connections.filter(
        (conn) =>
          !(conn.sourceNodeId === nodeId && conn.sourcePortId === portId) &&
          !(conn.targetNodeId === nodeId && conn.targetPortId === portId)
      ),
      updatedAt: new Date().toISOString(),
    }
  }

  /**
   * Validates a connection.
   */
  static validateConnection(
    graph: ScriptGraph,
    connection: NodeConnection
  ): boolean {
    const { sourceNodeId, sourcePortId, targetNodeId, targetPortId } = connection

    // Can't connect to same node
    if (sourceNodeId === targetNodeId) return false

    const sourceNode = graph.nodes.find((n) => n.id === sourceNodeId)
    const targetNode = graph.nodes.find((n) => n.id === targetNodeId)
    if (!sourceNode || !targetNode) return false

    const sourceDef = this.getNodeDefinition(sourceNode.type)
    const targetDef = this.getNodeDefinition(targetNode.type)
    if (!sourceDef || !targetDef) return false

    const sourcePort = sourceDef.outputs.find((p) => p.id === sourcePortId)
    const targetPort = targetDef.inputs.find((p) => p.id === targetPortId)
    if (!sourcePort || !targetPort) return false

    // Check data type compatibility
    if (!this.areTypesCompatible(sourcePort.dataType, targetPort.dataType)) {
      return false
    }

    // Check if target port already has a connection (if not allowMultiple)
    if (!targetPort.allowMultiple) {
      const hasConnection = graph.connections.some(
        (conn) =>
          conn.targetNodeId === targetNodeId && conn.targetPortId === targetPortId
      )
      if (hasConnection) return false
    }

    // Check for cycles (flow type only)
    if (sourcePort.dataType === 'flow') {
      if (this.wouldCreateCycle(graph, sourceNodeId, targetNodeId)) {
        return false
      }
    }

    return true
  }

  /**
   * Checks if two port types are compatible.
   */
  static areTypesCompatible(
    sourceType: PortDataType,
    targetType: PortDataType
  ): boolean {
    // Same type is always compatible
    if (sourceType === targetType) return true

    // 'any' type is compatible with everything
    if (sourceType === 'any' || targetType === 'any') return true

    // Number can convert to string
    if (sourceType === 'number' && targetType === 'string') return true

    return false
  }

  /**
   * Checks if adding a connection would create a cycle (for flow connections).
   */
  static wouldCreateCycle(
    graph: ScriptGraph,
    sourceNodeId: string,
    targetNodeId: string
  ): boolean {
    const visited = new Set<string>()

    const dfs = (nodeId: string): boolean => {
      if (nodeId === sourceNodeId) return true
      if (visited.has(nodeId)) return false

      visited.add(nodeId)

      // Find all nodes this node connects to via flow outputs
      const outgoingConnections = graph.connections.filter(
        (conn) => conn.sourceNodeId === nodeId
      )

      for (const conn of outgoingConnections) {
        const targetNode = graph.nodes.find((n) => n.id === conn.targetNodeId)
        if (!targetNode) continue

        const targetDef = this.getNodeDefinition(targetNode.type)
        if (!targetDef) continue

        const targetPort = targetDef.inputs.find(
          (p) => p.id === conn.targetPortId
        )
        if (targetPort?.dataType === 'flow') {
          if (dfs(conn.targetNodeId)) return true
        }
      }

      return false
    }

    return dfs(targetNodeId)
  }

  // Variable operations

  /**
   * Adds a variable to a graph.
   */
  static addVariable(
    graph: ScriptGraph,
    variable: ScriptVariable
  ): ScriptGraph {
    return {
      ...graph,
      variables: [...graph.variables, variable],
      updatedAt: new Date().toISOString(),
    }
  }

  /**
   * Creates and adds a variable to a graph.
   */
  static createVariable(
    graph: ScriptGraph,
    name: string,
    dataType: PortDataType
  ): ScriptGraph {
    const variable = createDefaultVariable(name, dataType)
    return this.addVariable(graph, variable)
  }

  /**
   * Updates a variable in a graph.
   */
  static updateVariable(
    graph: ScriptGraph,
    variableId: string,
    updates: Partial<ScriptVariable>
  ): ScriptGraph {
    return {
      ...graph,
      variables: graph.variables.map((v) =>
        v.id === variableId ? { ...v, ...updates } : v
      ),
      updatedAt: new Date().toISOString(),
    }
  }

  /**
   * Removes a variable from a graph.
   */
  static removeVariable(graph: ScriptGraph, variableId: string): ScriptGraph {
    return {
      ...graph,
      variables: graph.variables.filter((v) => v.id !== variableId),
      updatedAt: new Date().toISOString(),
    }
  }

  // Node definition helpers

  /**
   * Gets a node definition by type.
   */
  static getNodeDefinition(type: string): NodeDefinition | undefined {
    return BUILT_IN_NODE_DEFINITIONS.find((def) => def.type === type)
  }

  /**
   * Gets all available node definitions.
   */
  static getAllNodeDefinitions(): NodeDefinition[] {
    return [...BUILT_IN_NODE_DEFINITIONS]
  }

  /**
   * Gets node definitions by category.
   */
  static getNodeDefinitionsByCategory(
    category: string
  ): NodeDefinition[] {
    return BUILT_IN_NODE_DEFINITIONS.filter((def) => def.category === category)
  }

  /**
   * Gets all node categories.
   */
  static getCategories(): string[] {
    const categories = new Set(BUILT_IN_NODE_DEFINITIONS.map((def) => def.category))
    return Array.from(categories)
  }

  // Graph utilities

  /**
   * Gets all connections for a node.
   */
  static getNodeConnections(
    graph: ScriptGraph,
    nodeId: string
  ): NodeConnection[] {
    return graph.connections.filter(
      (conn) => conn.sourceNodeId === nodeId || conn.targetNodeId === nodeId
    )
  }

  /**
   * Gets input connections for a node.
   */
  static getNodeInputConnections(
    graph: ScriptGraph,
    nodeId: string
  ): NodeConnection[] {
    return graph.connections.filter((conn) => conn.targetNodeId === nodeId)
  }

  /**
   * Gets output connections for a node.
   */
  static getNodeOutputConnections(
    graph: ScriptGraph,
    nodeId: string
  ): NodeConnection[] {
    return graph.connections.filter((conn) => conn.sourceNodeId === nodeId)
  }

  /**
   * Gets all event nodes in a graph.
   */
  static getEventNodes(graph: ScriptGraph): ScriptNode[] {
    return graph.nodes.filter((node) => {
      const def = this.getNodeDefinition(node.type)
      return def?.isEvent
    })
  }

  /**
   * Validates a complete graph.
   */
  static validateGraph(graph: ScriptGraph): { valid: boolean; errors: string[] } {
    const errors: string[] = []

    // Check for at least one event node
    const eventNodes = this.getEventNodes(graph)
    if (eventNodes.length === 0) {
      errors.push('Graph must have at least one event node (entry point)')
    }

    // Check all connections are valid
    for (const conn of graph.connections) {
      if (!this.validateConnection(graph, conn)) {
        errors.push(`Invalid connection: ${conn.id}`)
      }
    }

    // Check all nodes have valid types
    for (const node of graph.nodes) {
      const def = this.getNodeDefinition(node.type)
      if (!def) {
        errors.push(`Unknown node type: ${node.type}`)
      }
    }

    // Check required inputs are connected
    for (const node of graph.nodes) {
      const def = this.getNodeDefinition(node.type)
      if (!def) continue

      for (const input of def.inputs) {
        if (input.required && input.dataType !== 'flow') {
          const hasConnection = graph.connections.some(
            (conn) =>
              conn.targetNodeId === node.id && conn.targetPortId === input.id
          )
          const hasValue = node.values[input.id] !== undefined
          if (!hasConnection && !hasValue) {
            errors.push(
              `Node "${node.label || def.name}" is missing required input "${input.name}"`
            )
          }
        }
      }
    }

    return {
      valid: errors.length === 0,
      errors,
    }
  }

  /**
   * Exports a graph to JSON.
   */
  static exportGraph(graph: ScriptGraph): string {
    return JSON.stringify(graph, null, 2)
  }

  /**
   * Imports a graph from JSON.
   */
  static importGraph(json: string): ScriptGraph {
    const graph = JSON.parse(json) as ScriptGraph
    // Assign new IDs to avoid conflicts
    graph.id = crypto.randomUUID()
    graph.nodes = graph.nodes.map((node) => ({
      ...node,
      id: crypto.randomUUID(),
    }))
    graph.connections = graph.connections.map((conn) => ({
      ...conn,
      id: crypto.randomUUID(),
    }))
    graph.variables = graph.variables.map((v) => ({
      ...v,
      id: crypto.randomUUID(),
    }))
    return graph
  }
}

export default ScriptNodeService
