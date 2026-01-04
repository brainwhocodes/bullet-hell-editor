import { contextBridge, ipcRenderer, IpcRendererEvent } from 'electron';

export interface OpenDialogOptions {
  title?: string;
  defaultPath?: string;
  filters?: Array<{ name: string; extensions: string[] }>;
  properties?: Array<'openFile' | 'openDirectory' | 'multiSelections' | 'showHiddenFiles'>;
}

export interface SaveDialogOptions {
  title?: string;
  defaultPath?: string;
  filters?: Array<{ name: string; extensions: string[] }>;
}

export interface OpenDialogResult {
  canceled: boolean;
  filePaths: string[];
}

export interface SaveDialogResult {
  canceled: boolean;
  filePath?: string;
}

export type MenuActionCallback = (action: string) => void;

export interface ProjectJsonData {
  id: string;
  name: string;
  created: number;
  version: string;
}

export interface FileMetadata {
  size: number;
  modifiedAt: number;
  mimeType: string;
}

export interface ElectronAPI {
  getAppVersion: () => Promise<string>;
  getUserDataPath: () => Promise<string>;
  ensureDirectory: (path: string) => Promise<void>;
  pathExists: (path: string) => Promise<boolean>;
  writeJsonFile: (filePath: string, data: unknown) => Promise<void>;
  readJsonFile: <T = unknown>(filePath: string) => Promise<T>;
  showOpenDialog: (options: OpenDialogOptions) => Promise<OpenDialogResult>;
  showSaveDialog: (options: SaveDialogOptions) => Promise<SaveDialogResult>;
  copyFile: (sourcePath: string, destPath: string) => Promise<void>;
  getFileMetadata: (filePath: string) => Promise<FileMetadata>;
  deleteFile: (filePath: string) => Promise<void>;
  onMenuNew: (callback: () => void) => void;
  onMenuOpen: (callback: (filePath: string) => void) => void;
  onMenuSave: (callback: () => void) => void;
}

contextBridge.exposeInMainWorld('electronAPI', {
  getAppVersion: (): Promise<string> => {
    return ipcRenderer.invoke('get-app-version');
  },

  getUserDataPath: (): Promise<string> => {
    return ipcRenderer.invoke('get-user-data-path');
  },

  ensureDirectory: (path: string): Promise<void> => {
    return ipcRenderer.invoke('ensure-directory', path);
  },

  pathExists: (path: string): Promise<boolean> => {
    return ipcRenderer.invoke('path-exists', path);
  },

  writeJsonFile: (filePath: string, data: unknown): Promise<void> => {
    return ipcRenderer.invoke('write-json-file', filePath, data);
  },

  readJsonFile: <T = unknown>(filePath: string): Promise<T> => {
    return ipcRenderer.invoke('read-json-file', filePath);
  },

  showOpenDialog: (options: OpenDialogOptions): Promise<OpenDialogResult> => {
    return ipcRenderer.invoke('show-open-dialog', options);
  },

  showSaveDialog: (options: SaveDialogOptions): Promise<SaveDialogResult> => {
    return ipcRenderer.invoke('show-save-dialog', options);
  },

  copyFile: (sourcePath: string, destPath: string): Promise<void> => {
    return ipcRenderer.invoke('copy-file', sourcePath, destPath);
  },

  getFileMetadata: (filePath: string): Promise<FileMetadata> => {
    return ipcRenderer.invoke('get-file-metadata', filePath);
  },

  deleteFile: (filePath: string): Promise<void> => {
    return ipcRenderer.invoke('delete-file', filePath);
  },

  onMenuNew: (callback: () => void): void => {
    ipcRenderer.on('menu-new', () => callback());
  },

  onMenuOpen: (callback: (filePath: string) => void): void => {
    ipcRenderer.on('menu-open', (_event: IpcRendererEvent, filePath: string) => {
      callback(filePath);
    });
  },

  onMenuSave: (callback: () => void): void => {
    ipcRenderer.on('menu-save', () => callback());
  },
} satisfies ElectronAPI);

declare global {
  interface Window {
    electronAPI: ElectronAPI;
  }
}
