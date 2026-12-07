// Rooms, hotspots, evolving descriptions, story-driven interactions, and branching NPC dialogues.

import {
  ITEMS,
  addItem,
  addJournalNote,
  hasItem,
  hasMemory,
  recordMemory,
  removeItem,
  setRoom,
} from './state.js';

export const SPEAKERS = {
  maren: { id: 'maren', name: 'Maren', role: 'Tide-Surveyor', color: '#f2c777' },
  vesper: { id: 'vesper', name: 'Old Vesper', role: 'Keeper of the Pier', color: '#9cc4dc' },
  signe: { id: 'signe', name: 'Signe', role: 'Salt-Glass Cartographer', color: '#e59a84' },
  narrator: { id: 'narrator', name: 'Cairnwatch', role: 'Chronicle', color: '#d7c5a1' },
};

export function createDialogueLine(speaker, text, opts = {}) {
  return {
    speaker,
    text,
    mood: opts.mood ?? 'neutral',
    memoryTag: opts.memoryTag ?? null,
    choices: opts.choices ?? null,
    onContinue: opts.onContinue ?? null,
    revealed: 0,
    done: false,
  };
}

export function say(state, speaker, text, opts = {}) {
  state.dialogue = createDialogueLine(speaker, text, opts);
}

export function saySequence(state, lines, onFinished = null) {
  if (!lines.length) {
    state.dialogue = null;
    if (onFinished) onFinished();
    return;
  }
  const [head, ...rest] = lines;
  state.dialogue = createDialogueLine(head.speaker, head.text, {
    mood: head.mood,
    memoryTag: head.memoryTag,
    choices: rest.length === 0 ? head.choices : null,
    onContinue: rest.length > 0
      ? () => saySequence(state, rest, onFinished)
      : head.onContinue ?? onFinished,
  });
}

export const ROOMS = {
  pier: {
    id: 'pier',
    title: 'The Lantern Pier',
    subtitle: 'Cairnwatch Harbor · Twilight Ebb',
    walkMinX: 110,
    walkMaxX: 1150,
    walkY: 468,
    scale: 1.0,
    hotspots: [
      {
        id: 'postbox',
        name: 'Salt-Crusted Postbox',
        rect: { x: 116, y: 266, w: 108, h: 172 },
        stand: { x: 226, y: 468, facing: -1 },
        defaultVerb: 'inspect',
        kind: 'prop',
        labelPos: { x: 170, y: 248 },
      },
      {
        id: 'vesper',
        name: 'Old Vesper',
        rect: { x: 382, y: 268, w: 114, h: 204 },
        stand: { x: 325, y: 468, facing: 1 },
        defaultVerb: 'talk',
        kind: 'npc',
        labelPos: { x: 436, y: 254 },
      },
      {
        id: 'storm_bell',
        name: 'Drowned Storm-Bell',
        rect: { x: 604, y: 126, w: 126, h: 196 },
        stand: { x: 650, y: 468, facing: 1 },
        defaultVerb: 'use',
        kind: 'prop',
        labelPos: { x: 668, y: 92 },
      },
      {
        id: 'tide_gate',
        name: 'Brass Tide-Gate',
        rect: { x: 806, y: 146, w: 158, h: 278 },
        stand: { x: 882, y: 468, facing: 1 },
        defaultVerb: 'use',
        kind: 'exit',
        labelPos: { x: 885, y: 132 },
      },
      {
        id: 'apothecary_door',
        name: 'Salt-Glass Apothecary',
        rect: { x: 1054, y: 196, w: 136, h: 232 },
        stand: { x: 1112, y: 468, facing: 1 },
        defaultVerb: 'exit',
        kind: 'exit',
        labelPos: { x: 1142, y: 126 },
      },
    ],
  },

  apothecary: {
    id: 'apothecary',
    title: 'The Salt-Glass Apothecary',
    subtitle: 'Signe\'s Chart & Reagent Room',
    walkMinX: 115,
    walkMaxX: 1120,
    walkY: 452,
    scale: 1.04,
    hotspots: [
      {
        id: 'pier_door',
        name: 'Out to Lantern Pier',
        rect: { x: 64, y: 174, w: 124, h: 244 },
        stand: { x: 148, y: 452, facing: -1 },
        defaultVerb: 'exit',
        kind: 'exit',
        labelPos: { x: 126, y: 154 },
      },
      {
        id: 'barometer',
        name: 'Singing Brass Barometer',
        rect: { x: 266, y: 148, w: 112, h: 160 },
        stand: { x: 325, y: 452, facing: -1 },
        defaultVerb: 'use',
        kind: 'prop',
        labelPos: { x: 322, y: 132 },
      },
      {
        id: 'tide_ledger',
        name: 'Keeper\'s Tide-Ledger',
        rect: { x: 486, y: 268, w: 166, h: 118 },
        stand: { x: 560, y: 452, facing: 1 },
        defaultVerb: 'inspect',
        kind: 'prop',
        labelPos: { x: 568, y: 254 },
      },
      {
        id: 'signe',
        name: 'Signe the Cartographer',
        rect: { x: 756, y: 238, w: 120, h: 214 },
        stand: { x: 678, y: 452, facing: 1 },
        defaultVerb: 'talk',
        kind: 'npc',
        labelPos: { x: 816, y: 224 },
      },
      {
        id: 'phosphor_shelf',
        name: 'Phosphor Specimen Shelf',
        rect: { x: 986, y: 124, w: 182, h: 288 },
        stand: { x: 1020, y: 452, facing: 1 },
        defaultVerb: 'inspect',
        kind: 'prop',
        labelPos: { x: 1076, y: 108 },
      },
    ],
  },

  observatory: {
    id: 'observatory',
    title: 'The Sunken Astrolabe Dome',
    subtitle: 'Tidal Vault Beneath the Sea-Stack',
    walkMinX: 115,
    walkMaxX: 1140,
    walkY: 468,
    scale: 1.0,
    hotspots: [
      {
        id: 'pier_arch',
        name: 'Back to Lantern Pier',
        rect: { x: 62, y: 178, w: 122, h: 248 },
        stand: { x: 148, y: 468, facing: -1 },
        defaultVerb: 'exit',
        kind: 'exit',
        labelPos: { x: 124, y: 160 },
      },
      {
        id: 'stele',
        name: 'Mariner\'s Stele',
        rect: { x: 256, y: 184, w: 124, h: 242 },
        stand: { x: 325, y: 468, facing: -1 },
        defaultVerb: 'inspect',
        kind: 'prop',
        labelPos: { x: 316, y: 168 },
      },
      {
        id: 'orrery',
        name: 'Brass Astrolabe Orrery',
        rect: { x: 544, y: 136, w: 192, h: 234 },
        stand: { x: 540, y: 468, facing: 1 },
        defaultVerb: 'use',
        kind: 'prop',
        labelPos: { x: 640, y: 120 },
      },
      {
        id: 'fresnel_mirror',
        name: 'Cracked Fresnel Mirror',
        rect: { x: 848, y: 196, w: 138, h: 224 },
        stand: { x: 860, y: 468, facing: 1 },
        defaultVerb: 'use',
        kind: 'prop',
        labelPos: { x: 916, y: 180 },
      },
      {
        id: 'spiral_stair',
        name: 'Spiral Stair to Lantern Crown',
        rect: { x: 1054, y: 152, w: 142, h: 274 },
        stand: { x: 1085, y: 468, facing: 1 },
        defaultVerb: 'exit',
        kind: 'exit',
        labelPos: { x: 1125, y: 136 },
      },
    ],
  },

  crown: {
    id: 'crown',
    title: 'The Lantern Crown',
    subtitle: 'Storm-Lit Beacon Gallery · 140 Feet Above the Reef',
    walkMinX: 120,
    walkMaxX: 1140,
    walkY: 446,
    scale: 1.0,
    hotspots: [
      {
        id: 'dome_hatch',
        name: 'Down to Astrolabe Dome',
        rect: { x: 76, y: 356, w: 124, h: 80 },
        stand: { x: 165, y: 446, facing: -1 },
        defaultVerb: 'exit',
        kind: 'exit',
        labelPos: { x: 138, y: 338 },
      },
      {
        id: 'shutter_lever',
        name: 'Clockwork Shutter Lever',
        rect: { x: 304, y: 230, w: 112, h: 192 },
        stand: { x: 365, y: 446, facing: -1 },
        defaultVerb: 'use',
        kind: 'prop',
        labelPos: { x: 360, y: 214 },
      },
      {
        id: 'prism_cradle',
        name: 'The Great Prism Cradle',
        rect: { x: 540, y: 88, w: 200, h: 274 },
        stand: { x: 550, y: 446, facing: 1 },
        defaultVerb: 'use',
        kind: 'prop',
        labelPos: { x: 640, y: 76 },
      },
      {
        id: 'log_desk',
        name: 'Keeper\'s Final Logbook',
        rect: { x: 856, y: 294, w: 130, h: 132 },
        stand: { x: 885, y: 446, facing: 1 },
        defaultVerb: 'inspect',
        kind: 'prop',
        labelPos: { x: 920, y: 278 },
      },
      {
        id: 'companions',
        name: 'Vesper & Signe',
        rect: { x: 1004, y: 244, w: 174, h: 214 },
        stand: { x: 950, y: 446, facing: 1 },
        defaultVerb: 'talk',
        kind: 'npc',
        labelPos: { x: 1090, y: 226 },
        condition: (state) => hasMemory(state, 'ignitedBeacon'),
      },
    ],
  },
};

