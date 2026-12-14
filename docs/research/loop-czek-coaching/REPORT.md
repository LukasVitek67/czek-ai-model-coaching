# Průběžná zpráva – smyčka czek-ai model coaching (iterace 42)

## Co se v této iteraci změnilo (iterace 42)
1. **Nový test `test/evidence-cache.js` + zapojení do `test/core-tests.json` (4 → 5 testů).** Cached evidence
   JSONs (`docs/research/loop-czek-coaching/evidence-*.json`) dosud měly `fixtureHash` hlídaný jen ručně; drift
   graderu/fixture vůči cache by odhalila až nesrovnalost v kolacích. Nový test kontroluje:
   - všech 7 presetů: `fixtureHash === sha256(grade.cjs)`, pole `preset` souhlasí s názvem souboru,
     `publicRows` mají 3 řádky v očekávaných veřejných šířkách presetu (normal 390/750/1280 … transfer6 420/800/1300)
     a všech 14 klíčů na řádek (width + 13 pozorovacích);
   - cross-check oběma směry: šířky publicRows musí být i v definici `visible` v `grade.cjs` a naopak;
   - 6 unit kontrol na syntetických vstupech (dobrý záznam, tampered fixtureHash, špatný preset,
     changing šířka, chybějící klíč, jen 2 řádky).
2. **Měření před → po** (verbatim log v `docs/research/loop-czek-coaching/iteration-42-evidence-cache.txt`):
   - PŘED: core-tests.json = 4 testy; `test/evidence-cache.js` neexistoval, integritu cache žádný test
     automaticky neověřoval (poslední ruční kontrola: iterace 37/38, hash f0d62ef0… platný pro všech 7 souborů).
   - PO: core-tests.json = 5 testů; **10/10 běhů exit 0** (sada 5 testů normálně i s `TMPDIR=/dev/null`):
     - `node test/smoke.js` PASS 8,2 s – 249 round records, validace 245 clean / glitche 2/2 / 0 FP,
       coverage 7/7, known-failures 239 (129/130) / 258 (120/130) / 284 (121/130), fixtury 130/130.
     - `node test/smoke-negative.js` PASS 1,1 s – 3/3 scénářů.
     - `node test/grader-fallback.js` OK 1,0 s – 3/3 (timeout/signal/coach-retry).
     - `node test/css-validation.js` OK 0,10 s – 248 raw, glitche 2/2 (205/207), kolo 96, 0 FP, unit OK.
     - `node test/evidence-cache.js` OK 0,07–0,08 s – **7/7 presetů konzistentní** s sha256(grade.cjs)
       `f0d62ef0…`, šířky 3/3 na preset, 14 klíčů/řádek, unit 6/6 OK.
   - **Negative control:** dočasně pozměněný `fixtureHash` v `evidence-normal.json` → test FAILS **exit 1**
     („fixtureHash neshoduje se s sha256(grade.cjs)“); po obnovení souboru **exit 0** (OK 7/7).
3. **Stav worktree:** commit `ccd6e4c` (`test(suite): add evidence-cache integrity check and wire into
   core-tests.json`, 3 soubory +155/−1: nový test + core-tests.json 4→5 + evidence) na `loop/czek-coaching`,
   strom čistý; push dělá driver. Žádné klíče v diffu (scan 0 shod). Změna pravidel ani benchmarku – skóre se
   nemění (loop formálně uzavřen od iterace 32).
4. **NOTES.md** doplněn o iteraci 42, bloky 40–41 sloučeny (111 řádků, pod limitem 120); obsah ověřen diffem
   (zkratka jen odstranila prázdné řádky mezi bloky, žádná data neztracena).

## Co se změnilo v iteraci 41 (předchozí report)
1. **Zapojení `test/css-validation.js` do `test/core-tests.json` (3 → 4 testy)** – 5 unit kontrol `validateCss`
   na syntetických vstupech + diagnostika glitchů 205/207 a známého neúspěšného kola 96. Sada PASS bez i s
   `TMPDIR=/dev/null` (8/8 exit 0). Commit `2a0b641`.
