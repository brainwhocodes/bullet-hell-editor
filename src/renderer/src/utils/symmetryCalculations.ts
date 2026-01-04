/**
 * Utility functions for applying symmetry transformations to bullet positions.
 *
 * @module utils/symmetryCalculations
 */

import type { BulletPosition } from './emitterCalculations'
import type { SymmetryConfig, MirrorAxis } from '../types/symmetry'

// Re-export BulletPosition for convenience
export type { BulletPosition } from './emitterCalculations'

/**
 * Center point for symmetry operations.
 */
export interface Center {
  x: number
  y: number
}

/**
 * Options for the applySymmetry function.
 */
export interface SymmetryOptions {
  type: 'none' | 'rotational' | 'mirror' | 'point'
  count?: number
  axis?: MirrorAxis
  center?: Center
  angleOffset?: number
}

/**
 * Converts degrees to radians.
 *
 * @param degrees - Angle in degrees
 * @returns Angle in radians
 */
function degreesToRadians(degrees: number): number {
  return (degrees * Math.PI) / 180
}

/**
 * Normalizes an angle to be within 0-360 degrees.
 *
 * @param degrees - Angle in degrees
 * @returns Normalized angle in degrees (0-360)
 */
function normalizeAngle(degrees: number): number {
  return ((degrees % 360) + 360) % 360
}

/**
 * Rotates a point around a center point by a given angle.
 *
 * @param x - X coordinate of the point
 * @param y - Y coordinate of the point
 * @param centerX - X coordinate of the rotation center
 * @param centerY - Y coordinate of the rotation center
 * @param angleDegrees - Rotation angle in degrees
 * @returns The rotated point coordinates
 */
function rotatePoint(
  x: number,
  y: number,
  centerX: number,
  centerY: number,
  angleDegrees: number
): { x: number; y: number } {
  const radians = degreesToRadians(angleDegrees)
  const cos = Math.cos(radians)
  const sin = Math.sin(radians)

  // Translate point to origin
  const translatedX = x - centerX
  const translatedY = y - centerY

  // Rotate
  const rotatedX = translatedX * cos - translatedY * sin
  const rotatedY = translatedX * sin + translatedY * cos

  // Translate back
  return {
    x: rotatedX + centerX,
    y: rotatedY + centerY,
  }
}

/**
 * Applies rotational symmetry to bullet positions.
 * Creates multiple rotated copies of the input positions around a center point.
 *
 * @param positions - Array of bullet positions to transform
 * @param count - Number of symmetry copies to create (2-16)
 * @param center - Center point for rotation (default: origin)
 * @param angleOffset - Additional angle offset in degrees (default: 0)
 * @returns Array of bullet positions including all rotated copies
 *
 * @example
 * // Create 4-fold rotational symmetry (copies at 0, 90, 180, 270 degrees)
 * const result = applyRotationalSymmetry(positions, 4);
 */
export function applyRotationalSymmetry(
  positions: BulletPosition[],
  count: number,
  center: Center = { x: 0, y: 0 },
  angleOffset: number = 0
): BulletPosition[] {
  if (positions.length === 0 || count <= 0) {
    return []
  }

  if (count === 1) {
    return [...positions]
  }

  const result: BulletPosition[] = []
  const angleStep = 360 / count

  for (let i = 0; i < count; i++) {
    const rotationAngle = angleOffset + i * angleStep

    for (const pos of positions) {
      const rotated = rotatePoint(pos.x, pos.y, center.x, center.y, rotationAngle)

      result.push({
        x: rotated.x,
        y: rotated.y,
        angle: normalizeAngle(pos.angle + rotationAngle),
      })
    }
  }

  return result
}

/**
 * Applies mirror symmetry to bullet positions.
 * Reflects positions across the specified axis (horizontal, vertical, or both).
 *
 * @param positions - Array of bullet positions to transform
 * @param axis - Mirror axis: 'horizontal', 'vertical', or 'both'
 * @param center - Center point for mirroring (default: origin)
 * @returns Array of bullet positions including original and mirrored copies
 *
 * @example
 * // Mirror across vertical axis
 * const result = applyMirrorSymmetry(positions, 'vertical');
 */
