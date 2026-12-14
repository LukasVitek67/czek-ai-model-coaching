# Průběžná zpráva – smyčka czek-ai model coaching (iterace 65 – teplotní stres t=1.5 odhalil NOVÝ failure mód focusOutline + pravidlo v11)

## Co se v této iteraci změnilo (iterace 65)
1. **Stres-test při t=1.5** (teplota nad dosavadní strop 1.2 z iterací 61/64), 6 živých kol (v10):
   transfer5/transfer8/transfer7 ×1 → **5/6 perfect** (130/130, 150/150), ale **kolo 359 (transfer5) =
   120/130 s 10× focusOutline (expected 3px, actual 1px) = NOVÝ FAILURE MÓD.**
2. **Forensika + deterministický důkaz:** model styluje outline jen `.card:focus/.card:focus-visible`,
   odkaz `<a>` žádnou `:focus-visible` rule nemá → po CDP Tab (klávesnicová modalita, iterace 51) má
   UA focus ring 1px. Verejná pozorování přitom obsahují `focusOutline=3px` na všech šířkách.
   **Důkaz kauzality:** `round-359.css + jediná rule a:focus-visible{outline:3px}` = **130/130**
   (kontrola bez rule = 120/130). v5–v10 pravidla o focus neobsahují žádnou klauzuli – dosavadní
   kol 25/26 uspělo jen proto, že model `a:focus-visible` generoval sam; při t=1.5 selhal.
3. **Pravidlo v11 = v10 + (15)** (obecné, využívá veřejná pozorování): focus ring odkazů je součást
   designu – každý interaktivní prvek potřebuje `:focus-visible` outline přesně o pozorované šířce,
   deklarace mimo breakpoint query, zakázán `outline: none` bez nahrazení. **Od iterace 65 výchozí
   pravidlo** (dříve v10); `--rules v10` i `--coaching` zůstávají k dispozici.
4. **Měření před → po:** před: v10 t=1.5 transfer5 = 120/130 (kolo 359). Po: v11 t=1.5 transfer5 ×5
   (kola 365–367, 370–371) = **4/5 perfect, focusOutline 0×**; jediná porážka 365 = 121/130 layout
   (projectTracks/featureWidth/cardWidth na 841/842/852) = **známý mód středního 2-track stavu**
   (třída kola 284), v11 mu nepřičten (klauzule 15 se layoutu netýká, n=1). Regrese: v11 t=0.2 ×2
   (368–369) = 2/2 perfect. Focus mód: **0× ze 7 v11 kol**; primární důkaz je deterministický (bod 2),
   batch jen korelát (0/5 při t=1.5 → horní mez miss rate ~55 % je slabá, uváděno poctivě).
5. **Stav:** commit `6f27ba7` (`fix(loop): v11 rule for link :focus-visible …`), strom čistý,
   **1 unpushed commit** (driver pushnul `b819ad3`). Suite **9/9 exit 0 před i po** přepnutí
   pravidla. Secret scan diffu čistý. Evidence
   `docs/research/loop-czek-coaching/iteration-65-focus-visible-stress.txt` + 13 round-cache JSON
   (359–371) + submisí. NOTES 119 řádků, kompletní po iteraci 65.

## Dokončení iterace 64 (historie)
- 8 čerstvých živých kol (transfer8 t 0.7/1.2, normal t 0.7/1.0, transfer7 t 0.7) = 8/8 perfect,
  hash `6426ea60…` == baseline, žádný nový failure mód. `706c782`.

## Historie (dřívější iterace)
- **Iterace 62–63:** reject iter 61 opraven; single source of truth pro mustCatch glitche
  (`test/must-catch-glitches.cjs` 205/207/2/348), suite 9/9 před i po. `6f26e15`, `eeddbed`.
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
| **359–364** | **iter 65 stres t=1.5 (v10)** | v10 | **1.5** | 5/6 perfect; **kolo 359 = 120/130, 10× focusOutline = NOVÝ MÓD** |
| **365–371** | **iter 65 měření v11** | **v11** | **1.5 / 0.2** | t=1.5 ×5 = 4/5 perfect, **focusOutline 0×** (365 = známý layout mód 121/130); t=0.2 ×2 = 2/2 perfect |

## Commits
`6f27ba7` (`fix(loop): v11 rule for link :focus-visible - new failure mode found by t=1.5 stress test`)
na `loop/czek-coaching` – lokální, push dělá driver (**1 unpushed**; driver pushnul `b819ad3`);
dříve `706c782`, `eeddbed`, `6f26e15`, `450d655`, `e4ed5a9`, `aaa6e3c`, `f4522b0`, `1788489`,
`e477aef`, `570d78b`, `55c10db`, `0d4f763`, `4c64e82`, `853b2a3`, `1869eb6`, `a4ab67a`, `55b34f2`,
`92a2bd8`, `e5a8ca8`, `998ed58`, `cdaf3d8`, `2f5efbe`, `ccd6e4c`, `9f7526a`, `2a0b641`, `dd90d2c`,
`c50a2b8`, `425ba94`, `2e73e95`, `d7f823f`, `19b168b`, `9e78449`, `efda7df`, `8e1ddcb`, `1230b69`,
`ce94fa7`, `44d0ab9`, `ba47261`, `b4a0fbc`, `88abeae`, `f4c40be`, `976daf2`, `83c6f0a`, `12acf90`,
`82aff1d`, `594a7b5`, `ea41a70`, `74f1471`, `95d6456`, `530fef6`, `d944bbf`, `47c6f8e`, `990c9e9`,
`6bc3d6a`, `4f07565`, `d0f4aef`, `78885ea`, `6082a64`, `430ade4`, `f77fa96`. Strom čistý.

## Co je OTVŘENÉ příště
- **Nový failure mód focusOutline ODHALEN A OŠETŘEN pravidlem v11** (deterministický důkaz + 0× ve
  7 live kolích). Zbývá **deterministická fixture** pro этот mód (round-359.css known-failure
  120/130 + clause-fix 130/130) ve smoke – vzor iterací 29/35; mustCatch registr se aqui nemění
  ( nejde o CSS validační glitch).
- **Mód kola 365** (střední 2-track stav na pruzích 841/842/852 při t=1.5, známá třída kola 284,
  miss-rate ~9,4 % od iter 33): sledovat při dalších kolích; případně cílená klauzule, ale v10 na
  t≤1.2 měl 32/32 perfect – při t=1.5 je to draft-known limit, ne regression v11.
- Zbývá jen mimo pravomoc smyčky: (a) formální `strata-loop stop` / PR a push `6f27ba7`
  (rozhodnutí drivera/uživatele); (b) driver-side patch report-before.md v `iterateWork`
  (projevuje se v 0058/0062, vyžaduje restart service); (c) doplnit useklý diff.txt iterace 62.
- Ochranné vzory jsou reusable: rovnováha `()` ve validátoru (iter 61/62), sdílený glitch registr
  (iter 63), CDP :hover/:active (iter 55/58), scrollbar-trap aritmetika (fixture 8), **focus-visible
  klauzule via focusOutline z pozorování (iter 65)**.
- Ponaučení iterace 65: nég./diskriminační kontroly i živá kola běží **lokálně** (Strata + Electron
  grader, 0 externích API); teplota 1.5 je užitečný pátracíSměr (první nový mód od iter 61).
- Suite **9/9 exit 0** po iteraci 65. NOTES smyčky má 119 řádků, kompletní po iteraci 65.

Neověřené na tomto PC: nic – grader i trasa modelu běží native na Linuxu (Electron headless);
testy vyžadující Windows se v repozitáři nejsou.
