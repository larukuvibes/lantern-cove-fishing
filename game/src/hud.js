// Lantern Cove — heads-up display and panels: the coin purse and goal
// ribbon, quest board, cast power meter, line-tension gauge, catch card,
// tackle shop, species logbook and the Festival Day win screen.

(function () {
  'use strict';
  const LC = (window.LanternCove = window.LanternCove || {});
  const { STAGE, PALETTE, RARITY_STYLE, CAST } = LC; // config.js
  const { SPECIES, SHOP_TRACKS } = LC; // species.js
  const { gearStats, logbookCount, nextTierOf, clamp } = LC; // world.js
  const { drawFish, rr, text, LAYOUT, FONT } = LC; // render.js
  const { drawPaperLantern } = LC; // scene.js

function panel(ctx, x, y, w, h, r = 18) {
  ctx.fillStyle = PALETTE.panel;
  rr(ctx, x, y, w, h, r);
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 2;
  ctx.stroke();
}

function coinIcon(ctx, x, y, r = 11) {
  ctx.fillStyle = '#ffd166';
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#b8860b';
  ctx.lineWidth = 2;
  ctx.stroke();
  text(ctx, 'c', x, y + 1, r * 1.15, '#8a5a00', 'center', 900);
}

function drawTopBar(ctx, world, view) {
  ctx.fillStyle = 'rgba(16, 12, 38, 0.72)';
  ctx.fillRect(0, 0, STAGE.width, 64);
  ctx.fillStyle = 'rgba(255, 184, 77, 0.45)';
  ctx.fillRect(0, 64, STAGE.width, 2);

  drawPaperLantern(ctx, 34, 32, 13, '#ffb84d', view.time);
  text(ctx, 'LANTERN COVE', 58, 26, 21, PALETTE.parchment, 'left', 900);
  text(ctx, 'Festival Day fishing', 59, 48, 13, PALETTE.parchmentDim, 'left', 600);

  coinIcon(ctx, 292, 32, 13);
  text(ctx, `${world.coins}`, 314, 32, 24, '#ffd166', 'left', 900);
  text(ctx, 'coins', 314 + String(world.coins).length * 15 + 6, 34, 13, PALETTE.parchmentDim, 'left', 600);

  text(ctx, `Fish caught  ${world.catches}`, 470, 26, 16, PALETTE.parchment, 'left', 800);
  text(ctx, `Logbook  ${logbookCount(world)} / ${SPECIES.length} species`, 470, 48, 14, PALETTE.parchmentDim, 'left', 700);

  // Festival goal ribbon: logbook completion or the coin target.
  const gx = 700;
  const gw = 286;
  text(ctx, `Goal: ${SPECIES.length} species or ${world.coinGoal} coins`, gx, 20, 12.5, PALETTE.parchmentDim, 'left', 700);
  ctx.fillStyle = 'rgba(255, 243, 217, 0.18)';
  rr(ctx, gx, 32, gw, 14, 7);
  ctx.fill();
  const progress = clamp(Math.max(logbookCount(world) / SPECIES.length, world.coinsEarned / world.coinGoal), 0, 1);
  const grad = ctx.createLinearGradient(gx, 0, gx + gw, 0);
  grad.addColorStop(0, '#ff8a3d');
  grad.addColorStop(1, '#ffd166');
  ctx.fillStyle = grad;
  if (progress > 0.01) {
    rr(ctx, gx, 32, Math.max(14, gw * progress), 14, 7);
    ctx.fill();
  }
  text(ctx, `${world.coinsEarned} earned`, gx + gw, 20, 12.5, '#ffd166', 'right', 800);

  drawHudButton(ctx, LAYOUT.hudButtons.shop, view.shopOpen ? 'Shop ✓' : 'Shop [B]', view.shopOpen);
  drawHudButton(ctx, LAYOUT.hudButtons.logbook, view.logbookOpen ? 'Log ✓' : 'Logbook [L]', view.logbookOpen);
}

function drawHudButton(ctx, rect, label, active) {
  ctx.fillStyle = active ? 'rgba(255, 184, 77, 0.9)' : 'rgba(255, 243, 217, 0.14)';
  rr(ctx, rect.x, rect.y, rect.w, rect.h, 12);
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 1.6;
  ctx.stroke();
  text(ctx, label, rect.x + rect.w / 2, rect.y + rect.h / 2 + 1, 15,
    active ? '#3a2408' : PALETTE.parchment, 'center', 800);
}

function drawQuestBoard(ctx, world, view) {
  if (view.title || view.logbookOpen) return;
  if (world.phase === 'caught' || world.phase === 'win') return; // card owns the left side
  const x = 18;
  const y = 80;
  panel(ctx, x, y, 300, 128, 14);
  text(ctx, 'QUEST BOARD', x + 16, y + 22, 13, PALETTE.lantern, 'left', 900);
  world.quests.forEach((quest, i) => {
    const qy = y + 48 + i * 27;
    text(ctx, quest.text, x + 16, qy, 14.5, PALETTE.parchment, 'left', 700);
    text(ctx, `${quest.progress}/${quest.need}  +${quest.bonus}c`, x + 284, qy, 14, '#ffd166', 'right', 800);
  });
}

function drawMessage(ctx, world) {
  if (!world.message) return;
  const alpha = clamp(world.message.timer / 0.5, 0, 1);
  ctx.save();
  ctx.globalAlpha = alpha;
  const w = Math.max(340, world.message.text.length * 17 + 60);
  panel(ctx, STAGE.width / 2 - w / 2, 82, w, world.message.sub ? 76 : 54, 16);
  text(ctx, world.message.text, STAGE.width / 2, 108, 27, PALETTE.parchment, 'center', 900);
  if (world.message.sub) {
    text(ctx, world.message.sub, STAGE.width / 2, 138, 15, PALETTE.parchmentDim, 'center', 600);
  }
  ctx.restore();
}

// ------------------------------------------------------------ meters

function drawPowerMeter(ctx, world) {
  if (world.phase !== 'ready' && world.phase !== 'charging') return;
  const x = 440;
  const y = 724;
  const w = 400;
  panel(ctx, x - 18, y - 34, w + 36, 76, 16);
  text(ctx, world.phase === 'charging' ? 'Release in the gold to cast!' : 'Hold SPACE / press & hold to charge your cast',
    x + w / 2, y - 14, 16, PALETTE.parchment, 'center', 800);
  ctx.fillStyle = 'rgba(255, 243, 217, 0.16)';
  rr(ctx, x, y + 2, w, 20, 10);
  ctx.fill();
  // Sweet spot band.
  ctx.fillStyle = 'rgba(46, 196, 182, 0.75)';
  rr(ctx, x + w * CAST.sweetSpot[0], y + 2, w * (CAST.sweetSpot[1] - CAST.sweetSpot[0]), 20, 8);
  ctx.fill();
  text(ctx, 'PERFECT', x + w * (CAST.sweetSpot[0] + CAST.sweetSpot[1]) / 2, y + 13, 11, '#07332e', 'center', 900);
  if (world.phase === 'charging') {
    const grad = ctx.createLinearGradient(x, 0, x + w, 0);
    grad.addColorStop(0, '#2ec4b6');
    grad.addColorStop(0.65, '#ffd166');
    grad.addColorStop(1, '#ff6b6b');
    ctx.fillStyle = grad;
    rr(ctx, x, y + 2, Math.max(12, w * world.power), 20, 10);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.fillRect(x + w * world.power - 2, y - 2, 4, 28);
  }
  text(ctx, 'shallows', x + 4, y + 34, 12, PALETTE.parchmentDim, 'left', 700);
  text(ctx, 'reef', x + w / 2, y + 34, 12, PALETTE.parchmentDim, 'center', 700);
  text(ctx, 'the deep', x + w - 4, y + 34, 12, PALETTE.parchmentDim, 'right', 700);
}

function drawTensionGauge(ctx, world, view) {
  if (world.phase !== 'reeling' || !world.hooked) return;
  const fish = world.hooked;
  const stats = gearStats(world);
  const x = 400;
  const y = 700;
  const w = 480;
  panel(ctx, x - 20, y - 52, w + 40, 118, 16);
  const surging = fish.surgeLeft > 0;
  text(ctx, surging ? 'SURGE! Let go!' : 'Hold to reel · keep the needle in the green',
    x + w / 2, y - 30, 17, surging ? '#ff8a8a' : PALETTE.parchment, 'center', 900);

  const scale = (v) => x + (clamp(v, 0, stats.snapAt + 12) / (stats.snapAt + 12)) * w;
  // Track zones: slack grey, green band, amber, snap red.
  ctx.fillStyle = 'rgba(184, 199, 217, 0.35)';
  rr(ctx, x, y, scale(stats.greenLow) - x, 22, 9);
  ctx.fill();
  ctx.fillStyle = '#37d67a';
  ctx.fillRect(scale(stats.greenLow), y, scale(stats.greenHigh) - scale(stats.greenLow), 22);
  ctx.fillStyle = '#ffb84d';
  ctx.fillRect(scale(stats.greenHigh), y, scale(stats.snapAt) - scale(stats.greenHigh), 22);
  ctx.fillStyle = '#ff5252';
  rr(ctx, scale(stats.snapAt), y, x + w - scale(stats.snapAt), 22, 9);
  ctx.fill();
  text(ctx, 'SLACK', (x + scale(stats.greenLow)) / 2, y + 12, 11, '#1d1430', 'center', 900);
  text(ctx, 'GREEN', (scale(stats.greenLow) + scale(stats.greenHigh)) / 2, y + 12, 12, '#07332e', 'center', 900);
  text(ctx, 'SNAP!', (scale(stats.snapAt) + x + w) / 2, y + 12, 11, '#fff', 'center', 900);
  // Needle.
  const nx = scale(fish.tension);
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.moveTo(nx, y - 8);
  ctx.lineTo(nx - 8, y - 20);
  ctx.lineTo(nx + 8, y - 20);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(nx - 2, y - 6, 4, 34);

  // Fish stamina and distance-to-net.
  text(ctx, `${fish.species.name} stamina`, x, y + 42, 13, PALETTE.parchmentDim, 'left', 700);
  ctx.fillStyle = 'rgba(255, 243, 217, 0.16)';
  rr(ctx, x + 168, y + 34, 150, 13, 6);
  ctx.fill();
  ctx.fillStyle = '#c77dff';
  const staminaFrac = clamp(fish.stamina / fish.maxStamina, 0, 1);
  if (staminaFrac > 0.01) {
    rr(ctx, x + 168, y + 34, Math.max(10, 150 * staminaFrac), 13, 6);
    ctx.fill();
  }
  text(ctx, fish.stamina <= 0 ? 'TIRED!' : '', x + 326, y + 42, 13, '#ffd166', 'left', 900);
  text(ctx, `to net ${Math.max(0, Math.round(fish.distance * 24))} m`, x + w, y + 42, 14, PALETTE.parchment, 'right', 800);
}

function drawPhasePrompt(ctx, world, view) {
  if (view.title) return; // the title screen carries its own prompt
  const cx = STAGE.width / 2;
  if (world.phase === 'waiting') {
    const nibbling = world.wait && world.wait.nibbleFlash > 0;
    panel(ctx, cx - 210, 716, 420, 52, 16);
    text(ctx, nibbling ? 'Nibble… wait for the real bite!' : 'Watch the bobber… strike on the “!”',
      cx, 743, 17, nibbling ? '#ffd166' : PALETTE.parchment, 'center', 800);
  } else if (world.phase === 'bite') {
    const pulse = 1 + Math.sin(view.time * 16) * 0.06;
    ctx.save();
    ctx.translate(cx, 742);
    ctx.scale(pulse, pulse);
    ctx.fillStyle = '#ffd166';
    rr(ctx, -150, -27, 300, 54, 16);
    ctx.fill();
    text(ctx, 'STRIKE! Press now!', 0, 1, 24, '#7a2e0e', 'center', 900);
    ctx.restore();
  } else if (world.phase === 'casting') {
    panel(ctx, cx - 130, 716, 260, 52, 16);
    text(ctx, 'Cast away…', cx, 743, 18, PALETTE.parchment, 'center', 800);
  }
}

// ------------------------------------------------------------ overlays

function drawTitle(ctx, world, view) {
  if (!view.title) return;
  const cx = STAGE.width / 2;
  ctx.save();
  ctx.shadowColor = 'rgba(10, 6, 30, 0.75)';
  ctx.shadowBlur = 18;
  text(ctx, 'LANTERN COVE', cx, 148, 84, '#fff3d9', 'center', 900);
  ctx.shadowBlur = 0;
  text(ctx, 'one festival day · twelve fish · a cove full of lanterns', cx, 198, 21, '#ffd9a0', 'center', 700);
  ctx.restore();

  const chips = [
    ['HOLD & RELEASE', 'charge the cast, land in a zone'],
    ['STRIKE ON “!”', 'too early or late and it escapes'],
    ['HOLD / LET GO', 'keep line tension in the green'],
    ['SHOP & LOGBOOK', 'better tackle, rarer fish [B] [L]'],
  ];
  chips.forEach(([head, sub], i) => {
    const x = 150 + i * 252;
    panel(ctx, x, 232, 238, 66, 14);
    text(ctx, head, x + 119, 252, 16, PALETTE.lantern, 'center', 900);
    text(ctx, sub, x + 119, 276, 13.5, PALETTE.parchment, 'center', 600);
  });

  const pulse = 0.75 + Math.sin(view.time * 3.4) * 0.25;
  ctx.save();
  ctx.globalAlpha = pulse;
  text(ctx, 'Press SPACE or tap to start fishing', cx, 340, 24, '#ffffff', 'center', 900);
  ctx.restore();
  text(ctx, `Goal: complete the ${SPECIES.length}-species logbook or earn ${world.coinGoal} coins before the lanterns fade`,
    cx, 374, 16, '#ffe9c4', 'center', 700);
}

function drawCatchCard(ctx, world, view) {
  if (world.phase !== 'caught' || !world.lastCatch) return;
  const caught = world.lastCatch;
  const species = caught.species;
  const style = RARITY_STYLE[species.rarity];
  const x = 120;
  const y = 150;
  const w = 470;
  const h = 430;
  ctx.save();
  ctx.shadowColor = style.glow;
  ctx.shadowBlur = 34;
  panel(ctx, x, y, w, h, 22);
  ctx.shadowBlur = 0;
  ctx.strokeStyle = style.color;
  ctx.lineWidth = 3;
  rr(ctx, x, y, w, h, 22);
  ctx.stroke();

  text(ctx, 'CAUGHT!', x + w / 2, y + 38, 30, PALETTE.parchment, 'center', 900);
  if (caught.isNew) {
    ctx.fillStyle = '#ffd166';
    rr(ctx, x + w - 128, y + 18, 104, 36, 18);
    ctx.fill();
    text(ctx, '★ NEW! ★', x + w - 76, y + 37, 17, '#7a2e0e', 'center', 900);
  }
  // The fish itself, big and proud, over a soft rarity glow.
  const glow = ctx.createRadialGradient(x + w / 2, y + 158, 10, x + w / 2, y + 158, 190);
  glow.addColorStop(0, style.glow);
  glow.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(x + 20, y + 56, w - 40, 210);
  drawFish(ctx, species, x + w / 2, y + 158, 250 * Math.min(1.25, species.size), {
    angle: Math.sin(view.time * 2.2) * 0.07, time: view.time, flop: view.time * 2,
  });

  text(ctx, species.name, x + w / 2, y + 272, 34, '#ffffff', 'center', 900);
  text(ctx, `${'★'.repeat(style.stars)} ${species.rarity} · ${caught.weightKg.toFixed(1)} kg · ${caught.zone.name}`,
    x + w / 2, y + 306, 17, style.color, 'center', 800);
  text(ctx, species.blurb, x + w / 2, y + 334, 14.5, PALETTE.parchmentDim, 'center', 600);

  const coinLabel = `+${caught.coins} coins${caught.perfectBonus ? ' (perfect cast +10)' : ''}`;
  ctx.font = `900 21px ${FONT}`;
  const coinLabelWidth = ctx.measureText(coinLabel).width;
  coinIcon(ctx, x + w / 2 - coinLabelWidth / 2 - 24, y + 372, 14);
  text(ctx, coinLabel, x + w / 2 - coinLabelWidth / 2, y + 372, 21, '#ffd166', 'left', 900);
  text(ctx, `Catch #${world.catches} · Logbook ${caught.logbookNow}/${SPECIES.length}`,
    x + w / 2, y + 402, 15, PALETTE.parchment, 'center', 700);
  ctx.restore();

  if (caught.questsDone.length) {
    const qy = y + h + 14;
    panel(ctx, x, qy, w, 34 + caught.questsDone.length * 26, 14);
    caught.questsDone.forEach((quest, i) => {
      text(ctx, `Quest done: ${quest.text}`, x + 18, qy + 24 + i * 26, 15, PALETTE.parchment, 'left', 700);
      text(ctx, `+${quest.bonus}c`, x + w - 18, qy + 24 + i * 26, 15, '#ffd166', 'right', 900);
    });
  }
  const pulse = 0.7 + Math.sin(view.time * 3.4) * 0.3;
  ctx.save();
  ctx.globalAlpha = pulse;
  text(ctx, 'Press SPACE / tap to cast again', x + w / 2, y + h + (caught.questsDone.length ? 118 : 34),
    17, '#ffffff', 'center', 800);
  ctx.restore();
}

function drawShop(ctx, world, view) {
  if (!view.shopOpen) return;
  const { x, y, w, h } = LAYOUT.shopPanel;
  panel(ctx, x, y, w, h, 20);
  text(ctx, 'TACKLE SHOP', x + 20, y + 34, 24, PALETTE.parchment, 'left', 900);
  coinIcon(ctx, x + w - 108, y + 34, 12);
  text(ctx, `${world.coins}`, x + w - 88, y + 34, 22, '#ffd166', 'left', 900);
  text(ctx, 'Buy between casts · keys 1 / 2 / 3', x + 20, y + 64, 13.5, PALETTE.parchmentDim, 'left', 600);

  SHOP_TRACKS.forEach((track, i) => {
    const rowY = LAYOUT.shopRowY[i];
    const tierIndex = world.gear[track.id];
    const current = track.tiers[tierIndex];
    const next = nextTierOf(world, track.id);
    ctx.fillStyle = 'rgba(255, 243, 217, 0.07)';
    rr(ctx, x + 14, rowY - 44, w - 28, LAYOUT.shopRowH - 10, 14);
    ctx.fill();
    text(ctx, `${track.name.toUpperCase()}`, x + 28, rowY - 24, 13, PALETTE.lantern, 'left', 900);
    // Tier pips.
    for (let pip = 0; pip < track.tiers.length; pip++) {
      ctx.fillStyle = pip <= tierIndex ? '#ffd166' : 'rgba(255,243,217,0.22)';
      ctx.beginPath();
      ctx.arc(x + w - 96 + pip * 20, rowY - 24, 6, 0, Math.PI * 2);
      ctx.fill();
    }
    text(ctx, current.name, x + 28, rowY + 2, 19, '#ffffff', 'left', 800);
    if (next) {
      text(ctx, `Next: ${next.name}`, x + 28, rowY + 28, 14.5, PALETTE.parchment, 'left', 700);
      text(ctx, next.blurb, x + 28, rowY + 50, 13, PALETTE.parchmentDim, 'left', 600, w - 168);
      const afford = world.coins >= next.price;
      ctx.fillStyle = afford ? '#37d67a' : 'rgba(255,243,217,0.16)';
      rr(ctx, x + w - 128, rowY + 12, 100, 44, 12);
      ctx.fill();
      text(ctx, `BUY ${next.price}c`, x + w - 78, rowY + 29, 15, afford ? '#07332e' : PALETTE.parchmentDim, 'center', 900);
      text(ctx, `[${track.key}]`, x + w - 78, rowY + 48, 11.5, afford ? '#07332e' : PALETTE.parchmentDim, 'center', 700);
    } else {
      text(ctx, current.blurb, x + 28, rowY + 28, 13.5, PALETTE.parchmentDim, 'left', 600);
      text(ctx, '★ BEST ★', x + w - 78, rowY + 28, 16, '#ffd166', 'center', 900);
    }
  });
  text(ctx, 'Basic bait is free forever — you can always fish.', x + w / 2, y + h - 24, 13, PALETTE.parchmentDim, 'center', 600);
}

function drawLogbook(ctx, world, view) {
  if (!view.logbookOpen) return;
  const { x, y, w, h } = LAYOUT.logbookPanel;
  ctx.fillStyle = 'rgba(8, 6, 24, 0.55)';
  ctx.fillRect(0, 0, STAGE.width, STAGE.height);
  panel(ctx, x, y, w, h, 22);
  text(ctx, 'SPECIES LOGBOOK', x + 28, y + 40, 27, PALETTE.parchment, 'left', 900);
  text(ctx, `${logbookCount(world)} of ${SPECIES.length} species · complete it to win the Festival Day`,
    x + 28, y + 70, 15, PALETTE.parchmentDim, 'left', 600);
  text(ctx, '[L] close', x + w - 28, y + 40, 15, PALETTE.lantern, 'right', 800);

  SPECIES.forEach((species, i) => {
    const col = i % 4;
    const row = Math.floor(i / 4);
    const cx = x + 24 + col * 216;
    const cy = y + 96 + row * 162;
    const entry = world.logbook[species.id];
    const style = RARITY_STYLE[species.rarity];
    ctx.fillStyle = entry ? 'rgba(255, 243, 217, 0.09)' : 'rgba(255, 243, 217, 0.04)';
    rr(ctx, cx, cy, 202, 148, 14);
    ctx.fill();
    ctx.strokeStyle = entry ? style.color : 'rgba(255,243,217,0.14)';
    ctx.lineWidth = 1.6;
    ctx.stroke();
    drawFish(ctx, species, cx + 101, cy + 52, 118 * Math.min(1.15, species.size), {
      silhouette: !entry, time: view.time, flop: i,
    });
    if (entry) {
      text(ctx, species.name, cx + 101, cy + 102, 15.5, '#ffffff', 'center', 800);
      text(ctx, `${species.rarity} · ×${entry.count} · best ${entry.bestKg.toFixed(1)} kg`,
        cx + 101, cy + 126, 12.5, style.color, 'center', 700);
    } else {
      text(ctx, '???', cx + 101, cy + 102, 17, PALETTE.parchmentDim, 'center', 900);
      const zones = Object.entries(species.zones).filter(([, v]) => v > 0).map(([z]) => z).join(' · ');
      text(ctx, `${species.rarity} · ${zones}`, cx + 101, cy + 126, 12, PALETTE.parchmentDim, 'center', 600);
    }
  });
}

function drawWinScreen(ctx, world, view) {
  if (world.phase !== 'win') return;
  const cx = STAGE.width / 2;
  ctx.fillStyle = 'rgba(8, 6, 28, 0.45)';
  ctx.fillRect(0, 0, STAGE.width, STAGE.height);
  // Lanterns released over the cove.
  for (let i = 0; i < 26; i++) {
    const drift = (view.time * (14 + (i % 5) * 4) + i * 97) % 620;
    const lx = 90 + ((i * 173) % 1100) + Math.sin(view.time + i * 2) * 18;
    const ly = 660 - drift;
    if (ly < 60) continue;
    const colors = ['#ffb84d', '#ff6b6b', '#ffd166', '#2ec4b6', '#ff8fab'];
    drawPaperLantern(ctx, lx, ly, 12 + (i % 3) * 3, colors[i % colors.length], view.time + i);
  }

  const w = 560;
  const h = 420;
  const x = cx - w / 2;
  const y = 150;
  ctx.save();
  ctx.shadowColor = 'rgba(255, 209, 102, 0.55)';
  ctx.shadowBlur = 40;
  panel(ctx, x, y, w, h, 24);
  ctx.shadowBlur = 0;
  ctx.restore();
  text(ctx, '★ FESTIVAL DAY WON! ★', cx, y + 52, 36, '#ffd166', 'center', 900);
  text(ctx, world.winReason === 'logbook'
    ? 'Every species in the cove, caught and logged.'
    : `You earned ${world.coinGoal} coins under the lanterns.`,
  cx, y + 92, 17, PALETTE.parchment, 'center', 700);

  const minutes = Math.floor(world.playTime / 60);
  const seconds = Math.floor(world.playTime % 60);
  const rows = [
    ['Fish caught', `${world.catches}`],
    ['Species logged', `${logbookCount(world)} / ${SPECIES.length}`],
    ['Coins earned', `${world.coinsEarned}`],
    ['Rarest catch', world.rarest ? world.rarest.name : '—'],
    ['Casts made', `${world.casts}`],
    ['Time on the dock', `${minutes}:${String(seconds).padStart(2, '0')}`],
  ];
  rows.forEach(([label, value], i) => {
    const ry = y + 140 + i * 36;
    text(ctx, label, x + 70, ry, 17, PALETTE.parchmentDim, 'left', 600);
    text(ctx, value, x + w - 70, ry, 18, '#ffffff', 'right', 800);
  });
  const pulse = 0.7 + Math.sin(view.time * 3.4) * 0.3;
  ctx.save();
  ctx.globalAlpha = pulse;
  text(ctx, 'Press SPACE / tap to fish another day', cx, y + h - 34, 18, '#ffd166', 'center', 900);
  ctx.restore();
}

function drawFooterHints(ctx, world, view) {
  if (view.title) return;
  text(ctx, 'Left/Right aim · hold SPACE cast & reel · B shop · L logbook · M sound · R restart',
    18, STAGE.height - 16, 13, 'rgba(255, 243, 217, 0.62)', 'left', 600);
  if (view.muted) text(ctx, 'sound off', STAGE.width - 18, STAGE.height - 16, 13, 'rgba(255,243,217,0.62)', 'right', 600);
}

// ------------------------------------------------------------ particles

function drawParticles(ctx, particles) {
  for (const p of particles) {
    const alpha = clamp(p.life / p.maxLife, 0, 1);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = p.color;
    if (p.shape === 'ring') {
      ctx.strokeStyle = p.color;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.ellipse(p.x, p.y, p.size * (1.6 - alpha), p.size * 0.32 * (1.6 - alpha), 0, 0, Math.PI * 2);
      ctx.stroke();
    } else if (p.shape === 'spark') {
      ctx.shadowColor = p.color;
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}

function drawVignette(ctx) {
  const grad = ctx.createRadialGradient(
    STAGE.width / 2, STAGE.height / 2, STAGE.height * 0.42,
    STAGE.width / 2, STAGE.height / 2, STAGE.height * 0.95,
  );
  grad.addColorStop(0, 'rgba(6, 4, 20, 0)');
  grad.addColorStop(1, 'rgba(6, 4, 20, 0.42)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, STAGE.width, STAGE.height);
}

  Object.assign(LC, {
    drawTopBar, drawQuestBoard, drawMessage, drawPowerMeter, drawTensionGauge,
    drawPhasePrompt, drawTitle, drawCatchCard, drawShop, drawLogbook,
    drawWinScreen, drawFooterHints, drawParticles, drawVignette,
  });
})();
