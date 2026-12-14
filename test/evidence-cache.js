// Test evidence cache integrity (iterace 42; od iterace 60 všech 9 cached evidence JSON v
// docs/research/loop-czek-coaching/ musí (a) nést fixtureHash == sha256(grade.cjs),
// (b) mít preset pole odpovídající názvu souboru, (c) publicRows se 3 řádky v
// očekávaných veřejných šířkách daného presetu a se všemi pozorovacími klíči,
// které grader vrací (13 standardně; transfer7 od iterace 58 i hoverColor/activeColor).
// Cíl: odhalit drift graderu/fixture vůči cache dřív, než ho odhalí nesrovnalost
// v kolacích. Spouští se: node test/evidence-cache.js.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const CACHE = path.join(ROOT, 'docs', 'research', 'loop-czek-coaching');

const PRESETS = ['normal', 'transfer', 'transfer2', 'transfer3', 'transfer4', 'transfer5', 'transfer6', 'transfer7', 'transfer8', 'transfer9', 'transfer10', 'transfer11'];

// Veřejné (promptem sdílené) šířky per preset – tytéž hodnoty vidí model.
const WIDTHS = {
  normal: [390, 750, 1280],
  transfer: [420, 810, 1330],
  transfer2: [360, 700, 1400],
  transfer3: [360, 720, 1440],
  transfer4: [600, 800, 1300],
  transfer5: [790, 845, 1300],
  transfer6: [420, 800, 1300],
  transfer7: [390, 800, 1300],
  transfer8: [420, 800, 1300],
  transfer9: [420, 860, 1300],
  transfer10: [420, 700, 1300],
  transfer11: [420, 760, 1300],
};

// Klíče navíc mimo standardních 13 (iterace 58: transfer7 meri i :hover/:active).
const EXTRA_ROW_KEYS = { transfer7: ['hoverColor', 'activeColor'] };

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
  const keys = [...ROW_KEYS, ...(EXTRA_ROW_KEYS[preset] || [])];
  obj.publicRows.forEach((row, i) => {
    if (row.width !== want[i]) errs.push(`publicRows[${i}].width: čekal ${want[i]}, dostal ${row.width}`);
    for (const k of keys) if (!(k in row)) errs.push(`publicRows[${i}] postrádá klíč "${k}"`);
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
  else console.log(`OK ${preset}: fixtureHash ${hash.slice(0, 12)}…, šířky ${WIDTHS[preset].join('/')}, ${ROW_KEYS.length + (EXTRA_ROW_KEYS[preset] || []).length} klíčů/řádek`);
}

// Round records – konvence od iterace 49 (judge 48 bod 2): každý nový kolo v coach.mjs nese
// gradeOutputHash = sha256(verbatim řádek výstupu grádu vč. konce řádku), takže další
// iterace mohou měření bajtove porovnat (determinismus přegrádování, drift grádu).
// Baseline: round-334.json – backfill v iteraci 49, 3x přegrádováno bajtove identicky.
const BASELINE_ROUND_HASH = '6426ea606ccaa70f7d1dc6f7e09c0b77650423d67296efe6d924327e9028031e';
function checkRoundHash(obj) {
  const h = obj.gradeOutputHash;
  if (typeof h !== 'string' || !/^[0-9a-f]{64}$/.test(h)) return [`gradeOutputHash: neplatny format (${JSON.stringify(h)})`];
  return [];
}
const baselineRound = path.join(CACHE, 'round-334.json');
if (!fs.existsSync(baselineRound)) { console.error('FAIL: chybí round-334.json (baseline gradeOutputHash)'); fail++; }
else {
  const r334 = JSON.parse(fs.readFileSync(baselineRound, 'utf8'));
  const errs = checkRoundHash(r334);
  if (r334.gradeOutputHash !== BASELINE_ROUND_HASH) errs.push(`round-334: hash ${r334.gradeOutputHash} ≠ baseline ${BASELINE_ROUND_HASH}`);
  if (errs.length) { for (const e of errs) console.error(`FAIL round-334: ${e}`); fail++; }
  else console.log(`OK round-334: gradeOutputHash ${BASELINE_ROUND_HASH.slice(0, 12)}… (baseline)`);
}
for (const f of fs.readdirSync(CACHE).filter((x) => /^round-\d+\.json$/.test(x))) {
  const obj = JSON.parse(fs.readFileSync(path.join(CACHE, f), 'utf8'));
  if (!('gradeOutputHash' in obj)) continue; // starší záznamy (před iterací 49) konvenci neprošly
  // Iterace 77: neohodnocené failure kolo (score=null, grader vůbec neběžel - např. kolo 411
  // s max_tokens=256) má gradeOutputHash null a je to legitimní; konvence platí jen pro
  // ohodnocená kolo.
  if (obj.gradeOutputHash === null && !obj.score) continue;
  const errs = checkRoundHash(obj);
  if (errs.length) { for (const e of errs) console.error(`FAIL ${f}: ${e}`); fail++; }
}

// Unit kontroly checkEvidence na syntetických vstupech (tampered kópie).
const good = JSON.parse(fs.readFileSync(path.join(CACHE, 'evidence-normal.json'), 'utf8'));
const unit = [
  ['round hash v pořádku', checkRoundHash({ gradeOutputHash: BASELINE_ROUND_HASH }).length, 0],
  ['round hash tampered', checkRoundHash({ gradeOutputHash: 'deadbeef' }).length, 1],
  ['round hash chybí', checkRoundHash({}).length, 1],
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
console.log(`OK evidence-cache: ${PRESETS.length}/${PRESETS.length} presetů konzistentní s sha256(grade.cjs), round-334 gradeOutputHash = baseline, unit kontroly OK`);