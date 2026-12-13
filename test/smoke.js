// Jádrový test smyčky: grader se spustí přes --evidence a musí vrátit tři veřejné šířky.
// Navíc assert round records: kola od 90 (retry pipeline) musí mít settings.attempts/finishReason
// a hlavička raw-N.txt s nimi souhlasit; neúspěšné kolo musí nést pole failure. (Trvalý důkaz
// retry pipeline - dřívější kola 1-5 před retry vznikla a mají lower schéma záměrně.)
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
    if (!(Number.isInteger(s.attempts) && s.attempts >= 1 && s.attempts <= 3)) {
      console.error(`round ${round}: spatne attempts=${s.attempts}`); process.exit(1);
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

console.log('OK smoke:', rows.map((x) => x.width).join(','), `| round records OK (${checked})`);