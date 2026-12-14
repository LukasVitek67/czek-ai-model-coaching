// Jádrový test smyčky: grader se spustí přes --evidence a musí vrátit tři veřejné šířky.
// Navíc assert round records: kola od 90 (retry pipeline) musí mít settings.attempts/finishReason
// a hlavička raw-N.txt s nimi souhlasit; neúspěšné kolo musí nést pole failure. (Trvalý důkaz
// retry pipeline - dřívější kola 1-5 před retry vznikla a mají lower schéma záměrně.)
// Od iterace 23 běží v tom samém příkazu i CSS validace (cssvalidate.mjs): glitche
// 205/207/2/348 musí být zachyceny a submise se skóre nesmí vyvolat falešný poplach.
// Od iterace 24 sem spada i fixture-variant coverage: vsech fixture variant (reference +
// codex rekonstrukce + nejlepší modelová submise presetu) se přegrádovávají v tom samém běhu.
// Od iterace 31 sem spada i known-failure regresní kontrola kola 284 (transfer5, 121/130).
// Od iterace 66 sem spada i known-failure regresní kontrola kola 359 (transfer5, 120/130,
// focusOutline mód z t=1.5 stresu) + fixture round-359-focus-visible-fix.css (130/130).
// Od iterace 27 sem spada i known-failure regresní kontrola kola 239 (129/130, pageOverflow@320).
const { spawnSync } = require('child_process');
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..');

const r = spawnSync(process.execPath, ['grade.cjs', '--evidence'], { encoding: 'utf8', timeout: 120000 });
const line = (r.stdout || '').split('\n').find((l) => l.startsWith('{"publicRows"'));
if (!line) { console.error('grader nevrátil publicRows'); process.exit(1); }
const rows = JSON.parse(line).publicRows;
if (rows.length !== 3) { console.error('očekávány 3 šířky, je ' + rows.length); process.exit(1); }

const CACHE = path.join(ROOT, 'docs', 'research', 'loop-czek-coaching');
let checked = 0;
for (const f of fs.readdirSync(CACHE)) {
  const m = f.match(/^round-(\d+)\.json$/);
  if (!m) continue;
  const round = parseInt(m[1], 10);
  const rec = JSON.parse(fs.readFileSync(path.join(CACHE, f), 'utf8'));
  const s = rec.settings || {};
  if (rec.score && !(rec.score.points >= 0 && rec.score.points <= rec.score.total)) {
    console.error(`round ${round}: skóre mimo rozsah`); process.exit(1);
  }
  if (!rec.score && !rec.failure) {
    console.error(`round ${round}: score=null bez pole failure`); process.exit(1);
  }
  if (round >= 90) {
    // Iterace 77: strop attempts = 3 tokenove pokusy × (1 + validacni retry). Zivá kolo
    // 411-416 (max_tokens stress) odhalila, ze kolo s validationRetries=1 muze mit az 6
    // pokusu (kolo 416: 3 useklice + 3 na regeneraci); dříve max 3 platilo jen bez retry.
    const maxAttempts = 3 * (1 + (s.validationRetries || 0));
    if (!(Number.isInteger(s.attempts) && s.attempts >= 1 && s.attempts <= maxAttempts)) {
      console.error(`round ${round}: spatne attempts=${s.attempts} (max ${maxAttempts})`); process.exit(1);
    }
    if (!['stop', 'length'].includes(s.finishReason)) {
      console.error(`round ${round}: spatne finishReason=${s.finishReason}`); process.exit(1);
    }
    const raw = path.join(ROOT, 'submissions', `raw-${round}.txt`);
    if (!fs.existsSync(raw)) { console.error(`round ${round}: chybi raw-${round}.txt`); process.exit(1); }
    const hdr = fs.readFileSync(raw, 'utf8').split('\n')[0];
    if (!hdr.includes(`finish_reason: ${s.finishReason}`) || !hdr.includes(`attempts: ${s.attempts}`)) {
      console.error(`round ${round}: raw-${round}.txt hlavicka nesouhlasí s recordem`); process.exit(1);
    }
  }
  checked++;
}
if (checked < 5) { console.error('očekáváno alespoň 5 round records, je ' + checked); process.exit(1); }

