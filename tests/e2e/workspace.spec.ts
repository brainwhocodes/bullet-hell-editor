import { test, expect, _electron as electron, type ElectronApplication, type Page } from '@playwright/test'
import { getAppPath, getElectronPath } from './helpers/electron'

let electronApp: ElectronApplication
let page: Page

test.describe('Workspace', () => {
  test.beforeEach(async () => {
    electronApp = await electron.launch({
      args: [getAppPath()],
      executablePath: getElectronPath(),
    })
    page = await electronApp.firstWindow()
    await page.waitForLoadState('domcontentloaded')
  })

  test.afterEach(async () => {
    await electronApp.close()
  })

  test('can navigate to workspace by setting project in context', async () => {
    // First verify we're on home screen
    const homeScreen = page.getByTestId('home-screen')
    await expect(homeScreen).toBeVisible()

    // Add a mock project to localStorage and simulate opening it
    await page.evaluate(() => {
      const mockProject = {
        id: 'test-project-1',
        name: 'Test Project',
        path: '/tmp/test-project',
        created_at: Date.now(),
        updated_at: Date.now(),
      }
      localStorage.setItem('bullet-editor-projects', JSON.stringify([mockProject]))
    })

    // Reload to pick up the new project
    await page.reload()
    await page.waitForLoadState('domcontentloaded')

    // The project should be in the list
    const projectItem = page.getByTestId('project-item-test-project-1')
    await expect(projectItem).toBeVisible()
  })

  test('home screen shows new project and open project buttons', async () => {
    const homeScreen = page.getByTestId('home-screen')
    await expect(homeScreen).toBeVisible()

    const newProjectButton = page.getByTestId('new-project-button')
    await expect(newProjectButton).toBeVisible()

    const openProjectButton = page.getByTestId('open-project-button')
    await expect(openProjectButton).toBeVisible()
  })

  test('app root element is always present', async () => {
    const appRoot = page.getByTestId('app-root')
    await expect(appRoot).toBeVisible()
  })
})
