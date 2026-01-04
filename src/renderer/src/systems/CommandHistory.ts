/**
 * Command history system for undo/redo functionality.
 *
 * @module systems/CommandHistory
 */

import type { Command } from './commands/BaseCommand'

/**
 * Event types emitted by CommandHistory.
 */
export type CommandHistoryEventType =
  | 'execute'
  | 'undo'
  | 'redo'
  | 'clear'
  | 'stateChange'

/**
 * Event data for command history events.
 */
export interface CommandHistoryEvent {
  type: CommandHistoryEventType
  command?: Command
  canUndo: boolean
  canRedo: boolean
}

/**
 * Listener function type for command history events.
 */
export type CommandHistoryListener = (event: CommandHistoryEvent) => void

/**
 * History state snapshot.
 */
export interface CommandHistoryState {
  undoStack: readonly Command[]
  redoStack: readonly Command[]
}

/**
 * CommandHistory manages the undo/redo stacks for commands.
 *
 * This class maintains two stacks:
 * - undoStack: Commands that have been executed and can be undone
 * - redoStack: Commands that have been undone and can be redone
 *
 * When a new command is executed, the redo stack is cleared, as the
 * timeline has diverged from the previous redo path.
 *
 * @example
 * ```typescript
 * const history = new CommandHistory();
 *
 * history.addListener((event) => {
 *   console.log(`Action: ${event.type}, Can undo: ${event.canUndo}`);
 * });
 *
 * const command = createCommand({
 *   name: 'Add Item',
 *   execute: () => items.push(newItem),
 *   undo: () => items.pop()
 * });
 *
 * history.execute(command); // Executes and adds to undo stack
 * history.undo(); // Undoes and moves to redo stack
 * history.redo(); // Redoes and moves back to undo stack
 * ```
 */
export class CommandHistory {
  private undoStack: Command[] = []
  private redoStack: Command[] = []
  private listeners: Set<CommandHistoryListener> = new Set()
  private maxHistorySize: number

  /**
   * Creates a new CommandHistory instance.
   *
   * @param maxHistorySize - Maximum number of commands to keep in history.
   *                         Defaults to 100. Set to 0 for unlimited.
   */
  constructor(maxHistorySize: number = 100) {
    this.maxHistorySize = maxHistorySize
  }

  /**
   * Executes a command and pushes it onto the undo stack.
   *
   * This clears the redo stack, as a new action has been taken
   * that diverges from any previous redo path.
   *
   * @param command - The command to execute
   */
  execute(command: Command): void {
    command.execute()
    this.undoStack.push(command)
    this.redoStack = []

    // Enforce max history size
    if (this.maxHistorySize > 0 && this.undoStack.length > this.maxHistorySize) {
      this.undoStack.shift()
    }

    this.emit({
      type: 'execute',
      command,
      canUndo: this.canUndo(),
      canRedo: this.canRedo(),
    })
  }

  /**
   * Undoes the most recent command.
   *
   * Pops the command from the undo stack, calls its undo method,
   * and pushes it onto the redo stack.
   *
   * @returns The undone command, or undefined if there's nothing to undo
   */
  undo(): Command | undefined {
    const command = this.undoStack.pop()

    if (!command) {
      return undefined
    }

    command.undo()
    this.redoStack.push(command)

    this.emit({
      type: 'undo',
      command,
      canUndo: this.canUndo(),
      canRedo: this.canRedo(),
    })

    return command
  }

  /**
   * Redoes the most recently undone command.
   *
   * Pops the command from the redo stack, calls its redo method,
   * and pushes it onto the undo stack.
   *
   * @returns The redone command, or undefined if there's nothing to redo
   */
  redo(): Command | undefined {
    const command = this.redoStack.pop()

    if (!command) {
      return undefined
    }

    command.redo()
    this.undoStack.push(command)

    this.emit({
      type: 'redo',
      command,
      canUndo: this.canUndo(),
      canRedo: this.canRedo(),
    })

    return command
  }

  /**
   * Checks if there are any commands that can be undone.
   *
   * @returns true if the undo stack is not empty
   */
  canUndo(): boolean {
    return this.undoStack.length > 0
  }

  /**
   * Checks if there are any commands that can be redone.
   *
   * @returns true if the redo stack is not empty
   */
  canRedo(): boolean {
    return this.redoStack.length > 0
  }

  /**
   * Clears all command history.
   *
   * This removes all commands from both the undo and redo stacks.
   */
  clear(): void {
    this.undoStack = []
    this.redoStack = []

    this.emit({
      type: 'clear',
      canUndo: false,
      canRedo: false,
    })
  }

  /**
   * Gets a read-only snapshot of the current history state.
   *
   * @returns Object containing readonly undo and redo stacks
   */
  getHistory(): CommandHistoryState {
    return {
      undoStack: [...this.undoStack],
      redoStack: [...this.redoStack],
    }
  }

  /**
   * Gets the most recent command in the undo stack without removing it.
   *
   * @returns The most recent command, or undefined if the stack is empty
   */
  peekUndo(): Command | undefined {
    return this.undoStack[this.undoStack.length - 1]
  }

  /**
   * Gets the most recent command in the redo stack without removing it.
   *
   * @returns The most recent undone command, or undefined if the stack is empty
   */
  peekRedo(): Command | undefined {
    return this.redoStack[this.redoStack.length - 1]
  }

  /**
   * Adds a listener for command history events.
   *
   * @param listener - Function to call when events occur
   * @returns Function to remove the listener
   */
  addListener(listener: CommandHistoryListener): () => void {
    this.listeners.add(listener)

    return () => {
      this.listeners.delete(listener)
    }
  }

  /**
   * Removes a previously added listener.
   *
   * @param listener - The listener to remove
   */
  removeListener(listener: CommandHistoryListener): void {
    this.listeners.delete(listener)
  }

  /**
   * Emits an event to all registered listeners.
   */
  private emit(event: CommandHistoryEvent): void {
    this.listeners.forEach((listener) => {
      try {
        listener(event)
      } catch (error) {
        console.error('CommandHistory listener error:', error)
      }
    })
  }
}

/**
 * Default singleton instance of CommandHistory.
 *
 * Use this for application-wide command history, or create
 * separate instances for isolated undo/redo contexts.
 */
const commandHistory = new CommandHistory()
export default commandHistory
