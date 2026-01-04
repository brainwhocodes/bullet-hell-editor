/**
 * Utility functions for calculating bullet emitter positions.
 *
 * @module utils/emitterCalculations
 */

/**
 * Represents a position and angle for a bullet.
 */
export interface BulletPosition {
  /** X coordinate (normalized, typically -1 to 1 or based on radius) */
  x: number;
  /** Y coordinate (normalized, typically -1 to 1 or based on radius) */
  y: number;
  /** Angle in degrees */
  angle: number;
}

/**
 * Converts degrees to radians.
 *
 * @param degrees - Angle in degrees
 * @returns Angle in radians
 */
function degreesToRadians(degrees: number): number {
  return (degrees * Math.PI) / 180;
}

/**
 * Normalizes an angle to be within 0-360 degrees.
 *
 * @param degrees - Angle in degrees
 * @returns Normalized angle in degrees (0-360)
 */
function normalizeAngle(degrees: number): number {
  return ((degrees % 360) + 360) % 360;
}

/**
 * Calculates bullet positions for a radial emitter pattern.
 * Bullets spread evenly in all directions from the center.
 *
 * @param bulletCount - Number of bullets to emit
 * @param startAngle - Starting angle in degrees (0 = right, 90 = down)
 * @param radius - Distance from center (default: 1)
 * @returns Array of bullet positions with x, y coordinates and angles
 *
 * @example
 * // Create 8 bullets in a full circle starting at 0 degrees
 * const positions = calculateRadialPositions(8, 0);
 */
export function calculateRadialPositions(
  bulletCount: number,
  startAngle: number,
  radius: number = 1
): BulletPosition[] {
  if (bulletCount <= 0) {
    return [];
  }

  const positions: BulletPosition[] = [];
  const angleStep = 360 / bulletCount;

  for (let i = 0; i < bulletCount; i++) {
    const angle = normalizeAngle(startAngle + i * angleStep);
    const radians = degreesToRadians(angle);

    positions.push({
      x: Math.cos(radians) * radius,
      y: Math.sin(radians) * radius,
      angle,
    });
  }

  return positions;
}

/**
 * Calculates bullet positions for an arc emitter pattern.
 * Bullets spread within a defined arc from startAngle to endAngle.
 *
 * @param bulletCount - Number of bullets to emit
 * @param startAngle - Starting angle of the arc in degrees
 * @param endAngle - Ending angle of the arc in degrees
 * @param radius - Distance from center (default: 1)
 * @returns Array of bullet positions with x, y coordinates and angles
 *
 * @example
 * // Create 5 bullets in a 90-degree arc from -45 to 45 degrees
 * const positions = calculateArcPositions(5, -45, 45);
 */
export function calculateArcPositions(
  bulletCount: number,
  startAngle: number,
  endAngle: number,
  radius: number = 1
): BulletPosition[] {
  if (bulletCount <= 0) {
    return [];
  }

  const positions: BulletPosition[] = [];

  // Handle single bullet case - place at center of arc
  if (bulletCount === 1) {
    const angle = (startAngle + endAngle) / 2;
    const radians = degreesToRadians(angle);

    return [
      {
        x: Math.cos(radians) * radius,
        y: Math.sin(radians) * radius,
        angle: normalizeAngle(angle),
      },
    ];
  }

  // Calculate the arc span (handle wrap-around)
  let arcSpan = endAngle - startAngle;
  if (arcSpan < 0) {
    arcSpan += 360;
  }

  const angleStep = arcSpan / (bulletCount - 1);

  for (let i = 0; i < bulletCount; i++) {
    const angle = normalizeAngle(startAngle + i * angleStep);
    const radians = degreesToRadians(angle);

    positions.push({
      x: Math.cos(radians) * radius,
      y: Math.sin(radians) * radius,
      angle,
    });
  }

  return positions;
}

