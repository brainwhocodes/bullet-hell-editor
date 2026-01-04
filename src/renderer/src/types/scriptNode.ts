/**
 * Script node system type definitions.
 *
 * Defines interfaces for visual scripting with node-based graphs.
 *
 * @module types/scriptNode
 */

/**
 * Node data types for port connections.
 */
export type PortDataType =
  | 'any'
  | 'number'
  | 'string'
  | 'boolean'
  | 'vector2'
  | 'color'
  | 'entity'
  | 'pattern'
  | 'audio'
  | 'vfx'
  | 'flow' // Execution flow

/**
 * Port direction.
 */
export type PortDirection = 'input' | 'output'

/**
 * A port on a script node.
 */
export interface NodePort {
  /** Unique port identifier */
  id: string
  /** Port display name */
  name: string
  /** Port direction */
  direction: PortDirection
  /** Data type */
  dataType: PortDataType
  /** Whether this port allows multiple connections */
  allowMultiple: boolean
  /** Default value for inputs */
  defaultValue?: unknown
  /** Whether this port is required */
  required: boolean
}

/**
 * Categories for organizing node types.
 */
export type NodeCategory =
  | 'flow'
  | 'events'
  | 'actions'
  | 'conditions'
  | 'math'
  | 'logic'
  | 'variables'
  | 'entities'
  | 'patterns'
  | 'audio'
  | 'vfx'
  | 'camera'
  | 'time'
  | 'custom'

/**
 * Definition for a type of script node.
 */
export interface NodeDefinition {
  /** Unique node type identifier */
  type: string
  /** Display name */
  name: string
  /** Description */
  description: string
  /** Category for organization */
  category: NodeCategory
  /** Color for visual identification */
  color: string
  /** Input ports */
  inputs: NodePort[]
  /** Output ports */
  outputs: NodePort[]
  /** Whether this is an event node (entry point) */
  isEvent: boolean
  /** Whether this node is deprecated */
  deprecated?: boolean
}

/**
 * A connection between two node ports.
 */
export interface NodeConnection {
  /** Unique connection identifier */
  id: string
  /** Source node ID */
  sourceNodeId: string
  /** Source port ID */
  sourcePortId: string
  /** Target node ID */
  targetNodeId: string
  /** Target port ID */
  targetPortId: string
}

/**
 * An instance of a script node in a graph.
 */
export interface ScriptNode {
  /** Unique node identifier */
  id: string
  /** Node type (references NodeDefinition.type) */
  type: string
  /** Display position */
  position: { x: number; y: number }
  /** Node size (optional, for custom sizing) */
  size?: { width: number; height: number }
  /** Port values (for inputs with inline values) */
  values: Record<string, unknown>
  /** Whether node is collapsed */
  collapsed: boolean
  /** Custom label override */
  label?: string
  /** Comment/note */
  comment?: string
}

/**
 * A script graph containing nodes and connections.
 */
export interface ScriptGraph {
  /** Unique graph identifier */
  id: string
  /** Graph display name */
  name: string
  /** Description */
  description: string
  /** All nodes in the graph */
  nodes: ScriptNode[]
  /** All connections in the graph */
  connections: NodeConnection[]
  /** Graph variables */
  variables: ScriptVariable[]
  /** Creation timestamp */
  createdAt: string
  /** Last modification timestamp */
  updatedAt: string
}

/**
 * A variable in a script graph.
 */
export interface ScriptVariable {
  /** Unique variable identifier */
  id: string
  /** Variable name */
  name: string
  /** Variable data type */
  dataType: PortDataType
  /** Default value */
  defaultValue: unknown
  /** Whether this variable is exposed to the inspector */
  exposed: boolean
}

/**
 * Selection state for the script editor.
 */
export interface ScriptEditorSelection {
  /** Selected node IDs */
  nodeIds: string[]
  /** Selected connection IDs */
  connectionIds: string[]
}

/**
 * Viewport state for the script editor.
 */
