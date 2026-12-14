# Průběžná zpráva – smyčka czek-ai model coaching (iterace 63 – single source of truth pro mustCatch glitche, judge 62 bod 2)

## Co se v této iteraci změnilo (iterace 63)
1. **Judge 62 bod 2 vyřešen: single source of truth pro mustCatch glitche.** Seznam known glitch
   submisí (205 truncated, 207 CQ-na-kontejner, 2 a 348 neuzavřená `()`) byl hardcodovaný na třech
   místech (`test/smoke.js`, `test/css-validation.js`, copy-loop `test/smoke-negative.js`) – právě
   tato divergence zničila iteraci 61 („očekáváno zachycení glitchů 2/205/207/348, zachyceno 2“ →
   reject). Nový modul `test/must-catch-glitches.cjs` exportuje mapu; `smoke.js` ho require,
   `css-validation.js` ho importuje a `smoke-negative.js` kopíruje modul do sandboxu a copy-loop
   raw submisí se řídí `Object.keys(modulu)` → sandbox automaticky obsahuje VŠECHNY mustCatch
   soubory a nový glitch se přidá jen na jedno místo.
2. **Měření před → po:** suite **9/9 exit 0 PŘED** (baseline na 1a7b7a7) **i PO**commitu `eeddbed`,
   čísla identická: smoke 265 round records, css validace 260 submisí clean, **4/4 glitchů zachyceno,
   0 FP**, fixture coverage 9/9 (normal=336, transfer=278, transfer2=279, transfer3=307, transfer4=283,
   transfer5=345, transfer6=333, transfer7=350, transfer8=347), known-failure 239=129/130 / 258=120/130 /
   284=121/130, fixtury clause13/two-track 130/130, focusOutline mutace 2px→120/130; css-validation
   265 raw souborů, 4/4, 0 FP. Skóre modelu se nemění (loop od iterace 32 uzavřen na 130/130).
3. **Mutační (diskriminační) kontrola – dokazuje, že testy skutečně ČTOU sdílený modul:** dočasně
   odebrána položka 348 ze sdíleného modulu → `node test/css-validation.js` **exit 1** („FALSE
   POSITIVE kolo 348: unbalanced parentheses… FAIL (1)“); po obnovení **exit 0**. Grep potvrdil, že
   mimo sdílený modul nezůstal žádný hardcodovaný seznam glitchů.
4. **Stav:** commit `eeddbed` na `loop/czek-coaching`, strom čistý, **1 unpushed commit** (driver
   pushnul `1a7b7a7` = accept iterace 62). Živá kola: 0, API volání: 0 (všechna měření lokální).
   Secret scan diffu čistý. Evidence `docs/research/loop-czek-coaching/iteration-63-must-catch-single-source.txt`.
   NOTES 116 řádků (iterace 59–62 sloučeny po řádku, přidán iterace 63), kompletní po iteraci 63.

## Dokončení iterace 62 (historie)
- Root cause rejectu iterace 61 najit a opraven: sandbox `smoke-negative.js` kopíroval jen
  `raw-205/207.txt`, zatímco `mustCatch` v `smoke.js` už chtěl 2/348 → pozitive kontrola
  „zachyceno 2/4“. Fix copy-loopu (`6f26e15`) + cherry-pick práce iterace 61 (`450d655`, kontrola
  rovnováhy `()` v `cssvalidate.mjs`). Suite 9/9 exit 0, negative 3/3, 4/4 glitchů 0 FP.

## Co se v této iteraci změnilo (iterace 60 – historie)
1. **Čerstvá fixture '8' (transfer8) podle TASK §4 + judge 59 bod 3:** gutter 64 px (efektivně 79
   kvůli scrollbaru +15), cap 940 uvnitř 3-track pásma, prahy 560/880; grader sha256 `7f35f5bf1b31…`.
2. **Měření:** ref 130/130; negativní kontrola round-336.css 74/130; živé kolo 339 (t=0.2, v10) =
   **130/130 perfect, první pokus**, hash `6426ea60…` == baseline.

## Historie (předchozí iterace)
- **Iterace 61 (reject):** batch 340–350, failure mód nevyvážných `()` (kolo 348 = 101/130) + fix
  validátoru; commit `c0896ba` odmítnut, cherry-pick `450d655` + fix `6f26e15`.
