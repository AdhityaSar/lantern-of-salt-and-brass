// World state, inventory catalog, persistent NPC memory ledger, and room transitions.

export const VIEW_W = 1280;
export const VIEW_H = 720;
export const SCENE_H = 606;
export const DOCK_Y = 606;

export const ITEMS = {
  caliper: {
    id: 'caliper',
    name: 'Brass Caliper',
    shortName: 'Brass Caliper',
    description: 'My surveyor\'s folding brass caliper. Good for measuring bearings, tapping stuck gauges, and prying salt-seized latches.',
  },
  tuning_fork: {
    id: 'tuning_fork',
    name: 'Tuning Fork',
    shortName: 'Tuning Fork',
    description: 'A heavy bronze harbourmaster\'s fork stamped E-flat. Strikes true even in a gale.',
  },
  salt_solvent: {
    id: 'salt_solvent',
    name: 'Warm Solvent',
    shortName: 'Warm Solvent',
    description: 'Signe\'s heated cedar-oil and vinegar draught. Dissolves forty winters of crusted sea-salt in seconds.',
  },
  prism_lens: {
    id: 'prism_lens',
    name: 'Prism Lens',
    shortName: 'Prism Lens',
    description: 'Old Vesper\'s hand-ground silvered Fresnel quarter-lens, wrapped in oiled flannel for forty winters.',
  },
  phosphor_vial: {
    id: 'phosphor_vial',
    name: 'Phosphor Vial',
    shortName: 'Phosphor Vial',
    description: 'A stoppered flask of living Cairnwatch sea-phosphor. Burns cold gold when breathed on by open wind.',
  },
};

export function createGameState() {
  return {
    mode: 'title', // 'title' | 'play' | 'epilogue'
    roomId: 'pier',
    time: 0,
    transitionAlpha: 0,

    // Protagonist kinematics
    player: {
      x: 280,
      y: 468,
      targetX: 280,
      targetY: 468,
      facing: 1,
      walking: false,
      stride: 0,
      reachTimer: 0,
      pendingAction: null,
    },

    // Inventory & action state
    inventory: ['caliper'],
    selectedItem: null,
    verbMode: 'use', // 'use' | 'look'
    revealHotspots: false,
    journalOpen: false,
    orreryOpen: false,

    // Persistent NPC memory ledger & story flags
    memories: {
      spokeVesperEarly: false,
      openedPostbox: false,
      toneSigne: null, // 'candid' | 'cautious'
      checkedBarometer: false,
      readTideLedger: false,
      cleanedStormBell: false,
      rangStormBell: false,
      vesperConfessed: false,
      alignedAstrolabe: false,
      repairedFresnel: false,
      readMarinerStele: false,
      toldSigneTruth: false,
      freedShutter: false,
      ignitedBeacon: false,
      endingChoice: null, // 'full_beacon' | 'amber_pulse'
    },

    // Astrolabe Orrery ring states (0..3 each; solution: [1, 1, 2])
    orrery: {
      rings: [0, 3, 0],
      solved: false,
      pulse: 0,
    },

    // Readable Field Journal notes accumulated from clues & NPC memories
    journal: [
      {
        id: 'arrival',
        title: 'Arrival at Cairnwatch',
        body: 'Forty winters dark. The Great Prism atop Cairnwatch has not swept the channel since the winter of the press-gang fog. Old Vesper still watches the pier.',
      },
    ],

    // Active dialogue or monologue state
    dialogue: null,

    // Pointer & feedback effects
    pointer: {
      x: 640,
      y: 340,
      hoverHotspot: null,
      hoverSlot: -1,
      hoverChoice: -1,
      hoverButton: null,
      down: false,
    },
    ripples: [],
    toast: null,
    muted: false,
    shotMode: null,
  };
}

export function recordMemory(state, key, value = true) {
  state.memories[key] = value;
}

export function hasMemory(state, key) {
  return Boolean(state.memories[key]);
}

export function addItem(state, itemId) {
  if (!ITEMS[itemId]) return false;
  if (!state.inventory.includes(itemId)) {
    state.inventory.push(itemId);
    state.toast = { text: `Added to satchel: ${ITEMS[itemId].name}`, timer: 3.4 };
    return true;
  }
  return false;
}

export function removeItem(state, itemId) {
  const idx = state.inventory.indexOf(itemId);
  if (idx !== -1) {
    state.inventory.splice(idx, 1);
  }
  if (state.selectedItem === itemId) {
    state.selectedItem = null;
  }
}

export function hasItem(state, itemId) {
  return state.inventory.includes(itemId);
}

export function addJournalNote(state, id, title, body) {
  if (state.journal.some((entry) => entry.id === id)) return false;
  state.journal.push({ id, title, body });
  return true;
}

export function setRoom(state, roomId, spawnX, spawnY, facing = 1) {
  state.roomId = roomId;
  state.player.x = spawnX;
  state.player.y = spawnY;
  state.player.targetX = spawnX;
  state.player.targetY = spawnY;
  state.player.facing = facing;
  state.player.walking = false;
  state.player.pendingAction = null;
  state.orreryOpen = false;
  state.transitionAlpha = 0.85;
}

export function pushRipple(state, x, y, color = '#f0c674') {
  state.ripples.push({ x, y, r: 4, maxR: 34, alpha: 0.9, color });
}

export function getRememberedDeeds(state) {
  const deeds = [];
  if (state.memories.openedPostbox) deeds.push('Unsealed the Harbourmaster\'s Dispatch');
  if (state.memories.checkedBarometer) deeds.push('Calibrated Signe\'s Gale-Barometer (984 hPa)');
  if (state.memories.toneSigne === 'candid') deeds.push('Spoke candidly with Signe');
  if (state.memories.toneSigne === 'cautious') deeds.push('Kept measured counsel with Signe');
  if (state.memories.rangStormBell) deeds.push('Rang the Drowned Storm-Bell in E-flat');
  if (state.memories.vesperConfessed) deeds.push('Heard Old Vesper\'s forty-year confession');
  if (state.memories.alignedAstrolabe) deeds.push('Aligned the Solstice Orrery (Ebb · NE · Three Chimes)');
  if (state.memories.readMarinerStele) deeds.push('Uncovered the Press-Gang truth on the Stele');
  if (state.memories.repairedFresnel) deeds.push('Restored the Sunken Fresnel Mirror');
  if (state.memories.ignitedBeacon) deeds.push('Kindled the Great Prism of Cairnwatch');
  return deeds;
}
