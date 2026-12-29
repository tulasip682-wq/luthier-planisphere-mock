import { state, resetLevelState } from '../core/state.js';
import { LEVELS } from './levels.js';
import { audio } from '../core/audio.js';
import { PlanisphereRing, normalizeAngle } from './PlanisphereRing.js';
import { createHazardsForLevel, isRouteBlocked } from './hazards.js';
import { markLevelCompleted } from '../core/progress.js';
import { calculateLevelScore, evaluateAchievements, LEVEL_REWARDS } from '../core/scoring.js';

const DEG_TO_RAD = Math.PI / 180;
const RAD_TO_DEG = 180 / Math.PI;

export { normalizeAngle };

export function loadLevel(index) {
  const level = LEVELS[index % LEVELS.length];
  state.levelIndex = index % LEVELS.length;
  state.totalLevels = LEVELS.length;

  const rings = level.rings.map(
    (r, i) =>
      new PlanisphereRing({
        index: i,
        name: r.name,
        radiusFactor: r.radiusFactor,
        color: r.color,
        initialDeg: r.initialDeg,
        targetDeg: r.targetDeg,
        nodesDeg: r.nodesDeg,
      })
  );

  const resonators = level.resonatorsDeg.map((d) => d * DEG_TO_RAD);
  resetLevelState(rings, resonators);
  state.hazards = createHazardsForLevel(state.levelIndex);

  const startBat = level.initialBattery ?? state.batteries.max;
  state.batteries.left = startBat;
  state.batteries.right = startBat;

  evaluateResonance();
  return level;
}

export function rotateRing(ringIndex, deltaRad) {
  const ring = state.rings[ringIndex];
  if (!ring || state.isComplete || state.isFailed) return;

  ring.rotateBy(deltaRad);

  const level = LEVELS[state.levelIndex];
  if (level.couplingFactor && state.rings.length > 1) {
    const coupledIdx = (ringIndex + 1) % state.rings.length;
    state.rings[coupledIdx].rotateBy(deltaRad * level.couplingFactor);
  }

  if (ring.tickAccumulator >= 8 * DEG_TO_RAD) {
    ring.tickAccumulator = 0;
    audio.playTick(540 + ringIndex * 90);
  }

  evaluateResonance();
}

export function evaluateResonance() {
  const level = LEVELS[state.levelIndex];
  const toleranceRad = level.toleranceDeg * DEG_TO_RAD;

  let totalScore = 0;
  let allAligned = true;

  for (const ring of state.rings) {
    const wasAligned = ring.aligned;
    const { aligned, accuracy } = ring.validateAlignment(toleranceRad);

    if (aligned && !wasAligned) {
      ring.triggerPulse();
      state.hazards.forEach((h) => h.temporaryRelax(1.5));
      rechargeBatteries(8);
      audio.playPluck(level.chord[ring.index % level.chord.length] || 330, 0.45, 0.09);
    }

    if (!aligned) {
      allAligned = false;
    }
    totalScore += accuracy;
  }

  const alignedRings = state.rings.filter((r) => r.aligned);
  if (alignedRings.length >= 2) {
    alignedRings.forEach((r) => {
      if (r.pulseTimer <= 0) r.triggerPulse();
    });
  }

  state.resonance = Math.round((totalScore / Math.max(1, state.rings.length)) * 100);
  state.constellationComplete = allAligned;
  return allAligned;
}

export function pluckPlanisphere() {
  const level = LEVELS[state.levelIndex];
  const allAligned = evaluateResonance();

  // Spawn expanding harmonic wave & pulse all rings
  state.waves.push({
    radius: 20,
    maxRadius: 340,
    alpha: 0.9,
    color: allAligned ? '#7ec89b' : '#ffd57e',
  });
  state.rings.forEach((r) => r.triggerPulse());

  if (allAligned && !state.isComplete) {
    state.isComplete = true;
    const scoreResult = calculateLevelScore({
      accuracy: state.resonance / 100,
      batteryLeft: state.batteries.left,
      batteryRight: state.batteries.right,
      successfulDashes: state.successfulDashes,
      completionTime: state.levelTime,
    });
    state.score += scoreResult.totalScore;
    markLevelCompleted(state.levelIndex, state.totalLevels, state.progress);

    const reward = LEVEL_REWARDS[state.levelIndex] || 'Workshop Keepsake';
    const achievements = evaluateAchievements(
      {
        levelIndex: state.levelIndex,
        dissonance: state.dissonance,
        completionTime: state.levelTime,
        rating: scoreResult.rating,
      },
      state.progress
    );

    audio.playHarmonicChord(level.chord);
    return {
      complete: true,
      level,
      scoreResult,
      reward,
      achievements,
      message: 'Sky Portal opened! Commission complete.',
    };
  }

  // Failure / misalignment feedback
  const baseFreq = level.chord[0] || 220;
  const noteIdx = Math.min(
    level.chord.length - 1,
    Math.floor((state.resonance / 100) * level.chord.length)
  );
  audio.playPluck(level.chord[noteIdx] || baseFreq, 1.0, 0.14);
  return {
    complete: false,
    level,
    message: `Resonance at ${state.resonance}% — align all rings to 0° to open the Sky Portal.`,
  };
}

