/**
 * Database connection manager for the Bullet Editor application.
 *
 * This module provides a singleton DatabaseConnection class that manages
 * the Kysely database instance with better-sqlite3 as the SQLite dialect.
 *
 * @module database/connection
 */

import { Kysely, Migrator, SqliteDialect } from 'kysely'
import type BetterSqlite3Database from 'better-sqlite3'
import type { Database } from './schema'
import { getMigrations } from './migrations'

/**
 * Extended ElectronAPI interface for database-related IPC methods.
 * These methods need to be added to the preload script for full functionality.
 */
interface ExtendedElectronAPI {
  getUserDataPath?: () => Promise<string>
  ensureDirectory?: (path: string) => Promise<void>
}

/**
 * Declare the global window type with electronAPI.
 */
declare global {
  interface Window {
    electronAPI?: ExtendedElectronAPI
  }
}

/**
 * Default database path for testing or when Electron APIs are not available.
 * In production, this will be overridden by the user data directory path.
 */
const DEFAULT_DATABASE_PATH = ':memory:'

/**
 * Database file name within the app's data directory.
 */
const DATABASE_FILENAME = 'editor.db'

/**
 * Subdirectory within userData for storing database files.
 */
const DATABASE_SUBDIRECTORY = 'bullet-editor'

/**
 * Singleton class for managing the Kysely database connection.
 *
 * Provides methods for initializing, accessing, and closing the database
 * connection. Uses better-sqlite3 as the SQLite dialect for optimal
 * performance in Electron applications.
 *
 * @example
 * ```typescript
 * // Get the database instance
 * const connection = await DatabaseConnection.getInstance();
 * const db = connection.getDb();
 *
 * // Use the database
 * const projects = await db.selectFrom('project').selectAll().execute();
 *
 * // Close when done
 * await connection.close();
 * ```
 */
export class DatabaseConnection {
  private static instance: DatabaseConnection | null = null
  private db: Kysely<Database> | null = null
  private isInitialized = false

  /**
   * Private constructor to enforce singleton pattern.
   */
  private constructor() {}

  /**
   * Gets the singleton instance of DatabaseConnection.
   * Creates and initializes the instance if it doesn't exist.
   *
   * @param dbPath - Optional custom database path. If not provided,
   *                 attempts to get the path from Electron or uses in-memory database.
   * @returns Promise resolving to the DatabaseConnection instance.
   *
   * @example
   * ```typescript
   * // Use default path (from Electron or in-memory for tests)
   * const connection = await DatabaseConnection.getInstance();
   *
   * // Use custom path (useful for testing)
   * const connection = await DatabaseConnection.getInstance('/custom/path/test.db');
   * ```
   */
  static async getInstance(dbPath?: string): Promise<DatabaseConnection> {
    if (!DatabaseConnection.instance) {
      DatabaseConnection.instance = new DatabaseConnection()
    }

    if (!DatabaseConnection.instance.isInitialized) {
      await DatabaseConnection.instance.initialize(dbPath)
    }

    return DatabaseConnection.instance
  }

  /**
   * Resets the singleton instance.
   * Useful for testing to ensure a clean state between tests.
   *
   * @example
   * ```typescript
   * // In test cleanup
   * await DatabaseConnection.resetInstance();
   * ```
   */
  static async resetInstance(): Promise<void> {
    if (DatabaseConnection.instance) {
      await DatabaseConnection.instance.close()
      DatabaseConnection.instance = null
    }
  }

  /**
   * Initializes the database connection with migrations.
   *
   * @param customDbPath - Optional custom database path.
   * @throws Error if better-sqlite3 cannot be loaded or initialization fails.
   */
  private async initialize(customDbPath?: string): Promise<void> {
    if (this.isInitialized) {
      return
    }

    const dbPath = customDbPath ?? (await this.resolveDatabasePath())

    // Ensure the database directory exists (except for in-memory databases)
    if (dbPath !== ':memory:') {
      await this.ensureDirectoryExists(dbPath)
    }

    // Create the database connection
    this.db = await this.createKyselyInstance(dbPath)

    // Run migrations
    await this.runMigrations()

    this.isInitialized = true
  }

  /**
   * Resolves the database path based on the environment.
   *
   * In Electron renderer process, uses IPC to get the userData path.
   * Falls back to in-memory database for testing or when Electron is not available.
   *
   * @returns Promise resolving to the database file path.
   */
  private async resolveDatabasePath(): Promise<string> {
    // Check if we're in an Electron renderer process with IPC available
    if (typeof window !== 'undefined' && window.electronAPI) {
      try {
        // Try to get the user data path via IPC
        // Note: This requires adding a 'get-user-data-path' handler to the main process
        const userDataPath = await this.getUserDataPath()
        if (userDataPath) {
          return `${userDataPath}/${DATABASE_SUBDIRECTORY}/${DATABASE_FILENAME}`
        }
      } catch {
        // Fall through to default path
      }
    }

    // Check for test environment or Node.js environment
    if (typeof process !== 'undefined' && process.env?.['DATABASE_PATH']) {
      return process.env['DATABASE_PATH']
    }

    // Default to in-memory database for tests or development
    return DEFAULT_DATABASE_PATH
  }