2. Iterace 40: `test/grader-fallback.js` do core-tests.json (2 → 3), commit `c50a2b8`, 6/6 exit 0.
3. Iterace 39: `test/grader-fallback.js` fallback na read-only /tmp (makeTempDir `.tmp-czek/`), commit `2e73e95`.
4. Iterace 38: grader spustitelný v sandboxu s read-only /tmp, commit `19b168b`; publicRows 7 presetů bajtove identické.
5. Iterace 37: evidence parity pro iteraci 36 (`iteration-36-smoke-validation.txt`), commit `efda7df`.
6. Iterace 36: fixture „6“ transfer6 (cap == T2 == 880); 6/6 live perfect, commit `8e1ddcb`.
7. Iterace 35: deterministický fixture módu 284 (121 → 130/130), commit `1230b69`.
8. Iterace 34: glitch rate transfer5 32/32, horní mez ~9,4 %, commity `ce94fa7`, `44d0ab9`.

## Čísla před → po (130 testů, skryté šířky, grader v Chromium/Electron headless)
| kolo | preset | pravidla | teplota | skóre |
|------|---|---|---|---|
| 98–104 | transfer3 | baseline/v1 | 0.2/0.7 | baseline průměr 104; v1 122,25 (3/4) |
| 105–111 | transfer3 | v2 (+100vw) | 0.2 | 6/7 perfect, průměr 128,71 |
| 112–129 | transfer3 | v4 (+2-track stav, +minmax(0,1fr)) | 0.2/0.7 | 18/18 perfect, průměr 130,00 |
| 4/97/134–136 | transfer | baseline | 0.2 | průměr 108,8 (1/5) |
| 137–147 | transfer | v4 | 0.2/0.7 | 127,5 (7/8) / 124,0 (1/3) |
| 148–167 | transfer | v5 | 0.2/0.7 | **20/20 perfect, průměr 130,00** |
| 168–170 | transfer3 | v5 | 0.2 | 3/3 perfect (regrese 0) |
| 171–181 | normal | v5 (vestavěné) | 0.2/0.7 | 5/7 perfect, průměr 127,0 |
| 175–184 | transfer2 | v5 (vestavěné) | 0.2/0.7 | 7/7 perfect, průměr 130,00 |
| 185–197 | transfer/normal | v6 | 0.2/0.7 | 3/3 / 8/10 perfect, průměr 122,2 |
| 198–215 | normal/transfer/transfer3 | v7 | 0.2/0.7 | 16/18 perfect (2 model glitchi: 73, 77) |
| 216–229 | normal | v7 (vestavěné výchozí) | 0.2/0.7 | 14/14 perfect, průměr 130,00 |
| 230–244 | transfer/transfer3 | v7 | 0.2/0.7 | 14/15 perfect, průměr 129,93 |
| 245–246 | normal/transfer3 | v7 + validátor CSS | 0.2 | 2/2 perfect; validace 2/2 glitchů, 0 FP/159 raw |
| 247 | normal | v7 + grader fallback/retry | 0.2 | 130/130; grader-fallback test 3/3 |
| 26 | transfer2 + transfer3 | v7 | 0.7 | 9/9 perfect, průměr 130,00 |
| 27 | transfer3 ×6 + normal + transfer | v8 | 0.2/0.7 | 7/8 perfect; 0× pageOverflow (cíl) |
| 28 | transfer3 ×5 + normal ×3 + transfer ×2 | v9 | 0.2/0.7 | 10/10 perfect; klauzole (13) přidána |
| 29 | transfer3/normal/transfer/transfer2 | v9 | 0.2/0.7 | 5/5 perfect; barevný mód dokázán fixturem |
| 30 | transfer4 (nový – úzké pásmo 700/780) | v9 | 0.2/0.7/1.0/1.2 | 4/4 perfect; žádný nový failure mód |
| 31 | transfer5 (nový – 12px pásmo 770/782 + cap 800) | v9 | 0.2/0.7/1.2 | 3/4 perfect (1× 121 – známý 2-track mód) |
| 32 | transfer5 (repetition – glitch rate) | v9 | 0.2/0.7/1.2 | 6/6 perfect; transfer5 9/10 → loop formálně uzavřen |
| 33 | transfer5 + transfer3 (regrese) | v10 (+14) | 0.2/0.7/1.2 | transfer5 12/12 perfect, průměr 130,00; transfer5 celkem 21/22 |
| 34 | transfer5 (repetition – glitch rate) | v10 | 0.7 | 20/20 perfect, průměr 130,00; v10 transfer5 celkem 32/32, horní mez miss rate ~9,4 % |
| 35 | transfer5 – deterministický fixture módu 284 | v10 (beze změny) | – | fixture 121 → 130/130; aktivní kontrola v smoke; evidence pro reviewery |
| 36 | transfer6 (nový – cap == T2 == 880, hrana capu = přechod 2→3) | v10 | 0.7 ×4, 0.2 ×2 | reference + codex 130/130; 6/6 live perfect, průměr 130,00; smoke coverage 7/7, 249 rec |
| 37 | transfer6 – evidence parity (bez změny pravidel) | v10 (beze změny) | – | re-run smoke na bcb7552 PASS: 249 rec, 7/7, 245 clean/2-2/0 FP, known-failures 239/258/284, fixtury 130/130, negative 3/3; fixtureHash == sha256(grade.cjs) |
| 38 | reviewer-compat graderu (bez změny pravidel/měření) | v10 (beze změny) | – | před: TMPDIR=/dev/null → crash ENOTDIR; po: round-284 121/130 known-failure, smoke PASS i s TMPDIR=/dev/null, publicRows 7 presetů bajtove identické, fixtureHash f0d62ef0… == sha256(grade.cjs) |
| 39 | test-compat `test/grader-fallback.js` (bez změny pravidel/měření) | v10 (beze změny) | – | před: TMPDIR=/dev/null → crash ENOTDIR exit 1; po: grader-fallback OK 3/3 i s TMPDIR=/dev/null i normálně |
| 40 | core-tests wiring `test/grader-fallback.js` (bez změny pravidel/měření) | v10 (beze změny) | – | před: core-tests 3 testy; po: 4 testy ne – 3 testy, sada PASS bez i s TMPDIR=/dev/null (6/6 exit 0) |
| 41 | core-tests wiring `test/css-validation.js` (bez změny pravidel/měření) | v10 (beze změny) | – | před: core-tests 3 testy; po: 4 testy, sada PASS bez i s TMPDIR=/dev/null (8/8 exit 0) |
| **42 (tato iterace)** | **test `test/evidence-cache.js` + core-tests wiring (bez změny pravidel/měření)** | **v10 (beze změny)** | – | **před: core-tests 4 testy, integrita cached evidence jen ručně; po: core-tests 5 testů, 10/10 exit 0 (normálně i s TMPDIR=/dev/null), 7/7 presetů fixtureHash == sha256(grade.cjs) f0d62ef0…, negative control: tampered hash → exit 1, restore → exit 0** |