export function getActiveHotspots(state) {
  const room = ROOMS[state.roomId];
  return room.hotspots.filter((h) => !h.condition || h.condition(state));
}

export function getContextualVerb(state, hotspot) {
  if (!hotspot) return null;
  if (state.selectedItem) {
    const item = ITEMS[state.selectedItem];
    return `Use ${item.shortName} on ${hotspot.name}`;
  }
  if (state.verbMode === 'look') {
    return `Look at ${hotspot.name}`;
  }
  if (hotspot.id === 'tide_gate') {
    return hasMemory(state, 'rangStormBell') ? 'Enter Sunken Astrolabe Dome' : 'Inspect Brass Tide-Gate';
  }
  if (hotspot.id === 'spiral_stair') {
    return hasMemory(state, 'repairedFresnel') ? 'Climb to Lantern Crown' : 'Examine Flooded Stair';
  }
  if (hotspot.kind === 'npc') return `Talk to ${hotspot.name}`;
  if (hotspot.kind === 'exit') return `Go · ${hotspot.name}`;
  if (hotspot.defaultVerb === 'inspect') return `Examine ${hotspot.name}`;
  return `Use ${hotspot.name}`;
}

// --- Branching NPC Dialogues with Explicit Memory Callbacks ---

export function openVesperDialogue(state, audio) {
  if (!hasMemory(state, 'openedPostbox')) {
    recordMemory(state, 'spokeVesperEarly');
  }

  // After Storm-Bell rung & Tide-Gate opened
  if (hasMemory(state, 'rangStormBell')) {
    if (!hasMemory(state, 'vesperConfessed')) {
      recordMemory(state, 'vesperConfessed');
      addItem(state, 'prism_lens');
      audio?.playDiscovery();
      addJournalNote(
        state,
        'vesper_lens',
        'Vesper\'s Silvered Lens',
        'Old Vesper heard the Storm-Bell ring E-flat and entrusted me with his brother\'s silvered Fresnel quarter-lens. He whispered: "The mirror below cracked the night we shut the prism."',
      );
      saySequence(state, [
        {
          speaker: 'vesper',
          mood: 'warm',
          memoryTag: 'Remembers: Rang Storm-Bell & Opened Gate',
          text: 'E-flat across the breakwater... Forty winters I listened to salt choke that iron throat, telling myself nobody cared enough to clear it.',
        },
        {
          speaker: 'vesper',
          mood: 'remembering',
          memoryTag: 'Remembers: Opened Brother\'s Postbox',
          text: 'Take this flannel bundle, Maren. It is my brother\'s silvered Fresnel lens. The dome\'s mirror cracked the night we quenched the Crown — and I never had the heart to mend it.',
        },
      ]);
      return;
    }

    if (hasMemory(state, 'readMarinerStele')) {
      say(state, 'vesper', 'You read the stele down in the vault, didn\'t you? My brother dimmed the Crown to hide twelve fishing smacks from the Admiralty\'s press-gangs. We swore we\'d relight it by spring — only spring never brought him home.', {
        mood: 'remembering',
        memoryTag: 'Remembers: Mariner\'s Stele Truth',
      });
      return;
    }

    say(state, 'vesper', 'The Brass Tide-Gate stands wide for the first time in my memory. Mind the tide-water in the Astrolabe Dome — Signe\'s grandfather kept the ring bearings written in her ledger.', {
      mood: 'warm',
      memoryTag: 'Remembers: Opened Tide-Gate',
    });
    return;
  }

  // Before Tide-Gate opens — reacts specifically to whether Maren already pried the Postbox!
  const memoryTag = hasMemory(state, 'openedPostbox')
    ? 'Remembers: Opened Harbourmaster\'s Postbox'
    : hasMemory(state, 'checkedBarometer')
      ? 'Remembers: Fixed Signe\'s Barometer'
      : null;

  const opener = hasMemory(state, 'openedPostbox')
    ? 'You pried open my brother\'s postbox and kept his tuning fork. That brass still holds E-flat — strike the Storm-Bell with it once the salt-crust yields, and the Tide-Gate will answer.'
    : 'Another surveyor off the mail-packet? Save your ink, girl. The Brass Tide-Gate has been locked by its acoustic counterweight since the Storm-Bell rusted silent forty winters ago.';

  say(state, 'vesper', opener, {
    mood: hasMemory(state, 'openedPostbox') ? 'remembering' : 'neutral',
    memoryTag,
    choices: [
      {
        label: 'Why does the Tide-Gate answer only to the Storm-Bell?',
        onPick: () => {
          addJournalNote(
            state,
            'bell_clue',
            'The Acoustic Tide-Gate',
            'Old Vesper says the Brass Tide-Gate opens only when the Drowned Storm-Bell rings its true E-flat chord — once forty years of sea-salt are dissolved from the clapper.',
          );
          say(state, 'vesper', 'My brother tuned the gate\'s bronze reeds to an E-flat fog chord so no press-gang could force it with crowbars. Dissolve the salt off the clapper, strike it true, and the arch parts like water.', {
            mood: 'warm',
            memoryTag: 'Clue Recorded in Field Journal',
          });
        },
      },
      {
        label: 'Where could I find something to strip forty years of sea-salt?',
        onPick: () => {
          say(state, 'vesper', 'Try Signe in the Salt-Glass Apothecary east along the pier. Fair warning: she has zero patience for tourists, so prove you know a surveyor\'s brass when you step inside.', {
            mood: 'neutral',
            memoryTag: hasMemory(state, 'checkedBarometer') ? 'Remembers: You Already Impressed Signe' : null,
          });
        },
      },
      {
        label: 'I\'ll look around the pier first.',
        onPick: () => {
          say(state, 'maren', 'I\'ll take the measure of the harbor and come back shortly, Vesper.', { mood: 'curious' });
        },
      },
    ],
  });
}

