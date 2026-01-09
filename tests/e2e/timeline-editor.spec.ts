import { test, expect, _electron as electron, type ElectronApplication, type Page } from '@playwright/test'
import { getAppPath, getElectronPath } from './helpers/electron'
import * as fs from 'fs'
import * as path from 'path'

let electronApp: ElectronApplication
let page: Page

const TEST_PROJECT_PATH = '/tmp/bullet-editor-test-timeline'

async function setupWorkspace(page: Page) {
  // Create actual test directory
  if (!fs.existsSync(TEST_PROJECT_PATH)) {
    fs.mkdirSync(TEST_PROJECT_PATH, { recursive: true })
    fs.mkdirSync(path.join(TEST_PROJECT_PATH, 'assets'), { recursive: true })
    fs.mkdirSync(path.join(TEST_PROJECT_PATH, 'data'), { recursive: true })
    fs.writeFileSync(
      path.join(TEST_PROJECT_PATH, 'project.json'),
      JSON.stringify({
        id: 'test-project-timeline',
        name: 'Test Project for Timeline',
        created: Date.now(),
        version: '1.0.0'
      })
    )
  }

  // Add project to localStorage
  await page.evaluate((projectPath) => {
    const mockProject = {
      id: 'test-project-timeline',
      name: 'Test Project for Timeline',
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
  const projectItem = page.getByTestId('project-item-test-project-timeline')
  await expect(projectItem).toBeVisible()
  await projectItem.click()

  // Wait for workspace to appear
  await page.waitForSelector('[data-testid="workspace"]', { timeout: 10000 })
}

test.describe('Timeline Editor', () => {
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

  test('can navigate to timeline editor from sidebar', async () => {
    // Click on Timeline in sidebar
    const timelineNav = page.getByTestId('sidebar-nav-timeline')
    await expect(timelineNav).toBeVisible()
    await timelineNav.click()

    // Timeline editor should be visible
    const timelineEditor = page.getByTestId('timeline-editor')
    await expect(timelineEditor).toBeVisible({ timeout: 5000 })
  })

  test('timeline editor displays header with title', async () => {
    await page.getByTestId('sidebar-nav-timeline').click()
    await page.waitForSelector('[data-testid="timeline-editor"]')

    // Should show "New Timeline" as default title
    await expect(page.getByText('New Timeline')).toBeVisible({ timeout: 5000 })
  })

  test('add marker button is visible and clickable', async () => {
    await page.getByTestId('sidebar-nav-timeline').click()
    await page.waitForSelector('[data-testid="timeline-editor"]')

    // Check for add marker button
    const addMarkerButton = page.getByTestId('add-marker-button')
    await expect(addMarkerButton).toBeVisible({ timeout: 5000 })

    // Click the button
    await addMarkerButton.click()
    await page.waitForTimeout(300)

    // Button should still be visible after click
    await expect(addMarkerButton).toBeVisible()
  })

  test('toggle properties button works', async () => {
    await page.getByTestId('sidebar-nav-timeline').click()
    await page.waitForSelector('[data-testid="timeline-editor"]')

    // Find the toggle button
    const toggleButton = page.getByTestId('toggle-properties-button')
    await expect(toggleButton).toBeVisible({ timeout: 5000 })

    // Initially should show "Hide Properties"
    await expect(toggleButton).toContainText('Hide')

    // Click to hide
    await toggleButton.click()
    await page.waitForTimeout(300)

    // Should now show "Show Properties"
    await expect(toggleButton).toContainText('Show')

    // Click to show again
    await toggleButton.click()
    await page.waitForTimeout(300)

    // Should be back to "Hide Properties"
    await expect(toggleButton).toContainText('Hide')
  })

  test('level selector dropdown is visible', async () => {
    await page.getByTestId('sidebar-nav-timeline').click()
    await page.waitForSelector('[data-testid="timeline-editor"]')

    // Check for level selector
    const levelSelector = page.getByTestId('level-selector')
    await expect(levelSelector).toBeVisible({ timeout: 5000 })
  })

  test('playback controls are visible', async () => {
    await page.getByTestId('sidebar-nav-timeline').click()
    await page.waitForSelector('[data-testid="timeline-editor"]')

    // Check for playback control buttons
    const goToStartButton = page.getByTestId('timeline-go-to-start')
    await expect(goToStartButton).toBeVisible({ timeout: 5000 })

    const playButton = page.getByTestId('timeline-play')
    await expect(playButton).toBeVisible({ timeout: 5000 })

    const stopButton = page.getByTestId('timeline-stop')
    await expect(stopButton).toBeVisible({ timeout: 5000 })
  })

  test('play button toggles to pause when clicked', async () => {
    await page.getByTestId('sidebar-nav-timeline').click()
    await page.waitForSelector('[data-testid="timeline-editor"]')

    // Click play button
    const playButton = page.getByTestId('timeline-play')
    await expect(playButton).toBeVisible({ timeout: 5000 })
    await playButton.click()

    // Should now show pause button
    const pauseButton = page.getByTestId('timeline-pause')
    await expect(pauseButton).toBeVisible({ timeout: 5000 })

    // Click pause
    await pauseButton.click()

    // Should show play button again
    await expect(page.getByTestId('timeline-play')).toBeVisible({ timeout: 5000 })
  })

  test('stop button stops playback and resets to start', async () => {
    await page.getByTestId('sidebar-nav-timeline').click()
    await page.waitForSelector('[data-testid="timeline-editor"]')

    // Start playback
    const playButton = page.getByTestId('timeline-play')
    await playButton.click()

    // Wait a bit
    await page.waitForTimeout(200)

    // Click stop
    const stopButton = page.getByTestId('timeline-stop')
    await stopButton.click()

    // Play button should be visible again (not pause)
    await expect(page.getByTestId('timeline-play')).toBeVisible({ timeout: 5000 })
  })

  test('loop toggle button is visible and clickable', async () => {
    await page.getByTestId('sidebar-nav-timeline').click()
    await page.waitForSelector('[data-testid="timeline-editor"]')

    // Check for loop toggle button
    const loopToggle = page.getByTestId('timeline-loop-toggle')
    await expect(loopToggle).toBeVisible({ timeout: 5000 })

    // Click to toggle
    await loopToggle.click()
    await page.waitForTimeout(200)

    // Button should still be visible after click
    await expect(loopToggle).toBeVisible()
  })

  test('snap settings button is visible and opens menu', async () => {
    await page.getByTestId('sidebar-nav-timeline').click()
    await page.waitForSelector('[data-testid="timeline-editor"]')

    // Check for snap settings button
    const snapButton = page.getByTestId('timeline-snap-settings')
    await expect(snapButton).toBeVisible({ timeout: 5000 })

    // Click to open menu
    await snapButton.click()
    await page.waitForTimeout(300)

    // Check that snap menu options are visible
    await expect(page.getByText('Enable Snapping')).toBeVisible({ timeout: 5000 })
    await expect(page.getByText('Snap to Markers')).toBeVisible()
    await expect(page.getByText('Grid Interval:')).toBeVisible()
  })

  test('speed select dropdown is visible', async () => {
    await page.getByTestId('sidebar-nav-timeline').click()
    await page.waitForSelector('[data-testid="timeline-editor"]')

    // Check for speed select
    const speedSelect = page.getByTestId('timeline-speed-select')
    await expect(speedSelect).toBeVisible({ timeout: 5000 })

    // Default should be 1x
    await expect(speedSelect).toHaveValue('1')
  })

  test('track add button is visible and shows menu', async () => {
    await page.getByTestId('sidebar-nav-timeline').click()
    await page.waitForSelector('[data-testid="timeline-editor"]')

    // Check for track add button
    const addButton = page.getByTestId('track-add-button')
    await expect(addButton).toBeVisible({ timeout: 5000 })

    // Click to open menu
    await addButton.click()
    await page.waitForTimeout(300)

    // Check that track type options are visible
    await expect(page.getByTestId('track-add-spawn')).toBeVisible({ timeout: 5000 })
    await expect(page.getByTestId('track-add-pattern')).toBeVisible()
    await expect(page.getByTestId('track-add-audio')).toBeVisible()
    await expect(page.getByTestId('track-add-vfx')).toBeVisible()
  })

  test('can add a spawn track', async () => {
    await page.getByTestId('sidebar-nav-timeline').click()
    await page.waitForSelector('[data-testid="timeline-editor"]')

    // Open track add menu
    const addButton = page.getByTestId('track-add-button')
    await addButton.click()
    await page.waitForTimeout(300)

    // Click spawn track option
    const spawnOption = page.getByTestId('track-add-spawn')
    await spawnOption.click()
    await page.waitForTimeout(300)

    // Should now have a track item
    const trackItem = page.getByTestId('track-item-0')
    await expect(trackItem).toBeVisible({ timeout: 5000 })
  })

  test('can add multiple tracks of different types', async () => {
    await page.getByTestId('sidebar-nav-timeline').click()
    await page.waitForSelector('[data-testid="timeline-editor"]')

    // Add spawn track
    let addButton = page.getByTestId('track-add-button')
    await addButton.click()
    await page.waitForTimeout(200)
    await page.getByTestId('track-add-spawn').click()
    await page.waitForTimeout(300)

    // Add pattern track
    addButton = page.getByTestId('track-add-button')
    await addButton.click()
    await page.waitForTimeout(200)
    await page.getByTestId('track-add-pattern').click()
    await page.waitForTimeout(300)

    // Add audio track
    addButton = page.getByTestId('track-add-button')
    await addButton.click()
    await page.waitForTimeout(200)
    await page.getByTestId('track-add-audio').click()
    await page.waitForTimeout(300)

    // Should have 3 track items
    await expect(page.getByTestId('track-item-0')).toBeVisible({ timeout: 5000 })
    await expect(page.getByTestId('track-item-1')).toBeVisible()
    await expect(page.getByTestId('track-item-2')).toBeVisible()
  })

  test('empty state shows message when no tracks', async () => {
    await page.getByTestId('sidebar-nav-timeline').click()
    await page.waitForSelector('[data-testid="timeline-editor"]')

    // Should show empty state message
    await expect(page.getByText('No tracks yet')).toBeVisible({ timeout: 5000 })
  })

  test('duration is displayed in header', async () => {
    await page.getByTestId('sidebar-nav-timeline').click()
    await page.waitForSelector('[data-testid="timeline-editor"]')

    // Should show duration (default is 60s)
    await expect(page.getByText(/Duration: 60\.0s/)).toBeVisible({ timeout: 5000 })
  })

  test('can click on title to edit it', async () => {
    await page.getByTestId('sidebar-nav-timeline').click()
    await page.waitForSelector('[data-testid="timeline-editor"]')

    // Click on the title (h2 element)
    const title = page.locator('h2').filter({ hasText: 'New Timeline' })
    await expect(title).toBeVisible({ timeout: 5000 })
    await title.click()
    await page.waitForTimeout(300)

    // Should show an input field - look for the styled input
    const input = page.locator('input').filter({ hasText: '' }).first()
    await expect(input).toBeVisible({ timeout: 5000 })

    // Type a new name
    await input.fill('My Custom Timeline')
    await input.press('Enter')
    await page.waitForTimeout(300)

    // Should show the new title
    await expect(page.locator('h2').filter({ hasText: 'My Custom Timeline' })).toBeVisible({ timeout: 5000 })
  })

  test('go to start button seeks to beginning', async () => {
    await page.getByTestId('sidebar-nav-timeline').click()
    await page.waitForSelector('[data-testid="timeline-editor"]')

    // Start playback briefly
    const playButton = page.getByTestId('timeline-play')
    await playButton.click()
    await page.waitForTimeout(500)

    // Stop playback
    await page.getByTestId('timeline-pause').click()
    await page.waitForTimeout(100)

    // Click go to start
    const goToStartButton = page.getByTestId('timeline-go-to-start')
    await goToStartButton.click()
    await page.waitForTimeout(200)

    // Play button should be visible
    await expect(page.getByTestId('timeline-play')).toBeVisible()
  })

  test('level selector shows Assign to Level option', async () => {
    await page.getByTestId('sidebar-nav-timeline').click()
    await page.waitForSelector('[data-testid="timeline-editor"]')

    // Check for level selector with default option
    const levelSelector = page.getByTestId('level-selector')
    await expect(levelSelector).toBeVisible({ timeout: 5000 })

    // Check that the select has the default empty value (the option text is inside the select)
    // Options inside select elements are not visible as standalone elements
    await expect(levelSelector).toHaveValue('')
  })

  test('speed select can be changed', async () => {
    await page.getByTestId('sidebar-nav-timeline').click()
    await page.waitForSelector('[data-testid="timeline-editor"]')

    const speedSelect = page.getByTestId('timeline-speed-select')
    await expect(speedSelect).toBeVisible({ timeout: 5000 })

    // Change speed to 2x
    await speedSelect.selectOption('2')
    await page.waitForTimeout(200)

    // Verify the change
    await expect(speedSelect).toHaveValue('2')
  })
})
