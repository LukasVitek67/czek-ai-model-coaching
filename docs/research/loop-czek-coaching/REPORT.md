# Průběžná zpráva – smyčka czek-ai model coaching (iterace 39)

## Co se v této iteraci změnilo (iterace 39)
1. **Focus judge 38, bod 2 (optional): `test/grader-fallback.js` zpřístupněný i v reviewer sandboxu s
   read-only /tmp.** Test si pořád děil sandbox přes tvrdý `fs.mkdtempSync(path.join(os.tmpdir(), …))`
   – při nepoužitelném `/tmp` (simulace `TMPDIR=/dev/null`, nebo read-only sandbox jako u judge 34/36/38)
   spadl na ENOTDIR ještě před tím, než cokoli otestoval.
2. **Změna:** stejný `makeTempDir` fallback jako `grade.cjs` z iterace 38 – nejdřív `os.tmpdir()` (ctí
   `TMPDIR`), při selhání fallback na repo-local `.tmp-czek/` (gitignore); do spawnutých dcer
   (`grade.cjs`, `coach.mjs`) se.posílá `TMPDIR=<použitý base>`, aby měly taky zapiselny temp.
   Logika testu (3 scénáře fallbacku) nedotčena.
3. **Měření před → po:**
   - PŘED: `TMPDIR=/dev/null node test/grader-fallback.js` → crash `ENOTDIR: mkdtemp
     '/dev/null/czek-fallback-test-XXXXXX'`, exit 1, žádný výsledek.
   - PO: `TMPDIR=/dev/null node test/grader-fallback.js` → **OK 3/3** (A timeout-fallback 2 volání,
     B signal-fallback 2 volání, C coach-retry 2 volání), exit 0. Běžný běh bez simulace: také OK 3/3 –
     fallback nemění chování za normálních podmínek.
   - Regrese: `node test/smoke.js` **PASS** – 249 round records, coverage 7/7 (normal=277 transfer=278
     transfer2=279 transfer3=307 transfer4=283 transfer5=327 transfer6=333), validace 245 submisí clean /
     glitche 2/2 / 0 FP, known-failures 239 (129/130) / 258 (120/130) / 284 (121/130), clause13 fixture
     130/130, two-track fixture 130/130. `node test/smoke-negative.js` **PASS 3/3**.
4. **Stav worktree:** commit `2e73e95` (`fix(test): grader-fallback temp dir falls back to repo-local
   .tmp-czek`) na `loop/czek-coaching`, strom čistý; push dělá driver. Diff = 1 soubor (+18/−3), žádné
   klíče. Změna pravidel ani benchmarku – skóre se nemění (loop formálně uzavřen od iterace 32).
5. **NOTES.md** doplněn o iteraci 39 (120 řádků, pod limitem).

## Co se změnilo v iteraci 38 (předchozí report)
1. **Grader spustitelný i v reviewer sandboxu s read-only /tmp:** `grade.cjs` v rodikovém (ne-electron)
   větvi volal tvrdě `fs.mkdtempSync(path.join(os.tmpdir(), …))` – při nepoužitelném `/tmp` whole grader
   spadl na ENOTDIR/EROFS ještě před spawnem Electrona. Nová funkce `makeTempDir(prefix)` s fallbackem na
   repo-local `.tmp-czek/` + `TMPDIR` pro electron childa.
2. **Měření před → po:** PŘED `TMPDIR=/dev/null node grade.cjs --grade submissions/round-284.css` → crash
   ENOTDIR; PO → grader doběhne a vrátí **121/130** (known-failure skóre kola 284). `node test/smoke.js`
   PASS (249 rec, 7/7); `TMPDIR=/dev/null node test/smoke.js` PASS; negative 3/3.
3. **Evidence parity:** všech 7 `evidence-*.json` regenerováno novým `fixtureHash f0d62ef0…` (= sha256
   nového `grade.cjs`), **publicRows všech 7 presetů bajtove identické** – změna čistě infrastrukturální.
4. Commit `19b168b`.

## Co se změnilo v iteraci 37
1. **Evidence parity pro iteraci 36:** `docs/research/loop-czek-coaching/iteration-36-smoke-validation.txt`
   – smoke re-run na `bcb7552` potvrdil 249 rec / 7/7 / known-failures 239/258/284 / fixtury 130/130 /
   negative 3/3, `fixtureHash` == sha256(grade.cjs). Bez změny kódu pravidel ani benchmarku. Commit `efda7df`.

