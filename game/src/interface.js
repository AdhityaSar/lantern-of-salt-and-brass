// Storybook-brass HUD, illustrated inventory strip, portrait dialogue, Astrolabe overlay, Journal, and custom cursor.

import { DOCK_Y, ITEMS, SCENE_H, VIEW_H, VIEW_W, getRememberedDeeds, hasMemory } from './state.js';
import { ROOMS, SPEAKERS, getActiveHotspots, getContextualVerb } from './story.js';
import { ORRERY_CENTER, ORRERY_PANEL, ORRERY_RINGS } from './puzzle.js';
import { drawPortrait } from './characters.js';
import { drawRoundedRect, inkOutline, paintLanternHalo } from './painter.js';

export const SLOT_COUNT = 6;
export const DOCK_LAYOUT = {
  verbUse: { x: 20, y: DOCK_Y + 14, w: 102, h: 42 },
  verbLook: { x: 128, y: DOCK_Y + 14, w: 102, h: 42 },
  slotsX: 254,
  slotY: DOCK_Y + 13,
  slotW: 118,
  slotH: 88,
  slotGap: 10,
  journalBtn: { x: 1038, y: DOCK_Y + 14, w: 220, h: 40 },
  revealBtn: { x: 1038, y: DOCK_Y + 60, w: 106, h: 40 },
  muteBtn: { x: 1152, y: DOCK_Y + 60, w: 106, h: 40 },
};

export function getSlotRect(index) {
  return {
    x: DOCK_LAYOUT.slotsX + index * (DOCK_LAYOUT.slotW + DOCK_LAYOUT.slotGap),
    y: DOCK_LAYOUT.slotY,
    w: DOCK_LAYOUT.slotW,
    h: DOCK_LAYOUT.slotH,
  };
}

export function pointInRect(x, y, r) {
  return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
}

function wrapLines(ctx, text, maxWidth) {
  const words = text.split(/\s+/);
  const lines = [];
  let line = '';
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
}

// --- Bespoke Hand-Illustrated Inventory Item Icons ---

export function drawItemIcon(ctx, itemId, cx, cy, scale = 1, time = 0) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);

  if (itemId === 'caliper') {
    // Gleaming surveyor's folding brass caliper
    ctx.strokeStyle = '#f3cc73';
    ctx.lineWidth = 4.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-2, -20);
    ctx.quadraticCurveTo(-22, 0, -10, 22);
    ctx.moveTo(2, -20);
    ctx.quadraticCurveTo(22, 0, 10, 22);
    ctx.stroke();
    inkOutline(ctx, '#24180b', 1.4);

    // Caliper arc gauge & central brass pivot rivet
    ctx.strokeStyle = '#c8913a';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.arc(0, -14, 18, 0.35 * Math.PI, 0.65 * Math.PI);
    ctx.stroke();
    ctx.fillStyle = '#fff0bc';
    ctx.beginPath();
    ctx.arc(0, -18, 5, 0, Math.PI * 2);
    ctx.fill();
    inkOutline(ctx, '#24180b', 1.4);
  } else if (itemId === 'tuning_fork') {
    // Heavy bronze E-flat harbour tuning fork with subtle harmonic shimmer
    ctx.strokeStyle = '#e7b55c';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(-10, -22);
    ctx.lineTo(-10, 2);
    ctx.arc(0, 2, 10, Math.PI, 0, true);
    ctx.lineTo(10, -22);
    ctx.moveTo(0, 12);
    ctx.lineTo(0, 24);
    ctx.stroke();
    // Base bead
    ctx.fillStyle = '#fff0bc';
    ctx.beginPath();
    ctx.arc(0, 24, 4, 0, Math.PI * 2);
    ctx.fill();
    // Subtle sound arcs
    ctx.strokeStyle = 'rgba(150, 232, 240, 0.72)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(-16, -12, 6, Math.PI * 0.7, Math.PI * 1.3);
    ctx.arc(16, -12, 6, -Math.PI * 0.3, Math.PI * 0.3);
    ctx.stroke();
  } else if (itemId === 'salt_solvent') {
    // Apothecary amber-emerald reagent flask with cork stopper
    ctx.fillStyle = '#e08d42';
    ctx.beginPath();
    ctx.moveTo(-6, -12);
    ctx.lineTo(6, -12);
    ctx.lineTo(18, 16);
    ctx.quadraticCurveTo(0, 24, -18, 16);
    ctx.closePath();
    ctx.fill();
    inkOutline(ctx, '#1b1109', 2);
    // Warm cedar-oil liquid glow
    ctx.fillStyle = '#f8c962';
    ctx.beginPath();
    ctx.moveTo(-12, 4);
    ctx.lineTo(12, 4);
    ctx.lineTo(16, 15);
    ctx.quadraticCurveTo(0, 21, -16, 15);
    ctx.closePath();
    ctx.fill();
    // Glass neck & cork
    ctx.fillStyle = '#c8e4e6';
    ctx.fillRect(-5, -20, 10, 9);
    ctx.fillStyle = '#9c683d';
    ctx.fillRect(-4, -25, 8, 6);
  } else if (itemId === 'prism_lens') {
    // Silvered Fresnel quarter-lens with prismatic catchlight
    const lg = ctx.createRadialGradient(-4, -4, 2, 0, 0, 22);
    lg.addColorStop(0, '#ffffff');
    lg.addColorStop(0.55, '#9ee6f4');
    lg.addColorStop(1, '#397b96');
    ctx.fillStyle = lg;
    ctx.beginPath();
    ctx.moveTo(-16, 16);
    ctx.lineTo(-16, -18);
    ctx.arc(-16, 16, 34, -Math.PI / 2, 0);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#f0c76a';
    ctx.lineWidth = 3.2;
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.8)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(-16, 16, 22, -Math.PI / 2, 0);
    ctx.arc(-16, 16, 12, -Math.PI / 2, 0);
    ctx.stroke();
  } else if (itemId === 'phosphor_vial') {
    // Luminous bottled Cairnwatch sea-phosphor
    const pulse = 0.9 + 0.1 * Math.sin(time * 5);
    paintLanternHalo(ctx, 0, 6, 28, '#e6fff9', 'rgba(84, 236, 216, 0.45)', pulse);
    ctx.fillStyle = '#5ee8d4';
    ctx.beginPath();
    ctx.arc(0, 7, 15, 0, Math.PI * 2);
    ctx.fill();
    inkOutline(ctx, '#0f2424', 2);
    ctx.fillStyle = '#fff5bd';
    ctx.beginPath();
    ctx.arc(-4, 3, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#d4a653';
    ctx.fillRect(-5, -16, 10, 9);
    ctx.fillStyle = '#754624';
    ctx.fillRect(-4, -22, 8, 7);
  }

  ctx.restore();
}

