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

const TEST_PROJECT_PATH = '/tmp/bullet-editor-test-spawn-events'

async function setupWorkspace(page: Page) {
  // Create actual test directory
  if (!fs.existsSync(TEST_PROJECT_PATH)) {
    fs.mkdirSync(TEST_PROJECT_PATH, { recursive: true })
    fs.mkdirSync(path.join(TEST_PROJECT_PATH, 'assets'), { recursive: true })
    fs.mkdirSync(path.join(TEST_PROJECT_PATH, 'data'), { recursive: true })
    fs.writeFileSync(
      path.join(TEST_PROJECT_PATH, 'project.json'),
      JSON.stringify({
        id: 'test-project-spawn-events',
        name: 'Test Spawn Events Project',
        created: Date.now(),
        version: '1.0.0',
      })
    )
  }

  // Add project and test enemy to localStorage
  await page.evaluate((projectPath) => {
    const mockProject = {
      id: 'test-project-spawn-events',
      name: 'Test Spawn Events Project',
      path: projectPath,
      created_at: Date.now(),
      updated_at: Date.now(),
    }
    localStorage.setItem('bullet-editor-projects', JSON.stringify([mockProject]))

    // Create a test enemy (EnemyService uses a single key for all enemies)
    const testEnemy = {
      id: 'test-enemy-1',
      projectId: 'test-project-spawn-events',
      name: 'Basic Enemy',
      health: 100,
      speed: 100,
      damage: 10,
      scoreValue: 100,
      spriteId: null,
      patterns: [],
      createdAt: Date.now(),
      updatedAt: Date.now(),
    }
    localStorage.setItem(
      'bullet-editor-enemies',
      JSON.stringify([testEnemy])
    )

    // Clear any existing levels and timelines
    localStorage.removeItem('bullet-editor-levels')
    localStorage.removeItem('bullet-editor-timelines-test-project-spawn-events')
  }, TEST_PROJECT_PATH)

  // Reload to pick up the changes
  await page.reload()
  await page.waitForLoadState('domcontentloaded')

  // Wait for home screen and click on the project
  await page.waitForSelector('[data-testid="home-screen"]')
  const projectItem = page.getByTestId('project-item-test-project-spawn-events')
  await expect(projectItem).toBeVisible()
  await projectItem.click()

  // Wait for workspace to appear
  await page.waitForSelector('[data-testid="workspace"]', { timeout: 10000 })
}