## Commits
`ccd6e4c` (test(suite): add evidence-cache integrity check and wire into core-tests.json) na `loop/czek-coaching`
– lokální, push dělá driver; dříve `2a0b641`, `c50a2b8`, `2e73e95`, `19b168b`, `efda7df`, `8e1ddcb`, `1230b69`, `ce94fa7`, `44d0ab9`,
`ba47261`, `b4a0fbc`, `88abeae`, `f4c40be`, `b4a0fbc`, `976daf2`, `b87d20e`, `83c6f0a`, `12acf90`, `82aff1d`,
`594a7b5`, `ea41a70`, `74f1471` (accepted, na origin přes `22d70f5`), `95d6456`, `785bbe7`, `1ea7a08`,
`530fef6`, `7f839e7`, `b58dba0`, `d92bbb8`, `d944bbf`, `47c6f8e`, `990c9e9`, `6bc3d6a`, `4f07565`,
`d0f4aef`, `78885ea`, `6082a64`, `430ade4`, `f77fa96`. Strom čistý.

## Co je OTVŘENÉ příště
- Loop zůstává formálně uzavřen (iterace 32); benchmark skóre se už nehýbe. Od iterace 42 je **celá testovací
  sada (5 testů: smoke, smoke-negative, grader-fallback, css-validation, evidence-cache)** trvale v
  `test/core-tests.json`, ověřena i s `TMPDIR=/dev/null` (10/10 exit 0).
- zbývá jen: (a) formální ukončení (`strata-loop stop czek-coaching` – decision drivera/uživatele)
  a push zbývajících lokálních commitů (`efda7df`, `19b168b`, `2e73e95`, `c50a2b8`, `2a0b641`, `ccd6e4c`) –
  push dělá driver, ne smyčka; (b) root-cause nového živého glitche, pokud driver najde jiný mód,
  deterministickým fixturem – další vzorkování transfer5/transfer6 nedoporučuji.
- Known-failure kontroly 239/258/284 a fixtury clause13 + two-track zůstávají v smoke jako regresní síť;
  integrita evidence cache (fixtureHash/šířky/klíče) je od teď trvale pokrytá testem.

Neověřené na tomto PC: nic – grader i trasa modelu běží native na Linuxu (Electron headless);
testy vyžadující Windows se v repozitáři nejsou.
