# Průběžná zpráva – smyčka czek-ai model coaching (iterace 44)

## Co se v této iteraci změnilo (iterace 44)
1. **Rozšíření `test/prompt-hygiene.js` o přímou kontrolu druhé poloviny TASK §3** (follow-up dle judge 43):
   prompt nesmí obsahovat ani **výsledky graderu**. Nový check (d) skenuje prompt každého z 7 presetů proti
   `GRADER_LEAK_PATTERNS` odvozené ze skutečného výstupu `grade.cjs` (`{points,total,errors}` self-check,
   `{codex,total,hiddenViewports,failures}` grade mód, skóre ve tvaru N/130):
   - tokeny `score/scores/scored`, `point/points`, `failures`, `hiddenViewports`, fráze `hidden width(s)`
     a vzor `N/130` – všechny s hranami slov, takže legitimní znění pravidel neprovokují false positive
     („breakpoint" ≠ „point", „fails" v pravidlech ≠ „failures" – ověřeno unit kontrolami);
   - **+10 unit kontrol** samotného skeneru `graderLeaks` (úniky i legimitní vstupy, včetně hraničních případů).
   Coach.mjs, pravidla i benchmark se nemění; `core-tests.json` zůstává 6 testů.
2. **Měření před → po** (verbatim log v `docs/research/loop-czek-coaching/iteration-44-prompt-hygiene-grader-tokens.txt`):
   - PŘED: test kontroloval jen skryté šířky / pozorování / `{`/`}` stopy; únik tokenů výsledků graderu
     (score/points/failures/N-130) do promptu automaticky neodhalen.
   - PO: rozšířený test na čistém stromě **OK 7/7 presetů** (0 false positive – v10 pravidla obsahují
     „breakpoint"/„fails", které kontrola správně nehlásí), unit 8 + 10 OK.
   - **Negative control:** dočasně vložena řádka `NEGATIVE-CONTROL grader result: score 130/130, points: 130,
     failures: []` do `buildPrompt` → test **FAIL exit 1**, přesně **28 FAIL řádků** (7 presetů × 4 tokeny:
     score, points, failures, N/130); po `git checkout coach.mjs` (diff prázdný) → **exit 0**.
   - **Celá sada 6 testů: 12/12 běhů exit 0** (normálně i s `TMPDIR=/dev/null`): smoke PASS (249 round records,
     validace 245 clean / glitche 2/2 / 0 FP, coverage 7/7, known-failures 239/258/284, fixtury 130/130),
     smoke-negative 3/3, grader-fallback 3/3, css-validation OK, evidence-cache 7/7, prompt-hygiene 7/7.
3. **Stav worktree:** commit `998ed58` (`test(suite): add grader-result token check to prompt-hygiene
   (TASK §3 second half)`, 2 soubory +135/−3: test + evidence) na `loop/czek-coaching`, strom čistý;
   push dělá driver. Žádné klíče v diffu. Změna pravidel ani benchmarku – skóre se nemění
   (loop formálně uzavřen od iterace 32).
4. **NOTES.md** doplněn o iteraci 44 (119 řádků, pod limitem 120).

## Historie (předchozí iterace)
- **Iterace 43:** test `test/prompt-hygiene.js` (5→6 testů, cdaf3d8): 7 presetů --dry-run, skryté šířky z
  grade.cjs jako samostatné tokeny, přesně 3 width pozorovací řádky, žádné `{`/`}` stopy, unit 8;
  negative control (únik 320px) → exit 1, revert → exit 0; 12/12 exit 0.
- **Iterace 42:** test `test/evidence-cache.js` (4→5 testů, ccd6e4c): 7/7 cached evidence fixtureHash ==
  sha256(grade.cjs), publicRows 3 řádky/14 klíčů na preset, 6 unit kontrol; 10/10 exit 0 s i bez
  TMPDIR=/dev/null; negative control tampered hash → exit 1.
- **Iterace 41:** `test/css-validation.js` do core-tests.json (3→4, 2a0b641); 8/8 exit 0.
- **Iterace 40:** `test/grader-fallback.js` do core-tests.json (2→3, c50a2b8); 6/6 exit 0.
- **Iterace 39:** grader-fallback fallback na read-only /tmp (makeTempDir `.tmp-czek/`, 2e73e95), OK 3/3 i s
  TMPDIR=/dev/null.
- **Iterace 38:** grader spustitelný v sandboxu s read-only /tmp (19b168b); publicRows 7 presetů bajtove
  identické.
- **Iterace 37:** evidence parity iterace 36 (efda7df): re-run smoke PASS 249 rec / 7/7 / 245 clean / 2-2 /
  0 FP / known-fail 239/258/284 / fixtury 130/130 / negative 3/3.
- **Iterace 36–32:** fixture „6" transfer6 (cap == T2 == 880) 6/6 live perfect; fixture „5" transfer5 a
  pravidlo v10 (+14) → transfer5 32/32 perfect, LOOP formálně uzavřen (130/130).
