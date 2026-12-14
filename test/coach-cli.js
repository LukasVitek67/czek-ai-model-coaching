// Test CLI kontraktu coach.mjs (iterace 53, open item iterace 52): dřív `--help` flag nebyl
// znám a tichem spustil platné Normální kolo. Test měří exit codes a že žádný ze spinnerů
// nespustí kolo (počet round souborů se nemění). Negative control: neznámý flag -> exit 2.
// Spouští se: node test/coach-cli.js (samostatná kontrola, ne smoke.js).
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const CACHE = path.join(ROOT, 'docs', 'research', 'loop-czek-coaching');
const SUB = path.join(ROOT, 'submissions');
const RES = path.join(ROOT, 'results');

function roundFileCount() {
  let n = 0;
  for (const dir of [CACHE, SUB, RES]) {
    if (!fs.existsSync(dir)) continue;
    for (const f of fs.readdirSync(dir)) {
      if (/^(round-\d+\.(json|css)|raw-\d+\.txt)$/.test(f)) n++;
    }
  }
  return n;
}

function run(args) {
  return spawnSync(process.execPath, [path.join(ROOT, 'coach.mjs'), ...args], {
    cwd: ROOT, encoding: 'utf8', timeout: 90000,
    env: { ...process.env, ELECTRON_DISABLE_SANDBOX: '1' },
  });
}

const fails = [];
const before = roundFileCount();

// 1) --help: exit 0, usage na stdout, zadne kolo.
const help = run(['--help']);
if (help.status !== 0) fails.push(`--help: očekáván exit 0, je ${help.status}`);
if (!help.stdout.includes('Použití: node coach.mjs')) fails.push('--help: stdout neobsahuje usage');
if (!help.stdout.includes('--refresh-best')) fails.push('--help: usage vynechává --refresh-best');

// 2) -h: totéž zkratkou.
const h = run(['-h']);
if (h.status !== 0 || !h.stdout.includes('Použití')) fails.push(`-h: očekáván exit 0 + usage, je ${h.status}`);

// 3) Neznámý flag: exit 2, err + usage, žádné kolo (negative control - dřív by
//    staré chování tichem spustilo Normální kolo).
const bogus = run(['--totally-unknown-flag']);
if (bogus.status !== 2) fails.push(`--totally-unknown-flag: očekáván exit 2, je ${bogus.status}`);
if (!bogus.stderr.includes('neznámý flag')) fails.push('neznámý flag: stderr neobsahuje „neznámý flag“');
if (!bogus.stderr.includes('Použití')) fails.push('neznámý flag: err neobsahuje usage');

// 4) Flag s hodnotou bez hodnoty: exit 2.
const noval = run(['--rules']);
if (noval.status !== 2) fails.push(`--rules bez hodnoty: očekáván exit 2, je ${noval.status}`);
if (!noval.stderr.includes('vyžaduje hodnotu')) fails.push('--rules bez hodnoty: stderr neobsahuje „vyžaduje hodnotu“');

// 5) --dry-run: exit 0 a prompt na stdout (bez volání modelu => zadne round soubory).
const dry = run(['--dry-run']);
if (dry.status !== 0) fails.push(`--dry-run: očekáván exit 0, je ${dry.status}`);
if (dry.stdout.length < 500) fails.push(`--dry-run: podezřele krátký prompt (${dry.stdout.length} B)`);

// 6) Žádný z výše uvedených spinů nesmí vytvořit/rozšířit round soubory.
const after = roundFileCount();
if (after !== before) fails.push(`CLI spustil kolo: round souborů před ${before}, po ${after}`);

if (fails.length) {
  console.error('coach-cli FAIL:\n- ' + fails.join('\n- '));
  process.exit(1);
}
console.log(`coach-cli PASS: --help/-h exit 0 + usage, neznámý flag exit 2, --rules bez hodnoty exit 2, --dry-run exit 0 (${dry.stdout.length} B promptu), round souborů ${before} -> ${after} (beze změny)`);