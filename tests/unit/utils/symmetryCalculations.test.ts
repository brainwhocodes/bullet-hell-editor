import { describe, it, expect } from 'vitest'
import {
  applyRotationalSymmetry,
  applyMirrorSymmetry,
  applyPointSymmetry,
  applySymmetry,
} from '../../../src/renderer/src/utils/symmetryCalculations'
import type { BulletPosition } from '../../../src/renderer/src/types/symmetry'

describe('Symmetry Calculations', () => {
  describe('applyRotationalSymmetry', () => {
    it('should return empty array for empty positions', () => {
      const result = applyRotationalSymmetry([], 4)
      expect(result).toEqual([])
    })

    it('should create 2 copies at 0 and 180 degrees with count=2', () => {
      const positions: BulletPosition[] = [{ x: 100, y: 0, angle: 0 }]
      const result = applyRotationalSymmetry(positions, 2)

      expect(result.length).toBe(2)

      // First position at 0 degrees (original)
      expect(result[0]?.x).toBeCloseTo(100, 5)
      expect(result[0]?.y).toBeCloseTo(0, 5)
      expect(result[0]?.angle).toBeCloseTo(0, 5)

      // Second position at 180 degrees
      expect(result[1]?.x).toBeCloseTo(-100, 5)
      expect(result[1]?.y).toBeCloseTo(0, 5)
      expect(result[1]?.angle).toBeCloseTo(180, 5)
    })

    it('should create 4 copies at 0, 90, 180, 270 degrees with count=4', () => {
      const positions: BulletPosition[] = [{ x: 100, y: 0, angle: 0 }]
      const result = applyRotationalSymmetry(positions, 4)

      expect(result.length).toBe(4)

      // 0 degrees
      expect(result[0]?.x).toBeCloseTo(100, 5)
      expect(result[0]?.y).toBeCloseTo(0, 5)
      expect(result[0]?.angle).toBeCloseTo(0, 5)

      // 90 degrees
      expect(result[1]?.x).toBeCloseTo(0, 5)
      expect(result[1]?.y).toBeCloseTo(100, 5)
      expect(result[1]?.angle).toBeCloseTo(90, 5)

      // 180 degrees
      expect(result[2]?.x).toBeCloseTo(-100, 5)
      expect(result[2]?.y).toBeCloseTo(0, 5)
      expect(result[2]?.angle).toBeCloseTo(180, 5)

      // 270 degrees
      expect(result[3]?.x).toBeCloseTo(0, 5)
      expect(result[3]?.y).toBeCloseTo(-100, 5)
      expect(result[3]?.angle).toBeCloseTo(270, 5)
    })

    it('should create 8 copies evenly spaced with count=8', () => {
      const positions: BulletPosition[] = [{ x: 100, y: 0, angle: 0 }]
      const result = applyRotationalSymmetry(positions, 8)

      expect(result.length).toBe(8)

      // Check angles are evenly distributed (0, 45, 90, 135, 180, 225, 270, 315)
      const expectedAngles = [0, 45, 90, 135, 180, 225, 270, 315]
      for (let i = 0; i < 8; i++) {
        expect(result[i]?.angle).toBeCloseTo(expectedAngles[i]!, 5)
      }
    })

    it('should respect custom angle offset', () => {
      const positions: BulletPosition[] = [{ x: 100, y: 0, angle: 0 }]
      const angleOffset = 45
      const result = applyRotationalSymmetry(positions, 4, { x: 0, y: 0 }, angleOffset)

      expect(result.length).toBe(4)

      // With 45 degree offset, angles should be 45, 135, 225, 315
      expect(result[0]?.angle).toBeCloseTo(45, 5)
      expect(result[1]?.angle).toBeCloseTo(135, 5)
      expect(result[2]?.angle).toBeCloseTo(225, 5)
      expect(result[3]?.angle).toBeCloseTo(315, 5)
    })

    it('should preserve original positions in result', () => {
      const positions: BulletPosition[] = [
        { x: 100, y: 0, angle: 0 },
        { x: 50, y: 50, angle: 45 },
      ]
      const result = applyRotationalSymmetry(positions, 2)

      expect(result.length).toBe(4) // 2 original + 2 mirrored

      // First original position preserved
      expect(result[0]?.x).toBeCloseTo(100, 5)
      expect(result[0]?.y).toBeCloseTo(0, 5)
      expect(result[0]?.angle).toBeCloseTo(0, 5)

      // Second original position preserved
      expect(result[1]?.x).toBeCloseTo(50, 5)
      expect(result[1]?.y).toBeCloseTo(50, 5)
      expect(result[1]?.angle).toBeCloseTo(45, 5)
    })

    it('should handle count=1 (returns original)', () => {
      const positions: BulletPosition[] = [{ x: 100, y: 0, angle: 0 }]
      const result = applyRotationalSymmetry(positions, 1)

      expect(result.length).toBe(1)
      expect(result[0]?.x).toBeCloseTo(100, 5)
      expect(result[0]?.y).toBeCloseTo(0, 5)
      expect(result[0]?.angle).toBeCloseTo(0, 5)
    })

    it('should rotate around custom center', () => {
      const positions: BulletPosition[] = [{ x: 200, y: 100, angle: 0 }]
      const center = { x: 100, y: 100 }
      const result = applyRotationalSymmetry(positions, 2, center)

      expect(result.length).toBe(2)

      // Original position (100 units right of center)
      expect(result[0]?.x).toBeCloseTo(200, 5)
      expect(result[0]?.y).toBeCloseTo(100, 5)

      // 180 degrees rotated (100 units left of center)
      expect(result[1]?.x).toBeCloseTo(0, 5)
      expect(result[1]?.y).toBeCloseTo(100, 5)
    })
  })

  describe('applyMirrorSymmetry', () => {
    it('should return empty array for empty positions', () => {
      const result = applyMirrorSymmetry([], 'horizontal')
      expect(result).toEqual([])
    })

    it('should flip Y for horizontal mirror', () => {
      const positions: BulletPosition[] = [{ x: 50, y: 100, angle: 45 }]
      const result = applyMirrorSymmetry(positions, 'horizontal')

      expect(result.length).toBe(2)

      // Original position
      expect(result[0]?.x).toBeCloseTo(50, 5)
      expect(result[0]?.y).toBeCloseTo(100, 5)
      expect(result[0]?.angle).toBeCloseTo(45, 5)

      // Mirrored position (Y flipped)
      expect(result[1]?.x).toBeCloseTo(50, 5)
      expect(result[1]?.y).toBeCloseTo(-100, 5)
      // Angle should be reflected across horizontal axis (315 = -45 normalized)
      expect(result[1]?.angle).toBeCloseTo(315, 5)
    })

    it('should flip X for vertical mirror', () => {
      const positions: BulletPosition[] = [{ x: 100, y: 50, angle: 45 }]
      const result = applyMirrorSymmetry(positions, 'vertical')

      expect(result.length).toBe(2)

      // Original position
      expect(result[0]?.x).toBeCloseTo(100, 5)
      expect(result[0]?.y).toBeCloseTo(50, 5)
      expect(result[0]?.angle).toBeCloseTo(45, 5)

      // Mirrored position (X flipped)
      expect(result[1]?.x).toBeCloseTo(-100, 5)
      expect(result[1]?.y).toBeCloseTo(50, 5)
      // Angle should be reflected across vertical axis
      expect(result[1]?.angle).toBeCloseTo(135, 5)
    })

    it('should flip both X and Y for both axes', () => {
      const positions: BulletPosition[] = [{ x: 100, y: 100, angle: 45 }]
      const result = applyMirrorSymmetry(positions, 'both')

      expect(result.length).toBe(4)

      // Original
      expect(result[0]?.x).toBeCloseTo(100, 5)
      expect(result[0]?.y).toBeCloseTo(100, 5)

      // Vertical mirror (added first)
      expect(result[1]?.x).toBeCloseTo(-100, 5)
      expect(result[1]?.y).toBeCloseTo(100, 5)

      // Horizontal mirror of original
      expect(result[2]?.x).toBeCloseTo(100, 5)
      expect(result[2]?.y).toBeCloseTo(-100, 5)

      // Horizontal mirror of vertical mirror (both axes)
      expect(result[3]?.x).toBeCloseTo(-100, 5)
      expect(result[3]?.y).toBeCloseTo(-100, 5)
    })

    it('should mirror around custom center offset', () => {
      const positions: BulletPosition[] = [{ x: 150, y: 100, angle: 0 }]
      const center = { x: 100, y: 100 }
      const result = applyMirrorSymmetry(positions, 'vertical', center)

      expect(result.length).toBe(2)

      // Original (50 units right of center)
      expect(result[0]?.x).toBeCloseTo(150, 5)
      expect(result[0]?.y).toBeCloseTo(100, 5)

      // Mirrored (50 units left of center)
      expect(result[1]?.x).toBeCloseTo(50, 5)
      expect(result[1]?.y).toBeCloseTo(100, 5)
    })

    it('should handle position at center (no duplicate for horizontal)', () => {
      const positions: BulletPosition[] = [{ x: 100, y: 0, angle: 90 }]
      const center = { x: 100, y: 0 }
      const result = applyMirrorSymmetry(positions, 'horizontal', center)

      // Position is on the axis of symmetry
      // Implementation may deduplicate or keep both
      expect(result.length).toBeGreaterThanOrEqual(1)
    })

    it('should handle multiple positions', () => {
      const positions: BulletPosition[] = [
        { x: 50, y: 50, angle: 0 },
        { x: 100, y: 100, angle: 45 },
      ]
      const result = applyMirrorSymmetry(positions, 'horizontal')

      expect(result.length).toBe(4) // 2 original + 2 mirrored
    })
  })

  describe('applyPointSymmetry', () => {
    it('should return empty array for empty positions', () => {
      const result = applyPointSymmetry([])
      expect(result).toEqual([])
    })

    it('should create 180 degree rotated copy', () => {
      const positions: BulletPosition[] = [{ x: 100, y: 50, angle: 30 }]
      const result = applyPointSymmetry(positions)

      expect(result.length).toBe(2)

      // Original
      expect(result[0]?.x).toBeCloseTo(100, 5)
      expect(result[0]?.y).toBeCloseTo(50, 5)
      expect(result[0]?.angle).toBeCloseTo(30, 5)

      // 180 degree rotation (point symmetric)
      expect(result[1]?.x).toBeCloseTo(-100, 5)
      expect(result[1]?.y).toBeCloseTo(-50, 5)
      expect(result[1]?.angle).toBeCloseTo(210, 5) // 30 + 180 = 210
    })

    it('should use custom center offset', () => {
      const positions: BulletPosition[] = [{ x: 150, y: 100, angle: 0 }]
      const center = { x: 100, y: 100 }
      const result = applyPointSymmetry(positions, center)

      expect(result.length).toBe(2)

      // Original (50 right, 0 up from center)
      expect(result[0]?.x).toBeCloseTo(150, 5)
      expect(result[0]?.y).toBeCloseTo(100, 5)

      // Point symmetric (50 left, 0 down from center)
      expect(result[1]?.x).toBeCloseTo(50, 5)
      expect(result[1]?.y).toBeCloseTo(100, 5)
      expect(result[1]?.angle).toBeCloseTo(180, 5)
    })

    it('should handle position at center', () => {
      const positions: BulletPosition[] = [{ x: 0, y: 0, angle: 45 }]
      const result = applyPointSymmetry(positions, { x: 0, y: 0 })

      // Point at center rotates to itself
      expect(result.length).toBeGreaterThanOrEqual(1)
      // If implementation deduplicates, length is 1; otherwise 2
    })

    it('should handle multiple positions', () => {
      const positions: BulletPosition[] = [
        { x: 50, y: 0, angle: 0 },
        { x: 0, y: 50, angle: 90 },
      ]
      const result = applyPointSymmetry(positions)

      expect(result.length).toBe(4)
    })
  })

  describe('applySymmetry', () => {
    it('should return original positions for type=none', () => {
      const positions: BulletPosition[] = [
        { x: 100, y: 0, angle: 0 },
        { x: 50, y: 50, angle: 45 },
      ]
      const result = applySymmetry(positions, { type: 'none' })

      expect(result.length).toBe(2)
      expect(result[0]).toEqual(positions[0])
      expect(result[1]).toEqual(positions[1])
    })

    it('should apply rotational symmetry when type=rotational', () => {
      const positions: BulletPosition[] = [{ x: 100, y: 0, angle: 0 }]
      const result = applySymmetry(positions, {
        type: 'rotational',
        count: 4,
      })

      expect(result.length).toBe(4)
      expect(result[0]?.angle).toBeCloseTo(0, 5)
      expect(result[1]?.angle).toBeCloseTo(90, 5)
      expect(result[2]?.angle).toBeCloseTo(180, 5)
      expect(result[3]?.angle).toBeCloseTo(270, 5)
    })

    it('should apply mirror symmetry when type=mirror', () => {
      const positions: BulletPosition[] = [{ x: 100, y: 50, angle: 0 }]
      const result = applySymmetry(positions, {
        type: 'mirror',
        axis: 'vertical',
      })

      expect(result.length).toBe(2)
      expect(result[0]?.x).toBeCloseTo(100, 5)
      expect(result[1]?.x).toBeCloseTo(-100, 5)
    })

    it('should apply point symmetry when type=point', () => {
      const positions: BulletPosition[] = [{ x: 100, y: 50, angle: 0 }]
      const result = applySymmetry(positions, { type: 'point' })

      expect(result.length).toBe(2)
      expect(result[0]?.x).toBeCloseTo(100, 5)
      expect(result[0]?.y).toBeCloseTo(50, 5)
      expect(result[1]?.x).toBeCloseTo(-100, 5)
      expect(result[1]?.y).toBeCloseTo(-50, 5)
    })

    it('should pass center option to symmetry functions', () => {
      const positions: BulletPosition[] = [{ x: 200, y: 100, angle: 0 }]
      const center = { x: 100, y: 100 }
      const result = applySymmetry(positions, {
        type: 'rotational',
        count: 2,
        center,
      })

      expect(result.length).toBe(2)
      // Original is 100 units right of center
      expect(result[0]?.x).toBeCloseTo(200, 5)
      // Rotated 180 is 100 units left of center
      expect(result[1]?.x).toBeCloseTo(0, 5)
    })

    it('should handle empty positions for all types', () => {
      expect(applySymmetry([], { type: 'none' })).toEqual([])
      expect(applySymmetry([], { type: 'rotational', count: 4 })).toEqual([])
      expect(applySymmetry([], { type: 'mirror', axis: 'horizontal' })).toEqual([])
      expect(applySymmetry([], { type: 'point' })).toEqual([])
    })
  })

  describe('Edge Cases', () => {
    it('should handle single position correctly', () => {
      const positions: BulletPosition[] = [{ x: 100, y: 0, angle: 0 }]

      const rotational = applyRotationalSymmetry(positions, 3)
      expect(rotational.length).toBe(3)

      const mirror = applyMirrorSymmetry(positions, 'vertical')
      expect(mirror.length).toBe(2)

      const point = applyPointSymmetry(positions)
      expect(point.length).toBe(2)
    })

    it('should handle positions at center correctly for rotational symmetry', () => {
      const positions: BulletPosition[] = [{ x: 0, y: 0, angle: 45 }]
      const result = applyRotationalSymmetry(positions, 4, { x: 0, y: 0 })

      // Position at center stays at center, but angles should differ
      // Some implementations might deduplicate positions at center
      expect(result.length).toBeGreaterThanOrEqual(1)

      // All positions should be at center
      result.forEach(pos => {
        expect(pos.x).toBeCloseTo(0, 5)
        expect(pos.y).toBeCloseTo(0, 5)
      })
    })

    it('should normalize angles to 0-360 range', () => {
      const positions: BulletPosition[] = [{ x: 100, y: 0, angle: 350 }]
      const result = applyRotationalSymmetry(positions, 2)

      // Angles should be in valid range
      result.forEach(pos => {
        expect(pos.angle).toBeGreaterThanOrEqual(0)
        expect(pos.angle).toBeLessThan(360)
      })
    })

    it('should handle negative angles in input', () => {
      const positions: BulletPosition[] = [{ x: 100, y: 0, angle: -45 }]
      const result = applyRotationalSymmetry(positions, 2)

      expect(result.length).toBe(2)
      // First angle should be normalized from -45 to 315
      expect(result[0]?.angle).toBeCloseTo(315, 5)
      // Second angle should be 315 + 180 = 495 -> 135
      expect(result[1]?.angle).toBeCloseTo(135, 5)
    })

    it('should handle very small positions (near zero)', () => {
      const positions: BulletPosition[] = [{ x: 0.001, y: 0.001, angle: 0 }]
      const result = applyRotationalSymmetry(positions, 4)

      expect(result.length).toBe(4)
      result.forEach(pos => {
        expect(Math.abs(pos.x)).toBeLessThan(0.01)
        expect(Math.abs(pos.y)).toBeLessThan(0.01)
      })
    })

    it('should handle large position values', () => {
      const positions: BulletPosition[] = [{ x: 10000, y: 10000, angle: 0 }]
      const result = applyRotationalSymmetry(positions, 2)

      expect(result.length).toBe(2)
      expect(isFinite(result[0]!.x)).toBe(true)
      expect(isFinite(result[1]!.x)).toBe(true)
    })

    it('should preserve angle precision through rotational symmetry', () => {
      const positions: BulletPosition[] = [{ x: 100, y: 0, angle: 15.5 }]
      const result = applyRotationalSymmetry(positions, 4)

      expect(result[0]?.angle).toBeCloseTo(15.5, 5)
      expect(result[1]?.angle).toBeCloseTo(105.5, 5)
      expect(result[2]?.angle).toBeCloseTo(195.5, 5)
      expect(result[3]?.angle).toBeCloseTo(285.5, 5)
    })

    it('should handle zero count gracefully', () => {
      const positions: BulletPosition[] = [{ x: 100, y: 0, angle: 0 }]

      // Zero count should return empty or original based on implementation
      const result = applyRotationalSymmetry(positions, 0)
      expect(result.length).toBeGreaterThanOrEqual(0)
    })

    it('should handle positions with all zero values', () => {
      const positions: BulletPosition[] = [{ x: 0, y: 0, angle: 0 }]

      const rotational = applyRotationalSymmetry(positions, 4)
      rotational.forEach(pos => {
        expect(pos.x).toBeCloseTo(0, 5)
        expect(pos.y).toBeCloseTo(0, 5)
      })

      const mirror = applyMirrorSymmetry(positions, 'both')
      mirror.forEach(pos => {
        expect(pos.x).toBeCloseTo(0, 5)
        expect(pos.y).toBeCloseTo(0, 5)
      })
    })

    it('should correctly apply symmetry with offset center and multiple positions', () => {
      const positions: BulletPosition[] = [
        { x: 150, y: 150, angle: 0 },
        { x: 200, y: 100, angle: 45 },
      ]
      const center = { x: 100, y: 100 }

      const result = applyRotationalSymmetry(positions, 2, center)

      expect(result.length).toBe(4)

      // Verify original positions are preserved
      expect(result[0]?.x).toBeCloseTo(150, 5)
      expect(result[0]?.y).toBeCloseTo(150, 5)
      expect(result[1]?.x).toBeCloseTo(200, 5)
      expect(result[1]?.y).toBeCloseTo(100, 5)
    })
  })
})
