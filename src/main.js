import { state } from './core/state.js';
import { audio } from './core/audio.js';
import {
  loadLevel,
  pluckPlanisphere,
  updateEffects,
  getAngleDegrees,
} from './game/planisphere.js';
import { renderPlanisphere } from './render/canvasRenderer.js';
import { attachInputHandlers } from './input/inputHandler.js';
import { isLevelUnlocked } from './core/progress.js';

const canvas = document.getElementById('planisphere-canvas');
const ctx = canvas.getContext('2d');

const hudLevel = document.getElementById('hud-level');
const hudResonance = document.getElementById('hud-resonance');
const hudConstellation = document.getElementById('hud-constellation');
const hudScore = document.getElementById('hud-score');
const hudHazard = document.getElementById('hud-hazard');
const batteryLeftEl = document.getElementById('battery-left');
const batteryRightEl = document.getElementById('battery-right');
const ringButtonsEl = document.getElementById('ring-buttons');
const commissionTitle = document.getElementById('commission-title');
const commissionDesc = document.getElementById('commission-desc');

const btnPluck = document.getElementById('btn-pluck');
const btnPause = document.getElementById('btn-pause');
const btnRestart = document.getElementById('btn-restart');
const btnMute = document.getElementById('btn-mute');
const btnHelp = document.getElementById('btn-help');
const levelSelectEl = document.getElementById('level-select');

const modalOverlay = document.getElementById('modal-overlay');
const modalTitle = document.getElementById('modal-title');
const modalBody = document.getElementById('modal-body');
const btnModalNext = document.getElementById('btn-modal-next');
const btnModalClose = document.getElementById('btn-modal-close');