export function updateEffects(dt) {
  state.time += dt;
  if (state.screen !== 'playing' || state.isComplete || state.isFailed) {
    return;
  }
  state.levelTime += dt;

  // Smooth camera pan between workshop benches
  state.cameraX += (state.targetCameraX - state.cameraX) * Math.min(1, dt * 8);

  // Passive trickle recharge for dual batteries (tighter on Level 3+)
  const trickleRate = state.levelIndex >= 2 ? 3.5 : 6;
  rechargeBatteries(trickleRate * dt);

  const level = LEVELS[state.levelIndex];
  for (const ring of state.rings) {
    if (level.echoMode && !ring.aligned) {
      ring.rotateBy(0.03 * dt);
    }
    ring.update(dt);
  }

  for (const hazard of state.hazards) {
    hazard.update(dt);
  }

  for (let i = state.waves.length - 1; i >= 0; i--) {
    const w = state.waves[i];
    w.radius += 260 * dt;
    w.alpha -= 0.85 * dt;
    if (w.alpha <= 0 || w.radius >= w.maxRadius) {
      state.waves.splice(i, 1);
    }
  }
}

export function addDissonance(amount) {
  if (state.isComplete || state.isFailed) return;
  state.dissonance = Math.max(0, Math.min(100, state.dissonance + amount));
  if (state.dissonance >= 100) {
    state.isFailed = true;
  }
}
export function consumeBattery(side, amount) {
  if (state.batteries[side] < amount) {
    addDissonance(35);
    return false;
  }
  state.batteries[side] = Math.max(0, state.batteries[side] - amount);
  return true;
}

export function rechargeBatteries(amount) {
  state.batteries.left = Math.min(state.batteries.max, state.batteries.left + amount);
  state.batteries.right = Math.min(state.batteries.max, state.batteries.right + amount);
}

export function balanceBatteries() {
  const avg = (state.batteries.left + state.batteries.right) / 2;
  state.batteries.left = avg;
  state.batteries.right = avg;
  audio.playTick(480);
}

export function sootheTension() {
  state.hazards.forEach((h) => h.temporaryRelax(2.0));
  audio.playPluck(440, 0.6, 0.1);
}

export function navigateBench(delta) {
  const nextIndex = Math.max(0, Math.min(2, state.benchIndex + delta));
  if (nextIndex === state.benchIndex) return false;

  if (isRouteBlocked(state.hazards, nextIndex)) {
    audio.playPluck(98, 0.25, 0.12);
    addDissonance(35);
    return false;
  }

  if (nextIndex === 0 && !consumeBattery('left', 10)) return false;
  if (nextIndex === 2 && !consumeBattery('right', 10)) return false;
  if (nextIndex === 1) rechargeBatteries(15);

  state.benchIndex = nextIndex;
  // -1: left bench (+180px), 0: center (0px), +1: right bench (-180px)
  state.targetCameraX = (1 - state.benchIndex) * 180;
  return true;
}

export function dashRotateRing(ringIndex, direction) {
  const ring = state.rings[ringIndex];
  if (!ring || state.isComplete) return false;

  const side = direction < 0 ? 'left' : 'right';
  if (!consumeBattery(side, 25)) return false;

  ring.angularVelocity += direction * Math.PI * 2.4;
  state.successfulDashes += 1;
  audio.playTick(760 + ringIndex * 90);
  return true;
}

export function getAngleDegrees(rad) {
  return Math.round(normalizeAngle(rad) * RAD_TO_DEG);
}
