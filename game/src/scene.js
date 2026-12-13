// Lantern Cove — the cove itself: dusk sky, lantern strings, reflective
// water with its three labelled zones, the dock, the angler, and the rod
// and line that connect her to whatever is biting.

(function () {
  'use strict';
  const LC = (window.LanternCove = window.LanternCove || {});
  const { STAGE, WATER, ZONES, ANGLER, DOCK, PALETTE, CAST } = LC; // config.js
  const { SPECIES } = LC; // species.js
  const { dayProgress, clamp } = LC; // world.js
  const { sceneryRandom } = LC; // random.js
  const { drawFish, rr, text, lerp, mixColor } = LC; // render.js

// ------------------------------------------------------------------- sky

function drawSky(ctx, world, view) {
  const t = view.progressOverride ?? dayProgress(world);
  const sky = ctx.createLinearGradient(0, 0, 0, WATER.surfaceY);
  sky.addColorStop(0, mixColor('#3b2a6b', '#0d1030', t));
  sky.addColorStop(0.45, mixColor('#8e4a7a', '#2a2358', t));
  sky.addColorStop(0.78, mixColor('#e8734a', '#5a3a72', t));
  sky.addColorStop(1, mixColor('#ffb84d', '#8e5a6b', t));
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, STAGE.width, WATER.surfaceY);

  const rng = sceneryRandom(view.seed, 21);
  ctx.fillStyle = '#fff7e0';
  for (let i = 0; i < 130; i++) {
    const x = rng.range(0, STAGE.width);
    const y = rng.range(0, WATER.surfaceY * 0.72);
    const twinkle = 0.5 + Math.sin(view.time * 2 + i * 1.7) * 0.5;
    ctx.globalAlpha = (0.12 + t * 0.8) * (0.35 + twinkle * 0.65);
    ctx.beginPath();
    ctx.arc(x, y, rng.range(0.7, 1.9), 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // The setting sun sinks as the goal fills; the moon climbs opposite.
  const sunX = 880;
  const sunY = lerp(WATER.surfaceY - 96, WATER.surfaceY + 30, t);
  const sunGlow = ctx.createRadialGradient(sunX, sunY, 8, sunX, sunY, 190);
  sunGlow.addColorStop(0, 'rgba(255, 214, 130, 0.9)');
  sunGlow.addColorStop(0.4, 'rgba(255, 150, 80, 0.35)');
  sunGlow.addColorStop(1, 'rgba(255, 150, 80, 0)');
  ctx.fillStyle = sunGlow;
  ctx.fillRect(sunX - 200, sunY - 200, 400, 400);
  ctx.fillStyle = '#ffd98a';
  ctx.beginPath();
  ctx.arc(sunX, sunY, 42, 0, Math.PI * 2);
  ctx.fill();

  const moonX = 1120;
  const moonY = lerp(150, 84, t);
  ctx.fillStyle = 'rgba(255, 247, 224, 0.95)';
  ctx.beginPath();
  ctx.arc(moonX, moonY, 27, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = mixColor('#6b4479', '#14173c', t);
  ctx.beginPath();
  ctx.arc(moonX + 13, moonY - 6, 23, 0, Math.PI * 2);
  ctx.fill();

  drawHills(ctx, view.seed, 31, WATER.surfaceY - 118, 92, mixColor('#5a3a72', '#1c1a44', t));
  drawPagoda(ctx, 1058, WATER.surfaceY - 128, t);
  drawHills(ctx, view.seed, 47, WATER.surfaceY - 56, 64, mixColor('#3d2a5c', '#121233', t));

  drawLanternString(ctx, -20, 66, 430, 30, 7, view.time);
  drawLanternString(ctx, 430, 30, 900, 74, 8, view.time + 2);
  drawLanternString(ctx, 900, 74, 1310, 26, 7, view.time + 4);
}

function drawHills(ctx, seed, salt, baseY, amp, color) {
  const rng = sceneryRandom(seed, salt);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, WATER.surfaceY);
  let x = 0;
  while (x < STAGE.width) {
    const w = rng.range(140, 300);
    const peak = baseY - rng.range(0, amp);
    ctx.quadraticCurveTo(x + w / 2, peak, x + w, baseY + rng.range(-8, 14));
    x += w;
  }
  ctx.lineTo(STAGE.width, WATER.surfaceY);
  ctx.closePath();
  ctx.fill();
}

function drawPagoda(ctx, x, baseY, nightT) {
  const silhouette = mixColor('#2e2148', '#0b0b26', nightT);
  let w = 74;
  let y = baseY;
  for (let tier = 0; tier < 4; tier++) {
    ctx.fillStyle = silhouette;
    ctx.fillRect(x - w / 2, y - 26, w, 26);
    ctx.beginPath();
    ctx.moveTo(x - w / 2 - 16, y - 24);
    ctx.quadraticCurveTo(x, y - 46, x + w / 2 + 16, y - 24);
    ctx.quadraticCurveTo(x, y - 34, x - w / 2 - 16, y - 24);
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 196, 96, 0.95)';
    ctx.fillRect(x - 5, y - 19, 10, 13);
    y -= 38;
    w *= 0.78;
  }
  ctx.fillStyle = silhouette;
  ctx.fillRect(x - 2, y - 22, 4, 22);
  const glow = ctx.createRadialGradient(x, y - 26, 1, x, y - 26, 26);
  glow.addColorStop(0, 'rgba(255, 209, 102, 0.9)');
  glow.addColorStop(1, 'rgba(255, 209, 102, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(x, y - 26, 26, 0, Math.PI * 2);
  ctx.fill();
}

function drawLanternString(ctx, x1, y1, x2, y2, count, time) {
  const sag = 52;
  const midX = (x1 + x2) / 2;
  const midY = Math.max(y1, y2) + sag * 2;
  ctx.strokeStyle = 'rgba(20, 14, 38, 0.65)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.quadraticCurveTo(midX, midY, x2, y2);
  ctx.stroke();
  const colors = ['#ffb84d', '#ff6b6b', '#ffd166', '#2ec4b6', '#ff8fab'];
  for (let i = 0; i < count; i++) {
    const t = (i + 0.5) / count;
    const x = lerp(lerp(x1, midX, t), lerp(midX, x2, t), t);
    const y = lerp(lerp(y1, midY, t), lerp(midY, y2, t), t);
    const sway = Math.sin(time * 1.6 + i * 1.3) * 3;
    drawPaperLantern(ctx, x + sway, y + 15, 11, colors[i % colors.length], time + i);
  }
}

function drawPaperLantern(ctx, x, y, r, color, time = 0) {
  const flicker = 0.85 + Math.sin(time * 7 + x) * 0.15;
  const glow = ctx.createRadialGradient(x, y, 1, x, y, r * 3.2);
  glow.addColorStop(0, color + 'cc');
  glow.addColorStop(0.4, color + '44');
  glow.addColorStop(1, color + '00');
  ctx.globalAlpha = flicker;
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(x, y, r * 3.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, r * 0.82, r, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(120, 50, 20, 0.55)';
  ctx.lineWidth = 1.2;
  for (const f of [-0.5, 0, 0.5]) {
    ctx.beginPath();
    ctx.ellipse(x, y, Math.abs(r * 0.82 * f) + 1.5, r, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.fillStyle = '#7a3b1e';
  ctx.fillRect(x - r * 0.36, y - r - 3, r * 0.72, 4);
  ctx.fillRect(x - r * 0.36, y + r - 1, r * 0.72, 4);
}

// ----------------------------------------------------------------- water

function drawWater(ctx, world, view) {
  const t = view.progressOverride ?? dayProgress(world);
  const grad = ctx.createLinearGradient(0, WATER.surfaceY, 0, STAGE.height);
  grad.addColorStop(0, mixColor('#7a4a7d', '#232a5e', t));
  grad.addColorStop(0.25, mixColor('#3d4a8a', '#16224f', t));
  grad.addColorStop(1, mixColor('#12204a', '#070d2b', t));
  ctx.fillStyle = grad;
  ctx.fillRect(0, WATER.surfaceY, STAGE.width, STAGE.height - WATER.surfaceY);

  for (const zone of ZONES) {
    ctx.fillStyle = zone.tint;
    ctx.fillRect(zone.fromX, WATER.surfaceY, zone.toX - zone.fromX, STAGE.height - WATER.surfaceY);
  }
  ctx.strokeStyle = 'rgba(255, 243, 217, 0.28)';
  ctx.setLineDash([5, 9]);
  ctx.lineWidth = 2;
  for (const zone of ZONES.slice(1)) {
    ctx.beginPath();
    ctx.moveTo(zone.fromX, WATER.surfaceY + 8);
    ctx.lineTo(zone.fromX, STAGE.height - 26);
    ctx.stroke();
  }
  ctx.setLineDash([]);
  for (const zone of ZONES) {
    // Pill sized to the name; The Deep's label steps left so the moored
    // lantern boat never covers it.
    const labelWidth = zone.name.length * 11 + 44;
    const cx = (zone.fromX + zone.toX) / 2 - (zone.id === 'deep' ? 30 : 0);
    ctx.fillStyle = 'rgba(16, 12, 38, 0.42)';
    rr(ctx, cx - labelWidth / 2, WATER.surfaceY + 12, labelWidth, 30, 15);
    ctx.fill();
    text(ctx, zone.name.toUpperCase(), cx, WATER.surfaceY + 28, 15, PALETTE.parchment, 'center', 800);
  }

  // Sun path and scattered sparkle: shimmering dashes on the surface.
  const rng = sceneryRandom(view.seed, 63);
  for (let i = 0; i < 90; i++) {
    const baseX = rng.range(330, 1260);
    const y = WATER.surfaceY + 8 + Math.pow(rng.next(), 1.6) * 300;
    const nearSun = Math.max(0, 1 - Math.abs(baseX - 880) / 260);
    const wobble = Math.sin(view.time * 2.2 + i * 2.1) * 7;
    const width = rng.range(14, 44);
    const alpha = rng.range(0.08, 0.21);
    ctx.strokeStyle = nearSun > 0.45
      ? `rgba(255, 190, 110, ${0.14 + nearSun * 0.4})`
      : `rgba(170, 210, 255, ${alpha})`;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(baseX + wobble, y);
    ctx.lineTo(baseX + wobble + width, y);
    ctx.stroke();
  }
  // Lantern reflections streaking down from dock and boat.
  for (const lx of [70, 300, 1206]) {
    for (let i = 0; i < 9; i++) {
      const y = WATER.surfaceY + 16 + i * 17;
      const w = 26 - i * 1.8 + Math.sin(view.time * 3 + i) * 5;
      ctx.strokeStyle = `rgba(255, 184, 77, ${0.34 - i * 0.033})`;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(lx - w / 2, y);
      ctx.lineTo(lx + w / 2, y);
      ctx.stroke();
    }
  }

  drawSeabed(ctx, view);
  drawShadowFish(ctx, world, view);

  ctx.strokeStyle = 'rgba(255, 220, 170, 0.5)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (let x = 0; x <= STAGE.width; x += 16) {
    const y = WATER.surfaceY + Math.sin(view.time * 2 + x * 0.02) * 2;
    if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.stroke();
}

function drawSeabed(ctx, view) {
  const rng = sceneryRandom(view.seed, 77);
  ctx.fillStyle = 'rgba(8, 16, 40, 0.55)';
  ctx.beginPath();
  ctx.moveTo(0, STAGE.height);
  for (let x = 0; x <= STAGE.width; x += 80) {
    ctx.quadraticCurveTo(x + 40, STAGE.height - 26 - rng.range(0, 30), x + 80, STAGE.height - 12);
  }
  ctx.lineTo(STAGE.width, STAGE.height);
  ctx.closePath();
  ctx.fill();
  for (let i = 0; i < 26; i++) {
    const x = rng.range(350, 1240);
    const h = rng.range(46, 130);
    const sway = Math.sin(view.time * 1.4 + i * 1.9) * 12;
    ctx.strokeStyle = i % 4 === 0 ? 'rgba(255, 126, 157, 0.4)' : 'rgba(46, 196, 182, 0.34)';
    ctx.lineWidth = rng.range(4, 8);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x, STAGE.height - 8);
    ctx.quadraticCurveTo(x + sway * 0.4, STAGE.height - h * 0.6, x + sway, STAGE.height - h);
    ctx.stroke();
  }
  for (let i = 0; i < 7; i++) {
    const x = 670 + i * 42 + rng.range(-8, 8);
    ctx.strokeStyle = 'rgba(255, 140, 105, 0.5)';
    ctx.lineWidth = 3.5;
    for (let branch = -2; branch <= 2; branch++) {
      ctx.beginPath();
      ctx.moveTo(x, STAGE.height - 14);
      ctx.quadraticCurveTo(x + branch * 9, STAGE.height - 48, x + branch * 17, STAGE.height - 72 + Math.abs(branch) * 6);
      ctx.stroke();
    }
  }
}

function drawShadowFish(ctx, world, view) {
  const rng = sceneryRandom(view.seed, 91);
  for (let i = 0; i < 7; i++) {
    const species = SPECIES[Math.floor(rng.next() * SPECIES.length)];
    const speed = rng.range(9, 22) * (i % 2 ? 1 : -1);
    const startX = rng.range(0, 980);
    const y = rng.range(540, 712) + Math.sin(view.time * 0.9 + i * 2.4) * 9;
    const x = 360 + (((startX + view.time * speed) % 980) + 980) % 980;
    drawFish(ctx, species, x, y, 54 * species.size, {
      flip: speed < 0, silhouette: true, alpha: 0.75, time: view.time, flop: i * 2,
    });
  }
  // The fish about to bite circles the bobber — a bigger shadow, a rarer fish.
  if ((world.phase === 'waiting' || world.phase === 'bite') && world.pending && world.bobber) {
    const circle = Math.sin(view.time * 1.8) * 46;
    drawFish(ctx, world.pending.species, world.bobber.x + circle, WATER.surfaceY + 78,
      88 * world.pending.species.size, {
        flip: Math.cos(view.time * 1.8) < 0, silhouette: true, alpha: 0.9, time: view.time,
      });
  }
}

// ------------------------------------------------------------- dock & co

function drawDockAndBoat(ctx, world, view) {
  // A little lantern boat moored out in the deep.
  const boatX = 1206;
  const boatY = WATER.surfaceY + 42 + Math.sin(view.time * 1.5) * 3;
  ctx.fillStyle = '#2e2148';
  ctx.beginPath();
  ctx.moveTo(boatX - 62, boatY);
  ctx.quadraticCurveTo(boatX, boatY + 30, boatX + 62, boatY);
  ctx.lineTo(boatX + 48, boatY - 12);
  ctx.lineTo(boatX - 48, boatY - 12);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#2e2148';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(boatX, boatY - 10);
  ctx.lineTo(boatX, boatY - 74);
  ctx.stroke();
  drawPaperLantern(ctx, boatX, boatY - 88, 13, '#ffb84d', view.time);

  // Dock: posts into the water, plank deck, warm rim light on the edge.
  ctx.fillStyle = '#241a3d';
  for (const px of [36, 150, 268, 322]) ctx.fillRect(px, DOCK.deckY, 16, 190);
  const deck = ctx.createLinearGradient(0, DOCK.deckY, 0, DOCK.deckY + 26);
  deck.addColorStop(0, '#6b4a35');
  deck.addColorStop(1, '#453023');
  ctx.fillStyle = deck;
  ctx.fillRect(0, DOCK.deckY, DOCK.right, 24);
  ctx.strokeStyle = 'rgba(30, 18, 10, 0.55)';
  ctx.lineWidth = 2;
  for (let x = 8; x < DOCK.right; x += 44) {
    ctx.beginPath();
    ctx.moveTo(x, DOCK.deckY + 2);
    ctx.lineTo(x, DOCK.deckY + 22);
    ctx.stroke();
  }
  ctx.fillStyle = 'rgba(255, 184, 77, 0.5)';
  ctx.fillRect(0, DOCK.deckY, DOCK.right, 3);
  // Rocky shore under the left end.
  ctx.fillStyle = '#1c1638';
  ctx.beginPath();
  ctx.moveTo(0, STAGE.height);
  ctx.lineTo(0, 640);
  ctx.quadraticCurveTo(90, 606, 170, 660);
  ctx.quadraticCurveTo(250, 712, 300, STAGE.height);
  ctx.closePath();
  ctx.fill();

  // Lantern posts at both ends of the dock.
  for (const px of [56, 302]) {
    ctx.strokeStyle = '#241a3d';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(px, DOCK.deckY);
    ctx.lineTo(px, DOCK.deckY - 118);
    ctx.stroke();
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(px, DOCK.deckY - 118);
    ctx.quadraticCurveTo(px + 22, DOCK.deckY - 126, px + 30, DOCK.deckY - 108);
    ctx.stroke();
    drawPaperLantern(ctx, px + 30, DOCK.deckY - 92, 14, px < 100 ? '#ff8fab' : '#ffb84d', view.time + px);
  }

  // Crates, a bucket of bait, a coil of rope: the working dock.
  ctx.fillStyle = '#54402c';
  ctx.fillRect(18, DOCK.deckY - 44, 52, 44);
  ctx.fillRect(30, DOCK.deckY - 80, 40, 36);
  ctx.strokeStyle = 'rgba(20, 12, 6, 0.6)';
  ctx.lineWidth = 2;
  ctx.strokeRect(18, DOCK.deckY - 44, 52, 44);
  ctx.strokeRect(30, DOCK.deckY - 80, 40, 36);
  ctx.beginPath();
  ctx.moveTo(18, DOCK.deckY - 44);
  ctx.lineTo(70, DOCK.deckY);
  ctx.moveTo(70, DOCK.deckY - 44);
  ctx.lineTo(18, DOCK.deckY);
  ctx.stroke();
  ctx.fillStyle = '#7a8a99';
  ctx.beginPath();
  ctx.moveTo(118, DOCK.deckY - 30);
  ctx.lineTo(152, DOCK.deckY - 30);
  ctx.lineTo(147, DOCK.deckY);
  ctx.lineTo(123, DOCK.deckY);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#c9a86a';
  ctx.lineWidth = 4;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.ellipse(282, DOCK.deckY - 5 - i * 5, 24 - i * 5, 7, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Fireflies drifting over the dock and the shallows.
  const rng = sceneryRandom(view.seed, 113);
  for (let i = 0; i < 22; i++) {
    const bx = rng.range(20, 700);
    const by = rng.range(360, 580);
    const x = bx + Math.sin(view.time * 0.7 + i * 2.7) * 26;
    const y = by + Math.cos(view.time * 0.9 + i * 1.9) * 14;
    const glow = 0.35 + 0.65 * Math.abs(Math.sin(view.time * 1.8 + i * 2.2));
    ctx.globalAlpha = glow * 0.8;
    ctx.fillStyle = '#ffe66d';
    ctx.shadowColor = '#ffe66d';
    ctx.shadowBlur = 9;
    ctx.beginPath();
    ctx.arc(x, y, 2.2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.shadowBlur = 0;
  ctx.globalAlpha = 1;
}

// ------------------------------------------------------- angler, rod, line

// Where the rod tip ends up, given how hard the line is pulling. Shared by
// the angler's arms, the rod curve and the line so they always agree.
function rodTipFor(world, view) {
  const hand = { x: ANGLER.handX, y: ANGLER.handY };
  let tip = { x: hand.x + 168, y: hand.y - 128 };
  if (world.phase === 'charging') {
    const pull = Math.sin(world.power * Math.PI) * 34;
    tip = { x: tip.x - pull * 0.7, y: tip.y - pull };
  } else if (world.phase === 'casting' && world.cast) {
    const swing = Math.sin(world.cast.t * Math.PI);
    tip = { x: tip.x + swing * 46, y: tip.y + swing * 40 };
  } else if (world.phase === 'reeling' && world.hooked) {
    const bend = clamp(world.hooked.tension / 110, 0, 1.15);
    tip = { x: tip.x + bend * 58, y: tip.y + bend * 74 };
  } else if (world.phase === 'bite') {
    tip = { x: tip.x + 14, y: tip.y + 30 };
  }
  tip.y += Math.sin(view.time * 1.7) * 2.5;
  return tip;
}

// The point the line runs to: bobber, flying lure, or the hooked fish.
function lineTargetFor(world, view) {
  if (world.phase === 'casting' && world.cast) {
    const tip = rodTipFor(world, view);
    const t = world.cast.t;
    const x = lerp(tip.x, world.cast.landX, t);
    const y = lerp(tip.y, WATER.surfaceY, t) - Math.sin(t * Math.PI) * 150;
    return { x, y, flying: true };
  }
  if (world.phase === 'reeling' && world.hooked) return hookedFishPosition(world, view);
  if (world.bobber) {
    const dip = world.phase === 'bite' ? 9 : (world.wait?.nibbleFlash > 0 ? 5 : 0);
    return {
      x: world.bobber.x,
      y: WATER.surfaceY + Math.sin(view.time * 2.6) * 3 + dip,
      flying: false,
    };
  }
  const tip = rodTipFor(world, view);
  return { x: tip.x + 6, y: tip.y + 44 + Math.sin(view.time * 2) * 4, flying: false };
}

function hookedFishPosition(world, view) {
  const fish = world.hooked;
  const x = 408 + fish.distance * 640;
  const thrash = Math.sin(fish.thrash) * 13;
  const y = WATER.surfaceY + 16 + Math.abs(Math.sin(fish.thrash * 0.7)) * 20;
  return { x, y, thrash, flying: false };
}

function drawAnglerRodAndLine(ctx, world, view) {
  const tip = rodTipFor(world, view);
  const target = lineTargetFor(world, view);
  const hand = { x: ANGLER.handX, y: ANGLER.handY };

  // Line first (behind the rod tip guides, over the water).
  const sag = world.phase === 'reeling' ? 8 : 46;
  ctx.strokeStyle = 'rgba(255, 247, 224, 0.85)';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(tip.x, tip.y);
  ctx.quadraticCurveTo((tip.x + target.x) / 2, Math.max(tip.y, target.y) + sag, target.x, target.y);
  ctx.stroke();

  drawAngler(ctx, world, view, hand);

  // Rod: a tapered curve from grip to tip, bending toward the pull.
  const bendX = lerp(hand.x, tip.x, 0.55) + (world.phase === 'reeling' ? 26 : 4);
  const bendY = lerp(hand.y, tip.y, 0.55) - 22;
  ctx.strokeStyle = '#3a2a1c';
  ctx.lineCap = 'round';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(hand.x - 34, hand.y + 22);
  ctx.quadraticCurveTo(hand.x, hand.y, lerp(hand.x, bendX, 0.6), lerp(hand.y, bendY, 0.6));
  ctx.stroke();
  ctx.strokeStyle = '#6b4a35';
  ctx.lineWidth = 3.4;
  ctx.beginPath();
  ctx.moveTo(lerp(hand.x, bendX, 0.45), lerp(hand.y, bendY, 0.45));
  ctx.quadraticCurveTo(bendX, bendY, tip.x, tip.y);
  ctx.stroke();
  // Reel and guides.
  ctx.fillStyle = '#c9a86a';
  ctx.beginPath();
  ctx.arc(hand.x + 4, hand.y + 14, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#7a5c2e';
  ctx.beginPath();
  ctx.arc(hand.x + 4, hand.y + 14, 4.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 209, 102, 0.9)';
  ctx.lineWidth = 2;
  for (const f of [0.45, 0.68, 0.86, 1]) {
    const gx = lerp(lerp(hand.x, bendX, f), lerp(bendX, tip.x, f), f);
    const gy = lerp(lerp(hand.y, bendY, f), lerp(bendY, tip.y, f), f);
    ctx.beginPath();
    ctx.arc(gx, gy + 4, 4, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Whatever is on the end of the line.
  if (target.flying) {
    drawBobber(ctx, target.x, target.y, view.time);
  } else if (world.phase === 'reeling' && world.hooked) {
    drawHookedFish(ctx, world, view, target);
  } else if (world.bobber) {
    drawBobber(ctx, target.x, target.y, view.time);
    drawBobberRings(ctx, world, view, target);
    if (world.phase === 'bite') drawBiteMark(ctx, target.x, target.y - 58, view.time);
  } else {
    drawBobber(ctx, target.x, target.y, view.time);
  }

  // Aim flag while deciding where to cast.
  if (world.phase === 'ready' || world.phase === 'charging') {
    const fraction = clamp(0.08 + 0.74 * 0.84 + world.aim, 0.02, 1);
    const ax = WATER.castMinX + fraction * (WATER.castMaxX - WATER.castMinX);
    ctx.strokeStyle = 'rgba(255, 209, 102, 0.75)';
    ctx.setLineDash([4, 7]);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(ax, WATER.surfaceY + 6);
    ctx.lineTo(ax, WATER.surfaceY + 64);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = PALETTE.lantern;
    ctx.beginPath();
    ctx.moveTo(ax, WATER.surfaceY + 6);
    ctx.lineTo(ax + 26, WATER.surfaceY + 15);
    ctx.lineTo(ax, WATER.surfaceY + 24);
    ctx.closePath();
    ctx.fill();
  }
}

function drawAngler(ctx, world, view, hand) {
  const lean = world.phase === 'reeling' && world.hooked
    ? clamp(world.hooked.tension / 130, 0, 0.8) * -7
    : Math.sin(view.time * 1.4) * 1.6;
  const x = ANGLER.x + lean;
  const deckY = ANGLER.deckY;
  ctx.lineCap = 'round';

  // Legs and boots.
  ctx.strokeStyle = '#2e3a5c';
  ctx.lineWidth = 15;
  ctx.beginPath();
  ctx.moveTo(x - 4, deckY - 74);
  ctx.lineTo(x - 16, deckY - 8);
  ctx.moveTo(x + 10, deckY - 74);
  ctx.lineTo(x + 24, deckY - 8);
  ctx.stroke();
  ctx.fillStyle = '#241a2e';
  rr(ctx, x - 30, deckY - 14, 30, 13, 5);
  ctx.fill();
  rr(ctx, x + 12, deckY - 14, 32, 13, 5);
  ctx.fill();

  // Coat with a lantern-lit rim, scarf streaming in the evening breeze.
  const coat = ctx.createLinearGradient(x - 30, deckY - 170, x + 36, deckY - 60);
  coat.addColorStop(0, '#c94f4f');
  coat.addColorStop(1, '#8e3238');
  ctx.fillStyle = coat;
  ctx.beginPath();
  ctx.moveTo(x - 26, deckY - 66);
  ctx.quadraticCurveTo(x - 34, deckY - 138, x - 12, deckY - 162);
  ctx.quadraticCurveTo(x + 16, deckY - 172, x + 28, deckY - 148);
  ctx.quadraticCurveTo(x + 34, deckY - 104, x + 26, deckY - 66);
  ctx.quadraticCurveTo(x, deckY - 56, x - 26, deckY - 66);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 184, 77, 0.75)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x + 27, deckY - 146);
  ctx.quadraticCurveTo(x + 33, deckY - 104, x + 25, deckY - 68);
  ctx.stroke();
  ctx.fillStyle = '#ffd166';
  ctx.beginPath();
  ctx.arc(x + 8, deckY - 122, 4, 0, Math.PI * 2);
  ctx.arc(x + 9, deckY - 100, 4, 0, Math.PI * 2);
  ctx.arc(x + 9, deckY - 78, 4, 0, Math.PI * 2);
  ctx.fill();

  // Scarf.
  const flutter = Math.sin(view.time * 3.1) * 6;
  ctx.fillStyle = '#2ec4b6';
  ctx.beginPath();
  ctx.moveTo(x - 8, deckY - 158);
  ctx.quadraticCurveTo(x - 52, deckY - 150 + flutter, x - 66, deckY - 122 + flutter);
  ctx.quadraticCurveTo(x - 40, deckY - 128, x - 4, deckY - 140);
  ctx.closePath();
  ctx.fill();
  rr(ctx, x - 14, deckY - 168, 36, 15, 7);
  ctx.fill();

  // Head, hair bun, festival hat.
  ctx.fillStyle = '#f2c49b';
  ctx.beginPath();
  ctx.arc(x + 6, deckY - 186, 21, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#3a2430';
  ctx.beginPath();
  ctx.arc(x - 6, deckY - 198, 15, Math.PI * 0.7, Math.PI * 1.95);
  ctx.quadraticCurveTo(x + 16, deckY - 214, x + 24, deckY - 192);
  ctx.quadraticCurveTo(x + 8, deckY - 200, x - 6, deckY - 198);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(x - 14, deckY - 208, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffb84d';
  ctx.beginPath();
  ctx.ellipse(x + 6, deckY - 204, 34, 8, -0.06, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ff8a3d';
  ctx.beginPath();
  ctx.ellipse(x + 6, deckY - 210, 19, 11, 0, Math.PI, Math.PI * 2);
  ctx.fill();
  // Eye and a determined smile, watching the bobber.
  ctx.fillStyle = '#241a2e';
  ctx.beginPath();
  ctx.arc(x + 17, deckY - 186, 2.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#8e4a3a';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.arc(x + 16, deckY - 176, 6, 0.25, 1.7);
  ctx.stroke();
  ctx.fillStyle = 'rgba(255, 126, 157, 0.55)';
  ctx.beginPath();
  ctx.arc(x + 21, deckY - 178, 5, 0, Math.PI * 2);
  ctx.fill();

  // Arms reaching to the rod grip.
  ctx.strokeStyle = '#a83f42';
  ctx.lineWidth = 13;
  ctx.beginPath();
  ctx.moveTo(x + 18, deckY - 146);
  ctx.quadraticCurveTo(x + 46, deckY - 124, hand.x - 16, hand.y + 8);
  ctx.stroke();
  ctx.strokeStyle = '#c94f4f';
  ctx.beginPath();
  ctx.moveTo(x + 14, deckY - 152);
  ctx.quadraticCurveTo(x + 44, deckY - 140, hand.x + 2, hand.y - 2);
  ctx.stroke();
  ctx.fillStyle = '#f2c49b';
  ctx.beginPath();
  ctx.arc(hand.x + 2, hand.y - 2, 8, 0, Math.PI * 2);
  ctx.arc(hand.x - 16, hand.y + 8, 7.5, 0, Math.PI * 2);
  ctx.fill();
}

function drawBobber(ctx, x, y, time) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(Math.sin(time * 3) * 0.14);
  ctx.fillStyle = '#fff3d9';
  ctx.beginPath();
  ctx.arc(0, 0, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ff5252';
  ctx.beginPath();
  ctx.arc(0, 0, 10, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(-10, -2.5, 20, 5);
  ctx.strokeStyle = 'rgba(29, 20, 48, 0.5)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(0, 0, 10, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#ffd166';
  ctx.beginPath();
  ctx.arc(0, -13, 3.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawBobberRings(ctx, world, view, target) {
  const excited = world.phase === 'bite' || (world.wait && world.wait.nibbleFlash > 0);
  const rings = excited ? 4 : 3;
  for (let i = 0; i < rings; i++) {
    const phase = (view.time * (excited ? 1.5 : 0.55) + i / rings) % 1;
    ctx.strokeStyle = `rgba(255, 243, 217, ${0.5 * (1 - phase)})`;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.ellipse(target.x, WATER.surfaceY + 6, 14 + phase * (excited ? 74 : 46), 4 + phase * 13, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
}

function drawBiteMark(ctx, x, y, time) {
  const bounce = Math.abs(Math.sin(time * 9)) * 9;
  ctx.save();
  ctx.translate(x, y - bounce);
  ctx.fillStyle = '#ffd166';
  ctx.strokeStyle = '#b85c1e';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(0, 0, 27, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-8, 22);
  ctx.lineTo(4, 42);
  ctx.lineTo(12, 20);
  ctx.closePath();
  ctx.fill();
  text(ctx, '!', 0, 2, 42, '#7a2e0e', 'center', 900);
  ctx.restore();
}

function drawHookedFish(ctx, world, view, target) {
  const fish = world.hooked;
  const length = 118 * fish.species.size;
  // Splash crown where it breaks the surface.
  const rng = sceneryRandom(view.seed, Math.floor(view.time * 9) + 5);
  ctx.fillStyle = 'rgba(230, 244, 255, 0.85)';
  for (let i = 0; i < 16; i++) {
    const dx = rng.range(-length * 0.45, length * 0.45);
    const dy = -Math.abs(rng.range(0, 42)) - Math.abs(Math.sin(fish.thrash)) * 16;
    ctx.beginPath();
    ctx.arc(target.x + dx, WATER.surfaceY + 4 + dy * 0.5, rng.range(2, 5.5), 0, Math.PI * 2);
    ctx.fill();
  }
  for (let i = 0; i < 3; i++) {
    const phase = (view.time * 1.6 + i / 3) % 1;
    ctx.strokeStyle = `rgba(255, 243, 217, ${0.55 * (1 - phase)})`;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(target.x, WATER.surfaceY + 8, 26 + phase * 96, 6 + phase * 17, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  drawFish(ctx, fish.species, target.x, target.y, length, {
    angle: Math.sin(fish.thrash) * 0.42 - 0.12,
    flip: true,
    time: view.time,
    flop: fish.thrash,
  });
}

  Object.assign(LC, {
    drawSky, drawPaperLantern, drawWater, drawDockAndBoat,
    rodTipFor, lineTargetFor, hookedFishPosition, drawAnglerRodAndLine,
  });
})();
