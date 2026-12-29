import { state } from '../core/state.js';
import { rotateRing, dashRotateRing, navigateBench, balanceBatteries, sootheTension } from '../game/planisphere.js';
import { checkValidInteraction } from '../game/collision.js';

/**
 * Handles pointer drag, mouse wheel, and keyboard controls for the planisphere.
 */
export function attachInputHandlers(canvas, { onPluck, onToggleMute, onTogglePause, onRingSelect }) {
  let isDragging = false;
  let lastAngle = 0;

  function getPointerAngle(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    const cx = rect.left + rect.width / 2 + state.cameraX;
    const cy = rect.top + rect.height * 0.46;
    return Math.atan2(clientY - cy, clientX - cx);
  }

  function pickClosestRing(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    const cx = rect.left + rect.width / 2 + state.cameraX;
    const cy = rect.top + rect.height * 0.46;
    const dist = Math.hypot(clientX - cx, clientY - cy);
    const maxRadius = Math.min(rect.width, rect.height) * 0.36;

    let bestIdx = state.selectedRingIndex;
    let bestDiff = Infinity;
    for (const ring of state.rings) {
      const r = maxRadius * ring.radiusFactor;
      const d = Math.abs(dist - r);
      if (d < bestDiff) {
        bestDiff = d;
        bestIdx = ring.index;
      }
    }
    state.selectedRingIndex = bestIdx;
    onRingSelect?.(bestIdx);
  }

  canvas.addEventListener('pointerdown', (e) => {
    const rect = canvas.getBoundingClientRect();
    const hit = checkValidInteraction(
      e.clientX - rect.left,
      e.clientY - rect.top,
      state,
      rect.width,
      rect.height
    );

    if (hit.type === 'node' || hit.type === 'ring') {
      state.selectedRingIndex = hit.ringIndex;
      state.rings[hit.ringIndex]?.triggerPulse();
      onRingSelect?.(hit.ringIndex);
    } else if (hit.type === 'bench') {
      sootheTension();
    } else {
      pickClosestRing(e.clientX, e.clientY);
      state.rings[state.selectedRingIndex]?.triggerPulse();
    }

    isDragging = true;
    lastAngle = getPointerAngle(e.clientX, e.clientY);
    canvas.setPointerCapture(e.pointerId);
  });

  canvas.addEventListener('pointermove', (e) => {
    if (!isDragging) return;
    const currentAngle = getPointerAngle(e.clientX, e.clientY);
    let delta = currentAngle - lastAngle;
    if (delta > Math.PI) delta -= Math.PI * 2;
    if (delta < -Math.PI) delta += Math.PI * 2;
    lastAngle = currentAngle;
    rotateRing(state.selectedRingIndex, delta);
  });

  canvas.addEventListener('pointerup', (e) => {
    isDragging = false;
    if (canvas.hasPointerCapture(e.pointerId)) {
      canvas.releasePointerCapture(e.pointerId);
    }
  });

  canvas.addEventListener('wheel', (e) => {
    e.preventDefault();
    const step = (e.deltaY > 0 ? 1 : -1) * (Math.PI / 60);
    rotateRing(state.selectedRingIndex, step);
  }, { passive: false });

  window.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
      if (e.shiftKey) dashRotateRing(state.selectedRingIndex, -1);
      else rotateRing(state.selectedRingIndex, -Math.PI / 45);
    } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
      if (e.shiftKey) dashRotateRing(state.selectedRingIndex, 1);
      else rotateRing(state.selectedRingIndex, Math.PI / 45);
    } else if (e.key === 'q' || e.key === 'Q') {
      navigateBench(-1);
    } else if (e.key === 'e' || e.key === 'E') {
      navigateBench(1);
    } else if (e.key === 'Tab') {
      e.preventDefault();
      state.selectedRingIndex = (state.selectedRingIndex + 1) % state.rings.length;
      onRingSelect?.(state.selectedRingIndex);
    } else if (e.key >= '1' && e.key <= '4') {
      const idx = Number(e.key) - 1;
      if (idx < state.rings.length) {
        state.selectedRingIndex = idx;
        onRingSelect?.(idx);
      }
    } else if (e.key === ' ') {
      e.preventDefault();
      onPluck?.();
    } else if (e.key === 'm' || e.key === 'M') {
      onToggleMute?.();
    } else if (e.key === 'p' || e.key === 'P' || e.key === 'Escape') {
      onTogglePause?.();
    } else if (e.key === 'b' || e.key === 'B') {
      balanceBatteries();
    }
  });
}
