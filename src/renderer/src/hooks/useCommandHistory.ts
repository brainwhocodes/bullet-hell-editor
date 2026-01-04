/**
 * React hook for command history (undo/redo) functionality.
 *
 * @module hooks/useCommandHistory
 */

import { useState, useCallback, useEffect, useMemo } from 'react'
import {
  CommandHistory,
  type CommandHistoryState,
} from '../systems/CommandHistory'
import type { Command } from '../systems/commands/BaseCommand'

/**
 * Return type for the useCommandHistory hook.
 */
export interface UseCommandHistoryResult {
  /**
   * Executes a command and adds it to the undo stack.
   */
  execute: (command: Command) => void

  /**
   * Undoes the most recent command.
   * @returns The undone command, or undefined if nothing to undo
   */
  undo: () => Command | undefined

  /**
   * Redoes the most recently undone command.
   * @returns The redone command, or undefined if nothing to redo
   */
  redo: () => Command | undefined

  /**
   * Whether there are commands that can be undone.
   */
  canUndo: boolean

  /**
   * Whether there are commands that can be redone.
   */
  canRedo: boolean

  /**
   * Current history state with undo and redo stacks.
   */
  history: CommandHistoryState

  /**
   * Clears all command history.
   */
  clear: () => void
}

/**
 * Options for the useCommandHistory hook.
 */
export interface UseCommandHistoryOptions {
  /**
   * Whether to enable keyboard shortcuts.
   * Defaults to true.
   */
  enableKeyboardShortcuts?: boolean

  /**
   * Custom CommandHistory instance to use.
   * If not provided, a new instance will be created.
   */
  commandHistory?: CommandHistory

  /**
   * Maximum number of commands to keep in history.
   * Only used when creating a new CommandHistory instance.
   * Defaults to 100.
   */
  maxHistorySize?: number
}

/**
 * React hook for integrating command history (undo/redo) into components.
 *
 * This hook provides:
 * - Functions to execute, undo, and redo commands
 * - Reactive state for canUndo/canRedo
 * - Optional keyboard shortcuts (Cmd/Ctrl+Z for undo, Cmd/Ctrl+Shift+Z for redo)
 * - Access to the current history state
 *
 * @param options - Configuration options for the hook
 * @returns Object with command history functions and state
 *
 * @example
 * ```tsx
 * function Editor() {
 *   const { execute, undo, redo, canUndo, canRedo } = useCommandHistory();
 *
 *   const handleAddItem = () => {
 *     const command = createCommand({
 *       name: 'Add Item',
 *       execute: () => addItem(newItem),
 *       undo: () => removeItem(newItem.id)
 *     });
 *     execute(command);
 *   };
 *
 *   return (
 *     <div>
 *       <button onClick={handleAddItem}>Add Item</button>
 *       <button onClick={undo} disabled={!canUndo}>Undo</button>
 *       <button onClick={redo} disabled={!canRedo}>Redo</button>
 *     </div>
 *   );
 * }
 * ```
 */
export function useCommandHistory(
  options: UseCommandHistoryOptions = {}
): UseCommandHistoryResult {
  const {
    enableKeyboardShortcuts = true,
    commandHistory: providedHistory,
    maxHistorySize = 100,
  } = options

  // Create or use provided CommandHistory instance
  const commandHistory = useMemo(() => {
    return providedHistory ?? new CommandHistory(maxHistorySize)
  }, [providedHistory, maxHistorySize])

  // State for reactive updates
  const [canUndo, setCanUndo] = useState(commandHistory.canUndo())
  const [canRedo, setCanRedo] = useState(commandHistory.canRedo())
  const [history, setHistory] = useState<CommandHistoryState>(
    commandHistory.getHistory()
  )

  // Subscribe to command history changes
  useEffect(() => {
    const unsubscribe = commandHistory.addListener((event) => {
      setCanUndo(event.canUndo)
      setCanRedo(event.canRedo)
      setHistory(commandHistory.getHistory())
    })

    return unsubscribe
  }, [commandHistory])

  // Execute a command
  const execute = useCallback(
    (command: Command) => {
      commandHistory.execute(command)
    },
    [commandHistory]
  )

  // Undo the last command
  const undo = useCallback(() => {
    return commandHistory.undo()
  }, [commandHistory])

  // Redo the last undone command
  const redo = useCallback(() => {
    return commandHistory.redo()
  }, [commandHistory])

  // Clear all history
  const clear = useCallback(() => {
    commandHistory.clear()
  }, [commandHistory])

  // Set up keyboard shortcuts
  useEffect(() => {
    if (!enableKeyboardShortcuts) {
      return
    }

    // Guard for test environments where window may not have addEventListener
    if (typeof window === 'undefined' || typeof window.addEventListener !== 'function') {
      return
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      // Check for Cmd (Mac) or Ctrl (Windows/Linux)
      const isMod = event.metaKey || event.ctrlKey

      if (!isMod) {
        return
      }

      // Undo: Cmd/Ctrl + Z
      if (event.key === 'z' && !event.shiftKey) {
        event.preventDefault()
        undo()
        return
      }

      // Redo: Cmd/Ctrl + Shift + Z or Cmd/Ctrl + Y
      if ((event.key === 'z' && event.shiftKey) || event.key === 'y') {
        event.preventDefault()
        redo()
        return
      }
    }

    window.addEventListener('keydown', handleKeyDown)

    return () => {
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [enableKeyboardShortcuts, undo, redo])

  return {
    execute,
    undo,
    redo,
    canUndo,
    canRedo,
    history,
    clear,
  }
}

export default useCommandHistory
