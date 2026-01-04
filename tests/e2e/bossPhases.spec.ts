import { test, expect, _electron as electron, type ElectronApplication, type Page } from '@playwright/test'
import { getAppPath, getElectronPath } from './helpers/electron'
import * as fs from 'fs'
import * as path from 'path'

let electronApp: ElectronApplication
let page: Page

const TEST_PROJECT_PATH = '/tmp/bullet-editor-test-project-boss-phases'

async function setupWorkspace(page: Page) {
  // Create actual test directory
  if (!fs.existsSync(TEST_PROJECT_PATH)) {
    fs.mkdirSync(TEST_PROJECT_PATH, { recursive: true })
    fs.mkdirSync(path.join(TEST_PROJECT_PATH, 'assets'), { recursive: true })
    fs.mkdirSync(path.join(TEST_PROJECT_PATH, 'data'), { recursive: true })
    fs.writeFileSync(
      path.join(TEST_PROJECT_PATH, 'project.json'),
      JSON.stringify({
        id: 'test-project-boss-phases',
        name: 'Test Project for Boss Phases',
        created: Date.now(),
        version: '1.0.0'
      })
    )
  }

  // Add project to localStorage
  await page.evaluate((projectPath) => {
    const mockProject = {
      id: 'test-project-boss-phases',
      name: 'Test Project for Boss Phases',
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
  const projectItem = page.getByTestId('project-item-test-project-boss-phases')
  await expect(projectItem).toBeVisible()
  await projectItem.click()

  // Wait for workspace to appear
  await page.waitForSelector('[data-testid="workspace"]', { timeout: 10000 })
}

test.describe('Boss Phase Configuration', () => {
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

  test.describe('Phase List Panel', () => {
    test('should display phase list panel', async () => {
      await expect(page.getByTestId('phase-list-panel')).toBeVisible()
    })

    test('should show initial phase', async () => {
      await expect(page.getByTestId('phase-list-item-0')).toBeVisible()
      await expect(page.getByText('Phase 1')).toBeVisible()
    })

    test('should add a new phase', async () => {
      await page.getByTestId('add-phase-button').click()

      await expect(page.getByTestId('phase-list-item-1')).toBeVisible()
      await expect(page.getByText('Phase 2')).toBeVisible()
    })

    test('should select different phases', async () => {
      // Add a second phase
      await page.getByTestId('add-phase-button').click()

      // Click on second phase
      await page.getByTestId('phase-list-item-1').click()

      // Second phase should be selected (check in config panel)
      const configPanel = page.getByTestId('phase-config-panel')
      await expect(configPanel).toContainText('Phase 2')
    })

    test('should delete a phase', async () => {
      // Add phases
      await page.getByTestId('add-phase-button').click()
      await page.getByTestId('add-phase-button').click()

      // Should have 3 phases
      await expect(page.getByTestId('phase-list-item-2')).toBeVisible()

      // Delete the middle phase
      await page.getByTestId('phase-list-item-1').hover()
      await page.getByTestId('phase-delete-1').click()

      // Should have 2 phases now
      await expect(page.getByTestId('phase-list-item-0')).toBeVisible()
      await expect(page.getByTestId('phase-list-item-1')).toBeVisible()
      await expect(page.getByTestId('phase-list-item-2')).not.toBeVisible()
    })

    test('should not delete last phase', async () => {
      // Hover over the only phase
      await page.getByTestId('phase-list-item-0').hover()

      // Delete button should be disabled
      const deleteButton = page.getByTestId('phase-delete-0')
      await expect(deleteButton).toBeDisabled()
    })

    test('should move phase up', async () => {
      // Add a second phase
      await page.getByTestId('add-phase-button').click()

      // Select second phase
      await page.getByTestId('phase-list-item-1').click()

      // Move it up
      await page.getByTestId('phase-list-item-1').hover()
      await page.getByTestId('phase-move-up-1').click()

      // Config panel should now show Phase 2 for the first position
      const configPanel = page.getByTestId('phase-config-panel')
      await expect(configPanel).toContainText('Phase 2')
    })

    test('should move phase down', async () => {
      // Add a second phase
      await page.getByTestId('add-phase-button').click()

      // Select first phase
      await page.getByTestId('phase-list-item-0').click()

      // Move it down
      await page.getByTestId('phase-list-item-0').hover()
      await page.getByTestId('phase-move-down-0').click()

      // Config panel should show Phase 1 (now in second position)
      const configPanel = page.getByTestId('phase-config-panel')
      await expect(configPanel).toContainText('Phase 1')
    })

    test('should disable move up for first phase', async () => {
      await page.getByTestId('phase-list-item-0').hover()
      const moveUpButton = page.getByTestId('phase-move-up-0')
      await expect(moveUpButton).toBeDisabled()
    })

    test('should disable move down for last phase', async () => {
      await page.getByTestId('phase-list-item-0').hover()
      const moveDownButton = page.getByTestId('phase-move-down-0')
      await expect(moveDownButton).toBeDisabled()
    })
  })

  test.describe('Phase Config Panel', () => {
    test('should display phase config panel', async () => {
      await expect(page.getByTestId('phase-config-panel')).toBeVisible()
    })

    test('should update phase name', async () => {
      const nameInput = page.getByTestId('phase-name-input')
      await nameInput.fill('Rage Phase')
      await nameInput.blur()

      // Name should update in the list
      const listItem = page.getByTestId('phase-list-item-0')
      await expect(listItem).toContainText('Rage Phase')
    })

    test('should toggle invulnerable', async () => {
      const toggle = page.getByTestId('phase-invulnerable-toggle')
      const initialState = await toggle.isChecked()

      await toggle.click()

      await expect(toggle).toHaveProperty('checked', !initialState)
    })

    test('should update health threshold', async () => {
      const slider = page.getByTestId('phase-health-threshold')

      // Move slider to 50%
      await slider.fill('50')

      // Value should update in display
      await expect(page.getByText('50%')).toBeVisible()
    })

    test('should change transition trigger', async () => {
      const select = page.getByTestId('phase-transition-trigger')
      await select.selectOption('time')

      // Duration input should appear
      await expect(page.getByTestId('phase-duration-input')).toBeVisible()
    })

    test('should show duration input for time-based trigger', async () => {
      const select = page.getByTestId('phase-transition-trigger')
      await select.selectOption('time')

      const durationInput = page.getByTestId('phase-duration-input')
      await expect(durationInput).toBeVisible()

      await durationInput.fill('30')
      await expect(durationInput).toHaveValue('30')
    })

    test('should change transition effect', async () => {
      const select = page.getByTestId('phase-transition-effect')
      await select.selectOption('explosion')

      await expect(select).toHaveValue('explosion')
    })
  })

  test.describe('Phase Workflow', () => {
    test('should maintain phase selection after adding phases', async () => {
      // Add second phase
      await page.getByTestId('add-phase-button').click()

      // New phase should be selected
      const configPanel = page.getByTestId('phase-config-panel')
      await expect(configPanel).toContainText('Phase 2')
    })

    test('should handle phase deletion and selection', async () => {
      // Add two more phases
      await page.getByTestId('add-phase-button').click()
      await page.getByTestId('add-phase-button').click()

      // Select last phase
      await page.getByTestId('phase-list-item-2').click()

      // Delete it
      await page.getByTestId('phase-list-item-2').hover()
      await page.getByTestId('phase-delete-2').click()

      // Should select previous phase
      const configPanel = page.getByTestId('phase-config-panel')
      await expect(configPanel).toContainText('Phase 2')
    })

    test('should show invulnerable indicator in phase list', async () => {
      // Toggle invulnerable
      await page.getByTestId('phase-invulnerable-toggle').click()

      // Should show in list
      const listItem = page.getByTestId('phase-list-item-0')
      await expect(listItem).toContainText('Invuln')
    })

    test('should show pattern count in phase list', async () => {
      const listItem = page.getByTestId('phase-list-item-0')
      await expect(listItem).toContainText('0 patterns')
    })
  })

  test.describe('Multiple Phase Management', () => {
    test('should create boss with multiple phases', async () => {
      // Add 3 more phases
      await page.getByTestId('add-phase-button').click()
      await page.getByTestId('add-phase-button').click()
      await page.getByTestId('add-phase-button').click()

      // Should have 4 phases
      await expect(page.getByTestId('phase-list-item-0')).toBeVisible()
      await expect(page.getByTestId('phase-list-item-1')).toBeVisible()
      await expect(page.getByTestId('phase-list-item-2')).toBeVisible()
      await expect(page.getByTestId('phase-list-item-3')).toBeVisible()
    })

    test('should configure each phase independently', async () => {
      // Add second phase
      await page.getByTestId('add-phase-button').click()

      // Configure first phase
      await page.getByTestId('phase-list-item-0').click()
      await page.getByTestId('phase-name-input').fill('Opening Phase')
      await page.getByTestId('phase-health-threshold').fill('100')

      // Configure second phase
      await page.getByTestId('phase-list-item-1').click()
      await page.getByTestId('phase-name-input').fill('Enrage Phase')
      await page.getByTestId('phase-health-threshold').fill('25')

      // Verify both phases retained their config
      await page.getByTestId('phase-list-item-0').click()
      await expect(page.getByTestId('phase-name-input')).toHaveValue('Opening Phase')

      await page.getByTestId('phase-list-item-1').click()
      await expect(page.getByTestId('phase-name-input')).toHaveValue('Enrage Phase')
    })
  })
})
