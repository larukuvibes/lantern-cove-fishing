# Lantern Cove — Festival Day Fishing

[![make.fun · best-fishing-game-20261213-1200](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/larukuvibes/lantern-cove-fishing/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/larukuvibes/lantern-cove-fishing/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)

An original fishing game entered in the make.fun bounty
[Make the best fishing game](https://make.fun/bounty/best-fishing-game-20261213-1200).

One festival day on a lantern-lit dock at dusk. Cast into three zones, strike
when the bobber plunges, fight the fish on a line-tension gauge, sell your
catch, upgrade your tackle, and either complete the twelve-species logbook
or earn 3,000 coins before the lanterns fade. The sky deepens from sunset
to full night as you close in on the goal.

## How to play

One button does almost everything — mouse, touch, or Space:

1. **Aim** with ←/→ (or A/D): the gold flag marks your target water.
2. **Hold** to charge the cast meter; it sweeps back and forth. **Release**
   to throw. Landing the needle in the teal **PERFECT** band earns a faster
   bite, better odds, and +10 coins if you land the fish.
3. **Watch the bobber.** Nibbles tease first — striking early scares the
   fish off. When the **“!”** bursts up, press immediately or it slips away.
4. **Fight the fish.** Hold to reel in and raise line tension; release to
   let it fall. Keep the needle in the **green band** to tire the fish
   fastest. Push into the red and the line snaps; go slack and the fish
   recovers and runs back out. When it surges, let go.
5. **Between casts**, spend coins in the tackle shop (**B**, or keys
   **1/2/3**) and check your species logbook (**L**). **M** mutes,
   **R** restarts the day.

Where your cast lands matters: **The Shallows** are gentle and generous,
**Lantern Reef** hides the colourful ones, and **The Deep** is where the
heavy, rare, line-snapping things live.

## The twelve fish of the cove

| Species | Rarity | Favourite water | Sells for |
|---|---|---|---|
| Pebble Minnow | Common | Shallows | 6–12c |
| Sunstripe Perch | Common | Shallows · Reef | 10–20c |
| Coral Damsel | Common | Reef | 9–18c |
| Dusk Mackerel | Common | Reef · Deep | 12–24c |
| Blossom Koi | Rare | Shallows | 34–58c |
| Ember Snapper | Rare | Reef | 38–66c |
| Moonfin Tuna | Rare | Deep | 46–82c |
| Puddle Puffer | Rare | Shallows | 30–52c |
| Lantern Eel | Epic | Reef · Deep | 95–150c |
| Prism Parrotfish | Epic | Reef | 100–165c |
| Abyss Ray | Epic | Deep | 120–200c |
| The Lantern Leviathan | Legendary | Deep (mostly) | 380–620c |

Every species is drawn in code from its shape, colours and pattern — eel,
ray, puffer, veil-finned koi and antlered leviathan included. First catches
are stamped **NEW!** in the logbook, which also tracks counts and best
weights, and hints where the ones you are missing like to bite.

## Shop, quests, and winning the day

- **Rod** (70 / 190 / 400c): casts farther and widens the green tension band.
- **Bait** (60 / 170 / 380c): bites come sooner and rarer fish take interest.
  Basic Dock Crumbs are free forever, so a broke angler can always keep
  fishing — there is no way to soft-lock the day.
- **Line** (55 / 150 / 340c): raises the tension at which the line snaps.
- **Quest board:** three rotating mini-quests ("Catch 3 fish in Lantern
  Reef", "Land an Epic or better"…) pay coin bonuses and refresh as you
  finish them.
- **Win:** complete all 12 logbook species **or** earn 3,000 coins. The
  village releases its lanterns and your final tally goes on the board —
  catches, species, coins, rarest fish, casts, and time on the dock.

## Tech notes

- **Pure canvas 2D, zero assets, zero network.** Sky, hills, pagoda, dock,
  angler, water reflections, fireflies and all twelve fish are painted in
  code; every sound is synthesised with WebAudio.
- **Deterministic.** `?seed=` (default `1`) seeds one mulberry32 stream that
  decides every bite, fight and weight: same seed + same inputs = same day.
  Scenery uses separate throwaway streams and never perturbs gameplay.
- **Pure simulation core.** `game/src/world.js` has no DOM and is playtested
  headlessly in Node by a robot angler: it wins by coins in 37 casts,
  completes the logbook in 112, and a broke angler on basic gear still
  catches steadily — no soft-locks.
- **Screenshot states.** `?shot=cover|reel|catch|win&seed=1` stages real
  game states (title mid-cast, an eel thrashing on the line, an Epic catch
  card beside the shop, the festival win) with a frozen clock, so the
  dossier screenshots are honest, repeatable renders.
- **Source layout:** `config.js` (tuning), `random.js` (seeded RNG),
  `species.js` (fish, shop, quests), `world.js` (simulation), `render.js`
  (fish art), `scene.js` (the cove), `hud.js` (panels and gauges),
  `input.js`, `sound.js`, `shots.js`, `main.js` (boot and loop).
- **Entry point:** `node main.ts` copies `game/` and `screenshots/` to
  `/output` (or `$MAKEFUN_OUTPUT_DIR`) and writes `dossier.json` via the
  vendored make.fun library with this bounty's caps. `node serve.ts` serves
  the game at http://localhost:8080 for local play; opening
  `game/index.html` from disk works too.

## License

MIT — see [LICENSE](LICENSE).