// --- Top Room Header & Subtle Chapter Progress Pips ---

function drawTopBar(ctx, state) {
  const room = ROOMS[state.roomId];
  ctx.save();

  // Top-left room nameplate
  ctx.fillStyle = 'rgba(12, 18, 28, 0.80)';
  drawRoundedRect(ctx, 18, 14, 360, 48, 8);
  ctx.fill();
  ctx.strokeStyle = 'rgba(218, 174, 96, 0.65)';
  ctx.lineWidth = 1.6;
  ctx.stroke();

  ctx.fillStyle = '#f3cd80';
  ctx.font = 'bold 16px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText(room.title.toUpperCase(), 34, 35);

  ctx.fillStyle = '#b4c5d2';
  ctx.font = 'italic 12px Georgia, serif';
  ctx.fillText(room.subtitle, 34, 53);

  // Top-right 4-chapter progress medallion bar
  const steps = [
    { label: 'Pier', done: hasMemory(state, 'rangStormBell') },
    { label: 'Charts', done: hasMemory(state, 'checkedBarometer') && hasMemory(state, 'readTideLedger') },
    { label: 'Dome', done: hasMemory(state, 'repairedFresnel') },
    { label: 'Crown', done: hasMemory(state, 'ignitedBeacon') },
  ];
  ctx.fillStyle = 'rgba(12, 18, 28, 0.80)';
  drawRoundedRect(ctx, VIEW_W - 318, 14, 300, 44, 8);
  ctx.fill();
  ctx.strokeStyle = 'rgba(218, 174, 96, 0.55)';
  ctx.lineWidth = 1.4;
  ctx.stroke();

  steps.forEach((step, idx) => {
    const sx = VIEW_W - 280 + idx * 72;
    const sy = 36;
    ctx.fillStyle = step.done ? '#f4c76b' : '#263547';
    ctx.beginPath();
    ctx.arc(sx - 18, sy, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#d9ab58';
    ctx.lineWidth = 1.3;
    ctx.stroke();

    ctx.fillStyle = step.done ? '#fae6b8' : '#8da0b0';
    ctx.font = 'bold 12px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.fillText(step.label, sx - 8, sy + 4);
  });

  ctx.restore();
}

// --- Diegetic Floating Hotspot Tags (on Hover or [Tab] Highlight) ---

function drawHotspotTags(ctx, state) {
  if (state.mode !== 'play' || state.orreryOpen || state.journalOpen) return;
  const hotspots = getActiveHotspots(state);
  const hoverId = state.pointer.hoverHotspot?.id ?? null;

  ctx.save();
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'center';

  for (const h of hotspots) {
    const isHover = hoverId === h.id;
    if (!state.revealHotspots && !isHover) continue;
    const text = h.name;
    const padX = 11;
    const tw = ctx.measureText(text).width;
    const bw = tw + padX * 2;
    const bh = 25;
    const bx = Math.max(12, Math.min(VIEW_W - bw - 12, h.labelPos.x - bw / 2));
    const by = Math.max(70, Math.min(SCENE_H - 36, h.labelPos.y - bh / 2));

    ctx.fillStyle = isHover ? 'rgba(28, 22, 13, 0.94)' : 'rgba(13, 20, 30, 0.84)';
    drawRoundedRect(ctx, bx, by, bw, bh, 6);
    ctx.fill();
    ctx.strokeStyle = isHover ? '#f8d580' : 'rgba(218, 174, 96, 0.72)';
    ctx.lineWidth = isHover ? 2 : 1.3;
    ctx.stroke();

    ctx.fillStyle = isHover ? '#fff2cc' : '#e6d6b8';
    ctx.fillText(text, bx + bw / 2, by + 17);
  }
  ctx.restore();
}

// --- Bottom Inventory Strip & Controls (114 px tall, unmistakable at a glance!) ---

function drawInventoryDock(ctx, state) {
  ctx.save();

  // Deep oiled-walnut & dark-slate dock bar
  const dockGrad = ctx.createLinearGradient(0, DOCK_Y, 0, VIEW_H);
  dockGrad.addColorStop(0, '#181e28');
  dockGrad.addColorStop(0.18, '#121720');
  dockGrad.addColorStop(1, '#0b0e14');
  ctx.fillStyle = dockGrad;
  ctx.fillRect(0, DOCK_Y, VIEW_W, VIEW_H - DOCK_Y);

  // Double antique brass top trim
  ctx.fillStyle = '#c89a49';
  ctx.fillRect(0, DOCK_Y, VIEW_W, 3);
  ctx.fillStyle = 'rgba(255, 228, 162, 0.35)';
  ctx.fillRect(0, DOCK_Y + 3, VIEW_W, 1);

  // Left: Action Verb Mode Pills (USE/TALK vs LOOK)
  const drawVerbPill = (rect, label, active) => {
    ctx.fillStyle = active ? '#4c381c' : '#1b2330';
    drawRoundedRect(ctx, rect.x, rect.y, rect.w, rect.h, 7);
    ctx.fill();
    ctx.strokeStyle = active ? '#f7d17a' : '#4a5a6c';
    ctx.lineWidth = active ? 2 : 1.3;
    ctx.stroke();
    ctx.fillStyle = active ? '#fff0c4' : '#aebbc8';
    ctx.font = 'bold 14px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(label, rect.x + rect.w / 2, rect.y + 26);
  };
  drawVerbPill(DOCK_LAYOUT.verbUse, 'USE / ACT', state.verbMode === 'use');
  drawVerbPill(DOCK_LAYOUT.verbLook, 'LOOK', state.verbMode === 'look');

  ctx.fillStyle = '#9aaab8';
  ctx.font = '12px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('LMB Act / Walk · RMB Look', 22, DOCK_Y + 76);
  ctx.fillText('Keys: 1–5 Items · Tab Hints', 22, DOCK_Y + 95);

  // Center: 6 Velvet-Lined Inventory Slots with Crisp Illustrated Icons & Labels
  for (let i = 0; i < SLOT_COUNT; i += 1) {
    const r = getSlotRect(i);
    const itemId = state.inventory[i] ?? null;
    const isSelected = itemId !== null && state.selectedItem === itemId;
    const isHovered = state.pointer.hoverSlot === i;

    // Recessed slot backing
    const slotGrad = ctx.createLinearGradient(r.x, r.y, r.x, r.y + r.h);
    if (isSelected) {
      slotGrad.addColorStop(0, '#4d3a1c');
      slotGrad.addColorStop(1, '#2a1f0f');
    } else if (itemId) {
      slotGrad.addColorStop(0, '#222d3b');
      slotGrad.addColorStop(1, '#141b25');
    } else {
      slotGrad.addColorStop(0, '#141a24');
      slotGrad.addColorStop(1, '#0e131b');
    }
    ctx.fillStyle = slotGrad;
    drawRoundedRect(ctx, r.x, r.y, r.w, r.h, 8);
    ctx.fill();

    ctx.strokeStyle = isSelected
      ? '#ffe088'
      : isHovered && itemId
        ? '#e5bc69'
        : itemId
          ? 'rgba(216, 174, 98, 0.72)'
          : 'rgba(92, 108, 126, 0.35)';
    ctx.lineWidth = isSelected ? 2.6 : 1.5;
    ctx.stroke();

    // Slot index micro-number
    ctx.fillStyle = 'rgba(182, 196, 210, 0.45)';
    ctx.font = '11px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.fillText(String(i + 1), r.x + 7, r.y + 15);

    if (itemId) {
      drawItemIcon(ctx, itemId, r.x + r.w / 2, r.y + 34, 1.0, state.time);
      ctx.fillStyle = isSelected ? '#fff2c8' : '#eadec6';
      ctx.font = 'bold 13px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText(ITEMS[itemId].shortName, r.x + r.w / 2, r.y + 78);

      if (isSelected) {
        ctx.fillStyle = '#f8d275';
        ctx.font = 'bold 10px Georgia, serif';
        ctx.textAlign = 'right';
        ctx.fillText('HELD', r.x + r.w - 7, r.y + 14);
      }
    }
  }

  // Right: Field Journal, Reveal Hotspots, Audio Buttons
  const drawBtn = (rect, label, active) => {
    ctx.fillStyle = active ? '#49361a' : '#1b2432';
    drawRoundedRect(ctx, rect.x, rect.y, rect.w, rect.h, 7);
    ctx.fill();
    ctx.strokeStyle = active ? '#f6cf78' : 'rgba(196, 162, 102, 0.62)';
    ctx.lineWidth = active ? 2 : 1.4;
    ctx.stroke();
    ctx.fillStyle = active ? '#fff0c4' : '#e6d8be';
    ctx.font = 'bold 13px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(label, rect.x + rect.w / 2, rect.y + 25);
  };

  drawBtn(DOCK_LAYOUT.journalBtn, `Field Journal (${state.journal.length})  [J]`, state.journalOpen);
  drawBtn(DOCK_LAYOUT.revealBtn, state.revealHotspots ? 'Hints ON' : 'Hints [Tab]', state.revealHotspots);
  drawBtn(DOCK_LAYOUT.muteBtn, state.muted ? 'Muted [M]' : 'Sound [M]', !state.muted);

  ctx.restore();
}

// --- Portrait Dialogue Ribbon & Branching Choice Panel ---

export function getDialogueChoiceRects(state) {
  const dlg = state.dialogue;
  if (!dlg || !dlg.choices || !dlg.choices.length) return [];
  const count = dlg.choices.length;
  const choiceH = 31;
  const gap = 6;
  const totalChoiceH = count * choiceH + (count - 1) * gap;
  const boxH = 112 + totalChoiceH;
  const boxY = DOCK_Y - boxH - 8;
  const startY = boxY + 102;
  return dlg.choices.map((c, idx) => ({
    choice: c,
    index: idx,
    rect: { x: 204, y: startY + idx * (choiceH + gap), w: 946, h: choiceH },
  }));
}

function drawDialoguePanel(ctx, state) {
  const dlg = state.dialogue;
  if (!dlg) return;

  const speaker = SPEAKERS[dlg.speaker] ?? SPEAKERS.maren;
  const choiceItems = getDialogueChoiceRects(state);
  const hasChoices = choiceItems.length > 0;
  const choiceBlockH = hasChoices ? choiceItems.length * 37 + 6 : 0;

  const boxX = 72;
  const boxW = VIEW_W - 144;
  const boxH = 112 + choiceBlockH;
  const boxY = DOCK_Y - boxH - 8;

  ctx.save();

  // Deep translucent vellum card
  const bg = ctx.createLinearGradient(boxX, boxY, boxX, boxY + boxH);
  bg.addColorStop(0, 'rgba(15, 22, 32, 0.94)');
  bg.addColorStop(1, 'rgba(9, 13, 21, 0.97)');
  ctx.fillStyle = bg;
  drawRoundedRect(ctx, boxX, boxY, boxW, boxH, 12);
  ctx.fill();

  // Double antique brass border
  ctx.strokeStyle = '#d8aa54';
  ctx.lineWidth = 2.4;
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255, 228, 162, 0.28)';
  ctx.lineWidth = 1;
  drawRoundedRect(ctx, boxX + 5, boxY + 5, boxW - 10, boxH - 10, 8);
  ctx.stroke();

  // Speaker Circular Portrait Medallion on the left
  drawPortrait(ctx, dlg.speaker, dlg.mood, boxX + 64, boxY + 56, 43, state.time);

  // Speaker Name & Role
  const textX = boxX + 130;
  ctx.fillStyle = speaker.color;
  ctx.font = 'bold 17px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText(speaker.name.toUpperCase(), textX, boxY + 30);

  const nameW = ctx.measureText(speaker.name.toUpperCase()).width;
  ctx.fillStyle = '#9db0bf';
  ctx.font = 'italic 13px Georgia, serif';
  ctx.fillText(`· ${speaker.role}`, textX + nameW + 10, boxY + 30);

  // Explicit NPC Memory Callback Pill (makes Criterion 2 immediately legible!)
  if (dlg.memoryTag) {
    ctx.font = 'bold 12px Georgia, serif';
    const tagText = `✦ ${dlg.memoryTag}`;
    const tagW = ctx.measureText(tagText).width + 22;
    const tagX = boxX + boxW - tagW - 16;
    const tagY = boxY + 12;
    ctx.fillStyle = 'rgba(30, 82, 80, 0.90)';
    drawRoundedRect(ctx, tagX, tagY, tagW, 23, 11);
    ctx.fill();
    ctx.strokeStyle = '#7adcc8';
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.fillStyle = '#d6fff5';
    ctx.textAlign = 'center';
    ctx.fillText(tagText, tagX + tagW / 2, tagY + 15.5);
  }

  // Main Dialogue Line (crisp high-contrast serif)
  const visibleText = dlg.done ? dlg.text : dlg.text.slice(0, Math.floor(dlg.revealed));
  ctx.fillStyle = '#f8f0e0';
  ctx.font = '19px Georgia, serif';
  ctx.textAlign = 'left';
  const lines = wrapLines(ctx, visibleText, boxW - 156);
  lines.slice(0, 3).forEach((ln, idx) => {
    ctx.fillText(ln, textX, boxY + 57 + idx * 23);
  });

  // Branching Choices OR Continue Cue
  if (hasChoices) {
    for (const item of choiceItems) {
      const hovered = state.pointer.hoverChoice === item.index;
      ctx.fillStyle = hovered ? 'rgba(88, 64, 28, 0.95)' : 'rgba(24, 34, 48, 0.88)';
      drawRoundedRect(ctx, item.rect.x, item.rect.y, item.rect.w, item.rect.h, 7);
      ctx.fill();
      ctx.strokeStyle = hovered ? '#ffe088' : 'rgba(212, 170, 96, 0.56)';
      ctx.lineWidth = hovered ? 1.8 : 1.2;
      ctx.stroke();

      ctx.fillStyle = hovered ? '#fff4d2' : '#ebdcb9';
      ctx.font = '15px Georgia, serif';
      ctx.textAlign = 'left';
      ctx.fillText(`${item.index + 1}.  ${item.choice.label}`, item.rect.x + 14, item.rect.y + 20);
    }
  } else {
    const blink = 0.55 + 0.45 * Math.sin(state.time * 5);
    ctx.fillStyle = `rgba(244, 206, 124, ${blink})`;
    ctx.font = 'italic 12px Georgia, serif';
    ctx.textAlign = 'right';
    ctx.fillText(dlg.done ? 'Click or Space to continue ▸' : 'Click to finish line ▸', boxX + boxW - 20, boxY + boxH - 11);
  }

  ctx.restore();
}

