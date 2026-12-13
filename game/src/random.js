// Seeded randomness for Lantern Cove.
//
// One mulberry32 stream drives every gameplay decision (which fish bites,
// how hard it fights, what it weighs), so the same ?seed= with the same
// inputs always tells the same fishing story. Decorative randomness in the
// renderer uses its own throwaway streams and never touches this one.
(function () {
  'use strict';
  const LC = (window.LanternCove = window.LanternCove || {});

function hashSeed(text) {
  // FNV-1a over the seed text, so ?seed=lantern and ?seed=7 both work.
  let hash = 0x811c9dc5;
  const str = String(text ?? '1');
  for (let i = 0; i < str.length; i++) {
    hash ^= str.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return hash >>> 0;
}

class SeededRandom {
  constructor(seed) {
    this.state = hashSeed(seed) || 1;
    this.calls = 0;
  }

  // Next float in [0, 1).
  next() {
    this.calls++;
    this.state = (this.state + 0x6d2b79f5) >>> 0;
    let t = this.state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }

  range(min, max) {
    return min + this.next() * (max - min);
  }

  int(min, max) {
    return Math.floor(this.range(min, max + 1));
  }

  chance(probability) {
    return this.next() < probability;
  }

  pick(list) {
    return list[Math.floor(this.next() * list.length)];
  }

  // Weighted choice: entries are { item, weight }; returns the chosen item.
  weighted(entries) {
    let total = 0;
    for (const entry of entries) total += Math.max(0, entry.weight);
    if (total <= 0) return entries[0]?.item;
    let roll = this.next() * total;
    for (const entry of entries) {
      roll -= Math.max(0, entry.weight);
      if (roll <= 0) return entry.item;
    }
    return entries[entries.length - 1].item;
  }
}

// A tiny deterministic stream for scenery (stars, fireflies, hill bumps):
// same seed, same cove, every frame, without consuming gameplay randomness.
function sceneryRandom(seed, salt = 0) {
  return new SeededRandom(`${seed}:scenery:${salt}`);
}

  Object.assign(LC, { hashSeed, SeededRandom, sceneryRandom });
})();