// Iterace 23: CSS validace jako součást smoke - loop driver tak kontroluje modelove
// glitche automaticky jedním příkazem (dřív jen samostatný test/css-validation.js).
// Stejná pravidla: známé glitche (205 useklý začátek, 207 CQ na kontejner, 2/348
// neuzavřená závorka v deklaraci) musí být zachyceny, submise s score!=nesmí vyvolat
// falešný poplach, prázdná/kolapsaná odpověď (score=null) je známá chyba a do FP se nepočítá.
const { validateCss } = require('../cssvalidate.mjs');
function extractCss(text) {
  const fence = text.match(/```(?:css)?\s*\n([\s\S]*?)```/);
  return (fence ? fence[1] : text).trim();
}
function rawBody(file) {
  const raw = fs.readFileSync(file, 'utf8');
  const idx = raw.indexOf('\n\n');
  return idx >= 0 ? raw.slice(idx + 2) : raw;
}
// Single source of truth: test/must-catch-glitches.cjs (iterace 63) - smoke-negative.js
// kopíruje tento modul i raw submise podle jeho klicu do sandboxu.
const mustCatch = require('./must-catch-glitches.cjs');
let caught = 0;
let falsePositives = 0;
let validated = 0;
for (const f of fs.readdirSync(path.join(ROOT, 'submissions'))) {
  const m = f.match(/^raw-(\d+)\.txt$/);
  if (!m) continue;
  const round = parseInt(m[1], 10);
  const problems = validateCss(extractCss(rawBody(path.join(ROOT, 'submissions', f))));
  if (!problems.length) { validated++; continue; }
  if (mustCatch[round]) { caught++; continue; }
  const recFile = path.join(CACHE, `round-${round}.json`);
  const scoreNull = fs.existsSync(recFile) && JSON.parse(fs.readFileSync(recFile, 'utf8')).score === null;
  if (!scoreNull) {
    console.error(`round ${round}: validátor nahlásil chybu u submise se score!=null: ${problems.join(' | ')}`);
    process.exit(1);
  }
}
if (caught !== Object.keys(mustCatch).length) {
  console.error(`css validace: očekáváno zachycení glitchů ${Object.keys(mustCatch).join('/')}, zachyceno ${caught}`);
  process.exit(1);
}

// Iterace 24: fixture-variant coverage - vsech fixture variant musi projit gradrem v jednom
// prikazu. Kazda spusteni grade.cjs --grade overi reference CSS (assert uvnitr grade.cjs,
// 130/130), vestanou codex rekonstrukci (radek {"codex":...}) a nejlepsi modelovou submise
// daneho presetu (vyber z round records: nejvyssí skóre, remiza -> novejsi kolo).
// Iterace 30: pridan transfer4 (varianta '4', useke 2-track pasmo 700/780) - perfect submise 280-283.
// Iterace 31: pridan transfer5 (varianta '5', 12px pasmo 770/782 + cap 800) - perfect submise 285-287.
// Iterace 36: pridan transfer6 (varianta '6', cap spliva s druhym prahem: cap == T2 == 880,
// prahy 620/880; prechod 2->3 tracku presne na hrane capu) - perfect submise 328-333.
// Iterace 58: pridan transfer7 (varianta '7', prvni fixture s :hover/:active - 15 testu na
// sirku, CDP mys; prahy 560/880, cap 1040, ramek 2200px bez vnitniho scrollbaru) - perfect
// submise 338.
// Iterace 60: pridan transfer8 (varianta '8', novy gutter 64 - efektivne 79 kvuli scrollbaru -
// + cap 940 lezici 60 px nad prahem T2 880, hrana capu strictne uvnitr 3-track pasma;
// prahy 560/880) - perfect submise 339 (zive kolo t=0.2, prvni pokus).
// Iterace 70: pridan transfer9 (varianta '9', nova geometrie - gutter 72 efektivne 87, prahy
// 640/920, cap 1040 = T2 + 120) - perfect submise 388 (zive kolo t=0.7, prvni pokus).
// Iterace 72: pridan transfer10 (varianta '10', nova geometrie - gutter 0 efektivne 15 kvuli
// scrollbaru, prahy 600/860, cap 900 = T2 + 40; hrany viewport 615/875, hrana capu 915).
// Iterace 74: pridan transfer11 (varianta '11', nova geometrie - gutter 80 efektivne 95, prahy
// 580/920, cap 1010 = T2 + 90; hrany viewport 675/1015, hrana capu 1105).
const VARIANTS = [['0', 'normal'], ['1', 'transfer'], ['2', 'transfer2'], ['3', 'transfer3'], ['4', 'transfer4'], ['5', 'transfer5'], ['6', 'transfer6'], ['7', 'transfer7'], ['8', 'transfer8'], ['9', 'transfer9'], ['10', 'transfer10'], ['11', 'transfer11']];
const covered = [];
for (const [variant, preset] of VARIANTS) {
  let bestRound = 0;
  for (const f of fs.readdirSync(CACHE)) {
    const m = f.match(/^round-(\d+)\.json$/);
    if (!m) continue;
    const round = parseInt(m[1], 10);
    const rec = JSON.parse(fs.readFileSync(path.join(CACHE, f), 'utf8'));
    if (rec.preset !== preset || !rec.score || rec.score.points !== rec.score.total) continue;
    if (!fs.existsSync(path.join(ROOT, 'submissions', `round-${round}.css`))) continue;
    if (round > bestRound) bestRound = round;
  }
  if (!bestRound) { console.error(`fixture coverage: preset ${preset} nema zadnou perfect submisi`); process.exit(1); }
  const g = spawnSync(process.execPath, ['grade.cjs', '--grade', `submissions/round-${bestRound}.css`], {
    encoding: 'utf8', timeout: 120000, env: { ...process.env, CZEK_COURSE_TRANSFER: variant },
  });
  const out = (g.stdout || '').split('\n');
  const codexLine = out.find((l) => l.startsWith('{"codex"'));
  const scoreLine = out.find((l) => l.startsWith('{"points"'));
  if (g.status !== 0 || !codexLine || !scoreLine) {
    console.error(`fixture coverage ${preset} (varianta ${variant}): grader selhal (status ${g.status})`);
    process.exit(1);
  }
  const codex = JSON.parse(codexLine);
  const score = JSON.parse(scoreLine);
  if (codex.codex !== codex.total || score.points !== score.total) {
    console.error(`fixture coverage ${preset}: codex ${codex.codex}/${codex.total}, submise ${score.points}/${score.total}`);
    process.exit(1);
  }
  covered.push(`${preset}=${bestRound}`);
}

