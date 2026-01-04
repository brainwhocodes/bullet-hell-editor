/**
 * General editor commands for undo/redo operations.
 *
 * @module systems/commands/EditorCommands
 */

import { AbstractCommand, createCommand, type Command } from './BaseCommand'

/**
 * Command for updating a single property value.
 *
 * @example
 * ```typescript
 * const command = new UpdatePropertyCommand(
 *   enemy,
 *   'health',
 *   100,
 *   50,
 *   (target, key, value) => target[key] = value
 * );
 * commandHistory.execute(command);
 * ```
 */
export class UpdatePropertyCommand<T, K extends keyof T> extends AbstractCommand {
  constructor(
    private target: T,
    private key: K,
    private newValue: T[K],
    private oldValue: T[K],
    private setter: (target: T, key: K, value: T[K]) => void
  ) {
    super(`Update ${String(key)}`)
  }

  execute(): void {
    this.setter(this.target, this.key, this.newValue)
  }

  undo(): void {
    this.setter(this.target, this.key, this.oldValue)
  }
}

/**
 * Command for adding an item to an array.
 */
export class AddItemCommand<T> extends AbstractCommand {
  private addedIndex: number = -1

  constructor(
    private array: T[],
    private item: T,
    private onAdd?: (item: T, index: number) => void,
    private onRemove?: (item: T, index: number) => void
  ) {
    super('Add Item')
  }

  execute(): void {
    this.addedIndex = this.array.length
    this.array.push(this.item)
    this.onAdd?.(this.item, this.addedIndex)
  }

  undo(): void {
    this.array.pop()
    this.onRemove?.(this.item, this.addedIndex)
  }
}

/**
 * Command for removing an item from an array by index.
 */
export class RemoveItemCommand<T> extends AbstractCommand {
  private removedItem: T | undefined
  private removedIndex: number

  constructor(
    private array: T[],
    index: number,
    private onRemove?: (item: T, index: number) => void,
    private onRestore?: (item: T, index: number) => void
  ) {
    super('Remove Item')
    this.removedIndex = index
    this.removedItem = array[index]
  }

  execute(): void {
    if (this.removedItem !== undefined) {
      this.array.splice(this.removedIndex, 1)
      this.onRemove?.(this.removedItem, this.removedIndex)
    }
  }

  undo(): void {
    if (this.removedItem !== undefined) {
      this.array.splice(this.removedIndex, 0, this.removedItem)
      this.onRestore?.(this.removedItem, this.removedIndex)
    }
  }
}

/**
 * Command for moving an item within an array.
 */
export class MoveItemCommand<T> extends AbstractCommand {
  constructor(
    private array: T[],
    private fromIndex: number,
    private toIndex: number,
    private onMove?: (fromIndex: number, toIndex: number) => void
  ) {
    super('Move Item')
  }

  execute(): void {
    const [item] = this.array.splice(this.fromIndex, 1)
    if (item !== undefined) {
      this.array.splice(this.toIndex, 0, item)
      this.onMove?.(this.fromIndex, this.toIndex)
    }
  }

  undo(): void {
    const [item] = this.array.splice(this.toIndex, 1)
    if (item !== undefined) {
      this.array.splice(this.fromIndex, 0, item)
      this.onMove?.(this.toIndex, this.fromIndex)
    }
  }
}

/**
 * Command for batch updating multiple properties.
 */
export class BatchUpdateCommand<T extends object> extends AbstractCommand {
  private oldValues: Partial<T>

  constructor(
    private target: T,
    private updates: Partial<T>,
    private setter: (target: T, updates: Partial<T>) => void
  ) {
    super('Batch Update')
    // Capture old values for the keys being updated
    this.oldValues = {} as Partial<T>
    for (const key of Object.keys(updates) as (keyof T)[]) {
      this.oldValues[key] = target[key]
    }
  }

  execute(): void {
    this.setter(this.target, this.updates)
  }

  undo(): void {
    this.setter(this.target, this.oldValues)
  }
}

