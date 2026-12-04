// main.ts — the hand-in program for "Vespers of the Reach" (Node 22, stdlib only).
//
// It copies this repository's game/ and screenshots/ into the output directory
// (/output, or $MAKEFUN_OUTPUT_DIR outside the grader) and writes
// /output/dossier.json with buildDossier from the vendored make.fun library.
// The program runs twice and must write the same bytes both times, so it does
// nothing time- or order-dependent: plain recursive copies, then the dossier.
//
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, lstatSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

// The scorer's own caps for this bounty: the dossier text budget, at most 4
// screenshots of 256 KiB each, and game/ under 993 entries / 48 MiB with no
// path over 1000 bytes. buildDossier refuses anything over them.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

/** Count the files and bytes under a directory, following no links. */
function countTree(dir: string): { files: number; bytes: number } {
  let files = 0;
  let bytes = 0;
  const stack = [dir];
  while (stack.length > 0) {
    const current = stack.pop()!;
    for (const entry of readdirSync(current, { withFileTypes: true })) {
      const path = join(current, entry.name);
      if (entry.isDirectory()) stack.push(path);
      else if (entry.isFile()) {
        files += 1;
        bytes += lstatSync(path).size;
      }
    }
  }
  return { files, bytes };
}

/** A short, human summary of what was handed in. */
function handedInSummary(): string {
  const game = countTree(join(out, 'game'));
  const shots = existsSync(join(out, 'screenshots'))
    ? readdirSync(join(out, 'screenshots')).filter((n) => !n.startsWith('.'))
    : [];
  return `handed in: game/ ${game.files} files, ${game.bytes} bytes; screenshots/ ${shots.length} (${shots.join(', ')}); dossier.json written.`;
}

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

try {
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
  console.log(handedInSummary());
} catch (err) {
  if (err instanceof DossierError) {
    console.error(`main.ts: no dossier.json written: ${err.message}`);
    console.error('main.ts: check game/ and screenshots/ against the caps above, then run again.');
    process.exitCode = 1;
  } else {
    throw err;
  }
}
