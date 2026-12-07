// Silhouette-first articulated characters and richly illustrated close-up dialogue portraits.

import { inkOutline, paintLanternHalo } from './painter.js';

function drawGroundShadow(ctx, x, y, rx) {
  ctx.save();
  ctx.fillStyle = 'rgba(6, 10, 18, 0.50)';
  ctx.beginPath();
  ctx.ellipse(x, y + 3, rx, rx * 0.26, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawMaren(ctx, x, y, opts = {}) {
  const scale = opts.scale ?? 1;
  const facing = opts.facing ?? 1;
  const stride = opts.stride ?? 0;
  const walking = Boolean(opts.walking);
  const time = opts.time ?? 0;
  const reach = opts.reach ?? 0;
  const rimColor = opts.rimColor ?? '#f7cf86';

  const bob = walking ? Math.abs(Math.sin(stride)) * 4.5 : Math.sin(time * 2.1) * 1.4;
  const legSwing = walking ? Math.sin(stride) * 16 : 0;
  const scarfWave = Math.sin(time * 4.2 + stride * 0.6) * (walking ? 7 : 3.5);
  const blink = (time % 4.6) > 4.46;

  drawGroundShadow(ctx, x, y, 28 * scale);

  ctx.save();
  ctx.translate(x, y - bob);
  ctx.scale(facing * scale, scale);

  // Back & front boots
  ctx.fillStyle = '#1b2330';
  ctx.beginPath();
  ctx.roundRect(-10 - legSwing * 0.55, -52, 12, 48, 4);
  ctx.fill();
  inkOutline(ctx, '#0c1017', 2);

  ctx.fillStyle = '#283446';
  ctx.beginPath();
  ctx.roundRect(1 + legSwing * 0.55, -52, 12, 48, 4);
  ctx.fill();
  inkOutline(ctx, '#0c1017', 2);

  // Leather sea-boot cuffs
  ctx.fillStyle = '#533824';
  ctx.fillRect(-11 - legSwing * 0.55, -18, 15, 16);
  ctx.fillRect(0 + legSwing * 0.55, -18, 15, 16);

  // Flowing ochre surveyor's rain-cloak with draped fold shading
  const cloakGrad = ctx.createLinearGradient(-30, -138, 30, -32);
  cloakGrad.addColorStop(0, '#e5a744');
  cloakGrad.addColorStop(0.55, '#c27e26');
  cloakGrad.addColorStop(1, '#754416');
  ctx.fillStyle = cloakGrad;
  ctx.beginPath();
  ctx.moveTo(-14, -132);
  ctx.quadraticCurveTo(-36 - scarfWave * 0.35, -86, -34 - legSwing * 0.25, -36);
  ctx.quadraticCurveTo(0, -24, 29 + legSwing * 0.2, -38);
  ctx.quadraticCurveTo(26, -86, 16, -132);
  ctx.closePath();
  ctx.fill();
  inkOutline(ctx, '#16100b', 2.4);

  // Cloak vertical shadow fold & brass buttons
  ctx.strokeStyle = 'rgba(72, 40, 12, 0.45)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-8, -118);
  ctx.quadraticCurveTo(-18, -78, -16, -38);
  ctx.stroke();

  ctx.fillStyle = '#f6d178';
  for (let b = 0; b < 3; b += 1) {
    ctx.beginPath();
    ctx.arc(8, -104 + b * 18, 2.2, 0, Math.PI * 2);
    ctx.fill();
  }

  // Rim highlight catching nearest lantern
  ctx.strokeStyle = rimColor;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(15, -126);
  ctx.quadraticCurveTo(25, -84, 26 + legSwing * 0.18, -42);
  ctx.stroke();

  // Crossbody surveyor's leather satchel
  ctx.strokeStyle = '#3a2214';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-12, -124);
  ctx.lineTo(15, -72);
  ctx.stroke();

  ctx.fillStyle = '#5e341c';
  ctx.beginPath();
  ctx.roundRect(4, -80, 23, 21, 4);
  ctx.fill();
  inkOutline(ctx, '#18100c', 1.8);
  ctx.fillStyle = '#f2c86b';
  ctx.fillRect(12, -72, 6, 5);

  if (reach > 0) {
    const ext = Math.sin(Math.min(1, reach * 2.2) * Math.PI) * 18;
    ctx.strokeStyle = '#c8862d';
    ctx.lineWidth = 9;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(12, -108);
    ctx.lineTo(26 + ext, -102 - ext * 0.3);
    ctx.stroke();
    ctx.fillStyle = '#f0c4a0';
    ctx.beginPath();
    ctx.arc(28 + ext, -102 - ext * 0.3, 5, 0, Math.PI * 2);
    ctx.fill();
  }

  // Fluttering sea-teal scarf
  ctx.fillStyle = '#2d8f92';
  ctx.beginPath();
  ctx.moveTo(-10, -130);
  ctx.quadraticCurveTo(-30, -126 + scarfWave * 0.4, -46, -112 + scarfWave);
  ctx.quadraticCurveTo(-32, -104 + scarfWave * 0.8, -10, -116);
  ctx.closePath();
  ctx.fill();
  inkOutline(ctx, '#102428', 1.8);

  ctx.fillStyle = '#3aa6a9';
  ctx.beginPath();
  ctx.ellipse(2, -124, 17, 8, 0.08, 0, Math.PI * 2);
  ctx.fill();
  inkOutline(ctx, '#102428', 1.8);

  // Head & expressive profile
  ctx.fillStyle = '#f2c7a4';
  ctx.beginPath();
  ctx.ellipse(5, -144, 13, 15, 0, 0, Math.PI * 2);
  ctx.fill();
  inkOutline(ctx, '#1a120d', 2);

  ctx.fillStyle = '#342018';
  ctx.beginPath();
  ctx.arc(3, -150, 12, Math.PI * 0.8, Math.PI * 2.05);
  ctx.fill();

  ctx.fillStyle = '#181412';
  if (blink) {
    ctx.fillRect(8, -145, 5, 1.5);
  } else {
    ctx.beginPath();
    ctx.arc(10.5, -145, 2.2, 0, Math.PI * 2);
    ctx.fill();
  }

  // Pointed ochre storm-hood
  ctx.fillStyle = '#de9d3b';
  ctx.beginPath();
  ctx.moveTo(-2, -162);
  ctx.quadraticCurveTo(-24, -158, -22, -134);
  ctx.quadraticCurveTo(-8, -128, 2, -132);
  ctx.quadraticCurveTo(-8, -142, 4, -156);
  ctx.quadraticCurveTo(16, -158, 17, -150);
  ctx.quadraticCurveTo(12, -164, -2, -162);
  ctx.closePath();
  ctx.fill();
  inkOutline(ctx, '#16110c', 2.2);

  ctx.strokeStyle = rimColor;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-2, -161);
  ctx.quadraticCurveTo(11, -161, 16, -151);
  ctx.stroke();

  ctx.restore();
}