/**
 * Command that groups multiple commands into a single undoable action.
 */
export class CompositeCommand extends AbstractCommand {
  constructor(
    name: string,
    private commands: Command[]
  ) {
    super(name)
  }

  execute(): void {
    for (const command of this.commands) {
      command.execute()
    }
  }

  undo(): void {
    // Undo in reverse order
    for (let i = this.commands.length - 1; i >= 0; i--) {
      this.commands[i].undo()
    }
  }

  redo(): void {
    for (const command of this.commands) {
      command.redo()
    }
  }
}

/**
 * Command for duplicating an item in an array.
 */
export class DuplicateItemCommand<T> extends AbstractCommand {
  private duplicatedItem: T | undefined
  private duplicatedIndex: number = -1

  constructor(
    private array: T[],
    private sourceIndex: number,
    private cloneFn: (item: T) => T,
    private onDuplicate?: (item: T, index: number) => void,
    private onRemove?: (item: T, index: number) => void
  ) {
    super('Duplicate Item')
  }

  execute(): void {
    const sourceItem = this.array[this.sourceIndex]
    if (sourceItem !== undefined) {
      this.duplicatedItem = this.cloneFn(sourceItem)
      this.duplicatedIndex = this.sourceIndex + 1
      this.array.splice(this.duplicatedIndex, 0, this.duplicatedItem)
      this.onDuplicate?.(this.duplicatedItem, this.duplicatedIndex)
    }
  }

  undo(): void {
    if (this.duplicatedItem !== undefined && this.duplicatedIndex >= 0) {
      this.array.splice(this.duplicatedIndex, 1)
      this.onRemove?.(this.duplicatedItem, this.duplicatedIndex)
    }
  }
}

// ==================== Helper Functions ====================

/**
 * Creates a command for updating a property value.
 */
export function createUpdateCommand<T, K extends keyof T>(
  target: T,
  key: K,
  newValue: T[K],
  oldValue: T[K],
  setter: (target: T, key: K, value: T[K]) => void
): Command {
  return createCommand({
    name: `Update ${String(key)}`,
    execute: () => setter(target, key, newValue),
    undo: () => setter(target, key, oldValue),
  })
}

/**
 * Creates a command for adding an item to an array.
 */
export function createAddCommand<T>(
  array: T[],
  item: T,
  callbacks?: {
    onAdd?: (item: T, index: number) => void
    onRemove?: (item: T, index: number) => void
  }
): Command {
  let addedIndex = -1

  return createCommand({
    name: 'Add Item',
    execute: () => {
      addedIndex = array.length
      array.push(item)
      callbacks?.onAdd?.(item, addedIndex)
    },
    undo: () => {
      array.pop()
      callbacks?.onRemove?.(item, addedIndex)
    },
  })
}

/**
 * Creates a command for removing an item from an array.
 */
export function createRemoveCommand<T>(
  array: T[],
  index: number,
  callbacks?: {
    onRemove?: (item: T, index: number) => void
    onRestore?: (item: T, index: number) => void
  }
): Command {
  const removedItem = array[index]

  return createCommand({
    name: 'Remove Item',
    execute: () => {
      if (removedItem !== undefined) {
        array.splice(index, 1)
        callbacks?.onRemove?.(removedItem, index)
      }
    },
    undo: () => {
      if (removedItem !== undefined) {
        array.splice(index, 0, removedItem)
        callbacks?.onRestore?.(removedItem, index)
      }
    },
  })
}

/**
 * Creates a command for batch updating multiple properties.
 */
export function createBatchUpdateCommand<T extends object>(
  target: T,
  updates: Partial<T>,
  setter: (target: T, updates: Partial<T>) => void
): Command {
  const oldValues: Partial<T> = {}
  for (const key of Object.keys(updates) as (keyof T)[]) {
    oldValues[key] = target[key]
  }

  return createCommand({
    name: 'Batch Update',
    execute: () => setter(target, updates),
    undo: () => setter(target, oldValues),
  })
}
