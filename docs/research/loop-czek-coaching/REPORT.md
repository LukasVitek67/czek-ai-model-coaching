# Průběžná zpráva – smyčka czek-ai model coaching (iterace 43)

## Co se v této iteraci změnilo (iterace 43)
1. **Nový test `test/prompt-hygiene.js` + zapojení do `test/core-tests.json` (5 → 6 testů).** Tvrdé pravidlo
   TASK.md §3 („prompt obsahuje jen markup, veřejná pozorování a prahy; žádné cílové CSS ani skryté šířky")
   dosud platilo jen disciplinovaně (komentář v coach.mjs), žádný test ho automaticky neověřoval. Nový test
   pro každých 7 presetů spustí `coach.mjs --dry-run` a kontroluje:
   - **(a)** ani jedna ze 10 skrytých šířek grade.cjs (čtených z definice v `grade.cjs` – single source of
     truth, tedy i kontrola driftu fixture vs prompt builder) se v promptu neobjeví jako **samostatné číslo**
     (regex s hranami – „1771", „77.1", „0.771" НЕjsou vyhodnoceny jako únik);
   - **(b)** prompt obsahuje přesně 3 pozorovací řádky `width Npx:` rovné veřejným šířkám presetu;
   - **(c)** v promptu nejsou žádné cílové CSS stopy (žádné `{`/`}` – markup, pravidla ani pozorování je
     obsahovat nemohou, CSS pravidlo by je prozradilo);
   - **(d)** 8 unit kontrol samotného skeneru čísel na syntetických vstupech.
   Test nevolá model (publicRows z evidence cache, fixtureHash f0d62ef0… platný z iterace 42).
2. **Měření před → po** (verbatim log v `docs/research/loop-czek-coaching/iteration-43-prompt-hygiene.txt`):
   - PŘED: core-tests.json = 5 testů; `test/prompt-hygiene.js` neexistoval, pravidlo §3 nemělo žádnou
     automatickou regresní ochranu.
   - PO: core-tests.json = 6 testů; nový test na čistém stromě **OK 7/7 presetů** (skryté šířky skryty,
     pozorování sedí, bez CSS stop, unit 8/8 OK).
   - **Negative control:** dočasně přidán řádek s „320px" do `buildPrompt` (320 = první skrytá šířka všech 7
     presetů) → test **FAIL exit 1** (7× „skrytá šířka 320 prozrazuje se v promptu"); po revertu coach.mjs
     (git diff prázdný) → **exit 0**.
   - **Celá sada 6 testů: 12/12 běhů exit 0** (normálně i s `TMPDIR=/dev/null`): smoke 8,2 s PASS (249 round
     records, validace 245 clean / glitche 2/2 / 0 FP, coverage 7/7, known-failures 239/258/284, fixtury
     130/130), smoke-negative 3/3, grader-fallback 3/3, css-validation OK, evidence-cache 7/7,
     prompt-hygiene 7/7.
3. **Stav worktree:** commit `cdaf3d8` (`test(suite): add prompt-hygiene guard for no-hidden-widths/
   no-target-CSS rule`, 3 soubory: nový test + core-tests.json 5→6 + evidence) na `loop/czek-coaching`,
   strom čistý; push dělá driver. Žádné klíče v diffu. Změna pravidel ani benchmarku – skóre se nemění
   (loop formálně uzavřen od iterace 32).
4. **NOTES.md** doplněn o iteraci 43 (118 řádků, pod limitem 120).

## Historie (předchozí iterace)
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
| 334+ | bez nových živých kol (loop uzavřen) | v10 | – | iterative test-compat: iterace 38–42 |
| **43 (tato iterace)** | **test `test/prompt-hygiene.js` + core-tests wiring (bez změny pravidel/měření)** | **v10 (beze změny)** | – | **před: core-tests 5 testů, pravidlo §3 bez automatické ochrany; po: 6 testů, 12/12 exit 0 (normálně i s TMPDIR=/dev/null), 7/7 presetů bez skrytých šířek/CSS stop v promptu, negative control: únik 320px → exit 1, revert → exit 0** |

## Commits
`cdaf3d8` (test(suite): add prompt-hygiene guard for no-hidden-widths/no-target-CSS rule) na
`loop/czek-coaching` – lokální, push dělá driver; dříve `2f5efbe`, `ccd6e4c`, `9f7526a`, `2a0b641`,
`dd90d2c`, `c50a2b8`, `425ba94`, `2e73e95`, `d7f823f`, `19b168b`, `9e78449`, `efda7df`, `8e1ddcb`,
`1230b69`, `ce94fa7`, `44d0ab9`, `ba47261`, `b4a0fbc`, `88abeae`, `f4c40be`, `976daf2`, `83c6f0a`,
`12acf90`, `82aff1d`, `594a7b5`, `ea41a70`, `74f1471` (accepted, na origin přes `22d70f5`), `95d6456`,
`530fef6`, `d944bbf`, `47c6f8e`, `990c9e9`, `6bc3d6a`, `4f07565`, `d0f4aef`, `78885ea`, `6082a64`,
`430ade4`, `f77fa96`. Strom čistý.

## Co je OTVŘENÉ příště
- Loop zůstává formálně uzavřen (iterace 32); benchmark skóre se už nehýbe. Od iterace 43 je **celá testovací
  sada (6 testů: smoke, smoke-negative, grader-fallback, css-validation, evidence-cache, prompt-hygiene)**
  trvale v `test/core-tests.json`, ověřena i s `TMPDIR=/dev/null` (12/12 exit 0). Tvrdé pravidlo TASK §3
  (žádné skryté šířky/cílové CSS v promptu) má od teď automatickou regresní ochranu pro všech 7 presetů.
- zbývá jen: (a) formální ukončení (`strata-loop stop czek-coaching` – decision drivera/uživatele)
  a push zbývajících lokálních commitů (`efda7df` … `cdaf3d8`) – push dělá driver, ne smyčka;
  (b) root-cause nového živého glitche, pokud driver najde jiný mód, deterministickým fixturem – další
  vzorkování transfer5/transfer6 nedoporučuji; (c) případně rozšířit prompt-hygiene o kontrolu, že prompt
  neobsahuje ani výsledky graderu (druhá polovina §3) – aktuálně ji kryje tylko struktura (3 width řádky,
  žádné `{`/`}`), přímá kontrola „points/score" tokenů by byla drobný follow-up.
- Known-failure kontroly 239/258/284, fixtury clause13 + two-track a integrita evidence cache zůstávají
  trvale pokryté testy.

Neověřené na tomto PC: nic – grader i trasa modelu běží native na Linuxu (Electron headless);
testy vyžadující Windows se v repozitáři nejsou.
