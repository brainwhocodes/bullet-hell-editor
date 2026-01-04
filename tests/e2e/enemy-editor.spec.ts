import { test, expect } from '@playwright/test'

test.describe('Enemy Editor', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/')
    // Navigate to Enemy Editor
    await page.click('[data-testid="sidebar-nav-enemies"]')
  })

  test('should display enemy editor when enemies nav is clicked', async ({ page }) => {
    await expect(page.locator('[data-testid="enemy-editor"]')).toBeVisible()
    await expect(page.locator('[data-testid="enemy-list"]')).toBeVisible()
    await expect(page.locator('[data-testid="enemy-preview"]')).toBeVisible()
    await expect(page.locator('[data-testid="enemy-config-sidebar"]')).toBeVisible()
  })

  test('should display sample enemies in the list', async ({ page }) => {
    await expect(page.locator('[data-testid="enemy-list"]')).toBeVisible()
    // Should have at least one enemy item
    const enemyItems = page.locator('[data-testid^="enemy-item-"]')
    await expect(enemyItems.first()).toBeVisible()
  })

  test('should create a new enemy when clicking the create button', async ({ page }) => {
    // Count initial enemies
    const initialCount = await page.locator('[data-testid^="enemy-item-"]').count()

    // Click create button
    await page.click('[data-testid="create-enemy-button"]')

    // Should have one more enemy
    const newCount = await page.locator('[data-testid^="enemy-item-"]').count()
    expect(newCount).toBe(initialCount + 1)
  })

  test('should select enemy when clicking on it', async ({ page }) => {
    const enemyItem = page.locator('[data-testid^="enemy-item-"]').first()
    await enemyItem.click()

    // Preview should show enemy
    await expect(page.locator('[data-testid="enemy-preview-canvas"]')).toBeVisible()

    // Config panel should show properties
    await expect(page.locator('[data-testid="enemy-config-panel"]')).toBeVisible()
  })

  test('should show enemy preview with canvas', async ({ page }) => {
    // Select first enemy
    await page.locator('[data-testid^="enemy-item-"]').first().click()

    // Canvas should be visible
    const canvas = page.locator('[data-testid="enemy-preview-canvas"]')
    await expect(canvas).toBeVisible()
  })

  test('should display configuration tabs', async ({ page }) => {
    // Select first enemy
    await page.locator('[data-testid^="enemy-item-"]').first().click()

    // Should show tabs
    await expect(page.locator('[data-testid="properties-tab"]')).toBeVisible()
    await expect(page.locator('[data-testid="hitbox-tab"]')).toBeVisible()
    await expect(page.locator('[data-testid="patterns-tab"]')).toBeVisible()
  })

  test('should switch between configuration tabs', async ({ page }) => {
    // Select first enemy
    await page.locator('[data-testid^="enemy-item-"]').first().click()

    // Properties tab should be active by default
    const propertiesTab = page.locator('[data-testid="properties-tab"]')
    await expect(propertiesTab).toBeVisible()

    // Click hitbox tab
    await page.click('[data-testid="hitbox-tab"]')

    // Click patterns tab
    await page.click('[data-testid="patterns-tab"]')

    // Click back to properties
    await page.click('[data-testid="properties-tab"]')
    await expect(page.locator('[data-testid="enemy-config-panel"]')).toBeVisible()
  })

  test('should update enemy name from header input', async ({ page }) => {
    // Select first enemy
    await page.locator('[data-testid^="enemy-item-"]').first().click()

    // Get the name input
    const nameInput = page.locator('[data-testid="enemy-name-header-input"]')
    await expect(nameInput).toBeVisible()

    // Clear and type new name
    await nameInput.fill('Renamed Enemy')

    // Check the input has the new value
    await expect(nameInput).toHaveValue('Renamed Enemy')
  })

  test('should display enemy type selector', async ({ page }) => {
    // Select first enemy
    await page.locator('[data-testid^="enemy-item-"]').first().click()

    // Should show type selector
    const typeSelect = page.locator('[data-testid="enemy-type-select"]')
    await expect(typeSelect).toBeVisible()

    // Should have options
    await expect(typeSelect.locator('option')).toHaveCount(5)
  })

  test('should display enemy size selector', async ({ page }) => {
    // Select first enemy
    await page.locator('[data-testid^="enemy-item-"]').first().click()

    // Should show size selector
    const sizeSelect = page.locator('[data-testid="enemy-size-select"]')
    await expect(sizeSelect).toBeVisible()

    // Should have options
    await expect(sizeSelect.locator('option')).toHaveCount(4)
  })

  test('should display health input', async ({ page }) => {
    // Select first enemy
    await page.locator('[data-testid^="enemy-item-"]').first().click()

    // Should show health input
    const healthInput = page.locator('[data-testid="enemy-health-input"]')
    await expect(healthInput).toBeVisible()
  })

  test('should display score value input', async ({ page }) => {
    // Select first enemy
    await page.locator('[data-testid^="enemy-item-"]').first().click()

    // Should show score input
    const scoreInput = page.locator('[data-testid="enemy-score-input"]')
    await expect(scoreInput).toBeVisible()
  })

  test('should display invulnerable checkbox', async ({ page }) => {
    // Select first enemy
    await page.locator('[data-testid^="enemy-item-"]').first().click()

    // Should show invulnerable checkbox
    const checkbox = page.locator('[data-testid="enemy-invulnerable-checkbox"]')
    await expect(checkbox).toBeVisible()
  })

  test('should display contact damage checkbox', async ({ page }) => {
    // Select first enemy
    await page.locator('[data-testid^="enemy-item-"]').first().click()

    // Should show contact damage checkbox
    const checkbox = page.locator('[data-testid="enemy-contact-damage-checkbox"]')
    await expect(checkbox).toBeVisible()
  })

  test('should display color picker', async ({ page }) => {
    // Select first enemy
    await page.locator('[data-testid^="enemy-item-"]').first().click()

    // Should show color input
    const colorInput = page.locator('[data-testid="enemy-color-input"]')
    await expect(colorInput).toBeVisible()
  })

  test('should show delete button on hover', async ({ page }) => {
    // Hover over first enemy item
    const enemyItem = page.locator('[data-testid^="enemy-item-"]').first()
    await enemyItem.hover()

    // Delete button should be visible
    const deleteButton = enemyItem.locator('[data-testid^="delete-enemy-"]')
    await expect(deleteButton).toBeVisible()
  })

  test('should delete enemy when clicking delete button', async ({ page }) => {
    // Count initial enemies
    const initialCount = await page.locator('[data-testid^="enemy-item-"]').count()

    // Hover and click delete on first enemy
    const enemyItem = page.locator('[data-testid^="enemy-item-"]').first()
    await enemyItem.hover()

    const deleteButton = enemyItem.locator('[data-testid^="delete-enemy-"]')
    await deleteButton.click()

    // Should have one less enemy
    const newCount = await page.locator('[data-testid^="enemy-item-"]').count()
    expect(newCount).toBe(initialCount - 1)
  })
})