function resizeCanvas() {
  const dpr = window.devicePixelRatio || 1;
  const rect = canvas.getBoundingClientRect();
  canvas.width = Math.floor(rect.width * dpr);
  canvas.height = Math.floor(rect.height * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

function renderRingButtons() {
  ringButtonsEl.innerHTML = '';
  state.rings.forEach((ring, idx) => {
    const btn = document.createElement('button');
    btn.className = 'ring-btn';
    if (idx === state.selectedRingIndex) btn.classList.add('active');
    if (ring.aligned) btn.classList.add('aligned');

    const deg = getAngleDegrees(ring.angle);
    btn.innerHTML = `<span>${idx + 1}. ${ring.name}</span><span>${deg}°</span>`;
    btn.addEventListener('click', () => {
      state.selectedRingIndex = idx;
      renderRingButtons();
    });
    ringButtonsEl.appendChild(btn);
  });
}

function renderLevelSelect() {
  levelSelectEl.innerHTML = '';
  for (let i = 0; i < state.totalLevels; i++) {
    const btn = document.createElement('button');
    btn.className = 'lvl-btn';
    const unlocked = isLevelUnlocked(i, state.progress);
    const completed = state.progress.completedLevels.includes(i);
    if (i === state.levelIndex) btn.classList.add('active');
    if (completed) btn.classList.add('completed');
    btn.disabled = !unlocked;
    btn.textContent = completed ? `${i + 1}✓` : unlocked ? `${i + 1}` : `${i + 1}🔒`;
    btn.title = unlocked ? `Play Commission ${i + 1}` : `Complete Commission ${i} to unlock`;
    btn.addEventListener('click', () => {
      if (unlocked) startCommission(i);
    });
    levelSelectEl.appendChild(btn);
  }
}

function updateHUD() {
  hudLevel.textContent = `${state.levelIndex + 1} / ${state.totalLevels}`;
  hudResonance.textContent = `${state.resonance}%`;

  const alignedCount = state.rings.filter((r) => r.aligned).length;
  hudConstellation.textContent = `${alignedCount} / ${state.rings.length}`;
  hudScore.textContent = String(state.score);

  // Active hazard status
  const hasActive = state.hazards.some((h) => h.state === 'active');
  const hasWarning = state.hazards.some((h) => h.state === 'warning');
  const hazardState = hasActive ? 'active' : hasWarning ? 'warning' : 'clear';
  hudHazard.className = `hazard-pill ${hazardState}`;
  hudHazard.textContent = hasActive ? 'Barrier!' : hasWarning ? 'Warning' : 'Clear';

  // Portal activation feedback
  if (state.constellationComplete && !state.isComplete) {
    commissionDesc.textContent = 'Sky Portal Open — Press Space or Pluck to complete!';
  }

  const leftPct = Math.round((state.batteries.left / state.batteries.max) * 100);
  const rightPct = Math.round((state.batteries.right / state.batteries.max) * 100);
  batteryLeftEl.style.width = `${leftPct}%`;
  batteryRightEl.style.width = `${rightPct}%`;
  batteryLeftEl.classList.toggle('low', leftPct <= 25);
  batteryRightEl.classList.toggle('low', rightPct <= 25);

  renderLevelSelect();
  renderRingButtons();
}

function showScreen(screenName, { title, body, nextLabel = 'Continue', showNext = true, closeLabel = 'Close' } = {}) {
  state.screen = screenName;
  if (screenName === 'playing') {
    modalOverlay.classList.add('hidden');
    return;
  }
  modalTitle.textContent = title;
  modalBody.textContent = body;
  btnModalNext.textContent = nextLabel;
  btnModalNext.style.display = showNext ? 'inline-block' : 'none';
  btnModalClose.textContent = closeLabel;
  modalOverlay.classList.remove('hidden');
}

function startCommission(index) {
  const level = loadLevel(index);
  commissionTitle.textContent = level.title;
  commissionDesc.textContent = level.description;
  showScreen('playing');
  updateHUD();
}

function togglePause() {
  if (state.screen === 'playing') {
    showScreen('paused', {
      title: 'Workshop Paused',
      body: 'Take a moment to inspect the planisphere or resume your commission.',
      nextLabel: 'Resume',
      closeLabel: 'Restart',
    });
  } else if (state.screen === 'paused') {
    showScreen('playing');
  }
}

function handlePluck() {
  if (state.screen !== 'playing') return;
  const result = pluckPlanisphere();
  if (result.message) {
    commissionDesc.textContent = result.message;
  }
  updateHUD();

  if (state.isFailed) {
    showScreen('game_over', {
      title: 'Commission Failed',
      body: 'Dissonant string tension overloaded the soundboard. Try again!',
      nextLabel: 'Retry Commission',
      closeLabel: 'Close',
    });
    return;
  }

  if (result.complete) {
    const isLast = state.levelIndex + 1 >= state.totalLevels;
    const { rating, totalScore } = result.scoreResult;
    const achText = result.achievements.length
      ? ` Achievements: ${result.achievements.join(', ')}.`
      : '';
    showScreen(isLast ? 'victory' : 'level_complete', {
      title: isLast ? `Final Victory! (Rank ${rating})` : `Commission Complete — Rank ${rating}`,
      body: `${result.level.title}: +${totalScore} pts | Reward: ${result.reward}.${achText}`,
      nextLabel: isLast ? 'Play Again' : 'Next Commission',
      closeLabel: 'Close',
    });
  }
}

function toggleMute() {
  state.muted = !state.muted;
  audio.setMuted(state.muted);
  btnMute.textContent = state.muted ? 'Sound: Off' : 'Sound: On';
}

function showHelp() {
  modalTitle.textContent = 'G1744: Luthier Planisphere';
  modalBody.textContent =
    'Rotate each concentric astrolabe ring until its star nodes align with the soundboard resonators (0°). Drag rings with the mouse, scroll, or use ← / → keys. Press Tab or 1–4 to switch rings, and Space (or Pluck) to test harmonic resonance.';
  btnModalNext.style.display = 'none';
  modalOverlay.classList.remove('hidden');
}

btnPluck.addEventListener('click', handlePluck);
btnPause.addEventListener('click', togglePause);
btnRestart.addEventListener('click', () => startCommission(state.levelIndex));
btnMute.addEventListener('click', toggleMute);
btnHelp.addEventListener('click', showHelp);
btnModalClose.addEventListener('click', () => {
  if (state.screen === 'paused') startCommission(state.levelIndex);
  else showScreen('playing');
});
btnModalNext.addEventListener('click', () => {
  if (state.screen === 'start' || state.screen === 'paused') {
    showScreen('playing');
    return;
  }
  if (state.isFailed || state.screen === 'game_over') {
    startCommission(state.levelIndex);
    return;
  }
  const nextIdx = (state.levelIndex + 1) % state.totalLevels;
  if (nextIdx === 0) state.score = 0;
  startCommission(nextIdx);
});

attachInputHandlers(canvas, {
  onPluck: handlePluck,
  onToggleMute: toggleMute,
  onTogglePause: togglePause,
  onRingSelect: () => updateHUD(),
});

window.addEventListener('resize', resizeCanvas);
resizeCanvas();
startCommission(0);
showScreen('start', {
  title: 'G1744: Luthier Planisphere',
  body: 'Align the celestial star-wheel rings with the acoustic soundboard resonators. Use the level bar above to select any unlocked commission.',
  nextLabel: 'Enter Workshop',
  closeLabel: 'Close',
});

let lastTime = performance.now();
function loop(now) {
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;

  updateEffects(dt);
  const rect = canvas.getBoundingClientRect();
  renderPlanisphere(ctx, rect.width, rect.height);

  requestAnimationFrame(loop);
}

requestAnimationFrame(loop);
