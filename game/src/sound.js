// Lantern Cove — every sound is synthesised with WebAudio, no audio files.
// Gentle plucks and splashes to match the dusk; M mutes, and nothing plays
// until the player's first press (browser autoplay rules).
(function () {
  'use strict';
  const LC = (window.LanternCove = window.LanternCove || {});

let context = null;
let muted = false;

function isMuted() {
  return muted;
}

function toggleMute() {
  muted = !muted;
  return muted;
}

function audio() {
  if (muted) return null;
  if (!context) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    context = new AC();
  }
  if (context.state === 'suspended') context.resume();
  return context;
}

function pluck(freq, seconds = 0.35, volume = 0.16, delay = 0, type = 'triangle') {
  const ctx = audio();
  if (!ctx) return;
  const start = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);
  gain.gain.setValueAtTime(volume, start);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + seconds);
  osc.connect(gain).connect(ctx.destination);
  osc.start(start);
  osc.stop(start + seconds + 0.05);
}

function splashNoise(seconds = 0.3, volume = 0.12, delay = 0) {
  const ctx = audio();
  if (!ctx) return;
  const start = ctx.currentTime + delay;
  const frames = Math.floor(ctx.sampleRate * seconds);
  const buffer = ctx.createBuffer(1, frames, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < frames; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / frames);
  const source = ctx.createBufferSource();
  source.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(1400, start);
  filter.frequency.exponentialRampToValueAtTime(300, start + seconds);
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(volume, start);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + seconds);
  source.connect(filter).connect(gain).connect(ctx.destination);
  source.start(start);
}

// Pentatonic ladder for catch fanfares — rarer fish climb higher.
const LADDER = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1318.5];

function playEvent(event) {
  switch (event.type) {
    case 'charge':
      pluck(220, 0.2, 0.05);
      break;
    case 'cast':
      splashNoise(0.18, 0.05);
      pluck(event.perfect ? 880 : 440, 0.25, 0.08);
      break;
    case 'splash':
      splashNoise(0.35, 0.14);
      pluck(196, 0.4, 0.06);
      break;
    case 'nibble':
      pluck(659.25, 0.12, 0.05);
      break;
    case 'bite':
      pluck(1046.5, 0.16, 0.14, 0, 'square');
      pluck(1318.5, 0.2, 0.12, 0.07, 'square');
      break;
    case 'hook':
      splashNoise(0.4, 0.16);
      pluck(392, 0.3, 0.12);
      pluck(523.25, 0.35, 0.12, 0.08);
      break;
    case 'surge':
      splashNoise(0.3, 0.1);
      pluck(164.81, 0.35, 0.1, 0, 'sawtooth');
      break;
    case 'catch': {
      splashNoise(0.45, 0.15);
      const notes = event.rarity === 'Legendary' ? 7 : event.rarity === 'Epic' ? 5 : event.rarity === 'Rare' ? 4 : 3;
      for (let i = 0; i < notes; i++) pluck(LADDER[i], 0.45, 0.14, i * 0.09);
      break;
    }
    case 'buy':
      pluck(783.99, 0.25, 0.12);
      pluck(1046.5, 0.35, 0.12, 0.09);
      break;
    case 'snap':
      pluck(1200, 0.1, 0.12, 0, 'square');
      splashNoise(0.3, 0.1, 0.05);
      break;
    case 'miss':
    case 'scare':
    case 'escape':
      pluck(329.63, 0.4, 0.09);
      pluck(261.63, 0.5, 0.09, 0.14);
      break;
    case 'win':
      for (let i = 0; i < LADDER.length; i++) pluck(LADDER[i], 0.7, 0.15, i * 0.13);
      pluck(1567.98, 1.1, 0.14, LADDER.length * 0.13);
      break;
  }
}

  Object.assign(LC, { isMuted, toggleMute, playEvent });
})();
