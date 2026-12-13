// Lantern Cove — boot, game loop, particles and panel wiring.
//
// world.js decides what happens, scene.js and hud.js paint it, input.js
// turns mouse/touch/keyboard into one context button, sound.js sings.
// This file just conducts.

(function () {
  'use strict';
  const LC = window.LanternCove;
  const { STAGE, WATER } = LC; // config.js
  const { createWorld, tickWorld, buyUpgrade, restartWorld } = LC; // world.js
  const { createInput } = LC; // input.js
  const { playEvent, toggleMute, isMuted } = LC; // sound.js
  const { LAYOUT } = LC; // render.js
  const { drawSky, drawWater, drawDockAndBoat, drawAnglerRodAndLine } = LC; // scene.js
  const {
    drawTopBar, drawQuestBoard, drawMessage, drawPowerMeter, drawTensionGauge,
    drawPhasePrompt, drawTitle, drawCatchCard, drawShop, drawLogbook,
    drawWinScreen, drawFooterHints, drawParticles, drawVignette,
  } = LC; // hud.js
  const { stageShot, SHOT_NAMES } = LC; // shots.js

const params = new URLSearchParams(location.search);
const seed = params.get('seed') ?? '1';
const shot = SHOT_NAMES.includes(params.get('shot')) ? params.get('shot') : null;

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const world = createWorld(seed);
const view = {
  seed,
  time: 0,
  title: !shot,
  shopOpen: false,
  logbookOpen: false,
  muted: false,
  progressOverride: null,
  shot: null,
};
if (shot) stageShot(world, view, shot);

const input = createInput(canvas, STAGE);
const particles = [];
let swallowHold = false; // a press that hit UI must not also cast

function resize() {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = Math.floor(window.innerWidth * dpr);
  canvas.height = Math.floor(window.innerHeight * dpr);
  canvas.style.width = `${window.innerWidth}px`;
  canvas.style.height = `${window.innerHeight}px`;
}
window.addEventListener('resize', resize);
resize();

function inside(point, rect) {
  return point.x >= rect.x && point.x <= rect.x + rect.w
    && point.y >= rect.y && point.y <= rect.y + rect.h;
}

// Returns true when the tap landed on UI and should not reach the rod.
function handleTap(point) {
  if (inside(point, LAYOUT.hudButtons.shop)) {
    view.shopOpen = !view.shopOpen;
    view.logbookOpen = false;
    return true;
  }
  if (inside(point, LAYOUT.hudButtons.logbook)) {
    view.logbookOpen = !view.logbookOpen;
    view.shopOpen = false;
    return true;
  }
  if (view.shopOpen && inside(point, LAYOUT.shopPanel)) {
    const tracks = ['rod', 'bait', 'line'];
    LAYOUT.shopRowY.forEach((rowY, i) => {
      const buyRect = { x: LAYOUT.shopPanel.x + LAYOUT.shopPanel.w - 128, y: rowY + 12, w: 100, h: 44 };
      if (inside(point, buyRect)) tryBuy(tracks[i]);
    });
    return true;
  }
  if (view.logbookOpen && inside(point, LAYOUT.logbookPanel)) return true;
  if (view.shopOpen || view.logbookOpen) {
    view.shopOpen = false;
    view.logbookOpen = false;
    return true;
  }
  return false;
}

function tryBuy(track) {
  const result = buyUpgrade(world, track);
  if (!result.ok && world.phase === 'ready') {
    world.message = { text: 'Not yet…', sub: `That upgrade: ${result.reason}.`, timer: 1.8 };
  }
}

function handleCommands() {
  for (const command of input.drainCommands()) {
    if (command.type === 'tap' && handleTap(command)) swallowHold = true;
    if (command.type === 'buy') tryBuy(command.track);
    if (command.type === 'toggle-shop') {
      view.shopOpen = !view.shopOpen;
      view.logbookOpen = false;
    }
    if (command.type === 'toggle-logbook') {
      view.logbookOpen = !view.logbookOpen;
      view.shopOpen = false;
    }
    if (command.type === 'close-panels') {
      view.shopOpen = false;
      view.logbookOpen = false;
    }
    if (command.type === 'mute') view.muted = toggleMute();
    if (command.type === 'restart' && !shot) {
      restartWorld(world);
      view.title = false;
      view.shopOpen = false;
      view.logbookOpen = false;
    }
  }
}

function spawnParticles(event) {
  const drop = (x, y, n, color, speed = 130) => {
    for (let i = 0; i < n; i++) {
      particles.push({
        x, y,
        vx: (Math.random() - 0.5) * speed * 1.6,
        vy: -Math.random() * speed - 30,
        gravity: 420,
        size: 2 + Math.random() * 3.4,
        color, shape: 'drop',
        life: 0.55 + Math.random() * 0.4, maxLife: 0.95,
      });
    }
  };
  const sparks = (x, y, n, color) => {
    for (let i = 0; i < n; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 40 + Math.random() * 150;
      particles.push({
        x, y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 60,
        gravity: 130,
        size: 2 + Math.random() * 3,
        color, shape: 'spark',
        life: 0.7 + Math.random() * 0.7, maxLife: 1.4,
      });
    }
  };
  switch (event.type) {
    case 'splash':
      drop(event.x, WATER.surfaceY, 22, 'rgba(220, 240, 255, 0.9)');
      particles.push({ x: event.x, y: WATER.surfaceY + 6, vx: 0, vy: 0, gravity: 0, size: 46, color: 'rgba(255,243,217,0.8)', shape: 'ring', life: 0.8, maxLife: 0.8 });
      break;
    case 'nibble':
      drop(event.x, WATER.surfaceY, 5, 'rgba(220, 240, 255, 0.8)', 60);
      break;
    case 'bite':
      drop(event.x, WATER.surfaceY, 16, 'rgba(255, 230, 160, 0.95)', 110);
      break;
    case 'hook':
      drop(world.bobber?.x ?? 700, WATER.surfaceY, 26, 'rgba(220, 240, 255, 0.95)', 170);
      break;
    case 'catch':
      sparks(355, 308, event.rarity === 'Legendary' ? 70 : 38,
        event.rarity === 'Common' ? '#b8c7d9' : event.rarity === 'Rare' ? '#4dc3ff' : event.rarity === 'Epic' ? '#c77dff' : '#ffd166');
      break;
    case 'buy':
      sparks(LAYOUT.shopPanel.x + 170, 300, 22, '#ffd166');
      break;
    case 'snap':
    case 'escape':
      drop(700, WATER.surfaceY, 14, 'rgba(220, 240, 255, 0.8)', 90);
      break;
    case 'win':
      for (let i = 0; i < 5; i++) sparks(240 + i * 200, 300, 30, ['#ffb84d', '#ff6b6b', '#ffd166', '#2ec4b6', '#ff8fab'][i]);
      break;
  }
}

function stepParticles(dt) {
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.life -= dt;
    if (p.life <= 0) {
      particles.splice(i, 1);
      continue;
    }
    p.vy += p.gravity * dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
  }
}

function draw() {
  const scale = Math.min(canvas.width / STAGE.width, canvas.height / STAGE.height);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#0d0a24';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.setTransform(scale, 0, 0, scale,
    (canvas.width - STAGE.width * scale) / 2,
    (canvas.height - STAGE.height * scale) / 2);

  drawSky(ctx, world, view);
  drawWater(ctx, world, view);
  drawDockAndBoat(ctx, world, view);
  drawAnglerRodAndLine(ctx, world, view);
  drawParticles(ctx, particles);
  drawVignette(ctx);

  drawTopBar(ctx, world, view);
  drawQuestBoard(ctx, world, view);
  drawTitle(ctx, world, view);
  drawCatchCard(ctx, world, view);
  drawShop(ctx, world, view);
  drawLogbook(ctx, world, view);
  drawWinScreen(ctx, world, view);
  drawMessage(ctx, world);
  drawPowerMeter(ctx, world);
  drawTensionGauge(ctx, world, view);
  drawPhasePrompt(ctx, world, view);
  drawFooterHints(ctx, world, view);
}

let lastTimestamp = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - lastTimestamp) / 1000);
  lastTimestamp = now;

  if (!shot) {
    view.time += dt;
    handleCommands();
    const snapshot = input.frame();
    if (swallowHold) {
      snapshot.pressed = false;
      snapshot.held = false;
      if (snapshot.released) {
        snapshot.released = false;
        swallowHold = false;
      }
    }
    if (view.title && snapshot.pressed) {
      view.title = false;
      snapshot.pressed = false;
      snapshot.held = false;
      swallowHold = true;
    }
    if ((view.shopOpen || view.logbookOpen) && snapshot.pressed && world.phase === 'ready') {
      view.shopOpen = false;
      view.logbookOpen = false;
      snapshot.pressed = false;
      snapshot.held = false;
      swallowHold = true;
    }
    tickWorld(world, dt, snapshot);
    for (const event of world.events.splice(0)) {
      if (!isMuted()) playEvent(event);
      spawnParticles(event);
    }
    stepParticles(dt);
  }
  draw();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
})();
