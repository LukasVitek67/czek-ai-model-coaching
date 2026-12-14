// Iterace 93 (judge 92 bod 3): dokončení fail-close obrazu - end-to-end retry test.
// Kolo 442 (t=1.8 stress) odhalilo degenerovanou odpověď (30B prostý text místo CSS,
// 13/130); validátor ji od iterace 92 zachytí kontrolou (d), ale dosud nebyl důkaz,
// že CELÉ main() v coach.mjs skutečně regeneruje a glitch data zachová. Test má dvě
// části:
//   A) offline: generateWithRetry na degenerovanou odpověď (kontrola (d)) ->
//      regenerace + rejected uložen; historický kontrfaktual (kolo 442 prošlo
//      validatorem před kontrolou (d): vr=0, 13/130); „CSS jen v komentáři"
//      (judge 92: zvážit jako známý glitch) dnes validátor zachytí;
//   B) end-to-end: stub Strata HTTP server (CZEK_STRATA_URL) + skutečný běh
//      coach.mjs --round 9001: první odpověď = degenerovaný text kola 442,
//      druhá = round-421.css (best normal 130/130). Očekáváno: validationRetries=1,
//      attempts=2, skóre 130/130, gradeOutputHash == baseline, raw-9001.attempt1.txt
//      zachová degenerovaný text, regenerační prompt cituje problém z kontroly (d).
// Stub kolo 9001 se v finally maže (submissions/results/cache) a BEST.md se po
// --refresh-best kontroluje bajtově (musí být identický s předtestním stavem).
// Žádné volání skutečné Straty (jen stub), žádná externí API; grader běží lokálně.
import assert from 'node:assert';
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { fileURLToPath } from 'node:url';

const execFileAsync = promisify(execFile);
import { generateWithRetry, extractCss } from '../coach.mjs';
import { validateCss } from '../cssvalidate.mjs';

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const CACHE = path.join(ROOT, 'docs', 'research', 'loop-czek-coaching');
const ROUND = 9001; // stub kolo - po běhu se maže, aby nezasahovalo do scanu kol a BEST.md
const DEGENERATE = '@container style placeholders'; // přesný text kola 442 (raw-442.txt)
const BASELINE = fs.readFileSync(path.join(ROOT, 'submissions', 'round-421.css'), 'utf8');
const baselineRec = JSON.parse(fs.readFileSync(path.join(CACHE, 'round-421.json'), 'utf8'));

// ---- A) offline: retry logika + validátor ----

// A1) degenerovaná odpověď první -> regenerace na platnou (kontrola (d))
let calls = 0;
const stub = (replies) => async () => {
  const text = replies[Math.min(calls, replies.length - 1)];
  calls++;
  return { text, finish: 'stop', reported: 'stub-model' };
};
calls = 0;
const r = await generateWithRetry('p', 'stub-model', stub([DEGENERATE, BASELINE]));
assert.strictEqual(r.validationRetries, 1, 'A1) validationRetries=1');
assert.strictEqual(r.attempts, 2, 'A1) attempts=2');
assert.strictEqual(r.rejected.length, 1, 'A1) rejected uložen');
assert.strictEqual(r.rejected[0].text, DEGENERATE, 'A1) rejected text == degenerovaná odpověď');
assert.ok(r.rejected[0].problems[0].includes('not CSS'), 'A1) problém z kontroly (d)');
assert.strictEqual(extractCss(r.text), extractCss(BASELINE), 'A1) výsledek == platná odpověď');

// A2) kontrafaktual: kolo 442 za validátoru PŘED kontrolou (d) odpověď prolétla
// (vr=0, 13/130) - dnes validateCss na stejný text vrací přesně 1 chybu.
const rec442 = JSON.parse(fs.readFileSync(path.join(CACHE, 'round-442.json'), 'utf8'));
assert.strictEqual(rec442.settings.validationRetries, 0, 'A2) kolo 442 tehdy bez retry');
assert.strictEqual(rec442.score.points, 13, 'A2) kolo 442 tehdy 13/130');
assert.strictEqual(validateCss(DEGENERATE).length, 1, 'A2) dnes kontrola (d) zachytí');

// A3) „CSS jen v komentáři" (judge 92) - take chyba kontrolou (d), fail-close kompletní
const commentOnly = validateCss('/* TODO: add styles later */');
assert.strictEqual(commentOnly.length, 1, 'A3) odpoved jen z komentare ma 1 chybu');
assert.ok(commentOnly[0].includes('not CSS'), 'A3) hlášení „not CSS"');

// ---- B) end-to-end: stub Strata server + skutečné main() v coach.mjs ----

