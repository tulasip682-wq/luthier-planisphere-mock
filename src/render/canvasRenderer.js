import { state } from '../core/state.js';
import { drawWorkshopEnvironment } from './workshopRenderer.js';

/**
 * Renders the G1744 Luthier Planisphere onto the HTML5 Canvas.
 */
export function renderPlanisphere(ctx, width, height) {
  ctx.clearRect(0, 0, width, height);

  ctx.save();
  ctx.translate(state.cameraX, 0);

  drawWorkshopEnvironment(ctx, width, height, state.time);

  const cx = width / 2;
  const cy = height * 0.46;
  const maxRadius = Math.min(width, height) * 0.36;

  drawBlueprintGrid(ctx, cx, cy, maxRadius);
  drawSoundboard(ctx, cx, cy, maxRadius);
  drawResonatorMarkers(ctx, cx, cy, maxRadius);
  drawRings(ctx, cx, cy, maxRadius);
  drawHarmonicWaves(ctx, cx, cy);

  ctx.restore();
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
    const visualState = ring.getState(isSelected);

    const stateColors = {
      aligned: '#7ec89b',
      pulsing: '#ffe7a3',
      selected: '#ffd57e',
      idle: ring.color,
    };
    const strokeColor = stateColors[visualState];

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(ring.angle);

    // Rotating star-wheel mask band
    ctx.strokeStyle = 'rgba(18, 12, 8, 0.55)';
    ctx.lineWidth = 12;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.stroke();

    // Star-wheel mask apertures
    ctx.strokeStyle = strokeColor;
    ctx.lineWidth = 3;
    ctx.globalAlpha = visualState === 'idle' ? 0.5 : 0.9;
    for (const ap of ring.maskApertures) {
      ctx.beginPath();
      ctx.arc(0, 0, r, ap.center - ap.span / 2, ap.center + ap.span / 2);
      ctx.stroke();
    }

    // Ring main fret rim
    ctx.strokeStyle = strokeColor;
    ctx.lineWidth = isSelected ? 3.5 : 2;
    ctx.globalAlpha = isSelected || visualState === 'aligned' ? 0.95 : 0.65;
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

    // Visible constellation pattern connecting nodes on this ring
    if (ring.nodes.length >= 2) {
      ctx.save();
      ctx.strokeStyle = strokeColor;
      ctx.globalAlpha = 0.25 + ring.revealProgress * 0.7;
      ctx.lineWidth = 1.5 + ring.revealProgress * 1.5;
      if (ring.revealProgress < 0.5) {
        ctx.setLineDash([4, 4]);
      }
      ctx.beginPath();
      ring.nodes.forEach((node, idx) => {
        const nx = Math.cos(node.localAngle) * r;
        const ny = Math.sin(node.localAngle) * r;
        if (idx === 0) ctx.moveTo(nx, ny);
        else ctx.lineTo(nx, ny);
      });
      ctx.closePath();
      ctx.stroke();
      ctx.restore();
    }

    // Star nodes on this ring
    for (const node of ring.nodes) {
      const nx = Math.cos(node.localAngle) * r;
      const ny = Math.sin(node.localAngle) * r;
      const shimmer = ring.aligned ? Math.sin(state.time * 4 + node.localAngle) * 1.2 : 0;
      const pulseBoost = node.pulse * 4 + shimmer;

      if (node.pulse > 0 || visualState === 'aligned') {
        ctx.fillStyle = strokeColor;
        ctx.globalAlpha = 0.25 + node.pulse * 0.4;
        ctx.beginPath();
        ctx.arc(nx, ny, (isSelected ? 10 : 8) + pulseBoost, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.globalAlpha = 1;
      ctx.fillStyle = strokeColor;
      ctx.beginPath();
      ctx.arc(nx, ny, (isSelected ? 6.5 : 5) + pulseBoost * 0.35, 0, Math.PI * 2);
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
