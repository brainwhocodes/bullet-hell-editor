/**
 * Symmetry types and interfaces for bullet patterns.
 *
 * @module types/symmetry
 */

// Re-export BulletPosition for convenience when working with symmetry
export type { BulletPosition } from '../utils/emitterCalculations'

/**
 * Types of symmetry patterns available for bullet formations.
 *
 * - `none`: No symmetry applied
 * - `rotational`: Bullets are duplicated at even angular intervals around a center point
 * - `mirror`: Bullets are mirrored across horizontal, vertical, or both axes
 * - `point`: Bullets are reflected through a center point (180-degree rotational symmetry)
 */
export type SymmetryType = 'none' | 'rotational' | 'mirror' | 'point';

/**
 * Mirror axis options for mirror symmetry.
 *
 * - `horizontal`: Mirror across horizontal axis (top/bottom)
 * - `vertical`: Mirror across vertical axis (left/right)
 * - `both`: Mirror across both axes (4-way symmetry)
 */
export type MirrorAxis = 'horizontal' | 'vertical' | 'both';

/**
 * Configuration for symmetry behavior in bullet patterns.
 */
export interface SymmetryConfig {
  /** The type of symmetry pattern */
  type: SymmetryType;

  /** Number of rotational copies (for rotational symmetry, 2-16) */
  count: number;

  /** Angle offset in degrees for rotational symmetry */
  angleOffset: number;

  /** Mirror axis for mirror symmetry */
  mirrorAxis: MirrorAxis;

  /** Center point X coordinate for symmetry calculations */
  centerX: number;

  /** Center point Y coordinate for symmetry calculations */
  centerY: number;
}

/**
 * Creates a default SymmetryConfig with no symmetry applied.
 *
 * @returns A new SymmetryConfig with default values
 */
export function createDefaultSymmetryConfig(): SymmetryConfig {
  return {
    type: 'none',
    count: 4,
    angleOffset: 0,
    mirrorAxis: 'vertical',
    centerX: 0,
    centerY: 0,
  };
}