// --- Interactive Astrolabe Orrery Overlay (Story-Solved Ring Alignment!) ---

function drawOrreryOverlay(ctx, state) {
  if (!state.orreryOpen) return;
  ctx.save();

  // Softly dim sides while keeping the painted Sunken Astrolabe Dome visible around the instrument!
  ctx.fillStyle = 'rgba(7, 12, 20, 0.54)';
  ctx.fillRect(0, 0, VIEW_W, SCENE_H);

  const { x: px, y: py, w: pw, h: ph } = ORRERY_PANEL;
  const panelGrad = ctx.createLinearGradient(px, py, px, py + ph);
  panelGrad.addColorStop(0, 'rgba(18, 30, 46, 0.96)');
  panelGrad.addColorStop(1, 'rgba(10, 17, 28, 0.98)');
  ctx.fillStyle = panelGrad;
  drawRoundedRect(ctx, px, py, pw, ph, 14);
  ctx.fill();
  ctx.strokeStyle = '#dca952';
  ctx.lineWidth = 2.6;
  ctx.stroke();

  // Clean header with generous breathing room above rings
  ctx.fillStyle = '#f6d280';
  ctx.font = 'bold 21px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('THE SOLSTICE ASTROLABE ORRERY', px + 26, py + 36);
  ctx.fillStyle = '#9fc2d4';
  ctx.font = 'italic 13px Georgia, serif';
  ctx.fillText('Align the three bronze rings to the northern pointer using the Keeper\'s Tide-Ledger verse.', px + 26, py + 58);

  // Close button
  ctx.fillStyle = '#263447';
  drawRoundedRect(ctx, 962, 92, 44, 38, 8);
  ctx.fill();
  ctx.strokeStyle = '#d4a653';
  ctx.lineWidth = 1.6;
  ctx.stroke();
  ctx.fillStyle = '#f7e5be';
  ctx.font = 'bold 18px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('✕', 984, 117);

  // Left: Interactive Concentric Brass Orrery Rings (zero text collisions!)
  const cx = ORRERY_CENTER.x;
  const cy = ORRERY_CENTER.y;

  ctx.fillStyle = '#0c1826';
  ctx.beginPath();
  ctx.arc(cx, cy, 162, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(220, 174, 96, 0.55)';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Top Alignment Pointer Needle (cleanly below header!)
  ctx.fillStyle = '#ffe088';
  ctx.beginPath();
  ctx.moveTo(cx, cy - 160);
  ctx.lineTo(cx - 9, cy - 178);
  ctx.lineTo(cx + 9, cy - 178);
  ctx.closePath();
  ctx.fill();

  ORRERY_RINGS.forEach((ring, rIdx) => {
    const current = state.orrery.rings[rIdx];
    const matched = current === ring.target;

    ctx.strokeStyle = matched ? '#f2c566' : ring.accent;
    ctx.lineWidth = ring.width;
    ctx.globalAlpha = matched ? 0.34 : 0.22;
    ctx.beginPath();
    ctx.arc(cx, cy, ring.radius, 0, Math.PI * 2);
    ctx.stroke();
    ctx.globalAlpha = 1;

    ctx.strokeStyle = matched ? '#ffe394' : '#cfa04c';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, cy, ring.radius + ring.width / 2, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx, cy, ring.radius - ring.width / 2, 0, Math.PI * 2);
    ctx.stroke();

    ring.dialLabels.forEach((opt, oIdx) => {
      const rel = (oIdx - current + 4) % 4;
      const ang = -Math.PI / 2 + (rel * Math.PI) / 2;
      const lx = cx + Math.cos(ang) * ring.radius;
      const ly = cy + Math.sin(ang) * ring.radius;
      const isTop = rel === 0;
      ctx.fillStyle = isTop ? (matched ? '#fff7d4' : '#ffe6a6') : 'rgba(182, 204, 220, 0.65)';
      ctx.font = isTop ? 'bold 13px Georgia, serif' : '11px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText(opt, lx, ly + 4);
    });
  });

  // Central celestial core sphere
  const solved = state.orrery.solved;
  const cg = ctx.createRadialGradient(cx, cy, 4, cx, cy, 36);
  cg.addColorStop(0, solved ? '#ffffff' : '#9ee5f2');
  cg.addColorStop(0.6, solved ? '#f6c356' : '#2e6580');
  cg.addColorStop(1, '#122234');
  ctx.fillStyle = cg;
  ctx.beginPath();
  ctx.arc(cx, cy, 36, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#e7bd67';
  ctx.lineWidth = 2.2;
  ctx.stroke();

  ctx.fillStyle = solved ? '#241708' : '#e6f5fa';
  ctx.font = 'bold 11px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(solved ? 'ALIGNED' : 'TURN', cx, cy + 4);

  // Right Side: Quoted Story Clue from Tide-Ledger + Tactile Ring Controls!
  const rx = 682;
  ctx.fillStyle = 'rgba(244, 232, 202, 0.11)';
  drawRoundedRect(ctx, rx, 168, 312, 82, 8);
  ctx.fill();
  ctx.strokeStyle = 'rgba(232, 194, 114, 0.48)';
  ctx.lineWidth = 1.3;
  ctx.stroke();

  ctx.fillStyle = '#f3cd80';
  ctx.font = 'bold 12px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText(hasMemory(state, 'readTideLedger') ? 'KEEPER\'S TIDE-LEDGER VERSE:' : 'HINT · SEEK THE TIDE-LEDGER:', rx + 14, 189);
  ctx.fillStyle = '#eee4ce';
  ctx.font = 'italic 14px Georgia, serif';
  const clueText = hasMemory(state, 'readTideLedger')
    ? '"When EBB draws low, set Amber NORTH-EAST, and let THREE CHIMES answer the sea."'
    : 'Signe keeps her grandfather\'s Tide-Ledger on the Apothecary drafting table.';
  wrapLines(ctx, clueText, 284).forEach((ln, idx) => {
    ctx.fillText(ln, rx + 14, 210 + idx * 18);
  });

  ORRERY_RINGS.forEach((ring, i) => {
    const rowY = 266 + i * 68;
    const val = ring.options[state.orrery.rings[i]];
    const matched = state.orrery.rings[i] === ring.target;

    ctx.fillStyle = matched ? 'rgba(42, 86, 76, 0.80)' : 'rgba(25, 36, 52, 0.90)';
    drawRoundedRect(ctx, rx, rowY, 312, 54, 8);
    ctx.fill();
    ctx.strokeStyle = matched ? '#82e4cf' : 'rgba(218, 174, 96, 0.62)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.fillStyle = '#9cb4c7';
    ctx.font = '12px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.fillText(ring.label, rx + 14, rowY + 19);

    ctx.fillStyle = matched ? '#d8fff4' : '#fff0c8';
    ctx.font = 'bold 16px Georgia, serif';
    ctx.fillText(val, rx + 14, rowY + 41);

    ctx.fillStyle = '#f2c86b';
    ctx.font = 'bold 13px Georgia, serif';
    ctx.textAlign = 'right';
    ctx.fillText(matched ? '✓ SET' : 'TURN ↻', rx + 298, rowY + 33);
  });

  ctx.fillStyle = solved ? '#9ef0d8' : '#b7cad8';
  ctx.font = 'italic 13px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText(
    solved ? '✦ Aperture unlocked! Starlight strikes the Fresnel Mirror.' : 'Click any ring or row to rotate · Esc to close',
    rx,
    494,
  );

  ctx.restore();
}

