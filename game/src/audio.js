// Zero-dependency procedural Web Audio engine for maritime ambience and tactile foley.

export function createAudioEngine() {
  let ctx = null;
  let master = null;
  let ambientGain = null;
  let ambientFilter = null;
  let ambientNode = null;
  let muted = false;
  let currentRoom = null;

  function unlock() {
    if (ctx) {
      if (ctx.state === 'suspended') ctx.resume().catch(() => {});
      return;
    }
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    ctx = new AudioCtx();
    master = ctx.createGain();
    master.gain.value = muted ? 0 : 0.42;
    master.connect(ctx.destination);
    startAmbientBed();
    if (currentRoom) setRoomAmbience(currentRoom);
  }

  function startAmbientBed() {
    if (!ctx || ambientNode) return;
    const sampleRate = ctx.sampleRate;
    const len = sampleRate * 3;
    const buffer = ctx.createBuffer(1, len, sampleRate);
    const data = buffer.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i += 1) {
      const white = Math.random() * 2 - 1;
      last = (last + 0.03 * white) / 1.03;
      data[i] = last * 2.4;
    }
    ambientNode = ctx.createBufferSource();
    ambientNode.buffer = buffer;
    ambientNode.loop = true;

    ambientFilter = ctx.createBiquadFilter();
    ambientFilter.type = 'lowpass';
    ambientFilter.frequency.value = 340;

    ambientGain = ctx.createGain();
    ambientGain.gain.value = 0.08;

    ambientNode.connect(ambientFilter);
    ambientFilter.connect(ambientGain);
    ambientGain.connect(master);
    ambientNode.start();
  }

  function setRoomAmbience(roomId) {
    currentRoom = roomId;
    if (!ctx || !ambientFilter || !ambientGain) return;
    const now = ctx.currentTime;
    const profiles = {
      pier: { freq: 380, gain: 0.085 },
      apothecary: { freq: 210, gain: 0.04 },
      observatory: { freq: 280, gain: 0.06 },
      crown: { freq: 620, gain: 0.11 },
    };
    const p = profiles[roomId] ?? profiles.pier;
    ambientFilter.frequency.setTargetAtTime(p.freq, now, 0.35);
    ambientGain.gain.setTargetAtTime(p.gain, now, 0.35);
  }

  function setMuted(nextMuted) {
    muted = Boolean(nextMuted);
    if (master && ctx) {
      master.gain.setTargetAtTime(muted ? 0 : 0.42, ctx.currentTime, 0.06);
    }
  }

  function playTone(freq, duration, type = 'sine', peak = 0.16, slideTo = null) {
    if (!ctx || muted) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo !== null) {
      osc.frequency.exponentialRampToValueAtTime(slideTo, now + duration);
    }
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(peak, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(master);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  function playFootstep(roomId) {
    const pitch = roomId === 'apothecary' ? 140 : roomId === 'observatory' ? 240 : 185;
    playTone(pitch + Math.random() * 28, 0.055, 'triangle', 0.06, pitch * 0.6);
  }

  function playClick() {
    playTone(540, 0.045, 'triangle', 0.08, 390);
  }

  function playRatchet() {
    playTone(320, 0.06, 'sawtooth', 0.07, 460);
    setTimeout(() => playTone(640, 0.05, 'triangle', 0.06, 520), 32);
  }

  function playStormBell() {
    if (!ctx || muted) return;
    // E-flat bronze bell harmonic series (311.13 Hz fundamental + metallic partials)
    const partials = [
      { f: 311.13, g: 0.22, d: 2.2 },
      { f: 622.25, g: 0.14, d: 1.7 },
      { f: 745.0, g: 0.09, d: 1.3 },
      { f: 933.4, g: 0.07, d: 1.0 },
    ];
    partials.forEach((p) => playTone(p.f, p.d, 'sine', p.g));
  }

  function playDiscovery() {
    const notes = [392.0, 493.88, 587.33, 783.99];
    notes.forEach((n, idx) => {
      setTimeout(() => playTone(n, 0.42, 'triangle', 0.11), idx * 78);
    });
  }

  function playVoiceBlip(speaker) {
    const base = speaker === 'vesper' ? 148 : speaker === 'signe' ? 295 : 235;
    playTone(base + (Math.random() - 0.5) * 18, 0.036, 'sine', 0.045);
  }

  return {
    unlock,
    setRoomAmbience,
    setMuted,
    playFootstep,
    playClick,
    playRatchet,
    playStormBell,
    playDiscovery,
    playVoiceBlip,
  };
}