// Iterace 27: regresni kontrola known-failure kolu 239 (transfer3, 129/130, jedina chyba
// pageOverflow na 320 px): dlouhe nerasitelne jmeno projektu v .card pretece i po minmax(0,1fr),
// protoze track se scimta, ale text v nem zustane na radce (chybi overflow-wrap). Ocekava presne
// 129/130 touto chybou - kdyz fixture/grader driftuji nebo se CSS odpravi, smoke to znameni.
{
  if (!fs.existsSync(path.join(ROOT, 'submissions', 'round-239.css'))) {
    console.error('known-failure: submissions/round-239.csschybi'); process.exit(1);
  }
  const g = spawnSync(process.execPath, ['grade.cjs', '--grade', 'submissions/round-239.css'], {
    encoding: 'utf8', timeout: 120000, env: { ...process.env, CZEK_COURSE_TRANSFER: '3' },
  });
  const scoreLine = (g.stdout || '').split('\n').find((l) => l.startsWith('{"points"'));
  if (!scoreLine) { console.error('known-failure: grader nevrátil skóre pro round-239'); process.exit(1); }
  const score = JSON.parse(scoreLine);
  const e = score.errors && score.errors[0];
  const ok = score.points === 129 && score.total === 130 && score.errors.length === 1
    && e && e.width === 320 && e.key === 'pageOverflow' && e.expected === false && e.actual === true;
  if (!ok) {
    console.error(`known-failure round 239: očekáváno 129/130 s jedinou chybou pageOverflow@320, je ${score.points}/${score.total} ${JSON.stringify(score.errors)}`);
    process.exit(1);
  }
}

