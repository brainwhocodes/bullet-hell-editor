/**
 * Command history unit tests.
 *
 * @module tests/unit/systems/CommandHistory
 */

import { describe, it, expect, beforeEach, vi } from 'vitest'
import { CommandHistory } from '../../../src/renderer/src/systems/CommandHistory'
import { createCommand, AbstractCommand } from '../../../src/renderer/src/systems/commands/BaseCommand'

describe('CommandHistory', () => {
  let history: CommandHistory

  beforeEach(() => {
    history = new CommandHistory()
  })

  describe('execute', () => {
    it('should execute a command', () => {
      let value = 0
      const command = createCommand({
        name: 'Increment',
        execute: () => { value = 1 },
        undo: () => { value = 0 },
      })

      history.execute(command)

      expect(value).toBe(1)
    })

    it('should add command to undo stack', () => {
      const command = createCommand({
        name: 'Test',
        execute: () => {},
        undo: () => {},
      })

      history.execute(command)

      expect(history.canUndo()).toBe(true)
      expect(history.getHistory().undoStack).toHaveLength(1)
    })

    it('should clear redo stack when executing new command', () => {
      const command1 = createCommand({
        name: 'Command 1',
        execute: () => {},
        undo: () => {},
      })
      const command2 = createCommand({
        name: 'Command 2',
        execute: () => {},
        undo: () => {},
      })

      history.execute(command1)
      history.undo()
      expect(history.canRedo()).toBe(true)

      history.execute(command2)
      expect(history.canRedo()).toBe(false)
    })

    it('should enforce max history size', () => {
      const smallHistory = new CommandHistory(3)

      for (let i = 0; i < 5; i++) {
        smallHistory.execute(createCommand({
          name: `Command ${i}`,
          execute: () => {},
          undo: () => {},
        }))
      }

      expect(smallHistory.getHistory().undoStack).toHaveLength(3)
    })
  })

  describe('undo', () => {
    it('should undo the last command', () => {
      let value = 0
      const command = createCommand({
        name: 'Set Value',
        execute: () => { value = 1 },
        undo: () => { value = 0 },
      })

      history.execute(command)
      expect(value).toBe(1)

      history.undo()
      expect(value).toBe(0)
    })

    it('should return the undone command', () => {
      const command = createCommand({
        name: 'Test',
        execute: () => {},
        undo: () => {},
      })

      history.execute(command)
      const undone = history.undo()

      expect(undone).toBe(command)
    })

    it('should move command to redo stack', () => {
      const command = createCommand({
        name: 'Test',
        execute: () => {},
        undo: () => {},
      })

      history.execute(command)
      history.undo()

      expect(history.canUndo()).toBe(false)
      expect(history.canRedo()).toBe(true)
    })

    it('should return undefined when nothing to undo', () => {
      const result = history.undo()
      expect(result).toBeUndefined()
    })
  })

  describe('redo', () => {
    it('should redo the last undone command', () => {
      let value = 0
      const command = createCommand({
        name: 'Set Value',
        execute: () => { value = 1 },
        undo: () => { value = 0 },
      })

      history.execute(command)
      history.undo()
      expect(value).toBe(0)

      history.redo()
      expect(value).toBe(1)
    })

    it('should return the redone command', () => {
      const command = createCommand({
        name: 'Test',
        execute: () => {},
        undo: () => {},
      })

      history.execute(command)
      history.undo()
      const redone = history.redo()

      expect(redone).toBe(command)
    })

    it('should move command back to undo stack', () => {
      const command = createCommand({
        name: 'Test',
        execute: () => {},
        undo: () => {},
      })

      history.execute(command)
      history.undo()
      history.redo()

      expect(history.canUndo()).toBe(true)
      expect(history.canRedo()).toBe(false)
    })

    it('should return undefined when nothing to redo', () => {
      const result = history.redo()
      expect(result).toBeUndefined()
    })
  })

  describe('clear', () => {
    it('should clear all history', () => {
      history.execute(createCommand({
        name: 'Command 1',
        execute: () => {},
        undo: () => {},
      }))
      history.execute(createCommand({
        name: 'Command 2',
        execute: () => {},
        undo: () => {},
      }))
      history.undo()

      history.clear()

      expect(history.canUndo()).toBe(false)
      expect(history.canRedo()).toBe(false)
      expect(history.getHistory().undoStack).toHaveLength(0)
      expect(history.getHistory().redoStack).toHaveLength(0)
    })
  })

  describe('getHistory', () => {
    it('should return current history state', () => {
      const command = createCommand({
        name: 'Test',
        execute: () => {},
        undo: () => {},
      })

      history.execute(command)
      const state = history.getHistory()

      expect(state.undoStack).toHaveLength(1)
      expect(state.redoStack).toHaveLength(0)
    })

    it('should return a copy of the stacks', () => {
      const command = createCommand({
        name: 'Test',
        execute: () => {},
        undo: () => {},
      })

      history.execute(command)
      const state1 = history.getHistory()
      const state2 = history.getHistory()

      expect(state1.undoStack).not.toBe(state2.undoStack)
    })
  })

  describe('peekUndo', () => {
    it('should return the top command without removing it', () => {
      const command = createCommand({
        name: 'Test',
        execute: () => {},
        undo: () => {},
      })

      history.execute(command)
      const peeked = history.peekUndo()

      expect(peeked).toBe(command)
      expect(history.canUndo()).toBe(true)
    })

    it('should return undefined when stack is empty', () => {
      expect(history.peekUndo()).toBeUndefined()
    })
  })

  describe('peekRedo', () => {
    it('should return the top redo command without removing it', () => {
      const command = createCommand({
        name: 'Test',
        execute: () => {},
        undo: () => {},
      })

      history.execute(command)
      history.undo()
      const peeked = history.peekRedo()

      expect(peeked).toBe(command)
      expect(history.canRedo()).toBe(true)
    })

    it('should return undefined when stack is empty', () => {
      expect(history.peekRedo()).toBeUndefined()
    })
  })

  describe('listeners', () => {
    it('should notify listeners on execute', () => {
      const listener = vi.fn()
      history.addListener(listener)

      const command = createCommand({
        name: 'Test',
        execute: () => {},
        undo: () => {},
      })

      history.execute(command)

      expect(listener).toHaveBeenCalledWith(expect.objectContaining({
        type: 'execute',
        command,
        canUndo: true,
        canRedo: false,
      }))
    })

    it('should notify listeners on undo', () => {
      const listener = vi.fn()

      const command = createCommand({
        name: 'Test',
        execute: () => {},
        undo: () => {},
      })

      history.execute(command)
      history.addListener(listener)
      history.undo()

      expect(listener).toHaveBeenCalledWith(expect.objectContaining({
        type: 'undo',
        command,
        canUndo: false,
        canRedo: true,
      }))
    })

    it('should notify listeners on redo', () => {
      const listener = vi.fn()

      const command = createCommand({
        name: 'Test',
        execute: () => {},
        undo: () => {},
      })

      history.execute(command)
      history.undo()
      history.addListener(listener)
      history.redo()

      expect(listener).toHaveBeenCalledWith(expect.objectContaining({
        type: 'redo',
        command,
        canUndo: true,
        canRedo: false,
      }))
    })

    it('should notify listeners on clear', () => {
      const listener = vi.fn()
      history.addListener(listener)

      history.clear()

      expect(listener).toHaveBeenCalledWith(expect.objectContaining({
        type: 'clear',
        canUndo: false,
        canRedo: false,
      }))
    })

    it('should allow removing listeners', () => {
      const listener = vi.fn()
      const unsubscribe = history.addListener(listener)

      unsubscribe()

      history.execute(createCommand({
        name: 'Test',
        execute: () => {},
        undo: () => {},
      }))

      expect(listener).not.toHaveBeenCalled()
    })

    it('should handle listener errors gracefully', () => {
      const errorListener = vi.fn(() => {
        throw new Error('Listener error')
      })
      const goodListener = vi.fn()

      history.addListener(errorListener)
      history.addListener(goodListener)

      const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {})

      history.execute(createCommand({
        name: 'Test',
        execute: () => {},
        undo: () => {},
      }))

      expect(goodListener).toHaveBeenCalled()
      expect(consoleSpy).toHaveBeenCalled()

      consoleSpy.mockRestore()
    })
  })

  describe('AbstractCommand', () => {
    it('should work with class-based commands', () => {
      let value = 0

      class SetValueCommand extends AbstractCommand {
        constructor(
          private newValue: number,
          private oldValue: number,
          private setValue: (v: number) => void
        ) {
          super('Set Value')
        }

        execute(): void {
          this.setValue(this.newValue)
        }

        undo(): void {
          this.setValue(this.oldValue)
        }
      }

      const command = new SetValueCommand(42, 0, (v) => { value = v })

      history.execute(command)
      expect(value).toBe(42)

      history.undo()
      expect(value).toBe(0)

      history.redo()
      expect(value).toBe(42)
    })

    it('should generate unique IDs', () => {
      class TestCommand extends AbstractCommand {
        constructor() {
          super('Test')
        }
        execute(): void {}
        undo(): void {}
      }

      const command1 = new TestCommand()
      const command2 = new TestCommand()

      expect(command1.id).not.toBe(command2.id)
    })
  })

  describe('complex scenarios', () => {
    it('should handle multiple undo/redo cycles', () => {
      let value = 0

      const setTo = (v: number) => {
        const old = value
        return createCommand({
          name: `Set to ${v}`,
          execute: () => { value = v },
          undo: () => { value = old },
        })
      }

      history.execute(setTo(1))
      history.execute(setTo(2))
      history.execute(setTo(3))

      expect(value).toBe(3)

      history.undo()
      expect(value).toBe(2)

      history.undo()
      expect(value).toBe(1)

      history.redo()
      expect(value).toBe(2)

      history.execute(setTo(10))
      expect(value).toBe(10)

      expect(history.canRedo()).toBe(false) // Redo stack cleared
      expect(history.canUndo()).toBe(true)

      history.undo()
      expect(value).toBe(2)
    })
  })
})
