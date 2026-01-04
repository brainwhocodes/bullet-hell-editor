import { beforeAll, afterEach, afterAll, vi } from 'vitest'
import { cleanup } from '@testing-library/react'

// Cleanup after each test
afterEach(() => {
  cleanup()
})

// Mock window.electronAPI for renderer tests
beforeAll(() => {
  const mockElectronAPI = {
    getAppVersion: vi.fn().mockResolvedValue('1.0.0'),
    getUserDataPath: vi.fn().mockResolvedValue('/tmp/test-bullet-editor'),
    ensureDirectory: vi.fn().mockResolvedValue(undefined),
    pathExists: vi.fn().mockResolvedValue(false),
    writeJsonFile: vi.fn().mockResolvedValue(undefined),
    readJsonFile: vi.fn().mockResolvedValue({}),
    showOpenDialog: vi.fn().mockResolvedValue({ canceled: true, filePaths: [] }),
    showSaveDialog: vi.fn().mockResolvedValue({ canceled: true }),
    onMenuNew: vi.fn(),
    onMenuOpen: vi.fn(),
    onMenuSave: vi.fn(),
  }

  vi.stubGlobal('window', {
    ...window,
    electronAPI: mockElectronAPI,
  })
})

afterAll(() => {
  vi.unstubAllGlobals()
})
