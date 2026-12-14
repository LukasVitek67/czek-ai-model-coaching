// Deterministicky test fallbacku graderu pri timeoutu/signalu (iterace 22).
// Falešný electron (ELECTRON_OVERRIDE_DIST_PATH) simuluje zabitého gradera: prvých `fails` volání
// selže podle mode (hang = sleep, kill9 = self-SIGKILL), další jsou úspěšná.
//   A) grade.cjs, hang, fails=1   -> timeout fallback (headless -> bez flagu) -> exit 0, 2 volání
//   B) grade.cjs, kill9, fails=1  -> fallback podle signal (error=null, OOM-style) -> exit 0, 2 volání
//   C) coach --dry-run, killparent, fails=1 -> fake zabije rodice (grade.cjs) SIGKILLem;
//      runGrader v coach.mjs zopakuje -> exit 0, 2 volání (pred: coach throwl bez retry)
// Pred iteraci 22: B i C selhaly (fallback v grade.cjs resil jen result.error; signal bez timeoutu
// ma error=null a coach nemel retry vubec). A projizdela i driv (timeout na Node 26 nastavi
// error=ETIMEDOUT), je tu jako regresni pojistka.
const { spawnSync } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');

const ROOT = path.join(__dirname, '..');
// Temp adresar jako makeTempDir v grade.cjs (iterace 38): os.tmpdir() (cti TMPDIR), kdyz neni
// pouzitelny (read-only /tmp v reviewer sandboxu - ENOTDIR/EROFS na mkdtemp), fallback na
// repo-local .tmp-czek/, aby test slo spustit i tam. Detm (grade.cjs/coach.mjs) posilame
// TMPDIR=tento base, aby meli taky zapiselny temp.
function makeTempDir(prefix) {
  const bases = [os.tmpdir(), path.join(ROOT, '.tmp-czek')];
  let lastErr;
  for (let i = 0; i < bases.length; i++) {
    try {
      if (i === 1) fs.mkdirSync(bases[1], { recursive: true });
      return { dir: fs.mkdtempSync(path.join(bases[i], prefix)), base: bases[i] };
    } catch (e) { lastErr = e; }
  }
  throw lastErr;
}
const { dir: tmp, base: tmpBase } = makeTempDir('czek-fallback-test-');
const dist = path.join(tmp, 'dist');
fs.mkdirSync(dist);
const log = path.join(tmp, 'calls.log');
const cnt = path.join(tmp, 'count');
// Falešný electron: prvých `fails` volání podle mode selže, pak uspěje. `exec sleep` u hangu,
// aby timeout zabil primo sleep (zadny osirely proces). killparent zabije rodice (grade.cjs).
fs.writeFileSync(path.join(dist, 'electron'), `#!/bin/sh
N=$(cat "${cnt}" 2>/dev/null || echo 0)
N=$((N + 1))
echo "$N" > "${cnt}"
printf '%s\\n' "$*" >> "${log}"
MODE=$(cat "${tmp}/mode")
FAILS=$(cat "${tmp}/fails" 2>/dev/null || echo 1)
if [ "$N" -le "$FAILS" ]; then
  case "$MODE" in
    hang) exec sleep 30 ;;
    kill9) kill -9 $$ ;;
    killparent) kill -9 $(ps -o ppid= -p $$ | tr -d ' '); exit 1 ;;
  esac
fi
echo '{"publicRows":[]}'
exit 0
`, { mode: 0o755 });

const readLog = () => (fs.existsSync(log) ? fs.readFileSync(log, 'utf8').trim().split('\n').filter(Boolean) : []);
const reset = (mode, fails) => {
  fs.writeFileSync(path.join(tmp, 'mode'), mode);
  fs.writeFileSync(path.join(tmp, 'fails'), String(fails));
  if (fs.existsSync(log)) fs.unlinkSync(log);
  if (fs.existsSync(cnt)) fs.unlinkSync(cnt);
};
const fail = (msg) => { console.error('FAIL grader-fallback: ' + msg); process.exit(1); };

// Spustí grade.cjs s falešným electronem a krátkým timeoutem; vrací {status, out, lines}.
function runGrade(extraEnv) {
  const r = spawnSync(process.execPath, ['grade.cjs', '--evidence'], {
    cwd: ROOT, encoding: 'utf8', timeout: 60000,
    env: {
      ...process.env, ...extraEnv,
      ELECTRON_OVERRIDE_DIST_PATH: dist, TMPDIR: tmpBase,
      CZEK_GRADER_TIMEOUT_MS: '400',
    },
  });
  return { status: r.status, out: r.stdout || '', lines: readLog() };
}

