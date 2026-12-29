import { state, resetLevelState } from '../core/state.js';
import { LEVELS } from './levels.js';
import { audio } from '../core/audio.js';

const DEG_TO_RAD = Math.PI / 180;
const RAD_TO_DEG = 180 / Math.PI;

/**
 * Normalize an angle in radians to [-PI, PI].
 */
export function normalizeAngle(rad) {
  let a = (rad + Math.PI) % (Math.PI * 2);
  if (a < 0) a += Math.PI * 2;
  return a - Math.PI;
}

export function loadLevel(index) {
  const level = LEVELS[index % LEVELS.length];
  state.levelIndex = index % LEVELS.length;
  state.totalLevels = LEVELS.length;

  const rings = level.rings.map((r, i) => ({
    index: i,
    name: r.name,
    radiusFactor: r.radiusFactor,
    color: r.color,
    angle: r.initialDeg * DEG_TO_RAD,
    targetAngle: r.targetDeg * DEG_TO_RAD,
    nodes: r.nodesDeg.map((d) => d * DEG_TO_RAD),
    aligned: false,
    tickAccumulator: 0,
  }));

  const resonators = level.resonatorsDeg.map((d) => d * DEG_TO_RAD);
  resetLevelState(rings, resonators);
  evaluateResonance();
  return level;
}

export function rotateRing(ringIndex, deltaRad) {
  const ring = state.rings[ringIndex];
  if (!ring || state.isComplete) return;

  ring.angle = normalizeAngle(ring.angle + deltaRad);
  ring.tickAccumulator += Math.abs(deltaRad);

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
    const diff = Math.abs(normalizeAngle(ring.angle - ring.targetAngle));
    ring.aligned = diff <= toleranceRad;
    if (!ring.aligned) {
      allAligned = false;
    }
    // Smooth falloff from 1.0 at 0 deg to 0.0 at 90 deg
    const ringResonance = Math.max(0, 1 - diff / (Math.PI / 2));
    totalScore += ringResonance;
  }

  state.resonance = Math.round((totalScore / Math.max(1, state.rings.length)) * 100);
  return allAligned;
}

export function pluckPlanisphere() {
  const level = LEVELS[state.levelIndex];
  const allAligned = evaluateResonance();

  // Spawn expanding harmonic wave
  state.waves.push({
    radius: 20,
    maxRadius: 340,
    alpha: 0.9,
    color: allAligned ? '#7ec89b' : '#ffd57e',
  });

  if (allAligned && !state.isComplete) {
    state.isComplete = true;
    state.score += 100 + state.levelIndex * 50;
    audio.playHarmonicChord(level.chord);
    return { complete: true, level };
  }

  // Play a single note proportional to current resonance
  const baseFreq = level.chord[0] || 220;
  const noteIdx = Math.min(
    level.chord.length - 1,
    Math.floor((state.resonance / 100) * level.chord.length)
  );
  audio.playPluck(level.chord[noteIdx] || baseFreq, 1.0, 0.14);
  return { complete: false, level };
}

export function updateEffects(dt) {
  state.time += dt;

  for (let i = state.waves.length - 1; i >= 0; i--) {
    const w = state.waves[i];
    w.radius += 260 * dt;
    w.alpha -= 0.85 * dt;
    if (w.alpha <= 0 || w.radius >= w.maxRadius) {
      state.waves.splice(i, 1);
    }
  }
}

export function getAngleDegrees(rad) {
  return Math.round(normalizeAngle(rad) * RAD_TO_DEG);
}
