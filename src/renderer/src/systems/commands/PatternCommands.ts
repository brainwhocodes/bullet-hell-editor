/**
 * Pattern editor commands for undo/redo operations.
 *
 * @module systems/commands/PatternCommands
 */

import { AbstractCommand, createCommand, type Command } from './BaseCommand'
import type { BulletPattern, Emitter } from '../../types/pattern'

/**
 * Command for updating pattern properties.
 */
export class UpdatePatternCommand extends AbstractCommand {
  private oldValues: Partial<BulletPattern>

  constructor(
    private pattern: BulletPattern,
    private updates: Partial<BulletPattern>,
    private onUpdate?: (pattern: BulletPattern) => void
  ) {
    super('Update Pattern')
    this.oldValues = {}
    for (const key of Object.keys(updates) as (keyof BulletPattern)[]) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      (this.oldValues as any)[key] = pattern[key]
    }
  }

  execute(): void {
    Object.assign(this.pattern, this.updates)
    this.onUpdate?.(this.pattern)
  }

  undo(): void {
    Object.assign(this.pattern, this.oldValues)
    this.onUpdate?.(this.pattern)
  }
}

/**
 * Command for adding an emitter to a pattern.
 */
export class AddEmitterCommand extends AbstractCommand {
  private addedIndex: number = -1

  constructor(
    private pattern: BulletPattern,
    private emitter: Emitter,
    private onUpdate?: (pattern: BulletPattern) => void
  ) {
    super('Add Emitter')
  }

  execute(): void {
    this.addedIndex = this.pattern.emitters.length
    this.pattern.emitters.push(this.emitter)
    this.onUpdate?.(this.pattern)
  }

  undo(): void {
    this.pattern.emitters.pop()
    this.onUpdate?.(this.pattern)
  }
}

/**
 * Command for removing an emitter from a pattern.
 */
export class RemoveEmitterCommand extends AbstractCommand {
  private removedEmitter: Emitter | undefined
  private removedIndex: number

  constructor(
    private pattern: BulletPattern,
    index: number,
    private onUpdate?: (pattern: BulletPattern) => void
  ) {
    super('Remove Emitter')
    this.removedIndex = index
    this.removedEmitter = pattern.emitters[index]
  }

  execute(): void {
    if (this.removedEmitter !== undefined) {
      this.pattern.emitters.splice(this.removedIndex, 1)
      this.onUpdate?.(this.pattern)
    }
  }

  undo(): void {
    if (this.removedEmitter !== undefined) {
      this.pattern.emitters.splice(this.removedIndex, 0, this.removedEmitter)
      this.onUpdate?.(this.pattern)
    }
  }
}

/**
 * Command for updating an emitter's properties.
 */
export class UpdateEmitterCommand extends AbstractCommand {
  private oldValues: Partial<Emitter>

  constructor(
    private pattern: BulletPattern,
    private emitterIndex: number,
    private updates: Partial<Emitter>,
    private onUpdate?: (pattern: BulletPattern) => void
  ) {
    super('Update Emitter')
    const emitter = pattern.emitters[emitterIndex]
    this.oldValues = {}
    if (emitter) {
      for (const key of Object.keys(updates) as (keyof Emitter)[]) {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        (this.oldValues as any)[key] = emitter[key]
      }
    }
  }

  execute(): void {
    const emitter = this.pattern.emitters[this.emitterIndex]
    if (emitter) {
      Object.assign(emitter, this.updates)
      this.onUpdate?.(this.pattern)
    }
  }

  undo(): void {
    const emitter = this.pattern.emitters[this.emitterIndex]
    if (emitter) {
      Object.assign(emitter, this.oldValues)
      this.onUpdate?.(this.pattern)
    }
  }
}

/**
 * Command for duplicating an emitter.
 */
export class DuplicateEmitterCommand extends AbstractCommand {
  private duplicatedEmitter: Emitter | undefined
  private duplicatedIndex: number = -1

  constructor(
    private pattern: BulletPattern,
    private sourceIndex: number,
    private generateId: () => string,
    private onUpdate?: (pattern: BulletPattern) => void
  ) {
    super('Duplicate Emitter')
  }

