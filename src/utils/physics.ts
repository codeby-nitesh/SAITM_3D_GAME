import { CAMPUS_BOUNDS, CAMPUS_COLLIDERS, WALKABLE_SURFACES } from '../data/campusData';

const PLAYER_RADIUS = 0.55;

/**
 * Resolves horizontal player movement against all campus building AABBs
 * with smooth sliding along walls and world boundary clamping.
 */
export function resolvePlayerMovement(
  curX: number,
  curZ: number,
  nextX: number,
  nextZ: number
): [number, number] {
  let x = Math.max(CAMPUS_BOUNDS.minX, Math.min(CAMPUS_BOUNDS.maxX, nextX));
  let z = Math.max(CAMPUS_BOUNDS.minZ, Math.min(CAMPUS_BOUNDS.maxZ, nextZ));

  // Separate axis resolution allows smooth wall sliding
  for (const box of CAMPUS_COLLIDERS) {
    if (
      x + PLAYER_RADIUS > box.minX &&
      x - PLAYER_RADIUS < box.maxX &&
      curZ + PLAYER_RADIUS > box.minZ &&
      curZ - PLAYER_RADIUS < box.maxZ
    ) {
      x = curX;
      break;
    }
  }

  for (const box of CAMPUS_COLLIDERS) {
    if (
      x + PLAYER_RADIUS > box.minX &&
      x - PLAYER_RADIUS < box.maxX &&
      z + PLAYER_RADIUS > box.minZ &&
      z - PLAYER_RADIUS < box.maxZ
    ) {
      z = curZ;
      break;
    }
  }

  return [x, z];
}

/**
 * Returns the ground/floor/staircase height under (x, z) reachable from currentY.
 */
export function getSurfaceHeightAt(x: number, z: number, currentY: number): number {
  let bestY = 0;

  for (const s of WALKABLE_SURFACES) {
    if (x >= s.minX && x <= s.maxX && z >= s.minZ && z <= s.maxZ) {
      let y = s.yStart;
      if (s.type === 'rampX') {
        const t = (x - s.minX) / Math.max(0.001, s.maxX - s.minX);
        y = s.yStart + (s.yEnd - s.yStart) * t;
      } else if (s.type === 'rampZ') {
        const t = (z - s.minZ) / Math.max(0.001, s.maxZ - s.minZ);
        y = s.yStart + (s.yEnd - s.yStart) * t;
      }

      // Allow stepping up smoothly (up to 1.35 units) or standing on higher floor if already above it
      if (y <= currentY + 1.35 && y > bestY) {
        bestY = y;
      }
    }
  }

  return bestY;
}