export interface ScriptEditorViewport {
  /** Pan offset X */
  panX: number
  /** Pan offset Y */
  panY: number
  /** Zoom level */
  zoom: number
}

/**
 * Creates a default script graph.
 */
export function createDefaultScriptGraph(name: string = 'New Script'): ScriptGraph {
  return {
    id: crypto.randomUUID(),
    name,
    description: '',
    nodes: [],
    connections: [],
    variables: [],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  }
}

/**
 * Creates a default script node.
 */
export function createDefaultScriptNode(
  type: string,
  position: { x: number; y: number }
): ScriptNode {
  return {
    id: crypto.randomUUID(),
    type,
    position,
    values: {},
    collapsed: false,
  }
}

/**
 * Creates a default node connection.
 */
export function createDefaultConnection(
  sourceNodeId: string,
  sourcePortId: string,
  targetNodeId: string,
  targetPortId: string
): NodeConnection {
  return {
    id: crypto.randomUUID(),
    sourceNodeId,
    sourcePortId,
    targetNodeId,
    targetPortId,
  }
}

/**
 * Creates a default script variable.
 */
export function createDefaultVariable(
  name: string,
  dataType: PortDataType
): ScriptVariable {
  const defaultValues: Record<PortDataType, unknown> = {
    any: null,
    number: 0,
    string: '',
    boolean: false,
    vector2: { x: 0, y: 0 },
    color: '#ffffff',
    entity: null,
    pattern: null,
    audio: null,
    vfx: null,
    flow: null,
  }

  return {
    id: crypto.randomUUID(),
    name,
    dataType,
    defaultValue: defaultValues[dataType],
    exposed: false,
  }
}

/**
 * Creates a default selection state.
 */
export function createDefaultScriptSelection(): ScriptEditorSelection {
  return {
    nodeIds: [],
    connectionIds: [],
  }
}

/**
 * Creates a default viewport state.
 */
export function createDefaultScriptViewport(): ScriptEditorViewport {
  return {
    panX: 0,
    panY: 0,
    zoom: 1,
  }
}

/**
 * Port type colors for visual identification.
 */
export const PORT_TYPE_COLORS: Record<PortDataType, string> = {
  any: '#6c7086',
  number: '#89b4fa',
  string: '#a6e3a1',
  boolean: '#f38ba8',
  vector2: '#fab387',
  color: '#cba6f7',
  entity: '#f9e2af',
  pattern: '#94e2d5',
  audio: '#a6e3a1',
  vfx: '#fab387',
  flow: '#cdd6f4',
}

/**
 * Node category colors.
 */
export const NODE_CATEGORY_COLORS: Record<NodeCategory, string> = {
  flow: '#89b4fa',
  events: '#f38ba8',
  actions: '#a6e3a1',
  conditions: '#fab387',
  math: '#94e2d5',
  logic: '#cba6f7',
  variables: '#f9e2af',
  entities: '#f38ba8',
  patterns: '#89b4fa',
  audio: '#a6e3a1',
  vfx: '#fab387',
  camera: '#cba6f7',
  time: '#94e2d5',
  custom: '#6c7086',
}

/**
 * Built-in node definitions.
 */
