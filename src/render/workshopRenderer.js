import { state } from '../core/state.js';

/**
 * Renders the 2D 1744 acoustic luthier workshop environment:
 * atmospheric background, arched starlight window, wooden workbenches,
 * instrument components, decorative tools, and floating dust motes.
 */

const DUST_MOTES = Array.from({ length: 28 }, (_, i) => ({
  xFrac: ((i * 37) % 100) / 100,
  yFrac: ((i * 53) % 100) / 100,
  r: 0.8 + (i % 3) * 0.6,
  speed: 0.008 + (i % 5) * 0.003,
  phase: i * 0.7,
}));

export function drawWorkshopEnvironment(ctx, width, height, time) {
  drawAtmosphericBackground(ctx, width, height, time);
  drawArchedWindow(ctx, width, height, time);
  drawWallToolsAndBlueprints(ctx, width, height);
  drawWoodenBenches(ctx, width, height);
  drawBenchEquipment(ctx, width, height, time);
  drawTensionHazards(ctx, width, height, time);
  drawDustMotes(ctx, width, height, time);
}

function drawAtmosphericBackground(ctx, width, height, time) {
  const flicker = Math.sin(time * 3.1) * 0.02 + Math.sin(time * 7.3) * 0.01;
  const bgGrad = ctx.createRadialGradient(
    width * 0.5,
    height * 0.45,
    Math.min(width, height) * 0.08,
    width * 0.5,
    height * 0.5,
    Math.max(width, height) * 0.75
  );
  bgGrad.addColorStop(0, `rgba(54, 37, 24, ${0.95 + flicker})`);
  bgGrad.addColorStop(0.55, '#1d140e');
  bgGrad.addColorStop(1, '#0b0806');

  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, width, height);

  // Subtle vertical timber wall planks
  ctx.save();
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.22)';
  ctx.lineWidth = 1;
  const plankWidth = Math.max(64, width / 14);
  for (let x = plankWidth; x < width; x += plankWidth) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, height * 0.78);
    ctx.stroke();
  }
  ctx.restore();
}

