/**
 * Motion types and interfaces for bullet patterns.
 *
 * @module types/motion
 */

/**
 * Types of motion patterns available for bullets.
 *
 * - `linear`: Straight-line motion in a constant direction
 * - `curved`: Motion that curves in one direction
 * - `homing`: Motion that tracks toward a target
 * - `wave`: Sinusoidal wave motion
 * - `spiral`: Outward or inward spiral motion
 */
export type MotionType = 'linear' | 'curved' | 'homing' | 'wave' | 'spiral';

/**
 * Speed curve types for bullet velocity over time.
 *
 * - `constant`: Maintains the same speed throughout
 * - `accelerating`: Speed increases linearly over time
 * - `decelerating`: Speed decreases linearly over time
 * - `easeIn`: Speed starts slow and accelerates (quadratic ease-in)
 * - `easeOut`: Speed starts fast and decelerates (quadratic ease-out)
 * - `easeInOut`: Speed starts slow, accelerates, then decelerates (smooth S-curve)
 */
export type SpeedCurve = 'constant' | 'accelerating' | 'decelerating' | 'easeIn' | 'easeOut' | 'easeInOut';

/**
 * Configuration for bullet motion behavior.
 */
export interface MotionConfig {
  /** The type of motion pattern */
  type: MotionType;

  /** The speed curve applied over the bullet's lifetime */
  speedCurve: SpeedCurve;

  /** Initial speed when the bullet is first fired (pixels per second) */
  initialSpeed: number;

  /** Final speed at the end of the bullet's lifetime (pixels per second) */
  finalSpeed: number;

  /** Acceleration rate (pixels per second squared) */
  acceleration: number;

  /** Curvature strength for curved/wave motion (radians per second) */
  curvature: number;

  /** Homing strength for homing motion (0-1, where 1 is instant tracking) */
  homingStrength: number;

  /** Amplitude of wave motion (pixels) */
  waveAmplitude: number;

  /** Frequency of wave motion (cycles per second) */
  waveFrequency: number;

  /** Expansion rate for spiral motion (pixels per second) */
  spiralExpansion: number;

  /** Visual rotation speed of the bullet sprite (degrees per second) */
  rotationSpeed: number;

  /** Whether to rotate the bullet sprite to match movement direction */
  inheritAngle: boolean;
}

/**
 * A control point for a Bezier curve path.
 */
export interface BezierPoint {
  /** X coordinate of the point */
  x: number;

  /** Y coordinate of the point */
  y: number;

  /** Incoming control handle (relative to the point) */
  handleIn?: { x: number; y: number };

  /** Outgoing control handle (relative to the point) */
  handleOut?: { x: number; y: number };
}

/**
 * A motion path defined by Bezier curves.
 */
export interface MotionPath {
  /** Array of Bezier control points defining the path */
  points: BezierPoint[];

  /** Whether the path loops back to the starting point */
  closed: boolean;

  /** Time in seconds to traverse the entire path */
  duration: number;
}

/**
 * Creates a default MotionConfig with linear motion and constant speed.
 *
 * @returns A new MotionConfig with default values
 */
export function createDefaultMotionConfig(): MotionConfig {
  return {
    type: 'linear',
    speedCurve: 'constant',
    initialSpeed: 100,
    finalSpeed: 100,
    acceleration: 0,
    curvature: 0,
    homingStrength: 0,
    waveAmplitude: 0,
    waveFrequency: 0,
    spiralExpansion: 0,
    rotationSpeed: 0,
    inheritAngle: true,
  };
}

/**
 * Creates a default MotionPath with no points.
 *
 * @returns A new MotionPath with default values
 */
export function createDefaultMotionPath(): MotionPath {
  return {
    points: [],
    closed: false,
    duration: 1,
  };
}
