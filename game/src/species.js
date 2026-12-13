// The twelve fish of Lantern Cove, the tackle shop, and the quest board.
//
// Every species is drawn from these parameters (body shape, colours, pattern)
// by render.js — there are no image assets anywhere in the game. Zone weights
// say where a species likes to bite; rarity drives fight strength and price.
(function () {
  'use strict';
  const LC = (window.LanternCove = window.LanternCove || {});

const SPECIES = [
  {
    id: 'pebble-minnow', name: 'Pebble Minnow', rarity: 'Common', shape: 'fish',
    zones: { shallows: 34, reef: 10, deep: 2 },
    weightKg: [0.1, 0.5], coins: [6, 12], fight: 0.55, size: 0.55,
    body: '#a8c3cf', belly: '#e6f0f2', fin: '#7fa3b5', pattern: 'speckle', patternColor: '#5d7f92',
    blurb: 'Small, brave, and first to every crumb on the dock.',
  },
  {
    id: 'sunstripe-perch', name: 'Sunstripe Perch', rarity: 'Common', shape: 'fish',
    zones: { shallows: 28, reef: 16, deep: 3 },
    weightKg: [0.4, 1.4], coins: [10, 20], fight: 0.8, size: 0.8,
    body: '#f2b04e', belly: '#ffe3ae', fin: '#d97b2f', pattern: 'stripes', patternColor: '#b85c1e',
    blurb: 'Wears the last of the sunset down both flanks.',
  },
  {
    id: 'coral-damsel', name: 'Coral Damsel', rarity: 'Common', shape: 'fish',
    zones: { shallows: 8, reef: 30, deep: 4 },
    weightKg: [0.2, 0.8], coins: [9, 18], fight: 0.75, size: 0.65,
    body: '#ff7e9d', belly: '#ffd3de', fin: '#e14b78', pattern: 'band', patternColor: '#fff0f4',
    blurb: 'Guards one coral head like it owns the whole reef.',
  },
  {
    id: 'dusk-mackerel', name: 'Dusk Mackerel', rarity: 'Common', shape: 'fish',
    zones: { shallows: 6, reef: 18, deep: 20 },
    weightKg: [0.6, 2.2], coins: [12, 24], fight: 1.0, size: 0.95,
    body: '#4e7fa8', belly: '#cfdde8', fin: '#33597a', pattern: 'stripes', patternColor: '#24425e',
    blurb: 'Runs in silver schools just as the lanterns come on.',
  },
  {
    id: 'blossom-koi', name: 'Blossom Koi', rarity: 'Rare', shape: 'koi',
    zones: { shallows: 9, reef: 5, deep: 1 },
    weightKg: [1.2, 4.5], coins: [34, 58], fight: 1.15, size: 1.1,
    body: '#fff4e6', belly: '#ffffff', fin: '#ffb7c5', pattern: 'blotch', patternColor: '#ff7e9d',
    blurb: 'Pink as festival paper. The village calls it good luck.',
  },
  {
    id: 'ember-snapper', name: 'Ember Snapper', rarity: 'Rare', shape: 'fish',
    zones: { shallows: 2, reef: 11, deep: 6 },
    weightKg: [1.5, 5.0], coins: [38, 66], fight: 1.35, size: 1.15,
    body: '#e4572e', belly: '#ffb59d', fin: '#a83a1c', pattern: 'speckle', patternColor: '#ffd166',
    blurb: 'Snaps at shadows and glows like a coal in the net.',
  },
  {
    id: 'moonfin-tuna', name: 'Moonfin Tuna', rarity: 'Rare', shape: 'fish',
    zones: { shallows: 0, reef: 6, deep: 13 },
    weightKg: [4, 14], coins: [46, 82], fight: 1.6, size: 1.45,
    body: '#3d5a99', belly: '#dbe7f5', fin: '#ffd166', pattern: 'band', patternColor: '#9fc2e8',
    blurb: 'A crescent of gold on its fin, a freight train on the line.',
  },
  {
    id: 'puddle-puffer', name: 'Puddle Puffer', rarity: 'Rare', shape: 'puffer',
    zones: { shallows: 7, reef: 4, deep: 0 },
    weightKg: [0.5, 1.8], coins: [30, 52], fight: 0.95, size: 0.85,
    body: '#9ec97f', belly: '#eef3d8', fin: '#6f9a52', pattern: 'spots', patternColor: '#4e7038',
    blurb: 'Inflates with outrage at the very idea of a hook.',
  },
  {
    id: 'lantern-eel', name: 'Lantern Eel', rarity: 'Epic', shape: 'eel',
    zones: { shallows: 0, reef: 5, deep: 7 },
    weightKg: [2, 7], coins: [95, 150], fight: 1.8, size: 1.5,
    body: '#2a9d8f', belly: '#bfe8df', fin: '#1d6f65', pattern: 'glow', patternColor: '#ffe66d',
    blurb: 'Carries its own festival light down the reef wall.',
  },
  {
    id: 'prism-parrotfish', name: 'Prism Parrotfish', rarity: 'Epic', shape: 'fish',
    zones: { shallows: 1, reef: 5.5, deep: 2 },
    weightKg: [2.5, 8], coins: [100, 165], fight: 1.7, size: 1.3,
    body: '#7b5ea7', belly: '#d9c8f2', fin: '#2ec4b6', pattern: 'stripes', patternColor: '#ff8fab',
    blurb: 'Every scale a different colour of the evening sky.',
  },
  {
    id: 'abyss-ray', name: 'Abyss Ray', rarity: 'Epic', shape: 'ray',
    zones: { shallows: 0, reef: 2.5, deep: 6 },
    weightKg: [6, 22], coins: [120, 200], fight: 2.05, size: 1.8,
    body: '#3b3f6b', belly: '#aab3dd', fin: '#262a4d', pattern: 'spots', patternColor: '#8be9fd',
    blurb: 'A piece of the night sky that learned to swim.',
  },
  {
    id: 'lantern-leviathan', name: 'The Lantern Leviathan', rarity: 'Legendary', shape: 'leviathan',
    zones: { shallows: 0.15, reef: 0.7, deep: 1.4 },
    weightKg: [30, 90], coins: [380, 620], fight: 2.6, size: 2.5,
    body: '#1f6f6b', belly: '#cfe8d8', fin: '#ffb84d', pattern: 'glow', patternColor: '#ffd166',
    blurb: 'Old as the cove. Every lantern lit tonight is lit for it.',
  },
];

function speciesById(id) {
  return SPECIES.find((s) => s.id === id) ?? SPECIES[0];
}

const RARITY_RANK = { Common: 1, Rare: 2, Epic: 3, Legendary: 4 };

// Zone weights say where a fish lives; this says how shy it is. Without it
// the deep would hand out Epics like dock crumbs — with it, Commons carry
// the early game and better bait genuinely changes what bites.
const RARITY_BITE_SCALE = { Common: 1, Rare: 0.4, Epic: 0.18, Legendary: 0.08 };

// The tackle shop: three tracks, three tiers each. Basic bait is free and
// endless, so a broke angler can always keep fishing — no soft-locks.
const SHOP_TRACKS = [
  {
    id: 'rod', name: 'Rod', key: '1',
    tiers: [
      { name: 'Bamboo Rod', price: 0, castBonus: 0, bandBonus: 0, blurb: 'Grandad’s bamboo. Honest.' },
      { name: 'Willow Rod', price: 70, castBonus: 0.07, bandBonus: 4, blurb: 'Casts farther, wider sweet band.' },
      { name: 'Carbon Rod', price: 190, castBonus: 0.14, bandBonus: 8, blurb: 'Feather-light, casts to the deep.' },
      { name: 'Festival Rod', price: 400, castBonus: 0.22, bandBonus: 13, blurb: 'Lantern-gold guides, perfect flex.' },
    ],
  },
  {
    id: 'bait', name: 'Bait', key: '2',
    tiers: [
      { name: 'Dock Crumbs', price: 0, biteSpeed: 1, rarityBoost: 1, blurb: 'Free forever. Fish are polite.' },
      { name: 'Shrimp Bits', price: 60, biteSpeed: 0.78, rarityBoost: 1.45, blurb: 'Bites come sooner, rarer fish sniff.' },
      { name: 'Glow Worms', price: 170, biteSpeed: 0.6, rarityBoost: 2.0, blurb: 'They shine. The deep notices.' },
      { name: 'Festival Feast', price: 380, biteSpeed: 0.45, rarityBoost: 2.8, blurb: 'Legendary noses turn toward you.' },
    ],
  },
  {
    id: 'line', name: 'Line', key: '3',
    tiers: [
      { name: 'Twine Line', price: 0, snapAt: 100, blurb: 'Snaps if you bully it.' },
      { name: 'Nylon Line', price: 55, snapAt: 112, blurb: 'Forgives a heavy hand.' },
      { name: 'Braided Line', price: 150, snapAt: 126, blurb: 'Hold on through the surges.' },
      { name: 'Silksteel Line', price: 340, snapAt: 142, blurb: 'Nearly unbreakable. Nearly.' },
    ],
  },
];

function shopTrack(id) {
  return SHOP_TRACKS.find((t) => t.id === id);
}

// Rotating mini-quests: three are pinned to the board at a time; finishing
// one pays its bonus and pins up the next from the pool.
const QUEST_POOL = [
  { id: 'reef-3', text: 'Catch 3 fish in Lantern Reef', kind: 'zone', zone: 'reef', need: 3, bonus: 60 },
  { id: 'rare-1', text: 'Land a Rare fish or better', kind: 'rarity', rank: 2, need: 1, bonus: 50 },
  { id: 'any-5', text: 'Catch any 5 fish', kind: 'count', need: 5, bonus: 70 },
  { id: 'deep-2', text: 'Catch 2 fish in The Deep', kind: 'zone', zone: 'deep', need: 2, bonus: 85 },
  { id: 'shallows-3', text: 'Catch 3 fish in The Shallows', kind: 'zone', zone: 'shallows', need: 3, bonus: 45 },
  { id: 'epic-1', text: 'Land an Epic fish or better', kind: 'rarity', rank: 3, need: 1, bonus: 160 },
  { id: 'heavy-1', text: 'Land a fish over 5 kg', kind: 'weight', kg: 5, need: 1, bonus: 90 },
  { id: 'any-8', text: 'Catch any 8 fish', kind: 'count', need: 8, bonus: 120 },
];

  Object.assign(LC, {
    SPECIES, speciesById, RARITY_RANK, RARITY_BITE_SCALE,
    SHOP_TRACKS, shopTrack, QUEST_POOL,
  });
})();
