// Four hand-painted Cairnwatch rooms with rich maritime gouache architecture and live lighting.

import { SCENE_H, VIEW_W, hasMemory } from './state.js';
import { getActiveHotspots } from './story.js';
import { drawMaren, drawSigne, drawVesper } from './characters.js';
import {
  applyPaperOverlay,
  createRng,
  drawHotspotGleam,
  drawRoundedRect,
  inkOutline,
  paintBrushDabs,
  paintCrescentMoon,
  paintLanternHalo,
  paintLightShaft,
  paintSkyWash,
  paintStars,
  paintStoneMasonry,
  paintWaterRipples,
  paintWoodPlanks,
} from './painter.js';

const backdropCache = new Map();

function getBackdrop(key, paintFn) {
  if (backdropCache.has(key)) return backdropCache.get(key);
  const canvas = document.createElement('canvas');
  canvas.width = VIEW_W;
  canvas.height = SCENE_H;
  const g = canvas.getContext('2d');
  paintFn(g);
  applyPaperOverlay(g, VIEW_W, SCENE_H);
  backdropCache.set(key, canvas);
  return canvas;
}

// ============================================================================
// SCENE 1: THE LANTERN PIER & TIDE-GATE (Twilight Maritime Harbor)
// ============================================================================

function paintHarborPierBackdrop(ctx) {
  // Deep Prussian twilight -> sea-teal -> burnt apricot sunset horizon
  paintSkyWash(ctx, 0, 0, VIEW_W, 340, [
    [0, '#0d192b'],
    [0.34, '#19324c'],
    [0.64, '#34586f'],
    [0.85, '#bd6f48'],
    [1, '#eeae66'],
  ], 101, true);

  paintCrescentMoon(ctx, 184, 96, 17);

  // Distant atmospheric sea-cliffs & rolling headlands
  ctx.fillStyle = '#1b3044';
  ctx.beginPath();
  ctx.moveTo(0, 306);
  ctx.quadraticCurveTo(150, 258, 330, 290);
  ctx.quadraticCurveTo(490, 232, 660, 268);
  ctx.quadraticCurveTo(835, 224, 1020, 276);
  ctx.lineTo(VIEW_W, 290);
  ctx.lineTo(VIEW_W, 346);
  ctx.lineTo(0, 346);
  ctx.closePath();
  ctx.fill();

  // COMMANDING HORIZON FOCAL POINT: Cairnwatch Sea-Stack & Lighthouse Spire!
  const lx = 524;
  ctx.fillStyle = '#122031';
  ctx.beginPath();
  ctx.moveTo(lx - 94, 304);
  ctx.lineTo(lx - 58, 236);
  ctx.lineTo(lx - 30, 214);
  ctx.lineTo(lx + 38, 216);
  ctx.lineTo(lx + 68, 244);
  ctx.lineTo(lx + 96, 304);
  ctx.closePath();
  ctx.fill();

  // Distant wind-bent coastal pine silhouettes on the sea-stack
  ctx.fillStyle = '#0c1623';
  for (const [px, py, ph] of [[lx - 46, 236, 26], [lx - 34, 224, 30], [lx + 42, 232, 24]]) {
    ctx.beginPath();
    ctx.moveTo(px, py - ph);
    ctx.lineTo(px - 10, py);
    ctx.lineTo(px + 10, py);
    ctx.closePath();
    ctx.fill();
  }

  // Lighthouse masonry tower with banded stonework & apricot rim-light
  const towerGrad = ctx.createLinearGradient(lx - 24, 70, lx + 26, 218);
  towerGrad.addColorStop(0, '#344c61');
  towerGrad.addColorStop(0.55, '#1c2d40');
  towerGrad.addColorStop(1, '#121f2e');
  ctx.fillStyle = towerGrad;
  ctx.beginPath();
  ctx.moveTo(lx - 22, 218);
  ctx.lineTo(lx - 13, 96);
  ctx.lineTo(lx + 13, 96);
  ctx.lineTo(lx + 22, 218);
  ctx.closePath();
  ctx.fill();
  inkOutline(ctx, '#0b111a', 1.8);

  // Subtle horizontal masonry bands & tiny tower windows
  ctx.strokeStyle = 'rgba(232, 178, 114, 0.25)';
  ctx.lineWidth = 1.2;
  for (const wy of [126, 158, 188]) {
    ctx.beginPath();
    ctx.moveTo(lx - 15, wy);
    ctx.lineTo(lx + 15, wy);
    ctx.stroke();
    ctx.fillStyle = '#f2c778';
    ctx.fillRect(lx - 2, wy + 7, 4, 7);
  }

  // Lighthouse gallery catwalk, glass cupola & conical bronze roof
  ctx.fillStyle = '#203242';
  ctx.fillRect(lx - 20, 90, 40, 8);
  ctx.fillStyle = '#7ea0b2';
  ctx.fillRect(lx - 12, 68, 24, 22);
  inkOutline(ctx, '#0d1520', 1.5);
  ctx.fillStyle = '#182534';
  ctx.beginPath();
  ctx.moveTo(lx - 18, 68);
  ctx.quadraticCurveTo(lx, 46, lx + 18, 68);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#f0b66c';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(lx + 13, 96);
  ctx.lineTo(lx + 21, 216);
  ctx.stroke();

  // Harbor Bay water plane
  const seaGrad = ctx.createLinearGradient(0, 298, 0, 412);
  seaGrad.addColorStop(0, '#5a6b75');
  seaGrad.addColorStop(0.28, '#264156');
  seaGrad.addColorStop(1, '#101e2c');
  ctx.fillStyle = seaGrad;
  ctx.fillRect(0, 298, VIEW_W, 118);

  // White surf foam lapping at sea-stack base
  ctx.strokeStyle = 'rgba(222, 236, 242, 0.35)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(lx - 96, 304);
  ctx.quadraticCurveTo(lx, 310, lx + 98, 304);
  ctx.stroke();

  // Moored wooden dory bobbing gently near left quay
  ctx.fillStyle = '#2c1e1a';
  ctx.beginPath();
  ctx.moveTo(222, 362);
  ctx.quadraticCurveTo(278, 384, 338, 362);
  ctx.lineTo(324, 378);
  ctx.quadraticCurveTo(278, 392, 236, 378);
  ctx.closePath();
  ctx.fill();
  inkOutline(ctx, '#0d0b0a', 1.8);
  ctx.strokeStyle = '#73543a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(240, 364);
  ctx.lineTo(322, 364);
  ctx.stroke();

  // Foreground Stone Sea-Wall & Wet Cobblestone Pier Deck (raised cleanly so full characters stand above dialogue!)
  const pierGrad = ctx.createLinearGradient(0, 396, 0, SCENE_H);
  pierGrad.addColorStop(0, '#3a4959');
  pierGrad.addColorStop(0.32, '#273544');
  pierGrad.addColorStop(1, '#151d28');
  ctx.fillStyle = pierGrad;
  ctx.fillRect(0, 404, VIEW_W, SCENE_H - 404);

  // Heavy beveled granite sea-wall coping edge
  ctx.fillStyle = '#4f6172';
  ctx.fillRect(0, 394, VIEW_W, 14);
  inkOutline(ctx, '#121821', 2);

  // Sculpted wet cobblestones
  const rng = createRng(104);
  for (let row = 0; row < 7; row += 1) {
    const ry = 412 + row * 28;
    const h = 22 + Math.min(4, row);
    let cx = -20 + (row % 2) * 38;
    while (cx < VIEW_W + 40) {
      const cw = 54 + Math.floor(rng() * 44);
      const tone = rng();
      ctx.fillStyle = tone > 0.68 ? '#3e4f60' : tone > 0.34 ? '#2c3a49' : '#212d3b';
      drawRoundedRect(ctx, cx, ry, cw - 5, h, 4);
      ctx.fill();
      ctx.strokeStyle = 'rgba(10, 15, 22, 0.62)';
      ctx.lineWidth = 1.6;
      ctx.stroke();
      ctx.strokeStyle = 'rgba(232, 192, 134, 0.14)';
      ctx.beginPath();
      ctx.moveTo(cx + 5, ry + 2);
      ctx.lineTo(cx + cw - 12, ry + 2);
      ctx.stroke();
      cx += cw;
    }
  }

  // Timber Mooring Bollards + Sagging Iron Harbour Chain
  ctx.strokeStyle = '#18202a';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(54, 384);
  ctx.quadraticCurveTo(176, 408, 304, 384);
  ctx.moveTo(304, 384);
  ctx.quadraticCurveTo(525, 412, 746, 384);
  ctx.stroke();

  for (const bx of [54, 304, 746]) {
    ctx.fillStyle = '#36271e';
    drawRoundedRect(ctx, bx - 14, 362, 28, 48, 5);
    ctx.fill();
    inkOutline(ctx, '#100c09', 2);
    ctx.fillStyle = '#624a38';
    ctx.beginPath();
    ctx.ellipse(bx, 364, 15, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    inkOutline(ctx, '#100c09', 1.6);
  }

  // Twin Iron Harbour Lantern Posts
  for (const px of [246, 1020]) {
    ctx.strokeStyle = '#18202a';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(px, 408);
    ctx.lineTo(px, 146);
    ctx.quadraticCurveTo(px, 118, px + (px < 500 ? 28 : -28), 124);
    ctx.stroke();
    const lx2 = px + (px < 500 ? 28 : -28);
    ctx.fillStyle = '#241a13';
    ctx.fillRect(lx2 - 12, 126, 24, 6);
    ctx.fillRect(lx2 - 10, 158, 20, 5);
    ctx.fillStyle = '#ffe292';
    ctx.beginPath();
    ctx.moveTo(lx2 - 11, 132);
    ctx.lineTo(lx2 + 11, 132);
    ctx.lineTo(lx2 + 8, 158);
    ctx.lineTo(lx2 - 8, 158);
    ctx.closePath();
    ctx.fill();
    inkOutline(ctx, '#16110d', 1.8);
  }

  // Right-side Timber Storefront: The Salt-Glass Apothecary (detailed clapboard + glowing interior!)
  paintWoodPlanks(ctx, 1024, 142, 256, 286, false, ['#38261e', '#2d1e17', '#422d22'], 109);
  ctx.strokeStyle = '#120b08';
  ctx.lineWidth = 2.6;
  ctx.strokeRect(1024, 142, 256, 286);

  // Shingled pitched roof overhang with slate tiles
  ctx.fillStyle = '#1e2835';
  ctx.beginPath();
  ctx.moveTo(1004, 148);
  ctx.lineTo(1148, 84);
  ctx.lineTo(VIEW_W + 10, 112);
  ctx.lineTo(VIEW_W + 10, 152);
  ctx.closePath();
  ctx.fill();
  inkOutline(ctx, '#0c1118', 2.4);

  // Warm leaded amber apothecary door & window showing glowing potion silhouettes inside
  const doorGrad = ctx.createLinearGradient(1066, 212, 1066, 424);
  doorGrad.addColorStop(0, '#5d3b25');
  doorGrad.addColorStop(1, '#311d13');
  ctx.fillStyle = doorGrad;
  drawRoundedRect(ctx, 1066, 212, 118, 212, 8);
  ctx.fill();
  inkOutline(ctx, '#120b07', 2.4);

  // Glowing leaded panes + bottle silhouettes inside shop
  ctx.fillStyle = '#f8c56b';
  ctx.fillRect(1084, 232, 82, 82);
  ctx.fillStyle = '#53bfa8';
  ctx.beginPath();
  ctx.arc(1104, 304, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#d9693d';
  ctx.beginPath();
  ctx.arc(1144, 303, 9, 0, Math.PI * 2);
  ctx.fill();
  inkOutline(ctx, '#26170e', 2);
  ctx.strokeStyle = '#382215';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(1125, 232);
  ctx.lineTo(1125, 314);
  ctx.moveTo(1084, 273);
  ctx.lineTo(1166, 273);
  ctx.stroke();

  // Hanging wooden apothecary shingle
  ctx.fillStyle = '#40281b';
  drawRoundedRect(ctx, 1046, 158, 156, 40, 4);
  ctx.fill();
  inkOutline(ctx, '#120b08', 2);
  ctx.fillStyle = '#f4cf86';
  ctx.font = 'bold 14px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('SALT-GLASS', 1124, 176);
  ctx.font = 'italic 11px Georgia, serif';
  ctx.fillStyle = '#d4b37a';
  ctx.fillText('Charts & Reagents', 1124, 191);

  // Center-right Masonry Retaining Arch with Individual Stone Voussoirs around the Brass Tide-Gate!
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(780, 424);
  ctx.lineTo(780, 216);
  ctx.arc(885, 216, 105, Math.PI, 0);
  ctx.lineTo(990, 424);
  ctx.closePath();
  ctx.save();
  ctx.clip();
  paintStoneMasonry(ctx, 776, 106, 220, 322, ['#344454', '#273544', '#425466'], 111);
  ctx.restore();
  inkOutline(ctx, '#0f141c', 2.6);
  ctx.restore();

  // Keystone & arch voussoir ribs
  ctx.save();
  ctx.strokeStyle = '#121922';
  ctx.lineWidth = 2;
  for (let v = 0; v <= 8; v += 1) {
    const ang = Math.PI + (v / 8) * Math.PI;
    ctx.beginPath();
    ctx.moveTo(885 + Math.cos(ang) * 78, 216 + Math.sin(ang) * 78);
    ctx.lineTo(885 + Math.cos(ang) * 105, 216 + Math.sin(ang) * 105);
    ctx.stroke();
  }
  ctx.restore();

  // Storm-Bell Heavy Timber Gallows & Iron Pulley Wheel (center-right)
  ctx.fillStyle = '#2e2118';
  ctx.fillRect(616, 108, 18, 314);
  ctx.fillRect(612, 104, 112, 18);
  ctx.beginPath();
  ctx.moveTo(634, 158);
  ctx.lineTo(676, 122);
  ctx.lineTo(660, 122);
  ctx.lineTo(634, 144);
  ctx.closePath();
  ctx.fill();
  inkOutline(ctx, '#0e0a07', 2.2);

  // Brass iron pulley wheel at beam end
  ctx.fillStyle = '#c89b49';
  ctx.beginPath();
  ctx.arc(674, 126, 10, 0, Math.PI * 2);
  ctx.fill();
  inkOutline(ctx, '#16100a', 1.8);
}

function renderHarborPier(ctx, state, time, hoverId) {
  ctx.drawImage(getBackdrop('pier', paintHarborPierBackdrop), 0, 0);
  paintStars(ctx, VIEW_W, 188, 52, 301, time);

  const reflections = [
    { x: 274, color: '#f7c167', scale: 1.1 },
    { x: 524, color: hasMemory(state, 'ignitedBeacon') ? '#ffe89e' : '#df9858', scale: 1.2 },
    { x: 674, color: '#8ac0d0', scale: 0.7 },
    { x: 992, color: '#f7c167', scale: 1.0 },
  ];
  paintWaterRipples(ctx, 0, 304, VIEW_W, 88, reflections, time);

  if (hasMemory(state, 'ignitedBeacon')) {
    paintLanternHalo(ctx, 524, 78, 130, '#fff7cf', 'rgba(252, 200, 96, 0.55)', 1);
    paintLightShaft(ctx, 524, 78, 1180, 24, 12, 95, 'rgba(255, 224, 134, 0.28)');
  }

  // --- HOTSPOT 1: Salt-Crusted Postbox (left foreground, fluted cast-iron pillar!) ---
  const postOpened = hasMemory(state, 'openedPostbox');
  ctx.save();
  const pbGrad = ctx.createLinearGradient(126, 290, 206, 434);
  pbGrad.addColorStop(0, '#445666');
  pbGrad.addColorStop(0.6, '#2b3947');
  pbGrad.addColorStop(1, '#1a232d');
  ctx.fillStyle = pbGrad;
  drawRoundedRect(ctx, 132, 304, 74, 130, 8);
  ctx.fill();
  inkOutline(ctx, hoverId === 'postbox' ? '#ffe08e' : '#0f141c', hoverId === 'postbox' ? 3 : 2.4);

  // Fluted iron relief ribs & stepped pedestal base
  ctx.fillStyle = '#222e3a';
  ctx.fillRect(126, 424, 86, 12);
  inkOutline(ctx, '#0f141c', 2);

  // Domed iron cap & brass finial knob
  ctx.fillStyle = '#53687a';
  ctx.beginPath();
  ctx.arc(169, 308, 39, Math.PI, 0);
  ctx.closePath();
  ctx.fill();
  inkOutline(ctx, '#0f141c', 2.2);
  ctx.fillStyle = '#d4a653';
  ctx.beginPath();
  ctx.arc(169, 266, 6, 0, Math.PI * 2);
  ctx.fill();
  inkOutline(ctx, '#19120a', 1.6);

  // Ornate brass dispatch plaque
  ctx.fillStyle = '#cfa04c';
  drawRoundedRect(ctx, 146, 326, 46, 34, 4);
  ctx.fill();
  inkOutline(ctx, '#1b140c', 1.8);

  if (postOpened) {
    ctx.fillStyle = '#0e131b';
    ctx.fillRect(152, 334, 34, 16);
  } else {
    ctx.fillStyle = '#e7eff2';
    ctx.beginPath();
    ctx.arc(184, 344, 7, 0, Math.PI * 2);
    ctx.arc(178, 350, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f5d17a';
    ctx.fillRect(166, 340, 10, 8);
  }
  ctx.restore();

  // --- HOTSPOT 3: Drowned Storm-Bell ---
  const bellClean = hasMemory(state, 'cleanedStormBell');
  const bellRang = hasMemory(state, 'rangStormBell');
  const bellSwing = bellRang ? Math.sin(time * 2.4) * 0.08 : Math.sin(time * 1.1) * 0.025;
  ctx.save();
  ctx.translate(674, 126);
  ctx.rotate(bellSwing);

  ctx.strokeStyle = '#20262e';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, 44);
  ctx.stroke();

  const bellGrad = ctx.createLinearGradient(-44, 44, 44, 142);
  if (bellClean) {
    bellGrad.addColorStop(0, '#edc06b');
    bellGrad.addColorStop(0.55, '#ad7b33');
    bellGrad.addColorStop(1, '#5b3d17');
  } else {
    bellGrad.addColorStop(0, '#72998e');
    bellGrad.addColorStop(0.55, '#41635e');
    bellGrad.addColorStop(1, '#23373a');
  }
  ctx.fillStyle = bellGrad;
  ctx.beginPath();
  ctx.moveTo(-18, 44);
  ctx.quadraticCurveTo(-28, 88, -46, 130);
  ctx.quadraticCurveTo(0, 142, 46, 130);
  ctx.quadraticCurveTo(28, 88, 18, 44);
  ctx.closePath();
  ctx.fill();
  inkOutline(ctx, hoverId === 'storm_bell' ? '#ffe08e' : '#10161c', hoverId === 'storm_bell' ? 3 : 2.4);

  // Decorative cast bronze inscription bands around bell waist
  ctx.strokeStyle = bellClean ? 'rgba(255, 234, 168, 0.55)' : 'rgba(182, 218, 212, 0.35)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-34, 108);
  ctx.quadraticCurveTo(0, 116, 34, 108);
  ctx.moveTo(-26, 86);
  ctx.quadraticCurveTo(0, 92, 26, 86);
  ctx.stroke();

  // Clapper (encrusted white sea-salt until Solvent applied)
  ctx.fillStyle = bellClean ? '#f0c66c' : '#dce7eb';
  ctx.beginPath();
  ctx.arc(0, 138, bellClean ? 9 : 13, 0, Math.PI * 2);
  ctx.fill();
  inkOutline(ctx, '#141920', 1.8);

  if (!bellClean) {
    ctx.fillStyle = 'rgba(232, 242, 245, 0.85)';
    ctx.beginPath();
    ctx.ellipse(-10, 130, 14, 6, 0.2, 0, Math.PI * 2);
    ctx.ellipse(12, 132, 12, 5, -0.2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  if (bellRang) {
    const waveR = 44 + ((time * 24) % 44);
    ctx.save();
    ctx.strokeStyle = `rgba(248, 214, 130, ${0.42 * (1 - (waveR - 44) / 44)})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(674, 224, waveR, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // --- HOTSPOT 4: Brass Tide-Gate (riveted brass leaves + acoustic wheel OR open moonlit vault!) ---
  const gateOpen = hasMemory(state, 'rangStormBell');
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(806, 424);
  ctx.lineTo(806, 220);
  ctx.arc(885, 220, 79, Math.PI, 0);
  ctx.lineTo(964, 424);
  ctx.closePath();
  ctx.save();
  ctx.clip();

  if (gateOpen) {
    const vaultGrad = ctx.createRadialGradient(885, 276, 12, 885, 310, 150);
    vaultGrad.addColorStop(0, '#9ee6f0');
    vaultGrad.addColorStop(0.45, '#2b6b84');
    vaultGrad.addColorStop(1, '#0d1d2e');
    ctx.fillStyle = vaultGrad;
    ctx.fillRect(800, 136, 170, 294);

    ctx.strokeStyle = 'rgba(245, 210, 130, 0.55)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(885, 258, 36, 0, Math.PI * 2);
    ctx.arc(885, 258, 22, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = '#8b632d';
    ctx.fillRect(806, 180, 20, 246);
    ctx.fillRect(944, 180, 20, 246);
  } else {
    const gateGrad = ctx.createLinearGradient(806, 146, 964, 424);
    gateGrad.addColorStop(0, '#b58640');
    gateGrad.addColorStop(0.5, '#785424');
    gateGrad.addColorStop(1, '#3d2a13');
    ctx.fillStyle = gateGrad;
    ctx.fillRect(804, 140, 164, 288);

    // Riveted horizontal bronze straps
    ctx.fillStyle = '#573c19';
    for (const sy of [210, 358]) {
      ctx.fillRect(804, sy, 162, 12);
      ctx.fillStyle = '#e7be68';
      for (let rx = 816; rx <= 954; rx += 22) {
        ctx.beginPath();
        ctx.arc(rx, sy + 6, 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#573c19';
    }

    ctx.strokeStyle = '#1d140a';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(885, 140);
    ctx.lineTo(885, 424);
    ctx.stroke();

    // Central acoustic tuning reed wheel
    ctx.fillStyle = '#201811';
    ctx.beginPath();
    ctx.arc(885, 286, 36, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#ebc16b';
    ctx.lineWidth = 3.2;
    ctx.stroke();
    for (let i = 0; i < 6; i += 1) {
      const ang = (i / 6) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(885, 286);
      ctx.lineTo(885 + Math.cos(ang) * 32, 286 + Math.sin(ang) * 32);
      ctx.stroke();
    }
    ctx.fillStyle = '#f5cb70';
    ctx.beginPath();
    ctx.arc(885, 286, 10, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
  inkOutline(ctx, hoverId === 'tide_gate' ? '#ffe08e' : '#141923', hoverId === 'tide_gate' ? 3.2 : 2.6);
  ctx.restore();

  if (gateOpen) {
    paintLightShaft(ctx, 885, 278, 825, 490, 44, 110, 'rgba(130, 224, 238, 0.22)');
  }

  // Drifting evening sea-mist along water surface
  ctx.save();
  for (let i = 0; i < 5; i += 1) {
    const mx = ((time * (12 + i * 3) + i * 290) % (VIEW_W + 320)) - 160;
    const my = 374 + (i % 3) * 14;
    ctx.fillStyle = 'rgba(182, 212, 226, 0.065)';
    ctx.beginPath();
    ctx.ellipse(mx, my, 150, 18, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // Warm atmospheric lantern halos
  const flk = 0.96 + 0.04 * Math.sin(time * 6.5);
  paintLanternHalo(ctx, 274, 146, 134, '#fff4c8', 'rgba(246, 174, 72, 0.36)', flk);
  paintLanternHalo(ctx, 992, 146, 132, '#fff4c8', 'rgba(246, 174, 72, 0.34)', 1.02 - (flk - 0.96));
  paintLanternHalo(ctx, 1125, 274, 132, '#ffe8a4', 'rgba(240, 156, 58, 0.28)', flk);

  // Full-body characters standing prominently above dialogue ribbon!
  drawVesper(ctx, 436, 464, { facing: state.player.x < 436 ? -1 : 1, time });
  drawMaren(ctx, state.player.x, state.player.y, {
    facing: state.player.facing,
    stride: state.player.stride,
    walking: state.player.walking,
    time,
    reach: state.player.reachTimer,
    rimColor: '#f8d284',
  });
}

// ============================================================================
// SCENE 2: THE SALT-GLASS APOTHECARY (Warm Candlelit Chart & Reagent Room)
// ============================================================================

function paintApothecaryBackdrop(ctx) {
  // Rich vertical tongue-and-groove warm cedar wall planks!
  paintWoodPlanks(ctx, 0, 0, VIEW_W, 412, true, ['#3a2419', '#452b1d', '#311e15', '#4c3021'], 201);

  // Warm fireplace/candle room lighting wash
  const roomWash = ctx.createRadialGradient(568, 220, 40, 568, 260, 680);
  roomWash.addColorStop(0, 'rgba(248, 198, 118, 0.14)');
  roomWash.addColorStop(0.65, 'rgba(30, 18, 12, 0.12)');
  roomWash.addColorStop(1, 'rgba(10, 7, 5, 0.54)');
  ctx.fillStyle = roomWash;
  ctx.fillRect(0, 0, VIEW_W, 412);

  // Exposed dark oak ceiling beams & timber posts
  ctx.fillStyle = '#1b110c';
  ctx.fillRect(0, 0, VIEW_W, 44);
  for (const bx of [212, 956]) {
    ctx.fillRect(bx, 0, 26, 412);
    inkOutline(ctx, '#0d0806', 2);
  }

  // Framed hand-drawn sea-chart pinned to wall (story richness!)
  ctx.fillStyle = '#ead8b2';
  ctx.fillRect(746, 98, 174, 118);
  inkOutline(ctx, '#28180d', 2.4);
  ctx.strokeStyle = '#6c4f31';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.arc(832, 156, 36, 0, Math.PI * 2);
  ctx.moveTo(784, 156);
  ctx.lineTo(880, 156);
  ctx.moveTo(832, 110);
  ctx.lineTo(832, 202);
  ctx.stroke();
  ctx.fillStyle = '#9c3a2b';
  ctx.beginPath();
  ctx.moveTo(832, 124);
  ctx.lineTo(838, 156);
  ctx.lineTo(826, 156);
  ctx.closePath();
  ctx.fill();

  // Hanging brass astrolabe ornament on ceiling beam
  ctx.strokeStyle = '#c89b49';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(392, 44);
  ctx.lineTo(392, 82);
  ctx.arc(392, 102, 20, -Math.PI / 2, Math.PI * 1.5);
  ctx.stroke();

  // COMMANDING FOCAL POINT: Tall Arched Leaded Bay Window overlooking twilight sea!
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(432, 298);
  ctx.lineTo(432, 134);
  ctx.arc(568, 134, 136, Math.PI, 0);
  ctx.lineTo(704, 298);
  ctx.closePath();
  ctx.save();
  ctx.clip();

  paintSkyWash(ctx, 430, 0, 280, 250, [
    [0, '#0f2036'],
    [0.52, '#244d68'],
    [0.84, '#c77a4d'],
    [1, '#eeb66c'],
  ], 202, true);
  paintCrescentMoon(ctx, 648, 86, 12);
  // Harbor sea & distant Cairnwatch tower framed in window!
  ctx.fillStyle = '#183348';
  ctx.fillRect(428, 224, 280, 80);
  ctx.fillStyle = '#101d2b';
  ctx.beginPath();
  ctx.moveTo(520, 224);
  ctx.lineTo(548, 186);
  ctx.lineTo(588, 186);
  ctx.lineTo(616, 224);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(560, 128, 16, 62);
  ctx.restore();

  // Heavy dark timber mullions & leaded glass grid
  ctx.strokeStyle = '#1b120d';
  ctx.lineWidth = 7;
  ctx.stroke();
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(568, 10);
  ctx.lineTo(568, 298);
  ctx.moveTo(498, 28);
  ctx.lineTo(498, 298);
  ctx.moveTo(638, 28);
  ctx.lineTo(638, 298);
  ctx.moveTo(432, 148);
  ctx.lineTo(704, 148);
  ctx.moveTo(432, 224);
  ctx.lineTo(704, 224);
  ctx.stroke();
  ctx.restore();

  // Warm plank timber floor (raised cleanly so full characters stand above branching dialogue!)
  paintWoodPlanks(ctx, 0, 404, VIEW_W, SCENE_H - 404, false, ['#382318', '#2c1b12', '#3f271b'], 206);

  // Left: Heavy Oak Pier Door with riveted brass porthole
  ctx.fillStyle = '#382419';
  drawRoundedRect(ctx, 64, 174, 124, 238, 6);
  ctx.fill();
  inkOutline(ctx, '#110b08', 2.4);
  ctx.fillStyle = '#25465c';
  ctx.beginPath();
  ctx.arc(126, 242, 24, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#dca94e';
  ctx.lineWidth = 5;
  ctx.stroke();

  // Center: Cartographer's Broad Oak Drafting Table
  ctx.fillStyle = '#563623';
  drawRoundedRect(ctx, 434, 304, 294, 24, 5);
  ctx.fill();
  inkOutline(ctx, '#160d09', 2.2);
  ctx.fillStyle = '#3d2518';
  ctx.fillRect(454, 328, 20, 84);
  ctx.fillRect(686, 328, 20, 84);

  // Rolled nautical parchment scroll & tall brass candlestick on desk
  ctx.fillStyle = '#f0e2be';
  drawRoundedRect(ctx, 452, 284, 56, 20, 6);
  ctx.fill();
  inkOutline(ctx, '#2b1c12', 1.6);

  ctx.fillStyle = '#cfa04c';
  ctx.fillRect(666, 284, 14, 20);
  ctx.fillStyle = '#f7efe0';
  ctx.fillRect(669, 256, 8, 28);
  inkOutline(ctx, '#22170e', 1.4);

  // Right: Tall Apothecary Specimen Cabinet
  ctx.fillStyle = '#281811';
  drawRoundedRect(ctx, 986, 124, 182, 294, 6);
  ctx.fill();
  inkOutline(ctx, '#100a07', 2.6);
  for (const sy of [192, 260, 328, 392]) {
    ctx.fillStyle = '#4e3121';
    ctx.fillRect(994, sy, 166, 11);
    inkOutline(ctx, '#100a07', 1.6);
  }
}

function renderApothecary(ctx, state, time, hoverId) {
  ctx.drawImage(getBackdrop('apothecary', paintApothecaryBackdrop), 0, 0);

  // Slanted twilight-amber volumetric beam pouring through arched bay window onto drafting desk!
  paintLightShaft(ctx, 568, 96, 568, 455, 90, 178, 'rgba(248, 214, 148, 0.14)');

  // --- HOTSPOT 2: Singing Brass Barometer (left wall) ---
  const cal = hasMemory(state, 'checkedBarometer');
  ctx.save();
  ctx.fillStyle = '#532e1c';
  drawRoundedRect(ctx, 276, 152, 92, 152, 42);
  ctx.fill();
  inkOutline(ctx, hoverId === 'barometer' ? '#ffe08e' : '#140c08', hoverId === 'barometer' ? 3 : 2.4);

  ctx.fillStyle = '#f5ecd6';
  ctx.beginPath();
  ctx.arc(322, 212, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#e7b95c';
  ctx.lineWidth = 6;
  ctx.stroke();

  // Dial tick marks
  ctx.strokeStyle = '#5c4630';
  ctx.lineWidth = 1.4;
  for (let t = 0; t < 12; t += 1) {
    const a = (t / 12) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(322 + Math.cos(a) * 25, 212 + Math.sin(a) * 25);
    ctx.lineTo(322 + Math.cos(a) * 30, 212 + Math.sin(a) * 30);
    ctx.stroke();
  }

  const needleAngle = cal ? -2.2 + Math.sin(time * 2) * 0.03 : -0.65;
  ctx.strokeStyle = cal ? '#246672' : '#8d2f27';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(322, 212);
  ctx.lineTo(322 + Math.cos(needleAngle) * 26, 212 + Math.sin(needleAngle) * 26);
  ctx.stroke();

  ctx.fillStyle = '#22160f';
  ctx.fillRect(292, 260, 60, 22);
  ctx.fillStyle = cal ? '#8ee2d8' : '#f0b872';
  ctx.font = 'bold 11px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(cal ? '984 hPa' : '1012?', 322, 275);
  ctx.restore();

  // --- HOTSPOT 3: Keeper's Tide-Ledger (open illuminated folio on drafting desk!) ---
  ctx.save();
  ctx.fillStyle = '#702a21';
  drawRoundedRect(ctx, 502, 282, 134, 42, 4);
  ctx.fill();
  inkOutline(ctx, hoverId === 'tide_ledger' ? '#ffe08e' : '#1b0d09', hoverId === 'tide_ledger' ? 3 : 2);
  ctx.fillStyle = '#f6e8c6';
  ctx.fillRect(510, 276, 56, 34);
  ctx.fillRect(572, 276, 56, 34);
  inkOutline(ctx, '#382515', 1.4);
  // Crimson ribbon bookmark
  ctx.fillStyle = '#b8392e';
  ctx.fillRect(567, 276, 4, 48);
  ctx.strokeStyle = '#755436';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.arc(538, 293, 10, 0, Math.PI * 2);
  ctx.moveTo(578, 285);
  ctx.lineTo(620, 285);
  ctx.moveTo(578, 293);
  ctx.lineTo(616, 293);
  ctx.moveTo(578, 301);
  ctx.lineTo(612, 301);
  ctx.stroke();
  ctx.restore();

  // --- HOTSPOT 5: Phosphor Specimen Shelf ---
  const vials = [
    { x: 1018, y: 164, c: '#58dfcf' },
    { x: 1054, y: 160, c: '#f5c258' },
    { x: 1094, y: 166, c: '#74e6b4' },
    { x: 1134, y: 162, c: '#e8875a' },
    { x: 1022, y: 232, c: '#f7d572' },
    { x: 1074, y: 228, c: '#48c9d8', main: true },
    { x: 1126, y: 232, c: '#d87b9c' },
    { x: 1034, y: 300, c: '#7ce29e' },
    { x: 1088, y: 298, c: '#f0b85c' },
    { x: 1132, y: 302, c: '#65b8e5' },
  ];
  const gavePhosphor = hasMemory(state, 'toldSigneTruth');
  for (const v of vials) {
    if (v.main && gavePhosphor) continue;
    ctx.save();
    ctx.fillStyle = v.c;
    ctx.beginPath();
    ctx.arc(v.x, v.y + 12, v.main ? 14 : 11, 0, Math.PI * 2);
    ctx.fill();
    inkOutline(ctx, hoverId === 'phosphor_shelf' ? '#ffe08e' : '#151210', 1.8);
    // Specular glass highlight crescent
    ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
    ctx.beginPath();
    ctx.arc(v.x - 4, v.y + 8, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#d9c8a5';
    ctx.fillRect(v.x - 4, v.y - 8, 8, 9);
    ctx.restore();
    if (v.main) {
      paintLanternHalo(ctx, v.x, v.y + 12, 56, '#d9fff6', 'rgba(92, 232, 214, 0.36)', 0.92 + 0.08 * Math.sin(time * 4));
    }
  }

  // Flickering candle flame & warm desk halo
  paintLanternHalo(ctx, 673, 252, 140, '#fff4c8', 'rgba(246, 170, 66, 0.36)', 0.96 + 0.04 * Math.sin(time * 8.2));

  // Floating sunlit dust motes
  ctx.save();
  for (let i = 0; i < 16; i += 1) {
    const dx = 460 + ((i * 73 + time * 9) % 240);
    const dy = 110 + ((i * 59 + Math.sin(time + i) * 24) % 210);
    ctx.fillStyle = 'rgba(255, 236, 178, 0.48)';
    ctx.beginPath();
    ctx.arc(dx, dy, 1.5 + (i % 2), 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // Characters standing prominently above branching dialogue box!
  drawSigne(ctx, 816, 444, { scale: 1.04, facing: state.player.x < 816 ? -1 : 1, time });
  drawMaren(ctx, state.player.x, state.player.y, {
    scale: 1.04,
    facing: state.player.facing,
    stride: state.player.stride,
    walking: state.player.walking,
    time,
    reach: state.player.reachTimer,
    rimColor: '#ffda92',
  });
}

// ============================================================================
// SCENE 3: THE SUNKEN ASTROLABE DOME (Nocturnal Star-Vault & Flooded Mosaic)
// ============================================================================

function paintAstrolabeDomeBackdrop(ctx) {
  const domeGrad = ctx.createRadialGradient(640, 100, 36, 640, 240, 740);
  domeGrad.addColorStop(0, '#254a69');
  domeGrad.addColorStop(0.45, '#152b42');
  domeGrad.addColorStop(1, '#09111d');
  ctx.fillStyle = domeGrad;
  ctx.fillRect(0, 0, VIEW_W, 424);

  // Subtle carved subterranean ashlar stone courses around lower vault wall
  ctx.save();
  ctx.globalAlpha = 0.42;
  paintStoneMasonry(ctx, 0, 224, VIEW_W, 200, ['#1b3147', '#132436', '#233d56'], 303);
  ctx.restore();

  // Golden celestial latitude arcs & star-chart fresco lines
  ctx.strokeStyle = 'rgba(232, 194, 114, 0.24)';
  ctx.lineWidth = 1.6;
  for (const r of [176, 290, 420, 550]) {
    ctx.beginPath();
    ctx.arc(640, 92, r, 0.08 * Math.PI, 0.92 * Math.PI);
    ctx.stroke();
  }

  for (const rx of [210, 412, 868, 1038]) {
    ctx.fillStyle = '#18283a';
    ctx.fillRect(rx - 18, 72, 36, 344);
    inkOutline(ctx, '#090f17', 2);
  }

  // COMMANDING FOCAL POINT: Overhead Moonlit Stained-Glass Oculus
  ctx.fillStyle = '#82d8ea';
  ctx.beginPath();
  ctx.ellipse(640, 56, 120, 36, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#dca952';
  ctx.lineWidth = 6;
  ctx.stroke();

  // Flooded inlaid mosaic floor
  const floorGrad = ctx.createLinearGradient(0, 408, 0, SCENE_H);
  floorGrad.addColorStop(0, '#16354a');
  floorGrad.addColorStop(0.5, '#0e2336');
  floorGrad.addColorStop(1, '#07121e');
  ctx.fillStyle = floorGrad;
  ctx.fillRect(0, 408, VIEW_W, SCENE_H - 408);

  // Compass rose inlaid beneath shallow water
  ctx.strokeStyle = 'rgba(224, 184, 106, 0.30)';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.ellipse(640, 486, 230, 44, 0, 0, Math.PI * 2);
  ctx.ellipse(640, 486, 134, 26, 0, 0, Math.PI * 2);
  ctx.stroke();

  // Left Moonlit Tide-Arch returning to Pier
  ctx.fillStyle = '#294a60';
  ctx.beginPath();
  ctx.moveTo(64, 422);
  ctx.lineTo(64, 236);
  ctx.arc(124, 236, 60, Math.PI, 0);
  ctx.lineTo(184, 422);
  ctx.closePath();
  ctx.fill();
  inkOutline(ctx, '#0b121b', 2.4);

  // Central stone plinth supporting the Brass Astrolabe Orrery
  ctx.fillStyle = '#263748';
  drawRoundedRect(ctx, 566, 336, 148, 86, 6);
  ctx.fill();
  inkOutline(ctx, '#0c121a', 2.4);
  ctx.fillStyle = '#d8aa54';
  ctx.fillRect(578, 348, 124, 10);
}

function renderAstrolabeDome(ctx, state, time, hoverId) {
  ctx.drawImage(getBackdrop('observatory', paintAstrolabeDomeBackdrop), 0, 0);
  paintStars(ctx, VIEW_W, 260, 68, 305, time);

  const aligned = hasMemory(state, 'alignedAstrolabe');
  const repaired = hasMemory(state, 'repairedFresnel');
  paintLightShaft(ctx, 640, 56, 640, 480, 74, 170, aligned ? 'rgba(255, 222, 134, 0.25)' : 'rgba(136, 222, 238, 0.20)');

  paintWaterRipples(ctx, 40, 418, VIEW_W - 80, 145, [
    { x: 640, color: aligned ? '#f7d47c' : '#7ad2e2', scale: 1.6 },
    { x: 316, color: '#8ad4cf', scale: 0.7 },
    { x: 916, color: repaired ? '#ffe596' : '#65a2b8', scale: 0.9 },
  ], time);

  // --- HOTSPOT 2: Mariner's Stele ---
  ctx.save();
  const stGrad = ctx.createLinearGradient(264, 198, 368, 424);
  stGrad.addColorStop(0, '#314454');
  stGrad.addColorStop(1, '#141f2a');
  ctx.fillStyle = stGrad;
  ctx.beginPath();
  ctx.moveTo(266, 424);
  ctx.lineTo(276, 214);
  ctx.quadraticCurveTo(316, 184, 356, 214);
  ctx.lineTo(368, 424);
  ctx.closePath();
  ctx.fill();
  inkOutline(ctx, hoverId === 'stele' ? '#ffe08e' : '#0b1017', hoverId === 'stele' ? 3 : 2.4);

  ctx.strokeStyle = hasMemory(state, 'readMarinerStele') ? '#9bf0e4' : '#95bcc7';
  ctx.lineWidth = 2;
  for (let i = 0; i < 6; i += 1) {
    const ry = 242 + i * 24;
    ctx.beginPath();
    ctx.moveTo(290, ry);
    ctx.lineTo(342 - (i % 2) * 12, ry);
    ctx.stroke();
  }
  ctx.restore();

  // --- HOTSPOT 3: Brass Astrolabe Orrery ---
  ctx.save();
  ctx.translate(640, 232);
  const spin = aligned ? time * 0.45 : time * 0.16;

  ctx.strokeStyle = hoverId === 'orrery' ? '#ffe498' : '#e0b059';
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.arc(0, 0, 86, 0, Math.PI * 2);
  ctx.stroke();
  inkOutline(ctx, '#1b130a', 1.6);

  ctx.save();
  ctx.rotate(spin);
  ctx.strokeStyle = '#6ec4d2';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.ellipse(0, 0, 66, 34, 0.45, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  ctx.save();
  ctx.rotate(-spin * 1.4);
  ctx.strokeStyle = '#e79558';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.ellipse(0, 0, 42, 22, -0.5, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  const coreG = ctx.createRadialGradient(-4, -4, 2, 0, 0, 22);
  coreG.addColorStop(0, '#fff9db');
  coreG.addColorStop(0.5, aligned ? '#f7c354' : '#70c5d8');
  coreG.addColorStop(1, '#264258');
  ctx.fillStyle = coreG;
  ctx.beginPath();
  ctx.arc(0, 0, 20, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  if (aligned) {
    paintLanternHalo(ctx, 640, 232, 128, '#fff7cc', 'rgba(248, 198, 88, 0.45)', 1);
    paintLightShaft(ctx, 640, 232, 916, 260, 10, 24, 'rgba(255, 224, 128, 0.56)');
  }

  // --- HOTSPOT 4: Cracked Fresnel Mirror ---
  ctx.save();
  ctx.strokeStyle = '#8b6530';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(916, 302);
  ctx.lineTo(880, 424);
  ctx.moveTo(916, 302);
  ctx.lineTo(952, 424);
  ctx.moveTo(916, 302);
  ctx.lineTo(916, 420);
  ctx.stroke();

  ctx.fillStyle = repaired ? '#d2f6fc' : '#263c4b';
  ctx.beginPath();
  ctx.arc(916, 262, 48, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = hoverId === 'fresnel_mirror' ? '#ffe08e' : '#cfa04c';
  ctx.lineWidth = 7;
  ctx.stroke();

  if (!repaired) {
    ctx.fillStyle = '#0d1824';
    ctx.beginPath();
    ctx.moveTo(916, 262);
    ctx.lineTo(916, 214);
    ctx.arc(916, 262, 48, -Math.PI / 2, 0);
    ctx.closePath();
    ctx.fill();
  } else {
    ctx.strokeStyle = 'rgba(255, 244, 196, 0.85)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(916, 262, 30, 0, Math.PI * 2);
    ctx.arc(916, 262, 16, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();

  if (repaired) {
    paintLanternHalo(ctx, 916, 262, 90, '#fff9db', 'rgba(255, 214, 114, 0.45)', 1);
    paintLightShaft(ctx, 916, 262, 1120, 384, 12, 34, 'rgba(255, 224, 128, 0.52)');
  }

  // --- HOTSPOT 5: Spiral Stair to Lantern Crown ---
  ctx.save();
  ctx.fillStyle = '#182534';
  drawRoundedRect(ctx, 1060, 152, 134, 274, 60);
  ctx.fill();
  inkOutline(ctx, hoverId === 'spiral_stair' ? '#ffe08e' : '#0a1017', hoverId === 'spiral_stair' ? 3 : 2.5);

  if (repaired) {
    paintLightShaft(ctx, 1126, 158, 1126, 424, 36, 56, 'rgba(248, 206, 116, 0.34)');
    for (let s = 0; s < 7; s += 1) {
      ctx.fillStyle = '#5a6b7a';
      ctx.fillRect(1078, 208 + s * 28, 96, 11);
      inkOutline(ctx, '#0f161f', 1.4);
    }
  } else {
    const floodG = ctx.createLinearGradient(1060, 286, 1060, 426);
    floodG.addColorStop(0, '#2a6f86');
    floodG.addColorStop(1, '#0d2638');
    ctx.fillStyle = floodG;
    ctx.fillRect(1064, 302, 126, 122);
    ctx.strokeStyle = 'rgba(170, 232, 245, 0.45)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(1068, 308 + Math.sin(time * 2.5) * 3);
    ctx.quadraticCurveTo(1126, 302 - Math.sin(time * 2.5) * 3, 1184, 308);
    ctx.stroke();
  }
  ctx.restore();

  drawMaren(ctx, state.player.x, state.player.y, {
    facing: state.player.facing,
    stride: state.player.stride,
    walking: state.player.walking,
    time,
    reach: state.player.reachTimer,
    rimColor: aligned ? '#ffe092' : '#94e0ee',
  });
}

// ============================================================================
// SCENE 4: THE LANTERN CROWN (Storm-Lit Rooftop Cupola & Great Prism Climax)
// ============================================================================

function paintLanternCrownBackdrop(ctx) {
  paintSkyWash(ctx, 0, 0, VIEW_W, 420, [
    [0, '#09101e'],
    [0.36, '#172840'],
    [0.7, '#2d4761'],
    [1, '#586d80'],
  ], 401, false);

  paintCrescentMoon(ctx, 230, 118, 16);

  // Far stormy Atlantic horizon far below the 140-foot cupola
  const farSea = ctx.createLinearGradient(0, 326, 0, 420);
  farSea.addColorStop(0, '#294057');
  farSea.addColorStop(1, '#0d1724');
  ctx.fillStyle = farSea;
  ctx.fillRect(0, 326, VIEW_W, 96);
  paintBrushDabs(ctx, 0, 330, VIEW_W, 88, ['#3c5a74', '#162435', '#7d9db5'], 65, 402);

  // Sweeping Wrought-Iron & Glass Cupola Panes with arched iron tracery!
  ctx.strokeStyle = '#18202a';
  ctx.lineWidth = 8;
  for (let i = 0; i <= 8; i += 1) {
    const gx = 40 + i * 150;
    ctx.beginPath();
    ctx.moveTo(gx, 46);
    ctx.lineTo(gx, 412);
    ctx.stroke();
  }
  // Arched Gothic cupola window mullions
  ctx.lineWidth = 4;
  for (let i = 0; i < 8; i += 1) {
    const cx = 115 + i * 150;
    ctx.beginPath();
    ctx.arc(cx, 118, 74, Math.PI, 0);
    ctx.stroke();
  }

  ctx.fillStyle = '#141c26';
  ctx.fillRect(0, 0, VIEW_W, 54);
  ctx.strokeStyle = '#d0a24f';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, 54);
  ctx.lineTo(VIEW_W, 54);
  ctx.stroke();

  // Iron & brass circular gallery floor (raised so all 3 characters stand visibly above climax dialogue!)
  const deckGrad = ctx.createLinearGradient(0, 406, 0, SCENE_H);
  deckGrad.addColorStop(0, '#323e4b');
  deckGrad.addColorStop(0.45, '#1e2632');
  deckGrad.addColorStop(1, '#10151d');
  ctx.fillStyle = deckGrad;
  ctx.fillRect(0, 406, VIEW_W, SCENE_H - 406);

  // Riveted iron floor radial joints & brass gallery railing
  ctx.strokeStyle = 'rgba(10, 14, 22, 0.55)';
  ctx.lineWidth = 2;
  for (let i = 1; i < 7; i += 1) {
    ctx.beginPath();
    ctx.moveTo(i * 190, 406);
    ctx.lineTo(i * 190 + (i - 3.5) * 40, SCENE_H);
    ctx.stroke();
  }
  ctx.strokeStyle = '#d2a44f';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(0, 408);
  ctx.lineTo(VIEW_W, 408);
  ctx.stroke();

  // Ornate Brass Clockwork Pedestal beneath Great Prism
  ctx.fillStyle = '#25303d';
  ctx.beginPath();
  ctx.moveTo(552, 424);
  ctx.lineTo(576, 326);
  ctx.lineTo(704, 326);
  ctx.lineTo(728, 424);
  ctx.closePath();
  ctx.fill();
  inkOutline(ctx, '#0c1017', 2.5);
  ctx.fillStyle = '#d9ab54';
  ctx.fillRect(574, 326, 132, 12);
  // Exposed brass clockwork gear on pedestal face
  ctx.strokeStyle = '#e5b860';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(640, 376, 22, 0, Math.PI * 2);
  ctx.stroke();
}

function renderLanternCrown(ctx, state, time, hoverId) {
  ctx.drawImage(getBackdrop('crown', paintLanternCrownBackdrop), 0, 0);
  paintStars(ctx, VIEW_W, 210, 56, 405, time);

  const shutterOpen = hasMemory(state, 'freedShutter');
  const lit = hasMemory(state, 'ignitedBeacon');

  if (!shutterOpen) {
    ctx.save();
    ctx.fillStyle = 'rgba(12, 18, 28, 0.62)';
    for (let i = 0; i < 8; i += 1) {
      ctx.fillRect(46 + i * 150, 58, 118, 348);
    }
    ctx.restore();
  }

  // Sweeping golden volumetric lighthouse rays + glowing phosphor embers when ignited!
  if (lit) {
    const sweep = Math.sin(time * 0.7) * 44;
    paintLightShaft(ctx, 640, 206, -40, 96 + sweep, 46, 220, 'rgba(255, 224, 126, 0.44)');
    paintLightShaft(ctx, 640, 206, VIEW_W + 40, 128 - sweep, 46, 220, 'rgba(255, 224, 126, 0.44)');
    paintLightShaft(ctx, 640, 206, 640, 540, 50, 220, 'rgba(255, 212, 112, 0.22)');

    ctx.save();
    for (let e = 0; e < 22; e += 1) {
      const ex = 440 + ((e * 67 + Math.sin(time + e) * 32) % 400);
      const ey = 340 - ((time * 28 + e * 39) % 270);
      ctx.fillStyle = e % 2 === 0 ? 'rgba(255, 240, 172, 0.72)' : 'rgba(130, 242, 224, 0.55)';
      ctx.beginPath();
      ctx.arc(ex, ey, 1.8 + (e % 2), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // --- HOTSPOT 1: Brass Stair Hatch ---
  ctx.save();
  ctx.fillStyle = '#384654';
  drawRoundedRect(ctx, 84, 368, 110, 56, 8);
  ctx.fill();
  inkOutline(ctx, hoverId === 'dome_hatch' ? '#ffe08e' : '#0e131b', hoverId === 'dome_hatch' ? 3 : 2.2);
  ctx.fillStyle = '#d4a653';
  ctx.beginPath();
  ctx.arc(139, 396, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // --- HOTSPOT 2: Clockwork Shutter Lever ---
  ctx.save();
  ctx.fillStyle = '#2b3644';
  drawRoundedRect(ctx, 326, 324, 66, 94, 6);
  ctx.fill();
  inkOutline(ctx, hoverId === 'shutter_lever' ? '#ffe08e' : '#0e131b', hoverId === 'shutter_lever' ? 3 : 2.2);
  const leverTilt = shutterOpen ? 0.52 : -0.46;
  ctx.save();
  ctx.translate(359, 334);
  ctx.rotate(leverTilt);
  ctx.strokeStyle = '#cfa04c';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, -82);
  ctx.stroke();
  ctx.fillStyle = shutterOpen ? '#6fe2cb' : '#d66048';
  ctx.beginPath();
  ctx.arc(0, -84, 12, 0, Math.PI * 2);
  ctx.fill();
  inkOutline(ctx, '#18100c', 2);
  ctx.restore();
  ctx.restore();

  // --- HOTSPOT 3: The Great Prism Cradle ---
  ctx.save();
  ctx.translate(640, 206);
  ctx.strokeStyle = hoverId === 'prism_cradle' ? '#ffea9e' : '#dca952';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.ellipse(0, 0, 82, 116, 0, 0, Math.PI * 2);
  ctx.stroke();

  const pGrad = ctx.createRadialGradient(0, -10, 10, 0, 0, 100);
  if (lit) {
    pGrad.addColorStop(0, '#ffffff');
    pGrad.addColorStop(0.35, '#ffe794');
    pGrad.addColorStop(0.75, '#e89d38');
    pGrad.addColorStop(1, '#8c4b18');
  } else {
    pGrad.addColorStop(0, '#8fb8c9');
    pGrad.addColorStop(0.55, '#3b5b70');
    pGrad.addColorStop(1, '#1a2c3c');
  }
  ctx.fillStyle = pGrad;
  ctx.beginPath();
  ctx.moveTo(0, -102);
  ctx.lineTo(60, -44);
  ctx.lineTo(60, 44);
  ctx.lineTo(0, 102);
  ctx.lineTo(-60, 44);
  ctx.lineTo(-60, -44);
  ctx.closePath();
  ctx.fill();
  inkOutline(ctx, lit ? '#fff0ba' : '#111a24', 2.4);

  ctx.strokeStyle = lit ? 'rgba(255, 250, 224, 0.85)' : 'rgba(182, 218, 234, 0.42)';
  ctx.lineWidth = 2.4;
  for (const ry of [-60, -30, 0, 30, 60]) {
    const rw = 58 - Math.abs(ry) * 0.44;
    ctx.beginPath();
    ctx.moveTo(-rw, ry);
    ctx.lineTo(rw, ry);
    ctx.stroke();
  }
  ctx.restore();

  if (lit) {
    paintLanternHalo(ctx, 640, 206, 215, '#fffbe0', 'rgba(255, 206, 94, 0.58)', 0.96 + 0.04 * Math.sin(time * 5));
  }

  // --- HOTSPOT 4: Keeper's Final Log-Desk ---
  ctx.save();
  ctx.fillStyle = '#4a2e1e';
  ctx.beginPath();
  ctx.moveTo(862, 326);
  ctx.lineTo(972, 314);
  ctx.lineTo(962, 422);
  ctx.lineTo(874, 422);
  ctx.closePath();
  ctx.fill();
  inkOutline(ctx, hoverId === 'log_desk' ? '#ffe08e' : '#140c08', hoverId === 'log_desk' ? 3 : 2.2);
  ctx.fillStyle = '#f5e7c2';
  ctx.beginPath();
  ctx.moveTo(878, 314);
  ctx.lineTo(958, 304);
  ctx.lineTo(952, 330);
  ctx.lineTo(874, 338);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // --- HOTSPOT 5: Old Vesper & Signe standing visibly on the gallery deck! ---
  if (lit) {
    drawVesper(ctx, 1040, 444, { facing: -1, time });
    drawSigne(ctx, 1138, 446, { facing: -1, time });
  }

  // Maren standing clearly visible above climax dialogue!
  drawMaren(ctx, state.player.x, state.player.y, {
    facing: state.player.facing,
    stride: state.player.stride,
    walking: state.player.walking,
    time,
    reach: state.player.reachTimer,
    rimColor: lit ? '#fff0a6' : '#9cc8dc',
  });
}

// ============================================================================
// MASTER SCENE DISPATCH + DIEGETIC HOTSPOT GLEAMS & FLOOR RIPPLES
// ============================================================================

export function renderScene(ctx, state) {
  const hoverId = state.pointer.hoverHotspot?.id ?? null;
  const time = state.time;

  if (state.roomId === 'apothecary') {
    renderApothecary(ctx, state, time, hoverId);
  } else if (state.roomId === 'observatory') {
    renderAstrolabeDome(ctx, state, time, hoverId);
  } else if (state.roomId === 'crown') {
    renderLanternCrown(ctx, state, time, hoverId);
  } else {
    renderHarborPier(ctx, state, time, hoverId);
  }

  const hotspots = getActiveHotspots(state);
  for (const h of hotspots) {
    const gx = h.rect.x + h.rect.w * 0.5;
    const gy = h.rect.y + h.rect.h * 0.42;
    const isHover = hoverId === h.id;
    if (isHover || state.revealHotspots || h.kind === 'prop') {
      drawHotspotGleam(ctx, gx, gy, time, isHover || state.revealHotspots);
    }
  }

  ctx.save();
  for (const rip of state.ripples) {
    ctx.strokeStyle = rip.color;
    ctx.globalAlpha = rip.alpha;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.ellipse(rip.x, rip.y, rip.r, rip.r * 0.35, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();

  if (state.transitionAlpha > 0.01) {
    ctx.save();
    ctx.fillStyle = `rgba(9, 13, 20, ${state.transitionAlpha})`;
    ctx.fillRect(0, 0, VIEW_W, SCENE_H);
    ctx.restore();
  }
}
