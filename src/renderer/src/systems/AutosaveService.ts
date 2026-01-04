/**
 * Autosave service for automatic document saving.
 *
 * @module systems/AutosaveService
 */

/**
 * Event types emitted by AutosaveService.
 */
export type AutosaveEventType = 'saving' | 'saved' | 'error'

/**
 * Event data for autosave events.
 */
export interface AutosaveEvent {
  type: AutosaveEventType
  lastSaveTime: Date | null
  error?: Error
}

/**
 * Listener function type for autosave events.
 */
export type AutosaveListener = (event: AutosaveEvent) => void

/**
 * Default autosave interval in milliseconds (30 seconds).
 */
const DEFAULT_AUTOSAVE_INTERVAL = 30000

/**
 * AutosaveService manages automatic saving of documents at configurable intervals.
 *
 * This class provides:
 * - Configurable autosave interval
 * - Dirty state tracking to avoid unnecessary saves
 * - Event emission for save lifecycle (saving, saved, error)
 * - Enable/disable functionality
 *
 * @example
 * ```typescript
 * const autosave = new AutosaveService();
 *
 * autosave.addListener((event) => {
 *   if (event.type === 'saved') {
 *     console.log('Document saved at:', event.lastSaveTime);
 *   }
 * });
 *
 * autosave.start(async () => {
 *   await saveDocument();
 * });
 *
 * // Mark document as having changes
 * autosave.markDirty();
 *
 * // Later, stop autosave
 * autosave.stop();
 * ```
 */
export class AutosaveService {
  private interval: number
  private timerId: ReturnType<typeof setInterval> | null = null
  private saveCallback: (() => Promise<void>) | null = null
  private listeners: Set<AutosaveListener> = new Set()
  private dirty: boolean = false
  private lastSaveTime: Date | null = null
  private enabled: boolean = true
  private isSaving: boolean = false

  /**
   * Creates a new AutosaveService instance.
   *
   * @param interval - Autosave interval in milliseconds. Defaults to 30 seconds.
   */
  constructor(interval: number = DEFAULT_AUTOSAVE_INTERVAL) {
    this.interval = interval
  }

  /**
   * Starts the autosave timer.
   *
   * @param saveCallback - Async function to call when saving
   */
  start(saveCallback: () => Promise<void>): void {
    this.saveCallback = saveCallback
    this.startTimer()
  }

  /**
   * Stops the autosave timer.
   */
  stop(): void {
    this.stopTimer()
  }

  /**
   * Updates the save callback function.
   *
   * @param callback - New save callback function
   */
  setSaveCallback(callback: () => Promise<void>): void {
    this.saveCallback = callback
  }

  /**
   * Updates the autosave interval.
   *
   * If the timer is currently running, it will be restarted with the new interval.
   *
   * @param ms - New interval in milliseconds
   */
  setInterval(ms: number): void {
    this.interval = ms

    // Restart timer if running
    if (this.timerId !== null) {
      this.stopTimer()
      this.startTimer()
    }
  }

  /**
   * Gets the last save time.
   *
   * @returns The last save time, or null if never saved
   */
  getLastSaveTime(): Date | null {
    return this.lastSaveTime
  }

  /**
   * Checks if there are unsaved changes.
   *
   * @returns true if there are unsaved changes
   */
  isDirty(): boolean {
    return this.dirty
  }

  /**
   * Marks that there are unsaved changes.
   */
  markDirty(): void {
    this.dirty = true
  }

  /**
   * Marks that changes have been saved.
   */
  markClean(): void {
    this.dirty = false
  }

  /**
   * Checks if autosave is enabled.
   *
   * @returns true if autosave is enabled
   */
  isEnabled(): boolean {
    return this.enabled
  }

  /**
   * Enables or disables autosave.
   *
   * When disabled, the timer continues running but saves are skipped.
   *
   * @param enabled - Whether autosave should be enabled
   */
  setEnabled(enabled: boolean): void {
    this.enabled = enabled
  }

  /**
   * Triggers an immediate save if there are unsaved changes.
   *
   * @returns Promise that resolves when save completes
   */
  async saveNow(): Promise<void> {
    if (!this.saveCallback) {
      return
    }

    if (this.isSaving) {
      return
    }

    await this.performSave()
  }

  /**
   * Adds a listener for autosave events.
   *
   * @param listener - Function to call when events occur
   * @returns Function to remove the listener
   */
  addListener(listener: AutosaveListener): () => void {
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
  removeListener(listener: AutosaveListener): void {
    this.listeners.delete(listener)
  }

  /**
   * Starts the autosave timer.
   */
  private startTimer(): void {
    if (this.timerId !== null) {
      return
    }

    this.timerId = setInterval(() => {
      this.tick()
    }, this.interval)
  }

  /**
   * Stops the autosave timer.
   */
  private stopTimer(): void {
    if (this.timerId !== null) {
      clearInterval(this.timerId)
      this.timerId = null
    }
  }

  /**
   * Timer tick handler.
   */
  private tick(): void {
    if (!this.enabled || !this.dirty || this.isSaving) {
      return
    }

    this.performSave()
  }

  /**
   * Performs the save operation.
   */
  private async performSave(): Promise<void> {
    if (!this.saveCallback || !this.dirty) {
      return
    }

    this.isSaving = true

    this.emit({
      type: 'saving',
      lastSaveTime: this.lastSaveTime,
    })

    try {
      await this.saveCallback()
      this.lastSaveTime = new Date()
      this.dirty = false

      this.emit({
        type: 'saved',
        lastSaveTime: this.lastSaveTime,
      })
    } catch (error) {
      const err = error instanceof Error ? error : new Error(String(error))

      this.emit({
        type: 'error',
        lastSaveTime: this.lastSaveTime,
        error: err,
      })
    } finally {
      this.isSaving = false
    }
  }

  /**
   * Emits an event to all registered listeners.
   */
  private emit(event: AutosaveEvent): void {
    this.listeners.forEach((listener) => {
      try {
        listener(event)
      } catch (error) {
        console.error('AutosaveService listener error:', error)
      }
    })
  }
}

/**
 * Default singleton instance of AutosaveService.
 *
 * Use this for application-wide autosave, or create
 * separate instances for isolated autosave contexts.
 */
const autosaveService = new AutosaveService()
export default autosaveService
