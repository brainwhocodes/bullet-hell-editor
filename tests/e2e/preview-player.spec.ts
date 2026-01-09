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

const TEST_PROJECT_PATH = '/tmp/bullet-editor-test-preview-player'

async function setupWorkspace(page: Page) {
  // Create actual test directory
  if (!fs.existsSync(TEST_PROJECT_PATH)) {
    fs.mkdirSync(TEST_PROJECT_PATH, { recursive: true })
    fs.mkdirSync(path.join(TEST_PROJECT_PATH, 'assets'), { recursive: true })
    fs.mkdirSync(path.join(TEST_PROJECT_PATH, 'data'), { recursive: true })
    fs.writeFileSync(
      path.join(TEST_PROJECT_PATH, 'project.json'),
      JSON.stringify({
        id: 'test-project-preview-player',
        name: 'Test Preview Player Project',
        created: Date.now(),
        version: '1.0.0',
      })
    )
  }

  // Add project and test player to localStorage
  await page.evaluate((projectPath) => {
    const mockProject = {
      id: 'test-project-preview-player',
      name: 'Test Preview Player Project',
      path: projectPath,
      created_at: Date.now(),
      updated_at: Date.now(),
    }
    localStorage.setItem('bullet-editor-projects', JSON.stringify([mockProject]))

    // Create a test player with custom config
    const testPlayer = {
      id: 'test-player-1',
      projectId: 'test-project-preview-player',
      name: 'Test Player',
      config: {
        id: 'test-player-1',
        name: 'Test Player',
        description: 'A test player for E2E testing',
        spriteId: null,
        hitbox: {
          shape: 'circle',
          radius: 5,
          width: 0,
          height: 0,
          offsetX: 0,
          offsetY: 0,
        },
        movement: {
          baseSpeed: 350,
          focusedSpeed: 120,
          acceleration: 2000,
          deceleration: 2000,
          diagonalCorrection: true,
        },
        startingLives: 5,
        maxLives: 9,
        startingPower: 0,
        maxPower: 8,
        weapons: [
          {
            id: 'test-weapon-1',
            name: 'Test Shot',
            streams: [
              {
                id: 'test-stream-1',
                patternId: null,
                offsetX: 0,
                offsetY: -20,
                angle: -90,
                type: 'straight',
                damage: 15,
                fireRate: 12,
                bulletSpeed: 900,
                spreadCount: 1,
                spreadAngle: 15,
                homingStrength: 180,
              },
            ],
            isPrimary: true,
            powerRequired: 0,
            cooldown: 0,
          },
        ],
        abilities: [
          {
            id: 'test-bomb-1',
            name: 'Test Bomb',
            type: 'bomb',
            startingStock: 4,
            maxStock: 6,
            duration: 1.5,
            cooldown: 0,
            damage: 150,
            radius: 350,
            clearsBullets: true,
            grantsInvincibility: true,
            invincibilityDuration: 2.5,
          },
        ],
        powerUpEffect: {
          powerGain: 1,
          scoreGain: 100,
          bombGain: 0,
          lifeGain: 0,
          speedMultiplier: 1,
          damageMultiplier: 1,
          effectDuration: 0,
        },
        deathPenalty: {
          powerLoss: 2,
          losesAllPower: false,
          scoreLoss: 0,
          respawnInvincibility: 3,
          respawnPosition: 'bottom',
        },
        grazeBonus: 10,
        grazeRadius: 20,
        previewColor: '#89b4fa',
      },
      createdAt: Date.now(),
      updatedAt: Date.now(),
    }
    localStorage.setItem('bullet-editor-players', JSON.stringify([testPlayer]))

    // Clear other test data
    localStorage.removeItem('bullet-editor-levels')
    localStorage.removeItem('bullet-editor-enemies')
  }, TEST_PROJECT_PATH)

  // Reload to pick up the changes
  await page.reload()
  await page.waitForLoadState('domcontentloaded')

  // Wait for home screen and click on the project
  await page.waitForSelector('[data-testid="home-screen"]')
  const projectItem = page.getByTestId('project-item-test-project-preview-player')
  await expect(projectItem).toBeVisible()
  await projectItem.click()

  // Wait for workspace to appear
  await page.waitForSelector('[data-testid="workspace"]', { timeout: 10000 })
}