- **Iterace 59:** evidence parity iter 58 – 6 diskriminačních měření transfer7 reprodukováno. `e4ed5a9`.
- **Iterace 58:** fixture '7' transfer7 – CDP měření :hover/:active (15 testů/šířku); ref 150/150,
  bez hover 130/150; kolo 338 = 150/150. `aaa6e3c`.
- **Iterace 57:** live ověření trasy – kolo 336 = 130/130. `f4522b0`.
- **Iterace 56:** forensika flaky „Script failed to execute“ (`<button>` 60/60, `<a href>` 25/30). `1788489`.
- **Iterace 55:** hover/active measurement capability (core 8→9). `e477aef`.
- **Iterace 54:** mutační audit všech 13 graderových assertion – 13/13. `570d78b`.
- **Iterace 53:** coach.mjs usage + guard (core 6→7). `55c10db`.
- **Iterace 52:** live ověření zpřísněného graderu – kolo 335 = 130/130. `0d4f763`.
- **Iterace 51:** grader fix – focusOutline slepá skříň (CDP Tab); m8 130→120/130. `100790d`.
- **Iterace 50:** regresní brána před uzavřením – suite 6/6. `4c64e82`.
- **Iterace 49:** konvence `gradeOutputHash`; determinismus 0 rozptylu. `1869eb6`.
- **Iterace 47:** ověření živého pipeline po 15 refaktorech – kolo 334 = 130/130. `55b34f2`.
- **Iterace 45–46:** report-before forensika – root cause doložen; agent-side pravidlo FUNKCNI.
- **Iterace 43–32:** prompt-hygiene, evidence-cache, grader-fallback, css-validation, fixture coverage,
  known-failure kontroly 239/258/284; fixtury transfer4/5/6; pravidla v1–v10 → **LOOP formálně
  uzavřen na 130/130 od iterace 32**.

## Čísla před → po (130 testů; transfer7 od iterace 58 má 150 testů; skryté šířky, grader v Chromium/Electron headless)
| kolo | preset | pravidla | teplota | skóre |
|------|---|---|---|---|
| 98–111 | transfer3 | baseline/v1/v2 | 0.2 | baseline průměr 104 → v2 6/7, 128,71 |
| 112–129 | transfer3 | v4 | 0.2/0.7 | 18/18 perfect, průměr 130,00 |
| 134–167 | transfer | baseline→v4→v5 | 0.2/0.7 | baseline 108,8 → v5 20/20 perfect |
| 171–215 | normal/transfer2/3 | v5–v7 | 0.2/0.7 | 5/7 → 16/18 perfect (průběžně 122–130) |
| 216–244 | normal/transfer/transfer3 | v7 | 0.2/0.7 | 14/14 + 14/15 perfect, průměr 129,93 |
| 245–279 | + validátor, fallback, v8/v9 | v7–v9 | 0.2/0.7 | glitche 2/2, 0 FP; barevný mód dokázán fixturem; 15/15 perfect |
| 280–327 | transfer4/5 (úzká pásma) | v9/v10 | 0.2–1.2 | v9 9/10 na transfer5; v10 32/32 perfect, miss-rate mez ~9,4 % |
| 328–333 | transfer6 (cap == T2 == 880) | v10 | 0.7/0.2 | 6/6 perfect, průměr 130,00 |
| 334 | normal, v10, t=0.2 (live ověření, iter 47) | v10 | 0.2 | 130/130 perfect, stop/1/0 retry |
| 335 | live ověření zpřísněného graderu (iter 52) | v10 | 0.2 | 130/130, hash `6426ea60…` == baseline |
| 336 | live ověření trasy po iteracích 53–56 (iter 57) | v10 | 0.2 | 130/130 perfect, stop/1/0 |
| 337 | transfer7 – fixture bug (rámeček 1400px) | v10 | 0.2 | 133/150 vinou fixture; po fixu 2200px 150/150 |
| 338 | transfer7, CDP :hover/:active (iter 58) | v10 | 0.2 | 150/150 perfect; diskriminace ref 150/150, bez hover 130/150, špinavá hover 140/150, starý grader 130/130 (slepá skříň) |
| 339 | transfer8, nová fixture iter 60 (gutter 64→efektivně 79, cap 940 uvnitř 3-track pásma) | v10 | 0.2 | 130/130 perfect, první pokus, stop/1/0, hash `6426ea60…` == baseline; ref 130/130, neg. kontrola round-336.css 74/130 |
| 340–350 | batch iter 61 (presety 5/8/7, t 0.7–1.2) | v10 | 0.7–1.2 | 10/11 perfect; kolo 348 = 101/130 (nezavřená `()` – nový failure mód, fix validátoru); BEST: transfer5=345, transfer7=350, transfer8=347 |
| – | iter 62: reject iter 61 opraven (bez živých kol) | v10 | – | smoke-negative 1/3 → **3/3**, suite **9/9 exit 0**, css validace 4/4 chytáno 0 FP, skóre 130/130 bez změny |
| – | iter 63: single source of truth mustCatch (bez živých kol) | v10 | – | suite **9/9 exit 0 před i po** s identickými čísly (265 rec, 4/4, 0 FP, coverage 9/9); mutační kontrola: odebrání 348 ze sdíleného modulu → css-validation exit 1, obnova → exit 0; skóre 130/130 bez změny |