- Dříve: v1–v10 pravidla (iterace 8–33), validátor CSS + retry (21), grader fallback (22–25), known-failure
  kontroly 239/258/284 + fixtury clause13/two-track v smoke (27–35), vestavba pravidel do coach.mjs (17, 19).

## Čísla před → po (130 testů, skryté šířky, grader v Chromium/Electron headless)
| kolo | preset | pravidla | teplota | skóre |
|------|---|---|---|---|
| 98–111 | transfer3 | baseline/v1/v2 | 0.2 | baseline průměr 104 → v2 6/7, 128,71 |
| 112–129 | transfer3 | v4 | 0.2/0.7 | 18/18 perfect, průměr 130,00 |
| 134–167 | transfer | baseline→v4→v5 | 0.2/0.7 | baseline 108,8 → v5 20/20 perfect |
| 171–215 | normal/transfer2/3 | v5–v7 | 0.2/0.7 | 5/7 → 16/18 perfect (průběžně 122–130) |
| 216–244 | normal/transfer/transfer3 | v7 | 0.2/0.7 | 14/14 + 14/15 perfect, průměr 129,93 |
| 245–247 | + validátor CSS + grader fallback | v7 | 0.2 | 2/2 perfect; glitche 2/2, 0 FP |
| 255–279 | barevný mód dokázán fixturem; v8/v9 | v8/v9 | 0.2/0.7 | 7/8 → 10/10 → 5/5 perfect |
| 280–283 | transfer4 (úzké pásmo 700/780) | v9 | 0.2–1.2 | 4/4 perfect; žádný nový failure mód |
| 284–327 | transfer5 (12px pásmo, cap 800) | v9/v10 | 0.2–1.2 | v9 9/10; v10 32/32 perfect, miss-rate mez ~9,4 % |
| 328–333 | transfer6 (cap == T2 == 880) | v10 | 0.7/0.2 | 6/6 perfect, průměr 130,00; smoke coverage 7/7 |
| 334+ | bez nových živých kol (loop uzavřen) | v10 | – | iterative test-compat: iterace 38–43 |
| **44 (tato iterace)** | **prompt-hygiene: +kontrola tokenů výsledků graderu (bez změny pravidel/měření)** | **v10 (beze změny)** | – | **před: únik score/points/failures/N-130 do promptu neodhalen; po: 7/7 presetů clean (0 FP), negative control 28 FAIL → exit 1, revert → exit 0, sada 12/12 exit 0 (normálně i s TMPDIR=/dev/null)** |

## Commits
`998ed58` (test(suite): add grader-result token check to prompt-hygiene (TASK §3 second half)) na
`loop/czek-coaching` – lokální, push dělá driver; dříve `cdaf3d8`, `2f5efbe`, `ccd6e4c`, `9f7526a`,
`2a0b641`, `dd90d2c`, `c50a2b8`, `425ba94`, `2e73e95`, `d7f823f`, `19b168b`, `9e78449`, `efda7df`,
`8e1ddcb`, `1230b69`, `ce94fa7`, `44d0ab9`, `ba47261`, `b4a0fbc`, `88abeae`, `f4c40be`, `976daf2`,
`83c6f0a`, `12acf90`, `82aff1d`, `594a7b5`, `ea41a70`, `74f1471` (accepted, na origin přes `22d70f5`),
`95d6456`, `530fef6`, `d944bbf`, `47c6f8e`, `990c9e9`, `6bc3d6a`, `4f07565`, `d0f4aef`, `78885ea`,
`6082a64`, `430ade4`, `f77fa96`. Strom čistý.

## Co je OTVŘENÉ příště
- Loop zůstává formálně uzavřen (iterace 32); benchmark skóre se už nehýbe. Od iterace 44 kryje
  `test/prompt-hygiene.js` kompletní tvrdé pravidlo TASK §3: (a) skryté šířky, (b) pozorovací řádky,
  (c) cílové CSS stopy, (d) tokeny výsledků graderu (score/points/failures/hiddenViewports/hidden widths/
  N-130) – negative control prokázán (28 FAIL → exit 1, revert → exit 0). Celá sada (6 testů) je trvale
  ověřena i s `TMPDIR=/dev/null` (12/12 exit 0).
- zbývá jen: (a) formální ukončení (`strata-loop stop czek-coaching` – decision drivera/uživatele)
  a push zbývajících lokálních commitů (`efda7df` … `998ed58`) – push dělá driver, ne smyčka;
  (b) root-cause nového živého glitche, pokud driver najde jiný mód, deterministickým fixturem – další
  vzorkování transfer5/transfer6 nedoporučuji.
- Known-failure kontroly 239/258/284, fixtury clause13 + two-track a integrita evidence cache zůstávají
  trvale pokryté testy.

Neověřené na tomto PC: nic – grader i trasa modelu běží native na Linuxu (Electron headless);
testy vyžadující Windows se v repozitáři nejsou.