export function openSigneDialogue(state, audio) {
  // Climax clue exchange: Maren read the Mariner's Stele and shares the truth!
  if (hasMemory(state, 'readMarinerStele') && !hasMemory(state, 'toldSigneTruth')) {
    const toneRef = state.memories.toneSigne === 'candid'
      ? 'You spoke straight with me the moment you walked through my door, Maren.'
      : 'You kept your cards close when you first stepped in here, Maren — yet you brought back the whole truth.';

    say(state, 'signe', `${toneRef} Tell me plainly: what did Vesper's brother carve onto the Mariner's Stele?`, {
      mood: 'urgent',
      memoryTag: state.memories.toneSigne === 'candid'
        ? 'Remembers: Candid Greeting & Stele'
        : 'Remembers: Measured Tone & Stele',
      choices: [
        {
          label: 'They quenched the beacon to hide Cairnwatch\'s boats from Admiralty press-gangs.',
          onPick: () => {
            recordMemory(state, 'toldSigneTruth');
            addItem(state, 'phosphor_vial');
            audio?.playDiscovery();
            addJournalNote(
              state,
              'phosphor_gift',
              'Signe\'s Sea-Phosphor',
              'Learning why the beacon went dark moved Signe deeply. She unstoppered her rarest Cairnwatch sea-phosphor vial to kindle the Great Prism atop the Lantern Crown.',
            );
            saySequence(state, [
              {
                speaker: 'signe',
                mood: 'remembering',
                memoryTag: 'Remembers: Vesper\'s Brother & Press-Gang Night',
                text: 'My grandfather\'s ledger only ever listed a missing entry for Solstice Eve... He helped them shield the harbor, and swore never to write their names where an officer might read them.',
              },
              {
                speaker: 'signe',
                mood: 'warm',
                memoryTag: 'Gifted: Phosphor Vial',
                text: 'Take my last sealed Phosphor Vial, Maren. Climb to the Lantern Crown, free the clockwork shutter, and pour that cold gold into the Great Prism. Old Vesper and I will meet you at the gallery rail.',
              },
            ]);
          },
        },
      ],
    });
    return;
  }

  // Already has Phosphor Vial
  if (hasMemory(state, 'toldSigneTruth')) {
    say(state, 'signe', 'The sea-phosphor is live in your satchel. Free the rusted shutter atop the Lantern Crown and set the vial inside the Prism Cradle — I am right behind you.', {
      mood: 'warm',
      memoryTag: 'Remembers: Shared Stele Truth',
    });
    return;
  }

  // First conversation or tone choice
  if (!state.memories.toneSigne) {
    const vesperNote = hasMemory(state, 'spokeVesperEarly')
      ? 'Old Vesper sent you from the pier, didn\'t he? I heard his cane tapping the cobbles.'
      : 'Another mainlander tracking salt onto my floorboards.';

    say(state, 'signe', `${vesperNote} Forty years this harbor stayed off the Admiralty's charts, and now you want to poke at our lighthouse. Why?`, {
      mood: 'curious',
      memoryTag: hasMemory(state, 'spokeVesperEarly') ? 'Remembers: Spoke to Vesper First' : null,
      choices: [
        {
          label: 'Honestly? A dark lighthouse breaks a surveyor\'s heart — I want the truth.',
          onPick: () => {
            recordMemory(state, 'toneSigne', 'candid');
            say(state, 'signe', 'Candid. Refreshing, for a change. If you truly are a surveyor and not a curiosity collector, prove your eye on my Singing Barometer over there — its needle has been salt-bound since Tuesday.', {
              mood: 'warm',
              memoryTag: 'Signe Remembers: Candid Answer',
            });
          },
        },
        {
          label: 'The Harbor Board commissioned a tide-survey, nothing more.',
          onPick: () => {
            recordMemory(state, 'toneSigne', 'cautious');
            say(state, 'signe', 'Careful with your words, just like the Harbourmasters of old. Very well — calibrate my seized Brass Barometer on the left wall to prove your craft, and maybe I\'ll lend you a draught of warm solvent.', {
              mood: 'neutral',
              memoryTag: 'Signe Remembers: Cautious Answer',
            });
          },
        },
      ],
    });
    return;
  }

  // Follow-up conversation remembering barometer + Storm-Bell!
  const memParts = [];
  if (state.memories.toneSigne === 'candid') memParts.push('Candid Answer');
  if (state.memories.toneSigne === 'cautious') memParts.push('Cautious Answer');
  if (hasMemory(state, 'rangStormBell')) memParts.push('Storm-Bell Rang');
  else if (hasMemory(state, 'checkedBarometer')) memParts.push('Calibrated Barometer');

  const body = hasMemory(state, 'rangStormBell')
    ? 'Every glass flask on my shelf sang when you struck that Storm-Bell! Old Vesper told no one its note in forty years — yet you rang it anyway. Read my grandfather\'s Tide-Ledger before you touch the Astrolabe below.'
    : hasMemory(state, 'checkedBarometer')
      ? 'My Warm Solvent will cut through forty winters of sea-salt on the Storm-Bell clapper. And read the Tide-Ledger on my desk while you\'re here — the dome\'s bronze rings obey my grandfather\'s verse.'
      : 'My Singing Barometer on the west wall is seized solid. Free its brass bezel with a surveyor\'s tool, tell me the true gale pressure, and I\'ll spare you a flask of Warm Solvent.';

  say(state, 'signe', body, {
    mood: hasMemory(state, 'rangStormBell') ? 'warm' : 'neutral',
    memoryTag: memParts.length ? `Remembers: ${memParts.join(' · ')}` : null,
    choices: [
      {
        label: 'Tell me about the glowing Phosphor Vials on your back shelf.',
        onPick: () => {
          say(state, 'signe', 'Pure Cairnwatch sea-phosphor — the only fuel that burns cold enough not to crack a Fresnel crown. I won\'t part with my last flask until you tell me why the old keepers really snuffed the light.', {
            mood: 'curious',
            memoryTag: 'Needs Truth from Astrolabe Dome',
          });
        },
      },
      {
        label: 'I\'ll examine the ledger and get to work.',
        onPick: () => {
          say(state, 'maren', 'Thank you, Signe. Every chart in this room feels like a compass pointing upward.', { mood: 'warm' });
        },
      },
    ],
  });
}

