// Single source of truth pro seznam mustCatch glitch submisí (iterace 63, judge 62 bod 2).
// Čtou ji test/smoke.js a test/css-validation.js; test/smoke-negative.js kopíruje tento
// soubor do sandboxu a podle jeho klíčů kopíruje raw-<kolo>.txt submisí. Dřív byl seznam
// hardcodovaný na třech místech a divergence zničila iteraci 61 („zachyceno 2/4“ - reject);
// teď nový glitch přidáš jen sem a sandbox i oba testy ho přesunou automaticky.
module.exports = {
  205: 'truncated',
  207: 'container-query',
  2: 'unbalanced-parens (finish=length truncation)',
  348: 'unbalanced-parens (model glyph: repeat(2, minmax(0, 1fr) bez closing `)`)',
  442: 'not-CSS placeholder (prostý text `@container style placeholders` bez deklarčního bloku, t=1.8 stress)',
};