// Iterace 29: known-failure regresní kontrola kola 258 (transfer3, 120/130, všech 10 chyb
// featureColor - bazní .card.featured background vůbec chybí) + deterministický fixture
// test/fixtures/round-258-clause13-fix.css, který dokazuje mechanismus klauzule (13):
// jediný diff oproti submisi je bazová rule .card.featured s background mimo breakpoint
// query a výsledek je 130/130. Tím je barevný mód dokázán bez čekání na nový výskyt u modelu.
{
  if (!fs.existsSync(path.join(ROOT, 'submissions', 'round-258.css'))) {
    console.error('known-failure: submissions/round-258.css chybí'); process.exit(1);
  }
  const g = spawnSync(process.execPath, ['grade.cjs', '--grade', 'submissions/round-258.css'], {
    encoding: 'utf8', timeout: 120000, env: { ...process.env, CZEK_COURSE_TRANSFER: '3' },
  });
  const scoreLine = (g.stdout || '').split('\n').find((l) => l.startsWith('{"points"'));
  if (!scoreLine) { console.error('known-failure: grader nevrátil skóre pro round-258'); process.exit(1); }
  const score = JSON.parse(scoreLine);
  const ok = score.points === 120 && score.total === 130 && score.errors.length === 10
    && score.errors.every((e) => e.key === 'featureColor'
      && e.expected === 'rgb(252, 220, 180)' && e.actual === 'rgb(208, 232, 222)');
  if (!ok) {
    console.error(`known-failure round 258: očekáváno 120/130 se 10x featureColor, je ${score.points}/${score.total}`);
    process.exit(1);
  }
  const f = spawnSync(process.execPath, ['grade.cjs', '--grade', 'test/fixtures/round-258-clause13-fix.css'], {
    encoding: 'utf8', timeout: 120000, env: { ...process.env, CZEK_COURSE_TRANSFER: '3' },
  });
  const fLine = (f.stdout || '').split('\n').find((l) => l.startsWith('{"points"'));
  if (!fLine) { console.error('clause13 fixture: grader nevrátil skóre'); process.exit(1); }
  const fixed = JSON.parse(fLine);
  if (fixed.points !== 130 || fixed.total !== 130) {
    console.error(`clause13 fixture: očekáváno 130/130, je ${fixed.points}/${fixed.total}`);
    process.exit(1);
  }
}

// Iterace 31: known-failure regresní kontrola kola 284 (transfer5, 121/130) - první živý glitch
// na extrémní fixture: model s pravidly v9 vynechal stredni 2-track stav .projects (query na 770 px
// stylovala jen .hero), tak na sirkach 841/842/852 (container 770/771/781 - uvnitr pásma 770-782)
// zustal 1 track. Ocekava presne 121/130 a 9 chyb techto klicu na techto sirkach.
{
  if (!fs.existsSync(path.join(ROOT, 'submissions', 'round-284.css'))) {
    console.error('known-failure: submissions/round-284.css chybí'); process.exit(1);
  }
  const g = spawnSync(process.execPath, ['grade.cjs', '--grade', 'submissions/round-284.css'], {
    encoding: 'utf8', timeout: 120000, env: { ...process.env, CZEK_COURSE_TRANSFER: '5' },
  });
  const scoreLine = (g.stdout || '').split('\n').find((l) => l.startsWith('{"points"'));
  if (!scoreLine) { console.error('known-failure: grader nevrátil skóre pro round-284'); process.exit(1); }
  const score = JSON.parse(scoreLine);
  const ok = score.points === 121 && score.total === 130 && score.errors.length === 9
    && score.errors.every((e) => [841, 842, 852].includes(e.width)
      && ['projectTracks', 'featureWidth', 'cardWidth'].includes(e.key)
      && e.expected !== e.actual);
  if (!ok) {
    console.error(`known-failure round 284: očekáváno 121/130 s 9 chybami 841/842/852 x projectTracks/featureWidth/cardWidth, je ${score.points}/${score.total}`);
    process.exit(1);
  }
  // Iterace 35: deterministicky fixture test/fixtures/round-284-two-track-fix.css - jediny diff
  // oproti submisi 284 je chybějici stredni 2-track stav .projects v existujici query 770px
  // (gap zustava bazovy 16px, featured v 2-track stavu zůstává v jednom traku). Tím je
  // mechanismus glitche dokázán aktivne (121 -> 130), ne jen pasivní known-failure kontrolou.
  const f = spawnSync(process.execPath, ['grade.cjs', '--grade', 'test/fixtures/round-284-two-track-fix.css'], {
    encoding: 'utf8', timeout: 120000, env: { ...process.env, CZEK_COURSE_TRANSFER: '5' },
  });
  const fLine = (f.stdout || '').split('\n').find((l) => l.startsWith('{"points"'));
  if (!fLine) { console.error('two-track fixture: grader nevrátil skóre'); process.exit(1); }
  const fixed = JSON.parse(fLine);
  if (fixed.points !== 130 || fixed.total !== 130) {
    console.error(`two-track fixture: očekáváno 130/130, je ${fixed.points}/${fixed.total}`);
    process.exit(1);
  }
}