export function applyMirrorSymmetry(
  positions: BulletPosition[],
  axis: MirrorAxis,
  center: Center = { x: 0, y: 0 }
): BulletPosition[] {
  if (positions.length === 0) {
    return []
  }

  const result: BulletPosition[] = [...positions]

  if (axis === 'vertical' || axis === 'both') {
    // Mirror across vertical axis (flip X coordinates)
    const mirroredVertical: BulletPosition[] = positions.map((pos) => ({
      x: 2 * center.x - pos.x,
      y: pos.y,
      angle: normalizeAngle(180 - pos.angle),
    }))
    result.push(...mirroredVertical)
  }

  if (axis === 'horizontal' || axis === 'both') {
    // Mirror across horizontal axis (flip Y coordinates)
    // If 'both', we need to mirror the vertical-mirrored positions too
    const positionsToMirror = axis === 'both' ? result : positions

    const mirroredHorizontal: BulletPosition[] = positionsToMirror.map((pos) => ({
      x: pos.x,
      y: 2 * center.y - pos.y,
      angle: normalizeAngle(-pos.angle),
    }))
    result.push(...mirroredHorizontal)
  }

  return result
}

/**
 * Applies point symmetry to bullet positions.
 * Creates a point-symmetric copy by rotating positions 180 degrees around the center.
 *
 * @param positions - Array of bullet positions to transform
 * @param center - Center point for point symmetry (default: origin)
 * @returns Array of bullet positions including original and point-symmetric copies
 *
 * @example
 * // Apply point symmetry around origin
 * const result = applyPointSymmetry(positions);
 */
export function applyPointSymmetry(
  positions: BulletPosition[],
  center: Center = { x: 0, y: 0 }
): BulletPosition[] {
  if (positions.length === 0) {
    return []
  }

  const result: BulletPosition[] = [...positions]

  // Point symmetry is a 180-degree rotation around the center
  for (const pos of positions) {
    const rotated = rotatePoint(pos.x, pos.y, center.x, center.y, 180)

    result.push({
      x: rotated.x,
      y: rotated.y,
      angle: normalizeAngle(pos.angle + 180),
    })
  }

  return result
}

/**
 * Applies the appropriate symmetry transformation based on the options.
 * This is the main entry point for applying symmetry to bullet positions.
 *
 * @param positions - Array of bullet positions to transform
 * @param options - Symmetry options specifying the type and parameters
 * @returns Array of bullet positions with symmetry applied
 *
 * @example
 * // Apply rotational symmetry
 * const result = applySymmetry(positions, { type: 'rotational', count: 6 });
 */
export function applySymmetry(
  positions: BulletPosition[],
  options: SymmetryOptions
): BulletPosition[] {
  const center = options.center || { x: 0, y: 0 }

  switch (options.type) {
    case 'rotational':
      return applyRotationalSymmetry(
        positions,
        options.count || 4,
        center,
        options.angleOffset || 0
      )
    case 'mirror':
      return applyMirrorSymmetry(positions, options.axis || 'vertical', center)
    case 'point':
      return applyPointSymmetry(positions, center)
    case 'none':
    default:
      return [...positions]
  }
}

/**
 * Applies symmetry using a SymmetryConfig object.
 * This is an alternative entry point that uses the full config structure.
 *
 * @param positions - Array of bullet positions to transform
 * @param config - Full symmetry configuration
 * @returns Array of bullet positions with symmetry applied
 */
export function applySymmetryFromConfig(
  positions: BulletPosition[],
  config: SymmetryConfig
): BulletPosition[] {
  const center = { x: config.centerX, y: config.centerY }

  switch (config.type) {
    case 'rotational':
      return applyRotationalSymmetry(positions, config.count, center, config.angleOffset)
    case 'mirror':
      return applyMirrorSymmetry(positions, config.mirrorAxis, center)
    case 'point':
      return applyPointSymmetry(positions, center)
    case 'none':
    default:
      return [...positions]
  }
}
