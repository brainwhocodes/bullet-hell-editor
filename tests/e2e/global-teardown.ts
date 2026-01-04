import { FullConfig } from '@playwright/test'

async function globalTeardown(_config: FullConfig): Promise<void> {
  // Global teardown after all tests
  console.log('E2E Tests: Global teardown started')

  // Clean up any resources that were created during tests
  // This is just a placeholder for any global teardown needed

  console.log('E2E Tests: Global teardown completed')
}

export default globalTeardown
