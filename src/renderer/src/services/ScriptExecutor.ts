/**
 * Script executor for running visual script graphs.
 *
 * Compiles and executes node-based script graphs with proper
 * flow control, data evaluation, and action execution.
 *
 * @module services/ScriptExecutor
 */

import type {
  ScriptGraph,
  ScriptNode,
  NodeConnection,
  NodeDefinition,
  ScriptVariable,
  PortDataType,
} from '../types/scriptNode'
import { BUILT_IN_NODE_DEFINITIONS } from '../types/scriptNode'
import { EventBus } from './EventBus'
import type { Vector2 } from '../types/preview'

/**
 * Execution context passed during script execution.
 */
export interface ExecutionContext {
  /** Variables and their current values */
  variables: Map<string, unknown>
  /** Output values from nodes */
  nodeOutputs: Map<string, Map<string, unknown>>
  /** Current delta time (for update events) */
  deltaTime: number
  /** Total elapsed time */
  elapsedTime: number
  /** Player position for aimed patterns */
  playerPosition?: Vector2
  /** Entity references */
  entities: Map<string, unknown>
  /** Active timers */
  timers: Map<string, TimerState>
  /** Pending delays */
  pendingDelays: DelayState[]
  /** Active loops */
  activeLoops: Map<string, LoopState>
}

/**
 * Timer state for onTimer events.
 */
interface TimerState {
  nodeId: string
  interval: number
  elapsed: number
}

/**
 * Delay state for flow/delay nodes.
 */
interface DelayState {
  nodeId: string
  remainingTime: number
  outputPortId: string
}

/**
 * Loop state for flow/loop nodes.
 */
interface LoopState {
  nodeId: string
  currentIndex: number
  maxCount: number
}

/**
 * Result of script execution.
 */
export interface ScriptExecutionResult {
  /** Whether execution completed successfully */
  success: boolean
  /** Error message if failed */
  error?: string
  /** Actions to execute */
  actions: ScriptAction[]
}

/**
 * Action produced by script execution.
 */
export interface ScriptAction {
  type: 'spawnEnemy' | 'firePattern' | 'playAudio' | 'playVfx' | 'cameraShake' | 'custom'
  data: Record<string, unknown>
}

/**
 * Script executor class.
 */
export class ScriptExecutor {
  private graph: ScriptGraph | null = null
  private nodeDefinitions: Map<string, NodeDefinition> = new Map()
  private context: ExecutionContext
  private eventBus?: EventBus
  private running: boolean = false
  private nodeMap: Map<string, ScriptNode> = new Map()
  private connectionsByTarget: Map<string, NodeConnection[]> = new Map()
  private connectionsBySource: Map<string, NodeConnection[]> = new Map()

  constructor(eventBus?: EventBus) {
    this.eventBus = eventBus
    this.context = this.createDefaultContext()

    // Register built-in node definitions
    for (const def of BUILT_IN_NODE_DEFINITIONS) {
      this.nodeDefinitions.set(def.type, def)
    }
  }

  /**
   * Sets the event bus for notifications.
   */
  setEventBus(eventBus: EventBus): void {
    this.eventBus = eventBus
  }

  /**
   * Registers a custom node definition.
   */
  registerNodeDefinition(definition: NodeDefinition): void {
    this.nodeDefinitions.set(definition.type, definition)
  }

  /**
   * Loads a script graph for execution.
   */
  loadGraph(graph: ScriptGraph): void {
    this.graph = graph
    this.nodeMap.clear()
    this.connectionsByTarget.clear()
    this.connectionsBySource.clear()

    // Build node lookup
    for (const node of graph.nodes) {
      this.nodeMap.set(node.id, node)
    }

    // Build connection lookups
    for (const connection of graph.connections) {
      // By target (for finding inputs)
      const targetKey = `${connection.targetNodeId}:${connection.targetPortId}`
      if (!this.connectionsByTarget.has(targetKey)) {
        this.connectionsByTarget.set(targetKey, [])
      }
      this.connectionsByTarget.get(targetKey)!.push(connection)

      // By source (for following flow)
      const sourceKey = `${connection.sourceNodeId}:${connection.sourcePortId}`
      if (!this.connectionsBySource.has(sourceKey)) {
        this.connectionsBySource.set(sourceKey, [])
      }
      this.connectionsBySource.get(sourceKey)!.push(connection)
    }

    // Initialize variables
    this.context = this.createDefaultContext()
    for (const variable of graph.variables) {
      this.context.variables.set(variable.id, variable.defaultValue)
    }
  }