const bestBefore = fs.readFileSync(path.join(ROOT, 'BEST.md'), 'utf8');
const requests = [];
const server = http.createServer((req, res) => {
  if (req.url.endsWith('/models')) {
    res.setHeader('content-type', 'application/json');
    res.end(JSON.stringify({ data: [{ id: 'stub-model' }] }));
    return;
  }
  let body = '';
  req.on('data', (c) => (body += c));
  req.on('end', () => {
    requests.push(JSON.parse(body));
    const content = requests.length === 1 ? DEGENERATE : BASELINE;
    res.setHeader('content-type', 'application/json');
    res.end(JSON.stringify({ model: 'stub-model', choices: [{ message: { content }, finish_reason: 'stop' }] }));
  });
});
await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
const port = server.address().port;

const artifacts = [
  path.join(ROOT, 'submissions', `raw-${ROUND}.txt`),
  path.join(ROOT, 'submissions', `raw-${ROUND}.attempt1.txt`),
  path.join(ROOT, 'submissions', `round-${ROUND}.css`),
  path.join(ROOT, 'results', `round-${ROUND}.json`),
  path.join(CACHE, `round-${ROUND}.json`),
];
// spawnSync by zablokoval event loop tohohle procesu a stub server by nemohl
  // odpovidat (deadlock); proto execFile asynchronne.
  const runCoach = async (args, env) => {
    try {
      const { stdout, stderr } = await execFileAsync(process.execPath, args, {
        cwd: ROOT, encoding: 'utf8', timeout: 240000, env, maxBuffer: 16 * 1024 * 1024,
      });
      return { status: 0, stdout, stderr };
    } catch (e) {
      return { status: e.code ?? null, stdout: e.stdout || '', stderr: e.stderr || '' };
    }
  };
try {
  const env = { ...process.env, CZEK_STRATA_URL: `http://127.0.0.1:${port}/v1`, ELECTRON_DISABLE_SANDBOX: '1' };
  delete env.CZEK_COURSE_TRANSFER; // preset normal (stub CSS je best normal)
  delete env.CZEK_COACH_RULE; // výchozí v11
  const run = await runCoach(['coach.mjs', '--round', String(ROUND)], env);
  assert.strictEqual(run.status, 0, 'B) coach.mjs exit 0: ' + ((run.stderr || '') + (run.stdout || '')).slice(-400));
  assert.ok(/130\/130/.test(run.stdout), 'B) stdout hlásí 130/130');

  const rec = JSON.parse(fs.readFileSync(path.join(CACHE, `round-${ROUND}.json`), 'utf8'));
  assert.strictEqual(rec.preset, 'normal', 'B) preset normal');
  assert.strictEqual(rec.reportedModel, 'stub-model', 'B) stub model');
  assert.strictEqual(rec.settings.validationRetries, 1, 'B) validationRetries=1');
  assert.strictEqual(rec.settings.attempts, 2, 'B) attempts=2');
  assert.strictEqual(rec.score.points, 130, 'B) skóre 130');
  assert.strictEqual(rec.gradeOutputHash, baselineRec.gradeOutputHash, 'B) hash == baseline');

  const attempt1 = fs.readFileSync(path.join(ROOT, 'submissions', `raw-${ROUND}.attempt1.txt`), 'utf8');
  assert.ok(attempt1.startsWith('finish_reason: stop validation_problems: not CSS'), 'B) attempt1 hlavicka');
  assert.ok(attempt1.includes(DEGENERATE), 'B) attempt1 zachoval degenerovanou odpověď');

  const rawMain = fs.readFileSync(path.join(ROOT, 'submissions', `raw-${ROUND}.txt`), 'utf8');
  assert.ok(rawMain.startsWith('finish_reason: stop attempts: 2 validationRetries: 1'), 'B) raw hlavička');
  assert.strictEqual(extractCss(fs.readFileSync(path.join(ROOT, 'submissions', `round-${ROUND}.css`), 'utf8')),
    extractCss(BASELINE), 'B) round CSS == regenerovaná odpověď');

  // Kauzalita: druhé volání nese regenerační prompt citující problém z kontroly (d).
  assert.strictEqual(requests.length, 2, 'B) 2 volání modelu');
  const msgs = requests[1].messages.map((m) => m.content).join('\n');
  assert.ok(msgs.includes(DEGENERATE), 'B) regenerační prompt obsahuje rejectnutou odpověď');
  assert.ok(msgs.includes('not CSS: response contains no declaration block'), 'B) prompt cituje kontrolu (d)');
} finally {
  server.close();
  for (const f of artifacts) fs.rmSync(f, { force: true });
  const refresh = await runCoach(['coach.mjs', '--refresh-best'], { ...process.env, ELECTRON_DISABLE_SANDBOX: '1' });
  assert.strictEqual(refresh.status, 0, 'B) refresh-best po uklizu');
  assert.strictEqual(fs.readFileSync(path.join(ROOT, 'BEST.md'), 'utf8'), bestBefore, 'B) BEST.md bajtově identický po uklizu');
}

console.log(`degenerate-retry-e2e: OK (A 3 scénáře offline + B end-to-end přes stub Strata; kolo ${ROUND} smazáno, BEST.md bez změny)`);