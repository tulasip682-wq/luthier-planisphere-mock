import { loadProgress } from './progress.js';

/**
 * Centralized game state for G1744: Luthier Planisphere.
 */
export const state = {
  levelIndex: 0,
  totalLevels: 9,
  screen: 'start', // 'start' | 'playing' | 'paused' | 'level_complete' | 'game_over' | 'victory'
  progress: loadProgress(),
  score: 0,
  resonance: 0,
  selectedRingIndex: 0,
  muted: false,
  isComplete: false,
  isFailed: false,
  dissonance: 0,
  levelTime: 0,
  successfulDashes: 0,
  rings: [],
  resonators: [],
  waves: [],
  particles: [],
  hazards: [],
  time: 0,
  benchIndex: 1, // 0: Left Bench, 1: Planisphere Station, 2: Right Bench
  cameraX: 0,
  targetCameraX: 0,
  batteries: {
    left: 100,
    right: 100,
    max: 100,
  },
};

export function resetLevelState(rings, resonators) {
  state.rings = rings;
  state.resonators = resonators;
  state.selectedRingIndex = 0;
  state.resonance = 0;
  state.isComplete = false;
  state.isFailed = false;
  state.dissonance = 0;
  state.levelTime = 0;
  state.successfulDashes = 0;
  state.waves = [];
  state.particles = [];
}
