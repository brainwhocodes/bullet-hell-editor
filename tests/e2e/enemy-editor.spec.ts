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

  // Hitbox Configuration Tests
  test('should display hitbox config panel when clicking hitbox tab', async ({ page }) => {
    // Select first enemy
    await page.locator('[data-testid^="enemy-item-"]').first().click()

    // Click hitbox tab
    await page.click('[data-testid="hitbox-tab"]')

    // Should show hitbox config panel
    await expect(page.locator('[data-testid="hitbox-config-panel"]')).toBeVisible()
  })

  test('should display hitbox shape selector', async ({ page }) => {
    // Select first enemy
    await page.locator('[data-testid^="enemy-item-"]').first().click()
    await page.click('[data-testid="hitbox-tab"]')

    // Should show shape selector
    const shapeSelect = page.locator('[data-testid="hitbox-shape-select"]')
    await expect(shapeSelect).toBeVisible()
    await expect(shapeSelect.locator('option')).toHaveCount(3)
  })

  test('should display hitbox radius input for circle shape', async ({ page }) => {
    // Select first enemy
    await page.locator('[data-testid^="enemy-item-"]').first().click()
    await page.click('[data-testid="hitbox-tab"]')

    // Should show radius input (circle is default)
    await expect(page.locator('[data-testid="hitbox-radius-input"]')).toBeVisible()
  })

  test('should display hitbox offset inputs', async ({ page }) => {
    // Select first enemy
    await page.locator('[data-testid^="enemy-item-"]').first().click()
    await page.click('[data-testid="hitbox-tab"]')

    // Should show offset inputs
    await expect(page.locator('[data-testid="hitbox-offset-x-input"]')).toBeVisible()
    await expect(page.locator('[data-testid="hitbox-offset-y-input"]')).toBeVisible()
  })

  test('should display hitbox preview canvas', async ({ page }) => {
    // Select first enemy
    await page.locator('[data-testid^="enemy-item-"]').first().click()
    await page.click('[data-testid="hitbox-tab"]')

    // Should show preview canvas
    await expect(page.locator('[data-testid="hitbox-preview-canvas"]')).toBeVisible()
  })

  test('should switch to rectangle inputs when shape is changed', async ({ page }) => {
    // Select first enemy
    await page.locator('[data-testid^="enemy-item-"]').first().click()
    await page.click('[data-testid="hitbox-tab"]')

    // Change shape to rectangle
    await page.selectOption('[data-testid="hitbox-shape-select"]', 'rectangle')

    // Should show width and height inputs
    await expect(page.locator('[data-testid="hitbox-width-input"]')).toBeVisible()
    await expect(page.locator('[data-testid="hitbox-height-input"]')).toBeVisible()
  })

  // Pattern Assignment Tests
  test('should display pattern assignment panel when clicking patterns tab', async ({ page }) => {
    // Select first enemy
    await page.locator('[data-testid^="enemy-item-"]').first().click()

    // Click patterns tab
    await page.click('[data-testid="patterns-tab"]')

    // Should show pattern assignment panel
    await expect(page.locator('[data-testid="pattern-assignment-panel"]')).toBeVisible()
  })

  test('should display add pattern button', async ({ page }) => {
    // Select first enemy
    await page.locator('[data-testid^="enemy-item-"]').first().click()
    await page.click('[data-testid="patterns-tab"]')

    // Should show add button
    await expect(page.locator('[data-testid="add-pattern-assignment-button"]')).toBeVisible()
  })

  test('should add pattern assignment when clicking add button', async ({ page }) => {
    // Select first enemy
    await page.locator('[data-testid^="enemy-item-"]').first().click()
    await page.click('[data-testid="patterns-tab"]')

    // Click add button
    await page.click('[data-testid="add-pattern-assignment-button"]')

    // Should show pattern assignment card
    await expect(page.locator('[data-testid="pattern-assignment-0"]')).toBeVisible()
  })

  test('should display pattern selector in assignment', async ({ page }) => {
    // Select first enemy
    await page.locator('[data-testid^="enemy-item-"]').first().click()
    await page.click('[data-testid="patterns-tab"]')

    // Add a pattern
    await page.click('[data-testid="add-pattern-assignment-button"]')

    // Should show pattern selector
    await expect(page.locator('[data-testid="pattern-select-0"]')).toBeVisible()
  })

  test('should display trigger selector in assignment', async ({ page }) => {
    // Select first enemy
    await page.locator('[data-testid^="enemy-item-"]').first().click()
    await page.click('[data-testid="patterns-tab"]')

    // Add a pattern
    await page.click('[data-testid="add-pattern-assignment-button"]')

    // Should show trigger selector
    await expect(page.locator('[data-testid="trigger-select-0"]')).toBeVisible()
  })

  test('should display loop checkbox in assignment', async ({ page }) => {
    // Select first enemy
    await page.locator('[data-testid^="enemy-item-"]').first().click()
    await page.click('[data-testid="patterns-tab"]')

    // Add a pattern
    await page.click('[data-testid="add-pattern-assignment-button"]')

    // Should show loop checkbox
    await expect(page.locator('[data-testid="loop-checkbox-0"]')).toBeVisible()
  })

  test('should delete pattern assignment when clicking delete', async ({ page }) => {
    // Select first enemy
    await page.locator('[data-testid^="enemy-item-"]').first().click()
    await page.click('[data-testid="patterns-tab"]')

    // Add a pattern
    await page.click('[data-testid="add-pattern-assignment-button"]')
    await expect(page.locator('[data-testid="pattern-assignment-0"]')).toBeVisible()

    // Delete the pattern
    await page.click('[data-testid="delete-pattern-assignment-0"]')

    // Should no longer show pattern assignment
    await expect(page.locator('[data-testid="pattern-assignment-0"]')).not.toBeVisible()
  })

  // Movement Configuration Tests
  test('should display movement tab', async ({ page }) => {
    // Select first enemy
    await page.locator('[data-testid^="enemy-item-"]').first().click()

    // Should show movement tab
    await expect(page.locator('[data-testid="movement-tab"]')).toBeVisible()
  })

  test('should display movement config panel when clicking movement tab', async ({ page }) => {
    // Select first enemy
    await page.locator('[data-testid^="enemy-item-"]').first().click()

    // Click movement tab
    await page.click('[data-testid="movement-tab"]')

    // Should show movement config panel
    await expect(page.locator('[data-testid="movement-config-panel"]')).toBeVisible()
  })

  test('should display movement type selector', async ({ page }) => {
    // Select first enemy
    await page.locator('[data-testid^="enemy-item-"]').first().click()
    await page.click('[data-testid="movement-tab"]')

    // Should show type selector
    const typeSelect = page.locator('[data-testid="movement-type-select"]')
    await expect(typeSelect).toBeVisible()
    await expect(typeSelect.locator('option')).toHaveCount(6)
  })

  test('should display movement preview canvas', async ({ page }) => {
    // Select first enemy
    await page.locator('[data-testid^="enemy-item-"]').first().click()
    await page.click('[data-testid="movement-tab"]')

    // Should show preview canvas
    await expect(page.locator('[data-testid="movement-preview-canvas"]')).toBeVisible()
  })

  test('should show speed input for non-static movement types', async ({ page }) => {
    // Select first enemy
    await page.locator('[data-testid^="enemy-item-"]').first().click()
    await page.click('[data-testid="movement-tab"]')

    // Change to linear movement
    await page.selectOption('[data-testid="movement-type-select"]', 'linear')

    // Should show speed input
    await expect(page.locator('[data-testid="movement-speed-input"]')).toBeVisible()
  })

  test('should show angle input for linear movement', async ({ page }) => {
    // Select first enemy
    await page.locator('[data-testid^="enemy-item-"]').first().click()
    await page.click('[data-testid="movement-tab"]')

    // Change to linear movement
    await page.selectOption('[data-testid="movement-type-select"]', 'linear')

    // Should show angle input
    await expect(page.locator('[data-testid="initial-angle-input"]')).toBeVisible()
  })

  test('should show waypoint controls for patrol movement', async ({ page }) => {
    // Select first enemy
    await page.locator('[data-testid^="enemy-item-"]').first().click()
    await page.click('[data-testid="movement-tab"]')

    // Change to patrol movement
    await page.selectOption('[data-testid="movement-type-select"]', 'patrol')

    // Should show add waypoint button
    await expect(page.locator('[data-testid="add-waypoint-button"]')).toBeVisible()
  })

  test('should add waypoint when clicking add waypoint button', async ({ page }) => {
    // Select first enemy
    await page.locator('[data-testid^="enemy-item-"]').first().click()
    await page.click('[data-testid="movement-tab"]')

    // Change to patrol movement
    await page.selectOption('[data-testid="movement-type-select"]', 'patrol')

    // Add waypoint
    await page.click('[data-testid="add-waypoint-button"]')

    // Should show waypoint
    await expect(page.locator('[data-testid="waypoint-0"]')).toBeVisible()
  })

  test('should show follow strength for follow movement', async ({ page }) => {
    // Select first enemy
    await page.locator('[data-testid^="enemy-item-"]').first().click()
    await page.click('[data-testid="movement-tab"]')

    // Change to follow movement
    await page.selectOption('[data-testid="movement-type-select"]', 'follow')

    // Should show follow strength input
    await expect(page.locator('[data-testid="follow-strength-input"]')).toBeVisible()
  })

  test('should show orbit parameters for orbit movement', async ({ page }) => {
    // Select first enemy
    await page.locator('[data-testid^="enemy-item-"]').first().click()
    await page.click('[data-testid="movement-tab"]')

    // Change to orbit movement
    await page.selectOption('[data-testid="movement-type-select"]', 'orbit')

    // Should show orbit parameters
    await expect(page.locator('[data-testid="orbit-radius-input"]')).toBeVisible()
    await expect(page.locator('[data-testid="orbit-speed-input"]')).toBeVisible()
  })

  test('should show face direction checkbox', async ({ page }) => {
    // Select first enemy
    await page.locator('[data-testid^="enemy-item-"]').first().click()
    await page.click('[data-testid="movement-tab"]')

    // Change to linear movement
    await page.selectOption('[data-testid="movement-type-select"]', 'linear')

    // Should show face direction checkbox
    await expect(page.locator('[data-testid="face-direction-checkbox"]')).toBeVisible()
  })
})
