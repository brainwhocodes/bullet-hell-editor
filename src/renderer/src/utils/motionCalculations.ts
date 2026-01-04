/**
 * Utility functions for calculating bullet motion and position.
 *
 * @module utils/motionCalculations
 */

import type { SpeedCurve } from '../types/motion';

/**
 * Represents a 2D vector/position.
 */
export interface Vector2D {
  x: number;
  y: number;
}

/**
 * Result of homing motion calculation.
 */
export interface HomingResult {
  position: Vector2D;
  direction: number;
}

/**
 * Converts degrees to radians.
 */
function degreesToRadians(degrees: number): number {
  return (degrees * Math.PI) / 180;
}

/**
 * Converts radians to degrees.
 */
function radiansToDegrees(radians: number): number {
  return (radians * 180) / Math.PI;
}

/**
 * Normalizes an angle to the range [0, 360).
 */
function normalizeAngle(degrees: number): number {
  let angle = degrees % 360;
  if (angle < 0) angle += 360;
  return angle;
}

/**
 * Calculates the position for linear motion.
 *
 * Linear motion moves in a straight line at a constant direction.
 *
 * @param startPosition - The starting position
 * @param direction - The direction in degrees (0 = right, 90 = up)
 * @param speed - The speed in pixels per second
 * @param time - The elapsed time in seconds
 * @returns The calculated position
 *
 * @example
 * const pos = calculateLinearMotion(
 *   { x: 0, y: 0 },
 *   0,
 *   100,
 *   1.5
 * );
 * // Returns { x: 150, y: 0 }
 */
export function calculateLinearMotion(
  startPosition: Vector2D,
  direction: number,
  speed: number,
  time: number
): Vector2D {
  const radians = degreesToRadians(direction);
  return {
    x: startPosition.x + Math.cos(radians) * speed * time,
    y: startPosition.y + Math.sin(radians) * speed * time,
  };
}

/**
 * Calculates the position for curved motion.
 *
 * Curved motion follows an arc by continuously rotating the direction.
 *
 * @param startPosition - The starting position
 * @param direction - The initial direction in degrees
 * @param speed - The speed in pixels per second
 * @param curvature - The curvature in degrees per second (positive = curves left/counterclockwise)
 * @param time - The elapsed time in seconds
 * @returns The calculated position
 *
 * @example
 * const pos = calculateCurvedMotion(
 *   { x: 0, y: 0 },
 *   0,
 *   100,
 *   90,
 *   1.0
 * );
 * // Returns position along a curved path
 */
export function calculateCurvedMotion(
  startPosition: Vector2D,
  direction: number,
  speed: number,
  curvature: number,
  time: number
): Vector2D {
  // If no curvature, use linear motion
  if (Math.abs(curvature) < 0.0001) {
    return calculateLinearMotion(startPosition, direction, speed, time);
  }

  const curvatureRadians = degreesToRadians(curvature);
  const directionRadians = degreesToRadians(direction);

  // Calculate the radius of the circular path
  const radius = speed / Math.abs(curvatureRadians);

  // Calculate the center of the circular path
  // The center is perpendicular to the initial direction
  const perpAngle = directionRadians + (curvature > 0 ? Math.PI / 2 : -Math.PI / 2);
  const centerX = startPosition.x + Math.cos(perpAngle) * radius;
  const centerY = startPosition.y + Math.sin(perpAngle) * radius;

  // Calculate the angle traveled along the arc
  const angleFromCenter = directionRadians + (curvature > 0 ? -Math.PI / 2 : Math.PI / 2);
  const totalAngle = angleFromCenter + curvatureRadians * time;

  return {
    x: centerX + Math.cos(totalAngle) * radius,
    y: centerY + Math.sin(totalAngle) * radius,
  };
}

/**
 * Calculates the position and new direction for homing motion.
 *
 * Homing motion gradually steers toward a target position.
 *
 * @param startPosition - The current position of the bullet
 * @param currentDirection - The current direction in degrees
 * @param speed - The speed in pixels per second
 * @param target - The target position to home toward
 * @param homingStrength - The homing strength (0-1, where 1 is instant tracking)
 * @param time - The time step (delta time) in seconds
 * @returns The calculated new position and updated direction
 *
 * @example
 * const result = calculateHomingMotion(
 *   { x: 0, y: 0 },
 *   90,
 *   50,
 *   { x: 100, y: 0 },
 *   0.5,
 *   0.016
 * );
 * // Returns { position: {...}, direction: ... }
 */
