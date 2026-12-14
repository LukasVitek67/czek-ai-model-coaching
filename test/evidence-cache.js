// Test evidence cache integrity (iterace 42): všech 7 cached evidence JSON v
// docs/research/loop-czek-coaching/ musí (a) nést fixtureHash == sha256(grade.cjs),
// (b) mít preset pole odpovídající názvu souboru, (c) publicRows se 3 řádky v
// očekávaných veřejných šířkách daného presetu a se všemi 13 pozorovacími klíči,
// které grader vrací. Cíl: odhalit drift graderu/fixture vůči cache dřív, než ho
// odhalí nesrovnalost v kolacích. Spouští se: node test/evidence-cache.js.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const CACHE = path.join(ROOT, 'docs', 'research', 'loop-czek-coaching');

const PRESETS = ['normal', 'transfer', 'transfer2', 'transfer3', 'transfer4', 'transfer5', 'transfer6'];

// Veřejné (promptem sdílené) šířky per preset – tytéž hodnoty vidí model.
const WIDTHS = {
  normal: [390, 750, 1280],
  transfer: [420, 810, 1330],
  transfer2: [360, 700, 1400],
  transfer3: [360, 720, 1440],
  transfer4: [600, 800, 1300],
  transfer5: [790, 845, 1300],
  transfer6: [420, 800, 1300],
};

// width + 13 pozorovacích klíčů, které grader (--evidence) ukládá do publicRows.
const ROW_KEYS = [
  'width', 'mainWidth', 'heroTracks', 'heroGap', 'heroPadding', 'projectTracks', 'projectGap',
  'featureWidth', 'cardWidth', 'cardRatio', 'featureColor', 'cardColor', 'focusOutline', 'pageOverflow',
];

function fixtureHash() {
  return crypto.createHash('sha256').update(fs.readFileSync(path.join(ROOT, 'grade.cjs'))).digest('hex');
}

// Čistá kontrola jednoho evidence objektu; vrací seznam chyb (prázdný = OK).
function checkEvidence(obj, preset, hash) {
  const errs = [];
  if (obj.preset !== preset) errs.push(`preset: čekal "${preset}", dostal ${JSON.stringify(obj.preset)}`);
  if (obj.fixtureHash !== hash) errs.push(`fixtureHash: neshoduje se s sha256(grade.cjs)`);
  if (!Array.isArray(obj.publicRows) || obj.publicRows.length !== 3) {
    errs.push(`publicRows: čekal 3 řádky, dostal ${Array.isArray(obj.publicRows) ? obj.publicRows.length : 'ne pole'}`);
    return errs;
  }
  const want = WIDTHS[preset];
  obj.publicRows.forEach((row, i) => {
    if (row.width !== want[i]) errs.push(`publicRows[${i}].width: čekal ${want[i]}, dostal ${row.width}`);
    for (const k of ROW_KEYS) if (!(k in row)) errs.push(`publicRows[${i}] postrádá klíč "${k}"`);
  });
  return errs;
}

// Cross-check: očekávané šířky musí být i v definici `visible` v grade.cjs
// (drift oběma směry – fixture se nesmile zmenšit/rošířit bez vědomí cache).
function gradeVisibleWidths() {
  const src = fs.readFileSync(path.join(ROOT, 'grade.cjs'), 'utf8');
  const m = src.match(/const visible = (.+);/);
  if (!m) return null;
  return new Set((m[1].match(/\d+/g) || []).map(Number));
}

const hash = fixtureHash();
const visibleInGrade = gradeVisibleWidths();
let fail = 0;

for (const preset of PRESETS) {
  const file = path.join(CACHE, `evidence-${preset}.json`);
  if (!fs.existsSync(file)) { console.error(`FAIL: chybí ${path.basename(file)}`); fail++; continue; }
  let obj;
  try { obj = JSON.parse(fs.readFileSync(file, 'utf8')); }
  catch (e) { console.error(`FAIL ${preset}: nejde parsovat (${e.message})`); fail++; continue; }
  const errs = checkEvidence(obj, preset, hash);
  if (visibleInGrade) {
    for (const w of WIDTHS[preset]) if (!visibleInGrade.has(w)) errs.push(`šířka ${w} není v visible definici grade.cjs`);
  } else {
    errs.push('v grade.cjs se nenašla definice `visible`');
  }
  if (errs.length) { for (const e of errs) console.error(`FAIL ${preset}: ${e}`); fail++; }
  else console.log(`OK ${preset}: fixtureHash ${hash.slice(0, 12)}…, šířky ${WIDTHS[preset].join('/')}, ${ROW_KEYS.length} klíčů/řádek`);
}

// Unit kontroly checkEvidence na syntetických vstupech (tampered kópie).
const good = JSON.parse(fs.readFileSync(path.join(CACHE, 'evidence-normal.json'), 'utf8'));
const unit = [
  ['dobrý záznam', checkEvidence(good, 'normal', hash).length, 0],
  ['poskytaný fixtureHash', checkEvidence({ ...good, fixtureHash: 'deadbeef' }, 'normal', hash).length, 1],
  ['špatný preset', checkEvidence({ ...good, preset: 'transfer' }, 'normal', hash).length, 1],
  ['chybějící šířka', checkEvidence({ ...good, publicRows: good.publicRows.map((r, i) => i === 1 ? { ...r, width: 751 } : r) }, 'normal', hash).length, 1],
  ['chybějící klíč v řádku', (() => { const rows = good.publicRows.map((r, i) => i === 2 ? (({ focusOutline, ...rest }) => rest)(r) : r); return checkEvidence({ ...good, publicRows: rows }, 'normal', hash).length; })(), 1],
  ['jen 2 řádky', checkEvidence({ ...good, publicRows: good.publicRows.slice(0, 2) }, 'normal', hash).length, 1],
];
for (const [name, got, want] of unit) {
  if (got !== want) { console.error(`FAIL unit "${name}": čekal ${want} chyb, dostal ${got}`); fail++; }
}

if (fail) { console.error(`evidence-cache: FAIL (${fail})`); process.exit(1); }
console.log('OK evidence-cache: 7/7 presetů konzistentní s sha256(grade.cjs), unit kontroly OK');