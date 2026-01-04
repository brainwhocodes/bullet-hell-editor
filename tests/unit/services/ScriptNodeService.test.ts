/**
 * Script node service unit tests.
 *
 * @module tests/unit/services/ScriptNodeService
 */

import { describe, it, expect, beforeEach, afterEach } from 'vitest'
import { ScriptNodeService } from '../../../src/renderer/src/services/ScriptNodeService'
import {
  createDefaultScriptGraph,
  createDefaultScriptNode,
  createDefaultConnection,
  createDefaultVariable,
  BUILT_IN_NODE_DEFINITIONS,
} from '../../../src/renderer/src/types/scriptNode'

describe('ScriptNodeService', () => {
  const projectId = 'test-project'

  beforeEach(() => {
    localStorage.clear()
  })

  afterEach(() => {
    localStorage.clear()
  })

  describe('getAll', () => {
    it('should return empty array when no scripts exist', () => {
      const scripts = ScriptNodeService.getAll(projectId)
      expect(scripts).toEqual([])
    })

    it('should return all scripts for a project', () => {
      const script1 = ScriptNodeService.create(projectId, 'Script 1')
      const script2 = ScriptNodeService.create(projectId, 'Script 2')

      const scripts = ScriptNodeService.getAll(projectId)

      expect(scripts).toHaveLength(2)
      expect(scripts.map((s) => s.name)).toContain('Script 1')
      expect(scripts.map((s) => s.name)).toContain('Script 2')
    })
  })

  describe('getById', () => {
    it('should return undefined for non-existent script', () => {
      const script = ScriptNodeService.getById(projectId, 'non-existent')
      expect(script).toBeUndefined()
    })

    it('should return the correct script', () => {
      const created = ScriptNodeService.create(projectId, 'Test Script')
      const retrieved = ScriptNodeService.getById(projectId, created.id)

      expect(retrieved).toBeDefined()
      expect(retrieved?.name).toBe('Test Script')
    })
  })

  describe('create', () => {
    it('should create a new script with default values', () => {
      const script = ScriptNodeService.create(projectId, 'New Script')

      expect(script.id).toBeDefined()
      expect(script.name).toBe('New Script')
      expect(script.nodes).toEqual([])
      expect(script.connections).toEqual([])
      expect(script.variables).toEqual([])
    })

    it('should persist the script', () => {
      const created = ScriptNodeService.create(projectId, 'Persisted Script')
      const retrieved = ScriptNodeService.getAll(projectId)

      expect(retrieved).toHaveLength(1)
      expect(retrieved[0].id).toBe(created.id)
    })
  })

  describe('update', () => {
    it('should update script properties', () => {
      const script = ScriptNodeService.create(projectId, 'Original')
      const updated = ScriptNodeService.update(projectId, script.id, {
        name: 'Updated',
        description: 'New description',
      })

      expect(updated?.name).toBe('Updated')
      expect(updated?.description).toBe('New description')
    })

    it('should return undefined for non-existent script', () => {
      const updated = ScriptNodeService.update(projectId, 'non-existent', {
        name: 'Test',
      })
      expect(updated).toBeUndefined()
    })
  })

  describe('delete', () => {
    it('should delete a script', () => {
      const script = ScriptNodeService.create(projectId, 'To Delete')
      const deleted = ScriptNodeService.delete(projectId, script.id)

      expect(deleted).toBe(true)
      expect(ScriptNodeService.getById(projectId, script.id)).toBeUndefined()
    })

    it('should return false for non-existent script', () => {
      const deleted = ScriptNodeService.delete(projectId, 'non-existent')
      expect(deleted).toBe(false)
    })
  })

  describe('addNode', () => {
    it('should add a node to the graph', () => {
      const graph = createDefaultScriptGraph()
      const node = createDefaultScriptNode('flow/start', { x: 100, y: 100 })

      const updated = ScriptNodeService.addNode(graph, node)

      expect(updated.nodes).toHaveLength(1)
      expect(updated.nodes[0].type).toBe('flow/start')
    })
  })

  describe('createNode', () => {
    it('should create and add a node to the graph', () => {
      const graph = createDefaultScriptGraph()

      const updated = ScriptNodeService.createNode(graph, 'flow/branch', {
        x: 200,
        y: 200,
      })

      expect(updated.nodes).toHaveLength(1)
      expect(updated.nodes[0].type).toBe('flow/branch')
      expect(updated.nodes[0].position).toEqual({ x: 200, y: 200 })
    })
  })

  describe('updateNode', () => {
    it('should update node properties', () => {
      let graph = createDefaultScriptGraph()
      const node = createDefaultScriptNode('flow/start', { x: 100, y: 100 })
      graph = ScriptNodeService.addNode(graph, node)

      const updated = ScriptNodeService.updateNode(graph, node.id, {
        position: { x: 200, y: 200 },
        collapsed: true,
      })

      expect(updated.nodes[0].position).toEqual({ x: 200, y: 200 })
      expect(updated.nodes[0].collapsed).toBe(true)
    })
  })

  describe('removeNode', () => {
    it('should remove a node from the graph', () => {
      let graph = createDefaultScriptGraph()
      const node = createDefaultScriptNode('flow/start', { x: 100, y: 100 })
      graph = ScriptNodeService.addNode(graph, node)

      const updated = ScriptNodeService.removeNode(graph, node.id)

      expect(updated.nodes).toHaveLength(0)
    })

    it('should also remove connections to/from the node', () => {
      let graph = createDefaultScriptGraph()
      const node1 = createDefaultScriptNode('flow/start', { x: 100, y: 100 })
      const node2 = createDefaultScriptNode('flow/delay', { x: 300, y: 100 })
      graph = ScriptNodeService.addNode(graph, node1)
      graph = ScriptNodeService.addNode(graph, node2)

      const connection = createDefaultConnection(node1.id, 'out', node2.id, 'in')
      graph = ScriptNodeService.addConnection(graph, connection)

      const updated = ScriptNodeService.removeNode(graph, node1.id)

      expect(updated.nodes).toHaveLength(1)
      expect(updated.connections).toHaveLength(0)
    })
  })

  describe('duplicateNode', () => {
    it('should duplicate a node with offset', () => {
      let graph = createDefaultScriptGraph()
      const node = createDefaultScriptNode('flow/start', { x: 100, y: 100 })
      graph = ScriptNodeService.addNode(graph, node)

      const updated = ScriptNodeService.duplicateNode(graph, node.id)

      expect(updated.nodes).toHaveLength(2)
      expect(updated.nodes[1].type).toBe('flow/start')
      expect(updated.nodes[1].position.x).toBe(150) // 100 + default offset 50
      expect(updated.nodes[1].position.y).toBe(150)
    })
  })

  describe('addConnection', () => {
    it('should add a valid connection', () => {
      let graph = createDefaultScriptGraph()
      const startNode = createDefaultScriptNode('flow/start', { x: 100, y: 100 })
      const delayNode = createDefaultScriptNode('flow/delay', { x: 300, y: 100 })
      graph = ScriptNodeService.addNode(graph, startNode)
      graph = ScriptNodeService.addNode(graph, delayNode)

      const connection = createDefaultConnection(
        startNode.id,
        'out',
        delayNode.id,
        'in'
      )
      const updated = ScriptNodeService.addConnection(graph, connection)

      expect(updated.connections).toHaveLength(1)
    })

    it('should reject connection to same node', () => {
      let graph = createDefaultScriptGraph()
      const node = createDefaultScriptNode('flow/sequence', { x: 100, y: 100 })
      graph = ScriptNodeService.addNode(graph, node)

      const connection = createDefaultConnection(node.id, 'out1', node.id, 'in')
      const updated = ScriptNodeService.addConnection(graph, connection)

      // Should not add the connection
      expect(updated.connections).toHaveLength(0)
    })
  })

  describe('removeConnection', () => {
    it('should remove a connection', () => {
      let graph = createDefaultScriptGraph()
      const startNode = createDefaultScriptNode('flow/start', { x: 100, y: 100 })
      const delayNode = createDefaultScriptNode('flow/delay', { x: 300, y: 100 })
      graph = ScriptNodeService.addNode(graph, startNode)
      graph = ScriptNodeService.addNode(graph, delayNode)

      const connection = createDefaultConnection(
        startNode.id,
        'out',
        delayNode.id,
        'in'
      )
      graph = ScriptNodeService.addConnection(graph, connection)

      const updated = ScriptNodeService.removeConnection(graph, connection.id)

      expect(updated.connections).toHaveLength(0)
    })
  })

  describe('validateConnection', () => {
    it('should validate compatible types', () => {
      let graph = createDefaultScriptGraph()
      const startNode = createDefaultScriptNode('flow/start', { x: 100, y: 100 })
      const delayNode = createDefaultScriptNode('flow/delay', { x: 300, y: 100 })
      graph = ScriptNodeService.addNode(graph, startNode)
      graph = ScriptNodeService.addNode(graph, delayNode)

      const connection = createDefaultConnection(
        startNode.id,
        'out',
        delayNode.id,
        'in'
      )

      expect(ScriptNodeService.validateConnection(graph, connection)).toBe(true)
    })

    it('should reject incompatible types', () => {
      let graph = createDefaultScriptGraph()
      const addNode = createDefaultScriptNode('math/add', { x: 100, y: 100 })
      const delayNode = createDefaultScriptNode('flow/delay', { x: 300, y: 100 })
      graph = ScriptNodeService.addNode(graph, addNode)
      graph = ScriptNodeService.addNode(graph, delayNode)

      // Trying to connect number output to flow input
      const connection = createDefaultConnection(
        addNode.id,
        'result',
        delayNode.id,
        'in'
      )

      expect(ScriptNodeService.validateConnection(graph, connection)).toBe(false)
    })
  })

  describe('areTypesCompatible', () => {
    it('should return true for same types', () => {
      expect(ScriptNodeService.areTypesCompatible('number', 'number')).toBe(true)
      expect(ScriptNodeService.areTypesCompatible('string', 'string')).toBe(true)
    })

    it('should return true when any type is involved', () => {
      expect(ScriptNodeService.areTypesCompatible('any', 'number')).toBe(true)
      expect(ScriptNodeService.areTypesCompatible('string', 'any')).toBe(true)
    })

    it('should allow number to string conversion', () => {
      expect(ScriptNodeService.areTypesCompatible('number', 'string')).toBe(true)
    })

    it('should return false for incompatible types', () => {
      expect(ScriptNodeService.areTypesCompatible('boolean', 'number')).toBe(
        false
      )
      expect(ScriptNodeService.areTypesCompatible('entity', 'string')).toBe(
        false
      )
    })
  })

  describe('addVariable', () => {
    it('should add a variable to the graph', () => {
      const graph = createDefaultScriptGraph()
      const variable = createDefaultVariable('score', 'number')

      const updated = ScriptNodeService.addVariable(graph, variable)

      expect(updated.variables).toHaveLength(1)
      expect(updated.variables[0].name).toBe('score')
    })
  })

  describe('createVariable', () => {
    it('should create and add a variable', () => {
      const graph = createDefaultScriptGraph()

      const updated = ScriptNodeService.createVariable(graph, 'health', 'number')

      expect(updated.variables).toHaveLength(1)
      expect(updated.variables[0].name).toBe('health')
      expect(updated.variables[0].dataType).toBe('number')
    })
  })

  describe('updateVariable', () => {
    it('should update variable properties', () => {
      let graph = createDefaultScriptGraph()
      const variable = createDefaultVariable('original', 'number')
      graph = ScriptNodeService.addVariable(graph, variable)

      const updated = ScriptNodeService.updateVariable(graph, variable.id, {
        name: 'updated',
        exposed: true,
      })

      expect(updated.variables[0].name).toBe('updated')
      expect(updated.variables[0].exposed).toBe(true)
    })
  })

  describe('removeVariable', () => {
    it('should remove a variable', () => {
      let graph = createDefaultScriptGraph()
      const variable = createDefaultVariable('toRemove', 'number')
      graph = ScriptNodeService.addVariable(graph, variable)

      const updated = ScriptNodeService.removeVariable(graph, variable.id)

      expect(updated.variables).toHaveLength(0)
    })
  })

  describe('getNodeDefinition', () => {
    it('should return definition for built-in nodes', () => {
      const startDef = ScriptNodeService.getNodeDefinition('flow/start')
      expect(startDef).toBeDefined()
      expect(startDef?.name).toBe('Start')

      const branchDef = ScriptNodeService.getNodeDefinition('flow/branch')
      expect(branchDef).toBeDefined()
      expect(branchDef?.name).toBe('Branch')
    })

    it('should return undefined for unknown node types', () => {
      const def = ScriptNodeService.getNodeDefinition('unknown/node')
      expect(def).toBeUndefined()
    })
  })

  describe('getAllNodeDefinitions', () => {
    it('should return all built-in node definitions', () => {
      const defs = ScriptNodeService.getAllNodeDefinitions()
      expect(defs.length).toBeGreaterThan(0)
      expect(defs).toEqual(BUILT_IN_NODE_DEFINITIONS)
    })
  })

  describe('getNodeDefinitionsByCategory', () => {
    it('should filter definitions by category', () => {
      const flowNodes = ScriptNodeService.getNodeDefinitionsByCategory('flow')
      expect(flowNodes.every((n) => n.category === 'flow')).toBe(true)
      expect(flowNodes.length).toBeGreaterThan(0)
    })
  })

  describe('getCategories', () => {
    it('should return all unique categories', () => {
      const categories = ScriptNodeService.getCategories()
      expect(categories).toContain('flow')
      expect(categories).toContain('events')
      expect(categories).toContain('actions')
      expect(categories).toContain('math')
      expect(categories).toContain('logic')
    })
  })

  describe('getEventNodes', () => {
    it('should return only event nodes', () => {
      let graph = createDefaultScriptGraph()
      const startNode = createDefaultScriptNode('flow/start', { x: 100, y: 100 })
      const delayNode = createDefaultScriptNode('flow/delay', { x: 300, y: 100 })
      const updateNode = createDefaultScriptNode('events/onUpdate', {
        x: 500,
        y: 100,
      })
      graph = ScriptNodeService.addNode(graph, startNode)
      graph = ScriptNodeService.addNode(graph, delayNode)
      graph = ScriptNodeService.addNode(graph, updateNode)

      const eventNodes = ScriptNodeService.getEventNodes(graph)

      // start and onUpdate are event nodes
      expect(eventNodes).toHaveLength(2)
      expect(eventNodes.map((n) => n.type)).toContain('flow/start')
      expect(eventNodes.map((n) => n.type)).toContain('events/onUpdate')
    })
  })

  describe('validateGraph', () => {
    it('should be invalid without event nodes', () => {
      let graph = createDefaultScriptGraph()
      const delayNode = createDefaultScriptNode('flow/delay', { x: 100, y: 100 })
      graph = ScriptNodeService.addNode(graph, delayNode)

      const result = ScriptNodeService.validateGraph(graph)

      expect(result.valid).toBe(false)
      expect(result.errors).toContain(
        'Graph must have at least one event node (entry point)'
      )
    })

    it('should be valid with event nodes', () => {
      let graph = createDefaultScriptGraph()
      const startNode = createDefaultScriptNode('flow/start', { x: 100, y: 100 })
      graph = ScriptNodeService.addNode(graph, startNode)

      const result = ScriptNodeService.validateGraph(graph)

      expect(result.valid).toBe(true)
      expect(result.errors).toHaveLength(0)
    })
  })

  describe('exportGraph', () => {
    it('should export graph to JSON string', () => {
      let graph = createDefaultScriptGraph('Export Test')
      const node = createDefaultScriptNode('flow/start', { x: 100, y: 100 })
      graph = ScriptNodeService.addNode(graph, node)

      const json = ScriptNodeService.exportGraph(graph)
      const parsed = JSON.parse(json)

      expect(parsed.name).toBe('Export Test')
      expect(parsed.nodes).toHaveLength(1)
    })
  })

  describe('importGraph', () => {
    it('should import graph from JSON with new IDs', () => {
      const original = createDefaultScriptGraph('Import Test')
      const originalId = original.id
      const json = JSON.stringify(original)

      const imported = ScriptNodeService.importGraph(json)

      expect(imported.name).toBe('Import Test')
      expect(imported.id).not.toBe(originalId)
    })
  })
})

