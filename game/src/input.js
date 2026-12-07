// Instantaneous mouse and keyboard controls with walk-cancel, right-click Look, and zero-lag pacing.

import { DOCK_Y, ITEMS, VIEW_H, VIEW_W, addJournalNote, pushRipple, recordMemory } from './state.js';
import { ROOMS, getActiveHotspots, interactHotspot, say } from './story.js';
import { hitTestOrrery, rotateOrreryRing } from './puzzle.js';
import {
  DOCK_LAYOUT,
  REPLAY_BTN_RECT,
  SLOT_COUNT,
  TITLE_BTN_RECT,
  getDialogueChoiceRects,
  getSlotRect,
  pointInRect,
} from './interface.js';

export function attachInputHandlers(canvas, state, audio, onReset, onAnnounce) {
  let lastClickTime = 0;
  let lastClickHotspotId = null;

  function toLogical(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    const x = ((clientX - rect.left) / rect.width) * VIEW_W;
    const y = ((clientY - rect.top) / rect.height) * VIEW_H;
    return { x, y };
  }

  function updateHover(x, y) {
    state.pointer.x = x;
    state.pointer.y = y;
    state.pointer.hoverHotspot = null;
    state.pointer.hoverSlot = -1;
    state.pointer.hoverChoice = -1;

    if (state.dialogue?.choices?.length) {
      for (const item of getDialogueChoiceRects(state)) {
        if (pointInRect(x, y, item.rect)) {
          state.pointer.hoverChoice = item.index;
          return;
        }
      }
      return;
    }

    if (state.mode !== 'play' || state.orreryOpen || state.journalOpen) return;

    if (y >= DOCK_Y) {
      for (let i = 0; i < SLOT_COUNT; i += 1) {
        if (pointInRect(x, y, getSlotRect(i))) {
          state.pointer.hoverSlot = i;
          return;
        }
      }
      return;
    }

    const hotspots = getActiveHotspots(state);
    for (let i = hotspots.length - 1; i >= 0; i -= 1) {
      if (pointInRect(x, y, hotspots[i].rect)) {
        state.pointer.hoverHotspot = hotspots[i];
        return;
      }
    }
  }

  function advanceDialogue() {
    const dlg = state.dialogue;
    if (!dlg) return;
    if (!dlg.done) {
      dlg.revealed = dlg.text.length;
      dlg.done = true;
      return;
    }
    if (dlg.choices && dlg.choices.length > 0) return;
    const next = dlg.onContinue;
    state.dialogue = null;
    if (next) next();
  }

  function walkAndExecute(hotspot, mode, instant = false) {
    const room = ROOMS[state.roomId];
    const destX = Math.max(room.walkMinX, Math.min(room.walkMaxX, hotspot.stand.x));
    const dist = Math.abs(state.player.x - destX);
    if (instant || dist < 44 || mode === 'look') {
      state.player.facing = hotspot.stand.facing ?? (hotspot.rect.x > state.player.x ? 1 : -1);
      state.player.walking = false;
      state.player.pendingAction = null;
      interactHotspot(state, hotspot, mode, audio);
      onAnnounce?.(state.dialogue?.text ?? `Interacted with ${hotspot.name}`);
      return;
    }
    state.player.targetX = destX;
    state.player.targetY = room.walkY;
    state.player.facing = destX >= state.player.x ? 1 : -1;
    state.player.walking = true;
    state.player.pendingAction = () => {
      state.player.facing = hotspot.stand.facing ?? 1;
      interactHotspot(state, hotspot, mode, audio);
      onAnnounce?.(state.dialogue?.text ?? `Interacted with ${hotspot.name}`);
    };
  }

  function handleOrreryClick(x, y) {
    const hit = hitTestOrrery(x, y);
    if (!hit) return;
    if (hit.type === 'close') {
      audio.playClick();
      state.orreryOpen = false;
      return;
    }
    if (hit.type === 'ring') {
      audio.playRatchet();
      const solvedNow = rotateOrreryRing(state, hit.ringIndex, hit.delta);
      if (solvedNow) {
        recordMemory(state, 'alignedAstrolabe');
        audio.playDiscovery();
        addJournalNote(
          state,
          'orrery_aligned',
          'Astrolabe Aperture Opened',
          'Matched the Tide-Ledger verse (Ebb · North-East · Three Chimes). A golden starbeam now strikes the Cracked Fresnel Mirror across the vault.',
        );
        setTimeout(() => {
          state.orreryOpen = false;
          say(state, 'maren', 'Ebb, North-East, Three Chimes! The bronze rings lock with a resonant chime and a golden shaft of starlight shoots straight into the Cracked Fresnel Mirror.', {
            mood: 'warm',
            memoryTag: 'Astrolabe Orrery Solved',
          });
        }, 420);
      }
    }
  }

  function handlePrimaryClick(x, y, forceLook = false) {
    audio.unlock();
    updateHover(x, y);

    if (state.mode === 'title') {
      audio.playClick();
      state.mode = 'play';
      audio.setRoomAmbience(state.roomId);
      say(state, 'maren', 'Cairnwatch Harbor — forty winters without a beacon. Old Vesper is keeping watch by the pier; let\'s inspect the postbox and hear what the sea remembers.', {
        mood: 'curious',
      });
      return;
    }

    if (state.mode === 'epilogue') {
      if (pointInRect(x, y, REPLAY_BTN_RECT)) {
        audio.playClick();
        onReset();
      }
      return;
    }

    if (state.journalOpen) {
      audio.playClick();
      state.journalOpen = false;
      return;
    }

    if (state.orreryOpen) {
      handleOrreryClick(x, y);
      return;
    }

    // Active dialogue handling
    if (state.dialogue) {
      if (state.dialogue.choices?.length) {
        for (const item of getDialogueChoiceRects(state)) {
          if (pointInRect(x, y, item.rect)) {
            audio.playClick();
            const pick = item.choice.onPick;
            state.dialogue = null;
            pick();
            return;
          }
        }
        if (!state.dialogue.done) {
          state.dialogue.revealed = state.dialogue.text.length;
          state.dialogue.done = true;
        }
        return;
      }
      audio.playClick();
      advanceDialogue();
      return;
    }

    // Bottom Inventory Dock interactions
    if (y >= DOCK_Y) {
      if (pointInRect(x, y, DOCK_LAYOUT.verbUse)) {
        audio.playClick();
        state.verbMode = 'use';
        return;
      }
      if (pointInRect(x, y, DOCK_LAYOUT.verbLook)) {
        audio.playClick();
        state.verbMode = 'look';
        state.selectedItem = null;
        return;
      }
      if (pointInRect(x, y, DOCK_LAYOUT.journalBtn)) {
        audio.playClick();
        state.journalOpen = !state.journalOpen;
        return;
      }
      if (pointInRect(x, y, DOCK_LAYOUT.revealBtn)) {
        audio.playClick();
        state.revealHotspots = !state.revealHotspots;
        return;
      }
      if (pointInRect(x, y, DOCK_LAYOUT.muteBtn)) {
        state.muted = !state.muted;
        audio.setMuted(state.muted);
        audio.playClick();
        return;
      }

      for (let i = 0; i < SLOT_COUNT; i += 1) {
        if (pointInRect(x, y, getSlotRect(i))) {
          const itemId = state.inventory[i];
          if (!itemId) return;
          audio.playClick();
          if (forceLook || state.verbMode === 'look') {
            say(state, 'maren', ITEMS[itemId].description, { mood: 'curious' });
            return;
          }
          state.selectedItem = state.selectedItem === itemId ? null : itemId;
          state.verbMode = 'use';
          return;
        }
      }
      return;
    }

    // Scene hotspot hit
    const now = performance.now();
    if (state.pointer.hoverHotspot) {
      const h = state.pointer.hoverHotspot;
      const isDouble = lastClickHotspotId === h.id && now - lastClickTime < 380;
      lastClickHotspotId = h.id;
      lastClickTime = now;

      pushRipple(state, x, y, '#ffe088');
      audio.playClick();
      const mode = forceLook ? 'look' : state.selectedItem ? 'use' : state.verbMode;
      walkAndExecute(h, mode, isDouble);
      return;
    }

    // Clicking empty scene drops held item or walks Maren smoothly immediately
    if (state.selectedItem && forceLook) {
      state.selectedItem = null;
      return;
    }
    const room = ROOMS[state.roomId];
    const destX = Math.max(room.walkMinX, Math.min(room.walkMaxX, x));
    state.player.targetX = destX;
    state.player.targetY = room.walkY;
    state.player.facing = destX >= state.player.x ? 1 : -1;
    state.player.walking = true;
    state.player.pendingAction = null;
    pushRipple(state, destX, room.walkY, '#9ee0ea');
  }

  canvas.addEventListener('pointermove', (e) => {
    const pt = toLogical(e.clientX, e.clientY);
    updateHover(pt.x, pt.y);
  });

  canvas.addEventListener('pointerdown', (e) => {
    const pt = toLogical(e.clientX, e.clientY);
    if (e.button === 2) {
      handlePrimaryClick(pt.x, pt.y, true);
    } else if (e.button === 0) {
      handlePrimaryClick(pt.x, pt.y, false);
    }
  });

  canvas.addEventListener('contextmenu', (e) => e.preventDefault());

  window.addEventListener('keydown', (e) => {
    audio.unlock();
    const key = e.key.toLowerCase();

    if (state.mode === 'title' && (key === 'enter' || key === ' ')) {
      e.preventDefault();
      handlePrimaryClick(TITLE_BTN_RECT.x + 20, TITLE_BTN_RECT.y + 20);
      return;
    }

    if (key === 'escape') {
      if (state.journalOpen) state.journalOpen = false;
      else if (state.orreryOpen) state.orreryOpen = false;
      else if (state.selectedItem) state.selectedItem = null;
      else if (state.verbMode === 'look') state.verbMode = 'use';
      return;
    }

    if (key === 'tab') {
      e.preventDefault();
      state.revealHotspots = !state.revealHotspots;
      return;
    }

    if (key === 'j' && state.mode === 'play') {
      state.journalOpen = !state.journalOpen;
      audio.playClick();
      return;
    }

    if (key === 'm') {
      state.muted = !state.muted;
      audio.setMuted(state.muted);
      return;
    }

    if (key === 'l' && state.mode === 'play') {
      state.verbMode = state.verbMode === 'look' ? 'use' : 'look';
      state.selectedItem = null;
      return;
    }

    if (state.dialogue) {
      if (state.dialogue.choices?.length && key >= '1' && key <= '9') {
        const idx = Number(key) - 1;
        if (state.dialogue.choices[idx]) {
          audio.playClick();
          const pick = state.dialogue.choices[idx].onPick;
          state.dialogue = null;
          pick();
        }
        return;
      }
      if (key === ' ' || key === 'enter') {
        e.preventDefault();
        advanceDialogue();
      }
      return;
    }

    if (state.mode !== 'play' || state.journalOpen || state.orreryOpen) return;

    if (key >= '1' && key <= String(SLOT_COUNT)) {
      const itemId = state.inventory[Number(key) - 1];
      if (itemId) {
        state.selectedItem = state.selectedItem === itemId ? null : itemId;
        state.verbMode = 'use';
        audio.playClick();
      }
      return;
    }

    const room = ROOMS[state.roomId];
    if (key === 'arrowleft' || key === 'a') {
      state.player.targetX = Math.max(room.walkMinX, state.player.x - 140);
      state.player.facing = -1;
      state.player.walking = true;
      state.player.pendingAction = null;
    } else if (key === 'arrowright' || key === 'd') {
      state.player.targetX = Math.min(room.walkMaxX, state.player.x + 140);
      state.player.facing = 1;
      state.player.walking = true;
      state.player.pendingAction = null;
    }
  });
}
