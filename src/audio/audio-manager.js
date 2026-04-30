// Web Audio synthesized SFX system for Boom Town
// All sounds are generated via oscillators + noise — no audio files needed.

import { eventBus } from '../core/event-bus.js';

let ctx = null;         // AudioContext
let masterGain = null;  // Master volume node
let sfxGain = null;     // SFX volume node
let initialized = false;
let muted = false;

const STORAGE_KEY = 'boom-town-audio';

// ─── Init ───

function resumeContext() {
  if (ctx && ctx.state === 'suspended') {
    ctx.resume();
  }
}

function createContext() {
  if (ctx) return;
  ctx = new (window.AudioContext || window.webkitAudioContext)();

  masterGain = ctx.createGain();
  masterGain.connect(ctx.destination);

  sfxGain = ctx.createGain();
  sfxGain.connect(masterGain);

  // Restore saved volumes
  const saved = loadSettings();
  masterGain.gain.value = muted ? 0 : saved.master;
  sfxGain.gain.value = saved.sfx;
}

export function initAudio() {
  if (initialized) return;
  initialized = true;

  // Create AudioContext on first user gesture
  const unlock = () => {
    createContext();
    resumeContext();
    document.removeEventListener('click', unlock);
    document.removeEventListener('keydown', unlock);
    document.removeEventListener('pointerdown', unlock);
  };

  document.addEventListener('click', unlock, { once: false });
  document.addEventListener('keydown', unlock, { once: false });
  document.addEventListener('pointerdown', unlock, { once: false });

  wireEvents();
}

// ─── Event Wiring ───

function wireEvents() {
  // Grid interactions
  eventBus.on('tile-revealed', () => tileReveal());
  eventBus.on('tile-flagged', () => flagPlant());
  eventBus.on('cascade-start', ({ count }) => {
    for (let i = 0; i < Math.min(count, 30); i++) {
      setTimeout(() => cascadeTick(i, count), i * 35);
    }
  });

  // Mine + damage
  eventBus.on('mine-hit', () => mineHit());
  eventBus.on('hp-changed', ({ hp, maxHp, damage }) => {
    if (damage && damage > 0) hpLoss();
  });

  // Score animator SFX hooks
  eventBus.on('sfx:tile-score', () => tileClick());
  eventBus.on('sfx:pattern-trigger', ({ mult }) => patternScored(mult));
  eventBus.on('sfx:relic-fire', () => relicTrigger());
  eventBus.on('sfx:score-slam', ({ magnitude }) => scoreSlam(magnitude));

  // Economy
  eventBus.on('gold-changed', ({ added }) => {
    if (added && added > 0) goldCollect();
  });
  eventBus.on('shop-purchase', () => shopBuy());

  // Progression
  eventBus.on('floor-complete', () => floorComplete());
  eventBus.on('player-died', () => death());
  eventBus.on('relic-triggered', () => relicTrigger());
}

// ─── Sound Helpers ───

function now() {
  return ctx ? ctx.currentTime : 0;
}

function osc(type, freq, startTime, duration, gainValue = 0.15) {
  if (!ctx) return null;
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = type;
  o.frequency.value = freq;
  g.gain.setValueAtTime(gainValue, startTime);
  g.gain.exponentialRampToValueAtTime(0.001, startTime + duration);
  o.connect(g);
  g.connect(sfxGain);
  o.start(startTime);
  o.stop(startTime + duration);
  return o;
}

function noise(startTime, duration, gainValue = 0.1) {
  if (!ctx) return null;
  const bufferSize = Math.floor(ctx.sampleRate * duration);
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) {
    data[i] = Math.random() * 2 - 1;
  }
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  const g = ctx.createGain();
  g.gain.setValueAtTime(gainValue, startTime);
  g.gain.exponentialRampToValueAtTime(0.001, startTime + duration);
  src.connect(g);
  g.connect(sfxGain);
  src.start(startTime);
  src.stop(startTime + duration);
  return src;
}

// ─── Sounds ───

function tileClick() {
  if (!ctx) return;
  const t = now();
  osc('sine', 800, t, 0.08, 0.1);
}

function tileReveal() {
  if (!ctx) return;
  const t = now();
  osc('sine', 400, t, 0.05, 0.08);
}

