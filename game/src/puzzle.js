// Story-driven Astrolabe Orrery alignment mechanism & barometer calibration logic.
// Solution comes directly from the Keeper's Tide-Ledger verse:
// "When Ebb draws low, set Amber North-East, and let Three Chimes answer the sea."

export const ORRERY_RINGS = [
  {
    id: 'tide',
    label: 'Outer Ring · Tide',
    options: ['Flood', 'Ebb', 'Slack', 'Neap'],
    dialLabels: ['Flood', 'Ebb', 'Slack', 'Neap'],
    target: 1,
    radius: 140,
    width: 36,
    accent: '#59a6b8',
  },
  {
    id: 'bearing',
    label: 'Middle Ring · Bearing',
    options: ['North', 'North-East', 'East', 'South-West'],
    dialLabels: ['N', 'NE', 'E', 'SW'],
    target: 1,
    radius: 98,
    width: 34,
    accent: '#e3aa4d',
  },
  {
    id: 'chime',
    label: 'Inner Ring · Cadence',
    options: ['One Chime', 'Two Chimes', 'Three Chimes', 'Four Chimes'],
    dialLabels: ['I', 'II', 'III', 'IV'],
    target: 2,
    radius: 58,
    width: 30,
    accent: '#d97848',
  },
];

export const ORRERY_PANEL = { x: 256, y: 78, w: 768, h: 454 };
export const ORRERY_CENTER = { x: 468, y: 342 };

export function isOrreryAligned(orrery) {
  return ORRERY_RINGS.every((ring, idx) => orrery.rings[idx] === ring.target);
}

export function rotateOrreryRing(state, ringIndex, delta = 1) {
  if (ringIndex < 0 || ringIndex >= ORRERY_RINGS.length) return false;
  if (state.orrery.solved) return false;
  const count = ORRERY_RINGS[ringIndex].options.length;
  state.orrery.rings[ringIndex] = (state.orrery.rings[ringIndex] + delta + count) % count;
  state.orrery.pulse = 1;
  if (isOrreryAligned(state.orrery)) {
    state.orrery.solved = true;
    return true;
  }
  return false;
}

export function hitTestOrrery(x, y) {
  // Close button in top-right of panel
  if (x >= 962 && x <= 1006 && y >= 92 && y <= 132) {
    return { type: 'close' };
  }

  // Right-side tactile ring buttons
  for (let i = 0; i < ORRERY_RINGS.length; i += 1) {
    const rowY = 266 + i * 68;
    if (x >= 682 && x <= 994 && y >= rowY && y <= rowY + 54) {
      const delta = x < 730 ? -1 : 1;
      return { type: 'ring', ringIndex: i, delta };
    }
  }

  // Direct click on concentric brass rings
  const dx = x - ORRERY_CENTER.x;
  const dy = y - ORRERY_CENTER.y;
  const dist = Math.hypot(dx, dy);
  for (let i = ORRERY_RINGS.length - 1; i >= 0; i -= 1) {
    const ring = ORRERY_RINGS[i];
    if (Math.abs(dist - ring.radius) <= ring.width * 0.56) {
      return { type: 'ring', ringIndex: i, delta: 1 };
    }
  }

  if (
    x < ORRERY_PANEL.x ||
    x > ORRERY_PANEL.x + ORRERY_PANEL.w ||
    y < ORRERY_PANEL.y ||
    y > ORRERY_PANEL.y + ORRERY_PANEL.h
  ) {
    return { type: 'close' };
  }
  return null;
}

export function getBarometerReading(calibrated) {
  return calibrated
    ? { pressure: '984 hPa', status: 'True Gale-Glass', note: 'Needle freed — steady ebb storm outside.' }
    : { pressure: '1012 hPa (Seized)', status: 'Salt-Bound Bezel', note: 'The brass screw has oxidized tight; a surveyor\'s caliper could tap it free.' };
}