  /**
   * Creates a default execution context.
   */
  private createDefaultContext(): ExecutionContext {
    return {
      variables: new Map(),
      nodeOutputs: new Map(),
      deltaTime: 0,
      elapsedTime: 0,
      entities: new Map(),
      timers: new Map(),
      pendingDelays: [],
      activeLoops: new Map(),
    }
  }

  /**
   * Starts script execution.
   */
  start(): void {
    if (!this.graph) return

    this.running = true
    this.context.elapsedTime = 0

    // Find and execute start events
    const startNodes = this.findEventNodes('flow/start')
    for (const node of startNodes) {
      this.executeFromNode(node, 'out')
    }

    // Initialize timers
    const timerNodes = this.findEventNodes('events/onTimer')
    for (const node of timerNodes) {
      const interval = this.getInputValue(node, 'interval', 1000) as number
      this.context.timers.set(node.id, {
        nodeId: node.id,
        interval,
        elapsed: 0,
      })
    }

    this.eventBus?.emit('script:execute', {
      timestamp: Date.now(),
      scriptId: this.graph.id,
      source: 'ScriptExecutor',
    })
  }

  /**
   * Stops script execution.
   */
  stop(): void {
    if (!this.graph) return

    this.running = false
    this.context.timers.clear()
    this.context.pendingDelays = []
    this.context.activeLoops.clear()

    this.eventBus?.emit('script:stop', {
      timestamp: Date.now(),
      scriptId: this.graph.id,
      source: 'ScriptExecutor',
    })
  }

  /**
   * Updates script execution.
   */
  update(deltaTime: number, playerPosition?: Vector2): ScriptExecutionResult {
    const result: ScriptExecutionResult = {
      success: true,
      actions: [],
    }

    if (!this.running || !this.graph) return result

    this.context.deltaTime = deltaTime
    this.context.elapsedTime += deltaTime
    this.context.playerPosition = playerPosition

    // Process update events
    const updateNodes = this.findEventNodes('events/onUpdate')
    for (const node of updateNodes) {
      // Set deltaTime output
      this.setNodeOutput(node.id, 'deltaTime', deltaTime)
      const actions = this.executeFromNode(node, 'out')
      result.actions.push(...actions)
    }

    // Process timers
    for (const [nodeId, timer] of this.context.timers) {
      timer.elapsed += deltaTime
      if (timer.elapsed >= timer.interval) {
        timer.elapsed = timer.elapsed % timer.interval
        const node = this.nodeMap.get(nodeId)
        if (node) {
          const actions = this.executeFromNode(node, 'out')
          result.actions.push(...actions)
        }
      }
    }

    // Process pending delays
    const completedDelays: number[] = []
    for (let i = 0; i < this.context.pendingDelays.length; i++) {
      const delay = this.context.pendingDelays[i]
      delay.remainingTime -= deltaTime
      if (delay.remainingTime <= 0) {
        completedDelays.push(i)
        const node = this.nodeMap.get(delay.nodeId)
        if (node) {
          const actions = this.executeFromNode(node, delay.outputPortId)
          result.actions.push(...actions)
        }
      }
    }

    // Remove completed delays (in reverse order to preserve indices)
    for (let i = completedDelays.length - 1; i >= 0; i--) {
      this.context.pendingDelays.splice(completedDelays[i], 1)
    }

    return result
  }

