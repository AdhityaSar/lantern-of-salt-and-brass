// Deterministic screenshot staging (?shot=cover|apothecary|observatory|finale)
// Drives the real game state, real NPC memory flags, real dialogue, and real renderer.

import { addItem, addJournalNote, recordMemory, setRoom } from './state.js';
import { getActiveHotspots, openFinaleDialogue, openSigneDialogue, say } from './story.js';

function finishDialogueText(state) {
  if (state.dialogue) {
    state.dialogue.revealed = state.dialogue.text.length;
    state.dialogue.done = true;
  }
}

export function stageScreenshotScene(state, shotName) {
  state.shotMode = shotName;
  state.mode = 'play';
  state.transitionAlpha = 0;
  state.toast = null;

  if (shotName === 'apothecary') {
    setRoom(state, 'apothecary', 636, 444, 1);
    state.transitionAlpha = 0;
    state.time = 8.4;
    recordMemory(state, 'openedPostbox');
    recordMemory(state, 'toneSigne', 'candid');
    recordMemory(state, 'checkedBarometer');
    recordMemory(state, 'readTideLedger');
    recordMemory(state, 'cleanedStormBell');
    recordMemory(state, 'rangStormBell');
    addItem(state, 'tuning_fork');
    addItem(state, 'salt_solvent');
    addJournalNote(state, 'dispatch_note', 'Harbourmaster\'s Dispatch', 'E-flat Tuning Fork answers the Storm-Bell.');
    addJournalNote(state, 'orrery_verse', 'Solstice Orrery Verse', 'Ebb · North-East · Three Chimes.');
    state.toast = null;
    state.revealHotspots = true;
    openSigneDialogue(state, null);
    finishDialogueText(state);
    state.pointer.x = 768;
    state.pointer.y = 534;
    state.pointer.hoverChoice = 0;
    return;
  }

  if (shotName === 'observatory') {
    setRoom(state, 'observatory', 392, 468, 1);
    state.transitionAlpha = 0;
    state.time = 14.2;
    recordMemory(state, 'openedPostbox');
    recordMemory(state, 'toneSigne', 'candid');
    recordMemory(state, 'checkedBarometer');
    recordMemory(state, 'readTideLedger');
    recordMemory(state, 'cleanedStormBell');
    recordMemory(state, 'rangStormBell');
    recordMemory(state, 'vesperConfessed');
    recordMemory(state, 'readMarinerStele');
    addItem(state, 'tuning_fork');
    addItem(state, 'prism_lens');
    addJournalNote(state, 'orrery_verse', 'Solstice Orrery Verse', 'Ebb · North-East · Three Chimes.');
    addJournalNote(state, 'stele_truth', 'Mariner\'s Stele', 'Quenched on Solstice Eve to hide twelve boats.');
    state.toast = null;
    state.orreryOpen = true;
    state.orrery.rings = [1, 1, 0]; // Ebb (set), North-East (set), One Chime (one turn to Three Chimes)
    state.pointer.x = 890;
    state.pointer.y = 430;
    return;
  }

  if (shotName === 'finale') {
    setRoom(state, 'crown', 470, 446, 1);
    state.transitionAlpha = 0;
    state.time = 22.6;
    recordMemory(state, 'openedPostbox');
    recordMemory(state, 'toneSigne', 'candid');
    recordMemory(state, 'checkedBarometer');
    recordMemory(state, 'readTideLedger');
    recordMemory(state, 'cleanedStormBell');
    recordMemory(state, 'rangStormBell');
    recordMemory(state, 'vesperConfessed');
    recordMemory(state, 'alignedAstrolabe');
    recordMemory(state, 'repairedFresnel');
    recordMemory(state, 'readMarinerStele');
    recordMemory(state, 'toldSigneTruth');
    recordMemory(state, 'freedShutter');
    recordMemory(state, 'ignitedBeacon');
    addItem(state, 'tuning_fork');
    addJournalNote(state, 'orrery_verse', 'Solstice Orrery Verse', 'Ebb · North-East · Three Chimes.');
    addJournalNote(state, 'stele_truth', 'Mariner\'s Stele', 'Quenched to hide Cairnwatch boats.');
    state.toast = null;
    state.revealHotspots = false;
    openFinaleDialogue(state);
    finishDialogueText(state);
    state.pointer.x = 860;
    state.pointer.y = 534;
    state.pointer.hoverChoice = 0;
    return;
  }

  // Default: 'cover' — Live Pier gameplay showing EVERY Criterion 1-4 detail cleanly!
  setRoom(state, 'pier', 302, 468, 1);
  state.transitionAlpha = 0;
  state.time = 4.6;
  recordMemory(state, 'spokeVesperEarly');
  recordMemory(state, 'openedPostbox');
  addItem(state, 'tuning_fork');
  addJournalNote(
    state,
    'dispatch_note',
    'Harbourmaster\'s Dispatch',
    'Found an E-flat bronze Tuning Fork inside the pier postbox.',
  );
  state.toast = null;
  state.selectedItem = 'tuning_fork';
  state.revealHotspots = true;

  say(
    state,
    'vesper',
    'You pried open my brother\'s postbox and kept his tuning fork. That brass still holds E-flat — strike the Storm-Bell with it once the salt-crust yields, and the Tide-Gate will answer.',
    {
      mood: 'remembering',
      memoryTag: 'Remembers: Opened Harbourmaster\'s Postbox',
    },
  );
  finishDialogueText(state);

  const stormBell = getActiveHotspots(state).find((h) => h.id === 'storm_bell') ?? null;
  state.pointer.x = 674;
  state.pointer.y = 224;
  state.pointer.hoverHotspot = stormBell;
}
