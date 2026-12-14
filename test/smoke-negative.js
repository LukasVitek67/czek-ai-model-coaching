// Automatizovaný negative test smoke (iterace 25): dokazuje, že test/smoke.js skutečně SPADNE,
// když validátor nebo fixture coverage regrese - dřív byla negative kontrola jen ruční
// (poškozené CSS přes grader, iterace 24). Sandbox v .tmp-smoke-negative/ (ne /tmp - v judge
// sandboxu bývá read-only): kopie smoke.js + stub grade.cjs (rychlé, bez Electronu) + minimale
// fixture data. Tři scénáře:
//   1) pozitive kontrola: pravý cssvalidate.mjs + stub 130/130  -> smoke OK (exit 0)
//   2) regrese validátoru: cssvalidate vrací [] (glitche 205/207 nechybí) -> smoke FAIL (exit != 0)
//   3) regrese coverage: stub hlásí 129/130                      -> smoke FAIL (exit != 0)
// Fail must contain the failing section's message, otherwise the test would pass on an
// unrelated crash.
const { spawnSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const SANDBOX = path.join(ROOT, '.tmp-smoke-negative');
const CACHE_REL = path.join('docs', 'research', 'loop-czek-coaching');

fs.rmSync(SANDBOX, { recursive: true, force: true });
fs.mkdirSync(path.join(SANDBOX, 'test'), { recursive: true });
fs.mkdirSync(path.join(SANDBOX, 'submissions'), { recursive: true });
fs.mkdirSync(path.join(SANDBOX, CACHE_REL), { recursive: true });

// smoke.js + reálná cache glitch submisí (205 useklý začátek, 207 CQ na kontejner,
// 2 a 348 neuzavřená závorka - iterace 61; sandbox musí mít VŠECHNY mustCatch soubory,
// jinak pozitive kontrola spadne na „zachyceno 2/4"). Iterace 63 (judge 62 bod 2):
// single source of truth = test/must-catch-glitches.cjs - modul se kopíruje do sandboxu
// (smoke.js ho odtud require) a copy-loop se řídí jeho klíči, diverze už nemůže vzniknout.
const MUST_CATCH = require('./must-catch-glitches.cjs');
fs.copyFileSync(path.join(ROOT, 'test', 'smoke.js'), path.join(SANDBOX, 'test', 'smoke.js'));
fs.copyFileSync(path.join(ROOT, 'test', 'must-catch-glitches.cjs'),
  path.join(SANDBOX, 'test', 'must-catch-glitches.cjs'));
for (const n of Object.keys(MUST_CATCH)) {
  fs.copyFileSync(path.join(ROOT, 'submissions', `raw-${n}.txt`), path.join(SANDBOX, 'submissions', `raw-${n}.txt`));
}
// known-failure regresní kontrola (iterace 27) potřebuje submissions/round-239.css
fs.copyFileSync(path.join(ROOT, 'submissions', 'round-239.css'), path.join(SANDBOX, 'submissions', 'round-239.css'));
// known-failure round 258 (iterace 29) potřebuje submissions/round-258.css a fixture clause (13)
fs.copyFileSync(path.join(ROOT, 'submissions', 'round-258.css'), path.join(SANDBOX, 'submissions', 'round-258.css'));
// known-failure round 284 (iterace 31, transfer5) potřebuje submissions/round-284.css
fs.copyFileSync(path.join(ROOT, 'submissions', 'round-284.css'), path.join(SANDBOX, 'submissions', 'round-284.css'));
// known-failure round 359 (iterace 66, transfer5, focusOutline mód) potřebuje submissions/round-359.css
// a fixture s klauzulí 15 (a:focus-visible) - ponaučení iterace 62: každý known-failure MUSÍ být
// zkopírovaný i do sandboxu, jinak smoke.js v sandboxu spadne na chybějícím souboru.
fs.copyFileSync(path.join(ROOT, 'submissions', 'round-359.css'), path.join(SANDBOX, 'submissions', 'round-359.css'));
fs.mkdirSync(path.join(SANDBOX, 'test', 'fixtures'), { recursive: true });
fs.copyFileSync(path.join(ROOT, 'test', 'fixtures', 'round-258-clause13-fix.css'),
  path.join(SANDBOX, 'test', 'fixtures', 'round-258-clause13-fix.css'));
// focusOutline kontrola (iterace 51) potřebuje mutaci 2px :focus-visible outline
fs.copyFileSync(path.join(ROOT, 'test', 'fixtures', 'focus-outline-2px-mut.css'),
  path.join(SANDBOX, 'test', 'fixtures', 'focus-outline-2px-mut.css'));
// fixture klauzule 15 pro round 359 (iterace 66) - až po mkdir fixtures výše
fs.copyFileSync(path.join(ROOT, 'test', 'fixtures', 'round-359-focus-visible-fix.css'),
  path.join(SANDBOX, 'test', 'fixtures', 'round-359-focus-visible-fix.css'));
// pravý validátor pro scénáře 1 a 3; poškozený validátor (vždy []) pro scénář 2
const VALIDATOR = fs.readFileSync(path.join(ROOT, 'cssvalidate.mjs'), 'utf8');
const BROKEN_VALIDATOR = 'export function validateCss() { return []; }\n';

// stub grade.cjs: --evidence -> 3 veřejné šířky; --grade -> codex/points z CZEK_NEG_POINTS (výcho 130).
// Pro round-239.css vždy vrací known-failure výsledek (129/130, jediná chyba pageOverflow@320),
// pro round-258.css known-failure barevného módu (120/130, 10x featureColor) - iterace 29,
// pro round-284.css known-failure chybějícího 2-track stavu (121/130) - iterace 31.
// Pro focus-outline-2px-mut.css known-failure focusOutline (120/130, 10x 3px->2px) - iterace 51.
// Pro round-359.css known-failure focusOutline UA ring (120/130, 10x 3px->1px) - iterace 66.
// Fixture round-258-clause13-fix.css spadá do výchozí větve (130/130).
const STUB_GRADER = `// stub pro negative test - žádný Chromium
const args = process.argv.slice(2);
if (args[0] === '--evidence') {
  console.log('{"publicRows":[{"width":390,"h":600},{"width":750,"h":600},{"width":1280,"h":600}]}');
} else if ((args[args.length - 1] || '').endsWith('round-239.css')) {
  console.log(JSON.stringify({ codex: 130, total: 130, hiddenViewports: 10, failures: [] }));
  console.log(JSON.stringify({ points: 129, total: 130, errors: [{ width: 320, key: 'pageOverflow', expected: false, actual: true }] }));
} else if ((args[args.length - 1] || '').endsWith('round-258.css')) {
  const widths = [320, 575, 576, 577, 1035, 1036, 1037, 1279, 1280, 1400];
  console.log(JSON.stringify({ points: 120, total: 130, errors: widths.map((w) => ({ width: w, key: 'featureColor', expected: 'rgb(252, 220, 180)', actual: 'rgb(208, 232, 222)' })) }));
} else if ((args[args.length - 1] || '').endsWith('round-284.css')) {
  const band = [[841, 377, 770], [842, 378, 771], [852, 383, 781]];
  const errors = [];
  for (const [w, exp, act] of band) {
    errors.push({ width: w, key: 'projectTracks', expected: 2, actual: 1 });
    errors.push({ width: w, key: 'featureWidth', expected: exp, actual: act });
    errors.push({ width: w, key: 'cardWidth', expected: exp, actual: act });
  }
  console.log(JSON.stringify({ codex: 130, total: 130, hiddenViewports: 10, failures: [] }));
  console.log(JSON.stringify({ points: 121, total: 130, errors }));
} else if ((args[args.length - 1] || '').endsWith('round-359.css')) {
  const widths = [320, 840, 841, 842, 852, 853, 854, 870, 871, 1440];
  console.log(JSON.stringify({ codex: 130, total: 130, hiddenViewports: 10, failures: [] }));
  console.log(JSON.stringify({ points: 120, total: 130,
    errors: widths.map((w) => ({ width: w, key: 'focusOutline', expected: '3px', actual: '1px' })) }));
} else if ((args[args.length - 1] || '').endsWith('focus-outline-2px-mut.css')) {
  const widths = [320, 587, 588, 589, 887, 888, 889, 1167, 1168, 1510];
  console.log(JSON.stringify({ codex: 130, total: 130, hiddenViewports: 10, failures: [] }));
  console.log(JSON.stringify({ points: 120, total: 130,
    errors: widths.map((w) => ({ width: w, key: 'focusOutline', expected: '3px', actual: '2px' })) }));
} else {
  const pts = Number(process.env.CZEK_NEG_POINTS || 130);
  console.log(JSON.stringify({ codex: pts, total: 130 }));
  console.log(JSON.stringify({ points: pts, total: 130 }));
}
`;
fs.writeFileSync(path.join(SANDBOX, 'grade.cjs'), STUB_GRADER);

// round records: >=5 záznamů (pravidlo smoke), žádné <90 kolo nepotřebuje raw hlavičku;
// 20-31 jsou perfect submise všech 12 presetů pro fixture coverage (iterace 74: +transfer11)
function writeRound(round, preset, points) {
  fs.writeFileSync(path.join(SANDBOX, CACHE_REL, `round-${round}.json`), JSON.stringify({
    preset, score: { points, total: 130 }, settings: { attempts: 1, finishReason: 'stop', rules: 'v7' },
  }));
}
for (const r of [10, 11, 12, 13, 14, 15]) writeRound(r, 'normal', 130);
[['20', 'normal'], ['21', 'transfer'], ['22', 'transfer2'], ['23', 'transfer3'], ['24', 'transfer4'], ['25', 'transfer5'], ['26', 'transfer6'], ['27', 'transfer7'], ['28', 'transfer8'], ['29', 'transfer9'], ['30', 'transfer10'], ['31', 'transfer11']].forEach(([r, p]) => {
  writeRound(Number(r), p, 130);
  fs.writeFileSync(path.join(SANDBOX, 'submissions', `round-${r}.css`), 'main { color: red }\n');
});

function runSmoke({ validator, negPoints }) {
  fs.writeFileSync(path.join(SANDBOX, 'cssvalidate.mjs'), validator);
  const r = spawnSync(process.execPath, ['test/smoke.js'], {
    cwd: SANDBOX, encoding: 'utf8', timeout: 60000,
    env: { ...process.env, CZEK_NEG_POINTS: String(negPoints) },
  });
  return { status: r.status, out: (r.stdout || '') + (r.stderr || '') };
}

const scenarios = [
  { name: 'pozitive kontrola (pravý validátor + stub 130/130)', validator: VALIDATOR, negPoints: 130,
    expect: 'pass', mustInclude: 'OK smoke' },
  { name: 'regrese validátoru (validateCss vrací [], glitche 205/207 nechybí)', validator: BROKEN_VALIDATOR, negPoints: 130,
    expect: 'fail', mustInclude: 'css validace' },
  { name: 'regrese fixture coverage (stub hlásí 129/130)', validator: VALIDATOR, negPoints: 129,
    expect: 'fail', mustInclude: 'fixture coverage' },
];

let passed = 0;
for (const s of scenarios) {
  const { status, out } = runSmoke(s);
  const okExit = s.expect === 'pass' ? status === 0 : status !== 0;
  const okMsg = out.includes(s.mustInclude);
  if (okExit && okMsg) { passed++; console.log(`PASS ${s.name}: exit ${status}, zpráva obsahuje "${s.mustInclude}"`); }
  else {
    console.error(`FAIL ${s.name}: exit ${status} (očekáváno ${s.expect}), contains("${s.mustInclude}")=${okMsg}`);
    console.error(out.split('\n').slice(-3).join('\n'));
  }
}

fs.rmSync(SANDBOX, { recursive: true, force: true });
if (passed !== scenarios.length) { console.error(`smoke-negative: ${passed}/${scenarios.length} scénářů`); process.exit(1); }
console.log(`OK smoke-negative: ${passed}/${scenarios.length} scénářů - smoke genuine spadne na regresi validátoru i coverage`);