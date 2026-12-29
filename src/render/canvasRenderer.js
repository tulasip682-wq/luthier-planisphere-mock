import { state } from '../core/state.js';
import { drawWorkshopEnvironment } from './workshopRenderer.js';

/**
 * Renders the G1744 Luthier Planisphere onto the HTML5 Canvas.
 */
export function renderPlanisphere(ctx, width, height) {
  ctx.clearRect(0, 0, width, height);

  drawWorkshopEnvironment(ctx, width, height, state.time);

  const cx = width / 2;
  const cy = height * 0.46;
  const maxRadius = Math.min(width, height) * 0.36;

  drawBlueprintGrid(ctx, cx, cy, maxRadius);
  drawSoundboard(ctx, cx, cy, maxRadius);
  drawResonatorMarkers(ctx, cx, cy, maxRadius);
  drawRings(ctx, cx, cy, maxRadius);
  drawHarmonicWaves(ctx, cx, cy);
}

function drawBlueprintGrid(ctx, cx, cy, maxRadius) {
  ctx.save();
  ctx.strokeStyle = 'rgba(212, 168, 83, 0.08)';
  ctx.lineWidth = 1;

  for (let r = maxRadius * 0.25; r <= maxRadius * 1.15; r += maxRadius * 0.22) {
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
  }

  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * 18, cy + Math.sin(a) * 18);
    ctx.lineTo(cx + Math.cos(a) * (maxRadius * 1.1), cy + Math.sin(a) * (maxRadius * 1.1));
    ctx.stroke();
  }
  ctx.restore();
}

function drawSoundboard(ctx, cx, cy, maxRadius) {
  ctx.save();
  const grad = ctx.createRadialGradient(cx, cy, 10, cx, cy, maxRadius * 0.95);
  grad.addColorStop(0, 'rgba(62, 42, 26, 0.45)');
  grad.addColorStop(1, 'rgba(20, 14, 10, 0.1)');

  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(cx, cy, maxRadius * 0.95, 0, Math.PI * 2);
  ctx.fill();

  // Central rosette
  ctx.strokeStyle = 'rgba(212, 168, 83, 0.35)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(cx, cy, maxRadius * 0.16, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = '#0c0907';
  ctx.beginPath();
  ctx.arc(cx, cy, maxRadius * 0.12, 0, Math.PI * 2);
  ctx.fill();

  // Subtle bridge / string lines
  ctx.strokeStyle = 'rgba(240, 230, 210, 0.12)';
  ctx.lineWidth = 1;
  for (let offset = -12; offset <= 12; offset += 6) {
    ctx.beginPath();
    ctx.moveTo(cx + offset, cy - maxRadius * 0.92);
    ctx.lineTo(cx + offset, cy + maxRadius * 0.92);
    ctx.stroke();
  }
  ctx.restore();
}

function drawResonatorMarkers(ctx, cx, cy, maxRadius) {
  ctx.save();
  const rimRadius = maxRadius * 0.98;

  for (const angle of state.resonators) {
    const x = cx + Math.cos(angle) * rimRadius;
    const y = cy + Math.sin(angle) * rimRadius;

    ctx.fillStyle = 'rgba(212, 168, 83, 0.5)';
    ctx.beginPath();
    ctx.arc(x, y, 4.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = 'rgba(212, 168, 83, 0.25)';
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(angle) * (maxRadius * 0.2), cy + Math.sin(angle) * (maxRadius * 0.2));
    ctx.lineTo(x, y);
    ctx.stroke();
  }
  ctx.restore();
}

function drawRings(ctx, cx, cy, maxRadius) {
  for (const ring of state.rings) {
    const r = maxRadius * ring.radiusFactor;
    const isSelected = ring.index === state.selectedRingIndex;

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(ring.angle);

    // Ring body
    ctx.strokeStyle = ring.aligned
      ? '#7ec89b'
      : isSelected
        ? '#ffd57e'
        : ring.color;
    ctx.lineWidth = isSelected ? 4 : 2.5;
    ctx.globalAlpha = isSelected ? 0.95 : 0.65;

    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.stroke();

    // Degree tick marks
    ctx.lineWidth = 1;
    for (let i = 0; i < 24; i++) {
      const a = (i * Math.PI) / 12;
      const inner = r - (i % 6 === 0 ? 10 : 5);
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * inner, Math.sin(a) * inner);
      ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      ctx.stroke();
    }

    // Star nodes on this ring
    for (const nodeAngle of ring.nodes) {
      const nx = Math.cos(nodeAngle) * r;
      const ny = Math.sin(nodeAngle) * r;

      ctx.fillStyle = ring.aligned ? '#7ec89b' : '#ffd57e';
      ctx.beginPath();
      ctx.arc(nx, ny, isSelected ? 7 : 5.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = '#140f0b';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }

    ctx.restore();
  }
}

function drawHarmonicWaves(ctx, cx, cy) {
  ctx.save();
  for (const w of state.waves) {
    ctx.strokeStyle = w.color;
    ctx.globalAlpha = Math.max(0, w.alpha);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, cy, w.radius, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
}