export function openFinaleDialogue(state) {
  const toneLine = state.memories.toneSigne === 'candid'
    ? 'From your first candid word'
    : 'Despite your careful reserve at first';

  const summaryTag = `Remembers: ${state.memories.toneSigne === 'candid' ? 'Candid' : 'Measured'} · Bell · Orrery · Stele`;

  say(state, 'signe', `${toneLine}, you heard the Storm-Bell's pitch, matched the solstice verse, and brought Old Vesper up these stairs. How shall Cairnwatch speak to the sea tonight?`, {
    mood: 'warm',
    memoryTag: summaryTag,
    choices: [
      {
        label: 'Hold the Full Golden Beacon — reopen Cairnwatch to every ship on the coast.',
        onPick: () => {
          recordMemory(state, 'endingChoice', 'full_beacon');
          saySequence(state, [
            {
              speaker: 'vesper',
              mood: 'warm',
              memoryTag: 'Ending · The Open Harbor',
              text: 'Let every merchant, fisher, and lost packet see Cairnwatch from twenty leagues out. Forty winters of hiding is enough — my brother would smile to see the fog burned gold.',
            },
          ], () => {
            state.mode = 'epilogue';
          });
        },
      },
      {
        label: 'Set the Amber Three-Bell Pulse — guide only vessels who know Cairnwatch\'s cadence.',
        onPick: () => {
          recordMemory(state, 'endingChoice', 'amber_pulse');
          saySequence(state, [
            {
              speaker: 'vesper',
              mood: 'remembering',
              memoryTag: 'Ending · The Secret Cadence',
              text: 'Three amber breaths across the tide, answering E-flat to every fishing boat that remembers home — and unreadable to strangers. A true keeper\'s light, Maren.',
            },
          ], () => {
            state.mode = 'epilogue';
          });
        },
      },
    ],
  });
}