export function drawVesper(ctx, x, y, opts = {}) {
  const scale = opts.scale ?? 1;
  const facing = opts.facing ?? -1;
  const time = opts.time ?? 0;
  const bob = Math.sin(time * 1.5 + 1.1) * 1.4;
  const lanternSwing = Math.sin(time * 2.1) * 4;

  drawGroundShadow(ctx, x, y, 32 * scale);

  ctx.save();
  ctx.translate(x, y - bob);
  ctx.scale(facing * scale, scale);

  ctx.fillStyle = '#141920';
  ctx.fillRect(-13, -34, 11, 34);
  ctx.fillRect(3, -34, 11, 34);

  // Tall weathered navy oilskin greatcoat
  const coatGrad = ctx.createLinearGradient(-26, -156, 28, -22);
  coatGrad.addColorStop(0, '#2e4760');
  coatGrad.addColorStop(0.6, '#1c2d40');
  coatGrad.addColorStop(1, '#101924');
  ctx.fillStyle = coatGrad;
  ctx.beginPath();
  ctx.moveTo(-20, -144);
  ctx.quadraticCurveTo(-30, -90, -26, -24);
  ctx.lineTo(26, -24);
  ctx.quadraticCurveTo(30, -90, 22, -142);
  ctx.closePath();
  ctx.fill();
  inkOutline(ctx, '#090d12', 2.4);

  // Weather-capelet across broad shoulders
  ctx.fillStyle = '#253b50';
  ctx.beginPath();
  ctx.moveTo(-24, -144);
  ctx.quadraticCurveTo(0, -154, 24, -142);
  ctx.lineTo(28, -108);
  ctx.quadraticCurveTo(0, -98, -28, -108);
  ctx.closePath();
  ctx.fill();
  inkOutline(ctx, '#090d12', 2);

  // Brass buttons & warm lantern rim-light on coat front
  ctx.fillStyle = '#e7bb62';
  for (let i = 0; i < 4; i += 1) {
    ctx.beginPath();
    ctx.arc(8, -100 + i * 16, 2.2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = 'rgba(248, 206, 118, 0.72)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(22, -138);
  ctx.quadraticCurveTo(27, -86, 24, -28);
  ctx.stroke();

  // Hooked ash cane
  ctx.strokeStyle = '#6b472b';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-24, -84);
  ctx.lineTo(-27, 0);
  ctx.moveTo(-24, -84);
  ctx.arc(-19, -84, 5, Math.PI, 0, false);
  ctx.stroke();

  // Forward arm & glowing brass hand-lantern
  ctx.strokeStyle = '#223447';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(16, -124);
  ctx.lineTo(34, -98);
  ctx.stroke();

  const lx = 38 + lanternSwing * 0.5;
  const ly = -74;
  ctx.strokeStyle = '#d4a653';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(35, -96);
  ctx.lineTo(lx, ly - 14);
  ctx.stroke();

  ctx.fillStyle = '#332418';
  ctx.fillRect(lx - 9, ly - 14, 18, 5);
  ctx.fillRect(lx - 9, ly + 8, 18, 5);
  ctx.fillStyle = '#ffe594';
  ctx.fillRect(lx - 7, ly - 9, 14, 17);
  inkOutline(ctx, '#1b140d', 1.6);

  // Face & sculpted grizzled white beard
  ctx.fillStyle = '#dfae8c';
  ctx.beginPath();
  ctx.ellipse(6, -158, 12, 14, 0, 0, Math.PI * 2);
  ctx.fill();
  inkOutline(ctx, '#14110f', 2);

  ctx.fillStyle = '#dce4ec';
  ctx.beginPath();
  ctx.moveTo(-4, -152);
  ctx.quadraticCurveTo(8, -148, 18, -151);
  ctx.lineTo(20, -135);
  ctx.quadraticCurveTo(8, -122, -5, -134);
  ctx.closePath();
  ctx.fill();
  inkOutline(ctx, '#1b222c', 1.8);

  // Peaked sou'wester hat
  ctx.fillStyle = '#2d3d46';
  ctx.beginPath();
  ctx.moveTo(-26, -162);
  ctx.quadraticCurveTo(4, -172, 26, -162);
  ctx.quadraticCurveTo(4, -156, -26, -162);
  ctx.closePath();
  ctx.fill();
  inkOutline(ctx, '#0c1116', 2);

  ctx.fillStyle = '#3b4e58';
  ctx.beginPath();
  ctx.arc(3, -165, 14, Math.PI, 0);
  ctx.closePath();
  ctx.fill();
  inkOutline(ctx, '#0c1116', 2);

  ctx.restore();
  paintLanternHalo(ctx, x + facing * (38 + lanternSwing * 0.5) * scale, y - 74 * scale - bob, 82 * scale, '#fff6cc', 'rgba(248, 176, 72, 0.34)', 0.96 + 0.04 * Math.sin(time * 7.2));
}

export function drawSigne(ctx, x, y, opts = {}) {
  const scale = opts.scale ?? 1;
  const facing = opts.facing ?? -1;
  const time = opts.time ?? 0;
  const bob = Math.sin(time * 1.8 + 2.3) * 1.2;

  drawGroundShadow(ctx, x, y, 26 * scale);

  ctx.save();
  ctx.translate(x, y - bob);
  ctx.scale(facing * scale, scale);

  const skirtGrad = ctx.createLinearGradient(-22, -120, 24, 0);
  skirtGrad.addColorStop(0, '#32404e');
  skirtGrad.addColorStop(1, '#182029');
  ctx.fillStyle = skirtGrad;
  ctx.beginPath();
  ctx.moveTo(-15, -112);
  ctx.lineTo(-24, -4);
  ctx.lineTo(24, -4);
  ctx.lineTo(15, -112);
  ctx.closePath();
  ctx.fill();
  inkOutline(ctx, '#0d1117', 2.2);

  ctx.fillStyle = '#e8dac1';
  ctx.beginPath();
  ctx.roundRect(-14, -138, 28, 36, 8);
  ctx.fill();
  inkOutline(ctx, '#1b1410', 2);

  // Vivid crimson woven shawl
  const shawlGrad = ctx.createLinearGradient(-22, -142, 24, -84);
  shawlGrad.addColorStop(0, '#c84a42');
  shawlGrad.addColorStop(0.65, '#962e29');
  shawlGrad.addColorStop(1, '#681e1c');
  ctx.fillStyle = shawlGrad;
  ctx.beginPath();
  ctx.moveTo(-20, -136);
  ctx.quadraticCurveTo(0, -146, 20, -136);
  ctx.lineTo(24, -92);
  ctx.quadraticCurveTo(2, -78, -22, -96);
  ctx.closePath();
  ctx.fill();
  inkOutline(ctx, '#1c0d0d', 2.2);

  ctx.strokeStyle = '#ebc26c';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-20, -98);
  ctx.quadraticCurveTo(2, -84, 22, -94);
  ctx.stroke();

  // Rolled sea-chart
  ctx.fillStyle = '#f2e2bf';
  ctx.save();
  ctx.translate(16, -98);
  ctx.rotate(-0.35);
  ctx.fillRect(-4, -18, 9, 34);
  inkOutline(ctx, '#3b2919', 1.6);
  ctx.restore();

  // Head
  ctx.fillStyle = '#f0c6a4';
  ctx.beginPath();
  ctx.ellipse(3, -154, 12, 14, 0, 0, Math.PI * 2);
  ctx.fill();
  inkOutline(ctx, '#1b130e', 2);

  // High swept bun with brass pin
  ctx.fillStyle = '#47251c';
  ctx.beginPath();
  ctx.arc(-8, -172, 11, 0, Math.PI * 2);
  ctx.fill();
  inkOutline(ctx, '#160c09', 2);
  ctx.beginPath();
  ctx.arc(0, -158, 13, Math.PI * 0.72, Math.PI * 2.02);
  ctx.fill();

  ctx.strokeStyle = '#f2c86b';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(-20, -178);
  ctx.lineTo(3, -166);
  ctx.stroke();

  // Round spectacles
  ctx.strokeStyle = '#f4cb70';
  ctx.lineWidth = 1.8;
  ctx.fillStyle = 'rgba(214, 240, 248, 0.45)';
  ctx.beginPath();
  ctx.arc(10, -154, 4.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.restore();
}

// Expressive close-up circular dialogue portraits with sculptural lighting & authentic faces!
export function drawPortrait(ctx, speakerId, mood, cx, cy, r, time = 0) {
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.clip();

  const bg = ctx.createRadialGradient(cx - r * 0.25, cy - r * 0.25, 4, cx, cy, r * 1.15);
  if (speakerId === 'vesper') {
    bg.addColorStop(0, '#365872');
    bg.addColorStop(1, '#0e1a27');
  } else if (speakerId === 'signe') {
    bg.addColorStop(0, '#6a382f');
    bg.addColorStop(1, '#1c1013');
  } else if (speakerId === 'narrator') {
    bg.addColorStop(0, '#3f5064');
    bg.addColorStop(1, '#10151e');
  } else {
    bg.addColorStop(0, '#5a4e32');
    bg.addColorStop(1, '#151b26');
  }
  ctx.fillStyle = bg;
  ctx.fillRect(cx - r, cy - r, r * 2, r * 2);

  if (speakerId === 'narrator') {
    const pulse = 0.9 + 0.1 * Math.sin(time * 3);
    paintLanternHalo(ctx, cx, cy - 6, r * 0.85, '#fff3c4', 'rgba(244, 184, 82, 0.45)', pulse);
    ctx.fillStyle = '#e7b964';
    ctx.beginPath();
    ctx.moveTo(cx - 10, cy + 28);
    ctx.lineTo(cx - 6, cy - 12);
    ctx.lineTo(cx + 6, cy - 12);
    ctx.lineTo(cx + 10, cy + 28);
    ctx.closePath();
    ctx.fill();
    inkOutline(ctx, '#1b140d', 2);
    ctx.fillStyle = '#fff6cf';
    ctx.fillRect(cx - 6, cy - 22, 12, 10);
    ctx.fillStyle = '#2d4558';
    ctx.beginPath();
    ctx.moveTo(cx - 10, cy - 22);
    ctx.lineTo(cx, cy - 32);
    ctx.lineTo(cx + 10, cy - 22);
    ctx.closePath();
    ctx.fill();
  } else if (speakerId === 'vesper') {
    // Broad coat shoulders & upturned collar
    ctx.fillStyle = '#1b2e40';
    ctx.beginPath();
    ctx.ellipse(cx, cy + r * 0.9, r * 0.88, r * 0.54, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#273f55';
    ctx.beginPath();
    ctx.moveTo(cx - 22, cy + 22);
    ctx.lineTo(cx - 16, cy + 40);
    ctx.lineTo(cx + 16, cy + 40);
    ctx.lineTo(cx + 22, cy + 22);
    ctx.closePath();
    ctx.fill();

    // Weathered face with subtle cheek warmth
    const skinG = ctx.createLinearGradient(cx - 16, cy - 18, cx + 16, cy + 16);
    skinG.addColorStop(0, '#e6b895');
    skinG.addColorStop(1, '#bd8766');
    ctx.fillStyle = skinG;
    ctx.beginPath();
    ctx.ellipse(cx, cy - 4, r * 0.41, r * 0.46, 0, 0, Math.PI * 2);
    ctx.fill();
    inkOutline(ctx, '#16110e', 1.8);

    // Full sculpted sea-captain beard (layered silver-grey + ivory mustache!)
    ctx.fillStyle = '#bac7d4';
    ctx.beginPath();
    ctx.moveTo(cx - 18, cy + 2);
    ctx.quadraticCurveTo(cx - 20, cy + 28, cx, cy + 34);
    ctx.quadraticCurveTo(cx + 20, cy + 28, cx + 18, cy + 2);
    ctx.quadraticCurveTo(cx, cy + 12, cx - 18, cy + 2);
    ctx.closePath();
    ctx.fill();
    inkOutline(ctx, '#202b36', 1.6);

    // Sculpted overhanging mustache + subtle quiet mouth beneath
    ctx.fillStyle = '#e5edf4';
    ctx.beginPath();
    ctx.moveTo(cx, cy + 4);
    ctx.quadraticCurveTo(cx - 10, cy + 2, cx - 15, cy + 11);
    ctx.quadraticCurveTo(cx - 6, cy + 11, cx, cy + 8);
    ctx.quadraticCurveTo(cx + 6, cy + 11, cx + 15, cy + 11);
    ctx.quadraticCurveTo(cx + 10, cy + 2, cx, cy + 4);
    ctx.closePath();
    ctx.fill();
    inkOutline(ctx, '#2c3947', 1.2);

    // Nose bridge shadow
    ctx.strokeStyle = '#9a684c';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(cx, cy - 7);
    ctx.lineTo(cx - 2, cy + 1);
    ctx.lineTo(cx + 3, cy + 1);
    ctx.stroke();

    // Deep-set watchful eyes with warm lantern catchlights
    ctx.fillStyle = '#141a22';
    ctx.beginPath();
    ctx.arc(cx - 8.5, cy - 7, 2.6, 0, Math.PI * 2);
    ctx.arc(cx + 8.5, cy - 7, 2.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffebb5';
    ctx.beginPath();
    ctx.arc(cx - 7.8, cy - 7.8, 0.9, 0, Math.PI * 2);
    ctx.arc(cx + 9.2, cy - 7.8, 0.9, 0, Math.PI * 2);
    ctx.fill();

    // Bushy silver eyebrows
    ctx.strokeStyle = '#d7e1eb';
    ctx.lineWidth = 3.2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx - 15, cy - 12);
    ctx.lineTo(cx - 4, mood === 'warm' ? cy - 14 : cy - 11);
    ctx.moveTo(cx + 4, mood === 'warm' ? cy - 14 : cy - 11);
    ctx.lineTo(cx + 15, cy - 12);
    ctx.stroke();

    // Peaked sou'wester hat casting cool brow shadow
    ctx.fillStyle = '#293a45';
    ctx.beginPath();
    ctx.ellipse(cx, cy - 21, r * 0.78, r * 0.21, 0, 0, Math.PI * 2);
    ctx.fill();
    inkOutline(ctx, '#0b1016', 2);
    ctx.fillStyle = '#384e5c';
    ctx.beginPath();
    ctx.arc(cx, cy - 23, r * 0.46, Math.PI, 0);
    ctx.fill();
    inkOutline(ctx, '#0b1016', 2);
  } else if (speakerId === 'signe') {
    // Crimson shawl & high cream collar
    ctx.fillStyle = '#a8342e';
    ctx.beginPath();
    ctx.ellipse(cx, cy + r * 0.9, r * 0.86, r * 0.56, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e7d8bc';
    ctx.beginPath();
    ctx.moveTo(cx - 12, cy + 16);
    ctx.lineTo(cx, cy + 32);
    ctx.lineTo(cx + 12, cy + 16);
    ctx.closePath();
    ctx.fill();

    // Swept mahogany bun + ornate brass hairpin
    ctx.fillStyle = '#47251c';
    ctx.beginPath();
    ctx.arc(cx + 14, cy - 28, 13, 0, Math.PI * 2);
    ctx.fill();
    inkOutline(ctx, '#180c08', 1.6);
    ctx.strokeStyle = '#f4cb70';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(cx - 2, cy - 36);
    ctx.lineTo(cx + 28, cy - 20);
    ctx.stroke();

    // Sculpted face
    const sSkin = ctx.createLinearGradient(cx - 14, cy - 18, cx + 16, cy + 18);
    sSkin.addColorStop(0, '#f5d0b2');
    sSkin.addColorStop(1, '#d8a684');
    ctx.fillStyle = sSkin;
    ctx.beginPath();
    ctx.ellipse(cx, cy - 1, r * 0.40, r * 0.47, 0, 0, Math.PI * 2);
    ctx.fill();
    inkOutline(ctx, '#1b130e', 1.8);

    // Parted mahogany hair framing temples
    ctx.fillStyle = '#4a261c';
    ctx.beginPath();
    ctx.moveTo(cx - 19, cy - 4);
    ctx.quadraticCurveTo(cx - 18, cy - 26, cx, cy - 23);
    ctx.quadraticCurveTo(cx + 18, cy - 26, cx + 19, cy - 4);
    ctx.quadraticCurveTo(cx + 10, cy - 15, cx, cy - 13);
    ctx.quadraticCurveTo(cx - 10, cy - 15, cx - 19, cy - 4);
    ctx.closePath();
    ctx.fill();

    // Round brass spectacles with glass sheen
    ctx.strokeStyle = '#f4cb70';
    ctx.lineWidth = 2;
    ctx.fillStyle = 'rgba(218, 242, 250, 0.28)';
    ctx.beginPath();
    ctx.arc(cx - 9, cy - 3, 7.2, 0, Math.PI * 2);
    ctx.arc(cx + 9, cy - 3, 7.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx - 1.8, cy - 3);
    ctx.lineTo(cx + 1.8, cy - 3);
    ctx.stroke();

    // Eyes & crisp brows
    ctx.fillStyle = '#1b1412';
    ctx.beginPath();
    ctx.arc(cx - 9, cy - 3, 2.2, 0, Math.PI * 2);
    ctx.arc(cx + 9, cy - 3, 2.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff5dc';
    ctx.beginPath();
    ctx.arc(cx - 8.2, cy - 3.8, 0.8, 0, Math.PI * 2);
    ctx.arc(cx + 9.8, cy - 3.8, 0.8, 0, Math.PI * 2);
    ctx.fill();

    // Mouth
    ctx.strokeStyle = '#7c342b';
    ctx.lineWidth = 2;
    ctx.beginPath();
    if (mood === 'warm') {
      ctx.arc(cx, cy + 7, 5.5, 0.15 * Math.PI, 0.85 * Math.PI);
    } else {
      ctx.moveTo(cx - 5.5, cy + 11);
      ctx.lineTo(cx + 5.5, cy + 10);
    }
    ctx.stroke();
  } else {
    // Maren portrait (ochre hood + sea-teal scarf)
    ctx.fillStyle = '#d38f32';
    ctx.beginPath();
    ctx.arc(cx, cy + 4, r * 0.78, Math.PI * 0.88, Math.PI * 2.12);
    ctx.lineTo(cx + r * 0.8, cy + r);
    ctx.lineTo(cx - r * 0.8, cy + r);
    ctx.closePath();
    ctx.fill();
    inkOutline(ctx, '#1a120b', 2);

    ctx.fillStyle = '#2d8f92';
    ctx.beginPath();
    ctx.ellipse(cx, cy + 28, r * 0.56, r * 0.24, 0, 0, Math.PI * 2);
    ctx.fill();

    const mSkin = ctx.createLinearGradient(cx - 14, cy - 16, cx + 14, cy + 16);
    mSkin.addColorStop(0, '#f6cfb0');
    mSkin.addColorStop(1, '#dba988');
    ctx.fillStyle = mSkin;
    ctx.beginPath();
    ctx.ellipse(cx, cy - 1, r * 0.40, r * 0.46, 0, 0, Math.PI * 2);
    ctx.fill();
    inkOutline(ctx, '#1b130e', 1.8);

    ctx.fillStyle = '#382218';
    ctx.beginPath();
    ctx.arc(cx - 2, cy - 10, r * 0.41, Math.PI * 0.92, Math.PI * 2.02);
    ctx.fill();

    ctx.fillStyle = '#191410';
    ctx.beginPath();
    ctx.arc(cx - 8, cy - 3, 2.4, 0, Math.PI * 2);
    ctx.arc(cx + 8, cy - 3, 2.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff5d6';
    ctx.beginPath();
    ctx.arc(cx - 7.2, cy - 3.8, 0.9, 0, Math.PI * 2);
    ctx.arc(cx + 8.8, cy - 3.8, 0.9, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#8b4a36';
    ctx.lineWidth = 2;
    ctx.beginPath();
    if (mood === 'warm') {
      ctx.arc(cx, cy + 8, 5.5, 0.14 * Math.PI, 0.86 * Math.PI);
    } else {
      ctx.moveTo(cx - 5, cy + 11);
      ctx.quadraticCurveTo(cx, cy + 13, cx + 5.5, cy + 10.5);
    }
    ctx.stroke();
  }

  ctx.restore();

  // Ornate beveled brass medallion frame
  ctx.save();
  const ringGrad = ctx.createLinearGradient(cx - r, cy - r, cx + r, cy + r);
  ringGrad.addColorStop(0, '#f7d688');
  ringGrad.addColorStop(0.5, '#ba8534');
  ringGrad.addColorStop(1, '#5e3d14');
  ctx.strokeStyle = ringGrad;
  ctx.lineWidth = 4.2;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(18, 12, 6, 0.85)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.arc(cx, cy, r + 2, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}
