// Test prompt integrity (iterace 43): tvrdé pravidlo TASK.md §3 – prompt pro model smí
// obsahovat jen markup, veřejná pozorování a prahy kontejnerů; ŽÁDNÉ skryté šířky
// graderu ani cílové CSS. Test pro každých 7 presetů vygeneruje prompt přes
// `coach.mjs --dry-run` (publicRows se berou z evidence cache, model se nevolá) a
// kontroluje:
//   (a) skryté šířky grade.cjs (per variant) se v promptu neobjeví jako samostatné
//       číslo (nikoliv podscet – "1771" nebo "77.1" nesmí být vyhodnoceno jako únik),
//   (b) prompt obsahuje přesně 3 veřejné šířky presetu jako řádky pozorování `width Npx:`,
//   (c) v promptu nejsou žádné cílové CSS stopy – markup, pravidla ani pozorování
//       neobsahují složené závorky `{`/`}`; jakákoli CSS pravidla by je prozradila,
//   (d) unit kontroly samotného skeneru čísel na syntetických vstupech.
// Skryté/veřejné šířky se čtou z definice v grade.cjs (stejným parsingem jako
// evidence-cache.js), takže test hlídá i drift fixture vs prompt builder.
// Pozor: --dry-run v coach.mjs nejdřív dotazuje Strata /v1/models (stávající chování).
// Spouští se: node test/prompt-hygiene.js.
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));

const PRESETS = [
  ['0', 'normal'], ['1', 'transfer'], ['2', 'transfer2'], ['3', 'transfer3'],
  ['4', 'transfer4'], ['5', 'transfer5'], ['6', 'transfer6'],
];

// Skryté a veřejné šířky per variant z grade.cjs (single source of truth).
function gradeWidths(variant) {
  const src = fs.readFileSync(path.join(ROOT, 'grade.cjs'), 'utf8');
  const vm = src.match(/const visible = (.+);/);
  const hm = src.match(/const hidden = ([\s\S]*?);\nif \(variant !== '0'\)/);
  if (!vm || !hm) throw new Error('v grade.cjs se nenašla definice visible/hidden');
  const visible = new Function('variant', `return (${vm[1]});`)(variant);
  const hidden = new Function('variant', `return (${hm[1]});`)(variant);
  return { visible, hidden };
}

// Vrací true, pokud se v textu vyskytuje číslo w jako samostatný token
// (není obalené dalšími číslicemi ani tečkou – "1771", "77.1", "0.771" nejsou únik).
function numberIn(text, w) {
  return new RegExp(`(?<![\\d.])${w}(?![\\d.])`).test(text);
}

let fail = 0;

for (const [variant, preset] of PRESETS) {
  const { visible, hidden } = gradeWidths(variant);
  if (visible.length !== 3 || hidden.length !== 10) {
    console.error(`FAIL ${preset}: neočekávaný počet šířek v grade.cjs (visible=${visible.length}, hidden=${hidden.length})`);
    fail++; continue;
  }
  const r = spawnSync(process.execPath, ['coach.mjs', '--dry-run'], {
    cwd: ROOT, encoding: 'utf8', timeout: 60000,
    env: { ...process.env, CZEK_COURSE_TRANSFER: variant },
  });
  if (r.status !== 0) {
    console.error(`FAIL ${preset}: coach.mjs --dry-run ukončen ${r.status}: ${(r.stderr || '').slice(-200)}`);
    fail++; continue;
  }
  const prompt = r.stdout;
  const errs = [];

  // (a) žádné skryté šířky
  for (const w of hidden) {
    if (numberIn(prompt, w)) errs.push(`skrytá šířka ${w} prozrazuje se v promptu`);
  }
  // (b) přesně veřejné šířky jako pozorovací řádky
  const observed = [...prompt.matchAll(/^width (\d+)px:/gm)].map((m) => Number(m[1]));
  if (observed.length !== 3) errs.push(`čekal 3 pozorovací řádky width, je ${observed.length}`);
  for (const w of visible) {
    if (!observed.includes(w)) errs.push(`veřejná šířka ${w} chybí jako pozorovací řádek`);
  }
  // (c) žádné cílové CSS stopy (závorky by se v legit promptu neobjevily)
  if (prompt.includes('{') || prompt.includes('}')) errs.push('prompt obsahuje cílové CSS stopy ({/})');
  // sanity: prompt je prompt, ne prázdný výstup
  if (!prompt.includes('<main>') || !prompt.includes('width thresholds')) errs.push('prompt postrádá markup/prahy');

  if (errs.length) { for (const e of errs) console.error(`FAIL ${preset}: ${e}`); fail++; }
  else console.log(`OK ${preset}: skrytých ${hidden.length} šířek skryto, pozorování ${visible.join('/')}, bez CSS stop`);
}

// Unit kontroly skeneru numberIn na syntetických vstupech.
const unit = [
  ['únik "at 771px"', numberIn('layout switches at 771px now', 771), true],
  ['únik " 320 "', numberIn('value 320 here', 320), true],
  ['únik "(951)"', numberIn('hidden (951) widths', 951), true],
  ['ne: "1771"', numberIn('viewport 1771', 771), false],
  ['ne: "77.1"', numberIn('ratio 77.1x', 771), false],
  ['ne: "0.771"', numberIn('cardRatio 0.771', 771), false],
  ['ne: "3200"', numberIn('main=3200px', 320), false],
  ['ne: měření main=327px', numberIn('main=327px heroTracks=1', 320), false],
];
for (const [name, got, want] of unit) {
  if (got !== want) { console.error(`FAIL unit "${name}": čekal ${want}, dostal ${got}`); fail++; }
}

if (fail) { console.error(`prompt-hygiene: FAIL (${fail})`); process.exit(1); }
console.log('OK prompt-hygiene: 7/7 presetů – prompt bez skrytých šířek a bez cílového CSS, unit kontroly OK');