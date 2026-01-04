import { test, expect, _electron as electron, type ElectronApplication, type Page } from '@playwright/test'
import { getAppPath, getElectronPath } from './helpers/electron'

let electronApp: ElectronApplication
let page: Page

test.describe('Project Management', () => {
  test.beforeAll(async () => {
    electronApp = await electron.launch({
      args: [getAppPath()],
      executablePath: getElectronPath(),
    })
    page = await electronApp.firstWindow()
    await page.waitForLoadState('domcontentloaded')
  })

  test.afterAll(async () => {
    await electronApp.close()
  })

  test('home screen is displayed with correct elements', async () => {
    const homeScreen = page.getByTestId('home-screen')
    await expect(homeScreen).toBeVisible()

    const newProjectButton = page.getByTestId('new-project-button')
    await expect(newProjectButton).toBeVisible()

    const openProjectButton = page.getByTestId('open-project-button')
    await expect(openProjectButton).toBeVisible()
  })

  test('new project button opens dialog', async () => {
    const newProjectButton = page.getByTestId('new-project-button')
    await newProjectButton.click()

    const nameInput = page.getByTestId('project-name-input')
    await expect(nameInput).toBeVisible()

    const locationInput = page.getByTestId('project-location-input')
    await expect(locationInput).toBeVisible()

    const createButton = page.getByTestId('create-project-submit')
    await expect(createButton).toBeVisible()

    const cancelButton = page.getByTestId('create-project-cancel')
    await expect(cancelButton).toBeVisible()

    // Close the dialog
    await cancelButton.click()
    await expect(nameInput).not.toBeVisible()
  })

  test('project name input validates correctly', async () => {
    const newProjectButton = page.getByTestId('new-project-button')
    await newProjectButton.click()

    const nameInput = page.getByTestId('project-name-input')
    await expect(nameInput).toBeVisible()

    // Type an invalid name
    await nameInput.fill('test project!') // Contains invalid characters

    // The create button should be disabled or show validation error
    const createButton = page.getByTestId('create-project-submit')
    await expect(createButton).toBeDisabled()

    // Type a valid name
    await nameInput.fill('test-project')

    // Still disabled because no location
    await expect(createButton).toBeDisabled()

    const cancelButton = page.getByTestId('create-project-cancel')
    await cancelButton.click()
  })

  test('empty state is shown when no projects exist', async () => {
    // Clear local storage to ensure no projects
    await page.evaluate(() => {
      localStorage.removeItem('bullet-editor-projects')
    })

    // Reload to reflect the change
    await page.reload()
    await page.waitForLoadState('domcontentloaded')

    const homeScreen = page.getByTestId('home-screen')
    await expect(homeScreen).toBeVisible()

    // Project list should not exist when there are no projects
    const projectList = page.getByTestId('project-list')
    await expect(projectList).not.toBeVisible()
  })
})