// --- Hotspot Interactions (Look / Use / Use Item) ---

export function interactHotspot(state, hotspot, mode, audio) {
  const item = state.selectedItem;
  state.player.reachTimer = 0.45;

  // --- ROOM 1: THE LANTERN PIER ---
  if (hotspot.id === 'postbox') {
    if (mode === 'look') {
      say(state, 'maren', hasMemory(state, 'openedPostbox')
        ? 'The Harbourmaster\'s iron postbox hangs unlatched now. Inside, forty years of dried sea-lavender scent still lingers around the wax seals.'
        : 'A cast-iron dispatch box crusted white with sea-salt. Its brass hasp is oxidized shut — a fine lever or brass caliper could pop it cleanly.', { mood: 'curious' });
      return;
    }
    if (item === 'caliper' || (!item && !hasMemory(state, 'openedPostbox') && hasItem(state, 'caliper'))) {
      if (hasMemory(state, 'openedPostbox')) {
        say(state, 'maren', 'Nothing left inside but salt crystals and a faded harbour seal from forty winters past.');
        return;
      }
      recordMemory(state, 'openedPostbox');
      addItem(state, 'tuning_fork');
      state.selectedItem = null;
      audio?.playDiscovery();
      addJournalNote(
        state,
        'dispatch_note',
        'Harbourmaster\'s Dispatch',
        'Found an E-flat bronze Tuning Fork sealed inside the pier postbox. The wax note reads: "Should the reef fog hold, answer the bell in E-flat so the gate remembers friends."',
      );
      say(state, 'maren', 'My Brass Caliper snaps the salt-crust cleanly! Inside lies a heavy bronze Tuning Fork stamped E-flat, wrapped in a wax dispatch: "Answer the Storm-Bell in E-flat so the gate remembers friends."', {
        mood: 'warm',
        memoryTag: 'Found: Tuning Fork · Clue Logged',
      });
      return;
    }
    if (hasMemory(state, 'openedPostbox')) {
      say(state, 'maren', 'I already recovered the Harbourmaster\'s E-flat Tuning Fork from inside.');
    } else {
      say(state, 'maren', `The salt-seized brass latch won't budge with ${ITEMS[item].name}. My Brass Caliper has the exact jaws for prying oxidized clasps.`);
    }
    return;
  }

  if (hotspot.id === 'vesper') {
    if (mode === 'look') {
      say(state, 'maren', hasMemory(state, 'rangStormBell')
        ? 'Old Vesper stands straighter now, his brass spyglass glinting in the open light of the Tide-Gate.'
        : 'Old Vesper leans on an ash cane, watching the dark breakwater with the patience of a man who has counted forty winters of ebb tides.', { mood: 'curious' });
      return;
    }
    if (item === 'tuning_fork') {
      say(state, 'vesper', 'That is my brother\'s E-flat fork! Don\'t hand it to me — strip the salt off the Storm-Bell clapper first, then strike it yourself.', {
        mood: 'remembering',
        memoryTag: 'Remembers: Brother\'s Tuning Fork',
      });
      state.selectedItem = null;
      return;
    }
    if (item) {
      say(state, 'vesper', `Keep your ${ITEMS[item].shortName}, Maren. The harbour expects your hands on its brass, not an old man\'s.`, { mood: 'neutral' });
      state.selectedItem = null;
      return;
    }
    openVesperDialogue(state, audio);
    return;
  }

  if (hotspot.id === 'storm_bell') {
    if (mode === 'look') {
      if (hasMemory(state, 'rangStormBell')) {
        say(state, 'maren', 'The bronze Storm-Bell still hums faintly in the damp air, its green patina gleaming where the salt-crust fell away.');
      } else if (hasMemory(state, 'cleanedStormBell')) {
        say(state, 'maren', 'Clean bronze and free-swinging iron! One true E-flat resonance should awaken the Tide-Gate\'s acoustic reeds.');
      } else {
        say(state, 'maren', 'A weathered bronze harbour bell suspended over the swell. Thick white salt-crust welds its clapper fast — striking it now would give only a dead thud.');
      }
      return;
    }
    if (item === 'salt_solvent') {
      if (hasMemory(state, 'cleanedStormBell')) {
        say(state, 'maren', 'The clapper is already gleaming clean and swings freely.');
        return;
      }
      recordMemory(state, 'cleanedStormBell');
      removeItem(state, 'salt_solvent');
      audio?.playDiscovery();
      say(state, 'maren', 'Signe\'s Warm Solvent hisses through forty winters of sea-salt! The heavy bronze clapper drops free with a crisp metallic shiver. Now it can carry an E-flat chord.', {
        mood: 'warm',
        memoryTag: 'Storm-Bell Freed',
      });
      return;
    }
    if (item === 'tuning_fork') {
      if (hasMemory(state, 'rangStormBell')) {
        audio?.playStormBell();
        say(state, 'maren', 'A clear E-flat rolls out over the harbor mist — the Brass Tide-Gate already stands wide open.');
        return;
      }
      if (!hasMemory(state, 'cleanedStormBell')) {
        audio?.playClick();
        say(state, 'maren', 'The Tuning Fork rings pure E-flat, but the Storm-Bell answers with a muffled thud — its clapper is still welded fast with sea-salt! I need a solvent from Signe\'s Apothecary.');
        return;
      }
      recordMemory(state, 'rangStormBell');
      state.selectedItem = null;
      audio?.playStormBell();
      addJournalNote(
        state,
        'gate_open',
        'The Tide-Gate Answered',
        'Ringing the cleaned Storm-Bell with the E-flat Tuning Fork vibrated the bronze reeds inside the Brass Tide-Gate. Its gears turned open toward the Sunken Astrolabe Dome.',
      );
      saySequence(state, [
        {
          speaker: 'narrator',
          mood: 'warm',
          memoryTag: 'Brass Tide-Gate Unlocked',
          text: 'Bronze meets bronze. A deep E-flat chord swells across Cairnwatch Bay; inside the Tide-Gate, hidden reeds hum in sympathy and the great iron leaves swing slowly wide.',
        },
        {
          speaker: 'vesper',
          mood: 'remembering',
          memoryTag: 'Remembers: Storm-Bell Chord',
          text: 'Merciful tide... You did it, Maren! Come speak with me before you step beneath the arch — I have something kept forty years for the hand that rang that bell.',
        },
      ]);
      return;
    }
    if (!item) {
      if (!hasMemory(state, 'cleanedStormBell')) {
        say(state, 'maren', 'The bell clapper is fused solid in white sea-salt. I need something warm and acidic to dissolve the crust first.');
      } else if (!hasMemory(state, 'rangStormBell')) {
        say(state, 'maren', 'The bell hangs free now — I need to strike it with the Harbourmaster\'s E-flat Tuning Fork.');
      } else {
        audio?.playStormBell();
        say(state, 'maren', 'It rings sweet and low across the dark water.');
      }
      return;
    }
    say(state, 'maren', `Using ${ITEMS[item].name} on the bronze Storm-Bell won't coax its true harbour chord.`);
    return;
  }

  if (hotspot.id === 'tide_gate') {
    if (mode === 'look') {
      say(state, 'maren', hasMemory(state, 'rangStormBell')
        ? 'The heavy Brass Tide-Gate stands open, pouring cold cerulean moonlight from the Sunken Astrolabe Dome onto the wet pier.'
        : 'A towering archway of riveted brass and dark iron, sealed by an acoustic counterweight with no keyhole — only tuning reeds facing the Storm-Bell.');
      return;
    }
    if (hasMemory(state, 'rangStormBell')) {
      audio?.playClick();
      setRoom(state, 'observatory', 165, 468, 1);
      audio?.setRoomAmbience('observatory');
      return;
    }
    say(state, 'maren', 'No keyhole anywhere — only bronze acoustic reeds aimed straight at the Storm-Bell. Ringing the bell in E-flat will lift its counterweight.');
    return;
  }

  if (hotspot.id === 'apothecary_door') {
    if (mode === 'look') {
      say(state, 'maren', 'Amber candlelight spills through salt-frosted windowpanes. A painted wooden shingle reads: "Signe · Sea-Charts & Salt-Glass."');
      return;
    }
    audio?.playClick();
    setRoom(state, 'apothecary', 165, 452, 1);
    audio?.setRoomAmbience('apothecary');
    return;
  }

  // --- ROOM 2: THE SALT-GLASS APOTHECARY ---
  if (hotspot.id === 'pier_door') {
    if (mode === 'look') {
      say(state, 'maren', 'Heavy oak planks scarred by gale spray, leading back out to the Lantern Pier.');
      return;
    }
    audio?.playClick();
    setRoom(state, 'pier', 1070, 468, -1);
    audio?.setRoomAmbience('pier');
    return;
  }

  if (hotspot.id === 'barometer') {
    if (mode === 'look') {
      say(state, 'maren', hasMemory(state, 'checkedBarometer')
        ? 'The Singing Brass Barometer holds steady at 984 hPa — low ebb gale pressure, humming softly like a kettle.'
        : 'A fine naval aneroid barometer mounted in mahogany. Its needle is jammed at 1012 hPa by green verdigris around the bezel screw.');
      return;
    }
    if (hasMemory(state, 'checkedBarometer')) {
      say(state, 'maren', 'True reading: 984 hPa. Signe keeps smiling whenever she glances at that dial.');
      return;
    }
    if (item === 'caliper' || (!item && hasItem(state, 'caliper'))) {
      recordMemory(state, 'checkedBarometer');
      addItem(state, 'salt_solvent');
      state.selectedItem = null;
      audio?.playDiscovery();
      addJournalNote(
        state,
        'barometer_984',
        'Gale-Glass at 984 hPa',
        'Freed Signe\'s Singing Brass Barometer with my caliper. The needle plunged to 984 hPa; impressed, she handed me a flask of Warm Solvent to strip salt off the Storm-Bell.',
      );
      saySequence(state, [
        {
          speaker: 'maren',
          mood: 'warm',
          text: 'I seat the jaws of my Brass Caliper on the verdigris collar and twist a quarter-turn. The needle drops cleanly to 984 hPa — a steady coastal ebb gale.',
        },
        {
          speaker: 'signe',
          mood: 'warm',
          memoryTag: 'Remembers: Calibrated Barometer (984 hPa)',
          text: 'Ha! Ninety-eight-four on the nose — you actually know your brass, surveyor. Take this flask of Warm Solvent; pour it on the pier\'s Storm-Bell clapper and watch forty winters melt away.',
        },
      ]);
      return;
    }
    say(state, 'maren', `I shouldn't force a delicate barometer with ${ITEMS[item].name} — my Brass Caliper fits the bezel screw cleanly.`);
    return;
  }

  if (hotspot.id === 'tide_ledger') {
    recordMemory(state, 'readTideLedger');
    audio?.playClick();
    addJournalNote(
      state,
      'orrery_verse',
      'The Solstice Orrery Verse',
      'From Signe\'s grandfather\'s Tide-Ledger: "When EBB draws low, set Amber NORTH-EAST, and let THREE CHIMES answer the sea."',
    );
    say(state, 'maren', 'An heirloom nautical ledger inked in iron-gall. On the Solstice page, a keeper\'s verse is underlined twice: "When EBB draws low, set Amber NORTH-EAST, and let THREE CHIMES answer the sea." I\'ve copied it into my Journal.', {
      mood: 'curious',
      memoryTag: 'Clue Logged: Ebb · North-East · Three Chimes',
    });
    return;
  }

  if (hotspot.id === 'signe') {
    if (mode === 'look') {
      say(state, 'maren', hasMemory(state, 'toldSigneTruth')
        ? 'Signe folds her sea-chart with quiet resolve, her spectacles catching the warm glow of her phosphor shelf.'
        : 'Signe leans over her drafting table with brass spectacles perched sharp on her nose — the sort of cartographer who catches a half-degree compass error across a room.');
      return;
    }
    if (item) {
      say(state, 'signe', `I know what a ${ITEMS[item].shortName} is, surveyor. Keep it dry — you\'ll need it on the tower, not on my desk.`, { mood: 'curious' });
      state.selectedItem = null;
      return;
    }
    openSigneDialogue(state, audio);
    return;
  }

  if (hotspot.id === 'phosphor_shelf') {
    if (mode === 'look' || !hasMemory(state, 'readMarinerStele')) {
      say(state, 'maren', hasMemory(state, 'toldSigneTruth')
        ? 'A single empty velvet ring remains where Signe kept her last luminous flask of Cairnwatch sea-phosphor.'
        : 'Hand-blown glass phials glowing soft teal and honey-gold. Signe guards the sealed sea-phosphor closely — I\'ll need to uncover why the lighthouse went dark before she entrusts one to me.');
      return;
    }
    if (!hasMemory(state, 'toldSigneTruth')) {
      say(state, 'maren', 'Now that I know what is carved on the Mariner\'s Stele, I should speak with Signe rather than take a flask unasked.');
    } else {
      say(state, 'maren', 'Signe already placed her last living Phosphor Vial into my satchel.');
    }
    return;
  }

  // --- ROOM 3: THE SUNKEN ASTROLABE DOME ---
  if (hotspot.id === 'pier_arch') {
    if (mode === 'look') {
      say(state, 'maren', 'The open brass leaves of the Tide-Gate frame the warm amber pier outside.');
      return;
    }
    audio?.playClick();
    setRoom(state, 'pier', 882, 468, -1);
    audio?.setRoomAmbience('pier');
    return;
  }

  if (hotspot.id === 'stele') {
    recordMemory(state, 'readMarinerStele');
    audio?.playClick();
    addJournalNote(
      state,
      'stele_truth',
      'The Mariner\'s Stele (Solstice Eve)',
      'Carved deep in sea-basalt: "On the longest night, we quenched the Great Prism so twelve Cairnwatch smacks might slip past the Admiralty\'s press-gang cutters unseen. Relight it when the reef belongs to free hands."',
    );
    say(state, 'maren', 'Chiseled deep into wet sea-basalt: "On Solstice Eve we quenched the Great Prism so twelve Cairnwatch smacks might slip past the Admiralty\'s press-gangs unseen. Relight it when the reef belongs to free hands." Signe needs to hear this.', {
      mood: 'remembering',
      memoryTag: 'Truth Discovered · Tell Signe',
    });
    return;
  }

  if (hotspot.id === 'orrery') {
    if (mode === 'look') {
      say(state, 'maren', hasMemory(state, 'alignedAstrolabe')
        ? 'The three bronze Astrolabe rings stand locked on Ebb · North-East · Three Chimes, channeling a crisp silver-gold beam straight toward the Fresnel Mirror.'
        : 'Three concentric brass rings suspended beneath a star-painted oculus, engraved with Tides, Compass Bearings, and Bell Cadences. Aligning them from the Tide-Ledger verse will open the aperture.');
      return;
    }
    audio?.playClick();
    state.orreryOpen = true;
    return;
  }

  if (hotspot.id === 'fresnel_mirror') {
    if (mode === 'look') {
      if (hasMemory(state, 'repairedFresnel')) {
        say(state, 'maren', 'Vesper\'s silvered quarter-lens sits seamless in the bronze bezel, splitting the starlight shaft straight into the sluice counterweight.');
      } else if (hasMemory(state, 'alignedAstrolabe')) {
        say(state, 'maren', 'The Astrolabe\'s golden beam strikes the cracked mirror face and scatters into mist. One silvered Fresnel quarter-lens would focus it onto the stair sluice.');
      } else {
        say(state, 'maren', 'A tall pivoting Fresnel reflector missing its upper silvered quarter-lens — dark for now while the Astrolabe overhead remains misaligned.');
      }
      return;
    }
    if (item === 'prism_lens') {
      if (!hasMemory(state, 'alignedAstrolabe')) {
        say(state, 'maren', 'Vesper\'s lens fits the bezel, though I should align the Astrolabe Orrery first so I can sight the beam cleanly onto the sluice.');
        return;
      }
      if (hasMemory(state, 'repairedFresnel')) {
        say(state, 'maren', 'The Fresnel mirror is already whole and pouring starlight into the sluice mechanism.');
        return;
      }
      recordMemory(state, 'repairedFresnel');
      removeItem(state, 'prism_lens');
      audio?.playDiscovery();
      addJournalNote(
        state,
        'stair_drained',
        'Spiral Stair Drained',
        'Setting Old Vesper\'s silvered Prism Lens into the Fresnel Mirror bounced the aligned starbeam onto the bronze thermal counterweight. The flooded spiral stair to the Lantern Crown drained dry.',
      );
      say(state, 'maren', 'Old Vesper\'s silvered lens clicks flush into the brass bezel! The golden starbeam snaps sharp onto the sluice wheel — deep beneath the mosaic floor, floodgates groan and the Spiral Stair to the Lantern Crown drains dry!', {
        mood: 'warm',
        memoryTag: 'Spiral Stair Unlocked',
      });
      return;
    }
    if (!hasMemory(state, 'alignedAstrolabe')) {
      say(state, 'maren', 'A cracked Fresnel mirror missing one quarter-lens. First I must align the Brass Astrolabe Orrery beside it.');
    } else if (!hasMemory(state, 'repairedFresnel')) {
      say(state, 'maren', hasItem(state, 'prism_lens')
        ? 'The golden beam scatters across the missing pane — Old Vesper\'s Prism Lens will mend it.'
        : 'The beam scatters across a missing Fresnel quarter-lens. Perhaps Old Vesper on the pier knows where it went.');
    } else {
      say(state, 'maren', 'Starlight shines steady through Vesper\'s lens.');
    }
    return;
  }

  if (hotspot.id === 'spiral_stair') {
    if (mode === 'look') {
      say(state, 'maren', hasMemory(state, 'repairedFresnel')
        ? 'Wet iron steps corkscrew upward into the storm-lit Lantern Crown 140 feet above the reef.'
        : 'Dark tidewater floods the stairwell chest-deep. Only the bronze thermal counterweight fed by the Fresnel Mirror can open the drain sluice.');
      return;
    }
    if (hasMemory(state, 'repairedFresnel')) {
      audio?.playClick();
      setRoom(state, 'crown', 210, 446, 1);
      audio?.setRoomAmbience('crown');
      return;
    }
    say(state, 'maren', 'Too deep and cold to wade. I need to align the Astrolabe and repair the Fresnel Mirror to trigger the drain sluice.');
    return;
  }

  // --- ROOM 4: THE LANTERN CROWN ---
  if (hotspot.id === 'dome_hatch') {
    if (mode === 'look') {
      say(state, 'maren', 'The brass storm-hatch leading down the spiral stair into the Sunken Astrolabe Dome.');
      return;
    }
    audio?.playClick();
    setRoom(state, 'observatory', 1045, 468, -1);
    audio?.setRoomAmbience('observatory');
    return;
  }

  if (hotspot.id === 'shutter_lever') {
    if (mode === 'look') {
      say(state, 'maren', hasMemory(state, 'freedShutter')
        ? 'The brass storm-shutters stand wide open around the gallery glass, letting the night wind breathe over the Great Prism.'
        : 'A heavy brass clockwork lever controlling the outer storm-shutters. Its locking pin is wedged tight with salt-iron.');
      return;
    }
    if (hasMemory(state, 'freedShutter')) {
      say(state, 'maren', 'The storm-shutters are already swung wide and humming in the wind.');
      return;
    }
    if (item === 'caliper' || (!item && hasItem(state, 'caliper'))) {
      recordMemory(state, 'freedShutter');
      state.selectedItem = null;
      audio?.playRatchet();
      say(state, 'maren', 'My Brass Caliper levers the seized locking pin free! With a thunderous clockwork sigh, the iron storm-shutters part around the glass cupola.', {
        mood: 'warm',
        memoryTag: 'Storm-Shutters Open',
      });
      return;
    }
    say(state, 'maren', 'The shutter pin is jammed solid — my Brass Caliper can lever it cleanly.');
    return;
  }

  if (hotspot.id === 'prism_cradle') {
    if (mode === 'look') {
      say(state, 'maren', hasMemory(state, 'ignitedBeacon')
        ? 'The Great Prism turns slow and majestic, pouring twin rivers of cold gold over forty miles of dark Atlantic swell.'
        : 'A towering crystal dioptric cage cradled in gilded brass rings. Its central burner-cup waits dry and dark for living sea-phosphor.');
      return;
    }
    if (hasMemory(state, 'ignitedBeacon')) {
      openFinaleDialogue(state);
      return;
    }
    if (item === 'phosphor_vial') {
      if (!hasMemory(state, 'freedShutter')) {
        say(state, 'maren', 'Cairnwatch sea-phosphor needs open wind to catch gold — I must free the Clockwork Shutter Lever first!');
        return;
      }
      recordMemory(state, 'ignitedBeacon');
      removeItem(state, 'phosphor_vial');
      audio?.playStormBell();
      audio?.playDiscovery();
      saySequence(state, [
        {
          speaker: 'narrator',
          mood: 'warm',
          memoryTag: 'The Great Prism Awakens',
          text: 'Sea-wind rushes through the open shutters as cold gold phosphor floods the crystal cradle. Sweeping golden beams cleave the twilight fog across Cairnwatch Bay for the first time in forty winters.',
        },
      ], () => {
        openFinaleDialogue(state);
      });
      return;
    }
    if (!hasMemory(state, 'freedShutter')) {
      say(state, 'maren', 'The Great Prism sits blind behind closed storm-shutters. I should free the Clockwork Shutter Lever first.');
    } else if (hasItem(state, 'phosphor_vial')) {
      say(state, 'maren', 'The open wind sings through the cupola. Pouring Signe\'s Phosphor Vial into the cradle will kindle the Great Prism.');
    } else {
      say(state, 'maren', 'The burner-cup is bone dry. Only Signe\'s living sea-phosphor in the Apothecary can ignite a Fresnel prism without cracking it — I should share what I read on the Mariner\'s Stele.');
    }
    return;
  }

  if (hotspot.id === 'log_desk') {
    say(state, 'maren', hasMemory(state, 'ignitedBeacon')
      ? 'Beneath forty-year-old ink, the blank next page glows warm gold in the sweeping prism light — ready for Cairnwatch\'s next watch.'
      : 'The last entry in the Keeper\'s Logbook, dated Solstice Eve: "Quenched the Crown at 23:14. Twelve lanterns slipped safe around the headland. May someone kinder than the sea relight us."', {
      mood: 'remembering',
    });
    return;
  }

  if (hotspot.id === 'companions') {
    openFinaleDialogue(state);
  }
}
