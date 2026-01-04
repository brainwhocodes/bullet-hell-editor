import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import App from '../../src/renderer/src/App'

describe('App Lifecycle Integration Tests', () => {
  describe('App Component Rendering', () => {
    it('renders without crashing', () => {
      expect(() => render(<App />)).not.toThrow()
    })

    it('has the correct test id on app root', () => {
      render(<App />)
      const appRoot = screen.getByTestId('app-root')
      expect(appRoot).toBeDefined()
    })
  })
})
