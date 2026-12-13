// Jádrový test smyčky: grader se spustí přes --evidence a musí vrátit tři veřejné šířky.
const { spawnSync } = require('child_process');
const r = spawnSync(process.execPath, ['grade.cjs', '--evidence'], { encoding: 'utf8', timeout: 120000 });
const line = (r.stdout || '').split('\n').find((l) => l.startsWith('{"publicRows"'));
if (!line) { console.error('grader nevrátil publicRows'); process.exit(1); }
const rows = JSON.parse(line).publicRows;
if (rows.length !== 3) { console.error('očekávány 3 šířky, je ' + rows.length); process.exit(1); }
console.log('OK smoke:', rows.map((x) => x.width).join(','));