function drawArchedWindow(ctx, width, height, time) {
  const winW = Math.min(120, width * 0.12);
  const winH = Math.min(170, height * 0.26);
  const wx = width * 0.12;
  const wy = height * 0.14;

  ctx.save();
  // Night sky inside window
  ctx.beginPath();
  ctx.arc(wx + winW / 2, wy + winW / 2, winW / 2, Math.PI, 0);
  ctx.lineTo(wx + winW, wy + winH);
  ctx.lineTo(wx, wy + winH);
  ctx.closePath();

  const skyGrad = ctx.createLinearGradient(wx, wy, wx, wy + winH);
  skyGrad.addColorStop(0, '#0d1526');
  skyGrad.addColorStop(1, '#1c263b');
  ctx.fillStyle = skyGrad;
  ctx.fill();

  // Twinkling stars in window
  ctx.fillStyle = '#f5e6c8';
  const stars = [
    [0.3, 0.28],
    [0.65, 0.22],
    [0.48, 0.45],
    [0.72, 0.52],
    [0.25, 0.6],
  ];
  stars.forEach(([sx, sy], idx) => {
    const alpha = 0.45 + 0.45 * Math.sin(time * 2 + idx * 1.4);
    ctx.globalAlpha = alpha;
    ctx.beginPath();
    ctx.arc(wx + winW * sx, wy + winH * sy, 1.4, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.globalAlpha = 1;

  // Reachable Sky Portal opens in the arched window when constellation is aligned
  if (state.constellationComplete) {
    const px = wx + winW * 0.5;
    const py = wy + winH * 0.45;
    const pulse = 1 + Math.sin(time * 4) * 0.08;
    const portalGrad = ctx.createRadialGradient(px, py, 2, px, py, winW * 0.42 * pulse);
    portalGrad.addColorStop(0, 'rgba(126, 200, 155, 0.95)');
    portalGrad.addColorStop(0.55, 'rgba(212, 168, 83, 0.5)');
    portalGrad.addColorStop(1, 'rgba(126, 200, 155, 0)');
    ctx.fillStyle = portalGrad;
    ctx.beginPath();
    ctx.arc(px, py, winW * 0.42 * pulse, 0, Math.PI * 2);
    ctx.fill();

    // Rotating portal astrolabe ring
    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(time * 1.2);
    ctx.strokeStyle = 'rgba(255, 231, 163, 0.75)';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([5, 4]);
    ctx.beginPath();
    ctx.arc(0, 0, winW * 0.26 * pulse, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // Window mullions & frame
  ctx.strokeStyle = '#3a2718';
  ctx.lineWidth = 4;
  ctx.stroke();

  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(wx + winW / 2, wy);
  ctx.lineTo(wx + winW / 2, wy + winH);
  ctx.moveTo(wx, wy + winH * 0.52);
  ctx.lineTo(wx + winW, wy + winH * 0.52);
  ctx.stroke();
  ctx.restore();
}

function drawWallToolsAndBlueprints(ctx, width, height) {
  ctx.save();
  // Hanging blueprint scroll on right wall
  const bx = width * 0.82;
  const by = height * 0.16;
  const bw = Math.min(130, width * 0.13);
  const bh = Math.min(90, height * 0.14);

  ctx.fillStyle = 'rgba(218, 200, 165, 0.12)';
  ctx.strokeStyle = 'rgba(212, 168, 83, 0.28)';
  ctx.lineWidth = 1.5;
  ctx.fillRect(bx, by, bw, bh);
  ctx.strokeRect(bx, by, bw, bh);

  // Blueprint violin outline sketch
  ctx.strokeStyle = 'rgba(212, 168, 83, 0.22)';
  ctx.beginPath();
  ctx.ellipse(bx + bw * 0.5, by + bh * 0.36, bw * 0.14, bh * 0.18, 0, 0, Math.PI * 2);
  ctx.ellipse(bx + bw * 0.5, by + bh * 0.68, bw * 0.19, bh * 0.2, 0, 0, Math.PI * 2);
  ctx.stroke();

  // Hanging calipers & chisels on left-center wall
  const rackX = width * 0.26;
  const rackY = height * 0.22;
  ctx.strokeStyle = '#4a3220';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(rackX - 45, rackY);
  ctx.lineTo(rackX + 45, rackY);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(200, 185, 160, 0.4)';
  ctx.lineWidth = 2;
  for (let i = -30; i <= 30; i += 20) {
    ctx.beginPath();
    ctx.moveTo(rackX + i, rackY);
    ctx.lineTo(rackX + i, rackY + 32);
    ctx.stroke();
  }
  ctx.restore();
}

function drawWoodenBenches(ctx, width, height) {
  const benchTopY = height * 0.78;
  const benchH = height - benchTopY;

  ctx.save();
  // Main workbench surface
  const woodGrad = ctx.createLinearGradient(0, benchTopY, 0, height);
  woodGrad.addColorStop(0, '#4a301d');
  woodGrad.addColorStop(0.15, '#3b2516');
  woodGrad.addColorStop(1, '#1e120a');

  ctx.fillStyle = woodGrad;
  ctx.fillRect(0, benchTopY, width, benchH);

  // Bench front bevel highlight
  ctx.strokeStyle = 'rgba(212, 168, 83, 0.22)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, benchTopY);
  ctx.lineTo(width, benchTopY);
  ctx.stroke();

  // Subtle wood grain lines
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.18)';
  ctx.lineWidth = 1;
  for (let y = benchTopY + 14; y < height; y += 18) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(width, y + Math.sin(y) * 3);
    ctx.stroke();
  }

  // Central planisphere brass-and-oak pedestal
  const cx = width * 0.5;
  const pedW = Math.min(240, width * 0.24);
  ctx.fillStyle = '#2d1c10';
  ctx.strokeStyle = 'rgba(212, 168, 83, 0.35)';
  ctx.lineWidth = 1.5;
  ctx.fillRect(cx - pedW / 2, benchTopY - 10, pedW, 18);
  ctx.strokeRect(cx - pedW / 2, benchTopY - 10, pedW, 18);
  ctx.restore();
}

function drawBenchEquipment(ctx, width, height, time) {
  const by = height * 0.78;
  ctx.save();

  // Left side: carved violin soundboard blank & hand plane
  const lx = width * 0.16;
  ctx.fillStyle = '#7c4d2b';
  ctx.strokeStyle = '#a87042';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.ellipse(lx, by + 18, 28, 12, -0.15, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Tuning fork
  const fx = width * 0.26;
  ctx.strokeStyle = '#c8b89a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(fx, by + 28);
  ctx.lineTo(fx, by + 12);
  ctx.moveTo(fx - 5, by + 12);
  ctx.lineTo(fx - 5, by - 4);
  ctx.moveTo(fx + 5, by + 12);
  ctx.lineTo(fx + 5, by - 4);
  ctx.stroke();

  // Right side: varnish bottle & flickering workshop candle
  const rx = width * 0.82;
  ctx.fillStyle = 'rgba(165, 95, 35, 0.65)';
  ctx.fillRect(rx - 32, by - 6, 16, 24);
  ctx.fillStyle = '#d4a853';
  ctx.fillRect(rx - 28, by - 11, 8, 5);

  // Candle
  const cx = rx + 12;
  ctx.fillStyle = '#e8dcc4';
  ctx.fillRect(cx - 5, by - 10, 10, 28);

  const flameScale = 1 + Math.sin(time * 9) * 0.12;
  const glow = ctx.createRadialGradient(cx, by - 18, 2, cx, by - 18, 42 * flameScale);
  glow.addColorStop(0, 'rgba(255, 215, 110, 0.55)');
  glow.addColorStop(1, 'rgba(255, 160, 50, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(cx, by - 18, 42 * flameScale, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#ffd57e';
  ctx.beginPath();
  ctx.ellipse(cx, by - 16, 3.5, 6.5 * flameScale, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function drawTensionHazards(ctx, width, height, time) {
  if (!state.hazards || state.hazards.length === 0) return;

  ctx.save();
  for (const hazard of state.hazards) {
    if (hazard.state === 'clear') continue;

    const x = hazard.routeBenchIndex === 0 ? width * 0.28 : width * 0.72;
    const topY = height * 0.2;
    const bottomY = height * 0.78;
    const isActive = hazard.state === 'active';

    // Warning or active dissonant string barrier with glow
    ctx.strokeStyle = isActive ? '#e05a47' : '#e6a23c';
    ctx.shadowColor = isActive ? '#e05a47' : '#e6a23c';
    ctx.shadowBlur = isActive ? 10 : 4;
    ctx.lineWidth = isActive ? 3 : 1.5;
    ctx.globalAlpha = isActive ? 0.9 : 0.45 + 0.35 * Math.sin(time * 12);

    const strings = isActive ? 3 : 1;
    for (let s = 0; s < strings; s++) {
      const offset = (s - (strings - 1) / 2) * 7;
      const vib = isActive ? Math.sin(time * 45 + s) * 4 : 0;
      ctx.beginPath();
      ctx.moveTo(x + offset, topY);
      ctx.quadraticCurveTo(x + offset + vib, (topY + bottomY) / 2, x + offset, bottomY);
      ctx.stroke();
    }

    // Warning indicator badge
    ctx.globalAlpha = 0.9;
    ctx.fillStyle = isActive ? '#e05a47' : '#e6a23c';
    ctx.beginPath();
    ctx.arc(x, topY - 12, 6, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawDustMotes(ctx, width, height, time) {
  ctx.save();
  ctx.fillStyle = '#ffd57e';
  for (const m of DUST_MOTES) {
    const x = ((m.xFrac + time * m.speed) % 1) * width;
    const y = ((m.yFrac + Math.sin(time * 0.6 + m.phase) * 0.03 + 1) % 1) * height * 0.8;
    ctx.globalAlpha = 0.12 + 0.12 * Math.sin(time * 1.5 + m.phase);
    ctx.beginPath();
    ctx.arc(x, y, m.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}