// Iterace 51: focusOutline kontrola. Do iterace 51 grader meril outline az po programovem
// focus(), pri kterem :focus-visible nespelne -> assertion porovnavala UA focus ring se sebou
// a kazda sirka outline modelu v :focus-visible prosla (mutace 3px->2px daval 130/130).
// Od iterace 51 grader posila CDP Tab keydown/keyup (reálna klávesnica) -> :focus-visible
// souhlasí a meri se autorské pravidlo. Deterministická mutace round-334.css
// (2px :focus-visible outline) ted musi selhat presne 10x focusOutline (120/130).
{
  const mut = path.join(ROOT, 'test', 'fixtures', 'focus-outline-2px-mut.css');
  if (!fs.existsSync(mut)) { console.error('focus mutace fixture chybí'); process.exit(1); }
  const g = spawnSync(process.execPath, ['grade.cjs', '--grade', 'test/fixtures/focus-outline-2px-mut.css'], {
    encoding: 'utf8', timeout: 120000,
  });
  const scoreLine = (g.stdout || '').split('\n').find((l) => l.startsWith('{"points"'));
  if (!scoreLine) { console.error('focus mutace: grader nevrátil skóre'); process.exit(1); }
  const score = JSON.parse(scoreLine);
  const ok = score.points === 120 && score.total === 130 && score.errors.length === 10
    && score.errors.every((e) => e.key === 'focusOutline' && e.expected === '3px' && e.actual === '2px');
  if (!ok) {
    console.error(`focus mutace: očekáváno 120/130 se 10x focusOutline 3px->2px, ` +
      `je ${score.points}/${score.total} (${score.errors.length} chyb)`);
    process.exit(1);
  }
}

// Iterace 66: known-failure regresní kontrola kola 359 (transfer5, t=1.5, v10) - focusOutline
// failure mód objevený stresem iterace 65: model styluje outline jen .card:focus/-visible a <a>
// zustava na UA prstenu 1px misto pozorovanych 3px. Fixtures test/fixtures/
// round-359-focus-visible-fix.css (jedy diff = a:focus-visible{outline:3px}) dokazuje
// mechanismus klauzule 15 aktivne (120 -> 130). Vzor iteraci 29/35.
{
  if (!fs.existsSync(path.join(ROOT, 'submissions', 'round-359.css'))) {
    console.error('known-failure: submissions/round-359.css chybí'); process.exit(1);
  }
  const g = spawnSync(process.execPath, ['grade.cjs', '--grade', 'submissions/round-359.css'], {
    encoding: 'utf8', timeout: 120000, env: { ...process.env, CZEK_COURSE_TRANSFER: '5' },
  });
  const scoreLine = (g.stdout || '').split('\n').find((l) => l.startsWith('{"points"'));
  if (!scoreLine) { console.error('known-failure: grader nevrátil skóre pro round-359'); process.exit(1); }
  const score = JSON.parse(scoreLine);
  const ok = score.points === 120 && score.total === 130 && score.errors.length === 10
    && score.errors.every((e) => e.key === 'focusOutline' && e.expected === '3px' && e.actual === '1px');
  if (!ok) {
    console.error(`known-failure round 359: očekáváno 120/130 se 10x focusOutline 3px->1px, ` +
      `je ${score.points}/${score.total} (${score.errors.length} chyb)`);
    process.exit(1);
  }
  const f = spawnSync(process.execPath, ['grade.cjs', '--grade', 'test/fixtures/round-359-focus-visible-fix.css'], {
    encoding: 'utf8', timeout: 120000, env: { ...process.env, CZEK_COURSE_TRANSFER: '5' },
  });
  const fLine = (f.stdout || '').split('\n').find((l) => l.startsWith('{"points"'));
  if (!fLine) { console.error('focus-visible fixture: grader nevrátil skóre'); process.exit(1); }
  const fixed = JSON.parse(fLine);
  if (fixed.points !== 130 || fixed.total !== 130) {
    console.error(`focus-visible fixture: očekáváno 130/130, je ${fixed.points}/${fixed.total}`);
    process.exit(1);
  }
}

console.log('OK smoke:', rows.map((x) => x.width).join(','), `| round records OK (${checked})`,
  `| css validace: ${validated} submisí clean, glitche ${caught}/${Object.keys(mustCatch).length} zachyceny, 0 FP`,
  `| fixture coverage ${covered.length}/${VARIANTS.length}: ${covered.join(' ')}`,
  '| known-failure round 239: 129/130 pageOverflow@320',
  '| known-failure round 258: 120/130 10x featureColor | clause13 fixture 130/130',
  '| known-failure round 284: 121/130 chybí 2-track stav .projects | two-track fixture 130/130',
  '| known-failure round 359: 120/130 10x focusOutline | focus-visible fixture 130/130',
  '| focusOutline kontrola: mutace 2px -> 120/130 10x focusOutline (iterace 51)');