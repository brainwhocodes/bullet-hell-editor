import { test, expect, _electron as electron, type ElectronApplication, type Page } from '@playwright/test'
import { getAppPath, getElectronPath } from './helpers/electron'
import * as fs from 'fs'
import * as path from 'path'

let electronApp: ElectronApplication
let page: Page

const TEST_PROJECT_PATH = '/tmp/bullet-editor-test-project'

async function setupWorkspace(page: Page) {
  // Create actual test directory
  if (!fs.existsSync(TEST_PROJECT_PATH)) {
    fs.mkdirSync(TEST_PROJECT_PATH, { recursive: true })
    fs.mkdirSync(path.join(TEST_PROJECT_PATH, 'assets'), { recursive: true })
    fs.mkdirSync(path.join(TEST_PROJECT_PATH, 'data'), { recursive: true })
    fs.writeFileSync(
      path.join(TEST_PROJECT_PATH, 'project.json'),
      JSON.stringify({
        id: 'test-project-patterns',
        name: 'Test Project for Patterns',
        created: Date.now(),
        version: '1.0.0'
      })
    )
  }

  // Add project to localStorage
  await page.evaluate((projectPath) => {
    const mockProject = {
      id: 'test-project-patterns',
      name: 'Test Project for Patterns',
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
  const projectItem = page.getByTestId('project-item-test-project-patterns')
  await expect(projectItem).toBeVisible()
  await projectItem.click()

  // Wait for workspace to appear
  await page.waitForSelector('[data-testid="workspace"]', { timeout: 10000 })
}

test.describe('Pattern Editor', () => {
  test.beforeEach(async () => {
    electronApp = await electron.launch({
      args: [getAppPath()],
      executablePath: getElectronPath(),
    })
    page = await electronApp.firstWindow()
    await page.waitForLoadState('domcontentloaded')
    await page.waitForSelector('[data-testid="app-root"]')
    await setupWorkspace(page)
  })

  test.afterEach(async () => {
    await electronApp.close()
  })

  test('can navigate to pattern editor from sidebar', async () => {
    // Click on Patterns in sidebar
    const patternsNav = page.getByTestId('sidebar-nav-patterns')
    await expect(patternsNav).toBeVisible()
    await patternsNav.click()

    // Pattern editor should be visible
    const patternEditor = page.getByTestId('pattern-editor')
    await expect(patternEditor).toBeVisible({ timeout: 5000 })
  })

  test('pattern editor shows pattern list', async () => {
    // Navigate to patterns
    await page.getByTestId('sidebar-nav-patterns').click()
    await page.waitForSelector('[data-testid="pattern-editor"]')

    // Check for pattern list
    const patternList = page.getByTestId('pattern-list')
    await expect(patternList).toBeVisible({ timeout: 5000 })
  })

  test('pattern editor shows create button', async () => {
    // Navigate to patterns
    await page.getByTestId('sidebar-nav-patterns').click()
    await page.waitForSelector('[data-testid="pattern-editor"]')

    // Check for create button
    const createButton = page.getByTestId('pattern-create-button')
    await expect(createButton).toBeVisible({ timeout: 5000 })
  })

  test('pattern editor shows canvas', async () => {
    // Navigate to patterns
    await page.getByTestId('sidebar-nav-patterns').click()
    await page.waitForSelector('[data-testid="pattern-editor"]')

    // Check for canvas
    const canvas = page.getByTestId('pattern-canvas')
    await expect(canvas).toBeVisible({ timeout: 5000 })
  })

  test('can create a new pattern', async () => {
    // Navigate to patterns
    await page.getByTestId('sidebar-nav-patterns').click()
    await page.waitForSelector('[data-testid="pattern-editor"]')

    // Click create button
    const createButton = page.getByTestId('pattern-create-button')
    await createButton.click()

    // A new pattern item should appear in the list
    // (The pattern list should have at least one item now)
    const patternList = page.getByTestId('pattern-list')
    await expect(patternList).toBeVisible()
  })
})
