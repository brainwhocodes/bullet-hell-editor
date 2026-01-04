/**
 * Command history context for sharing undo/redo functionality across the app.
 *
 * @module context/CommandHistoryContext
 */

import {
  createContext,
  useContext,
  useMemo,
  type ReactNode,
} from 'react'
import { useCommandHistory, type UseCommandHistoryResult } from '../hooks/useCommandHistory'
import { CommandHistory } from '../systems/CommandHistory'

/**
 * Context value type for command history.
 */
export type CommandHistoryContextValue = UseCommandHistoryResult

/**
 * Command history context instance.
 */
const CommandHistoryContext = createContext<CommandHistoryContextValue | null>(null)

/**
 * Props for CommandHistoryProvider component.
 */
export interface CommandHistoryProviderProps {
  children: ReactNode
  /**
   * Whether to enable keyboard shortcuts (Ctrl/Cmd+Z for undo, Ctrl/Cmd+Shift+Z for redo).
   * Defaults to true.
   */
  enableKeyboardShortcuts?: boolean
  /**
   * Maximum number of commands to keep in history.
   * Defaults to 100.
   */
  maxHistorySize?: number
}

/**
 * Provider component for command history context.
 *
 * Wraps the application to provide undo/redo functionality throughout the component tree.
 *
 * @param props - Provider props
 * @returns Provider component wrapping children
 *
 * @example
 * ```tsx
 * function App() {
 *   return (
 *     <CommandHistoryProvider>
 *       <Workspace />
 *     </CommandHistoryProvider>
 *   );
 * }
 * ```
 */
export function CommandHistoryProvider({
  children,
  enableKeyboardShortcuts = true,
  maxHistorySize = 100,
}: CommandHistoryProviderProps): ReactNode {
  // Create a stable CommandHistory instance
  const commandHistory = useMemo(
    () => new CommandHistory(maxHistorySize),
    [maxHistorySize]
  )

  // Use the hook with the shared instance
  const value = useCommandHistory({
    commandHistory,
    enableKeyboardShortcuts,
  })

  return (
    <CommandHistoryContext.Provider value={value}>
      {children}
    </CommandHistoryContext.Provider>
  )
}

/**
 * Hook for consuming command history context.
 *
 * Must be used within a CommandHistoryProvider.
 *
 * @returns Command history functions and state
 * @throws Error if used outside of CommandHistoryProvider
 *
 * @example
 * ```tsx
 * function Editor() {
 *   const { execute, undo, redo, canUndo, canRedo } = useCommandHistoryContext();
 *
 *   const handleChange = (oldValue, newValue) => {
 *     execute(createCommand({
 *       name: 'Update Value',
 *       execute: () => setValue(newValue),
 *       undo: () => setValue(oldValue),
 *     }));
 *   };
 *
 *   return (
 *     <div>
 *       <button onClick={() => undo()} disabled={!canUndo}>Undo</button>
 *       <button onClick={() => redo()} disabled={!canRedo}>Redo</button>
 *     </div>
 *   );
 * }
 * ```
 */
export function useCommandHistoryContext(): CommandHistoryContextValue {
  const context = useContext(CommandHistoryContext)

  if (context === null) {
    throw new Error(
      'useCommandHistoryContext must be used within a CommandHistoryProvider'
    )
  }

  return context
}

export default CommandHistoryContext