export const BUILT_IN_NODE_DEFINITIONS: NodeDefinition[] = [
  // Flow control nodes
  {
    type: 'flow/start',
    name: 'Start',
    description: 'Entry point when the script begins execution',
    category: 'flow',
    color: NODE_CATEGORY_COLORS.flow,
    inputs: [],
    outputs: [
      {
        id: 'out',
        name: 'Out',
        direction: 'output',
        dataType: 'flow',
        allowMultiple: false,
        required: false,
      },
    ],
    isEvent: true,
  },
  {
    type: 'flow/sequence',
    name: 'Sequence',
    description: 'Execute outputs in sequence',
    category: 'flow',
    color: NODE_CATEGORY_COLORS.flow,
    inputs: [
      {
        id: 'in',
        name: 'In',
        direction: 'input',
        dataType: 'flow',
        allowMultiple: true,
        required: true,
      },
    ],
    outputs: [
      {
        id: 'out1',
        name: 'Then 1',
        direction: 'output',
        dataType: 'flow',
        allowMultiple: false,
        required: false,
      },
      {
        id: 'out2',
        name: 'Then 2',
        direction: 'output',
        dataType: 'flow',
        allowMultiple: false,
        required: false,
      },
    ],
    isEvent: false,
  },
  {
    type: 'flow/branch',
    name: 'Branch',
    description: 'Conditional branching based on boolean input',
    category: 'flow',
    color: NODE_CATEGORY_COLORS.flow,
    inputs: [
      {
        id: 'in',
        name: 'In',
        direction: 'input',
        dataType: 'flow',
        allowMultiple: true,
        required: true,
      },
      {
        id: 'condition',
        name: 'Condition',
        direction: 'input',
        dataType: 'boolean',
        allowMultiple: false,
        defaultValue: true,
        required: true,
      },
    ],
    outputs: [
      {
        id: 'true',
        name: 'True',
        direction: 'output',
        dataType: 'flow',
        allowMultiple: false,
        required: false,
      },
      {
        id: 'false',
        name: 'False',
        direction: 'output',
        dataType: 'flow',
        allowMultiple: false,
        required: false,
      },
    ],
    isEvent: false,
  },
  {
    type: 'flow/delay',
    name: 'Delay',
    description: 'Wait for specified duration before continuing',
    category: 'flow',
    color: NODE_CATEGORY_COLORS.flow,
    inputs: [
      {
        id: 'in',
        name: 'In',
        direction: 'input',
        dataType: 'flow',
        allowMultiple: true,
        required: true,
      },
      {
        id: 'duration',
        name: 'Duration (ms)',
        direction: 'input',
        dataType: 'number',
        allowMultiple: false,
        defaultValue: 1000,
        required: true,
      },
    ],
    outputs: [
      {
        id: 'out',
        name: 'Out',
        direction: 'output',
        dataType: 'flow',
        allowMultiple: false,
        required: false,
      },
    ],
    isEvent: false,
  },
  {
    type: 'flow/loop',
    name: 'Loop',
    description: 'Execute body multiple times',
    category: 'flow',
    color: NODE_CATEGORY_COLORS.flow,
    inputs: [
      {
        id: 'in',
        name: 'In',
        direction: 'input',
        dataType: 'flow',
        allowMultiple: true,
        required: true,
      },
      {
        id: 'count',
        name: 'Count',
        direction: 'input',
        dataType: 'number',
        allowMultiple: false,
        defaultValue: 10,
        required: true,
      },
    ],
    outputs: [
      {
        id: 'body',
        name: 'Body',
        direction: 'output',
        dataType: 'flow',
        allowMultiple: false,
        required: false,
      },
      {
        id: 'index',
        name: 'Index',
        direction: 'output',
        dataType: 'number',
        allowMultiple: true,
        required: false,
      },
      {
        id: 'completed',
        name: 'Completed',
        direction: 'output',
        dataType: 'flow',
        allowMultiple: false,
        required: false,
      },
    ],
    isEvent: false,
  },

  // Event nodes
  {
    type: 'events/onUpdate',
    name: 'On Update',
    description: 'Called every frame',
    category: 'events',
    color: NODE_CATEGORY_COLORS.events,
    inputs: [],
    outputs: [
      {
        id: 'out',
        name: 'Out',
        direction: 'output',
        dataType: 'flow',
        allowMultiple: false,
        required: false,
      },
      {
        id: 'deltaTime',
        name: 'Delta Time',
        direction: 'output',
        dataType: 'number',
        allowMultiple: true,
        required: false,
      },
    ],
    isEvent: true,
  },
  {
    type: 'events/onTimer',
    name: 'On Timer',
    description: 'Called at specified intervals',
    category: 'events',
    color: NODE_CATEGORY_COLORS.events,
    inputs: [
      {
        id: 'interval',
        name: 'Interval (ms)',
        direction: 'input',
        dataType: 'number',
        allowMultiple: false,
        defaultValue: 1000,
        required: true,
      },
    ],
    outputs: [
      {
        id: 'out',
        name: 'Out',
        direction: 'output',
        dataType: 'flow',
        allowMultiple: false,
        required: false,
      },
    ],
    isEvent: true,
  },
  {
    type: 'events/onEntitySpawned',
    name: 'On Entity Spawned',
    description: 'Called when an entity is spawned',
    category: 'events',
    color: NODE_CATEGORY_COLORS.events,
    inputs: [],
    outputs: [
      {
        id: 'out',
        name: 'Out',
        direction: 'output',
        dataType: 'flow',
        allowMultiple: false,
        required: false,
      },
      {
        id: 'entity',
        name: 'Entity',
        direction: 'output',
        dataType: 'entity',
        allowMultiple: true,
        required: false,
      },
    ],
    isEvent: true,
  },

  // Action nodes
  {
    type: 'actions/spawnEnemy',
    name: 'Spawn Enemy',
    description: 'Spawn an enemy at specified position',
    category: 'actions',
    color: NODE_CATEGORY_COLORS.actions,
    inputs: [
      {
        id: 'in',
        name: 'In',
        direction: 'input',
        dataType: 'flow',
        allowMultiple: true,
        required: true,
      },
      {
        id: 'enemyId',
        name: 'Enemy ID',
        direction: 'input',
        dataType: 'string',
        allowMultiple: false,
        defaultValue: '',
        required: true,
      },
      {
        id: 'position',
        name: 'Position',
        direction: 'input',
        dataType: 'vector2',
        allowMultiple: false,
        defaultValue: { x: 0, y: 0 },
        required: true,
      },
    ],
    outputs: [
      {
        id: 'out',
        name: 'Out',
        direction: 'output',
        dataType: 'flow',
        allowMultiple: false,
        required: false,
      },
      {
        id: 'spawned',
        name: 'Spawned Entity',
        direction: 'output',
        dataType: 'entity',
        allowMultiple: true,
        required: false,
      },
    ],
    isEvent: false,
  },
  {
    type: 'actions/firePattern',
    name: 'Fire Pattern',
    description: 'Fire a bullet pattern',
    category: 'actions',
    color: NODE_CATEGORY_COLORS.actions,
    inputs: [
      {
        id: 'in',
        name: 'In',
        direction: 'input',
        dataType: 'flow',
        allowMultiple: true,
        required: true,
      },
      {
        id: 'patternId',
        name: 'Pattern ID',
        direction: 'input',
        dataType: 'string',
        allowMultiple: false,
        defaultValue: '',
        required: true,
      },
      {
        id: 'position',
        name: 'Position',
        direction: 'input',
        dataType: 'vector2',
        allowMultiple: false,
        defaultValue: { x: 0, y: 0 },
        required: true,
      },
      {
        id: 'rotation',
        name: 'Rotation',
        direction: 'input',
        dataType: 'number',
        allowMultiple: false,
        defaultValue: 0,
        required: false,
      },
    ],
    outputs: [
      {
        id: 'out',
        name: 'Out',
        direction: 'output',
        dataType: 'flow',
        allowMultiple: false,
        required: false,
      },
    ],
    isEvent: false,
  },
  {
    type: 'actions/playAudio',
    name: 'Play Audio',
    description: 'Play an audio clip',
    category: 'actions',
    color: NODE_CATEGORY_COLORS.actions,
    inputs: [
      {
        id: 'in',
        name: 'In',
        direction: 'input',
        dataType: 'flow',
        allowMultiple: true,
        required: true,
      },
      {
        id: 'audioId',
        name: 'Audio ID',
        direction: 'input',
        dataType: 'string',
        allowMultiple: false,
        defaultValue: '',
        required: true,
      },
      {
        id: 'volume',
        name: 'Volume',
        direction: 'input',
        dataType: 'number',
        allowMultiple: false,
        defaultValue: 1,
        required: false,
      },
    ],
    outputs: [
      {
        id: 'out',
        name: 'Out',
        direction: 'output',
        dataType: 'flow',
        allowMultiple: false,
        required: false,
      },
    ],
    isEvent: false,
  },
  {
    type: 'actions/playVfx',
    name: 'Play VFX',
    description: 'Play a visual effect',
    category: 'actions',
    color: NODE_CATEGORY_COLORS.actions,
    inputs: [
      {
        id: 'in',
        name: 'In',
        direction: 'input',
        dataType: 'flow',
        allowMultiple: true,
        required: true,
      },
      {
        id: 'vfxId',
        name: 'VFX ID',
        direction: 'input',
        dataType: 'string',
        allowMultiple: false,
        defaultValue: '',
        required: true,
      },
      {
        id: 'position',
        name: 'Position',
        direction: 'input',
        dataType: 'vector2',
        allowMultiple: false,
        defaultValue: { x: 0, y: 0 },
        required: true,
      },
    ],
    outputs: [
      {
        id: 'out',
        name: 'Out',
        direction: 'output',
        dataType: 'flow',
        allowMultiple: false,
        required: false,
      },
    ],
    isEvent: false,
  },

  // Math nodes
  {
    type: 'math/add',
    name: 'Add',
    description: 'Add two numbers',
    category: 'math',
    color: NODE_CATEGORY_COLORS.math,
    inputs: [
      {
        id: 'a',
        name: 'A',
        direction: 'input',
        dataType: 'number',
        allowMultiple: false,
        defaultValue: 0,
        required: true,
      },
      {
        id: 'b',
        name: 'B',
        direction: 'input',
        dataType: 'number',
        allowMultiple: false,
        defaultValue: 0,
        required: true,
      },
    ],
    outputs: [
      {
        id: 'result',
        name: 'Result',
        direction: 'output',
        dataType: 'number',
        allowMultiple: true,
        required: false,
      },
    ],
    isEvent: false,
  },
  {
    type: 'math/subtract',
    name: 'Subtract',
    description: 'Subtract two numbers',
    category: 'math',
    color: NODE_CATEGORY_COLORS.math,
    inputs: [
      {
        id: 'a',
        name: 'A',
        direction: 'input',
        dataType: 'number',
        allowMultiple: false,
        defaultValue: 0,
        required: true,
      },
      {
        id: 'b',
        name: 'B',
        direction: 'input',
        dataType: 'number',
        allowMultiple: false,
        defaultValue: 0,
        required: true,
      },
    ],
    outputs: [
      {
        id: 'result',
        name: 'Result',
        direction: 'output',
        dataType: 'number',
        allowMultiple: true,
        required: false,
      },
    ],
    isEvent: false,
  },
  {
    type: 'math/multiply',
    name: 'Multiply',
    description: 'Multiply two numbers',
    category: 'math',
    color: NODE_CATEGORY_COLORS.math,
    inputs: [
      {
        id: 'a',
        name: 'A',
        direction: 'input',
        dataType: 'number',
        allowMultiple: false,
        defaultValue: 0,
        required: true,
      },
      {
        id: 'b',
        name: 'B',
        direction: 'input',
        dataType: 'number',
        allowMultiple: false,
        defaultValue: 1,
        required: true,
      },
    ],
    outputs: [
      {
        id: 'result',
        name: 'Result',
        direction: 'output',
        dataType: 'number',
        allowMultiple: true,
        required: false,
      },
    ],
    isEvent: false,
  },
  {
    type: 'math/divide',
    name: 'Divide',
    description: 'Divide two numbers',
    category: 'math',
    color: NODE_CATEGORY_COLORS.math,
    inputs: [
      {
        id: 'a',
        name: 'A',
        direction: 'input',
        dataType: 'number',
        allowMultiple: false,
        defaultValue: 0,
        required: true,
      },
      {
        id: 'b',
        name: 'B',
        direction: 'input',
        dataType: 'number',
        allowMultiple: false,
        defaultValue: 1,
        required: true,
      },
    ],
    outputs: [
      {
        id: 'result',
        name: 'Result',
        direction: 'output',
        dataType: 'number',
        allowMultiple: true,
        required: false,
      },
    ],
    isEvent: false,
  },
  {
    type: 'math/random',
    name: 'Random',
    description: 'Generate a random number',
    category: 'math',
    color: NODE_CATEGORY_COLORS.math,
    inputs: [
      {
        id: 'min',
        name: 'Min',
        direction: 'input',
        dataType: 'number',
        allowMultiple: false,
        defaultValue: 0,
        required: true,
      },
      {
        id: 'max',
        name: 'Max',
        direction: 'input',
        dataType: 'number',
        allowMultiple: false,
        defaultValue: 1,
        required: true,
      },
    ],
    outputs: [
      {
        id: 'result',
        name: 'Result',
        direction: 'output',
        dataType: 'number',
        allowMultiple: true,
        required: false,
      },
    ],
    isEvent: false,
  },
  {
    type: 'math/sin',
    name: 'Sine',
    description: 'Calculate sine of angle (degrees)',
    category: 'math',
    color: NODE_CATEGORY_COLORS.math,
    inputs: [
      {
        id: 'angle',
        name: 'Angle',
        direction: 'input',
        dataType: 'number',
        allowMultiple: false,
        defaultValue: 0,
        required: true,
      },
    ],
    outputs: [
      {
        id: 'result',
        name: 'Result',
        direction: 'output',
        dataType: 'number',
        allowMultiple: true,
        required: false,
      },
    ],
    isEvent: false,
  },
  {
    type: 'math/cos',
    name: 'Cosine',
    description: 'Calculate cosine of angle (degrees)',
    category: 'math',
    color: NODE_CATEGORY_COLORS.math,
    inputs: [
      {
        id: 'angle',
        name: 'Angle',
        direction: 'input',
        dataType: 'number',
        allowMultiple: false,
        defaultValue: 0,
        required: true,
      },
    ],
    outputs: [
      {
        id: 'result',
        name: 'Result',
        direction: 'output',
        dataType: 'number',
        allowMultiple: true,
        required: false,
      },
    ],
    isEvent: false,
  },

  // Logic nodes
  {
    type: 'logic/and',
    name: 'And',
    description: 'Logical AND of two booleans',
    category: 'logic',
    color: NODE_CATEGORY_COLORS.logic,
    inputs: [
      {
        id: 'a',
        name: 'A',
        direction: 'input',
        dataType: 'boolean',
        allowMultiple: false,
        defaultValue: true,
        required: true,
      },
      {
        id: 'b',
        name: 'B',
        direction: 'input',
        dataType: 'boolean',
        allowMultiple: false,
        defaultValue: true,
        required: true,
      },
    ],
    outputs: [
      {
        id: 'result',
        name: 'Result',
        direction: 'output',
        dataType: 'boolean',
        allowMultiple: true,
        required: false,
      },
    ],
    isEvent: false,
  },
  {
    type: 'logic/or',
    name: 'Or',
    description: 'Logical OR of two booleans',
    category: 'logic',
    color: NODE_CATEGORY_COLORS.logic,
    inputs: [
      {
        id: 'a',
        name: 'A',
        direction: 'input',
        dataType: 'boolean',
        allowMultiple: false,
        defaultValue: false,
        required: true,
      },
      {
        id: 'b',
        name: 'B',
        direction: 'input',
        dataType: 'boolean',
        allowMultiple: false,
        defaultValue: false,
        required: true,
      },
    ],
    outputs: [
      {
        id: 'result',
        name: 'Result',
        direction: 'output',
        dataType: 'boolean',
        allowMultiple: true,
        required: false,
      },
    ],
    isEvent: false,
  },
  {
    type: 'logic/not',
    name: 'Not',
    description: 'Logical NOT of a boolean',
    category: 'logic',
    color: NODE_CATEGORY_COLORS.logic,
    inputs: [
      {
        id: 'value',
        name: 'Value',
        direction: 'input',
        dataType: 'boolean',
        allowMultiple: false,
        defaultValue: true,
        required: true,
      },
    ],
    outputs: [
      {
        id: 'result',
        name: 'Result',
        direction: 'output',
        dataType: 'boolean',
        allowMultiple: true,
        required: false,
      },
    ],
    isEvent: false,
  },
  {
    type: 'logic/compare',
    name: 'Compare',
    description: 'Compare two numbers',
    category: 'logic',
    color: NODE_CATEGORY_COLORS.logic,
    inputs: [
      {
        id: 'a',
        name: 'A',
        direction: 'input',
        dataType: 'number',
        allowMultiple: false,
        defaultValue: 0,
        required: true,
      },
      {
        id: 'b',
        name: 'B',
        direction: 'input',
        dataType: 'number',
        allowMultiple: false,
        defaultValue: 0,
        required: true,
      },
    ],
    outputs: [
      {
        id: 'equal',
        name: 'A == B',
        direction: 'output',
        dataType: 'boolean',
        allowMultiple: true,
        required: false,
      },
      {
        id: 'greater',
        name: 'A > B',
        direction: 'output',
        dataType: 'boolean',
        allowMultiple: true,
        required: false,
      },
      {
        id: 'less',
        name: 'A < B',
        direction: 'output',
        dataType: 'boolean',
        allowMultiple: true,
        required: false,
      },
    ],
    isEvent: false,
  },

  // Variable nodes
  {
    type: 'variables/get',
    name: 'Get Variable',
    description: 'Get the value of a variable',
    category: 'variables',
    color: NODE_CATEGORY_COLORS.variables,
    inputs: [],
    outputs: [
      {
        id: 'value',
        name: 'Value',
        direction: 'output',
        dataType: 'any',
        allowMultiple: true,
        required: false,
      },
    ],
    isEvent: false,
  },
  {
    type: 'variables/set',
    name: 'Set Variable',
    description: 'Set the value of a variable',
    category: 'variables',
    color: NODE_CATEGORY_COLORS.variables,
    inputs: [
      {
        id: 'in',
        name: 'In',
        direction: 'input',
        dataType: 'flow',
        allowMultiple: true,
        required: true,
      },
      {
        id: 'value',
        name: 'Value',
        direction: 'input',
        dataType: 'any',
        allowMultiple: false,
        required: true,
      },
    ],
    outputs: [
      {
        id: 'out',
        name: 'Out',
        direction: 'output',
        dataType: 'flow',
        allowMultiple: false,
        required: false,
      },
    ],
    isEvent: false,
  },

  // Vector nodes
  {
    type: 'math/makeVector',
    name: 'Make Vector',
    description: 'Create a 2D vector from X and Y',
    category: 'math',
    color: NODE_CATEGORY_COLORS.math,
    inputs: [
      {
        id: 'x',
        name: 'X',
        direction: 'input',
        dataType: 'number',
        allowMultiple: false,
        defaultValue: 0,
        required: true,
      },
      {
        id: 'y',
        name: 'Y',
        direction: 'input',
        dataType: 'number',
        allowMultiple: false,
        defaultValue: 0,
        required: true,
      },
    ],
    outputs: [
      {
        id: 'vector',
        name: 'Vector',
        direction: 'output',
        dataType: 'vector2',
        allowMultiple: true,
        required: false,
      },
    ],
    isEvent: false,
  },
  {
    type: 'math/breakVector',
    name: 'Break Vector',
    description: 'Get X and Y from a 2D vector',
    category: 'math',
    color: NODE_CATEGORY_COLORS.math,
    inputs: [
      {
        id: 'vector',
        name: 'Vector',
        direction: 'input',
        dataType: 'vector2',
        allowMultiple: false,
        defaultValue: { x: 0, y: 0 },
        required: true,
      },
    ],
    outputs: [
      {
        id: 'x',
        name: 'X',
        direction: 'output',
        dataType: 'number',
        allowMultiple: true,
        required: false,
      },
      {
        id: 'y',
        name: 'Y',
        direction: 'output',
        dataType: 'number',
        allowMultiple: true,
        required: false,
      },
    ],
    isEvent: false,
  },
]
