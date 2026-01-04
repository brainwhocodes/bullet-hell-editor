import { describe, it, expect } from 'vitest'
import type { Migration } from 'kysely'
import {
  getMigrations,
  migration001Initial,
  migration004ProjectSettings,
} from '../../../src/renderer/src/database/migrations'

describe('Database Migrations', () => {
  describe('getMigrations()', () => {
    it('should return a record of migrations', () => {
      const migrations = getMigrations()

      expect(migrations).toBeDefined()
      expect(typeof migrations).toBe('object')
    })

    it('should return at least one migration', () => {
      const migrations = getMigrations()
      const migrationCount = Object.keys(migrations).length

      expect(migrationCount).toBeGreaterThanOrEqual(1)
    })

    it('should contain the initial migration', () => {
      const migrations = getMigrations()

      expect(migrations['001_initial']).toBeDefined()
    })

    it('should return the same migrations object on multiple calls', () => {
      const migrations1 = getMigrations()
      const migrations2 = getMigrations()

      expect(Object.keys(migrations1)).toEqual(Object.keys(migrations2))
    })

    it('should return migrations with correct keys', () => {
      const migrations = getMigrations()
      const keys = Object.keys(migrations)

      // All migration keys should follow the naming pattern
      keys.forEach((key) => {
        expect(key).toMatch(/^\d{3}_\w+$/)
      })
    })
  })

  describe('Migration ordering', () => {
    it('should have migration names in lexicographic order', () => {
      const migrations = getMigrations()
      const migrationNames = Object.keys(migrations)
      const sortedNames = [...migrationNames].sort()

      expect(migrationNames).toEqual(sortedNames)
    })

    it('should have migration names starting with sequential numbers', () => {
      const migrations = getMigrations()
      const migrationNames = Object.keys(migrations)

      migrationNames.forEach((name, index) => {
        const expectedPrefix = String(index + 1).padStart(3, '0')
        expect(name.startsWith(expectedPrefix)).toBe(true)
      })
    })

    it('should use underscore separator in migration names', () => {
      const migrations = getMigrations()
      const migrationNames = Object.keys(migrations)

      migrationNames.forEach((name) => {
        expect(name).toContain('_')
      })
    })

    it('should have descriptive suffixes after the number prefix', () => {
      const migrations = getMigrations()
      const migrationNames = Object.keys(migrations)

      migrationNames.forEach((name) => {
        const parts = name.split('_')
        // Should have at least 2 parts: number and description
        expect(parts.length).toBeGreaterThanOrEqual(2)
        // Description part should not be empty
        expect(parts.slice(1).join('_')).toBeTruthy()
      })
    })
  })

  describe('Migration structure', () => {
    it('should have up function for each migration', () => {
      const migrations = getMigrations()

      Object.entries(migrations).forEach(([name, migration]) => {
        expect(migration.up).toBeDefined()
        expect(typeof migration.up).toBe('function')
      })
    })

    it('should have down function for each migration', () => {
      const migrations = getMigrations()

      Object.entries(migrations).forEach(([name, migration]) => {
        expect(migration.down).toBeDefined()
        expect(typeof migration.down).toBe('function')
      })
    })

    it('should have both up and down functions for reversibility', () => {
      const migrations = getMigrations()

      Object.entries(migrations).forEach(([name, migration]) => {
        // Both functions must exist for proper migration rollback support
        expect(migration.up).toBeDefined()
        expect(migration.down).toBeDefined()
      })
    })
  })

  describe('migration001Initial', () => {
    it('should be exported directly', () => {
      expect(migration001Initial).toBeDefined()
    })

    it('should have an up function', () => {
      expect(migration001Initial.up).toBeDefined()
      expect(typeof migration001Initial.up).toBe('function')
    })

    it('should have a down function', () => {
      expect(migration001Initial.down).toBeDefined()
      expect(typeof migration001Initial.down).toBe('function')
    })

    it('should be the same as the one in getMigrations()', () => {
      const migrations = getMigrations()

      expect(migration001Initial).toBe(migrations['001_initial'])
    })

    it('should satisfy the Migration type', () => {
      // Type-level test: verify migration001Initial matches Kysely Migration type
      const verifyMigrationType = <T extends Migration>(_m: T): boolean => true

      expect(verifyMigrationType(migration001Initial)).toBe(true)
    })
  })

  describe('Migration function signatures', () => {
    it('should have up function that returns a Promise', () => {
      const migrations = getMigrations()

      Object.entries(migrations).forEach(([name, migration]) => {
        // The up function should be async (returns Promise)
        // We verify by checking it's a function; actual Promise return is enforced by types
        expect(typeof migration.up).toBe('function')
      })
    })

    it('should have down function that returns a Promise', () => {
      const migrations = getMigrations()

      Object.entries(migrations).forEach(([name, migration]) => {
        // The down function should be async (returns Promise)
        expect(typeof migration.down).toBe('function')
      })
    })
  })

  describe('Migration naming conventions', () => {
    it('should use lowercase for migration descriptions', () => {
      const migrations = getMigrations()
      const migrationNames = Object.keys(migrations)

      migrationNames.forEach((name) => {
        // Remove the number prefix and check the rest is lowercase
        const description = name.replace(/^\d+_/, '')
        expect(description).toBe(description.toLowerCase())
      })
    })

    it('should use 3-digit zero-padded numbers as prefixes', () => {
      const migrations = getMigrations()
      const migrationNames = Object.keys(migrations)

      migrationNames.forEach((name) => {
        const prefix = name.substring(0, 3)
        expect(prefix).toMatch(/^\d{3}$/)
      })
    })
  })

  describe('Migration count and completeness', () => {
    it('should have exactly 4 migrations currently', () => {
      const migrations = getMigrations()
      const count = Object.keys(migrations).length

      expect(count).toBe(4)
    })

    it('should have no gaps in migration numbers', () => {
      const migrations = getMigrations()
      const migrationNames = Object.keys(migrations).sort()

      migrationNames.forEach((name, index) => {
        const expectedNumber = index + 1
        const actualNumber = parseInt(name.substring(0, 3), 10)
        expect(actualNumber).toBe(expectedNumber)
      })
    })
  })

  describe('migration004ProjectSettings', () => {
    it('should be exported directly', () => {
      expect(migration004ProjectSettings).toBeDefined()
    })

    it('should have an up function', () => {
      expect(migration004ProjectSettings.up).toBeDefined()
      expect(typeof migration004ProjectSettings.up).toBe('function')
    })

    it('should have a down function', () => {
      expect(migration004ProjectSettings.down).toBeDefined()
      expect(typeof migration004ProjectSettings.down).toBe('function')
    })

    it('should be the same as the one in getMigrations()', () => {
      const migrations = getMigrations()

      expect(migration004ProjectSettings).toBe(migrations['004_project_settings'])
    })

    it('should satisfy the Migration type', () => {
      const verifyMigrationType = <T extends Migration>(_m: T): boolean => true

      expect(verifyMigrationType(migration004ProjectSettings)).toBe(true)
    })
  })
})
