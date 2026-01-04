import { test, expect, _electron as electron, type ElectronApplication, type Page } from '@playwright/test'
import { getAppPath, getElectronPath } from './helpers/electron'
import * as fs from 'fs'
import * as path from 'path'

let electronApp: ElectronApplication
let page: Page

const TEST_PROJECT_PATH = '/tmp/bullet-editor-test-project-boss-attacks'

async function setupWorkspace(page: Page) {
  // Create actual test directory
  if (!fs.existsSync(TEST_PROJECT_PATH)) {
    fs.mkdirSync(TEST_PROJECT_PATH, { recursive: true })
    fs.mkdirSync(path.join(TEST_PROJECT_PATH, 'assets'), { recursive: true })
    fs.mkdirSync(path.join(TEST_PROJECT_PATH, 'data'), { recursive: true })
    fs.writeFileSync(
      path.join(TEST_PROJECT_PATH, 'project.json'),
      JSON.stringify({
        id: 'test-project-boss-attacks',
        name: 'Test Project for Boss Attacks',
        created: Date.now(),
        version: '1.0.0'
      })
    )
  }

  // Add project to localStorage
  await page.evaluate((projectPath) => {
    const mockProject = {
      id: 'test-project-boss-attacks',
      name: 'Test Project for Boss Attacks',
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
  const projectItem = page.getByTestId('project-item-test-project-boss-attacks')
  await expect(projectItem).toBeVisible()
  await projectItem.click()

  // Wait for workspace to appear
  await page.waitForSelector('[data-testid="workspace"]', { timeout: 10000 })
}

test.describe('Boss Attack Sequences', () => {
  test.beforeEach(async () => {
    electronApp = await electron.launch({
      args: [getAppPath()],
      executablePath: getElectronPath(),
    })
    page = await electronApp.firstWindow()
    await page.waitForLoadState('domcontentloaded')
    await page.waitForSelector('[data-testid="app-root"]')
    await setupWorkspace(page)

    // Navigate to Boss Editor
    await page.getByTestId('sidebar-nav-bosses').click()
    await expect(page.getByTestId('boss-editor')).toBeVisible()

    // Create a boss
    await page.getByTestId('create-boss-button').click()
    await page.locator('[data-testid^="boss-item-"]').first().click()

    // Switch to Phases tab
    await page.getByTestId('boss-tab-phases').click()
  })

  test.afterEach(async () => {
    await electronApp.close()
  })

  test.describe('Phase Pattern Panel', () => {
    test('should display phase pattern panel', async () => {
      await expect(page.getByTestId('phase-pattern-panel')).toBeVisible()
    })

    test('should show empty state when no patterns assigned', async () => {
      const panel = page.getByTestId('phase-pattern-panel')
      await expect(panel.getByText('No attack patterns assigned')).toBeVisible()
    })

    test('should add a pattern', async () => {
      await page.getByTestId('add-pattern-button').click()

      await expect(page.getByTestId('phase-pattern-0')).toBeVisible()
    })

    test('should show pattern selector', async () => {
      await page.getByTestId('add-pattern-button').click()

      const selector = page.getByTestId('pattern-select-0')
      await expect(selector).toBeVisible()
    })

    test('should select a pattern', async () => {
      await page.getByTestId('add-pattern-button').click()

      const selector = page.getByTestId('pattern-select-0')
      await selector.selectOption('spiral-1')

      await expect(selector).toHaveValue('spiral-1')
    })

    test('should show trigger options', async () => {
      await page.getByTestId('add-pattern-button').click()

      const triggerSelect = page.getByTestId('trigger-select-0')
      await expect(triggerSelect).toBeVisible()
    })

    test('should change trigger type', async () => {
      await page.getByTestId('add-pattern-button').click()

      const triggerSelect = page.getByTestId('trigger-select-0')
      await triggerSelect.selectOption('timer')

      await expect(triggerSelect).toHaveValue('timer')
    })

    test('should show trigger value input', async () => {
      await page.getByTestId('add-pattern-button').click()

      // Change to timer trigger
      await page.getByTestId('trigger-select-0').selectOption('timer')

      const valueInput = page.getByTestId('trigger-value-0')
      await expect(valueInput).toBeVisible()
      await expect(valueInput).not.toBeDisabled()
    })

    test('should disable trigger value for spawn trigger', async () => {
      await page.getByTestId('add-pattern-button').click()

      // Spawn trigger should have disabled value input
      const valueInput = page.getByTestId('trigger-value-0')
      await expect(valueInput).toBeDisabled()
    })

    test('should show start delay input', async () => {
      await page.getByTestId('add-pattern-button').click()

      const delayInput = page.getByTestId('start-delay-0')
      await expect(delayInput).toBeVisible()
    })

    test('should toggle loop checkbox', async () => {
      await page.getByTestId('add-pattern-button').click()

      const loopCheckbox = page.getByTestId('loop-checkbox-0')
      await expect(loopCheckbox).toBeVisible()

      const initialState = await loopCheckbox.isChecked()
      await loopCheckbox.click()
      await expect(loopCheckbox).toHaveProperty('checked', !initialState)
    })

    test('should delete a pattern', async () => {
      await page.getByTestId('add-pattern-button').click()
      await page.getByTestId('add-pattern-button').click()

      // Should have 2 patterns
      await expect(page.getByTestId('phase-pattern-0')).toBeVisible()
      await expect(page.getByTestId('phase-pattern-1')).toBeVisible()

      // Delete first pattern
      await page.getByTestId('delete-pattern-0').click()

      // Should have 1 pattern
      await expect(page.getByTestId('phase-pattern-0')).toBeVisible()
      await expect(page.getByTestId('phase-pattern-1')).not.toBeVisible()
    })
  })

  test.describe('Multiple Patterns', () => {
    test('should add multiple patterns', async () => {
      await page.getByTestId('add-pattern-button').click()
      await page.getByTestId('add-pattern-button').click()
      await page.getByTestId('add-pattern-button').click()

      await expect(page.getByTestId('phase-pattern-0')).toBeVisible()
      await expect(page.getByTestId('phase-pattern-1')).toBeVisible()
      await expect(page.getByTestId('phase-pattern-2')).toBeVisible()
    })

    test('should configure each pattern independently', async () => {
      await page.getByTestId('add-pattern-button').click()
      await page.getByTestId('add-pattern-button').click()

      // Configure first pattern
      await page.getByTestId('pattern-select-0').selectOption('spiral-1')
      await page.getByTestId('trigger-select-0').selectOption('spawn')

      // Configure second pattern
      await page.getByTestId('pattern-select-1').selectOption('burst-1')
      await page.getByTestId('trigger-select-1').selectOption('timer')
      await page.getByTestId('trigger-value-1').fill('5')

      // Verify both patterns retained their config
      await expect(page.getByTestId('pattern-select-0')).toHaveValue('spiral-1')
      await expect(page.getByTestId('pattern-select-1')).toHaveValue('burst-1')
      await expect(page.getByTestId('trigger-value-1')).toHaveValue('5')
    })
  })

  test.describe('Pattern Count Display', () => {
    test('should update pattern count in phase list', async () => {
      const listItem = page.getByTestId('phase-list-item-0')
      await expect(listItem).toContainText('0 patterns')

      await page.getByTestId('add-pattern-button').click()
      await expect(listItem).toContainText('1 pattern')

      await page.getByTestId('add-pattern-button').click()
      await expect(listItem).toContainText('2 patterns')
    })
  })
})
