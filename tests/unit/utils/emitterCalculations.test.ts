import { describe, it, expect } from 'vitest'
import {
  calculateRadialPositions,
  calculateArcPositions,
  calculateSpiralPositions,
  calculateRingPositions,
  calculateAimedPositions,
  type BulletPosition,
} from '../../../src/renderer/src/utils/emitterCalculations'

describe('Emitter Calculations', () => {
  describe('calculateRadialPositions', () => {
    it('should return empty array for zero bullet count', () => {
      const positions = calculateRadialPositions(0, 0, 100)
      expect(positions).toEqual([])
    })

    it('should return correct number of bullets', () => {
      const positions = calculateRadialPositions(8, 0, 100)
      expect(positions.length).toBe(8)
    })

    it('should position bullets in a circle', () => {
      const positions = calculateRadialPositions(4, 0, 100)

      // 4 bullets should be at 0, 90, 180, 270 degrees
      expect(positions[0]?.x).toBeCloseTo(100, 5) // cos(0) * 100
      expect(positions[0]?.y).toBeCloseTo(0, 5)   // sin(0) * 100

      expect(positions[1]?.x).toBeCloseTo(0, 5)   // cos(90) * 100
      expect(positions[1]?.y).toBeCloseTo(100, 5) // sin(90) * 100
    })

    it('should calculate correct angles for bullets', () => {
      const positions = calculateRadialPositions(4, 0, 100)

      expect(positions[0]?.angle).toBeCloseTo(0, 5)
      expect(positions[1]?.angle).toBeCloseTo(90, 5)
      expect(positions[2]?.angle).toBeCloseTo(180, 5)
      expect(positions[3]?.angle).toBeCloseTo(270, 5)
    })

    it('should respect start angle offset', () => {
      const positions = calculateRadialPositions(4, 45, 100)

      expect(positions[0]?.angle).toBeCloseTo(45, 5)
      expect(positions[1]?.angle).toBeCloseTo(135, 5)
      expect(positions[2]?.angle).toBeCloseTo(225, 5)
      expect(positions[3]?.angle).toBeCloseTo(315, 5)
    })
  })

  describe('calculateArcPositions', () => {
    it('should return empty array for zero bullet count', () => {
      const positions = calculateArcPositions(0, 0, 180, 100)
      expect(positions).toEqual([])
    })

    it('should return correct number of bullets', () => {
      const positions = calculateArcPositions(5, 0, 180, 100)
      expect(positions.length).toBe(5)
    })

    it('should distribute bullets within arc', () => {
      // Arc from 0 to 180 degrees
      const positions = calculateArcPositions(3, 0, 180, 100)

      expect(positions[0]?.angle).toBeCloseTo(0, 5)
      expect(positions[1]?.angle).toBeCloseTo(90, 5)
      expect(positions[2]?.angle).toBeCloseTo(180, 5)
    })

    it('should handle single bullet in arc (center of arc)', () => {
      const positions = calculateArcPositions(1, 0, 180, 100)

      // Single bullet should be at center of arc (90 degrees)
      expect(positions[0]?.angle).toBeCloseTo(90, 5)
    })

    it('should handle negative start angles', () => {
      const positions = calculateArcPositions(3, -45, 45, 100)

      // Should span from 315 (normalized -45) through 0 to 45
      expect(positions.length).toBe(3)
    })
  })

  describe('calculateSpiralPositions', () => {
    it('should return empty array for zero bullet count', () => {
      const positions = calculateSpiralPositions(0, 90, 0, 100)
      expect(positions).toEqual([])
    })

    it('should return correct number of bullets', () => {
      const positions = calculateSpiralPositions(10, 90, 0, 100)
      expect(positions.length).toBe(10)
    })

    it('should rotate based on time and rotation speed', () => {
      // At time 0, no rotation
      const positions0 = calculateSpiralPositions(1, 90, 0, 100)
      expect(positions0[0]?.angle).toBeCloseTo(0, 5)

      // At time 1 with 90 deg/s rotation, should be at 90 degrees
      const positions1 = calculateSpiralPositions(1, 90, 1, 100)
      expect(positions1[0]?.angle).toBeCloseTo(90, 5)

      // At time 2 with 90 deg/s rotation, should be at 180 degrees
      const positions2 = calculateSpiralPositions(1, 90, 2, 100)
      expect(positions2[0]?.angle).toBeCloseTo(180, 5)
    })

    it('should spread bullets evenly based on baseSpread', () => {
      const positions = calculateSpiralPositions(4, 0, 0, 100, 360)

      // 4 bullets with 360 spread = 90 degrees apart
      expect(positions[0]?.angle).toBeCloseTo(0, 5)
      expect(positions[1]?.angle).toBeCloseTo(90, 5)
      expect(positions[2]?.angle).toBeCloseTo(180, 5)
      expect(positions[3]?.angle).toBeCloseTo(270, 5)
    })
  })

  describe('calculateRingPositions', () => {
    it('should return empty array for zero bullet count', () => {
      const positions = calculateRingPositions(0, 100)
      expect(positions).toEqual([])
    })

    it('should return empty array for zero radius', () => {
      const positions = calculateRingPositions(8, 0)
      expect(positions).toEqual([])
    })

    it('should return correct number of bullets', () => {
      const positions = calculateRingPositions(8, 100)
      expect(positions.length).toBe(8)
    })

    it('should create evenly spaced bullets in a ring', () => {
      const positions = calculateRingPositions(4, 100)

      expect(positions[0]?.angle).toBeCloseTo(0, 5)
      expect(positions[1]?.angle).toBeCloseTo(90, 5)
      expect(positions[2]?.angle).toBeCloseTo(180, 5)
      expect(positions[3]?.angle).toBeCloseTo(270, 5)
    })

    it('should respect start angle', () => {
      const positions = calculateRingPositions(4, 100, 45)

      expect(positions[0]?.angle).toBeCloseTo(45, 5)
      expect(positions[1]?.angle).toBeCloseTo(135, 5)
    })

    it('should place bullets at correct radius', () => {
      const positions = calculateRingPositions(1, 100, 0)

      // At angle 0, x should be radius and y should be 0
      expect(positions[0]?.x).toBeCloseTo(100, 5)
      expect(positions[0]?.y).toBeCloseTo(0, 5)
    })
  })

  describe('calculateAimedPositions', () => {
    it('should return empty array for zero bullet count', () => {
      const positions = calculateAimedPositions(0, 0, 0, 100, 0)
      expect(positions).toEqual([])
    })

    it('should return correct number of bullets', () => {
      const positions = calculateAimedPositions(5, 0, 0, 100, 0, 30, 100)
      expect(positions.length).toBe(5)
    })

    it('should aim directly at target with no spread', () => {
      // Emitter at origin, target at (100, 0) = 0 degrees
      const positions = calculateAimedPositions(1, 0, 0, 100, 0, 0, 100)
      expect(positions[0]?.angle).toBeCloseTo(0, 5)
    })

    it('should aim at correct angle based on target position', () => {
      // Target directly above (0, 100) = 90 degrees
      const positions = calculateAimedPositions(1, 0, 0, 0, 100, 0, 100)
      expect(positions[0]?.angle).toBeCloseTo(90, 5)

      // Target at (100, 100) = 45 degrees
      const positions2 = calculateAimedPositions(1, 0, 0, 100, 100, 0, 100)
      expect(positions2[0]?.angle).toBeCloseTo(45, 5)
    })

    it('should spread bullets around target angle', () => {
      // Emitter at origin, target at (100, 0) = 0 degrees, 60 degree spread
      const positions = calculateAimedPositions(3, 0, 0, 100, 0, 60, 100)

      // Bullets should be at -30, 0, +30 degrees (330, 0, 30)
      expect(positions.length).toBe(3)
      expect(positions[0]?.angle).toBeCloseTo(330, 5)
      expect(positions[1]?.angle).toBeCloseTo(0, 5)
      expect(positions[2]?.angle).toBeCloseTo(30, 5)
    })

    it('should handle emitter offset', () => {
      // Emitter at (50, 50), target at (150, 50) = 0 degrees from emitter
      const positions = calculateAimedPositions(1, 50, 50, 150, 50, 0, 100)
      expect(positions[0]?.angle).toBeCloseTo(0, 5)
    })
  })

  describe('BulletPosition interface', () => {
    it('should have x, y, and angle properties', () => {
      const positions = calculateRadialPositions(1, 0, 100)
      const pos = positions[0] as BulletPosition

      expect(typeof pos.x).toBe('number')
      expect(typeof pos.y).toBe('number')
      expect(typeof pos.angle).toBe('number')
    })
  })

  describe('Edge cases', () => {
    it('should handle very large bullet counts', () => {
      const positions = calculateRadialPositions(1000, 0, 100)
      expect(positions.length).toBe(1000)
    })

    it('should handle zero radius for radial', () => {
      const positions = calculateRadialPositions(4, 0, 0)

      // All bullets should be at origin (use toBeCloseTo for -0/+0)
      positions.forEach(p => {
        expect(p.x).toBeCloseTo(0, 10)
        expect(p.y).toBeCloseTo(0, 10)
      })
    })

    it('should handle angle wrapping past 360', () => {
      const positions = calculateRadialPositions(4, 350, 100)

      // First bullet at 350, should wrap correctly
      expect(positions[0]?.angle).toBeCloseTo(350, 5)
      expect(positions[1]?.angle).toBeCloseTo(80, 5) // 350 + 90 = 440 -> 80
    })

    it('should handle negative angles', () => {
      const positions = calculateRadialPositions(4, -90, 100)

      // -90 should normalize to 270
      expect(positions[0]?.angle).toBeCloseTo(270, 5)
    })
  })
})
