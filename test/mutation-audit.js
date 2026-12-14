// Mutační audit všech 13 graderových assertion (iterace 54, open item judge 51 bod 3):
// iterace 51 odhalila mutačním auditem slepou skříň ve focusOutline a opravila ji (CDP Tab);
// iterace 52 udělala z ostatních assertion jen přehled bez mutací. Tento test provede 13
// cílených mutací passing submise (submissions/round-334.css, 130/130) - každá míří na
// právě jednu assertion - a po každé vyžaduje, aby ji grader detekoval (daný key v errors).
// Jakákoli assertion na mutaci nesáhne = slepá skříň = FAIL. Mutace jsou nezávislé (každá
// gegen baseline), kaskády vedlejších keys se registrovávají, ale neselhávají test.
// Běh: node test/mutation-audit.js (14 gradovacích spawnů, ~30 s).
const { spawnSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const BASE = path.join(ROOT, 'submissions', 'round-334.css');

const base = fs.readFileSync(BASE, 'utf8');

// Nahradí exact string a selže, pokud se v baseline nevyskytuje (mutace by byla neplatná).
function mustReplace(s, from, to) {
  const i = s.indexOf(from);
  if (i < 0) throw new Error('mutační string nenalezen v baseline: ' + JSON.stringify(from.slice(0, 60)));
  if (s.indexOf(from, i + 1) >= 0) throw new Error('mutační string je nejednoznačný: ' + JSON.stringify(from.slice(0, 60)));
  return s.slice(0, i) + to + s.slice(i + from.length);
}

// [jméno, cílová assertion, mutace]
const mutations = [
  ['cap 1120->1119', 'mainWidth', (s) => mustReplace(s, 'min(100vw - 63px, 1120px)', 'min(100vw - 63px, 1119px)')],
  ['hero 2->1 track (>=540)', 'heroTracks', (s) => mustReplace(s, 'grid-template-columns: repeat(2, minmax(0, 1fr));\n    gap: 24px;', 'grid-template-columns: repeat(1, minmax(0, 1fr));\n    gap: 24px;')],
  ['hero gap 24->25 (>=540)', 'heroGap', (s) => mustReplace(s, 'gap: 24px;\n    padding: 48px;', 'gap: 25px;\n    padding: 48px;')],
  ['hero padding 48->47 (>=540)', 'heroPadding', (s) => mustReplace(s, 'padding: 48px;', 'padding: 47px;')],
  ['projects 3->2 track (>=840)', 'projectTracks', (s) => mustReplace(s, 'repeat(3, minmax(0, 1fr))', 'repeat(2, minmax(0, 1fr))')],
  ['projects gap 24->25 (>=840)', 'projectGap', (s) => mustReplace(s, 'grid-template-columns: repeat(3, minmax(0, 1fr));\n    gap: 24px;', 'grid-template-columns: repeat(3, minmax(0, 1fr));\n    gap: 25px;')],
  ['featured span 2->1', 'featureWidth', (s) => mustReplace(s, 'grid-column: span 2;', 'grid-column: span 1;')],
  ['margin-right 2px na ne-feature cards', 'cardWidth', (s) => s + '\n.card:not(.featured) { margin-right: 2px; }\n'],
  ['aspect-ratio 4/3 -> 3/4', 'cardRatio', (s) => mustReplace(s, 'aspect-ratio: 4 / 3;', 'aspect-ratio: 3 / 4;')],
  ['featured barva +1 v modré', 'featureColor', (s) => mustReplace(s, 'rgb(255, 222, 155)', 'rgb(255, 222, 156)')],
  ['card barva +1 v zelené', 'cardColor', (s) => mustReplace(s, 'rgb(218, 234, 224)', 'rgb(218, 234, 225)')],
  ['focus outline 3px -> 2px', 'focusOutline', (s) => mustReplace(s, 'outline: 3px solid currentColor;', 'outline: 2px solid currentColor;')],
  ['remove overflow-wrap: anywhere', 'pageOverflow', (s) => mustReplace(s, 'overflow-wrap: anywhere;\n', '')],
];

// Temp adresář: os.tmpdir() může být read-only (reviewer sandbox), proto fallback .tmp-czek/
// (stejná konvence jako grade.cjs, iterace 38).
function makeTempDir() {
  const bases = [require('os').tmpdir(), path.join(ROOT, '.tmp-czek')];
  for (let i = 0; i < bases.length; i++) {
    try {
      if (i === 1) fs.mkdirSync(bases[1], { recursive: true });
      return fs.mkdtempSync(path.join(bases[i], 'mutaudit-'));
    } catch (e) { /* zkus další base */ }
  }
  throw new Error('nelze vytvořit temp adresář');
}

const tmp = makeTempDir();
const file = path.join(tmp, 'mut.css');

function grade(css) {
  fs.writeFileSync(file, css);
  const g = spawnSync(process.execPath, ['grade.cjs', '--grade', file], {
    cwd: ROOT, encoding: 'utf8', timeout: 60000,
  });
  const line = (g.stdout || '').split('\n').filter((l) => l.startsWith('{"points"')).pop();
  if (!line) throw new Error('grader nevrátil výsledek (exit ' + g.status + '): ' + String(g.stderr || '').slice(-200));
  return JSON.parse(line);
}

const fails = [];
const rows = [];
try {
  // 0) Baseline musí být 130/130 - jinak audit neměří discriminační schopnost.
  const baseline = grade(base);
  if (baseline.points !== 130) fails.push(`baseline round-334.css: očekáváno 130/130, je ${baseline.points}/130`);

  // 1) Každá mutace musí být detekována cílovou assertion.
  for (const [name, key, mutate] of mutations) {
    let css;
    try { css = mutate(base); } catch (e) { fails.push(`${name}: ${e.message}`); continue; }
    const res = grade(css);
    const hit = res.errors.filter((e) => e.key === key);
    const otherKeys = [...new Set(res.errors.map((e) => e.key).filter((k) => k !== key))];
    rows.push({ name, key, points: res.points, errors: res.errors.length, targetHits: hit.length, otherKeys });
    if (hit.length === 0) fails.push(`SLEPÁ SKŘÍŇ: mutace „${name}“ (cíl ${key}) nebyla detekována, skóre ${res.points}/130`);
    if (res.points === 130) fails.push(`mutace „${name}“ dala 130/130 - grader ji neregistruje`);
  }
} finally {
  fs.rmSync(tmp, { recursive: true, force: true });
}

for (const r of rows) {
  console.log(`  ${r.key.padEnd(14)} ${String(r.name).padEnd(38)} ${r.points}/130  cílové err: ${r.targetHits}` +
    (r.otherKeys.length ? `  (kaskáda: ${r.otherKeys.join(', ')})` : ''));
}

if (fails.length) {
  console.error('mutation-audit FAIL:\n- ' + fails.join('\n- '));
  process.exit(1);
}
console.log(`mutation-audit PASS: 13/13 assertion detekováno cílenou mutací (baseline 130/130 + ${rows.length} mutací = ${rows.length + 1} gradovacích běhů)`);