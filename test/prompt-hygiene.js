// Test prompt integrity (iterace 43): tvrdé pravidlo TASK.md §3 – prompt pro model smí
// obsahovat jen markup, veřejná pozorování a prahy kontejnerů; ŽÁDNÉ skryté šířky
// graderu ani cílové CSS. Test pro každých 9 presetů (od iterace 60) vygeneruje prompt přes
// `coach.mjs --dry-run` (publicRows se berou z evidence cache, model se nevolá) a
// kontroluje:
//   (a) skryté šířky grade.cjs (per variant) se v promptu neobjeví jako samostatné
//       číslo (nikoliv podscet – "1771" nebo "77.1" nesmí být vyhodnoceno jako únik),
//   (b) prompt obsahuje přesně 3 veřejné šířky presetu jako řádky pozorování `width Npx:`,
//   (c) v promptu nejsou žádné cílové CSS stopy – markup, pravidla ani pozorování
//       neobsahují složené závorky `{`/`}`; jakákoli CSS pravidla by je prozradila,
//   (d) v promptu nejsou výsledky graderu (druhá polovina §3: grader vypisuje
//       `{points,total,errors}` / `{codex,total,hiddenViewports,failures}` a skóre
//       ve tvaru N/130 – žádný z těchto tokenů se v promptu neobjeví),
//   (e) unit kontroly samotných skenerů (čísla i grader-tokeny) na syntetických
//       vstupech, včetně hraničních případů ("breakpoint" ≠ "point",
//       "fails" v pravidlech ≠ "failures").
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
  ['4', 'transfer4'], ['5', 'transfer5'], ['6', 'transfer6'], ['7', 'transfer7'],
  ['8', 'transfer8'], ['9', 'transfer9'], ['10', 'transfer10'], ['11', 'transfer11'],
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

// Tokeny výsledků graderu (druhá polovina TASK §3): grade.cjs vrací
// { points, total, errors } (self-check) a { codex, total, hiddenViewports,
// failures } (grade mód); skóre má tvar N/130. Prompt by žádný z nich
// obsahovat neměl. Hranice slov zabraňují false positive: "breakpoint"
// (legitimitní slovo v pravidlech) NENÍ "point" a "fails" (legitimitní v
// pravidlech) NENÍ "failures".
const GRADER_LEAK_PATTERNS = [
  [/\bscore[ds]?\b/i, 'token "score/scores/scored"'],
  [/\bpoints?\b/i, 'token "point/points"'],
  [/\bfailures\b/i, 'token "failures"'],
  [/\bhiddenViewports\b/i, 'token "hiddenViewports"'],
  [/\bhidden\s+widths?\b/i, 'phrase "hidden width(s)"'],
  [/\b\d{1,3}\s*\/\s*130\b/, 'skóre ve tvaru N/130'],
];

// Vrací seznam popisků pro úniky tokenů výsledků graderu v textu (prázdný = clean).
function graderLeaks(text) {
  return GRADER_LEAK_PATTERNS.filter(([re]) => re.test(text)).map(([, label]) => label);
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
  // (d) žádné výsledky graderu (score/points/failures/N-130/hidden widths)
  for (const leak of graderLeaks(prompt)) errs.push(`prompt prozrazuje výsledek graderu: ${leak}`);
  // sanity: prompt je prompt, ne prázdný výstup
  if (!prompt.includes('<main>') || !prompt.includes('width thresholds')) errs.push('prompt postrádá markup/prahy');

  if (errs.length) { for (const e of errs) console.error(`FAIL ${preset}: ${e}`); fail++; }
  else console.log(`OK ${preset}: skrytých ${hidden.length} šířek skryto, pozorování ${visible.join('/')}, bez CSS stop, bez tokenů graderu`);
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

// Unit kontroly skeneru graderLeaks na syntetických vstupech (úniky i legimitní
// text – hranice slov musí odlišit "breakpoint" od "point" a "fails" od "failures").
const unitGrader = [
  ['únik "Score: 130/130"', graderLeaks('Score: 130/130').length, 2],
  ['únik "points: 129"', graderLeaks('points: 129').length, 1],
  ['únik "failures: 2 items"', graderLeaks('failures: 2 items').length, 1],
  ['únik "hiddenViewports: 10"', graderLeaks('hiddenViewports: 10').length, 1],
  ['únik "hidden widths are [...]"', graderLeaks('hidden widths are [320, 771]').length, 1],
  ['únik "129/130"', graderLeaks('you scored 129/130').length, 2],
  ['ne: "breakpoint"', graderLeaks('container breakpoint queries').length, 0],
  ['ne: "breakpoints at thresholds"', graderLeaks('breakpoints at 520px and 980px').length, 0],
  ['ne: "fails the overflow check"', graderLeaks('which fails the overflow check at the narrowest viewport').length, 0],
  ['ne: měření main=327px', graderLeaks('width 390px: main=327px heroTracks=1').length, 0],
];
for (const [name, got, want] of unitGrader) {
  if (got !== want) { console.error(`FAIL unit grader "${name}": čekal ${want}, dostal ${got}`); fail++; }
}

if (fail) { console.error(`prompt-hygiene: FAIL (${fail})`); process.exit(1); }
console.log(`OK prompt-hygiene: ${PRESETS.length}/${PRESETS.length} presetů – prompt bez skrytých šířek, bez cílového CSS a bez tokenů výsledků graderu, unit kontroly OK`);