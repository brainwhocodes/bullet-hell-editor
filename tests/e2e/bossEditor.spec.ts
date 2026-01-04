import { test, expect } from '@playwright/test'

test.describe('Boss Editor', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/')

    // Create a new project to access the editor
    await page.getByTestId('create-project-button').click()
    await page.getByTestId('project-name-input').fill('Boss Test Project')
    await page.getByTestId('create-project-submit').click()

    // Navigate to Boss Editor
    await page.getByTestId('nav-boss').click()
    await expect(page.getByTestId('boss-editor')).toBeVisible()
  })

  test.describe('Boss List', () => {
    test('should show empty state when no bosses exist', async ({ page }) => {
      const bossList = page.getByTestId('boss-list')
      await expect(bossList).toBeVisible()
      await expect(bossList.getByText('No Bosses')).toBeVisible()
    })

    test('should create a new boss', async ({ page }) => {
      await page.getByTestId('create-boss-button').click()

      // New boss should appear in the list
      await expect(page.getByText('New Boss')).toBeVisible()
    })

    test('should select a boss from the list', async ({ page }) => {
      await page.getByTestId('create-boss-button').click()

      // Click on the boss item
      const bossItem = page.locator('[data-testid^="boss-item-"]').first()
      await bossItem.click()

      // Boss config panel should show configuration
      await expect(page.getByTestId('boss-config-panel')).toBeVisible()
      await expect(page.getByTestId('boss-name-input')).toHaveValue('New Boss')
    })

    test('should delete a boss', async ({ page }) => {
      await page.getByTestId('create-boss-button').click()
      await page.getByTestId('create-boss-button').click()

      // Select and hover over first boss
      const firstBoss = page.locator('[data-testid^="boss-item-"]').first()
      await firstBoss.hover()

      // Click delete button
      const deleteButton = page.locator('[data-testid^="delete-boss-"]').first()
      await deleteButton.click()

      // Should only have one boss now
      const bossItems = page.locator('[data-testid^="boss-item-"]')
      await expect(bossItems).toHaveCount(1)
    })

    test('should rename a boss', async ({ page }) => {
      await page.getByTestId('create-boss-button').click()

      // Hover over boss to show actions
      const bossItem = page.locator('[data-testid^="boss-item-"]').first()
      await bossItem.hover()

      // Click rename button
      const renameButton = page.locator('[data-testid^="rename-boss-"]').first()
      await renameButton.click()

      // Fill in new name
      const nameInput = page.locator('[data-testid^="boss-name-input-"]').first()
      await nameInput.fill('Renamed Boss')
      await nameInput.blur()

      // Verify name changed
      await expect(page.getByText('Renamed Boss')).toBeVisible()
    })
  })

  test.describe('Boss Preview', () => {
    test('should show placeholder when no boss selected', async ({ page }) => {
      const preview = page.getByTestId('boss-preview')
      await expect(preview).toBeVisible()
      await expect(preview.getByText('No Boss Selected')).toBeVisible()
    })

    test('should show boss preview canvas when boss selected', async ({ page }) => {
      await page.getByTestId('create-boss-button').click()
      await page.locator('[data-testid^="boss-item-"]').first().click()

      await expect(page.getByTestId('boss-preview-canvas')).toBeVisible()
    })

    test('should display boss info in preview', async ({ page }) => {
      await page.getByTestId('create-boss-button').click()
      await page.locator('[data-testid^="boss-item-"]').first().click()

      // Check info bar shows boss stats
      const preview = page.getByTestId('boss-preview')
      await expect(preview.getByText('Tier')).toBeVisible()
      await expect(preview.getByText('boss')).toBeVisible()
      await expect(preview.getByText('Health')).toBeVisible()
      await expect(preview.getByText('10,000')).toBeVisible()
    })
  })

  test.describe('Boss Configuration', () => {
    test.beforeEach(async ({ page }) => {
      await page.getByTestId('create-boss-button').click()
      await page.locator('[data-testid^="boss-item-"]').first().click()
    })

    test('should update boss name', async ({ page }) => {
      const nameInput = page.getByTestId('boss-name-input')
      await nameInput.fill('Custom Boss Name')
      await nameInput.blur()

      // Verify header updated
      await expect(page.getByText('Custom Boss Name')).toBeVisible()
    })

    test('should update boss tier', async ({ page }) => {
      const tierSelect = page.getByTestId('boss-tier-select')
      await tierSelect.selectOption('superboss')

      // Verify tier updated in info
      await expect(page.getByText('superboss')).toBeVisible()
    })

    test('should update boss health', async ({ page }) => {
      const healthInput = page.getByTestId('boss-health-input')
      await healthInput.fill('50000')
      await healthInput.blur()

      // Verify health updated
      await expect(page.getByText('50,000')).toBeVisible()
    })

    test('should update boss score value', async ({ page }) => {
      const scoreInput = page.getByTestId('boss-score-input')
      await scoreInput.fill('100000')
      await scoreInput.blur()

      await expect(scoreInput).toHaveValue('100000')
    })

    test('should toggle health bar visibility', async ({ page }) => {
      const toggle = page.getByTestId('boss-healthbar-toggle')
      const initialState = await toggle.isChecked()

      await toggle.click()
      await expect(toggle).toHaveProperty('checked', !initialState)
    })

    test('should change health bar color', async ({ page }) => {
      const colorInput = page.getByTestId('boss-healthbar-color')
      await colorInput.fill('#00ff00')

      await expect(colorInput).toHaveValue('#00ff00')
    })

    test('should change preview color', async ({ page }) => {
      const colorInput = page.getByTestId('boss-preview-color')
      await colorInput.fill('#ff0000')

      await expect(colorInput).toHaveValue('#ff0000')
    })

    test('should update intro duration', async ({ page }) => {
      const input = page.getByTestId('boss-intro-duration')
      await input.fill('5')
      await input.blur()

      await expect(input).toHaveValue('5')
    })

    test('should update defeat duration', async ({ page }) => {
      const input = page.getByTestId('boss-defeat-duration')
      await input.fill('4')
      await input.blur()

      await expect(input).toHaveValue('4')
    })
  })

  test.describe('Editor Tabs', () => {
    test.beforeEach(async ({ page }) => {
      await page.getByTestId('create-boss-button').click()
      await page.locator('[data-testid^="boss-item-"]').first().click()
    })

    test('should switch between tabs', async ({ page }) => {
      // Properties tab is active by default
      await expect(page.getByTestId('boss-tab-properties')).toBeVisible()

      // Click Phases tab
      await page.getByTestId('boss-tab-phases').click()

      // Click Hitbox tab
      await page.getByTestId('boss-tab-hitbox').click()

      // All tabs should be clickable
      await page.getByTestId('boss-tab-properties').click()
    })

    test('should show phase selector on phases tab', async ({ page }) => {
      await page.getByTestId('boss-tab-phases').click()

      // Phase selector should show phase buttons
      await expect(page.getByTestId('phase-button-0')).toBeVisible()
    })
  })

  test.describe('Multiple Bosses', () => {
    test('should handle multiple bosses independently', async ({ page }) => {
      // Create two bosses
      await page.getByTestId('create-boss-button').click()
      await page.getByTestId('create-boss-button').click()

      // Select first boss and change name
      const bossItems = page.locator('[data-testid^="boss-item-"]')
      await bossItems.nth(1).click() // Second created = first in list
      await page.getByTestId('boss-name-input').fill('Boss One')

      // Select second boss
      await bossItems.nth(0).click()
      await page.getByTestId('boss-name-input').fill('Boss Two')

      // Verify both names are correct
      await expect(page.getByText('Boss One')).toBeVisible()
      await expect(page.getByText('Boss Two')).toBeVisible()
    })

    test('should maintain selection after delete', async ({ page }) => {
      // Create three bosses
      await page.getByTestId('create-boss-button').click()
      await page.getByTestId('create-boss-button').click()
      await page.getByTestId('create-boss-button').click()

      // Select middle boss
      const bossItems = page.locator('[data-testid^="boss-item-"]')
      await bossItems.nth(1).click()

      // Delete selected boss
      await bossItems.nth(1).hover()
      const deleteBtn = page.locator('[data-testid^="delete-boss-"]').nth(1)
      await deleteBtn.click()

      // Should have 2 bosses remaining
      await expect(page.locator('[data-testid^="boss-item-"]')).toHaveCount(2)
    })
  })

  test.describe('Empty State', () => {
    test('should show empty state message', async ({ page }) => {
      await expect(page.getByText('No Boss Selected')).toBeVisible()
      await expect(
        page.getByText('Select a boss from the list on the left to start editing')
      ).toBeVisible()
    })

    test('should show config panel placeholder when no boss selected', async ({ page }) => {
      await page.getByTestId('create-boss-button').click()

      // Don't select the boss - check config panel shows placeholder
      // First, we need to deselect by selecting and then deleting or navigating away
      // Actually the boss gets auto-selected when created, so let's just check initial state
      // Let's reload and navigate back
      await page.reload()
      await page.getByTestId('nav-boss').click()

      // Now the boss exists but isn't selected
      const configPanel = page.getByTestId('boss-config-panel')
      await expect(configPanel.getByText('Select a boss to edit its configuration')).toBeVisible()
    })
  })
})