test.describe('Timeline Spawn Events', () => {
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
      localStorage.removeItem('bullet-editor-timelines-test-project-spawn-events')
      localStorage.removeItem('bullet-editor-enemies')
    })
    await electronApp.close()
  })

  test('can create spawn event and see spawn event panel', async () => {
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
    await page.getByTestId('track-add-button').click()
    await page.waitForTimeout(200)
    await page.getByTestId('track-add-spawn').click()
    await page.waitForTimeout(300)

    // Wait for timeline canvas to be visible
    const timelineCanvas = page.getByTestId('timeline-canvas')
    await expect(timelineCanvas).toBeVisible({ timeout: 5000 })

    // Click on the track first to select it
    await page.getByTestId('track-item-0').click()
    await page.waitForTimeout(200)

    // Double-click on the canvas to add an event
    await timelineCanvas.dblclick({ position: { x: 200, y: 40 } })
    await page.waitForTimeout(500)

    // Spawn event panel should be visible
    const spawnPanel = page.getByTestId('spawn-event-panel')
    await expect(spawnPanel).toBeVisible({ timeout: 5000 })
  })

  test('can select enemy in spawn event panel', async () => {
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
    await page.getByTestId('track-add-button').click()
    await page.waitForTimeout(200)
    await page.getByTestId('track-add-spawn').click()
    await page.waitForTimeout(300)

    // Wait for timeline canvas to be visible
    const timelineCanvas = page.getByTestId('timeline-canvas')
    await expect(timelineCanvas).toBeVisible({ timeout: 5000 })

    // Click on the track first to select it
    await page.getByTestId('track-item-0').click()
    await page.waitForTimeout(200)

    // Double-click on the canvas to add an event
    await timelineCanvas.dblclick({ position: { x: 200, y: 40 } })
    await page.waitForTimeout(500)

    // Select enemy in spawn event panel
    const enemySelect = page.getByTestId('spawn-enemy-select')
    await expect(enemySelect).toBeVisible({ timeout: 5000 })

    // Select the test enemy
    await enemySelect.selectOption('test-enemy-1')
    await page.waitForTimeout(300)

    // Verify the selection was saved
    const timelines = await page.evaluate(() => {
      return localStorage.getItem('bullet-editor-timelines-test-project-spawn-events')
    })
    const parsedTimelines = JSON.parse(timelines!)
    expect(parsedTimelines[0].tracks[0].events[0].data.enemyId).toBe('test-enemy-1')
  })

  test('can configure spawn count in spawn event panel', async () => {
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
    await page.getByTestId('track-add-button').click()
    await page.waitForTimeout(200)
    await page.getByTestId('track-add-spawn').click()
    await page.waitForTimeout(300)

    // Wait for timeline canvas to be visible
    const timelineCanvas = page.getByTestId('timeline-canvas')
    await expect(timelineCanvas).toBeVisible({ timeout: 5000 })

    // Click on the track first to select it
    await page.getByTestId('track-item-0').click()
    await page.waitForTimeout(200)

    // Double-click on the canvas to add an event
    await timelineCanvas.dblclick({ position: { x: 200, y: 40 } })
    await page.waitForTimeout(500)

    // Change spawn count
    const countInput = page.getByTestId('spawn-count-input')
    await expect(countInput).toBeVisible({ timeout: 5000 })
    await countInput.fill('5')
    await page.waitForTimeout(300)

    // Verify the count was saved
    const timelines = await page.evaluate(() => {
      return localStorage.getItem('bullet-editor-timelines-test-project-spawn-events')
    })
    const parsedTimelines = JSON.parse(timelines!)
    expect(parsedTimelines[0].tracks[0].events[0].data.count).toBe(5)
  })

  test('can configure formation in spawn event panel', async () => {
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
    await page.getByTestId('track-add-button').click()
    await page.waitForTimeout(200)
    await page.getByTestId('track-add-spawn').click()
    await page.waitForTimeout(300)

    // Wait for timeline canvas to be visible
    const timelineCanvas = page.getByTestId('timeline-canvas')
    await expect(timelineCanvas).toBeVisible({ timeout: 5000 })

    // Click on the track first to select it
    await page.getByTestId('track-item-0').click()
    await page.waitForTimeout(200)

    // Double-click on the canvas to add an event
    await timelineCanvas.dblclick({ position: { x: 200, y: 40 } })
    await page.waitForTimeout(500)

    // Change formation
    const formationSelect = page.getByTestId('spawn-formation-select')
    await expect(formationSelect).toBeVisible({ timeout: 5000 })
    await formationSelect.selectOption('v-shape')
    await page.waitForTimeout(300)

    // Verify the formation was saved
    const timelines = await page.evaluate(() => {
      return localStorage.getItem('bullet-editor-timelines-test-project-spawn-events')
    })
    const parsedTimelines = JSON.parse(timelines!)
    expect(parsedTimelines[0].tracks[0].events[0].data.formation).toBe('v-shape')
  })

  test('can configure custom position in spawn event panel', async () => {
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
    await page.getByTestId('track-add-button').click()
    await page.waitForTimeout(200)
    await page.getByTestId('track-add-spawn').click()
    await page.waitForTimeout(300)

    // Wait for timeline canvas to be visible
    const timelineCanvas = page.getByTestId('timeline-canvas')
    await expect(timelineCanvas).toBeVisible({ timeout: 5000 })

    // Click on the track first to select it
    await page.getByTestId('track-item-0').click()
    await page.waitForTimeout(200)

    // Double-click on the canvas to add an event
    await timelineCanvas.dblclick({ position: { x: 200, y: 40 } })
    await page.waitForTimeout(500)

    // Change position X
    const posXInput = page.getByTestId('spawn-position-x')
    await expect(posXInput).toBeVisible({ timeout: 5000 })
    await posXInput.fill('320')
    await page.waitForTimeout(300)

    // Change position Y
    const posYInput = page.getByTestId('spawn-position-y')
    await posYInput.fill('50')
    await page.waitForTimeout(300)

    // Verify the position was saved
    const timelines = await page.evaluate(() => {
      return localStorage.getItem('bullet-editor-timelines-test-project-spawn-events')
    })
    const parsedTimelines = JSON.parse(timelines!)
    expect(parsedTimelines[0].tracks[0].events[0].data.position.x).toBe(320)
    expect(parsedTimelines[0].tracks[0].events[0].data.position.y).toBe(50)
  })

  test('shows warning when no enemy is selected', async () => {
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
    await page.getByTestId('track-add-button').click()
    await page.waitForTimeout(200)
    await page.getByTestId('track-add-spawn').click()
    await page.waitForTimeout(300)

    // Wait for timeline canvas to be visible
    const timelineCanvas = page.getByTestId('timeline-canvas')
    await expect(timelineCanvas).toBeVisible({ timeout: 5000 })

    // Click on the track first to select it
    await page.getByTestId('track-item-0').click()
    await page.waitForTimeout(200)

    // Double-click on the canvas to add an event
    await timelineCanvas.dblclick({ position: { x: 200, y: 40 } })
    await page.waitForTimeout(500)

    // Warning should be visible when no enemy is selected
    const warning = page.getByText("No enemy selected")
    await expect(warning).toBeVisible({ timeout: 5000 })

    // Select an enemy
    await page.getByTestId('spawn-enemy-select').selectOption('test-enemy-1')
    await page.waitForTimeout(300)

    // Warning should disappear
    await expect(warning).not.toBeVisible()
  })

  test('event data persists after selecting event again', async () => {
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
    await page.getByTestId('track-add-button').click()
    await page.waitForTimeout(200)
    await page.getByTestId('track-add-spawn').click()
    await page.waitForTimeout(300)

    // Wait for timeline canvas to be visible
    const timelineCanvas = page.getByTestId('timeline-canvas')
    await expect(timelineCanvas).toBeVisible({ timeout: 5000 })

    // Click on the track first to select it
    await page.getByTestId('track-item-0').click()
    await page.waitForTimeout(200)

    // Double-click on the canvas to add an event
    await timelineCanvas.dblclick({ position: { x: 200, y: 40 } })
    await page.waitForTimeout(500)

    // Configure the event
    await page.getByTestId('spawn-enemy-select').selectOption('test-enemy-1')
    await page.getByTestId('spawn-count-input').fill('3')
    await page.getByTestId('spawn-formation-select').selectOption('circle')
    await page.waitForTimeout(500)

    // Switch to overview tab
    await page.getByTestId('level-tab-overview').click()
    await page.waitForTimeout(500)

    // Switch back to timeline tab
    await page.getByTestId('level-tab-timeline').click()
    await page.waitForTimeout(500)

    // Click on the track and then on the event area
    await page.getByTestId('track-item-0').click()
    await page.waitForTimeout(200)
    await timelineCanvas.click({ position: { x: 200, y: 40 } })
    await page.waitForTimeout(500)

    // Verify the spawn event panel is visible and has the correct data
    const spawnPanel = page.getByTestId('spawn-event-panel')
    await expect(spawnPanel).toBeVisible({ timeout: 5000 })

    const enemySelect = page.getByTestId('spawn-enemy-select')
    await expect(enemySelect).toHaveValue('test-enemy-1', { timeout: 5000 })

    const countInput = page.getByTestId('spawn-count-input')
    await expect(countInput).toHaveValue('3')

    const formationSelect = page.getByTestId('spawn-formation-select')
    await expect(formationSelect).toHaveValue('circle')
  })
})
