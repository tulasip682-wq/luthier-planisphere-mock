/**
 * Reusable object classes for interactive soundboard-fret planisphere rigs:
 * ConstellationNode and PlanisphereRing with rotation properties, star wheel masks,
 * constellation patterns, and distinct visual states.
 */

const DEG_TO_RAD = Math.PI / 180;

export function normalizeAngle(rad) {
  let a = (rad + Math.PI) % (Math.PI * 2);
  if (a < 0) a += Math.PI * 2;
  return a - Math.PI;
}

export class ConstellationNode {
  constructor(angleDeg, label = '') {
    this.localAngle = angleDeg * DEG_TO_RAD;
    this.label = label;
    this.pulse = 0;
  }

  triggerPulse() {
    this.pulse = 1;
  }

  update(dt) {
    if (this.pulse > 0) {
      this.pulse = Math.max(0, this.pulse - dt * 1.8);
    }
  }
}

export class PlanisphereRing {
  constructor({ index, name, radiusFactor, color, initialDeg, targetDeg, nodesDeg }) {
    this.index = index;
    this.name = name;
    this.radiusFactor = radiusFactor;
    this.color = color;
    this.angle = initialDeg * DEG_TO_RAD;
    this.targetAngle = targetDeg * DEG_TO_RAD;
    this.angularVelocity = 0;
    this.aligned = false;
    this.tickAccumulator = 0;
    this.pulseTimer = 0;
    this.revealProgress = 0;

    // Reusable ConstellationNode instances
    this.nodes = nodesDeg.map((deg, i) => new ConstellationNode(deg, `N${i + 1}`));

    // Rotating star-wheel mask apertures (arcs cut into the brass/wood fret ring)
    this.maskApertures = nodesDeg.map((deg) => ({
      center: deg * DEG_TO_RAD,
      span: 24 * DEG_TO_RAD,
    }));
  }

  getState(isSelected) {
    if (this.aligned) return 'aligned';
    if (this.pulseTimer > 0) return 'pulsing';
    if (isSelected) return 'selected';
    return 'idle';
  }

  rotateBy(deltaRad) {
    this.angle = normalizeAngle(this.angle + deltaRad);
    this.tickAccumulator += Math.abs(deltaRad);
  }

  triggerPulse() {
    this.pulseTimer = 0.85;
    this.nodes.forEach((n) => n.triggerPulse());
  }

  validateAlignment(toleranceRad) {
    const errorRad = Math.abs(normalizeAngle(this.angle - this.targetAngle));
    const aligned = errorRad <= toleranceRad;
    const accuracy = Math.max(0, 1 - errorRad / (Math.PI / 2));
    this.aligned = aligned;
    return { aligned, errorRad, accuracy };
  }

  update(dt) {
    if (Math.abs(this.angularVelocity) > 0.0001) {
      this.rotateBy(this.angularVelocity * dt);
      this.angularVelocity *= Math.pow(0.08, dt);
    }
    if (this.pulseTimer > 0) {
      this.pulseTimer = Math.max(0, this.pulseTimer - dt);
    }
    const targetReveal = this.aligned ? 1 : 0;
    this.revealProgress += (targetReveal - this.revealProgress) * Math.min(1, dt * 6);

    for (const node of this.nodes) {
      node.update(dt);
    }
  }
}
