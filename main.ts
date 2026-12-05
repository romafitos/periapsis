// main.ts — hands PERIAPSIS in. Node 22, standard library only.
// Copies game/ and screenshots/ from beside this file into the output
// directory (/output in the grader, MAKEFUN_OUTPUT_DIR elsewhere), then
// writes dossier.json with the kit's own vendored buildDossier, unchanged.
//
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The scorer's caps: 160 KiB of source text, 4 screenshots of 256 KiB each.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

/** Empty the output directory's contents (never the directory itself). */
function clearContents(dir: string): void {
  mkdirSync(dir, { recursive: true });
  for (const name of readdirSync(dir)) rmSync(join(dir, name), { recursive: true, force: true });
}

/** Copy the game and its screenshots, then write the dossier the judge reads. */
function handIn(): void {
  clearContents(outputDir);
  cpSync(join(repoRoot, 'game'), join(outputDir, 'game'), { recursive: true });
  mkdirSync(join(outputDir, 'screenshots'), { recursive: true });
  const shots = join(repoRoot, 'screenshots');
  if (existsSync(shots)) cpSync(shots, join(outputDir, 'screenshots'), { recursive: true });
  writeFileSync(join(outputDir, 'dossier.json'), buildDossier(outputDir, caps));
}

try {
  handIn();
  console.log('PERIAPSIS handed in to ' + outputDir);
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error('dossier refused: ' + err.message);
  process.exitCode = 1;
}
