// Lantern Cove — shared tuning constants for the whole game.
// Everything visual is laid out on a fixed 1280x800 stage and scaled to fit
// the window, so the dock, the zones and the HUD never move between screens.
//
// Classic script (not an ES module) so the game plays straight from disk
// over file:// with no server. Each src file is an IIFE that registers its
// public names on the single window.LanternCove namespace; index.html loads
// them in dependency order.
(function () {
  'use strict';
  const LC = (window.LanternCove = window.LanternCove || {});

const STAGE = { width: 1280, height: 800 };

// The waterline and the three fishing zones, left (near the dock) to right
// (out in the dark). A cast's landing x decides which zone you are fishing.
const WATER = {
  surfaceY: 438,
  floorY: 800,
  castMinX: 372,
  castMaxX: 1218,
};

const ZONES = [
  { id: 'shallows', name: 'The Shallows', fromX: 340, toX: 648, tint: 'rgba(255, 190, 120, 0.10)' },
  { id: 'reef', name: 'Lantern Reef', fromX: 648, toX: 946, tint: 'rgba(90, 220, 200, 0.08)' },
  { id: 'deep', name: 'The Deep', fromX: 946, toX: 1264, tint: 'rgba(70, 90, 255, 0.12)' },
];

function zoneAtX(x) {
  for (const zone of ZONES) {
    if (x >= zone.fromX && x < zone.toX) return zone;
  }
  return x < ZONES[0].fromX ? ZONES[0] : ZONES[ZONES.length - 1];
}

// Where the angler stands and where the rod starts; render.js bends the rod
// from this grip point toward wherever the line is pulling.
const ANGLER = { x: 196, deckY: 588, handX: 252, handY: 486 };
const DOCK = { left: 0, right: 332, deckY: 588 };

// Cast tuning: hold to charge, the meter ping-pongs, release to throw.
// Power maps to a landing fraction of the cast span; rod tiers stretch it.
const CAST = {
  chargeSeconds: 1.15, // one full sweep of the power meter
  sweetSpot: [0.62, 0.86], // landing here earns a "Perfect cast!" bonus
  flightSeconds: 0.85,
  aimStep: 0.055, // how far one tap of Left/Right shifts the aim marker
  aimRange: 0.16,
};

// Bite tuning: nibbles tease first, then a short honest window to strike.
const BITE = {
  waitMin: 1.6,
  waitMax: 4.6,
  windowSeconds: 0.95, // rarer fish bite faster; see world.js
  nibbleCount: [1, 3],
};

// Reel tuning: hold to wind in and raise tension, release to let it fall.
// Keeping the needle inside the green band drains the fish fastest.
const REEL = {
  tensionRise: 58, // per second while holding
  tensionFall: 74, // per second while released
  greenLow: 34,
  greenHigh: 74, // rod tiers widen both edges of the band
  snapAt: 100, // line tiers raise the snap threshold above this
  snapGraceSeconds: 0.38, // time spent past the threshold before it snaps
  reelInRate: 0.19, // distance per second in the green band
  reelInRateOutside: 0.075,
  fishPullRate: 0.032, // how fast a slack line lets the fish run back out
  slackBelow: 16, // under this tension the fish recovers stamina
};

// The Festival Day goal: complete the logbook OR earn this many coins.
const FESTIVAL = {
  coinGoal: 3000,
  title: 'Festival Day',
};

// Palette shared by the scene and the panels so the UI feels painted, not pasted.
const PALETTE = {
  ink: '#1d1430',
  parchment: '#fff3d9',
  parchmentDim: '#e8d5ae',
  lantern: '#ffb84d',
  lanternHot: '#ff8a3d',
  teal: '#2ec4b6',
  coral: '#ff6b6b',
  violet: '#7b5ea7',
  panel: 'rgba(24, 16, 44, 0.86)',
  panelEdge: 'rgba(255, 184, 77, 0.55)',
};

const RARITY_STYLE = {
  Common: { color: '#b8c7d9', glow: 'rgba(184, 199, 217, 0.35)', stars: 1 },
  Rare: { color: '#4dc3ff', glow: 'rgba(77, 195, 255, 0.45)', stars: 2 },
  Epic: { color: '#c77dff', glow: 'rgba(199, 125, 255, 0.55)', stars: 3 },
  Legendary: { color: '#ffd166', glow: 'rgba(255, 209, 102, 0.65)', stars: 4 },
};

  Object.assign(LC, {
    STAGE, WATER, ZONES, zoneAtX, ANGLER, DOCK,
    CAST, BITE, REEL, FESTIVAL, PALETTE, RARITY_STYLE,
  });
})();