function cascadeTick(index, total) {
  if (!ctx) return;
  const t = now();
  const freq = 300 + index * 20;
  osc('sine', freq, t, 0.03, 0.06);
}

function mineHit() {
  if (!ctx) return;
  const t = now();
  noise(t, 0.2, 0.2);
  osc('sine', 60, t, 0.3, 0.25);
}

function flagPlant() {
  if (!ctx) return;
  const t = now();
  osc('square', 600, t, 0.1, 0.08);
}

function patternScored(mult) {
  if (!ctx) return;
  const t = now();
  const baseFreq = 400 + Math.min(mult, 10) * 40;
  osc('sine', baseFreq, t, 0.15, 0.12);
  osc('sine', baseFreq * 1.25, t + 0.05, 0.15, 0.1);
  osc('sine', baseFreq * 1.5, t + 0.1, 0.15, 0.1);
}

function relicTrigger() {
  if (!ctx) return;
  const t = now();
  // Shimmer: frequency sweep from 2000 to 4000 Hz
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = 'sine';
  o.frequency.setValueAtTime(2000, t);
  o.frequency.linearRampToValueAtTime(4000, t + 0.2);
  g.gain.setValueAtTime(0.08, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + 0.25);
  o.connect(g);
  g.connect(sfxGain);
  o.start(t);
  o.stop(t + 0.25);
}

function scoreSlam(magnitude) {
  if (!ctx) return;
  const t = now();
  const amp = 0.15 + Math.min(magnitude, 1) * 0.15;
  const decay = 0.15 + Math.min(magnitude, 1) * 0.15;
  osc('sine', 80, t, decay, amp);
  if (magnitude > 1000 / 5000) {
    noise(t, decay * 0.8, amp * 0.4);
  }
}

function goldCollect() {
  if (!ctx) return;
  const t = now();
  osc('sine', 1200, t, 0.12, 0.1);
}

function shopBuy() {
  if (!ctx) return;
  const t = now();
  osc('sine', 1500, t, 0.08, 0.1);
  osc('sine', 2000, t + 0.06, 0.08, 0.1);
}

function hpLoss() {
  if (!ctx) return;
  const t = now();
  osc('sine', 100, t, 0.15, 0.15);
}

function floorComplete() {
  if (!ctx) return;
  const t = now();
  // Ascending C-E-G
  osc('sine', 523.25, t, 0.15, 0.12);          // C5
  osc('sine', 659.25, t + 0.1, 0.15, 0.12);    // E5
  osc('sine', 783.99, t + 0.2, 0.2, 0.12);     // G5
}

function death() {
  if (!ctx) return;
  const t = now();
  // Descending C-A-F with longer decay
  osc('sine', 523.25, t, 0.25, 0.15);           // C5
  osc('sine', 440.00, t + 0.2, 0.25, 0.15);    // A4
  osc('sine', 349.23, t + 0.4, 0.35, 0.15);    // F4

  // Add a reverb-like tail with quieter delayed repeats
  osc('sine', 349.23, t + 0.65, 0.3, 0.06);
  osc('sine', 349.23, t + 0.85, 0.3, 0.03);
}

// ─── Volume Controls ───

export function setMasterVolume(v) {
  const clamped = Math.max(0, Math.min(1, v));
  if (masterGain && !muted) {
    masterGain.gain.setValueAtTime(clamped, now());
  }
  saveSettings({ master: clamped });
}

export function setSFXVolume(v) {
  const clamped = Math.max(0, Math.min(1, v));
  if (sfxGain) {
    sfxGain.gain.setValueAtTime(clamped, now());
  }
  saveSettings({ sfx: clamped });
}

export function toggleMute() {
  muted = !muted;
  if (masterGain) {
    const saved = loadSettings();
    masterGain.gain.setValueAtTime(muted ? 0 : saved.master, now());
  }
  return muted;
}

// ─── Persistence ───

function loadSettings() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return { master: parsed.master ?? 0.5, sfx: parsed.sfx ?? 0.7 };
    }
  } catch (_) { /* ignore */ }
  return { master: 0.5, sfx: 0.7 };
}

function saveSettings(overrides = {}) {
  try {
    const current = loadSettings();
    const merged = { ...current, ...overrides };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(merged));
  } catch (_) { /* ignore */ }
}
