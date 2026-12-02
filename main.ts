// Sunpetal Acres — the hand-in program (Node 22, standard library only).
// It copies this entry's game/ and screenshots/ into /output (or
// MAKEFUN_OUTPUT_DIR) and writes /output/dossier.json with the vendored
// make.fun library, so the gate can check the entry byte for byte.
// Run it from this directory:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
import { cpSync, existsSync, lstatSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';
import { DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The scorer's caps for this competition: the text budget shapes the dossier;
// the rest refuse an entry the scorer would refuse outright.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function copyTree(from: string, to: string): void {
  mkdirSync(to, { recursive: true });
  if (existsSync(from)) cpSync(from, to, { recursive: true });
}

function listProblems(dir: string): string[] {
  // A short, human-readable report of what buildDossier would refuse, so a
  // local run shows every problem at once instead of stopping at the first.
  const problems: string[] = [];
  const gameDir = join(dir, 'game');
  const shotDir = join(dir, 'screenshots');
  const countEntries = (path: string): number => {
    let n = 0;
    for (const entry of readdirSync(path, { withFileTypes: true })) {
      n++;
      if (entry.isDirectory()) n += countEntries(join(path, entry.name));
      else if (!entry.isFile()) problems.push(`dossier: ${join(path, entry.name)} is not a plain file`);
    }
    return n;
  };
  if (!existsSync(join(gameDir, 'index.html'))) problems.push('dossier: game/index.html is missing');
  if (existsSync(gameDir)) {
    const entries = countEntries(gameDir);
    if (entries > 993) problems.push(`dossier cap: game/ has ${entries} files and directories (max 993)`);
  }
  if (existsSync(shotDir)) {
    const shots = readdirSync(shotDir).filter((f) => !f.startsWith('.'));
    if (shots.length > 4) problems.push(`dossier cap: ${shots.length} screenshots (max 4)`);
    for (const shot of shots) {
      const size = lstatSync(join(shotDir, shot)).size;
      if (size > 262144) problems.push(`dossier cap: screenshots/${shot} is ${size} bytes (max 262144)`);
    }
  } else {
    problems.push('dossier: screenshots/ is missing');
  }
  return problems;
}

copyTree(join(here, 'game'), join(outDir, 'game'));
copyTree(join(here, 'screenshots'), join(outDir, 'screenshots'));

try {
  writeFileSync(join(outDir, 'dossier.json'), buildDossier(outDir, caps));
  console.log(`Sunpetal Acres handed in to ${outDir}`);
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  for (const problem of listProblems(outDir)) console.error(problem);
  console.error(`dossier: ${err.message}`);
  process.exitCode = 1;
}