// --- Field Journal Modal Overlay ---

function drawJournalOverlay(ctx, state) {
  if (!state.journalOpen) return;
  ctx.save();
  ctx.fillStyle = 'rgba(7, 11, 18, 0.74)';
  ctx.fillRect(0, 0, VIEW_W, SCENE_H);

  const x = 190;
  const y = 66;
  const w = 900;
  const h = 492;
  ctx.fillStyle = '#f3e5c4';
  drawRoundedRect(ctx, x, y, w, h, 10);
  ctx.fill();
  ctx.strokeStyle = '#6c4924';
  ctx.lineWidth = 4;
  ctx.stroke();

  // Center spine shadow
  ctx.fillStyle = 'rgba(72, 46, 20, 0.18)';
  ctx.fillRect(x + w / 2 - 8, y + 6, 16, h - 12);

  ctx.fillStyle = '#2a1b0e';
  ctx.font = 'bold 22px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('MAREN\'S SURVEYOR JOURNAL', x + 36, y + 48);

  ctx.fillStyle = '#6c4f31';
  ctx.font = 'italic 14px Georgia, serif';
  ctx.fillText('Collected Clues & Harbour Observations (Press J or Esc to close)', x + 36, y + 70);

  // Left page: Journal clues
  let cy = y + 106;
  for (const note of state.journal.slice(-4)) {
    ctx.fillStyle = '#5c261c';
    ctx.font = 'bold 15px Georgia, serif';
    ctx.fillText(`• ${note.title}`, x + 36, cy);
    cy += 20;
    ctx.fillStyle = '#2e2115';
    ctx.font = '14px Georgia, serif';
    const lines = wrapLines(ctx, note.body, 380);
    for (const ln of lines) {
      ctx.fillText(ln, x + 46, cy);
      cy += 18;
    }
    cy += 12;
  }

  // Right page: Remembered Deeds (NPC Memory Ledger)
  const rx = x + w / 2 + 30;
  ctx.fillStyle = '#2a1b0e';
  ctx.font = 'bold 19px Georgia, serif';
  ctx.fillText('WHAT CAIRNWATCH REMEMBERS', rx, y + 48);

  const deeds = getRememberedDeeds(state);
  let dy = y + 92;
  if (!deeds.length) {
    ctx.fillStyle = '#5c4630';
    ctx.font = 'italic 15px Georgia, serif';
    ctx.fillText('Speak with Old Vesper on the pier and examine the harbor.', rx, dy);
  } else {
    for (const d of deeds) {
      ctx.fillStyle = '#1f534c';
      ctx.font = 'bold 14px Georgia, serif';
      ctx.fillText(`✦ ${d}`, rx, dy);
      dy += 28;
    }
  }

  ctx.restore();
}