  /**
   * Triggers an entity spawned event.
   */
  triggerEntitySpawned(entity: unknown): ScriptAction[] {
    if (!this.running || !this.graph) return []

    const actions: ScriptAction[] = []
    const eventNodes = this.findEventNodes('events/onEntitySpawned')

    for (const node of eventNodes) {
      this.setNodeOutput(node.id, 'entity', entity)
      const nodeActions = this.executeFromNode(node, 'out')
      actions.push(...nodeActions)
    }

    return actions
  }

  /**
   * Finds all event nodes of a specific type.
   */
  private findEventNodes(type: string): ScriptNode[] {
    if (!this.graph) return []
    return this.graph.nodes.filter((node) => node.type === type)
  }

  /**
   * Executes flow starting from a node's output port.
   */
  private executeFromNode(node: ScriptNode, outputPortId: string): ScriptAction[] {
    const actions: ScriptAction[] = []
    const sourceKey = `${node.id}:${outputPortId}`
    const connections = this.connectionsBySource.get(sourceKey) || []

    for (const connection of connections) {
      const targetNode = this.nodeMap.get(connection.targetNodeId)
      if (!targetNode) continue

      const nodeActions = this.executeNode(targetNode)
      actions.push(...nodeActions)
    }

    return actions
  }

  /**
   * Executes a single node.
   */
  private executeNode(node: ScriptNode): ScriptAction[] {
    const actions: ScriptAction[] = []
    const definition = this.nodeDefinitions.get(node.type)

    if (!definition) {
      console.warn(`Unknown node type: ${node.type}`)
      return actions
    }

    switch (node.type) {
      // Flow control
      case 'flow/sequence':
        actions.push(...this.executeSequence(node))
        break

      case 'flow/branch':
        actions.push(...this.executeBranch(node))
        break

      case 'flow/delay':
        this.scheduleDelay(node)
        break

      case 'flow/loop':
        actions.push(...this.executeLoop(node))
        break

      // Actions
      case 'actions/spawnEnemy':
        actions.push(this.executeSpawnEnemy(node))
        actions.push(...this.executeFromNode(node, 'out'))
        break

      case 'actions/firePattern':
        actions.push(this.executeFirePattern(node))
        actions.push(...this.executeFromNode(node, 'out'))
        break

      case 'actions/playAudio':
        actions.push(this.executePlayAudio(node))
        actions.push(...this.executeFromNode(node, 'out'))
        break

      case 'actions/playVfx':
        actions.push(this.executePlayVfx(node))
        actions.push(...this.executeFromNode(node, 'out'))
        break

      // Variables
      case 'variables/set':
        this.executeSetVariable(node)
        actions.push(...this.executeFromNode(node, 'out'))
        break

      default:
        // For nodes without special handling, continue flow
        const flowOutputs = definition.outputs.filter((o) => o.dataType === 'flow')
        for (const output of flowOutputs) {
          actions.push(...this.executeFromNode(node, output.id))
        }
        break
    }

    return actions
  }

  /**
   * Executes a sequence node.
   */
  private executeSequence(node: ScriptNode): ScriptAction[] {
    const actions: ScriptAction[] = []
    const definition = this.nodeDefinitions.get(node.type)

    if (!definition) return actions

    // Execute each output in order
    const flowOutputs = definition.outputs.filter((o) => o.dataType === 'flow')
    for (const output of flowOutputs) {
      actions.push(...this.executeFromNode(node, output.id))
    }

    return actions
  }

  /**
   * Executes a branch node.
   */
  private executeBranch(node: ScriptNode): ScriptAction[] {
    const condition = this.getInputValue(node, 'condition', true) as boolean
    const outputPort = condition ? 'true' : 'false'
    return this.executeFromNode(node, outputPort)
  }

  /**
   * Schedules a delay.
   */
  private scheduleDelay(node: ScriptNode): void {
    const duration = this.getInputValue(node, 'duration', 1000) as number
    this.context.pendingDelays.push({
      nodeId: node.id,
      remainingTime: duration,
      outputPortId: 'out',
    })
  }

