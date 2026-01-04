/**
 * Base command interface and utilities for the undo/redo system.
 *
 * @module systems/commands/BaseCommand
 */

/**
 * Command interface for undo/redo operations.
 *
 * All commands must implement this interface to be used with the CommandHistory system.
 */
export interface Command {
  /**
   * Unique identifier for the command instance.
   */
  readonly id: string

  /**
   * Human-readable name for the command (e.g., "Move Object", "Delete Selection").
   */
  readonly name: string

  /**
   * Executes the command action.
   * This should apply the change to the application state.
   */
  execute(): void

  /**
   * Undoes the command action.
   * This should restore the application state to before the command was executed.
   */
  undo(): void

  /**
   * Redoes the command action.
   * By default, this calls execute(), but can be overridden for custom redo behavior.
   */
  redo(): void
}

/**
 * Options for creating a command.
 */
export interface CreateCommandOptions {
  /**
   * Human-readable name for the command.
   */
  name: string

  /**
   * Function to execute the command.
   */
  execute: () => void

  /**
   * Function to undo the command.
   */
  undo: () => void

  /**
   * Optional function to redo the command.
   * If not provided, execute() will be called for redo.
   */
  redo?: () => void
}

/**
 * Creates a command object with the standard interface.
 *
 * This helper function simplifies command creation by:
 * - Generating a unique ID automatically
 * - Providing a default redo implementation that calls execute
 *
 * @param options - Command creation options
 * @returns A fully formed Command object
 *
 * @example
 * ```typescript
 * const moveCommand = createCommand({
 *   name: 'Move Object',
 *   execute: () => {
 *     object.position = newPosition;
 *   },
 *   undo: () => {
 *     object.position = oldPosition;
 *   }
 * });
 * ```
 */
export function createCommand(options: CreateCommandOptions): Command {
  const { name, execute, undo, redo } = options

  return {
    id: crypto.randomUUID(),
    name,
    execute,
    undo,
    redo: redo ?? execute,
  }
}

/**
 * Abstract base class for commands that need more complex implementations.
 *
 * Extend this class when you need to store additional state or implement
 * more complex command logic.
 *
 * @example
 * ```typescript
 * class MoveObjectCommand extends AbstractCommand {
 *   constructor(
 *     private object: GameObject,
 *     private oldPosition: Vector2,
 *     private newPosition: Vector2
 *   ) {
 *     super('Move Object');
 *   }
 *
 *   execute(): void {
 *     this.object.position = this.newPosition;
 *   }
 *
 *   undo(): void {
 *     this.object.position = this.oldPosition;
 *   }
 * }
 * ```
 */
export abstract class AbstractCommand implements Command {
  public readonly id: string

  constructor(public readonly name: string) {
    this.id = crypto.randomUUID()
  }

  abstract execute(): void
  abstract undo(): void

  /**
   * Default redo implementation that calls execute.
   * Override this method for custom redo behavior.
   */
  redo(): void {
    this.execute()
  }
}
