// main.ts — hands the Four-Season Garden entry to make.fun.
// Copies game/ and screenshots/ into the output directory, then writes
// /output/dossier.json with buildDossier from vendor/makefun-game.ts.
// Node 22+, standard library only; run with `node main.ts`.
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output.
import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { buildDossier } from './vendor/makefun-game.ts';

const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';
const rootDir = new URL('.', import.meta.url).pathname;

function copyTree(name: string): void {
  const src = join(rootDir, name);
  if (!existsSync(src)) throw new Error(`main.ts: missing ${name}/ in the repository`);
  cpSync(src, join(outDir, name), { recursive: true });
}

// The grader mounts /output itself (root-owned, mode 0777): the program
// may write inside it but must never remove, rename or chmod the directory
// itself — removing it fails with EACCES and exits 1. It starts empty, so
// only clear the entries inside it, then copy in fresh files.
mkdirSync(outDir, { recursive: true });
for (const name of readdirSync(outDir)) {
  rmSync(join(outDir, name), { recursive: true, force: true });
}
copyTree('game');
copyTree('screenshots');

const dossier = buildDossier(outDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
});
writeFileSync(join(outDir, 'dossier.json'), dossier);
console.log(`main.ts: wrote ${outDir}/dossier.json (${dossier.length} bytes)`);