  /**
   * Gets the user data path from the main process via IPC.
   *
   * @returns Promise resolving to the user data path, or null if unavailable.
   */
  private async getUserDataPath(): Promise<string | null> {
    // This requires the main process to expose a 'get-user-data-path' IPC handler
    // For now, check if the API method exists
    if (
      typeof window !== 'undefined' &&
      window.electronAPI &&
      'getUserDataPath' in window.electronAPI
    ) {
      return (window.electronAPI as { getUserDataPath: () => Promise<string> }).getUserDataPath()
    }
    return null
  }

  /**
   * Ensures the directory for the database file exists.
   *
   * @param dbPath - The full path to the database file.
   */
  private async ensureDirectoryExists(dbPath: string): Promise<void> {
    // In the renderer process, use IPC to create directories
    if (
      typeof window !== 'undefined' &&
      window.electronAPI &&
      'ensureDirectory' in window.electronAPI
    ) {
      const dirPath = dbPath.substring(0, dbPath.lastIndexOf('/'))
      await (window.electronAPI as { ensureDirectory: (path: string) => Promise<void> }).ensureDirectory(dirPath)
    }
    // For in-memory database or tests, no directory creation needed
  }

  /**
   * Creates a Kysely instance with better-sqlite3 dialect.
   *
   * Uses dynamic import to load better-sqlite3, which is a native module
   * that may not be available in all environments.
   *
   * @param dbPath - Path to the SQLite database file.
   * @returns Promise resolving to the Kysely database instance.
   * @throws Error if better-sqlite3 cannot be loaded.
   */
  private async createKyselyInstance(dbPath: string): Promise<Kysely<Database>> {
    // Dynamic import of better-sqlite3 to handle cases where it's not available
    let database: BetterSqlite3Database.Database

    try {
      // Use dynamic require to load better-sqlite3
      // This is necessary because better-sqlite3 is a native module that needs
      // to be loaded differently in Electron vs Node.js environments
      // eslint-disable-next-line @typescript-eslint/no-require-imports
      const BetterSqlite3 = require('better-sqlite3') as typeof BetterSqlite3Database
      database = new BetterSqlite3(dbPath)
    } catch (error) {
      throw new Error(
        `Failed to load better-sqlite3. Ensure it is installed and properly built for your platform. ` +
          `Error: ${error instanceof Error ? error.message : String(error)}`
      )
    }

    // Enable WAL mode for better performance
    database.pragma('journal_mode = WAL')

    // Enable foreign keys
    database.pragma('foreign_keys = ON')

    const dialect = new SqliteDialect({
      database,
    })

    return new Kysely<Database>({
      dialect,
    })
  }

  /**
   * Runs all pending database migrations.
   *
   * @throws Error if migrations fail.
   */
  private async runMigrations(): Promise<void> {
    if (!this.db) {
      throw new Error('Database not initialized')
    }

    const migrator = new Migrator({
      db: this.db,
      provider: {
        async getMigrations() {
          return getMigrations()
        },
      },
    })

    const { error, results } = await migrator.migrateToLatest()

    if (error) {
      throw new Error(`Migration failed: ${error instanceof Error ? error.message : String(error)}`)
    }

    // Log migration results in development
    if (results && results.length > 0 && typeof process !== 'undefined' && process.env?.['NODE_ENV'] !== 'production') {
      for (const result of results) {
        if (result.status === 'Success') {
          console.log(`Migration "${result.migrationName}" executed successfully`)
        } else if (result.status === 'Error') {
          console.error(`Migration "${result.migrationName}" failed`)
        }
      }
    }
  }

  /**
   * Gets the Kysely database instance.
   *
   * @returns The Kysely database instance.
   * @throws Error if the database is not initialized.
   *
   * @example
   * ```typescript
   * const connection = await DatabaseConnection.getInstance();
   * const db = connection.getDb();
   *
   * const projects = await db
   *   .selectFrom('project')
   *   .selectAll()
   *   .execute();
   * ```
   */
  getDb(): Kysely<Database> {
    if (!this.db) {
      throw new Error(
        'Database not initialized. Call getInstance() first to initialize the connection.'
      )
    }
    return this.db
  }

  /**
   * Checks if the database connection is initialized.
   *
   * @returns True if the database is initialized, false otherwise.
   */
  isConnected(): boolean {
    return this.isInitialized && this.db !== null
  }

  /**
   * Closes the database connection.
   *
   * Should be called when the application is shutting down to ensure
   * all pending writes are flushed and resources are released.
   *
   * @example
   * ```typescript
   * // During app shutdown
   * const connection = await DatabaseConnection.getInstance();
   * await connection.close();
   * ```
   */
  async close(): Promise<void> {
    if (this.db) {
      await this.db.destroy()
      this.db = null
      this.isInitialized = false
    }
  }
}

/**
 * Convenience function to get the database instance.
 *
 * @param dbPath - Optional custom database path.
 * @returns Promise resolving to the Kysely database instance.
 *
 * @example
 * ```typescript
 * import { getDatabase } from './connection';
 *
 * const db = await getDatabase();
 * const projects = await db.selectFrom('project').selectAll().execute();
 * ```
 */
export async function getDatabase(dbPath?: string): Promise<Kysely<Database>> {
  const connection = await DatabaseConnection.getInstance(dbPath)
  return connection.getDb()
}

/**
 * Convenience function to close the database connection.
 *
 * @example
 * ```typescript
 * import { closeDatabase } from './connection';
 *
 * // During cleanup
 * await closeDatabase();
 * ```
 */
export async function closeDatabase(): Promise<void> {
  await DatabaseConnection.resetInstance()
}