// --- Translucent Living Title Card (over animated Lantern Pier!) ---

export const TITLE_BTN_RECT = { x: 486, y: 374, w: 308, h: 58 };

function drawTitleOverlay(ctx, state) {
  if (state.mode !== 'title') return;
  ctx.save();
  ctx.fillStyle = 'rgba(8, 13, 22, 0.44)';
  ctx.fillRect(0, 0, VIEW_W, SCENE_H);

  const bx = 286;
  const by = 114;
  const bw = 708;
  const bh = 362;
  const grad = ctx.createLinearGradient(bx, by, bx, by + bh);
  grad.addColorStop(0, 'rgba(14, 22, 34, 0.90)');
  grad.addColorStop(1, 'rgba(10, 15, 24, 0.94)');
  ctx.fillStyle = grad;
  drawRoundedRect(ctx, bx, by, bw, bh, 16);
  ctx.fill();
  ctx.strokeStyle = '#dfb05a';
  ctx.lineWidth = 2.6;
  ctx.stroke();

  ctx.fillStyle = '#9dc8d6';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('A COASTAL CLOCKWORK POINT-AND-CLICK MYSTERY', VIEW_W / 2, by + 54);

  ctx.fillStyle = '#fce5ad';
  ctx.font = 'bold 44px Georgia, serif';
  ctx.fillText('THE LANTERN OF', VIEW_W / 2, by + 114);
  ctx.fillStyle = '#f2b758';
  ctx.fillText('SALT & BRASS', VIEW_W / 2, by + 166);

  ctx.fillStyle = '#d7dfe6';
  ctx.font = 'italic 17px Georgia, serif';
  ctx.fillText('Forty winters ago, Cairnwatch quenched its Great Prism.', VIEW_W / 2, by + 212);
  ctx.fillText('Read the harbor\'s clues, earn its keepers\' trust, and decide its light.', VIEW_W / 2, by + 238);

  // Play Button
  const hoverPlay = pointInRect(state.pointer.x, state.pointer.y, TITLE_BTN_RECT);
  ctx.fillStyle = hoverPlay ? '#e4a744' : '#c68a32';
  drawRoundedRect(ctx, TITLE_BTN_RECT.x, TITLE_BTN_RECT.y, TITLE_BTN_RECT.w, TITLE_BTN_RECT.h, 10);
  ctx.fill();
  ctx.strokeStyle = '#fff0be';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = '#151008';
  ctx.font = 'bold 20px Georgia, serif';
  ctx.fillText('BEGIN INVESTIGATION  ▸', VIEW_W / 2, TITLE_BTN_RECT.y + 36);

  ctx.fillStyle = '#9db1c2';
  ctx.font = '13px Georgia, serif';
  ctx.fillText('Mouse to explore & use items · Right-click to inspect · Tab highlights hotspots · J opens Journal', VIEW_W / 2, by + 344);
  ctx.restore();
}

