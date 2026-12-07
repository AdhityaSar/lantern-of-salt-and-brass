// Bootstrap, responsive canvas scaling, fixed-step kinematics, and animation loop.

import { VIEW_H, VIEW_W, createGameState } from './state.js';
import { createAudioEngine } from './audio.js';
import { stageScreenshotScene } from './shots.js';
import { attachInputHandlers } from './input.js';
import { renderInterface } from './interface.js';
import { renderScene } from './scenes.js';

const WALK_SPEED = 365;
const TYPEWRITER_CPS = 78;

const canvas = document.getElementById('viewport');
const announcer = document.getElementById('announcer');
const ctx = canvas.getContext('2d');
const audio = createAudioEngine();

let state = createGameState();
let lastFrameTime = performance.now();
let stepSoundCooldown = 0;
let voiceBlipCooldown = 0;

function announce(text) {
  if (announcer && text) announcer.textContent = text;
}

function resizeCanvas() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(VIEW_W * dpr);
  canvas.height = Math.round(VIEW_H * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

let inputBound = false;
function bindInput() {
  if (inputBound) return;
  inputBound = true;
  attachInputHandlers(canvas, state, audio, () => {
    const fresh = createGameState();
    fresh.muted = state.muted;
    fresh.mode = 'play';
    Object.assign(state, fresh);
    audio.setRoomAmbience(state.roomId);
  }, announce);
}

function updateState(dt) {
  state.time += dt;

  if (state.transitionAlpha > 0) {
    state.transitionAlpha = Math.max(0, state.transitionAlpha - dt * 2.8);
  }

  if (state.player.reachTimer > 0) {
    state.player.reachTimer = Math.max(0, state.player.reachTimer - dt);
  }

  // Smooth, responsive protagonist walk kinematics
  if (state.player.walking) {
    const dx = state.player.targetX - state.player.x;
    const step = WALK_SPEED * dt;
    if (Math.abs(dx) <= step) {
      state.player.x = state.player.targetX;
      state.player.walking = false;
      const action = state.player.pendingAction;
      state.player.pendingAction = null;
      if (action) action();
    } else {
      state.player.x += Math.sign(dx) * step;
      state.player.facing = dx >= 0 ? 1 : -1;
      state.player.stride += dt * 13.5;
      stepSoundCooldown -= dt;
      if (stepSoundCooldown <= 0) {
        audio.playFootstep(state.roomId);
        stepSoundCooldown = 0.27;
      }
    }
  }

  // Dialogue typewriter progression with gentle speaker voice pips
  if (state.dialogue && !state.dialogue.done) {
    state.dialogue.revealed += TYPEWRITER_CPS * dt;
    voiceBlipCooldown -= dt;
    if (voiceBlipCooldown <= 0) {
      audio.playVoiceBlip(state.dialogue.speaker);
      voiceBlipCooldown = 0.085;
    }
    if (state.dialogue.revealed >= state.dialogue.text.length) {
      state.dialogue.revealed = state.dialogue.text.length;
      state.dialogue.done = true;
    }
  }

  // Expanding floor ripples
  for (let i = state.ripples.length - 1; i >= 0; i -= 1) {
    const rip = state.ripples[i];
    rip.r += dt * 68;
    rip.alpha = Math.max(0, 1 - rip.r / rip.maxR);
    if (rip.r >= rip.maxR) state.ripples.splice(i, 1);
  }

  if (state.toast) {
    state.toast.timer -= dt;
    if (state.toast.timer <= 0) state.toast = null;
  }
}

function renderFrame() {
  ctx.clearRect(0, 0, VIEW_W, VIEW_H);
  renderScene(ctx, state);
  renderInterface(ctx, state);
}

function tick(now) {
  const dt = Math.min(0.05, Math.max(0.001, (now - lastFrameTime) / 1000));
  lastFrameTime = now;
  updateState(dt);
  renderFrame();
  requestAnimationFrame(tick);
}

function boot() {
  resizeCanvas();
  window.addEventListener('resize', resizeCanvas);
  bindInput();

  const params = new URLSearchParams(window.location.search);
  const shot = params.get('shot');
  if (shot) {
    stageScreenshotScene(state, shot);
    renderFrame();
    window.__SHOT_READY__ = true;
    return;
  }

  // Expose light diagnostic handle for automated play-testing without touching game rules
  window.__GAME_STATE__ = state;
  requestAnimationFrame(tick);
}

boot();
