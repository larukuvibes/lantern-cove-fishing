// Lantern Cove — deterministic screenshot staging.
//
// ?shot=cover|reel|catch|win&seed=1 puts the real game into a real state
// (same world, same renderer, no mock-ups) and freezes the clock, so the
// four dossier screenshots are honest renders that never change.

(function () {
  'use strict';
  const LC = (window.LanternCove = window.LanternCove || {});
  const { speciesById } = LC; // species.js
  const { zoneAtX } = LC; // config.js

const SHOT_NAMES = ['cover', 'reel', 'catch', 'win'];

function stageShot(world, view, shot) {
  view.shot = shot;
  view.time = 12.4; // one fixed golden moment for every frame
  world.time = 12.4;

  if (shot === 'cover') {
    // Title over the cove, angler mid-cast, bobber arcing toward the reef.
    view.title = true;
    view.shopOpen = false;
    view.logbookOpen = false;
    view.progressOverride = 0.18;
    world.phase = 'casting';
    world.cast = { t: 0.72, landX: 812, zone: zoneAtX(812), perfect: true, power: 0.74 };
    world.coins = 85;
    world.coinsEarned = 240;
    world.catches = 6;
    world.logbook = {
      'pebble-minnow': { count: 2, bestKg: 0.4 },
      'sunstripe-perch': { count: 2, bestKg: 1.1 },
      'coral-damsel': { count: 1, bestKg: 0.6 },
      'blossom-koi': { count: 1, bestKg: 2.8 },
    };
  }

  if (shot === 'reel') {
    // A Lantern Eel thrashing at the surface, needle parked in the green.
    view.title = false;
    view.progressOverride = 0.42;
    world.coins = 210;
    world.coinsEarned = 620;
    world.catches = 11;
    world.gear = { rod: 1, bait: 1, line: 1 };
    world.logbook = {
      'pebble-minnow': { count: 3, bestKg: 0.5 },
      'sunstripe-perch': { count: 3, bestKg: 1.3 },
      'coral-damsel': { count: 2, bestKg: 0.7 },
      'dusk-mackerel': { count: 2, bestKg: 1.9 },
      'ember-snapper': { count: 1, bestKg: 3.4 },
    };
    const eel = speciesById('lantern-eel');
    world.phase = 'reeling';
    world.cast = { t: 1, landX: 880, zone: zoneAtX(880), perfect: false, power: 0.7 };
    world.bobber = { x: 880, y: 438 };
    world.hooked = {
      species: eel, weightKg: 4.6, coins: 128,
      zone: zoneAtX(880), perfect: false,
      stamina: eel.fight * 0.45, maxStamina: eel.fight,
      distance: 0.58, tension: 62, snapHeat: 0,
      surgeTimer: 2, surgeLeft: 0, fightTime: 4.2, thrash: 2.1, rank: 3,
    };
    world.message = { text: 'Fish on!', sub: 'Hold to reel — keep the needle in the green.', timer: 99 };
  }

  if (shot === 'catch') {
    // An Epic catch card beside the open tackle shop: what the day was worth.
    view.title = false;
    view.shopOpen = true;
    view.progressOverride = 0.55;
    world.coins = 342;
    world.coinsEarned = 1085;
    world.catches = 17;
    world.gear = { rod: 1, bait: 2, line: 1 };
    world.logbook = {
      'pebble-minnow': { count: 4, bestKg: 0.5 },
      'sunstripe-perch': { count: 3, bestKg: 1.4 },
      'coral-damsel': { count: 3, bestKg: 0.8 },
      'dusk-mackerel': { count: 2, bestKg: 2.1 },
      'blossom-koi': { count: 1, bestKg: 3.9 },
      'ember-snapper': { count: 2, bestKg: 4.4 },
      'moonfin-tuna': { count: 1, bestKg: 9.6 },
      'prism-parrotfish': { count: 1, bestKg: 5.8 },
    };
    world.rarest = speciesById('prism-parrotfish');
    world.phase = 'caught';
    world.lastCatch = {
      species: speciesById('prism-parrotfish'),
      weightKg: 5.8, coins: 152, perfectBonus: 10,
      zone: zoneAtX(800), isNew: true, logbookNow: 8,
      questsDone: [{ text: 'Land an Epic fish or better', bonus: 160 }],
    };
  }

  if (shot === 'win') {
    // Festival Day won: lanterns released, final tally on the board.
    view.title = false;
    view.progressOverride = 1;
    world.phase = 'win';
    world.won = true;
    world.winReason = 'logbook';
    world.coins = 1180;
    world.coinsEarned = 2640;
    world.catches = 34;
    world.casts = 41;
    world.playTime = 612;
    world.gear = { rod: 2, bait: 2, line: 2 };
    world.rarest = speciesById('lantern-leviathan');
    for (const id of [
      'pebble-minnow', 'sunstripe-perch', 'coral-damsel', 'dusk-mackerel',
      'blossom-koi', 'ember-snapper', 'moonfin-tuna', 'puddle-puffer',
      'lantern-eel', 'prism-parrotfish', 'abyss-ray', 'lantern-leviathan',
    ]) {
      world.logbook[id] = { count: 2, bestKg: 3.2 };
    }
  }
  return world;
}

  Object.assign(LC, { SHOT_NAMES, stageShot });
})();