/**
 * Calculates bullet positions for a spiral emitter pattern.
 * Bullets rotate over time, creating a spiral effect.
 *
 * @param bulletCount - Number of bullets to emit
 * @param rotationSpeed - Rotation speed in degrees per second
 * @param time - Current time in seconds
 * @param radius - Distance from center (default: 1)
 * @param baseSpread - Base spread angle in degrees (default: 360)
 * @returns Array of bullet positions with x, y coordinates and angles
 *
 * @example
 * // Create 6 bullets rotating at 90 degrees per second at time 1.5s
 * const positions = calculateSpiralPositions(6, 90, 1.5);
 */
export function calculateSpiralPositions(
  bulletCount: number,
  rotationSpeed: number,
  time: number,
  radius: number = 1,
  baseSpread: number = 360
): BulletPosition[] {
  if (bulletCount <= 0) {
    return [];
  }

  const positions: BulletPosition[] = [];
  const rotationOffset = normalizeAngle(rotationSpeed * time);
  const angleStep = baseSpread / bulletCount;

  for (let i = 0; i < bulletCount; i++) {
    const angle = normalizeAngle(rotationOffset + i * angleStep);
    const radians = degreesToRadians(angle);

    positions.push({
      x: Math.cos(radians) * radius,
      y: Math.sin(radians) * radius,
      angle,
    });
  }

  return positions;
}

/**
 * Calculates bullet positions for a ring emitter pattern.
 * Bullets form an evenly spaced ring at a fixed radius from the center.
 *
 * @param bulletCount - Number of bullets in the ring
 * @param radius - Radius of the ring (distance from center)
 * @param startAngle - Starting angle in degrees (default: 0)
 * @returns Array of bullet positions with x, y coordinates and angles
 *
 * @example
 * // Create a ring of 12 bullets at radius 100
 * const positions = calculateRingPositions(12, 100);
 */
export function calculateRingPositions(
  bulletCount: number,
  radius: number,
  startAngle: number = 0
): BulletPosition[] {
  if (bulletCount <= 0 || radius <= 0) {
    return [];
  }

  const positions: BulletPosition[] = [];
  const angleStep = 360 / bulletCount;

  for (let i = 0; i < bulletCount; i++) {
    const angle = normalizeAngle(startAngle + i * angleStep);
    const radians = degreesToRadians(angle);

    positions.push({
      x: Math.cos(radians) * radius,
      y: Math.sin(radians) * radius,
      angle,
    });
  }

  return positions;
}

/**
 * Calculates bullet positions for an aimed emitter pattern.
 * Bullets are aimed toward a target position with optional spread.
 *
 * @param bulletCount - Number of bullets to emit
 * @param emitterX - X position of the emitter
 * @param emitterY - Y position of the emitter
 * @param targetX - X position of the target
 * @param targetY - Y position of the target
 * @param spreadAngle - Total spread angle in degrees (default: 0)
 * @param radius - Distance from emitter center (default: 1)
 * @returns Array of bullet positions with x, y coordinates and angles
 *
 * @example
 * // Create 3 bullets aimed at player with 30 degree spread
 * const positions = calculateAimedPositions(3, 0, 0, 100, 50, 30);
 */
export function calculateAimedPositions(
  bulletCount: number,
  emitterX: number,
  emitterY: number,
  targetX: number,
  targetY: number,
  spreadAngle: number = 0,
  radius: number = 1
): BulletPosition[] {
  if (bulletCount <= 0) {
    return [];
  }

  // Calculate base angle toward target
  const dx = targetX - emitterX;
  const dy = targetY - emitterY;
  const baseAngle = (Math.atan2(dy, dx) * 180) / Math.PI;

  // If no spread or single bullet, aim directly at target
  if (bulletCount === 1 || spreadAngle === 0) {
    const positions: BulletPosition[] = [];
    for (let i = 0; i < bulletCount; i++) {
      const radians = degreesToRadians(baseAngle);
      positions.push({
        x: Math.cos(radians) * radius,
        y: Math.sin(radians) * radius,
        angle: normalizeAngle(baseAngle),
      });
    }
    return positions;
  }

  // Calculate positions with spread
  const halfSpread = spreadAngle / 2;
  const startAngle = baseAngle - halfSpread;
  const endAngle = baseAngle + halfSpread;

  return calculateArcPositions(bulletCount, startAngle, endAngle, radius);
}
