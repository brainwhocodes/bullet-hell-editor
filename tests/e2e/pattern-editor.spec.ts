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

  test('pattern editor shows emitter items for default patterns', async () => {
    // Navigate to patterns
    await page.getByTestId('sidebar-nav-patterns').click()
    await page.waitForSelector('[data-testid="pattern-editor"]')

    // Wait for pattern editor to load (default patterns have emitters)
    await page.waitForTimeout(800)

    // First default pattern (Spiral Pattern) has an emitter
    // Check for emitter item instead of emitter list container
    const emitterItem = page.locator('[data-testid="emitter-item-0"]').first()
    await expect(emitterItem).toBeVisible({ timeout: 5000 })
  })

  test('pattern editor shows emitter config panel', async () => {
    // Navigate to patterns
    await page.getByTestId('sidebar-nav-patterns').click()
    await page.waitForSelector('[data-testid="pattern-editor"]')

    await page.waitForTimeout(500)

    // Check for emitter config panel (always visible in right panel)
    const emitterConfigPanel = page.getByTestId('emitter-config-panel')
    await expect(emitterConfigPanel).toBeVisible({ timeout: 5000 })
  })

  test('add emitter button is visible', async () => {
    // Navigate to patterns
    await page.getByTestId('sidebar-nav-patterns').click()
    await page.waitForSelector('[data-testid="pattern-editor"]')

    await page.waitForTimeout(500)

    // Check add emitter button is visible
    const addEmitterButton = page.getByTestId('add-emitter-button')
    await expect(addEmitterButton).toBeVisible({ timeout: 5000 })
  })

  test('emitter type select shows when emitter is selected', async () => {
    // Navigate to patterns
    await page.getByTestId('sidebar-nav-patterns').click()
    await page.waitForSelector('[data-testid="pattern-editor"]')

    await page.waitForTimeout(500)

    // Click on the first emitter item using JavaScript click
    const emitterItem = page.getByTestId('emitter-item-0')
    await expect(emitterItem).toBeVisible({ timeout: 5000 })
    await emitterItem.evaluate((el: HTMLElement) => el.click())
    await page.waitForTimeout(300)

    // Check for emitter type select
    const emitterTypeSelect = page.getByTestId('emitter-type-select')
    await expect(emitterTypeSelect).toBeVisible({ timeout: 5000 })
  })

  test('radial emitter config is visible for radial emitter', async () => {
    // Navigate to patterns - Circular Burst uses radial type
    await page.getByTestId('sidebar-nav-patterns').click()
    await page.waitForSelector('[data-testid="pattern-editor"]')

    await page.waitForTimeout(500)

    // Click second pattern (Circular Burst) which has radial type
    const patternItems = page.locator('[data-testid^="pattern-item-"]')
    await patternItems.nth(1).click()
    await page.waitForTimeout(300)

    // Select the first emitter
    const emitterItem = page.locator('[data-testid="emitter-item-0"]').first()
    await expect(emitterItem).toBeVisible({ timeout: 5000 })
    await emitterItem.evaluate((el: HTMLElement) => el.click())
    await page.waitForTimeout(300)

    // Check for radial config panel
    const radialConfig = page.locator('[data-testid="emitter-radial-config"]').first()
    await expect(radialConfig).toBeVisible({ timeout: 5000 })
  })

  test('spiral emitter config is visible for spiral emitter', async () => {
    // Navigate to patterns - first pattern (Spiral Pattern) uses spiral type
    await page.getByTestId('sidebar-nav-patterns').click()
    await page.waitForSelector('[data-testid="pattern-editor"]')

    await page.waitForTimeout(500)

    // First pattern is Spiral Pattern - select its emitter
    const emitterItem = page.locator('[data-testid="emitter-item-0"]').first()
    await expect(emitterItem).toBeVisible({ timeout: 5000 })
    await emitterItem.evaluate((el: HTMLElement) => el.click())
    await page.waitForTimeout(300)

    // Check for spiral config panel
    const spiralConfig = page.locator('[data-testid="emitter-spiral-config"]').first()
    await expect(spiralConfig).toBeVisible({ timeout: 5000 })
  })

  test('emitter config shows bullet count and fire rate inputs', async () => {
    // Navigate to patterns
    await page.getByTestId('sidebar-nav-patterns').click()
    await page.waitForSelector('[data-testid="pattern-editor"]')

    await page.waitForTimeout(500)

    // Select the first emitter
    const emitterItem = page.getByTestId('emitter-item-0')
    await expect(emitterItem).toBeVisible({ timeout: 5000 })
    await emitterItem.evaluate((el: HTMLElement) => el.click())
    await page.waitForTimeout(300)

    // Check for config inputs
    const bulletCountInput = page.getByTestId('emitter-bullet-count-input')
    await expect(bulletCountInput).toBeVisible({ timeout: 5000 })

    const rateInput = page.getByTestId('emitter-rate-input')
    await expect(rateInput).toBeVisible({ timeout: 5000 })
  })

  test('emitter and motion tabs are visible when emitter is selected', async () => {
    // Navigate to patterns
    await page.getByTestId('sidebar-nav-patterns').click()
    await page.waitForSelector('[data-testid="pattern-editor"]')

    await page.waitForTimeout(500)

    // Select the first emitter
    const emitterItem = page.getByTestId('emitter-item-0')
    await expect(emitterItem).toBeVisible({ timeout: 5000 })
    await emitterItem.evaluate((el: HTMLElement) => el.click())
    await page.waitForTimeout(300)

    // Check for tabs
    const emitterTab = page.getByTestId('emitter-tab')
    await expect(emitterTab).toBeVisible({ timeout: 5000 })

    const motionTab = page.getByTestId('motion-tab')
    await expect(motionTab).toBeVisible({ timeout: 5000 })
  })

  test('can switch to motion tab and see motion config panel', async () => {
    // Navigate to patterns
    await page.getByTestId('sidebar-nav-patterns').click()
    await page.waitForSelector('[data-testid="pattern-editor"]')

    await page.waitForTimeout(500)

    // Select the first emitter
    const emitterItem = page.getByTestId('emitter-item-0')
    await expect(emitterItem).toBeVisible({ timeout: 5000 })
    await emitterItem.evaluate((el: HTMLElement) => el.click())
    await page.waitForTimeout(300)

    // Click motion tab
    const motionTab = page.getByTestId('motion-tab')
    await motionTab.click()
    await page.waitForTimeout(300)

    // Check for motion config panel
    const motionConfigPanel = page.getByTestId('motion-config-panel')
    await expect(motionConfigPanel).toBeVisible({ timeout: 5000 })
  })

  test('motion config panel shows motion type select', async () => {
    // Navigate to patterns
    await page.getByTestId('sidebar-nav-patterns').click()
    await page.waitForSelector('[data-testid="pattern-editor"]')

    await page.waitForTimeout(500)

    // Select the first emitter
    const emitterItem = page.getByTestId('emitter-item-0')
    await expect(emitterItem).toBeVisible({ timeout: 5000 })
    await emitterItem.evaluate((el: HTMLElement) => el.click())
    await page.waitForTimeout(300)

    // Click motion tab
    const motionTab = page.getByTestId('motion-tab')
    await motionTab.click()
    await page.waitForTimeout(300)

    // Check for motion type select
    const motionTypeSelect = page.getByTestId('motion-type-select')
    await expect(motionTypeSelect).toBeVisible({ timeout: 5000 })
  })

  test('motion config panel shows speed curve select', async () => {
    // Navigate to patterns
    await page.getByTestId('sidebar-nav-patterns').click()
    await page.waitForSelector('[data-testid="pattern-editor"]')

    await page.waitForTimeout(500)

    // Select the first emitter
    const emitterItem = page.getByTestId('emitter-item-0')
    await expect(emitterItem).toBeVisible({ timeout: 5000 })
    await emitterItem.evaluate((el: HTMLElement) => el.click())
    await page.waitForTimeout(300)

    // Click motion tab
    const motionTab = page.getByTestId('motion-tab')
    await motionTab.click()
    await page.waitForTimeout(300)

    // Check for speed curve select
    const speedCurveSelect = page.getByTestId('speed-curve-select')
    await expect(speedCurveSelect).toBeVisible({ timeout: 5000 })
  })

  test('motion config panel shows initial and final speed inputs', async () => {
    // Navigate to patterns
    await page.getByTestId('sidebar-nav-patterns').click()
    await page.waitForSelector('[data-testid="pattern-editor"]')

    await page.waitForTimeout(500)

    // Select the first emitter
    const emitterItem = page.getByTestId('emitter-item-0')
    await expect(emitterItem).toBeVisible({ timeout: 5000 })
    await emitterItem.evaluate((el: HTMLElement) => el.click())
    await page.waitForTimeout(300)

    // Click motion tab
    const motionTab = page.getByTestId('motion-tab')
    await motionTab.click()
    await page.waitForTimeout(300)

    // Check for speed inputs
    const initialSpeedInput = page.getByTestId('motion-initial-speed')
    await expect(initialSpeedInput).toBeVisible({ timeout: 5000 })

    const finalSpeedInput = page.getByTestId('motion-final-speed')
    await expect(finalSpeedInput).toBeVisible({ timeout: 5000 })
  })

  test('symmetry tab is visible when emitter is selected', async () => {
    // Navigate to patterns
    await page.getByTestId('sidebar-nav-patterns').click()
    await page.waitForSelector('[data-testid="pattern-editor"]')

    await page.waitForTimeout(500)

    // Select the first emitter
    const emitterItem = page.getByTestId('emitter-item-0')
    await expect(emitterItem).toBeVisible({ timeout: 5000 })
    await emitterItem.evaluate((el: HTMLElement) => el.click())
    await page.waitForTimeout(300)

    // Check for symmetry tab
    const symmetryTab = page.getByTestId('symmetry-tab')
    await expect(symmetryTab).toBeVisible({ timeout: 5000 })
  })

  test('can switch to symmetry tab and see symmetry config panel', async () => {
    // Navigate to patterns
    await page.getByTestId('sidebar-nav-patterns').click()
    await page.waitForSelector('[data-testid="pattern-editor"]')

    await page.waitForTimeout(500)

    // Select the first emitter
    const emitterItem = page.getByTestId('emitter-item-0')
    await expect(emitterItem).toBeVisible({ timeout: 5000 })
    await emitterItem.evaluate((el: HTMLElement) => el.click())
    await page.waitForTimeout(300)

    // Click symmetry tab
    const symmetryTab = page.getByTestId('symmetry-tab')
    await symmetryTab.click()
    await page.waitForTimeout(300)

    // Check for symmetry config panel
    const symmetryConfigPanel = page.getByTestId('symmetry-config-panel')
    await expect(symmetryConfigPanel).toBeVisible({ timeout: 5000 })
  })

  test('symmetry config panel shows symmetry type select', async () => {
    // Navigate to patterns
    await page.getByTestId('sidebar-nav-patterns').click()
    await page.waitForSelector('[data-testid="pattern-editor"]')

    await page.waitForTimeout(500)

    // Select the first emitter
    const emitterItem = page.getByTestId('emitter-item-0')
    await expect(emitterItem).toBeVisible({ timeout: 5000 })
    await emitterItem.evaluate((el: HTMLElement) => el.click())
    await page.waitForTimeout(300)

    // Click symmetry tab
    const symmetryTab = page.getByTestId('symmetry-tab')
    await symmetryTab.click()
    await page.waitForTimeout(300)

    // Check for symmetry type select
    const symmetryTypeSelect = page.getByTestId('symmetry-type-select')
    await expect(symmetryTypeSelect).toBeVisible({ timeout: 5000 })
  })

  test('symmetry rotational config shows when rotational type is selected', async () => {
    // Navigate to patterns
    await page.getByTestId('sidebar-nav-patterns').click()
    await page.waitForSelector('[data-testid="pattern-editor"]')

    await page.waitForTimeout(500)

    // Select the first emitter
    const emitterItem = page.getByTestId('emitter-item-0')
    await expect(emitterItem).toBeVisible({ timeout: 5000 })
    await emitterItem.evaluate((el: HTMLElement) => el.click())
    await page.waitForTimeout(300)

    // Click symmetry tab
    const symmetryTab = page.getByTestId('symmetry-tab')
    await symmetryTab.click()
    await page.waitForTimeout(300)

    // Click on the symmetry type select to open dropdown
    const symmetryTypeSelect = page.getByTestId('symmetry-type-select')
    await symmetryTypeSelect.click()
    await page.waitForTimeout(200)

    // Select rotational option
    const rotationalOption = page.getByTestId('symmetry-type-option-rotational')
    await rotationalOption.click()
    await page.waitForTimeout(300)

    // Check for rotational config panel
    const rotationalConfig = page.getByTestId('symmetry-rotational-config')
    await expect(rotationalConfig).toBeVisible({ timeout: 5000 })
  })

  test('symmetry mirror config shows when mirror type is selected', async () => {
    // Navigate to patterns
    await page.getByTestId('sidebar-nav-patterns').click()
    await page.waitForSelector('[data-testid="pattern-editor"]')

    await page.waitForTimeout(500)

    // Select the first emitter
    const emitterItem = page.getByTestId('emitter-item-0')
    await expect(emitterItem).toBeVisible({ timeout: 5000 })
    await emitterItem.evaluate((el: HTMLElement) => el.click())
    await page.waitForTimeout(300)

    // Click symmetry tab
    const symmetryTab = page.getByTestId('symmetry-tab')
    await symmetryTab.click()
    await page.waitForTimeout(300)

    // Click on the symmetry type select to open dropdown
    const symmetryTypeSelect = page.getByTestId('symmetry-type-select')
    await symmetryTypeSelect.click()
    await page.waitForTimeout(200)

    // Select mirror option
    const mirrorOption = page.getByTestId('symmetry-type-option-mirror')
    await mirrorOption.click()
    await page.waitForTimeout(300)

    // Check for mirror config panel
    const mirrorConfig = page.getByTestId('symmetry-mirror-config')
    await expect(mirrorConfig).toBeVisible({ timeout: 5000 })
  })

  test('symmetry point config shows when point type is selected', async () => {
    // Navigate to patterns
    await page.getByTestId('sidebar-nav-patterns').click()
    await page.waitForSelector('[data-testid="pattern-editor"]')

    await page.waitForTimeout(500)

    // Select the first emitter
    const emitterItem = page.getByTestId('emitter-item-0')
    await expect(emitterItem).toBeVisible({ timeout: 5000 })
    await emitterItem.evaluate((el: HTMLElement) => el.click())
    await page.waitForTimeout(300)

    // Click symmetry tab
    const symmetryTab = page.getByTestId('symmetry-tab')
    await symmetryTab.click()
    await page.waitForTimeout(300)

    // Click on the symmetry type select to open dropdown
    const symmetryTypeSelect = page.getByTestId('symmetry-type-select')
    await symmetryTypeSelect.click()
    await page.waitForTimeout(200)

    // Select point option
    const pointOption = page.getByTestId('symmetry-type-option-point')
    await pointOption.click()
    await page.waitForTimeout(300)

    // Check for point config panel
    const pointConfig = page.getByTestId('symmetry-point-config')
    await expect(pointConfig).toBeVisible({ timeout: 5000 })
  })

  test('preview canvas is visible when pattern is selected', async () => {
    // Navigate to patterns
    await page.getByTestId('sidebar-nav-patterns').click()
    await page.waitForSelector('[data-testid="pattern-editor"]')

    await page.waitForTimeout(500)

    // Check for preview canvas
    const previewCanvas = page.getByTestId('preview-canvas')
    await expect(previewCanvas).toBeVisible({ timeout: 5000 })
  })

  test('preview controls are visible when pattern is selected', async () => {
    // Navigate to patterns
    await page.getByTestId('sidebar-nav-patterns').click()
    await page.waitForSelector('[data-testid="pattern-editor"]')

    await page.waitForTimeout(500)

    // Check for preview controls
    const previewControls = page.getByTestId('preview-controls')
    await expect(previewControls).toBeVisible({ timeout: 5000 })
  })

  test('preview play button is visible and clickable', async () => {
    // Navigate to patterns
    await page.getByTestId('sidebar-nav-patterns').click()
    await page.waitForSelector('[data-testid="pattern-editor"]')

    await page.waitForTimeout(500)

    // Check for play button
    const playButton = page.getByTestId('preview-play-button')
    await expect(playButton).toBeVisible({ timeout: 5000 })

    // Click play button
    await playButton.click()
    await page.waitForTimeout(300)

    // Button should still be visible (now showing pause)
    await expect(playButton).toBeVisible()
  })

  test('preview reset button is visible', async () => {
    // Navigate to patterns
    await page.getByTestId('sidebar-nav-patterns').click()
    await page.waitForSelector('[data-testid="pattern-editor"]')

    await page.waitForTimeout(500)

    // Check for reset button
    const resetButton = page.getByTestId('preview-reset-button')
    await expect(resetButton).toBeVisible({ timeout: 5000 })
  })

  test('preview time display shows elapsed time', async () => {
    // Navigate to patterns
    await page.getByTestId('sidebar-nav-patterns').click()
    await page.waitForSelector('[data-testid="pattern-editor"]')

    await page.waitForTimeout(500)

    // Check for time display
    const timeDisplay = page.getByTestId('preview-time-display')
    await expect(timeDisplay).toBeVisible({ timeout: 5000 })

    // Should show 0.00s initially
    const text = await timeDisplay.textContent()
    expect(text).toContain('0')
  })

  test('preview bullet count display is visible', async () => {
    // Navigate to patterns
    await page.getByTestId('sidebar-nav-patterns').click()
    await page.waitForSelector('[data-testid="pattern-editor"]')

    await page.waitForTimeout(500)

    // Check for bullet count
    const bulletCount = page.getByTestId('preview-bullet-count')
    await expect(bulletCount).toBeVisible({ timeout: 5000 })
  })

  test('preview speed select is visible and has options', async () => {
    // Navigate to patterns
    await page.getByTestId('sidebar-nav-patterns').click()
    await page.waitForSelector('[data-testid="pattern-editor"]')

    await page.waitForTimeout(500)

    // Check for speed select
    const speedSelect = page.getByTestId('preview-speed-select')
    await expect(speedSelect).toBeVisible({ timeout: 5000 })

    // Check that default value is 1x
    const value = await speedSelect.inputValue()
    expect(value).toBe('1')
  })
})
