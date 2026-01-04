import { describe, it, expect } from 'vitest'
import {
  calculateLinearMotion,
  calculateCurvedMotion,
  calculateHomingMotion,
  calculateWaveMotion,
  calculateSpiralMotion,
  applySpeedCurve,
  cubicBezierInterpolate,
  type Vector2D,
} from '../../../src/renderer/src/utils/motionCalculations'

describe('Motion Calculations', () => {
  describe('Linear Motion', () => {
    it('should return correct position for given speed and time', () => {
      const startPosition: Vector2D = { x: 0, y: 0 }
      const direction = 0 // Moving right (0 degrees)
      const speed = 100
      const time = 1

      const result = calculateLinearMotion(startPosition, direction, speed, time)

      expect(result.x).toBeCloseTo(100, 5)
      expect(result.y).toBeCloseTo(0, 5)
    })

    it('should handle zero speed', () => {
      const startPosition: Vector2D = { x: 50, y: 50 }
      const direction = 45
      const speed = 0
      const time = 10

      const result = calculateLinearMotion(startPosition, direction, speed, time)

      expect(result.x).toBeCloseTo(50, 5)
      expect(result.y).toBeCloseTo(50, 5)
    })

    it('should work with different directions', () => {
      const startPosition: Vector2D = { x: 0, y: 0 }
      const speed = 100
      const time = 1

      // Moving up (90 degrees)
      const resultUp = calculateLinearMotion(startPosition, 90, speed, time)
      expect(resultUp.x).toBeCloseTo(0, 5)
      expect(resultUp.y).toBeCloseTo(100, 5)

      // Moving left (180 degrees)
      const resultLeft = calculateLinearMotion(startPosition, 180, speed, time)
      expect(resultLeft.x).toBeCloseTo(-100, 5)
      expect(resultLeft.y).toBeCloseTo(0, 5)

      // Moving down (270 degrees)
      const resultDown = calculateLinearMotion(startPosition, 270, speed, time)
      expect(resultDown.x).toBeCloseTo(0, 5)
      expect(resultDown.y).toBeCloseTo(-100, 5)

      // Moving diagonally (45 degrees)
      const resultDiagonal = calculateLinearMotion(startPosition, 45, speed, time)
      const expected = 100 * Math.cos(Math.PI / 4)
      expect(resultDiagonal.x).toBeCloseTo(expected, 5)
      expect(resultDiagonal.y).toBeCloseTo(expected, 5)
    })
  })

  describe('Curved Motion', () => {
    it('should return correct position with positive curvature (curves left)', () => {
      const startPosition: Vector2D = { x: 0, y: 0 }
      const direction = 0 // Starting direction: right
      const speed = 100
      const curvature = 90 // Degrees per second
      const time = 1

      const result = calculateCurvedMotion(startPosition, direction, speed, curvature, time)

      // After 1 second with 90 deg/s curvature, bullet should have curved left
      // The y position should be positive (curved upward from rightward motion)
      expect(result.y).toBeGreaterThan(0)
    })

    it('should return correct position with negative curvature (curves right)', () => {
      const startPosition: Vector2D = { x: 0, y: 0 }
      const direction = 0 // Starting direction: right
      const speed = 100
      const curvature = -90 // Negative = curves right
      const time = 1

      const result = calculateCurvedMotion(startPosition, direction, speed, curvature, time)

      // After curving right, the y position should be negative
      expect(result.y).toBeLessThan(0)
    })

    it('should equal linear motion when curvature is zero', () => {
      const startPosition: Vector2D = { x: 0, y: 0 }
      const direction = 45
      const speed = 100
      const time = 1

      const linearResult = calculateLinearMotion(startPosition, direction, speed, time)
      const curvedResult = calculateCurvedMotion(startPosition, direction, speed, 0, time)

      expect(curvedResult.x).toBeCloseTo(linearResult.x, 5)
      expect(curvedResult.y).toBeCloseTo(linearResult.y, 5)
    })
  })

  describe('Homing Motion', () => {
    it('should move toward target', () => {
      const startPosition: Vector2D = { x: 0, y: 0 }
      const target: Vector2D = { x: 100, y: 0 }
      const currentDirection = 90 // Facing up, target is to the right
      const speed = 50
      const homingStrength = 1.0
      const time = 1

      const result = calculateHomingMotion(
        startPosition,
        currentDirection,
        speed,
        target,
        homingStrength,
        time
      )

      // Should have moved closer to target (x should be positive)
      expect(result.position.x).toBeGreaterThan(0)
      // Direction should have rotated toward target (closer to 0)
      expect(Math.abs(result.direction)).toBeLessThan(90)
    })

    it('should respect homing strength', () => {
      const startPosition: Vector2D = { x: 0, y: 0 }
      const target: Vector2D = { x: 100, y: 0 }
      const currentDirection = 90 // Facing up
      const speed = 50
      const time = 1

      const weakHoming = calculateHomingMotion(
        startPosition,
        currentDirection,
        speed,
        target,
        0.1,
        time
      )
      const strongHoming = calculateHomingMotion(
        startPosition,
        currentDirection,
        speed,
        target,
        1.0,
        time
      )

      // Strong homing should rotate more toward target
      const weakAngleDiff = Math.abs(weakHoming.direction - 0)
      const strongAngleDiff = Math.abs(strongHoming.direction - 0)
      expect(strongAngleDiff).toBeLessThan(weakAngleDiff)
    })

    it('should not overshoot target', () => {
      const startPosition: Vector2D = { x: 0, y: 0 }
      const target: Vector2D = { x: 10, y: 0 } // Very close target
      const currentDirection = 0 // Already facing target
      const speed = 100 // High speed
      const homingStrength = 1.0
      const time = 1

      const result = calculateHomingMotion(
        startPosition,
        currentDirection,
        speed,
        target,
        homingStrength,
        time
      )

      // Should not go past the target
      expect(result.position.x).toBeLessThanOrEqual(target.x)
    })
  })

  describe('Wave Motion', () => {
    it('should create sinusoidal pattern', () => {
      const startPosition: Vector2D = { x: 0, y: 0 }
      const direction = 0
      const speed = 100
      const amplitude = 50
      const frequency = 1
      const time1 = 0.25
      const time2 = 0.75

      const result1 = calculateWaveMotion(startPosition, direction, speed, amplitude, frequency, time1)
      const result2 = calculateWaveMotion(startPosition, direction, speed, amplitude, frequency, time2)

      // At quarter and three-quarter cycle, wave should be at opposite extremes
      // One should be positive, other negative (or at least different signs)
      expect(Math.sign(result1.y)).not.toBe(Math.sign(result2.y))
    })

    it('should have correct amplitude', () => {
      const startPosition: Vector2D = { x: 0, y: 0 }
      const direction = 0 // Moving right
      const speed = 100
      const amplitude = 50
      const frequency = 1

      // At peak of wave (t = 0.25 for sin wave that starts at 0)
      const resultPeak = calculateWaveMotion(startPosition, direction, speed, amplitude, frequency, 0.25)

      // The perpendicular displacement should be close to amplitude
      expect(Math.abs(resultPeak.y)).toBeCloseTo(amplitude, 1)
    })

    it('should have correct frequency', () => {
      const startPosition: Vector2D = { x: 0, y: 0 }
      const direction = 0
      const speed = 100
      const amplitude = 50
      const frequency = 2 // Two complete waves per second

      // After half a second with frequency 2, should complete one full cycle
      const resultStart = calculateWaveMotion(startPosition, direction, speed, amplitude, frequency, 0)
      const resultFullCycle = calculateWaveMotion(startPosition, direction, speed, amplitude, frequency, 0.5)

      // Both should be at roughly the same wave phase position
      expect(resultFullCycle.y).toBeCloseTo(resultStart.y, 1)
    })
  })

  describe('Spiral Motion', () => {
    it('should expand outward with positive expansion', () => {
      const startPosition: Vector2D = { x: 100, y: 100 }
      const initialRadius = 10
      const rotationSpeed = 180 // degrees per second
      const expansion = 20 // radius increases by 20 units per second

      const result1 = calculateSpiralMotion(startPosition, initialRadius, rotationSpeed, expansion, 0)
      const result2 = calculateSpiralMotion(startPosition, initialRadius, rotationSpeed, expansion, 1)

      const distance1 = Math.sqrt(
        Math.pow(result1.x - startPosition.x, 2) +
        Math.pow(result1.y - startPosition.y, 2)
      )
      const distance2 = Math.sqrt(
        Math.pow(result2.x - startPosition.x, 2) +
        Math.pow(result2.y - startPosition.y, 2)
      )

      expect(distance2).toBeGreaterThan(distance1)
    })

    it('should contract with negative expansion', () => {
      const startPosition: Vector2D = { x: 100, y: 100 }
      const initialRadius = 50
      const rotationSpeed = 180
      const expansion = -20 // radius decreases by 20 units per second

      const result1 = calculateSpiralMotion(startPosition, initialRadius, rotationSpeed, expansion, 0)
      const result2 = calculateSpiralMotion(startPosition, initialRadius, rotationSpeed, expansion, 1)

      const distance1 = Math.sqrt(
        Math.pow(result1.x - startPosition.x, 2) +
        Math.pow(result1.y - startPosition.y, 2)
      )
      const distance2 = Math.sqrt(
        Math.pow(result2.x - startPosition.x, 2) +
        Math.pow(result2.y - startPosition.y, 2)
      )

      expect(distance2).toBeLessThan(distance1)
    })

    it('should rotate at correct speed', () => {
      const startPosition: Vector2D = { x: 0, y: 0 }
      const initialRadius = 100
      const rotationSpeed = 90 // 90 degrees per second
      const expansion = 0

      const result0 = calculateSpiralMotion(startPosition, initialRadius, rotationSpeed, expansion, 0)
      const result1 = calculateSpiralMotion(startPosition, initialRadius, rotationSpeed, expansion, 1)
      const result2 = calculateSpiralMotion(startPosition, initialRadius, rotationSpeed, expansion, 2)

      // At t=0, angle = 0, so position is (100, 0)
      expect(result0.x).toBeCloseTo(100, 5)
      expect(result0.y).toBeCloseTo(0, 5)

      // At t=1, angle = 90, so position is (0, 100)
      expect(result1.x).toBeCloseTo(0, 5)
      expect(result1.y).toBeCloseTo(100, 5)

      // At t=2, angle = 180, so position is (-100, 0)
      expect(result2.x).toBeCloseTo(-100, 5)
      expect(result2.y).toBeCloseTo(0, 5)
    })
  })

  describe('Speed Curves', () => {
    it('should return same speed for constant curve', () => {
      const baseSpeed = 100
      const time1 = 0.25
      const time2 = 0.5
      const time3 = 0.75

      const speed1 = applySpeedCurve(baseSpeed, 'constant', time1, 1)
      const speed2 = applySpeedCurve(baseSpeed, 'constant', time2, 1)
      const speed3 = applySpeedCurve(baseSpeed, 'constant', time3, 1)

      expect(speed1).toBeCloseTo(baseSpeed, 5)
      expect(speed2).toBeCloseTo(baseSpeed, 5)
      expect(speed3).toBeCloseTo(baseSpeed, 5)
    })

    it('should increase speed over time for accelerating curve', () => {
      const baseSpeed = 100
      const duration = 1

      const speedStart = applySpeedCurve(baseSpeed, 'accelerating', 0, duration)
      const speedMid = applySpeedCurve(baseSpeed, 'accelerating', 0.5, duration)
      const speedEnd = applySpeedCurve(baseSpeed, 'accelerating', 1, duration)

      expect(speedMid).toBeGreaterThan(speedStart)
      expect(speedEnd).toBeGreaterThan(speedMid)
    })

    it('should decrease speed over time for decelerating curve', () => {
      const baseSpeed = 100
      const duration = 1

      const speedStart = applySpeedCurve(baseSpeed, 'decelerating', 0, duration)
      const speedMid = applySpeedCurve(baseSpeed, 'decelerating', 0.5, duration)
      const speedEnd = applySpeedCurve(baseSpeed, 'decelerating', 1, duration)

      expect(speedMid).toBeLessThan(speedStart)
      expect(speedEnd).toBeLessThan(speedMid)
    })

    it('should have correct shape for ease functions', () => {
      const baseSpeed = 100
      const duration = 1

      // Ease-in should start slow and end fast
      const easeInStart = applySpeedCurve(baseSpeed, 'ease-in', 0.1, duration)
      const easeInEnd = applySpeedCurve(baseSpeed, 'ease-in', 0.9, duration)
      expect(easeInEnd).toBeGreaterThan(easeInStart)

      // Ease-out should start fast and end slow
      const easeOutStart = applySpeedCurve(baseSpeed, 'ease-out', 0.1, duration)
      const easeOutEnd = applySpeedCurve(baseSpeed, 'ease-out', 0.9, duration)
      expect(easeOutStart).toBeGreaterThan(easeOutEnd)

      // Ease-in-out should be symmetric around the middle
      const easeInOutQuarter = applySpeedCurve(baseSpeed, 'ease-in-out', 0.25, duration)
      const easeInOutThreeQuarter = applySpeedCurve(baseSpeed, 'ease-in-out', 0.75, duration)
      // Both should be similar distances from the middle speed
      const midSpeed = applySpeedCurve(baseSpeed, 'ease-in-out', 0.5, duration)
      const diffQuarter = Math.abs(easeInOutQuarter - midSpeed)
      const diffThreeQuarter = Math.abs(easeInOutThreeQuarter - midSpeed)
      expect(diffQuarter).toBeCloseTo(diffThreeQuarter, 1)
    })
  })

  describe('Bezier Interpolation', () => {
    it('should return p0 at t=0', () => {
      const p0: Vector2D = { x: 0, y: 0 }
      const p1: Vector2D = { x: 10, y: 50 }
      const p2: Vector2D = { x: 90, y: 50 }
      const p3: Vector2D = { x: 100, y: 100 }

      const result = cubicBezierInterpolate(p0, p1, p2, p3, 0)

      expect(result.x).toBeCloseTo(p0.x, 5)
      expect(result.y).toBeCloseTo(p0.y, 5)
    })

    it('should return p3 at t=1', () => {
      const p0: Vector2D = { x: 0, y: 0 }
      const p1: Vector2D = { x: 10, y: 50 }
      const p2: Vector2D = { x: 90, y: 50 }
      const p3: Vector2D = { x: 100, y: 100 }

      const result = cubicBezierInterpolate(p0, p1, p2, p3, 1)

      expect(result.x).toBeCloseTo(p3.x, 5)
      expect(result.y).toBeCloseTo(p3.y, 5)
    })

    it('should return midpoint approximately at t=0.5', () => {
      // For a symmetric bezier curve, t=0.5 should be roughly in the middle
      const p0: Vector2D = { x: 0, y: 0 }
      const p1: Vector2D = { x: 0, y: 50 }
      const p2: Vector2D = { x: 100, y: 50 }
      const p3: Vector2D = { x: 100, y: 100 }

      const result = cubicBezierInterpolate(p0, p1, p2, p3, 0.5)

      // For this symmetric curve, midpoint should be around (50, 50)
      expect(result.x).toBeCloseTo(50, 0)
      expect(result.y).toBeCloseTo(50, 0)
    })

    it('should interpolate smoothly between control points', () => {
      const p0: Vector2D = { x: 0, y: 0 }
      const p1: Vector2D = { x: 25, y: 0 }
      const p2: Vector2D = { x: 75, y: 100 }
      const p3: Vector2D = { x: 100, y: 100 }

      const result25 = cubicBezierInterpolate(p0, p1, p2, p3, 0.25)
      const result50 = cubicBezierInterpolate(p0, p1, p2, p3, 0.5)
      const result75 = cubicBezierInterpolate(p0, p1, p2, p3, 0.75)

      // X should increase monotonically
      expect(result25.x).toBeLessThan(result50.x)
      expect(result50.x).toBeLessThan(result75.x)

      // Y should also increase
      expect(result25.y).toBeLessThan(result50.y)
      expect(result50.y).toBeLessThan(result75.y)
    })
  })

  describe('Edge Cases', () => {
    it('should handle negative time gracefully', () => {
      const startPosition: Vector2D = { x: 0, y: 0 }
      const direction = 0
      const speed = 100

      const result = calculateLinearMotion(startPosition, direction, speed, -1)

      // Should move backward
      expect(result.x).toBeCloseTo(-100, 5)
    })

    it('should handle very large values', () => {
      const startPosition: Vector2D = { x: 0, y: 0 }
      const direction = 0
      const speed = 1000000
      const time = 1000

      const result = calculateLinearMotion(startPosition, direction, speed, time)

      expect(result.x).toBeCloseTo(1000000000, -5)
      expect(isFinite(result.x)).toBe(true)
    })

    it('should handle very small values', () => {
      const startPosition: Vector2D = { x: 0, y: 0 }
      const direction = 0
      const speed = 0.0001
      const time = 0.0001

      const result = calculateLinearMotion(startPosition, direction, speed, time)

      expect(result.x).toBeCloseTo(0.00000001, 10)
      expect(isFinite(result.x)).toBe(true)
    })

    it('should handle angle wraparound correctly', () => {
      const startPosition: Vector2D = { x: 0, y: 0 }
      const speed = 100
      const time = 1

      // 360 degrees should equal 0 degrees
      const result0 = calculateLinearMotion(startPosition, 0, speed, time)
      const result360 = calculateLinearMotion(startPosition, 360, speed, time)

      expect(result360.x).toBeCloseTo(result0.x, 5)
      expect(result360.y).toBeCloseTo(result0.y, 5)

      // -90 degrees should equal 270 degrees
      const resultNeg90 = calculateLinearMotion(startPosition, -90, speed, time)
      const result270 = calculateLinearMotion(startPosition, 270, speed, time)

      expect(resultNeg90.x).toBeCloseTo(result270.x, 5)
      expect(resultNeg90.y).toBeCloseTo(result270.y, 5)
    })
  })
})