## Co se změnilo v iteraci 36
1. **Nový fixture „6" transfer6:** cap splývá přesně s druhým prahem (`cap == T2 == 880`, prahy
   620/880, gutter 71); skryté šířky `[320, 690, 691, 692, 950, 951, 952, 990, 1200, 1440]` stříhají
   hrany T1 i hranu capu; veřejné vzorky `[420, 800, 1300]` ukazují všech 3 stavů.
2. **Měření:** reference 130/130 + codex 130/130; 6 live kol s v10 (328–333, t=0.7 ×4, t=0.2 ×2) =
   **6/6 perfect, průměr 130,00**, vše stop/1/0vr – žádný nový failure mód.
3. Kód: grade.cjs/coach.mjs/smoke (+transfer6 stub), repo BEST.md (best CSS kolo 333, 130/130).
   Testy: smoke PASS (249 rec, 7/7), negative 3/3. Commit `8e1ddcb`.

## Co se změnilo v iteraci 35
1. **Deterministický fixture módu 284 jako aktivní test:** `test/fixtures/round-284-two-track-fix.css`
   = round-284.css + jediný diff (chybějící 2-track stav `.projects`): **před 121/130 → po 130/130**.
2. Integrace do smoke (known-failure blok 284 přegrádovává fixture a žádá 130/130). Evidence
   `iteration-35-smoke-validation.txt`. Testy: smoke PASS (243 rec, 6/6), negative 3/3. Commit `1230b69`.

## Co se změnilo v iteraci 34
1. **Zhuštění odhadu glitch rate na transfer5:** 20 čerstvých kol s v10 při t=0.7 (308–327) – všechna
   130/130, průměr 130,00. Statistika: před 12/12 (horní mez ≈ 25 %), po **32/32** (horní mez ≈ 9,4 %,
   3/32; rule of three, ne důkaz kauzality). Commity `ce94fa7`, `44d0ab9`.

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
| 38 | reviewer-compat graderu (bez změny pravidel/měření) | v10 (beze změny) | – | před: TMPDIR=/dev/null → crash ENOTDIR; po: round-284 121/130 known-failure, smoke PASS i s TMPDIR=/dev/null (249 rec, 7/7, 245 clean/2-2/0 FP, negative 3/3), publicRows 7 presetů bajtove identické, fixtureHash f0d62ef0… == sha256(grade.cjs) |
| **39 (tato iterace)** | **test-compat `test/grader-fallback.js` (bez změny pravidel/měření)** | **v10 (beze změny)** | – | **před: TMPDIR=/dev/null → crash ENOTDIR exit 1; po: grader-fallback OK 3/3 i s TMPDIR=/dev/null i normálně, smoke PASS 249 rec/7/7, negative 3/3** |

## Commits
`2e73e95` (fix(test): grader-fallback temp dir falls back to repo-local .tmp-czek) na `loop/czek-coaching`
– lokální, push dělá driver; dříve `19b168b`, `efda7df`, `8e1ddcb`, `1230b69`, `ce94fa7`, `44d0ab9`,
`ba47261`, `b4a0fbc`, `88abeae`, `f4c40be`, `976daf2`, `b87d20e`, `83c6f0a`, `12acf90`, `82aff1d`,
`594a7b5`, `ea41a70`, `74f1471` (accepted, na origin přes `22d70f5`), `95d6456`, `785bbe7`, `1ea7a08`,
`530fef6`, `7f839e7`, `b58dba0`, `d92bbb8`, `d944bbf`, `47c6f8e`, `990c9e9`, `6bc3d6a`, `4f07565`,
`d0f4aef`, `78885ea`, `6082a64`, `430ade4`, `f77fa96`. Strom čistý.

## Co je OTVŘENÉ příště
- Loop zůstává formálně uzavřen (iterace 32); benchmark skóre se už nehýbe. Od iterace 38–39 projde smoke
  i grader-fallback test i v sandboxu s read-only /tmp, takže judge/reviewer mají kdekoliv co převerifikovat.
- zbývá jen: (a) formální ukončení (`strata-loop stop czek-coaching` – decision drivera/uživatele)
  a push zbývajících lokálních commitů (`efda7df`, `19b168b`, `2e73e95`); (b) root-cause nového živého
  glitche, pokud driver najde jiný mód, deterministickým fixturem – další vzorkování transfer5/transfer6
  nedoporucuji.
- Known-failure kontroly 239/258/284 a fixtury clause13 + two-track zůstávají v smoke jako regresní síť.

Neověřené na tomto PC: nic – grader i trasa modelu běží native na Linuxu (Electron headless);
testy vyžadující Windows se v repozitáři nejsou.
