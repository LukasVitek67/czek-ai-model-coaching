// Jedno kolo coachingu: prompt z fixture -> lokalni Strata model -> CSS -> grader -> results/round-N.json.
// Zadani (TASK.md): prompt obsahuje jen markup, verejna pozorovani a prahy kontejneru.
// Zadne cilove CSS, zadne skryte sirky, zadne vysledky graderu v prvnim promptu.
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const STRATA = process.env.CZEK_STRATA_URL || 'http://127.0.0.1:47831/v1';
const GRADER_ENV = { ...process.env, ELECTRON_DISABLE_SANDBOX: '1' };
const CACHE = path.join(ROOT, 'docs', 'research', 'loop-czek-coaching');
const TRANSFER = process.env.CZEK_COURSE_TRANSFER === '1';
const PRESET = TRANSFER ? 'transfer' : 'normal';

const args = process.argv.slice(2);
const opt = (name, dflt) => {
  const i = args.indexOf(name);
  return i >= 0 && args[i + 1] ? args[i + 1] : dflt;
};
const coaching = opt('--coaching', null);
const modelArg = opt('--model', null);
const dryRun = args.includes('--dry-run');

// Markup a prahy ctreme ze zdroje grade.cjs (jeden zdroj pravdy, nic netvrdime navic).
const gradeSrc = fs.readFileSync(path.join(ROOT, 'grade.cjs'), 'utf8');
const markup = gradeSrc.match(/const markup = '([^']+)';/)[1];
const thresholds = TRANSFER ? [600, 900] : [540, 840];

// Verejna pozorovani: drte z graderu (--evidence), s mezerou na disku, aby se neoverovaly stale dokola.
function publicRows() {
  const cacheFile = path.join(CACHE, `evidence-${PRESET}.json`);
  if (!args.includes('--no-cache') && fs.existsSync(cacheFile)) {
    return JSON.parse(fs.readFileSync(cacheFile, 'utf8')).publicRows;
  }
  const r = spawnSync(process.execPath, ['grade.cjs', '--evidence'], {
    cwd: ROOT, encoding: 'utf8', timeout: 120000, env: GRADER_ENV,
  });
  const line = (r.stdout || '').split('\n').find((l) => l.startsWith('{"publicRows"'));
  if (!line) throw new Error('grader --evidence nevratil publicRows: ' + (r.stderr || '').slice(-300));
  const parsed = JSON.parse(line);
  fs.mkdirSync(CACHE, { recursive: true });
  fs.writeFileSync(cacheFile, JSON.stringify({ preset: PRESET, fetchedAt: new Date().toISOString(), ...parsed }, null, 1));
  return parsed.publicRows;
}

function buildPrompt(rows) {
  const obs = rows.map((r) =>
    `width ${r.width}px: main=${r.mainWidth}px heroTracks=${r.heroTracks} heroGap=${r.heroGap} heroPadding=${r.heroPadding} ` +
    `projectTracks=${r.projectTracks} projectGap=${r.projectGap} featureWidth=${r.featureWidth}px cardWidth=${r.cardWidth}px ` +
    `cardRatio=${r.cardRatio} featureColor=${r.featureColor} cardColor=${r.cardColor} focusOutline=${r.focusOutline} overflow=${r.pageOverflow}`
  ).join('\n');
  return [
    'You write the stylesheet for a small marketing page. Reply with CSS only: no prose, no markdown fences.',
    '',
    'The markup is fixed:',
    markup,
    '',
    'The main element is a container (container queries on its inline size). The layout switches at two width thresholds: ' +
      thresholds[0] + 'px and ' + thresholds[1] + 'px.',
    '',
    'Public observations of the target stylesheet at the three public widths (exact browser measurements):',
    obs,
    '',
    'Write one stylesheet that reproduces these measurements at every width, including widths between and beyond the samples.',
    coaching ? '\nCoaching from the previous attempt:\n' + coaching : '',
  ].join('\n');
}