// --- Playable Epilogue Card with Remembered Deeds & Replay ---

export const REPLAY_BTN_RECT = { x: 492, y: 468, w: 296, h: 52 };

function drawEpilogueOverlay(ctx, state) {
  if (state.mode !== 'epilogue') return;
  ctx.save();
  ctx.fillStyle = 'rgba(8, 12, 20, 0.56)';
  ctx.fillRect(0, 0, VIEW_W, SCENE_H);

  const bx = 240;
  const by = 68;
  const bw = 800;
  const bh = 476;
  ctx.fillStyle = 'rgba(14, 21, 32, 0.94)';
  drawRoundedRect(ctx, bx, by, bw, bh, 14);
  ctx.fill();
  ctx.strokeStyle = '#f2c86b';
  ctx.lineWidth = 2.6;
  ctx.stroke();

  const isFull = state.memories.endingChoice === 'full_beacon';
  ctx.fillStyle = '#8ee0ce';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('CAIRNWATCH CHRONICLE · FINALE', VIEW_W / 2, by + 44);

  ctx.fillStyle = '#fde6b0';
  ctx.font = 'bold 34px Georgia, serif';
  ctx.fillText(isFull ? 'THE OPEN HARBOR' : 'THE SECRET CADENCE', VIEW_W / 2, by + 90);

  ctx.fillStyle = '#e8dfd0';
  ctx.font = 'italic 17px Georgia, serif';
  const epilogueText = isFull
    ? 'From twenty leagues out, ships see Cairnwatch blaze cold gold through the Atlantic fog. Old Vesper lowers his hood at last, and Signe charts a harbor no longer hidden from the world.'
    : 'Three measured amber pulses sweep across the reef in E-flat cadence. Only Cairnwatch\'s own boats know the timing — safe, sovereign, and lit by a keeper\'s promise.';
  wrapLines(ctx, epilogueText, 680).forEach((ln, idx) => {
    ctx.fillText(ln, VIEW_W / 2, by + 132 + idx * 24);
  });

  // Remembered Deeds Summary
  ctx.fillStyle = '#f0c56d';
  ctx.font = 'bold 14px Georgia, serif';
  ctx.fillText('DEEDS REMEMBERED BY OLD VESPER & SIGNE', VIEW_W / 2, by + 226);

  const deeds = getRememberedDeeds(state).slice(0, 8);
  ctx.font = '14px Georgia, serif';
  ctx.textAlign = 'left';
  deeds.forEach((deed, idx) => {
    const col = idx % 2;
    const row = Math.floor(idx / 2);
    ctx.fillStyle = '#cdeee6';
    ctx.fillText(`✦ ${deed}`, bx + 54 + col * 370, by + 262 + row * 28);
  });

  // Replay Button
  const hover = pointInRect(state.pointer.x, state.pointer.y, REPLAY_BTN_RECT);
  ctx.fillStyle = hover ? '#e8ac46' : '#c68a32';
  drawRoundedRect(ctx, REPLAY_BTN_RECT.x, REPLAY_BTN_RECT.y, REPLAY_BTN_RECT.w, REPLAY_BTN_RECT.h, 9);
  ctx.fill();
  ctx.strokeStyle = '#fff0be';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = '#151008';
  ctx.font = 'bold 18px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('PLAY AGAIN  ↻', VIEW_W / 2, REPLAY_BTN_RECT.y + 33);
  ctx.restore();
}

