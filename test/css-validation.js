// Test validace CSS (iterace 21, iterace 61): validator musi chytne vsechny znamé glitche
// (kolo 205 useklý začátek, kolo 207 container query na kontejner, kolo 348 + kolo 2
// neuzavřená závorka v deklaraci) a nesmí zaskočit ani jednu ostatní submission.
// Spouští se: node test/css-validation.js (samostatná kontrola, ne smoke.js).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { validateCss } from '../cssvalidate.mjs';
// Single source of truth: test/must-catch-glitches.cjs (iterace 63).
import mustCatch from './must-catch-glitches.cjs';

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const SUB = path.join(ROOT, 'submissions');

function extractCss(text) {
  const fence = text.match(/```(?:css)?\s*\n([\s\S]*?)```/);
  return (fence ? fence[1] : text).trim();
}

// raw-N.txt ma dvoudloucovou hlavicku (finish_reason/attempts/validationRetries), pak text.
function rawBody(file) {
  const raw = fs.readFileSync(file, 'utf8');
  const idx = raw.indexOf('\n\n');
  return idx >= 0 ? raw.slice(idx + 2) : raw;
}

const files = fs.readdirSync(SUB).filter((f) => /^raw-\d+\.txt$/.test(f)).sort();
const CACHE = path.join(ROOT, 'docs', 'research', 'loop-czek-coaching');
// Znamé neúspěšné kolo (score=null v cache recordu, např. prázdná odpověď kolo 96):
// validátor ho musí taky zachytit, ale do false-positive se nepočítá.
let caught = 0;
let falsePositives = [];
const caughtDetail = [];
const knownFailCaught = [];

for (const f of files) {
  const round = parseInt(f.match(/^raw-(\d+)\.txt$/)[1], 10);
  const recFile = path.join(CACHE, `round-${round}.json`);
  const scoreNull = fs.existsSync(recFile) && JSON.parse(fs.readFileSync(recFile, 'utf8')).score === null;
  const problems = validateCss(extractCss(rawBody(path.join(SUB, f))));
  if (problems.length) {
    if (mustCatch[round]) {
      caught++;
      caughtDetail.push(`kolo ${round}: ${problems[0].slice(0, 90)}`);
    } else if (scoreNull) {
      knownFailCaught.push(`kolo ${round}: ${problems[0].slice(0, 90)}`);
    } else {
      falsePositives.push(`kolo ${round}: ${problems.join(' | ').slice(0, 120)}`);
    }
  }
}

// Jednotkové kontroly validateCss na syntetických vstupech.
const unit = [
  ['prázdný text', validateCss('   '), 1],
  ['dobré CSS', validateCss('main { width: 10px; } @container studio (min-width: 600px) { .hero { gap: 24px; } }'), 0],
  ['useklý začátek', validateCss('container-type: inline-size;\nwidth: 1px;\n}\n.hero { gap: 1px; }'), 1],
  ['CQ na main', validateCss('@container studio (min-width: 600px) { main { --x: 1; } }'), 1],
  ['CQ na potomka (main .hero)', validateCss('@container studio (min-width: 600px) { main .hero { gap: 24px; } }'), 0],
  // kolo 348: neuzavřená `(` uvnitř CQ bloku - `{}` vyvážené, `()` ne.
  ['neuzavřená závorka (kolo 348)', validateCss('@container studio (width >= 560px){.projects{grid-template-columns:repeat(2, minmax(0, 1fr)}}'), 1],
  ['vyvážené repeat() uvnitř CQ', validateCss('@container studio (width >= 560px){.projects{grid-template-columns:repeat(2, minmax(0, 1fr))}}'), 0],
  // kolo 442 (t=1.8 stress): prostý text bez deklarčního bloku - žádná rule.
  ['not-CSS placeholder (kolo 442)', validateCss('@container style placeholders'), 1],
  ['CSS jen v komentáři', validateCss('/* nic */'), 1],
];

let fail = 0;
for (const [name, errs, want] of unit) {
  if (errs.length !== want) {
    console.error(`FAIL unit "${name}": čekal ${want} chyb, dostal ${errs.length}: ${errs.join(' | ')}`);
    fail++;
  }
}

console.log(`raw souboru: ${files.length}, glitche zachyceny: ${caught}/${Object.keys(mustCatch).length}, známé neúspěšné kolo zachyceno: ${knownFailCaught.length}, falešné poplachy: ${falsePositives.length}`);
for (const d of caughtDetail) console.log('  CHYTNUTO ' + d);
for (const d of knownFailCaught) console.log('  CHYTNUTO (znamé neúspěšné kolo) ' + d);
for (const fp of falsePositives) { console.error('  FALSE POSITIVE ' + fp); fail++; }
if (caught !== Object.keys(mustCatch).length) { console.error('FAIL: some known glitch not caught'); fail++; }
if (fail) { console.error(`css-validation: FAIL (${fail})`); process.exit(1); }
console.log(`OK css-validation: glitche ${Object.keys(mustCatch).join('/')} zachyceny, ostatní submisie čisté, unit kontroly OK`);