test.describe('Game Preview - Player Integration', () => {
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
      localStorage.removeItem('bullet-editor-players')
      localStorage.removeItem('bullet-editor-levels')
    })
    await electronApp.close()
  })

  test('can select player in game preview', async () => {
    // Navigate to Game Preview
    await page.getByTestId('sidebar-nav-preview').click()
    await page.waitForSelector('[data-testid="game-preview"]')

    // Player selector should be visible
    const playerSelect = page.getByTestId('player-select')
    await expect(playerSelect).toBeVisible()

    // Select the test player
    await playerSelect.selectOption('test-player-1')
    await page.waitForTimeout(300)

    // Verify the selection shows player info
    const playerSection = page.getByTestId('player-selector-section')
    await expect(playerSection).toContainText('Speed: 350')
    await expect(playerSection).toContainText('Weapons: 1')
    await expect(playerSection).toContainText('Bombs: 4')
  })

  test('player stats shown in debug panel', async () => {
    // Navigate to Game Preview
    await page.getByTestId('sidebar-nav-preview').click()
    await page.waitForSelector('[data-testid="game-preview"]')

    // Select the test player
    await page.getByTestId('player-select').selectOption('test-player-1')
    await page.waitForTimeout(500)

    // Debug panel should show player stats
    const debugPanel = page.getByTestId('preview-debug-panel')
    await expect(debugPanel).toBeVisible()

    // Should show Lives (starting is 5)
    await expect(debugPanel).toContainText('Lives')
    await expect(debugPanel).toContainText('5')

    // Should show Bombs (starting is 4)
    await expect(debugPanel).toContainText('Bombs')
    await expect(debugPanel).toContainText('4')
  })

  test('default player option works when no player selected', async () => {
    // Navigate to Game Preview
    await page.getByTestId('sidebar-nav-preview').click()
    await page.waitForSelector('[data-testid="game-preview"]')

    // Select "Default player" option
    await page.getByTestId('player-select').selectOption('')
    await page.waitForTimeout(500)

    // Debug panel should still show default lives
    const debugPanel = page.getByTestId('preview-debug-panel')
    await expect(debugPanel).toContainText('Lives')
    await expect(debugPanel).toContainText('3') // Default lives
  })

  test('player config persists across page navigation', async () => {
    // Navigate to Game Preview
    await page.getByTestId('sidebar-nav-preview').click()
    await page.waitForSelector('[data-testid="game-preview"]')

    // Select the test player
    await page.getByTestId('player-select').selectOption('test-player-1')
    await page.waitForTimeout(300)

    // Navigate away to Levels
    await page.getByTestId('sidebar-nav-levels').click()
    await page.waitForSelector('[data-testid="level-editor"]')

    // Navigate back to Preview
    await page.getByTestId('sidebar-nav-preview').click()
    await page.waitForSelector('[data-testid="game-preview"]')

    // Player should still be selected (auto-selection picks first player)
    const playerSelect = page.getByTestId('player-select')
    await expect(playerSelect).toHaveValue('test-player-1')
  })

  test('shows multiple players when available', async () => {
    // Add another player
    await page.evaluate(() => {
      const players = JSON.parse(localStorage.getItem('bullet-editor-players') || '[]')
      players.push({
        id: 'test-player-2',
        projectId: 'test-project-preview-player',
        name: 'Second Player',
        config: {
          id: 'test-player-2',
          name: 'Second Player',
          description: '',
          spriteId: null,
          hitbox: { shape: 'circle', radius: 3, width: 0, height: 0, offsetX: 0, offsetY: 0 },
          movement: { baseSpeed: 500, focusedSpeed: 200, acceleration: 2000, deceleration: 2000, diagonalCorrection: true },
          startingLives: 2,
          maxLives: 5,
          startingPower: 0,
          maxPower: 4,
          weapons: [],
          abilities: [],
          powerUpEffect: { powerGain: 1, scoreGain: 100, bombGain: 0, lifeGain: 0, speedMultiplier: 1, damageMultiplier: 1, effectDuration: 0 },
          deathPenalty: { powerLoss: 1, losesAllPower: false, scoreLoss: 0, respawnInvincibility: 2, respawnPosition: 'bottom' },
          grazeBonus: 10,
          grazeRadius: 20,
          previewColor: '#f38ba8',
        },
        createdAt: Date.now(),
        updatedAt: Date.now(),
      })
      localStorage.setItem('bullet-editor-players', JSON.stringify(players))
    })

    // Navigate to Game Preview
    await page.getByTestId('sidebar-nav-preview').click()
    await page.waitForSelector('[data-testid="game-preview"]')
    await page.waitForTimeout(500)

    // Player selector should have both players
    const playerSelect = page.getByTestId('player-select')
    const options = await playerSelect.locator('option').allTextContents()

    expect(options).toContain('Test Player')
    expect(options).toContain('Second Player')
    expect(options).toContain('Default player')
  })
})
