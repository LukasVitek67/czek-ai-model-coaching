// Iterace 76 (judge 75 bod 2): prvni (validacorom chyteny) pokus se zachova jako
// raw-N.attemptK.txt, aby glitch data (napr. kolo 406) neztratil prepsani regeneraci.
// Test je plne offline (stub callModel, zadne volani Strata, zadne kolo):
//   1) prvni odpoved neplatna (nerovnovazne `()`), druha platna -> rejected delka 1,
//      text rejectu == prvni odpoved, validationRetries=1, attempts=2;
//   2) odpoved platna od prvniho -> rejected prazdne, validationRetries=0;
//   3) obe odpovedi neplatne -> retry cap (1) dosazen, rejected delka 1, vraci se
//      naposledy videne problemy;
//   4) writeAttemptFiles zapise raw-N.attempt1.txt s hlavickou (finish_reason +
//      validation_problems) a textem rejectu; scan cisel kol (^raw-\d+\.txt$) attempt
//      soubor necha citat (regex ho neschopa).
import assert from 'node:assert';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { generateWithRetry, writeAttemptFiles } from '../coach.mjs';

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const VALID_CSS = '.hero { container-type: inline-size; }\n@container q (min-width: 580px) { .card { color: red; } }\n';
// Glitch jako kolo 348: repeat(2, minmax(0, 1fr) bez closing `)` -> validateCss (c).
const BROKEN_CSS = '@container q (min-width: 580px) { .card { grid-template-columns: repeat(2, minmax(0, 1fr); } }\n';

let calls = 0;
const stub = (replies) => async () => {
  const text = replies[Math.min(calls, replies.length - 1)];
  calls++;
  return { text, finish: 'stop', reported: 'stub-model' };
};

// 1) glitch prvniho pokusu -> regenerace -> rejected ulozen
calls = 0;
let r = await generateWithRetry('p', 'stub-model', stub([BROKEN_CSS, VALID_CSS]));
assert.strictEqual(r.validationRetries, 1, '1) validationRetries');
assert.strictEqual(r.attempts, 2, '1) attempts');
assert.strictEqual(r.rejected.length, 1, '1) rejected length');
assert.strictEqual(r.rejected[0].text, BROKEN_CSS, '1) rejected text == prvni odpoved');
assert.ok(r.rejected[0].problems.length > 0, '1) rejected problems nesené');
assert.strictEqual(r.text, VALID_CSS, '1) vysledny text == druha odpoved');

// 2) platna od prvniho -> zero rejected
calls = 0;
r = await generateWithRetry('p', 'stub-model', stub([VALID_CSS]));
assert.strictEqual(r.validationRetries, 0, '2) validationRetries');
assert.strictEqual(r.rejected.length, 0, '2) rejected prazdne');

// 3) obe neplatne -> retry cap, rejected stale 1 (max 1 validation retry)
calls = 0;
r = await generateWithRetry('p', 'stub-model', stub([BROKEN_CSS, BROKEN_CSS]));
assert.strictEqual(r.validationRetries, 1, '3) retry cap');
assert.strictEqual(r.rejected.length, 1, '3) rejected length');
assert.ok(r.validationErrors.length > 0, '3) vraci problemy posledni odpovedi');

// 4) writeAttemptFiles + scan kompatibility
const tmp = path.join(ROOT, '.tmp-czek', `attempt1-test-${process.pid}`);
fs.mkdirSync(tmp, { recursive: true });
try {
  writeAttemptFiles(tmp, 406, r.rejected);
  const f = path.join(tmp, 'raw-406.attempt1.txt');
  assert.ok(fs.existsSync(f), '4) raw-406.attempt1.txt existuje');
  const content = fs.readFileSync(f, 'utf8');
  assert.ok(content.startsWith('finish_reason: stop validation_problems: '), '4) hlavicka');
  assert.ok(content.includes(BROKEN_CSS.trim().slice(0, 30)), '4) text rejectu v souboru');
  // Scan regex pouzity v coach.mjs/smoke.js/css-validation.js attempt soubor necha citat.
  assert.strictEqual(/^raw-(\d+)\.txt$/.test('raw-406.attempt1.txt'), false, '4) scan regex ignoruje attempt');
  assert.strictEqual(/^raw-(\d+)\.txt$/.exec('raw-406.txt')[1], '406', '4) scan regex stale cte raw-N.txt');
} finally {
  fs.rmSync(tmp, { recursive: true, force: true });
}

console.log('attempt1-preservation: OK (4/4 scenaru, 0 volani Strata)');