async function callModel(prompt, model) {
  const res = await fetch(STRATA + '/chat/completions', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({
      model,
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.2,
      // Strata zapocita reasoning tokeny do max_tokens; 2048 odpoved useklo (kolo 1-2).
      max_tokens: 8192,
    }),
    signal: AbortSignal.timeout(300000),
  });
  if (!res.ok) throw new Error(`Strata ${res.status}: ${(await res.text()).slice(0, 300)}`);
  const data = await res.json();
  return {
    text: data.choices?.[0]?.message?.content ?? '',
    finish: data.choices?.[0]?.finish_reason ?? null,
    reported: data.model || model,
  };
}

function extractCss(text) {
  const fence = text.match(/```(?:css)?\s*\n([\s\S]*?)```/);
  return (fence ? fence[1] : text).trim();
}

function grade(cssFile) {
  const r = spawnSync(process.execPath, ['grade.cjs', '--grade', cssFile], {
    cwd: ROOT, encoding: 'utf8', timeout: 120000, env: GRADER_ENV,
  });
  const line = (r.stdout || '').split('\n').reverse().find((l) => l.startsWith('{') && l.includes('"points"'));
  if (!line) throw new Error('grader --grade nevratil vysledek: ' + ((r.stderr || r.stdout) || '').slice(-300));
  return JSON.parse(line);
}

const CATEGORIES = {
  mainWidth: 'width',
  heroTracks: 'layout', heroGap: 'layout', heroPadding: 'layout',
  projectTracks: 'layout', projectGap: 'layout', featureWidth: 'layout', cardWidth: 'layout', cardRatio: 'layout',
  featureColor: 'color', cardColor: 'color',
  focusOutline: 'border',
  pageOverflow: 'overflow',
};

async function main() {
  let round = parseInt(opt('--round', '0'), 10);
  if (!round) {
    const dir = path.join(ROOT, 'submissions');
    round = fs.existsSync(dir)
      ? Math.max(0, ...fs.readdirSync(dir).map((f) => parseInt((f.match(/^round-(\d+)\.css$/) || [])[1] || 0))) + 1
      : 1;
  }
  const models = await (await fetch(STRATA + '/models')).json();
  const model = modelArg || models.data?.[0]?.id;
  if (!model) throw new Error('zaden model na ' + STRATA);

  const prompt = buildPrompt(publicRows());
  if (dryRun) { console.log(prompt); return; }

  const { text, finish, reported } = await callModel(prompt, model);
  const css = extractCss(text);
  if (!css) throw new Error('model nevratil CSS');

  const subDir = path.join(ROOT, 'submissions');
  fs.mkdirSync(subDir, { recursive: true });
  fs.writeFileSync(path.join(subDir, `raw-${round}.txt`), `finish_reason: ${finish}\n\n` + text);
  const cssFile = path.join(subDir, `round-${round}.css`);
  fs.writeFileSync(cssFile, css + '\n');

  const result = grade(cssFile);
  const categories = {};
  for (const e of result.errors) {
    const c = CATEGORIES[e.key] || 'other';
    categories[c] = (categories[c] || 0) + 1;
  }
  const record = {
    round, date: new Date().toISOString(), preset: PRESET,
    requestedModel: model, reportedModel: reported,
    settings: { temperature: 0.2, maxTokens: 8192, coaching: coaching ? 'yes' : 'no', finishReason: finish },
    coaching: coaching || null,
    score: { points: result.points, total: result.total },
    errorCount: result.errors.length,
    categories,
    errors: result.errors,
  };
  const resDir = path.join(ROOT, 'results');
  fs.mkdirSync(resDir, { recursive: true });
  fs.writeFileSync(path.join(resDir, `round-${round}.json`), JSON.stringify(record, null, 1));
  fs.mkdirSync(CACHE, { recursive: true });
  fs.writeFileSync(path.join(CACHE, `round-${round}.json`), JSON.stringify(record, null, 1));
  console.log(`round ${round}: ${result.points}/${result.total} kategorie ${JSON.stringify(categories)}`);
  console.log('chyby: ' + (result.errors.length ? result.errors.map((e) => `${e.width}:${e.key}(${e.actual}/${e.expected})`).join(' ') : 'zadne'));
}

main().catch((e) => { console.error(e.message); process.exit(1); });