export function calculateHomingMotion(
  startPosition: Vector2D,
  currentDirection: number,
  speed: number,
  target: Vector2D,
  homingStrength: number,
  time: number
): HomingResult {
  // Calculate direction to target
  const dx = target.x - startPosition.x;
  const dy = target.y - startPosition.y;
  const distanceToTarget = Math.sqrt(dx * dx + dy * dy);

  // If already at target, don't move
  if (distanceToTarget < 0.0001) {
    return {
      position: { ...startPosition },
      direction: currentDirection,
    };
  }

  // Calculate the target angle in degrees
  const targetAngle = radiansToDegrees(Math.atan2(dy, dx));

  // Calculate the difference between current and target direction
  let angleDiff = targetAngle - currentDirection;

  // Normalize to [-180, 180] range for shortest path
  while (angleDiff > 180) angleDiff -= 360;
  while (angleDiff < -180) angleDiff += 360;

  // Apply homing strength to rotate toward target
  const clampedStrength = Math.max(0, Math.min(1, homingStrength));
  const rotationAmount = angleDiff * clampedStrength;
  const newDirection = normalizeAngle(currentDirection + rotationAmount);

  // Calculate movement distance
  const moveDistance = Math.min(speed * time, distanceToTarget);

  // Move in the new direction
  const moveRadians = degreesToRadians(newDirection);
  const newPosition: Vector2D = {
    x: startPosition.x + Math.cos(moveRadians) * moveDistance,
    y: startPosition.y + Math.sin(moveRadians) * moveDistance,
  };

  return {
    position: newPosition,
    direction: newDirection,
  };
}

/**
 * Calculates the position for wave (sinusoidal) motion.
 *
 * Wave motion oscillates perpendicular to the main direction of travel.
 *
 * @param startPosition - The starting position
 * @param direction - The direction of travel in degrees
 * @param speed - The forward speed in pixels per second
 * @param amplitude - The wave amplitude in pixels
 * @param frequency - The wave frequency in cycles per second
 * @param time - The elapsed time in seconds
 * @returns The calculated position
 *
 * @example
 * const pos = calculateWaveMotion(
 *   { x: 0, y: 0 },
 *   0,
 *   100,
 *   20,
 *   2,
 *   1.0
 * );
 * // Returns position with sinusoidal offset
 */
export function calculateWaveMotion(
  startPosition: Vector2D,
  direction: number,
  speed: number,
  amplitude: number,
  frequency: number,
  time: number
): Vector2D {
  const radians = degreesToRadians(direction);

  // Calculate the base linear position
  const baseX = startPosition.x + Math.cos(radians) * speed * time;
  const baseY = startPosition.y + Math.sin(radians) * speed * time;

  // Calculate perpendicular direction for wave offset
  const perpX = -Math.sin(radians);
  const perpY = Math.cos(radians);

  // Calculate sinusoidal offset
  const waveOffset = Math.sin(time * frequency * 2 * Math.PI) * amplitude;

  return {
    x: baseX + perpX * waveOffset,
    y: baseY + perpY * waveOffset,
  };
}

/**
 * Calculates the position for spiral motion.
 *
 * Spiral motion rotates around a center point while expanding or contracting.
 *
 * @param center - The center point of the spiral
 * @param initialRadius - The starting radius from center
 * @param rotationSpeed - The rotation speed in degrees per second
 * @param expansion - The expansion rate in pixels per second (positive = outward)
 * @param time - The elapsed time in seconds
 * @returns The calculated position
 *
 * @example
 * const pos = calculateSpiralMotion(
 *   { x: 100, y: 100 },
 *   50,
 *   90,
 *   10,
 *   1.0
 * );
 * // Returns position on an expanding spiral
 */
export function calculateSpiralMotion(
  center: Vector2D,
  initialRadius: number,
  rotationSpeed: number,
  expansion: number,
  time: number
): Vector2D {
  // Calculate current radius and angle
  const currentRadius = Math.max(0, initialRadius + expansion * time);
  const currentAngle = degreesToRadians(rotationSpeed * time);

  return {
    x: center.x + Math.cos(currentAngle) * currentRadius,
    y: center.y + Math.sin(currentAngle) * currentRadius,
  };
}

/**
 * Applies a speed curve to calculate the current speed.
 *
 * @param baseSpeed - The base/target speed
 * @param curve - The type of speed curve to apply
 * @param time - The current elapsed time
 * @param duration - The total duration for the curve (time at which curve reaches end)
 * @returns The calculated speed at the given time
 *
 * @example
 * const speed = applySpeedCurve(100, 'ease-in', 0.5, 1);
 * // Returns speed based on ease-in curve at 50% progress
 */
export function applySpeedCurve(
  baseSpeed: number,
  curve: SpeedCurve | string,
  time: number,
  duration: number
): number {
  // Calculate normalized time (0 to 1)
  const t = duration > 0 ? Math.max(0, Math.min(1, time / duration)) : 1;

  switch (curve) {
    case 'constant':
      return baseSpeed;

    case 'accelerating':
      // Linear acceleration from 0 to baseSpeed
      return baseSpeed * t;

    case 'decelerating':
      // Linear deceleration from baseSpeed to 0
      return baseSpeed * (1 - t);

    case 'easeIn':
    case 'ease-in':
      // Quadratic ease-in: starts slow, ends at full speed
      return baseSpeed * (t * t);

    case 'easeOut':
    case 'ease-out':
      // Quadratic ease-out: starts at full speed, ends slow
      return baseSpeed * (1 - t) * (1 - t);

    case 'easeInOut':
    case 'ease-in-out':
      // Smooth S-curve (smoothstep)
      return baseSpeed * (t * t * (3 - 2 * t));

    default:
      return baseSpeed;
  }
}

