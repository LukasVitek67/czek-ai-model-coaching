# Průběžná zpráva – smyčka czek-ai model coaching (iterace 66 – deterministická fixture pro focusOutline mód v smoke)

## Co se v této iteraci změnilo (iterace 66)
1. **Deterministická fixture pro focusOutline failure mód do smoke** (judge 65, bod 1; vzor
   iterací 29/35): nový `test/fixtures/round-359-focus-visible-fix.css` = bajtová kopie
   `submissions/round-359.css` (transfer5, t=1.5, v10) + jediná rule
   `a:focus-visible { outline: 3px solid #111827; }` mimo breakpoint query = fixture klauzule (15) z v11.
2. **smoke.js – known-failure regresní kontrola kola 359:** `round-359.css` musí grádnovat přesně
   120/130 se 10× focusOutline (expected 3px, actual 1px) na skrytých šířkách transfer5
   [320, 840, 841, 842, 852, 853, 854, 870, 871, 1440]; fixture musí grádnovat **130/130**
   (mechanismus dokázán aktivně, ne jen pasivní kontrolou). Nový řádek v summary.
3. **smoke-negative.js:** sandbox nyní kopíruje `round-359.css` + fixture a stub grade.cjs má větev
   vracící known-failure 120/130. **Ponaučení iterace 62 se potvrzuje v praxi:** první běh suite po
   rozšíření smoke.js без úpravy sandboxe dal `smoke-negative exit 1 („submissions/round-359.css
   chybí")` – přesně divergence, proti které single-source-of-truth (iter 63) chrání mustCatch
   glitche; known-failure soubory se musí kopírovat ručně. Po doplnění: **3/3 scénářů**.
4. **Měření před → po:** přímé grade.cjs (CZEK_COURSE_TRANSFER=5): round-359.css = **120/130**
   (10× focusOutline 3px→1px, shodné s results/round-359.json), fixture = **130/130, 0 chyb**.
   Suite: před (HEAD 22da1b3) **9/9 exit 0** → po **9/9 exit 0** (smoke 286 rec, css validace
   281 clean + glitche 4/4 + 0 FP, coverage 9/9, known-failures 239/258/284/359, focus mutace 51).