  execute(): void {
    const sourceEmitter = this.pattern.emitters[this.sourceIndex]
    if (sourceEmitter) {
      this.duplicatedEmitter = {
        ...JSON.parse(JSON.stringify(sourceEmitter)),
        id: this.generateId(),
        name: `${sourceEmitter.name} (Copy)`,
      }
      this.duplicatedIndex = this.sourceIndex + 1
      this.pattern.emitters.splice(this.duplicatedIndex, 0, this.duplicatedEmitter)
      this.onUpdate?.(this.pattern)
    }
  }

  undo(): void {
    if (this.duplicatedEmitter !== undefined && this.duplicatedIndex >= 0) {
      this.pattern.emitters.splice(this.duplicatedIndex, 1)
      this.onUpdate?.(this.pattern)
    }
  }
}

/**
 * Command for reordering emitters.
 */
export class ReorderEmittersCommand extends AbstractCommand {
  constructor(
    private pattern: BulletPattern,
    private fromIndex: number,
    private toIndex: number,
    private onUpdate?: (pattern: BulletPattern) => void
  ) {
    super('Reorder Emitters')
  }

  execute(): void {
    const [emitter] = this.pattern.emitters.splice(this.fromIndex, 1)
    if (emitter) {
      this.pattern.emitters.splice(this.toIndex, 0, emitter)
      this.onUpdate?.(this.pattern)
    }
  }

  undo(): void {
    const [emitter] = this.pattern.emitters.splice(this.toIndex, 1)
    if (emitter) {
      this.pattern.emitters.splice(this.fromIndex, 0, emitter)
      this.onUpdate?.(this.pattern)
    }
  }
}

// ==================== Helper Functions ====================

/**
 * Creates a command for updating pattern properties.
 */
export function createUpdatePatternCommand(
  pattern: BulletPattern,
  updates: Partial<BulletPattern>,
  onUpdate?: (pattern: BulletPattern) => void
): Command {
  const oldValues: Partial<BulletPattern> = {}
  for (const key of Object.keys(updates) as (keyof BulletPattern)[]) {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (oldValues as any)[key] = pattern[key]
  }

  return createCommand({
    name: 'Update Pattern',
    execute: () => {
      Object.assign(pattern, updates)
      onUpdate?.(pattern)
    },
    undo: () => {
      Object.assign(pattern, oldValues)
      onUpdate?.(pattern)
    },
  })
}

/**
 * Creates a command for adding an emitter.
 */
export function createAddEmitterCommand(
  pattern: BulletPattern,
  emitter: Emitter,
  onUpdate?: (pattern: BulletPattern) => void
): Command {
  return createCommand({
    name: 'Add Emitter',
    execute: () => {
      pattern.emitters.push(emitter)
      onUpdate?.(pattern)
    },
    undo: () => {
      pattern.emitters.pop()
      onUpdate?.(pattern)
    },
  })
}

/**
 * Creates a command for removing an emitter.
 */
export function createRemoveEmitterCommand(
  pattern: BulletPattern,
  index: number,
  onUpdate?: (pattern: BulletPattern) => void
): Command {
  const removedEmitter = pattern.emitters[index]

  return createCommand({
    name: 'Remove Emitter',
    execute: () => {
      if (removedEmitter !== undefined) {
        pattern.emitters.splice(index, 1)
        onUpdate?.(pattern)
      }
    },
    undo: () => {
      if (removedEmitter !== undefined) {
        pattern.emitters.splice(index, 0, removedEmitter)
        onUpdate?.(pattern)
      }
    },
  })
}

/**
 * Creates a command for updating an emitter.
 */
export function createUpdateEmitterCommand(
  pattern: BulletPattern,
  emitterIndex: number,
  updates: Partial<Emitter>,
  onUpdate?: (pattern: BulletPattern) => void
): Command {
  const emitter = pattern.emitters[emitterIndex]
  const oldValues: Partial<Emitter> = {}

  if (emitter) {
    for (const key of Object.keys(updates) as (keyof Emitter)[]) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      (oldValues as any)[key] = emitter[key]
    }
  }

  return createCommand({
    name: 'Update Emitter',
    execute: () => {
      if (emitter) {
        Object.assign(emitter, updates)
        onUpdate?.(pattern)
      }
    },
    undo: () => {
      if (emitter) {
        Object.assign(emitter, oldValues)
        onUpdate?.(pattern)
      }
    },
  })
}