  /**
   * Executes a loop node.
   */
  private executeLoop(node: ScriptNode): ScriptAction[] {
    const actions: ScriptAction[] = []
    const count = this.getInputValue(node, 'count', 10) as number

    // Get or create loop state
    let loopState = this.context.activeLoops.get(node.id)

    if (!loopState) {
      loopState = {
        nodeId: node.id,
        currentIndex: 0,
        maxCount: count,
      }
      this.context.activeLoops.set(node.id, loopState)
    }

    // Execute loop body
    while (loopState.currentIndex < loopState.maxCount) {
      this.setNodeOutput(node.id, 'index', loopState.currentIndex)
      actions.push(...this.executeFromNode(node, 'body'))
      loopState.currentIndex++
    }

    // Clean up and execute completed output
    this.context.activeLoops.delete(node.id)
    actions.push(...this.executeFromNode(node, 'completed'))

    return actions
  }

  /**
   * Executes spawn enemy action.
   */
  private executeSpawnEnemy(node: ScriptNode): ScriptAction {
    const enemyId = this.getInputValue(node, 'enemyId', '') as string
    const position = this.getInputValue(node, 'position', { x: 0, y: 0 }) as Vector2

    return {
      type: 'spawnEnemy',
      data: { enemyId, position },
    }
  }

  /**
   * Executes fire pattern action.
   */
  private executeFirePattern(node: ScriptNode): ScriptAction {
    const patternId = this.getInputValue(node, 'patternId', '') as string
    const position = this.getInputValue(node, 'position', { x: 0, y: 0 }) as Vector2
    const rotation = this.getInputValue(node, 'rotation', 0) as number

    return {
      type: 'firePattern',
      data: { patternId, position, rotation },
    }
  }

  /**
   * Executes play audio action.
   */
  private executePlayAudio(node: ScriptNode): ScriptAction {
    const audioId = this.getInputValue(node, 'audioId', '') as string
    const volume = this.getInputValue(node, 'volume', 1) as number

    return {
      type: 'playAudio',
      data: { audioId, volume },
    }
  }

  /**
   * Executes play VFX action.
   */
  private executePlayVfx(node: ScriptNode): ScriptAction {
    const vfxId = this.getInputValue(node, 'vfxId', '') as string
    const position = this.getInputValue(node, 'position', { x: 0, y: 0 }) as Vector2

    return {
      type: 'playVfx',
      data: { vfxId, position },
    }
  }

  /**
   * Executes set variable action.
   */
  private executeSetVariable(node: ScriptNode): void {
    const variableId = node.values.variableId as string
    const value = this.getInputValue(node, 'value', null)

    if (variableId) {
      this.context.variables.set(variableId, value)
    }
  }

  /**
   * Gets an input value for a node.
   */
  private getInputValue(node: ScriptNode, portId: string, defaultValue: unknown): unknown {
    // Check for direct value in node
    if (node.values[portId] !== undefined) {
      return node.values[portId]
    }

    // Check for connected input
    const targetKey = `${node.id}:${portId}`
    const connections = this.connectionsByTarget.get(targetKey)

    if (connections && connections.length > 0) {
      const connection = connections[0]
      const sourceNode = this.nodeMap.get(connection.sourceNodeId)

      if (sourceNode) {
        return this.evaluateNode(sourceNode, connection.sourcePortId)
      }
    }

    // Return default value from node definition
    const definition = this.nodeDefinitions.get(node.type)
    const port = definition?.inputs.find((p) => p.id === portId)

    return port?.defaultValue ?? defaultValue
  }