async function main() {
  // A) timeout hang na prvnim volání -> fallback (headless -> bez flagu) -> exit 0, 2 volání.
  reset('hang', 1);
  const a = runGrade({});
  if (a.status !== 0) fail(`A: exit ${a.status} (očekáváno 0), log=${JSON.stringify(a.lines)}`);
  if (a.lines.length !== 2) fail(`A: počet electron volání ${a.lines.length} (očekáváno 2): ${JSON.stringify(a.lines)}`);
  if (!a.lines[0].includes('--ozone-platform=headless') || a.lines[1].includes('--ozone-platform=headless')) {
    fail(`A: fallback nesledoval headless->plain: ${JSON.stringify(a.lines)}`);
  }
  if (!a.out.includes('{"publicRows"')) fail('A: grader nevratil publicRows');

  // B) self-kill SIGKILL na prvnim volání (error=null, signal!=null) -> fallback -> exit 0, 2 volání.
  reset('kill9', 1);
  const b = runGrade({});
  if (b.status !== 0) fail(`B: exit ${b.status} (očekáváno 0), log=${JSON.stringify(b.lines)}`);
  if (b.lines.length !== 2) fail(`B: počet electron volání ${b.lines.length} (očekáváno 2): ${JSON.stringify(b.lines)}`);
  if (!b.out.includes('{"publicRows"')) fail('B: grader nevratil publicRows');

  // C) coach.mjs --dry-run --no-cache: fake na prvnim volání zabije grade.cjs SIGKILLem
  // (spawnSync vraci error=null, signal=SIGKILL); runGrader v coach.mjs to ma zopakovat
  // -> exit 0, 2 volání. Strata stub (jen /models) BEZI V SAMOSTATNÉM PROCESU - spawnSync
  // v tomhle procesu blokuje event loop a stub by nedokázal odpovdedt (overeno: 180 s
  // deadlock). evidence cache sessiony backup/restore (coach ho po fetchi prepisuje).
  const cacheFile = path.join(ROOT, 'docs', 'research', 'loop-czek-coaching', 'evidence-normal.json');
  const backup = fs.existsSync(cacheFile) ? fs.readFileSync(cacheFile) : null;
  const { spawn } = require('child_process');
  const stub = spawn(process.execPath, ['-e', `
    const http = require('http');
    const server = http.createServer((req, res) => {
      res.setHeader('content-type', 'application/json');
      if (req.url.endsWith('/models')) res.end(JSON.stringify({ data: [{ id: 'stub-model' }] }));
      else { res.statusCode = 500; res.end('{}'); }
    });
    server.listen(0, '127.0.0.1', () => console.log('ready ' + server.address().port));
  `], { stdio: ['ignore', 'pipe', 'ignore'] });
  const stubPort = await new Promise((resolve, reject) => {
    let buf = '';
    stub.stdout.on('data', (d) => {
      buf += d;
      const m = buf.match(/ready (\d+)/);
      if (m) resolve(m[1]);
    });
    stub.on('error', reject);
    setTimeout(() => reject(new Error('stub server nenastartoval')), 10000).unref?.();
  });
  reset('killparent', 1);
  let c;
  try {
    const r = spawnSync(process.execPath, ['coach.mjs', '--dry-run', '--no-cache'], {
      cwd: ROOT, encoding: 'utf8', timeout: 180000,
      env: {
        ...process.env,
        ELECTRON_OVERRIDE_DIST_PATH: dist, TMPDIR: tmpBase,
        CZEK_GRADER_TIMEOUT_MS: '500',
        CZEK_STRATA_URL: `http://127.0.0.1:${stubPort}/v1`,
      },
    });
    c = { status: r.status, out: (r.stdout || '') + (r.stderr || ''), lines: readLog() };
  } finally {
    stub.kill();
    if (backup) fs.writeFileSync(cacheFile, backup);
    else if (fs.existsSync(cacheFile)) fs.unlinkSync(cacheFile);
  }
  if (c.status !== 0) fail(`C: exit ${c.status} (očekáváno 0), log=${JSON.stringify(c.lines)}\n${c.out.slice(-300)}`);
  if (c.lines.length !== 2) fail(`C: počet electron volání ${c.lines.length} (očekáváno 2 - retry runGrader): ${JSON.stringify(c.lines)}`);
  if (!c.out.includes('You write the stylesheet')) fail('C: dry-run nevratil prompt');

  fs.rmSync(tmp, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 });
  console.log('OK grader-fallback: A timeout-fallback (2 volání), B signal-fallback (2 volání), C coach-retry (2 volání)');
}

main().catch((e) => { console.error('FAIL grader-fallback: ' + e.message); process.exit(1); });