import {
  test,
  expect,
  _electron as electron,
  type ElectronApplication,
  type Page,
} from '@playwright/test'
import { getAppPath, getElectronPath } from './helpers/electron'
import * as fs from 'fs'
import * as path from 'path'

let electronApp: ElectronApplication
let page: Page

const TEST_PROJECT_PATH = '/tmp/bullet-editor-test-level-timeline'

async function setupWorkspace(page: Page) {
  // Create actual test directory
  if (!fs.existsSync(TEST_PROJECT_PATH)) {
    fs.mkdirSync(TEST_PROJECT_PATH, { recursive: true })
    fs.mkdirSync(path.join(TEST_PROJECT_PATH, 'assets'), { recursive: true })
    fs.mkdirSync(path.join(TEST_PROJECT_PATH, 'data'), { recursive: true })
    fs.writeFileSync(
      path.join(TEST_PROJECT_PATH, 'project.json'),
      JSON.stringify({
        id: 'test-project-level-timeline',
        name: 'Test Level Timeline Project',
        created: Date.now(),
        version: '1.0.0',
      })
    )
  }

  // Add project to localStorage
  await page.evaluate((projectPath) => {
    const mockProject = {
      id: 'test-project-level-timeline',
      name: 'Test Level Timeline Project',
      path: projectPath,
      created_at: Date.now(),
      updated_at: Date.now(),
    }
    localStorage.setItem('bullet-editor-projects', JSON.stringify([mockProject]))
    // Clear any existing levels and timelines
    localStorage.removeItem('bullet-editor-levels')
    localStorage.removeItem('bullet-editor-timelines-test-project-level-timeline')
  }, TEST_PROJECT_PATH)

  // Reload to pick up the changes
  await page.reload()
  await page.waitForLoadState('domcontentloaded')

  // Wait for home screen and click on the project
  await page.waitForSelector('[data-testid="home-screen"]')
  const projectItem = page.getByTestId('project-item-test-project-level-timeline')
  await expect(projectItem).toBeVisible()
  await projectItem.click()

  // Wait for workspace to appear
  await page.waitForSelector('[data-testid="workspace"]', { timeout: 10000 })
}

