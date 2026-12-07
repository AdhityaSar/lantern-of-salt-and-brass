// Procedural gouache & woodcut-ink painterly primitives for Cairnwatch scenes.

export function createRng(seed) {
  let s = seed >>> 0;
  return function next() {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

let cachedGrain = null;

export function getPaperGrain() {
  if (cachedGrain) return cachedGrain;
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const g = c.getContext('2d');
  const rng = createRng(90421);
  const img = g.createImageData(256, 256);
  for (let i = 0; i < img.data.length; i += 4) {
    const v = 122 + Math.floor((rng() - 0.5) * 38);
    img.data[i] = v + 6;
    img.data[i + 1] = v + 2;
    img.data[i + 2] = v - 5;
    img.data[i + 3] = 20;
  }
  g.putImageData(img, 0, 0);
  // Subtle cold-press watercolor tooth fibers
  g.strokeStyle = 'rgba(248, 232, 204, 0.045)';
  g.lineWidth = 1;
  for (let i = 0; i < 80; i += 1) {
    const x = rng() * 256;
    const y = rng() * 256;
    const len = 10 + rng() * 28;
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x + len, y + (rng() - 0.5) * 2.4);
    g.stroke();
  }
  cachedGrain = c;
  return c;
}

export function applyPaperOverlay(ctx, w, h) {
  const pattern = ctx.createPattern(getPaperGrain(), 'repeat');
  if (!pattern) return;
  ctx.save();
  ctx.globalCompositeOperation = 'overlay';
  ctx.globalAlpha = 0.52;
  ctx.fillStyle = pattern;
  ctx.fillRect(0, 0, w, h);
  ctx.restore();
}

export function paintSkyWash(ctx, x, y, w, h, stops, seed = 101, warmClouds = true) {
  const rng = createRng(seed);
  const grad = ctx.createLinearGradient(x, y, x, y + h);
  for (const [offset, color] of stops) {
    grad.addColorStop(offset, color);
  }
  ctx.fillStyle = grad;
  ctx.fillRect(x, y, w, h);

  // Sculpted painterly maritime cloud banks (billowing silhouettes with sunlit undersides!)
  ctx.save();
  const bankCount = Math.max(3, Math.round(w / 240));
  for (let b = 0; b < bankCount; b += 1) {
    const bx = x + (b + 0.35 + (rng() - 0.5) * 0.4) * (w / bankCount);
    const by = y + h * (0.24 + rng() * 0.44);
    const span = 90 + rng() * 115;

    // Cool cloud upper body
    ctx.fillStyle = warmClouds ? 'rgba(28, 48, 72, 0.42)' : 'rgba(18, 32, 52, 0.48)';
    ctx.beginPath();
    ctx.moveTo(bx - span, by + 16);
    ctx.quadraticCurveTo(bx - span * 0.65, by - 26, bx - span * 0.2, by - 14);
    ctx.quadraticCurveTo(bx + span * 0.12, by - 42, bx + span * 0.48, by - 16);
    ctx.quadraticCurveTo(bx + span * 0.85, by - 22, bx + span, by + 16);
    ctx.closePath();
    ctx.fill();

    // Warm sunlit apricot/amber under-rim along lower cloud edge
    if (warmClouds && by > y + h * 0.35) {
      const rimGrad = ctx.createLinearGradient(bx, by - 4, bx, by + 20);
      rimGrad.addColorStop(0, 'rgba(246, 178, 108, 0.28)');
      rimGrad.addColorStop(1, 'rgba(246, 178, 108, 0)');
      ctx.fillStyle = rimGrad;
      ctx.beginPath();
      ctx.ellipse(bx, by + 12, span * 0.88, 12, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Soft horizon atmospheric haze veil
  const haze = ctx.createLinearGradient(x, y + h * 0.72, x, y + h);
  haze.addColorStop(0, 'rgba(244, 194, 134, 0)');
  haze.addColorStop(1, warmClouds ? 'rgba(242, 184, 120, 0.16)' : 'rgba(128, 172, 200, 0.14)');
  ctx.fillStyle = haze;
  ctx.fillRect(x, y + h * 0.72, w, h * 0.28);
  ctx.restore();
}

export function paintCrescentMoon(ctx, cx, cy, r) {
  ctx.save();
  paintLanternHalo(ctx, cx, cy, r * 3.6, 'rgba(255, 246, 214, 0.45)', 'rgba(180, 214, 232, 0.16)', 1);
  ctx.fillStyle = '#fdf3d2';
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#15273e';
  ctx.beginPath();
  ctx.arc(cx + r * 0.42, cy - r * 0.16, r * 0.88, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function paintWoodPlanks(ctx, x, y, w, h, vertical = true, baseColors = ['#3b2419', '#482d1f', '#2e1b13'], seed = 51) {
  const rng = createRng(seed);
  ctx.save();
  if (vertical) {
    const plankW = 36;
    for (let px = x; px < x + w; px += plankW) {
      const pw = Math.min(plankW, x + w - px);
      ctx.fillStyle = baseColors[Math.floor(rng() * baseColors.length)];
      ctx.fillRect(px, y, pw, h);
      // Subtle wood grain lines
      ctx.strokeStyle = 'rgba(15, 8, 5, 0.24)';
      ctx.lineWidth = 1;
      for (let g = 0; g < 3; g += 1) {
        const gx = px + 6 + g * 10 + (rng() - 0.5) * 4;
        ctx.beginPath();
        ctx.moveTo(gx, y);
        ctx.lineTo(gx + (rng() - 0.5) * 4, y + h);
        ctx.stroke();
      }
      // Plank seam
      ctx.strokeStyle = 'rgba(12, 7, 4, 0.58)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(px, y);
      ctx.lineTo(px, y + h);
      ctx.stroke();
    }
  } else {
    const plankH = 22;
    for (let py = y; py < y + h; py += plankH) {
      const ph = Math.min(plankH, y + h - py);
      ctx.fillStyle = baseColors[Math.floor(rng() * baseColors.length)];
      ctx.fillRect(x, py, w, ph);
      ctx.strokeStyle = 'rgba(10, 6, 4, 0.55)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(x, py);
      ctx.lineTo(x + w, py);
      ctx.stroke();
      // Subtle plank highlight
      ctx.strokeStyle = 'rgba(232, 186, 126, 0.08)';
      ctx.beginPath();
      ctx.moveTo(x, py + 2);
      ctx.lineTo(x + w, py + 2);
      ctx.stroke();
    }
  }
  ctx.restore();
}

export function paintStoneMasonry(ctx, x, y, w, h, palette = ['#2b3948', '#22303e', '#344556'], seed = 88) {
  const rng = createRng(seed);
  ctx.save();
  const rowH = 26;
  for (let row = 0; y + row * rowH < y + h; row += 1) {
    const ry = y + row * rowH;
    let cx = x - (row % 2) * 28;
    while (cx < x + w) {
      const bw = 44 + Math.floor(rng() * 34);
      ctx.fillStyle = palette[Math.floor(rng() * palette.length)];
      ctx.fillRect(cx + 1, ry + 1, bw - 2, rowH - 2);
      ctx.strokeStyle = 'rgba(8, 13, 20, 0.52)';
      ctx.lineWidth = 1.4;
      ctx.strokeRect(cx + 1, ry + 1, bw - 2, rowH - 2);
      ctx.strokeStyle = 'rgba(210, 224, 238, 0.08)';
      ctx.beginPath();
      ctx.moveTo(cx + 3, ry + 3);
      ctx.lineTo(cx + bw - 5, ry + 3);
      ctx.stroke();
      cx += bw;
    }
  }
  ctx.restore();
}

export function paintBrushDabs(ctx, x, y, w, h, palette, count, seed = 77) {
  const rng = createRng(seed);
  ctx.save();
  for (let i = 0; i < count; i += 1) {
    const px = x + rng() * w;
    const py = y + rng() * h;
    const rx = 12 + rng() * 36;
    const ry = 2.5 + rng() * 7;
    const angle = (rng() - 0.5) * 0.22;
    ctx.fillStyle = palette[Math.floor(rng() * palette.length)];
    ctx.globalAlpha = 0.09 + rng() * 0.14;
    ctx.beginPath();
    ctx.ellipse(px, py, rx, ry, angle, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export function paintStars(ctx, w, maxY, count, seed = 313, time = 0) {
  const rng = createRng(seed);
  ctx.save();
  for (let i = 0; i < count; i += 1) {
    const x = rng() * w;
    const y = rng() * maxY;
    const r = 0.7 + rng() * 1.4;
    const phase = rng() * Math.PI * 2;
    const twinkle = 0.55 + 0.45 * Math.sin(time * (1.2 + rng() * 1.6) + phase);
    ctx.fillStyle = i % 4 === 0 ? '#ffe0a6' : '#e0f0ff';
    ctx.globalAlpha = (0.32 + rng() * 0.52) * twinkle;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export function paintLanternHalo(ctx, x, y, radius, colorCore = '#fff2c2', colorMid = 'rgba(246, 174, 78, 0.34)', flicker = 1) {
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  const r = radius * flicker;
  const g = ctx.createRadialGradient(x, y, 2, x, y, r);
  g.addColorStop(0, colorCore);
  g.addColorStop(0.24, colorMid);
  g.addColorStop(0.65, 'rgba(220, 128, 48, 0.08)');
  g.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function paintLightShaft(ctx, x1, y1, x2, y2, widthStart, widthEnd, color = 'rgba(248, 212, 134, 0.16)') {
  const angle = Math.atan2(y2 - y1, x2 - x1);
  const nx = -Math.sin(angle);
  const ny = Math.cos(angle);
  const grad = ctx.createLinearGradient(x1, y1, x2, y2);
  grad.addColorStop(0, color);
  grad.addColorStop(0.75, color.replace(/[\d.]+\)$/, '0.07)'));
  grad.addColorStop(1, 'rgba(0, 0, 0, 0)');

  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(x1 + nx * widthStart, y1 + ny * widthStart);
  ctx.lineTo(x1 - nx * widthStart, y1 - ny * widthStart);
  ctx.lineTo(x2 - nx * widthEnd, y2 - ny * widthEnd);
  ctx.lineTo(x2 + nx * widthEnd, y2 + ny * widthEnd);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export function paintWaterRipples(ctx, x, y, w, h, reflections, time) {
  ctx.save();
  for (let i = 0; i < 32; i += 1) {
    const ry = y + (i / 32) * h;
    const t = i / 32;
    const wave = Math.sin(time * 1.4 + i * 0.9) * (6 + t * 14);
    const bandW = 42 + (i % 5) * 32;
    const bx = x + ((i * 157 + wave) % (w - bandW));
    ctx.fillStyle = i % 3 === 0 ? 'rgba(242, 182, 112, 0.16)' : 'rgba(138, 188, 218, 0.13)';
    ctx.fillRect(bx, ry, bandW, 1.4 + t * 1.6);
  }

  for (const ref of reflections) {
    for (let j = 0; j < 14; j += 1) {
      const f = j / 14;
      const ry = y + 6 + f * (h - 10);
      const sway = Math.sin(time * 2.4 + j * 1.15 + ref.x * 0.02) * (3 + f * 8);
      const rw = (16 + (1 - f) * 24) * (ref.scale ?? 1);
      ctx.fillStyle = ref.color;
      ctx.globalAlpha = (1 - f) * 0.34;
      ctx.beginPath();
      ctx.ellipse(ref.x + sway, ry, rw, 2 + f * 1.5, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

export function drawRoundedRect(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

export function inkOutline(ctx, strokeStyle = '#141923', lineWidth = 2.2) {
  ctx.strokeStyle = strokeStyle;
  ctx.lineWidth = lineWidth;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.stroke();
}

export function drawHotspotGleam(ctx, x, y, time, active = false) {
  const pulse = 0.55 + 0.45 * Math.sin(time * 3.1 + x * 0.03);
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  const r = active ? 20 : 12 + pulse * 4;
  const g = ctx.createRadialGradient(x, y, 1, x, y, r);
  g.addColorStop(0, active ? 'rgba(255, 240, 178, 0.88)' : `rgba(252, 212, 126, ${0.38 * pulse})`);
  g.addColorStop(0.5, active ? 'rgba(244, 180, 74, 0.30)' : `rgba(244, 180, 74, ${0.12 * pulse})`);
  g.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = active ? 'rgba(255, 244, 200, 0.92)' : `rgba(255, 224, 152, ${0.52 * pulse})`;
  ctx.lineWidth = active ? 1.8 : 1.2;
  const arm = active ? 8.5 : 4.5 + pulse * 2;
  ctx.beginPath();
  ctx.moveTo(x - arm, y);
  ctx.lineTo(x + arm, y);
  ctx.moveTo(x, y - arm);
  ctx.lineTo(x, y + arm);
  ctx.stroke();
  ctx.restore();
}
