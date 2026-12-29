/**
 * Collision detection, boundary handling, and valid interaction checks
 * for player, benches, planisphere units, star-wheel masks, and tension barriers.
 */

export function clampToBounds(x, y, bounds) {
  return {
    x: Math.max(bounds.minX, Math.min(bounds.maxX, x)),
    y: Math.max(bounds.minY, Math.min(bounds.maxY, y)),
  };
}

export function circlePointHit(px, py, cx, cy, radius) {
  return Math.hypot(px - cx, py - cy) <= radius;
}

export function aabbHit(ax, ay, aw, ah, bx, by, bw, bh) {
  return ax < bx + bw && ax + aw > bx && ay < by + bh && ay + ah > by;
}

/**
 * Checks if a point hits a star-wheel mask ring and whether it falls inside an aperture.
 */
export function ringMaskHit(px, py, cx, cy, ringRadius, ringAngle, maskApertures, tolerancePx = 14) {
  const dist = Math.hypot(px - cx, py - cy);
  if (Math.abs(dist - ringRadius) > tolerancePx) {
    return { hit: false, inAperture: false };
  }

  const pointerAngle = Math.atan2(py - cy, px - cx) - ringAngle;
  const twoPi = Math.PI * 2;
  const norm = ((pointerAngle % twoPi) + twoPi) % twoPi;

  const inAperture = maskApertures.some((ap) => {
    const center = ((ap.center % twoPi) + twoPi) % twoPi;
    let diff = Math.abs(norm - center);
    if (diff > Math.PI) diff = twoPi - diff;
    return diff <= ap.span / 2;
  });

  return { hit: true, inAperture };
}

/**
 * Checks if a player bounding box collides with any active tension barrier.
 */
export function checkHazardCollision(playerBox, hazards, width, height) {
  for (const hazard of hazards) {
    if (!hazard.isBlocking()) continue;
    const hx = (hazard.routeBenchIndex === 0 ? width * 0.28 : width * 0.72) - 10;
    const hy = height * 0.2;
    const hw = 20;
    const hh = height * 0.58;
    if (aabbHit(playerBox.x, playerBox.y, playerBox.w, playerBox.h, hx, hy, hw, hh)) {
      return hazard;
    }
  }
  return null;
}

/**
 * Checks if a point interacts with a planisphere node, star-wheel ring, or bench.
 */
export function checkValidInteraction(px, py, state, width, height) {
  const clamped = clampToBounds(px, py, { minX: 0, maxX: width, minY: 0, maxY: height });
  const cx = width / 2 + state.cameraX;
  const cy = height * 0.46;
  const maxRadius = Math.min(width, height) * 0.36;

  // 1. Check planisphere nodes first
  for (const ring of state.rings) {
    const r = maxRadius * ring.radiusFactor;
    for (const node of ring.nodes) {
      const nx = cx + Math.cos(ring.angle + node.localAngle) * r;
      const ny = cy + Math.sin(ring.angle + node.localAngle) * r;
      if (circlePointHit(clamped.x, clamped.y, nx, ny, 14)) {
        return { type: 'node', ringIndex: ring.index, node, blocked: false };
      }
    }
  }

  // 2. Check star-wheel mask rings
  for (const ring of state.rings) {
    const r = maxRadius * ring.radiusFactor;
    const res = ringMaskHit(clamped.x, clamped.y, cx, cy, r, ring.angle, ring.maskApertures, 16);
    if (res.hit) {
      return { type: 'ring', ringIndex: ring.index, inAperture: res.inAperture, blocked: false };
    }
  }

  // 3. Check workbench surface
  if (clamped.y >= height * 0.78) {
    return { type: 'bench', blocked: false };
  }

  return { type: 'none', blocked: false };
}
