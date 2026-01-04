/**
 * IPC channel names used for communication between main and renderer processes.
 * These constants ensure consistency across the application.
 */
export const IPC_CHANNELS = {
  /** Get the current application version */
  GET_APP_VERSION: 'get-app-version',
  /** Get the user data path for storing application data */
  GET_USER_DATA_PATH: 'get-user-data-path',
  /** Ensure a directory exists, creating it if necessary */
  ENSURE_DIRECTORY: 'ensure-directory',
  /** Check if a path exists on the filesystem */
  PATH_EXISTS: 'path-exists',
  /** Write JSON data to a file */
  WRITE_JSON_FILE: 'write-json-file',
  /** Read JSON data from a file */
  READ_JSON_FILE: 'read-json-file',
  /** Show native file open dialog */
  SHOW_OPEN_DIALOG: 'show-open-dialog',
  /** Show native file save dialog */
  SHOW_SAVE_DIALOG: 'show-save-dialog',
  /** Menu action: Create new file */
  MENU_NEW: 'menu-new',
  /** Menu action: Open file */
  MENU_OPEN: 'menu-open',
  /** Menu action: Save file */
  MENU_SAVE: 'menu-save',
  /** Copy a file from source to destination */
  COPY_FILE: 'copy-file',
  /** Get file metadata (size, modified date, mime type) */
  GET_FILE_METADATA: 'get-file-metadata',
  /** Delete a file from the filesystem */
  DELETE_FILE: 'delete-file',
} as const

/** Type representing valid IPC channel names */
export type IpcChannel = (typeof IPC_CHANNELS)[keyof typeof IPC_CHANNELS]
