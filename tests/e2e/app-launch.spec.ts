import { test, expect, ElectronApplication, Page } from '@playwright/test'
import {
  launchElectronApp,
  closeElectronApp,
  getFirstWindow,
  isWindowVisible,
  getMinimumSize
} from './helpers/electron'

test.describe('Electron App Launch', () => {
  let electronApp: ElectronApplication
  let window: Page

  test.beforeEach(async () => {
    electronApp = await launchElectronApp()
    window = await getFirstWindow(electronApp)
  })

  test.afterEach(async () => {
    await closeElectronApp(electronApp)
  })

  test('app launches successfully', async () => {
    // Verify the app process is running
    expect(electronApp).toBeDefined()

    // Verify we got a window
    expect(window).toBeDefined()
  })

  test('main window is visible', async () => {
    // Wait for the window to be shown
    await window.waitForTimeout(1000) // Allow time for ready-to-show event

    const visible = await isWindowVisible(electronApp)
    expect(visible).toBe(true)
  })

  test('window has correct minimum dimensions (1024x768)', async () => {
    const minSize = await getMinimumSize(electronApp)

    expect(minSize.width).toBe(1024)
    expect(minSize.height).toBe(768)
  })

  test('app root element is present', async () => {
    // Wait for the app to fully load and verify the app-root element exists
    const appRoot = window.locator('[data-testid="app-root"]')

    await expect(appRoot).toBeVisible({ timeout: 10000 })
  })
})