## Commits
`eeddbed` (`refactor(loop): single source of truth for mustCatch glitches`)
na `loop/czek-coaching` – lokální, push dělá driver (**1 unpushed**; driver pushnul `1a7b7a7` =
accept iterace 62); dříve `6f26e15`, `450d655`, `d2bfe98`, `e4ed5a9`, `aaa6e3c`, `f4522b0`, `1788489`,
`e477aef`, `570d78b`, `55c10db`, `0d4f763`, `4c64e82`, `853b2a3`, `1869eb6`, `a4ab67a`, `55b34f2`,
`92a2bd8`, `e5a8ca8`, `998ed58`, `cdaf3d8`, `2f5efbe`, `ccd6e4c`, `9f7526a`, `2a0b641`, `dd90d2c`,
`c50a2b8`, `425ba94`, `2e73e95`, `d7f823f`, `19b168b`, `9e78449`, `efda7df`, `8e1ddcb`, `1230b69`,
`ce94fa7`, `44d0ab9`, `ba47261`, `b4a0fbc`, `88abeae`, `f4c40be`, `976daf2`, `83c6f0a`, `12acf90`,
`82aff1d`, `594a7b5`, `ea41a70`, `74f1471`, `95d6456`, `530fef6`, `d944bbf`, `47c6f8e`, `990c9e9`,
`6bc3d6a`, `4f07565`, `d0f4aef`, `78885ea`, `6082a64`, `430ade4`, `f77fa96`. Strom čistý.

## Co je OTVŘENÉ příště
- **Loop považovat za dokončený (judge 48/49; iterace 51–63).** Zbývá jen mimo pravomoc smyčky:
  (a) push commitu `eeddbed` a formální `strata-loop stop` / PR – rozhodnutí drivera/uživatele;
  (b) driver-side patch report-before.md v `iterateWork` (připraven v evidenci iterace 45, projevil
  se v 0058/0062) – vyžaduje restart service strata-loop@czek-coaching, mimo pravomoc smyčky (TASK §3);
  historické snapshoty 0028/0037/0044/0058 se samy neopraví;
  (c) doplnit useklý diff.txt iterace 62 (judge 62 bod 3) – driver-side.
- **Judge 62 bod 2 (single source of truth mustCatch) SPLNěn iterací 63** – mutacní kontrola dokládá,
  že testy modul reálně čtou; další mustCatch glitch se nyní přidává jen do
  `test/must-catch-glitches.cjs`.
- **Nový směr jen pokud driver najde nový failure mód**, ten pak ošetřit deterministickou fixturou.
  Ochranné vzory jsou reusable: scrollbar-trap aritmetika (fixture 8), rovnováha `()` v validátoru
  (iterace 61/62), CDP :hover/:active (fixture 7), sdílený glitch registr (iterace 63).
- **Kdyby se flake „Script failed to execute“ znovu objevil** (iter 56: 0/90; dále bez flaku):
  zachytit fázi + error code a porovnat timing s CDP mouse eventy.
- Ponaučení iterace 53 platí: nég./diskriminační kontroly DELAJÍ ČISTĚ LOKÁLNĚ (Electron grader,
  žádná API) – iterace 63 měla 0 placených kol.
- Suite **9/9 exit 0** před i po iteraci 63 (known-failure kontroly 239/258/284, fixtury
  clause13/two-track/focus-outline-2px-mut, CLI guard, integrita evidence cache 9/9, mutační audit,
  hover/active capability, smoke coverage 9/9). NOTES smyčky má 116 řádků, kompletní po iteraci 63.

Neověřené na tomto PC: nic – grader i trasa modelu běží native na Linuxu (Electron headless);
testy vyžadující Windows se v repozitáři nejsou.
