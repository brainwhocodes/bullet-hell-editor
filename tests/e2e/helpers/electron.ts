import { _electron as electron, ElectronApplication, Page } from '@playwright/test'
import { join } from 'path'

/**
 * Get the path to the Electron main entry point
 */
export function getAppPath(): string {
  return join(__dirname, '../../../out/main/index.js')
}

/**
 * Get the path to the Electron executable
 */
export function getElectronPath(): string {
  // electron module exports the path to the electron binary
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  return require('electron') as unknown as string
}

/**
 * Launch the Electron application for testing
 */
export async function launchElectronApp(): Promise<ElectronApplication> {
  const electronApp = await electron.launch({
    args: [getAppPath()],
    env: {
      ...process.env,
      NODE_ENV: 'test'
    }
  })

  return electronApp
}

/**
 * Get the first window from the Electron app
 * Waits for the window to be ready
 */
export async function getFirstWindow(electronApp: ElectronApplication): Promise<Page> {
  const window = await electronApp.firstWindow()
  // Wait for the window to be fully loaded
  await window.waitForLoadState('domcontentloaded')
  return window
}

/**
 * Clean up the Electron app after tests
 */
export async function closeElectronApp(electronApp: ElectronApplication): Promise<void> {
  if (electronApp) {
    await electronApp.close()
  }
}

/**
 * Get window bounds (position and size)
 */
export async function getWindowBounds(
  electronApp: ElectronApplication
): Promise<{ x: number; y: number; width: number; height: number }> {
  return await electronApp.evaluate(async ({ BrowserWindow }) => {
    const mainWindow = BrowserWindow.getAllWindows()[0]
    const bounds = mainWindow.getBounds()
    return bounds
  })
}

/**
 * Check if the main window is visible
 */
export async function isWindowVisible(electronApp: ElectronApplication): Promise<boolean> {
  return await electronApp.evaluate(async ({ BrowserWindow }) => {
    const mainWindow = BrowserWindow.getAllWindows()[0]
    return mainWindow.isVisible()
  })
}

/**
 * Get the minimum window size
 */
export async function getMinimumSize(
  electronApp: ElectronApplication
): Promise<{ width: number; height: number }> {
  return await electronApp.evaluate(async ({ BrowserWindow }) => {
    const mainWindow = BrowserWindow.getAllWindows()[0]
    const [width, height] = mainWindow.getMinimumSize()
    return { width, height }
  })
}
