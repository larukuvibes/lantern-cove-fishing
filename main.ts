// Lantern Cove — make.fun entry point.
//
// The scorer runs `node main.ts` and expects /output to hold game/,
// screenshots/ and a dossier.json describing them. This program copies the
// two folders from beside itself into the output directory, then asks the
// vendored make.fun library to build the dossier with this bounty's caps.
// Node 22 standard library only; no build step, no install.

import { cpSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError } from './vendor/makefun-game.ts';

// Where the entry lives (this file's folder) and where output goes. The
// MAKEFUN_OUTPUT_DIR override lets us verify locally without touching /output.
const entryDir = dirname(fileURLToPath(import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Caps for the "Make the best fishing game" bounty gate. Passing them here
// means a local run fails exactly where the scorer would refuse the entry.
const CAPS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function copyEntryFolders(): void {
  mkdirSync(outputDir, { recursive: true });
  for (const folder of ['game', 'screenshots']) {
    cpSync(join(entryDir, folder), join(outputDir, folder), { recursive: true });
  }
}

function writeDossier(): void {
  const dossier = buildDossier(outputDir, CAPS);
  writeFileSync(join(outputDir, 'dossier.json'), dossier);
  console.log(`Lantern Cove: dossier.json written (${dossier.length} bytes) to ${outputDir}`);
}

try {
  copyEntryFolders();
  writeDossier();
} catch (error) {
  if (error instanceof DossierError) {
    console.error(`Lantern Cove: dossier refused — ${error.message}`);
    process.exitCode = 1;
  } else {
    throw error;
  }
}
