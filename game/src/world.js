// Lantern Cove — the pure fishing simulation.
//
// This file has no DOM, no canvas and no clock of its own: the browser
// feeds it frame time and button edges, and the Node playtest feeds it a
// robot angler. Same seed + same inputs = same fish, every time.
(function () {
  'use strict';
  const LC = (window.LanternCove = window.LanternCove || {});
  const { CAST, BITE, REEL, FESTIVAL, WATER, zoneAtX } = LC; // config.js
  const { SPECIES, RARITY_RANK, RARITY_BITE_SCALE, SHOP_TRACKS, QUEST_POOL, shopTrack } = LC; // species.js
  const { SeededRandom } = LC; // random.js

const PHASES = ['ready', 'charging', 'casting', 'waiting', 'bite', 'reeling', 'caught', 'win'];

function createWorld(seed = 1, options = {}) {
  const world = {
    seed,
    rng: new SeededRandom(seed),
    coinGoal: options.coinGoal ?? FESTIVAL.coinGoal,
    phase: 'ready',
    time: 0,
    playTime: 0,
    aim: 0, // -CAST.aimRange .. +CAST.aimRange, shifted with Left/Right
    power: 0, // charge meter 0..1 while holding
    powerDirection: 1,
    cast: null, // { t, landX, zone, perfect }
    bobber: null, // { x, y } once the cast lands
    pending: null, // the fish that will bite: { species, weightKg, coins }
    wait: null, // { timer, total, nibblesAt, nibbleFlash }
    biteTimer: 0,
    biteWindow: 0,
    hooked: null, // the fight: species, stamina, distance, tension, surges
    lastCatch: null,
    message: null, // { text, sub, timer }
    coins: 0,
    coinsEarned: 0,
    catches: 0,
    casts: 0,
    escapes: 0,
    snaps: 0,
    logbook: {}, // speciesId -> { count, bestKg }
    rarest: null, // best species caught so far
    gear: { rod: 0, bait: 0, line: 0 },
    quests: [],
    questCursor: 0,
    won: false,
    winReason: null,
    events: [], // sound/particle cues for the renderer to drain
  };
  for (let i = 0; i < 3; i++) pinNextQuest(world);
  return world;
}

function restartWorld(world) {
  const fresh = createWorld(world.seed, { coinGoal: world.coinGoal });
  Object.assign(world, fresh);
  return world;
}

// --- gear -----------------------------------------------------------------

function gearStats(world) {
  const rod = shopTrack('rod').tiers[world.gear.rod];
  const bait = shopTrack('bait').tiers[world.gear.bait];
  const line = shopTrack('line').tiers[world.gear.line];
  return {
    rod, bait, line,
    castBonus: rod.castBonus,
    greenLow: REEL.greenLow - rod.bandBonus,
    greenHigh: REEL.greenHigh + rod.bandBonus,
    snapAt: line.snapAt,
    biteSpeed: bait.biteSpeed,
    rarityBoost: bait.rarityBoost,
  };
}

// Buy the next tier of a shop track. Only between casts, never on credit,
// and basic bait stays free forever so nobody can soft-lock themselves.
function buyUpgrade(world, trackId) {
  const track = shopTrack(trackId);
  if (!track) return { ok: false, reason: 'unknown track' };
  if (world.phase !== 'ready' && world.phase !== 'caught') {
    return { ok: false, reason: 'finish this cast first' };
  }
  const nextTier = world.gear[trackId] + 1;
  if (nextTier >= track.tiers.length) return { ok: false, reason: 'already the best' };
  const tier = track.tiers[nextTier];
  if (world.coins < tier.price) return { ok: false, reason: 'not enough coins' };
  world.coins -= tier.price;
  world.gear[trackId] = nextTier;
  world.events.push({ type: 'buy', track: trackId, tier: tier.name });
  say(world, `${tier.name} equipped!`, tier.blurb, 2.2);
  return { ok: true, tier };
}

function nextTierOf(world, trackId) {
  const track = shopTrack(trackId);
  const next = world.gear[trackId] + 1;
  return next < track.tiers.length ? track.tiers[next] : null;
}

// --- quests ---------------------------------------------------------------

function pinNextQuest(world) {
  const def = QUEST_POOL[world.questCursor % QUEST_POOL.length];
  world.questCursor++;
  world.quests.push({ ...def, progress: 0 });
}

function questMatches(quest, caught) {
  if (quest.kind === 'zone') return caught.zone.id === quest.zone;
  if (quest.kind === 'rarity') return RARITY_RANK[caught.species.rarity] >= quest.rank;
  if (quest.kind === 'weight') return caught.weightKg >= quest.kg;
  return true; // 'count' quests match every catch
}

function advanceQuests(world, caught) {
  const finished = [];
  for (const quest of [...world.quests]) {
    if (!questMatches(quest, caught)) continue;
    quest.progress++;
    if (quest.progress >= quest.need) {
      finished.push(quest);
      world.quests.splice(world.quests.indexOf(quest), 1);
      world.coins += quest.bonus;
      world.coinsEarned += quest.bonus;
      pinNextQuest(world);
    }
  }
  return finished;
}

// --- helpers --------------------------------------------------------------

function say(world, text, sub = '', seconds = 2.4) {
  world.message = { text, sub, timer: seconds };
}

function logbookCount(world) {
  return Object.keys(world.logbook).length;
}

function dayProgress(world) {
  // Drives the dusk-to-night sky: whichever goal is closer sets the light.
  const byCoins = world.coinsEarned / world.coinGoal;
  const byLogbook = logbookCount(world) / SPECIES.length;
  return Math.min(1, Math.max(byCoins, byLogbook));
}

function rollPendingFish(world, zone, perfect) {
  const stats = gearStats(world);
  const entries = SPECIES.map((species) => {
    const rank = RARITY_RANK[species.rarity];
    let weight = species.zones[zone.id] ?? 0;
    weight *= RARITY_BITE_SCALE[species.rarity];
    weight *= Math.pow(stats.rarityBoost, rank - 1);
    if (perfect && rank >= 2) weight *= 1.5;
    return { item: species, weight };
  }).filter((e) => e.weight > 0);
  const species = world.rng.weighted(entries);
  const heft = Math.pow(world.rng.next(), 1.35); // big ones are rarer
  const weightKg = species.weightKg[0] + heft * (species.weightKg[1] - species.weightKg[0]);
  const coins = Math.round(species.coins[0] + heft * (species.coins[1] - species.coins[0]));
  return { species, weightKg: Math.round(weightKg * 10) / 10, coins };
}

function landCast(world) {
  const zone = zoneAtX(world.cast.landX);
  world.cast.zone = zone;
  world.bobber = { x: world.cast.landX, y: WATER.surfaceY };
  world.pending = rollPendingFish(world, zone, world.cast.perfect);
  const stats = gearStats(world);
  const rank = RARITY_RANK[world.pending.species.rarity];
  let wait = world.rng.range(BITE.waitMin, BITE.waitMax);
  wait *= stats.biteSpeed * (0.82 + rank * 0.13);
  if (world.cast.perfect) wait *= 0.72;
  const nibbles = world.rng.int(BITE.nibbleCount[0], BITE.nibbleCount[1]);
  const nibblesAt = [];
  for (let i = 0; i < nibbles; i++) nibblesAt.push(wait * world.rng.range(0.25, 0.85));
  world.wait = { timer: wait, total: wait, nibblesAt: nibblesAt.sort((a, b) => b - a), nibbleFlash: 0 };
  world.phase = 'waiting';
  world.events.push({ type: 'splash', x: world.bobber.x, zone: zone.id });
  if (world.cast.perfect) say(world, 'Perfect cast!', `Right in ${zone.name}. Something noticed…`, 1.8);
}

function loseFish(world, text, sub, eventType) {
  world.escapes++;
  world.hooked = null;
  world.pending = null;
  world.bobber = null;
  world.cast = null;
  world.phase = 'ready';
  world.power = 0;
  say(world, text, sub, 2.4);
  world.events.push({ type: eventType });
}

function hookFish(world) {
  const { species, weightKg, coins } = world.pending;
  const rank = RARITY_RANK[species.rarity];
  world.hooked = {
    species, weightKg, coins,
    zone: world.cast.zone,
    perfect: world.cast.perfect,
    stamina: species.fight,
    maxStamina: species.fight,
    distance: 0.52 + species.fight * 0.13, // 0 = in the net, 1 = gone
    tension: 30,
    snapHeat: 0,
    surgeTimer: world.rng.range(1.1, 2.0),
    surgeLeft: 0,
    fightTime: 0,
    thrash: world.rng.range(0, Math.PI * 2),
    rank,
  };
  world.pending = null;
  world.phase = 'reeling';
  world.events.push({ type: 'hook', rarity: species.rarity });
  say(world, 'Fish on!', 'Hold to reel — keep the needle in the green.', 1.6);
}

function landFish(world) {
  const hooked = world.hooked;
  const perfectBonus = hooked.perfect ? 10 : 0;
  const earned = hooked.coins + perfectBonus;
  const entry = world.logbook[hooked.species.id];
  const isNew = !entry;
  world.logbook[hooked.species.id] = {
    count: (entry?.count ?? 0) + 1,
    bestKg: Math.max(entry?.bestKg ?? 0, hooked.weightKg),
  };
  if (!world.rarest || RARITY_RANK[hooked.species.rarity] > RARITY_RANK[world.rarest.rarity]) {
    world.rarest = hooked.species;
  }
  world.coins += earned;
  world.coinsEarned += earned;
  world.catches++;
  const caught = {
    species: hooked.species, weightKg: hooked.weightKg, coins: earned,
    perfectBonus, zone: hooked.zone, isNew,
    logbookNow: logbookCount(world),
  };
  caught.questsDone = advanceQuests(world, caught);
  world.lastCatch = caught;
  world.hooked = null;
  world.bobber = null;
  world.cast = null;
  world.phase = 'caught';
  world.events.push({ type: 'catch', rarity: hooked.species.rarity, isNew });
}

function checkFestivalWin(world) {
  if (world.won) return false;
  if (logbookCount(world) >= SPECIES.length) {
    world.won = true;
    world.winReason = 'logbook';
    return true;
  }
  if (world.coinsEarned >= world.coinGoal) {
    world.won = true;
    world.winReason = 'coins';
    return true;
  }
  return false;
}

// --- the tick -------------------------------------------------------------
// input: { held, pressed, released, aim } — pressed/released are edges,
// aim is -1, 0 or +1 while an arrow key is held.

function tickWorld(world, dt, input = {}) {
  const held = !!input.held;
  const pressed = !!input.pressed;
  const released = !!input.released;
  world.time += dt;
  if (world.phase !== 'win') world.playTime += dt;
  if (world.message) {
    world.message.timer -= dt;
    if (world.message.timer <= 0) world.message = null;
  }

  switch (world.phase) {
    case 'ready': {
      if (input.aim) {
        world.aim = clamp(world.aim + input.aim * CAST.aimStep * dt * 4, -CAST.aimRange, CAST.aimRange);
      }
      if (pressed) {
        world.phase = 'charging';
        world.power = 0;
        world.powerDirection = 1;
        world.events.push({ type: 'charge' });
      }
      break;
    }

    case 'charging': {
      world.power += world.powerDirection * (dt / CAST.chargeSeconds);
      if (world.power >= 1) { world.power = 1; world.powerDirection = -1; }
      if (world.power <= 0) { world.power = 0; world.powerDirection = 1; }
      if (released) {
        const stats = gearStats(world);
        const fraction = clamp(0.08 + world.power * (0.84 + stats.castBonus) + world.aim, 0.02, 1);
        const landX = WATER.castMinX + fraction * (WATER.castMaxX - WATER.castMinX);
        const perfect = world.power >= CAST.sweetSpot[0] && world.power <= CAST.sweetSpot[1];
        world.cast = { t: 0, landX, zone: zoneAtX(landX), perfect, power: world.power };
        world.casts++;
        world.phase = 'casting';
        world.events.push({ type: 'cast', power: world.power, perfect });
      }
      break;
    }

    case 'casting': {
      world.cast.t += dt / CAST.flightSeconds;
      if (world.cast.t >= 1) landCast(world);
      break;
    }

    case 'waiting': {
      if (pressed) {
        loseFish(world, 'Too eager!', 'You struck at a nibble and scared it off. Cast again.', 'scare');
        break;
      }
      world.wait.timer -= dt;
      world.wait.nibbleFlash = Math.max(0, world.wait.nibbleFlash - dt);
      while (world.wait.nibblesAt.length && world.wait.timer <= world.wait.nibblesAt[0]) {
        world.wait.nibblesAt.shift();
        world.wait.nibbleFlash = 0.45;
        world.events.push({ type: 'nibble', x: world.bobber.x });
      }
      if (world.wait.timer <= 0) {
        const rank = RARITY_RANK[world.pending.species.rarity];
        world.biteWindow = Math.max(0.62, BITE.windowSeconds - rank * 0.08);
        world.biteTimer = world.biteWindow;
        world.phase = 'bite';
        world.events.push({ type: 'bite', x: world.bobber.x });
      }
      break;
    }

    case 'bite': {
      if (pressed) {
        hookFish(world);
        break;
      }
      world.biteTimer -= dt;
      if (world.biteTimer <= 0) {
        loseFish(world, 'It slipped away…', 'Strike the moment the “!” appears.', 'miss');
      }
      break;
    }

    case 'reeling': {
      tickFight(world, dt, held);
      break;
    }

    case 'caught': {
      if (pressed) {
        if (checkFestivalWin(world)) {
          world.phase = 'win';
          world.events.push({ type: 'win', reason: world.winReason });
        } else {
          world.phase = 'ready';
          world.power = 0;
        }
      }
      break;
    }

    case 'win': {
      if (pressed) restartWorld(world);
      break;
    }
  }
  return world;
}

function tickFight(world, dt, held) {
  const fish = world.hooked;
  const stats = gearStats(world);
  fish.fightTime += dt;
  fish.thrash += dt * (6 + fish.species.fight * 3);

  // Surges: the fish lunges, tension spikes, line pays out. Let go or snap.
  fish.surgeTimer -= dt;
  if (fish.surgeTimer <= 0 && fish.surgeLeft <= 0) {
    fish.surgeLeft = world.rng.range(0.55, 0.95);
    fish.surgeTimer = world.rng.range(1.5, 2.8) / (0.7 + fish.species.fight * 0.25);
    world.events.push({ type: 'surge', rarity: fish.species.rarity });
  }
  const surging = fish.surgeLeft > 0;
  if (surging) fish.surgeLeft -= dt;

  if (held) fish.tension += REEL.tensionRise * dt;
  else fish.tension -= REEL.tensionFall * dt;
  if (surging) fish.tension += 30 * fish.species.fight * dt;
  fish.tension = clamp(fish.tension, 0, stats.snapAt + 30);

  const inGreen = fish.tension >= stats.greenLow && fish.tension <= stats.greenHigh;
  const tired = fish.stamina <= 0;
  if (held) {
    const rate = (inGreen ? REEL.reelInRate : REEL.reelInRateOutside) * (tired ? 2.1 : 1);
    fish.distance -= rate * dt / Math.sqrt(fish.species.fight);
    // Any honest pressure tires it; the green band tires it fastest.
    fish.stamina -= (inGreen ? 0.17 : 0.05) * dt;
  } else if (fish.tension < REEL.slackBelow) {
    // A slack line is a breather: the fish recovers and runs back out.
    fish.stamina = Math.min(fish.maxStamina, fish.stamina + 0.035 * dt);
    fish.distance += REEL.fishPullRate * dt * fish.species.fight;
  }
  if (surging) fish.distance += 0.028 * dt * fish.species.fight;
  fish.distance = clamp(fish.distance, 0, 1.2);

  if (fish.tension >= stats.snapAt) {
    fish.snapHeat += dt;
    if (fish.snapHeat >= REEL.snapGraceSeconds) {
      world.snaps++;
      loseFish(world, 'The line snapped!', 'Release during a surge — red means let go.', 'snap');
      return;
    }
  } else {
    fish.snapHeat = Math.max(0, fish.snapHeat - dt * 2);
  }

  if (fish.distance >= 1.05) {
    loseFish(world, 'It shook the hook!', 'Keep some tension on — slack line lets it run.', 'escape');
    return;
  }
  if (fish.distance <= 0) landFish(world);
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

  Object.assign(LC, {
    PHASES, createWorld, restartWorld, gearStats, buyUpgrade, nextTierOf,
    logbookCount, dayProgress, tickWorld, clamp,
  });
})();