5. **Stav:** commit `fa55a9c` (`test(loop): deterministic fixture for focusOutline failure mode
   (round 359) in smoke`), strom čistý, **1 unpushed commit**. Secret scan diffu čistý (jen test/*.js
   + fixtures + evidence). mustCatch registr se nemění (focusOutline není validační glitch, stejný
   vzor jako 258/284). Evidence `docs/research/loop-czek-coaching/iteration-66-focus-visible-fixture.txt`.
   NOTES 120 řádků, kompletní po iteraci 66. Živá kola 0, externí API 0.

## Dokončení iterace 65 (historie)
- Stres t=1.5 odhalil nový failure mód (kolo 359 = 120/130, 10× focusOutline); kauzalita dokázána
  deterministicky; pravidlo **v11 = v10 + klauzule (15)** (focus ring z pozorování) od it. 65 výchozí.
  Měření: v11 t=1.5 transfer5 ×5 = 4/5 perfect, focusOutline 0×; t=0.2 ×2 = 2/2 perfect. `6f27ba7`.

## Historie (dřívější iterace)
- **Iterace 62–64:** reject iter 61 opraven; single source of truth pro mustCatch glitche
  (`test/must-catch-glitches.cjs` 205/207/2/348); 8 čerstvých živých kol = 8/8 perfect. `6f26e15`, `eeddbed`, `706c782`.
- **Iterace 61:** nový failure mód nevyvážených `()` (kolo 348 = 101/130) + kontrola rovnováhy
  `()` ve validátoru; cherry-pick `450d655` + fix `6f26e15`.
- **Iterace 60:** fixture '8' transfer8 (gutter 64→79, cap 940); ref 130/130, kolo 339 = 130/130.
- **Iterace 58–59:** fixture '7' transfer7 s CDP :hover/:active (15 testů/šířku); ref 150/150,
  diskriminace dokázána; kolo 338 = 150/150. `aaa6e3c`, `e4ed5a9`.
- **Iterace 51–57:** grader fix focusOutline slepá skříň (CDP Tab); live ověření trasy (335, 336);
  coach.mjs usage+guard (core 6→7); mutační audit 13/13 (core 7→8); hover/active capability
  (core 8→9); forensika flaku „Script failed to execute" (`<button>` 60/60, `<a href>` 25/30).
- **Iterace 43–32:** prompt-hygiene, evidence-cache, grader-fallback, css-validation, fixture
  coverage, known-failure kontroly 239/258/284; fixtury transfer4/5/6; pravidla v1–v10 →
  **LOOP formálně uzavřen na 130/130 od iterace 32**.

## Čísla před → po (130 testů; transfer7 má 150 testů; skryté šířky, grader Chromium/Electron headless)
| kolo | preset | pravidla | teplota | skóre |
|------|---|---|---|---|
| 98–167 | transfer3/transfer | baseline→v5 | 0.2/0.7 | baseline 104–108,8 → v5 20/20 perfect |
| 171–244 | normal/transfer/transfer3 | v5–v7 | 0.2/0.7 | 5/7 → 16/18 → 14/15 perfect (průběžně 122–130) |
| 245–279 | + validátor, v8/v9 | v7–v9 | 0.2/0.7 | glitche 2/2, 0 FP; barevný mód dokázán fixturem; 15/15 perfect |
| 280–327 | transfer4/5 | v9/v10 | 0.2–1.2 | v9 9/10 na transfer5; v10 32/32 perfect |
| 328–339 | transfer6/7/8 + live | v10 | 0.2/0.7 | 6/6 + 336/338/339 perfect |
| 340–350 | batch iter 61 | v10 | 0.7–1.2 | 10/11; kolo 348 = 101/130 (paren mód, fix validátoru) |
| 351–358 | iter 64 čerstvá živá kola | v10 | 0.7–1.2 | 8/8 perfect, 0 nových módů |
| 359–364 | iter 65 stres t=1.5 (v10) | v10 | 1.5 | 5/6 perfect; kolo 359 = 120/130, 10× focusOutline = NOVÝ MÓD |
| 365–371 | iter 65 měření v11 | v11 | 1.5 / 0.2 | t=1.5 ×5 = 4/5 perfect, focusOutline 0× (365 = známý layout mód 121/130); t=0.2 ×2 = 2/2 perfect |
| **iter 66** | **fixture + suite (živá kola 0)** | – | – | **round-359 120/130 → fixture 130/130; suite 9/9 exit 0 před i po** |

## Commits
`fa55a9c` (`test(loop): deterministic fixture for focusOutline failure mode (round 359) in smoke`)
na `loop/czek-coaching` – lokální, push dělá driver (**1 unpushed**); driver pushnul `22da1b3`;
dříve `6f27ba7`, `706c782`, `eeddbed`, `6f26e15`, `450d655`, `e4ed5a9`, `aaa6e3c`, `f4522b0`, `1788489`,
`e477aef`, `570d78b`, `55c10db`, `0d4f763`, `4c64e82`, `853b2a3`, `1869eb6`, `a4ab67a`, `55b34f2`,
`92a2bd8`, `e5a8ca8`, `998ed58`, `cdaf3d8`, `2f5efbe`, `ccd6e4c`, `9f7526a`, `2a0b641`, `dd90d2c`,
`c50a2b8`, `425ba94`, `2e73e95`, `d7f823f`, `19b168b`, `9e78449`, `efda7df`, `8e1ddcb`, `1230b69`,
`ce94fa7`, `44d0ab9`, `ba47261`, `b4a0fbc`, `88abeae`, `f4c40be`, `976daf2`, `83c6f0a`, `12acf90`,
`82aff1d`, `594a7b5`, `ea41a70`, `74f1471`, `95d6456`, `530fef6`, `d944bbf`, `47c6f8e`, `990c9e9`,
`6bc3d6a`, `4f07565`, `d0f4aef`, `78885ea`, `6082a64`, `430ade4`, `f77fa96`. Strom čistý.

## Co je OTVŘENÉ příště
- **FocusOutline mód má trvalou deterministickou branu** (known-failure 359 + fixture 130/130 v
  smoke, negative 3/3). Zbývající open items jsou mimo pravomoc smyčky nebo investigativní:
- **Mód kola 365** (střední 2-track stav na pruzích 841/842/852 při t=1.5, známá třída kola 284,
  miss-rate ~9,4 % od iter 33): sledovat při dalších kolích; případně cílená klauzule, ale v10 na
  t≤1.2 měl 32/32 perfect – při t=1.5 je to draft-known limit, ne regression v11.
- Zbývá jen mimo pravomoc smyčky: (a) formální `strata-loop stop` / PR a push `fa55a9c` + `6f27ba7`
  (rozhodnutí drivera/uživatele); (b) driver-side patch report-before.md v `iterateWork`
  (projevuje se v 0058/0062, vyžaduje restart service); (c) doplnit useklý diff.txt iterace 62.
- Ochranné vzory jsou reusable: rovnováha `()` ve validátoru (iter 61/62), sdílený glitch registr
  (iter 63), CDP :hover/:active (iter 55/58), scrollbar-trap aritmetika (fixture 8), **focus-visible
  fixture via focusOutline z pozorování (iter 65/66)**.
- Ponaučení iterace 66: každý nový known-failure soubor v smoke.js **MUSÍ** být zkopírovaný i do
  smoke-negative sandboxu (+ stub větve) – bez toho sandbox spadne (exit 1, doloženo tímto během);
  muscatch-single-source (iter 63) pokryt jen validční glitche, known-failure submise ne.
- Suite **9/9 exit 0** po iteraci 66. NOTES smyčky má 120 řádků, kompletní po iteraci 66.

Neověřené na tomto PC: nic – grader i trasa modelu běží native na Linuxu (Electron headless);
testy vyžadující Windows se v repozitáři nejsou.