/**
 * Interpolates a point on a cubic Bezier curve.
 *
 * Uses the standard cubic Bezier formula:
 * B(t) = (1-t)^3 * P0 + 3(1-t)^2 * t * P1 + 3(1-t) * t^2 * P2 + t^3 * P3
 *
 * @param p0 - The start point
 * @param p1 - The first control point
 * @param p2 - The second control point
 * @param p3 - The end point
 * @param t - The interpolation parameter (0 to 1)
 * @returns The interpolated position on the curve
 *
 * @example
 * const point = cubicBezierInterpolate(
 *   { x: 0, y: 0 },
 *   { x: 0, y: 100 },
 *   { x: 100, y: 100 },
 *   { x: 100, y: 0 },
 *   0.5
 * );
 * // Returns the point at the middle of the curve
 */
export function cubicBezierInterpolate(
  p0: Vector2D,
  p1: Vector2D,
  p2: Vector2D,
  p3: Vector2D,
  t: number
): Vector2D {
  // Clamp t to [0, 1]
  const clampedT = Math.max(0, Math.min(1, t));

  const oneMinusT = 1 - clampedT;
  const oneMinusT2 = oneMinusT * oneMinusT;
  const oneMinusT3 = oneMinusT2 * oneMinusT;
  const t2 = clampedT * clampedT;
  const t3 = t2 * clampedT;

  return {
    x: oneMinusT3 * p0.x + 3 * oneMinusT2 * clampedT * p1.x + 3 * oneMinusT * t2 * p2.x + t3 * p3.x,
    y: oneMinusT3 * p0.y + 3 * oneMinusT2 * clampedT * p1.y + 3 * oneMinusT * t2 * p2.y + t3 * p3.y,
  };
}

/**
 * Calculates the derivative (tangent) of a cubic Bezier curve at a given point.
 *
 * Useful for determining the direction of motion along the curve.
 *
 * @param p0 - The start point
 * @param p1 - The first control point
 * @param p2 - The second control point
 * @param p3 - The end point
 * @param t - The interpolation parameter (0 to 1)
 * @returns The tangent direction at the given point
 */
export function calculateBezierTangent(
  p0: Vector2D,
  p1: Vector2D,
  p2: Vector2D,
  p3: Vector2D,
  t: number
): Vector2D {
  // Clamp t to [0, 1]
  const clampedT = Math.max(0, Math.min(1, t));

  const oneMinusT = 1 - clampedT;
  const oneMinusT2 = oneMinusT * oneMinusT;
  const t2 = clampedT * clampedT;

  // Derivative of cubic Bezier:
  // B'(t) = 3(1-t)^2(P1-P0) + 6(1-t)t(P2-P1) + 3t^2(P3-P2)
  return {
    x:
      3 * oneMinusT2 * (p1.x - p0.x) +
      6 * oneMinusT * clampedT * (p2.x - p1.x) +
      3 * t2 * (p3.x - p2.x),
    y:
      3 * oneMinusT2 * (p1.y - p0.y) +
      6 * oneMinusT * clampedT * (p2.y - p1.y) +
      3 * t2 * (p3.y - p2.y),
  };
}

/**
 * Normalizes a direction vector to unit length.
 *
 * @param direction - The direction vector to normalize
 * @returns The normalized direction vector, or {x: 0, y: 0} if input is zero-length
 */
export function normalizeDirection(direction: Vector2D): Vector2D {
  const length = Math.sqrt(direction.x * direction.x + direction.y * direction.y);

  if (length < 0.0001) {
    return { x: 0, y: 0 };
  }

  return {
    x: direction.x / length,
    y: direction.y / length,
  };
}

/**
 * Creates a direction vector from an angle in degrees.
 *
 * @param angleDegrees - The angle in degrees (0 = right, 90 = up)
 * @returns The normalized direction vector
 */
export function directionFromAngle(angleDegrees: number): Vector2D {
  const radians = degreesToRadians(angleDegrees);
  return {
    x: Math.cos(radians),
    y: Math.sin(radians),
  };
}

/**
 * Calculates the angle in degrees from a direction vector.
 *
 * @param direction - The direction vector
 * @returns The angle in degrees (0 = right, 90 = up)
 */
export function angleFromDirection(direction: Vector2D): number {
  return radiansToDegrees(Math.atan2(direction.y, direction.x));
}

// Legacy aliases for backward compatibility
export type Position = Vector2D;
export type Direction = Vector2D;
export const interpolateBezier = cubicBezierInterpolate;