describe('Script Node Types', () => {
  describe('createDefaultScriptGraph', () => {
    it('should create a graph with unique ID', () => {
      const g1 = createDefaultScriptGraph()
      const g2 = createDefaultScriptGraph()
      expect(g1.id).not.toBe(g2.id)
    })

    it('should use provided name', () => {
      const graph = createDefaultScriptGraph('My Script')
      expect(graph.name).toBe('My Script')
    })
  })

  describe('createDefaultScriptNode', () => {
    it('should create a node with specified type and position', () => {
      const node = createDefaultScriptNode('flow/branch', { x: 200, y: 300 })
      expect(node.type).toBe('flow/branch')
      expect(node.position).toEqual({ x: 200, y: 300 })
      expect(node.collapsed).toBe(false)
    })
  })

  describe('createDefaultConnection', () => {
    it('should create a connection with specified ports', () => {
      const conn = createDefaultConnection('node1', 'out', 'node2', 'in')
      expect(conn.sourceNodeId).toBe('node1')
      expect(conn.sourcePortId).toBe('out')
      expect(conn.targetNodeId).toBe('node2')
      expect(conn.targetPortId).toBe('in')
    })
  })

  describe('createDefaultVariable', () => {
    it('should create a variable with correct default value', () => {
      const numVar = createDefaultVariable('num', 'number')
      expect(numVar.defaultValue).toBe(0)

      const strVar = createDefaultVariable('str', 'string')
      expect(strVar.defaultValue).toBe('')

      const boolVar = createDefaultVariable('bool', 'boolean')
      expect(boolVar.defaultValue).toBe(false)
    })
  })

  describe('BUILT_IN_NODE_DEFINITIONS', () => {
    it('should have required flow control nodes', () => {
      const types = BUILT_IN_NODE_DEFINITIONS.map((d) => d.type)
      expect(types).toContain('flow/start')
      expect(types).toContain('flow/sequence')
      expect(types).toContain('flow/branch')
      expect(types).toContain('flow/delay')
      expect(types).toContain('flow/loop')
    })

    it('should have event nodes marked as events', () => {
      const startNode = BUILT_IN_NODE_DEFINITIONS.find(
        (d) => d.type === 'flow/start'
      )
      expect(startNode?.isEvent).toBe(true)

      const branchNode = BUILT_IN_NODE_DEFINITIONS.find(
        (d) => d.type === 'flow/branch'
      )
      expect(branchNode?.isEvent).toBe(false)
    })

    it('should have action nodes', () => {
      const types = BUILT_IN_NODE_DEFINITIONS.map((d) => d.type)
      expect(types).toContain('actions/spawnEnemy')
      expect(types).toContain('actions/firePattern')
      expect(types).toContain('actions/playAudio')
    })

    it('should have math nodes', () => {
      const types = BUILT_IN_NODE_DEFINITIONS.map((d) => d.type)
      expect(types).toContain('math/add')
      expect(types).toContain('math/subtract')
      expect(types).toContain('math/multiply')
      expect(types).toContain('math/divide')
    })

    it('should have logic nodes', () => {
      const types = BUILT_IN_NODE_DEFINITIONS.map((d) => d.type)
      expect(types).toContain('logic/and')
      expect(types).toContain('logic/or')
      expect(types).toContain('logic/not')
      expect(types).toContain('logic/compare')
    })
  })
})
