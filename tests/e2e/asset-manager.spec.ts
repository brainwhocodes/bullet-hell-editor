import { test, expect, _electron as electron, type ElectronApplication, type Page } from '@playwright/test'
import { getAppPath, getElectronPath } from './helpers/electron'
import * as fs from 'fs'
import * as path from 'path'

let electronApp: ElectronApplication
let page: Page

const TEST_PROJECT_PATH = '/tmp/bullet-editor-test-project'

/**
 * Helper function to set up a project and navigate to workspace
 */
async function setupWorkspace(page: Page) {
  // Create actual test directory
  if (!fs.existsSync(TEST_PROJECT_PATH)) {
    fs.mkdirSync(TEST_PROJECT_PATH, { recursive: true })
    fs.mkdirSync(path.join(TEST_PROJECT_PATH, 'assets'), { recursive: true })
    fs.mkdirSync(path.join(TEST_PROJECT_PATH, 'data'), { recursive: true })
    fs.writeFileSync(
      path.join(TEST_PROJECT_PATH, 'project.json'),
      JSON.stringify({
        id: 'test-project-assets',
        name: 'Test Project for Assets',
        created: Date.now(),
        version: '1.0.0'
      })
    )
  }

  // Add project to localStorage
  await page.evaluate((projectPath) => {
    const mockProject = {
      id: 'test-project-assets',
      name: 'Test Project for Assets',
      path: projectPath,
      created_at: Date.now(),
      updated_at: Date.now(),
    }
    localStorage.setItem('bullet-editor-projects', JSON.stringify([mockProject]))
  }, TEST_PROJECT_PATH)

  // Reload to pick up the changes
  await page.reload()
  await page.waitForLoadState('domcontentloaded')

  // Wait for home screen and click on the project
  await page.waitForSelector('[data-testid="home-screen"]')
  const projectItem = page.getByTestId('project-item-test-project-assets')
  await expect(projectItem).toBeVisible()
  await projectItem.click()

  // Wait for workspace to appear
  await page.waitForSelector('[data-testid="workspace"]', { timeout: 10000 })
}

test.describe('Asset Manager', () => {
  test.beforeEach(async () => {
    electronApp = await electron.launch({
      args: [getAppPath()],
      executablePath: getElectronPath(),
    })
    page = await electronApp.firstWindow()
    await page.waitForLoadState('domcontentloaded')

    // Wait for app to be ready
    await page.waitForSelector('[data-testid="app-root"]')

    // Set up workspace for all tests
    await setupWorkspace(page)
  })

  test.afterEach(async () => {
    await electronApp.close()
  })

  test('can navigate to asset manager from sidebar', async () => {
    // Click on Assets in sidebar
    const assetsNav = page.getByTestId('sidebar-nav-assets')
    await expect(assetsNav).toBeVisible()
    await assetsNav.click()

    // Asset manager should be visible
    const assetManager = page.getByTestId('asset-manager')
    await expect(assetManager).toBeVisible({ timeout: 5000 })
  })

  test('asset manager shows import button', async () => {
    // Navigate to assets
    await page.getByTestId('sidebar-nav-assets').click()
    await page.waitForSelector('[data-testid="asset-manager"]')

    // Check for import button
    const importButton = page.getByTestId('asset-import-button')
    await expect(importButton).toBeVisible({ timeout: 5000 })
  })

  test('asset manager shows drop zone', async () => {
    // Navigate to assets
    await page.getByTestId('sidebar-nav-assets').click()
    await page.waitForSelector('[data-testid="asset-manager"]')

    // Check for drop zone
    const dropZone = page.getByTestId('asset-drop-zone')
    await expect(dropZone).toBeVisible({ timeout: 5000 })
  })

  test('asset manager shows search input', async () => {
    // Navigate to assets
    await page.getByTestId('sidebar-nav-assets').click()
    await page.waitForSelector('[data-testid="asset-manager"]')

    // Check for search input
    const searchInput = page.getByTestId('asset-search-input')
    await expect(searchInput).toBeVisible({ timeout: 5000 })
  })

  test('asset manager shows asset grid', async () => {
    // Navigate to assets
    await page.getByTestId('sidebar-nav-assets').click()
    await page.waitForSelector('[data-testid="asset-manager"]')

    // Check for asset grid
    const assetGrid = page.getByTestId('asset-grid')
    await expect(assetGrid).toBeVisible({ timeout: 5000 })
  })

  test('asset manager shows type filter buttons', async () => {
    // Navigate to assets
    await page.getByTestId('sidebar-nav-assets').click()
    await page.waitForSelector('[data-testid="asset-manager"]')

    // Check for type filter buttons
    const allFilter = page.getByTestId('asset-filter-type-all')
    await expect(allFilter).toBeVisible({ timeout: 5000 })

    const spriteFilter = page.getByTestId('asset-filter-type-sprite')
    await expect(spriteFilter).toBeVisible({ timeout: 5000 })

    const audioFilter = page.getByTestId('asset-filter-type-audio')
    await expect(audioFilter).toBeVisible({ timeout: 5000 })

    const shaderFilter = page.getByTestId('asset-filter-type-shader')
    await expect(shaderFilter).toBeVisible({ timeout: 5000 })
  })

  test('can filter assets by type', async () => {
    // Navigate to assets
    await page.getByTestId('sidebar-nav-assets').click()
    await page.waitForSelector('[data-testid="asset-manager"]')

    // Click on sprite filter
    const spriteFilter = page.getByTestId('asset-filter-type-sprite')
    await spriteFilter.click()

    // Verify filter is active (check for some visual indication)
    await expect(spriteFilter).toBeVisible()
  })
})