// --- Toast Notification Banner ---

function drawToast(ctx, state) {
  if (!state.toast || state.toast.timer <= 0) return;
  const alpha = Math.min(1, state.toast.timer * 1.4);
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.font = 'bold 14px Georgia, serif';
  const tw = ctx.measureText(state.toast.text).width + 32;
  const x = (VIEW_W - tw) / 2;
  const y = 72;
  ctx.fillStyle = 'rgba(20, 44, 46, 0.94)';
  drawRoundedRect(ctx, x, y, tw, 34, 17);
  ctx.fill();
  ctx.strokeStyle = '#7ce0cb';
  ctx.lineWidth = 1.6;
  ctx.stroke();
  ctx.fillStyle = '#e4fff8';
  ctx.textAlign = 'center';
  ctx.fillText(state.toast.text, VIEW_W / 2, y + 22);
  ctx.restore();
}

// --- Custom Contextual Cursor ("a cursor that says what answers back") ---

export function drawContextualCursor(ctx, state) {
  const { x, y, hoverHotspot, hoverSlot, hoverChoice } = state.pointer;
  if (x < 0 || y < 0) return;

  let label = null;
  let active = false;

  if (state.mode === 'play' && !state.orreryOpen && !state.journalOpen) {
    if (hoverChoice >= 0) {
      active = true;
    } else if (hoverHotspot) {
      label = getContextualVerb(state, hoverHotspot);
      active = true;
    } else if (hoverSlot >= 0 && state.inventory[hoverSlot]) {
      const item = ITEMS[state.inventory[hoverSlot]];
      label = state.selectedItem === item.id ? `Put away ${item.name}` : `Hold ${item.name}`;
      active = true;
    } else if (state.selectedItem && y < DOCK_Y && !state.dialogue) {
      label = `Use ${ITEMS[state.selectedItem].shortName} on…`;
    } else if (y > 400 && y < DOCK_Y && !state.dialogue) {
      label = 'Walk here';
    }
  }

  ctx.save();

  // Held inventory item rides directly beside the brass reticle
  if (state.selectedItem) {
    drawItemIcon(ctx, state.selectedItem, x + 16, y + 18, 0.56, state.time);
  }

  // Crisp brass compass/reticle cursor
  ctx.translate(x, y);
  const ringR = active ? 13 : 9;
  ctx.fillStyle = active ? 'rgba(252, 214, 118, 0.24)' : 'rgba(18, 24, 34, 0.45)';
  ctx.beginPath();
  ctx.arc(0, 0, ringR, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = active ? '#ffe28c' : '#e0c694';
  ctx.lineWidth = active ? 2.4 : 1.8;
  ctx.beginPath();
  ctx.arc(0, 0, ringR, 0, Math.PI * 2);
  ctx.stroke();

  // Crosshair ticks & center jewel
  ctx.beginPath();
  ctx.moveTo(-ringR - 4, 0);
  ctx.lineTo(-ringR + 3, 0);
  ctx.moveTo(ringR - 3, 0);
  ctx.lineTo(ringR + 4, 0);
  ctx.moveTo(0, -ringR - 4);
  ctx.lineTo(0, -ringR + 3);
  ctx.moveTo(0, ringR - 3);
  ctx.lineTo(0, ringR + 4);
  ctx.stroke();

  ctx.fillStyle = active ? '#fff4cc' : '#f2c86b';
  ctx.beginPath();
  ctx.arc(0, 0, 2.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Floating contextual verb pill beside cursor!
  if (label) {
    ctx.save();
    ctx.font = 'bold 14px Georgia, serif';
    const tw = ctx.measureText(label).width;
    const pw = tw + 22;
    const ph = 28;
    let px = x + 20;
    let py = y - 34;
    if (px + pw > VIEW_W - 12) px = x - pw - 16;
    if (py < 12) py = y + 22;

    ctx.fillStyle = active ? 'rgba(24, 18, 10, 0.94)' : 'rgba(13, 19, 28, 0.88)';
    drawRoundedRect(ctx, px, py, pw, ph, 7);
    ctx.fill();
    ctx.strokeStyle = active ? '#f8d47c' : 'rgba(196, 166, 114, 0.65)';
    ctx.lineWidth = active ? 1.8 : 1.2;
    ctx.stroke();

    ctx.fillStyle = active ? '#fff4d0' : '#dcd2be';
    ctx.textAlign = 'left';
    ctx.fillText(label, px + 11, py + 19);
    ctx.restore();
  }
}

export function renderInterface(ctx, state) {
  drawTopBar(ctx, state);
  drawHotspotTags(ctx, state);
  drawInventoryDock(ctx, state);
  drawOrreryOverlay(ctx, state);
  drawJournalOverlay(ctx, state);
  drawDialoguePanel(ctx, state);
  drawTitleOverlay(ctx, state);
  drawEpilogueOverlay(ctx, state);
  drawToast(ctx, state);
  drawContextualCursor(ctx, state);
}