test.describe('Level-Timeline Integration', () => {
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
    // Clean up test data
    await page.evaluate(() => {
      localStorage.removeItem('bullet-editor-levels')
      localStorage.removeItem('bullet-editor-timelines-test-project-level-timeline')
    })
    await electronApp.close()
  })

  test('can navigate to level editor', async () => {
    // Navigate to Level Editor
    const levelNav = page.getByTestId('sidebar-nav-levels')
    await expect(levelNav).toBeVisible()
    await levelNav.click()

    // Level editor should be visible
    const levelEditor = page.getByTestId('level-editor')
    await expect(levelEditor).toBeVisible({ timeout: 5000 })
  })

  test('can create a new level', async () => {
    // Navigate to Level Editor
    await page.getByTestId('sidebar-nav-levels').click()
    await page.waitForSelector('[data-testid="level-editor"]')

    // Create a new level
    const createButton = page.getByTestId('create-level-button')
    await expect(createButton).toBeVisible({ timeout: 5000 })
    await createButton.click()

    // Wait for level to be created
    await page.waitForTimeout(500)

    // Verify level exists in list (use getByTestId to be specific)
    const levelList = page.getByTestId('level-list')
    await expect(levelList.getByText('New Level')).toBeVisible({ timeout: 5000 })

    // Verify data was persisted in localStorage
    const levels = await page.evaluate(() => {
      return localStorage.getItem('bullet-editor-levels')
    })
    expect(levels).toBeTruthy()
    const parsedLevels = JSON.parse(levels!)
    expect(parsedLevels.length).toBe(1)
    expect(parsedLevels[0].name).toBe('New Level')
  })

  test('timeline tab is visible in level editor', async () => {
    // Navigate to Level Editor
    await page.getByTestId('sidebar-nav-levels').click()
    await page.waitForSelector('[data-testid="level-editor"]')

    // Create a level
    await page.getByTestId('create-level-button').click()
    await page.waitForTimeout(500)

    // Timeline tab should be visible
    const timelineTab = page.getByTestId('level-tab-timeline')
    await expect(timelineTab).toBeVisible({ timeout: 5000 })
  })

  test('can switch to timeline tab and see empty state', async () => {
    // Navigate to Level Editor
    await page.getByTestId('sidebar-nav-levels').click()
    await page.waitForSelector('[data-testid="level-editor"]')

    // Create a level
    await page.getByTestId('create-level-button').click()
    await page.waitForTimeout(500)

    // Click Timeline tab
    const timelineTab = page.getByTestId('level-tab-timeline')
    await timelineTab.click()
    await page.waitForTimeout(300)

    // Should see embedded timeline editor with empty state
    const embeddedEditor = page.getByTestId('embedded-timeline-editor')
    await expect(embeddedEditor).toBeVisible({ timeout: 5000 })

    // Should see "Create Timeline" button
    const createTimelineButton = page.getByTestId('create-timeline-button')
    await expect(createTimelineButton).toBeVisible({ timeout: 5000 })
  })

  test('can create timeline for level from timeline tab', async () => {
    // Navigate to Level Editor
    await page.getByTestId('sidebar-nav-levels').click()
    await page.waitForSelector('[data-testid="level-editor"]')

    // Create a level
    await page.getByTestId('create-level-button').click()
    await page.waitForTimeout(500)

    // Click Timeline tab
    await page.getByTestId('level-tab-timeline').click()
    await page.waitForTimeout(300)

    // Click Create Timeline button
    const createTimelineButton = page.getByTestId('create-timeline-button')
    await createTimelineButton.click()
    await page.waitForTimeout(500)

    // Should now see timeline editor with track list
    await expect(page.getByTestId('track-add-button')).toBeVisible({ timeout: 5000 })

    // Verify timeline was created in localStorage
    const timelines = await page.evaluate(() => {
      return localStorage.getItem('bullet-editor-timelines-test-project-level-timeline')
    })
    expect(timelines).toBeTruthy()
    const parsedTimelines = JSON.parse(timelines!)
    expect(parsedTimelines.length).toBe(1)
    expect(parsedTimelines[0].name).toContain('Timeline')
  })

  test('can add tracks to embedded timeline', async () => {
    // Navigate to Level Editor
    await page.getByTestId('sidebar-nav-levels').click()
    await page.waitForSelector('[data-testid="level-editor"]')

    // Create a level
    await page.getByTestId('create-level-button').click()
    await page.waitForTimeout(500)

    // Click Timeline tab
    await page.getByTestId('level-tab-timeline').click()
    await page.waitForTimeout(300)

    // Create timeline
    await page.getByTestId('create-timeline-button').click()
    await page.waitForTimeout(500)

    // Add a spawn track
    const addTrackButton = page.getByTestId('track-add-button')
    await addTrackButton.click()
    await page.waitForTimeout(200)

    // Select spawn track type
    await page.getByTestId('track-add-spawn').click()
    await page.waitForTimeout(300)

    // Track should be added
    await expect(page.getByTestId('track-item-0')).toBeVisible({ timeout: 5000 })

    // Verify track was saved
    const timelines = await page.evaluate(() => {
      return localStorage.getItem('bullet-editor-timelines-test-project-level-timeline')
    })
    const parsedTimelines = JSON.parse(timelines!)
    expect(parsedTimelines[0].tracks.length).toBe(1)
    expect(parsedTimelines[0].tracks[0].type).toBe('spawn')
  })

  test('timeline persists when switching tabs', async () => {
    // Navigate to Level Editor
    await page.getByTestId('sidebar-nav-levels').click()
    await page.waitForSelector('[data-testid="level-editor"]')

    // Create a level
    await page.getByTestId('create-level-button').click()
    await page.waitForTimeout(500)

    // Click Timeline tab
    await page.getByTestId('level-tab-timeline').click()
    await page.waitForTimeout(300)

    // Create timeline
    await page.getByTestId('create-timeline-button').click()
    await page.waitForTimeout(500)

    // Add a track
    await page.getByTestId('track-add-button').click()
    await page.waitForTimeout(200)
    await page.getByTestId('track-add-spawn').click()
    await page.waitForTimeout(300)

    // Switch to Overview tab
    await page.getByTestId('level-tab-overview').click()
    await page.waitForTimeout(300)

    // Switch back to Timeline tab
    await page.getByTestId('level-tab-timeline').click()
    await page.waitForTimeout(300)

    // Track should still be there
    await expect(page.getByTestId('track-item-0')).toBeVisible({ timeout: 5000 })
  })

  test('level shows timeline assignment in overview', async () => {
    // Navigate to Level Editor
    await page.getByTestId('sidebar-nav-levels').click()
    await page.waitForSelector('[data-testid="level-editor"]')

    // Create a level
    await page.getByTestId('create-level-button').click()
    await page.waitForTimeout(500)

    // Click Timeline tab and create timeline
    await page.getByTestId('level-tab-timeline').click()
    await page.waitForTimeout(300)
    await page.getByTestId('create-timeline-button').click()
    await page.waitForTimeout(500)

    // Switch to Overview tab
    await page.getByTestId('level-tab-overview').click()
    await page.waitForTimeout(300)

    // Timeline selector should show the created timeline
    const timelineSelect = page.getByTestId('level-timeline-select')
    await expect(timelineSelect).toBeVisible({ timeout: 5000 })

    // The timeline should be selected (not "No Timeline")
    const selectValue = await timelineSelect.inputValue()
    expect(selectValue).toBeTruthy()
    expect(selectValue).not.toBe('')
  })

  test('playback controls work in embedded timeline', async () => {
    // Navigate to Level Editor
    await page.getByTestId('sidebar-nav-levels').click()
    await page.waitForSelector('[data-testid="level-editor"]')

    // Create a level
    await page.getByTestId('create-level-button').click()
    await page.waitForTimeout(500)

    // Create timeline
    await page.getByTestId('level-tab-timeline').click()
    await page.waitForTimeout(300)
    await page.getByTestId('create-timeline-button').click()
    await page.waitForTimeout(500)

    // Playback controls should be visible
    await expect(page.getByTestId('timeline-play')).toBeVisible({ timeout: 5000 })
    await expect(page.getByTestId('timeline-stop')).toBeVisible()

    // Click play
    await page.getByTestId('timeline-play').click()
    await page.waitForTimeout(300)

    // Should switch to pause button
    await expect(page.getByTestId('timeline-pause')).toBeVisible({ timeout: 5000 })

    // Click pause
    await page.getByTestId('timeline-pause').click()
    await page.waitForTimeout(300)

    // Should switch back to play button
    await expect(page.getByTestId('timeline-play')).toBeVisible({ timeout: 5000 })
  })

  test('multiple levels can have different timelines', async () => {
    // Navigate to Level Editor
    await page.getByTestId('sidebar-nav-levels').click()
    await page.waitForSelector('[data-testid="level-editor"]')

    // Create first level
    await page.getByTestId('create-level-button').click()
    await page.waitForTimeout(500)

    // Create timeline for first level
    await page.getByTestId('level-tab-timeline').click()
    await page.waitForTimeout(300)
    await page.getByTestId('create-timeline-button').click()
    await page.waitForTimeout(500)

    // Add a spawn track to first level's timeline
    await page.getByTestId('track-add-button').click()
    await page.waitForTimeout(200)
    await page.getByTestId('track-add-spawn').click()
    await page.waitForTimeout(300)

    // Create second level
    await page.getByTestId('create-level-button').click()
    await page.waitForTimeout(500)

    // Create timeline for second level
    await page.getByTestId('level-tab-timeline').click()
    await page.waitForTimeout(300)
    await page.getByTestId('create-timeline-button').click()
    await page.waitForTimeout(500)

    // Add a pattern track to second level's timeline
    await page.getByTestId('track-add-button').click()
    await page.waitForTimeout(200)
    await page.getByTestId('track-add-pattern').click()
    await page.waitForTimeout(300)

    // Verify both timelines exist with different tracks
    const timelines = await page.evaluate(() => {
      return localStorage.getItem('bullet-editor-timelines-test-project-level-timeline')
    })
    const parsedTimelines = JSON.parse(timelines!)
    expect(parsedTimelines.length).toBe(2)
    expect(parsedTimelines[0].tracks[0].type).toBe('spawn')
    expect(parsedTimelines[1].tracks[0].type).toBe('pattern')
  })
})
