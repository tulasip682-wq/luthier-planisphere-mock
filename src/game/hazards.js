/**
 * Dissonant string tension hazards across workshop routes.
 * Cycles through 'clear' -> 'warning' -> 'active' (obstructing movement).
 */
export class TensionHazard {
  constructor({ routeBenchIndex, clearDuration, warningDuration, activeDuration, phaseOffset = 0 }) {
    this.routeBenchIndex = routeBenchIndex; // 0 (left route) or 2 (right route)
    this.clearDuration = clearDuration;
    this.warningDuration = warningDuration;
    this.activeDuration = activeDuration;
    this.timer = phaseOffset;
    this.state = 'clear';
    this.relaxTimer = 0;
  }

  temporaryRelax(seconds = 1.5) {
    this.relaxTimer = Math.max(this.relaxTimer, seconds);
    this.state = 'clear';
  }

  update(dt) {
    if (this.relaxTimer > 0) {
      this.relaxTimer = Math.max(0, this.relaxTimer - dt);
      this.state = 'clear';
      return;
    }
    const cycle = this.clearDuration + this.warningDuration + this.activeDuration;
    this.timer = (this.timer + dt) % cycle;

    if (this.timer < this.clearDuration) {
      this.state = 'clear';
    } else if (this.timer < this.clearDuration + this.warningDuration) {
      this.state = 'warning';
    } else {
      this.state = 'active';
    }
  }

  isBlocking() {
    return this.state === 'active';
  }
}

export function createHazardsForLevel(levelIndex) {
  const scale = Math.max(0.55, 1 - levelIndex * 0.1);
  const hazards = [
    new TensionHazard({
      routeBenchIndex: 0,
      clearDuration: 4.0 * scale,
      warningDuration: 1.5,
      activeDuration: 2.2 + levelIndex * 0.25,
      phaseOffset: 0,
    }),
  ];

  if (levelIndex >= 1) {
    hazards.push(
      new TensionHazard({
        routeBenchIndex: 2,
        clearDuration: 3.6 * scale,
        warningDuration: 1.5,
        activeDuration: 2.4 + levelIndex * 0.25,
        phaseOffset: 2.1,
      })
    );
  }

  return hazards;
}

export function isRouteBlocked(hazards, targetBenchIndex) {
  return hazards.some((h) => h.routeBenchIndex === targetBenchIndex && h.isBlocking());
}