  /**
   * Evaluates a node and returns its output value.
   */
  private evaluateNode(node: ScriptNode, outputPortId: string): unknown {
    // Check cache
    const cached = this.context.nodeOutputs.get(node.id)?.get(outputPortId)
    if (cached !== undefined) {
      return cached
    }

    let value: unknown

    switch (node.type) {
      // Math operations
      case 'math/add': {
        const a = this.getInputValue(node, 'a', 0) as number
        const b = this.getInputValue(node, 'b', 0) as number
        value = a + b
        break
      }

      case 'math/subtract': {
        const a = this.getInputValue(node, 'a', 0) as number
        const b = this.getInputValue(node, 'b', 0) as number
        value = a - b
        break
      }

      case 'math/multiply': {
        const a = this.getInputValue(node, 'a', 0) as number
        const b = this.getInputValue(node, 'b', 1) as number
        value = a * b
        break
      }

      case 'math/divide': {
        const a = this.getInputValue(node, 'a', 0) as number
        const b = this.getInputValue(node, 'b', 1) as number
        value = b !== 0 ? a / b : 0
        break
      }

      case 'math/random': {
        const min = this.getInputValue(node, 'min', 0) as number
        const max = this.getInputValue(node, 'max', 1) as number
        value = min + Math.random() * (max - min)
        break
      }

      case 'math/sin': {
        const angle = this.getInputValue(node, 'angle', 0) as number
        value = Math.sin((angle * Math.PI) / 180)
        break
      }

      case 'math/cos': {
        const angle = this.getInputValue(node, 'angle', 0) as number
        value = Math.cos((angle * Math.PI) / 180)
        break
      }

      case 'math/makeVector': {
        const x = this.getInputValue(node, 'x', 0) as number
        const y = this.getInputValue(node, 'y', 0) as number
        value = { x, y }
        break
      }

      case 'math/breakVector': {
        const vector = this.getInputValue(node, 'vector', { x: 0, y: 0 }) as Vector2
        if (outputPortId === 'x') {
          value = vector.x
        } else if (outputPortId === 'y') {
          value = vector.y
        }
        break
      }

      // Logic operations
      case 'logic/and': {
        const a = this.getInputValue(node, 'a', true) as boolean
        const b = this.getInputValue(node, 'b', true) as boolean
        value = a && b
        break
      }

      case 'logic/or': {
        const a = this.getInputValue(node, 'a', false) as boolean
        const b = this.getInputValue(node, 'b', false) as boolean
        value = a || b
        break
      }

      case 'logic/not': {
        const v = this.getInputValue(node, 'value', true) as boolean
        value = !v
        break
      }

      case 'logic/compare': {
        const a = this.getInputValue(node, 'a', 0) as number
        const b = this.getInputValue(node, 'b', 0) as number
        if (outputPortId === 'equal') {
          value = a === b
        } else if (outputPortId === 'greater') {
          value = a > b
        } else if (outputPortId === 'less') {
          value = a < b
        }
        break
      }

      // Variables
      case 'variables/get': {
        const variableId = node.values.variableId as string
        value = this.context.variables.get(variableId)
        break
      }

      default:
        // Return cached output or default
        value = this.context.nodeOutputs.get(node.id)?.get(outputPortId)
        break
    }

    // Cache the result
    this.setNodeOutput(node.id, outputPortId, value)

    return value
  }

  /**
   * Sets an output value for a node.
   */
  private setNodeOutput(nodeId: string, portId: string, value: unknown): void {
    if (!this.context.nodeOutputs.has(nodeId)) {
      this.context.nodeOutputs.set(nodeId, new Map())
    }
    this.context.nodeOutputs.get(nodeId)!.set(portId, value)
  }

  /**
   * Gets the current variable values.
   */
  getVariables(): Map<string, unknown> {
    return new Map(this.context.variables)
  }

  /**
   * Sets a variable value externally.
   */
  setVariable(variableId: string, value: unknown): void {
    this.context.variables.set(variableId, value)
  }

  /**
   * Checks if the script is running.
   */
  isRunning(): boolean {
    return this.running
  }

  /**
   * Gets the loaded graph.
   */
  getGraph(): ScriptGraph | null {
    return this.graph
  }

  /**
   * Clears execution state.
   */
  reset(): void {
    this.stop()
    this.context = this.createDefaultContext()

    // Re-initialize variables from graph
    if (this.graph) {
      for (const variable of this.graph.variables) {
        this.context.variables.set(variable.id, variable.defaultValue)
      }
    }
  }

  /**
   * Gets elapsed time.
   */
  getElapsedTime(): number {
    return this.context.elapsedTime
  }
}

/**
 * Global script executor instance.
 */
export const globalScriptExecutor = new ScriptExecutor()

export default ScriptExecutor
