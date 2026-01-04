/**
 * React hook for autosave functionality.
 *
 * @module hooks/useAutosave
 */

import { useState, useCallback, useEffect, useMemo } from 'react'
import { AutosaveService } from '../systems/AutosaveService'

/**
 * Return type for the useAutosave hook.
 */
export interface UseAutosaveResult {
  /**
   * Whether there are unsaved changes.
   */
  isDirty: boolean

  /**
   * The last time the document was saved.
   */
  lastSaveTime: Date | null

  /**
   * Whether autosave is enabled.
   */
  isAutosaveEnabled: boolean

  /**
   * Enables or disables autosave.
   */
  setAutosaveEnabled: (enabled: boolean) => void

  /**
   * Marks the document as having unsaved changes.
   */
  markDirty: () => void

  /**
   * Triggers an immediate save.
   * @returns Promise that resolves when save completes
   */
  saveNow: () => Promise<void>
}

/**
 * Options for the useAutosave hook.
 */
export interface UseAutosaveOptions {
  /**
   * Async function to call when saving.
   * Required to enable autosave functionality.
   */
  saveCallback?: () => Promise<void>

  /**
   * Autosave interval in milliseconds.
   * Defaults to 30 seconds.
   */
  interval?: number

  /**
   * Custom AutosaveService instance to use.
   * If not provided, a new instance will be created.
   */
  autosaveService?: AutosaveService

  /**
   * Whether autosave should be initially enabled.
   * Defaults to true.
   */
  initialEnabled?: boolean
}

/**
 * React hook for integrating autosave into components.
 *
 * This hook provides:
 * - Dirty state tracking
 * - Last save time
 * - Enable/disable autosave
 * - Manual save trigger
 *
 * @param options - Configuration options for the hook
 * @returns Object with autosave functions and state
 *
 * @example
 * ```tsx
 * function Editor() {
 *   const { isDirty, lastSaveTime, markDirty, saveNow } = useAutosave({
 *     saveCallback: async () => {
 *       await saveDocument();
 *     },
 *     interval: 60000, // 1 minute
 *   });
 *
 *   const handleChange = () => {
 *     // ... handle change
 *     markDirty();
 *   };
 *
 *   return (
 *     <div>
 *       <span>{isDirty ? 'Unsaved changes' : 'All changes saved'}</span>
 *       <button onClick={saveNow}>Save Now</button>
 *     </div>
 *   );
 * }
 * ```
 */
export function useAutosave(options: UseAutosaveOptions = {}): UseAutosaveResult {
  const {
    saveCallback,
    interval = 30000,
    autosaveService: providedService,
    initialEnabled = true,
  } = options

  // Create or use provided AutosaveService instance
  const autosaveService = useMemo(() => {
    return providedService ?? new AutosaveService(interval)
  }, [providedService, interval])

  // State for reactive updates
  const [isDirty, setIsDirty] = useState(autosaveService.isDirty())
  const [lastSaveTime, setLastSaveTime] = useState<Date | null>(
    autosaveService.getLastSaveTime()
  )
  const [isAutosaveEnabled, setIsAutosaveEnabledState] = useState(
    providedService ? providedService.isEnabled() : initialEnabled
  )

  // Subscribe to autosave events
  useEffect(() => {
    const unsubscribe = autosaveService.addListener((event) => {
      setLastSaveTime(event.lastSaveTime)

      if (event.type === 'saved') {
        setIsDirty(false)
      }
    })

    return unsubscribe
  }, [autosaveService])

  // Start/stop autosave when callback changes
  useEffect(() => {
    if (saveCallback) {
      autosaveService.setSaveCallback(saveCallback)
      autosaveService.start(saveCallback)
    }

    return () => {
      autosaveService.stop()
    }
  }, [autosaveService, saveCallback])

  // Set initial enabled state
  useEffect(() => {
    autosaveService.setEnabled(isAutosaveEnabled)
  }, [autosaveService, isAutosaveEnabled])

  // Mark document as dirty
  const markDirty = useCallback(() => {
    autosaveService.markDirty()
    setIsDirty(true)
  }, [autosaveService])

  // Enable/disable autosave
  const setAutosaveEnabled = useCallback(
    (enabled: boolean) => {
      autosaveService.setEnabled(enabled)
      setIsAutosaveEnabledState(enabled)
    },
    [autosaveService]
  )

  // Trigger immediate save
  const saveNow = useCallback(async () => {
    await autosaveService.saveNow()
  }, [autosaveService])

  return {
    isDirty,
    lastSaveTime,
    isAutosaveEnabled,
    setAutosaveEnabled,
    markDirty,
    saveNow,
  }
}

export default useAutosave
