/**
 * Crash recovery system for saving and restoring application state.
 *
 * @module systems/CrashRecovery
 */

/**
 * Recovery data structure with metadata.
 */
export interface RecoveryData {
  timestamp: number
  data: unknown
}

/**
 * Default recovery file name.
 */
const RECOVERY_FILENAME = 'recovery.json'

/**
 * CrashRecoveryService manages saving and restoring application state
 * for crash recovery purposes.
 *
 * It saves state data to a JSON file in the app data directory,
 * which can be loaded on startup to recover from a crash.
 *
 * @example
 * ```typescript
 * import crashRecoveryService from './CrashRecovery';
 *
 * // Save state periodically
 * crashRecoveryService.saveRecoveryData(currentState);
 *
 * // On startup, check for recovery data
 * if (await crashRecoveryService.hasRecoveryData()) {
 *   const data = await crashRecoveryService.getRecoveryData();
 *   // Restore state from data
 *   await crashRecoveryService.clearRecoveryData();
 * }
 * ```
 */
export class CrashRecoveryService {
  private recoveryPath: string | null = null

  /**
   * Sets the path where recovery data is stored.
   *
   * @param path - The directory path for recovery data storage
   */
  setRecoveryPath(path: string): void {
    this.recoveryPath = path
  }

  /**
   * Gets the full path to the recovery file.
   *
   * @returns The path to the recovery file
   * @throws Error if recovery path has not been set
   */
  private async getRecoveryFilePath(): Promise<string> {
    if (this.recoveryPath) {
      return `${this.recoveryPath}/${RECOVERY_FILENAME}`
    }

    // Get the default app data path
    const userDataPath = await window.electronAPI.getUserDataPath()
    return `${userDataPath}/${RECOVERY_FILENAME}`
  }

  /**
   * Saves application state for crash recovery.
   *
   * @param data - The data to save for recovery
   */
  async saveRecoveryData(data: unknown): Promise<void> {
    const filePath = await this.getRecoveryFilePath()
    const recoveryData: RecoveryData = {
      timestamp: Date.now(),
      data,
    }

    await window.electronAPI.writeJsonFile(filePath, recoveryData)
  }

  /**
   * Retrieves saved recovery data.
   *
   * @returns The saved recovery data, or null if none exists
   */
  async getRecoveryData(): Promise<unknown | null> {
    const hasData = await this.hasRecoveryData()
    if (!hasData) {
      return null
    }

    try {
      const filePath = await this.getRecoveryFilePath()
      const recoveryData = await window.electronAPI.readJsonFile<RecoveryData>(filePath)
      return recoveryData.data
    } catch {
      return null
    }
  }

  /**
   * Clears recovery data after successful load.
   * Should be called after the user confirms recovery or discards it.
   */
  async clearRecoveryData(): Promise<void> {
    try {
      const filePath = await this.getRecoveryFilePath()
      await window.electronAPI.deleteFile(filePath)
    } catch {
      // Ignore errors if file doesn't exist
    }
  }

  /**
   * Checks if recovery data exists.
   *
   * @returns true if recovery data exists
   */
  async hasRecoveryData(): Promise<boolean> {
    try {
      const filePath = await this.getRecoveryFilePath()
      return await window.electronAPI.pathExists(filePath)
    } catch {
      return false
    }
  }

  /**
   * Gets the timestamp of the last save, if available.
   *
   * @returns The timestamp of the last save, or null if none exists
   */
  async getLastSaveTime(): Promise<number | null> {
    const hasData = await this.hasRecoveryData()
    if (!hasData) {
      return null
    }

    try {
      const filePath = await this.getRecoveryFilePath()
      const recoveryData = await window.electronAPI.readJsonFile<RecoveryData>(filePath)
      return recoveryData.timestamp
    } catch {
      return null
    }
  }
}

/**
 * Default singleton instance of CrashRecoveryService.
 */
const crashRecoveryService = new CrashRecoveryService()
export default crashRecoveryService
