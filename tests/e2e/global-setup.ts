import { FullConfig } from '@playwright/test'

async function globalSetup(_config: FullConfig): Promise<void> {
  // Global setup before all tests
  console.log('E2E Tests: Global setup started')

  // Ensure the app is built before running tests
  // Note: In CI, the app should be pre-built
  // This is just a placeholder for any global setup needed

  console.log('E2E Tests: Global setup completed')
}

export default globalSetup
