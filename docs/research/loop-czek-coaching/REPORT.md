# Průběžná zpráva – smyčka czek-ai model coaching (iterace 64 – čerstvá živá kola na stávajících fixturách, judge 63 bod 3)

## Co se v této iteraci změnilo (iterace 64)
1. **Judge 63 bod 3 splněn: hledání nového failure módu přes čerstvá živá kola.** Spuštěno 8 živých kol
   (lokální Strata, pravidla v10, maxTokens 8192): transfer8 t=0.7 ×2 (351, 352) a t=1.2 ×2 (353, 354 –
   teplota, kde v iteraci 61 poprvé padlo kolo 348), normal t=0.7 (355) a t=1.0 (356), transfer7 t=0.7 ×2
   (357, 358 – 15 testů/šířku s CDP hover/active).
2. **Měření:** **8/8 perfect** (130/130 u fixture 0/8, 150/150 u fixture 7), všechna kola finish=stop,
   1 pokus, **0 validationRetries**, gradeOutputHash `6426ea60…` == baseline. **Žádný nový failure mód** –
   paren-nevážnost z kola 348 na t=1.2 neopakovala (model vygeneroval vyvážené `()` sam, validátor
   nebyl potřeba). Cumulativně od iterace 61: 19 živých kol, 1 selhání (ošetřeno).
3. **Stav:** driver pushnul `eeddbed` (HEAD před iterací `050cfe2` == origin) → **open item (a) z iterace 63
   SPLNěn**. Suite **9/9 exit 0** PO kolech. Nový commit `706c782` (`test(loop): fresh live rounds
   351-358…`), strom čistý, **1 unpushed commit**. Secret scan diffu i nových souborů čistý. Evidence
   `docs/research/loop-czek-coaching/iteration-64-live-rounds.txt` + 8 round-cache JSON + submisí.
   NOTES 119 řádků, kompletní po iteraci 64.

## Dokončení iterace 63 (historie)
- Single source of truth pro mustCatch glitche: modul `test/must-catch-glitches.cjs` (205/207/2/348);
  `smoke.js` + `css-validation.js` ho čtou, `smoke-negative.js` kopíruje modul i raw submise podle
  `Object.keys` → diverze nemůže vzniknout. Mutační kontrola: odebrání 348 → css-validation exit 1.
  `eeddbed`, suite 9/9 před i po, skóre 130/130 bez změny.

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
- **Iterace 56:** forensika flaky „Script failed to execute" (`<button>` 60/60, `<a href>` 25/30). `1788489`.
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
| – | iter 63: single source of truth mustCatch (bez živých kol) | v10 | – | suite **9/9 exit 0 před i po** s identickými čísly; mutační kontrola: odebrání 348 → exit 1, obnova → exit 0 |
| 351–358 | iter 64: čerstvá živá kola transfer8 (t 0.7×2, 1.2×2) + normal (t 0.7/1.0) + transfer7 (t 0.7×2) | v10 | 0.7–1.2 | **8/8 perfect** (130/130, 150/150), vse stop/1/0vr, hash `6426ea60…` == baseline, **0 nových failure módů** |

## Commits
`706c782` (`test(loop): fresh live rounds 351-358 on transfer8/normal/transfer7 - 8/8 perfect, no new failure mode`)
na `loop/czek-coaching` – lokální, push dělá driver (**1 unpushed**; driver pushnul `050cfe2` obsahující
`eeddbed` = accept iterace 63); dříve `eeddbed`, `6f26e15`, `450d655`, `d2bfe98`, `e4ed5a9`, `aaa6e3c`,
`f4522b0`, `1788489`, `e477aef`, `570d78b`, `55c10db`, `0d4f763`, `4c64e82`, `853b2a3`, `1869eb6`,
`a4ab67a`, `55b34f2`, `92a2bd8`, `e5a8ca8`, `998ed58`, `cdaf3d8`, `2f5efbe`, `ccd6e4c`, `9f7526a`,
`2a0b641`, `dd90d2c`, `c50a2b8`, `425ba94`, `2e73e95`, `d7f823f`, `19b168b`, `9e78449`, `efda7df`,
`8e1ddcb`, `1230b69`, `ce94fa7`, `44d0ab9`, `ba47261`, `b4a0fbc`, `88abeae`, `f4c40be`, `976daf2`,
`83c6f0a`, `12acf90`, `82aff1d`, `594a7b5`, `ea41a70`, `74f1471`, `95d6456`, `530fef6`, `d944bbf`,
`47c6f8e`, `990c9e9`, `6bc3d6a`, `4f07565`, `d0f4aef`, `78885ea`, `6082a64`, `430ade4`, `f77fa96`.
Strom čistý.

## Co je OTVŘENÉ příště
- **Loop považovat za dokončený (judge 48/49; iterace 51–64).** Zbývá jen mimo pravomoc smyčky:
  (a) ~~push commitu `eeddbed`~~ **SPLNENO – driver pushnul (HEAD `050cfe2` == origin)**; zbývá jen
  formální `strata-loop stop` / PR – rozhodnutí drivera/uživatele;
  (b) driver-side patch report-before.md v `iterateWork` (připraven v evidenci iterace 45, projevil
  se v 0058/0062) – vyžaduje restart service strata-loop@czek-coaching, mimo pravomoc smyčky (TASK §3);
  historické snapshoty 0028/0037/0044/0058 se samy neopraví;
  (c) doplnit useklý diff.txt iterace 62 (judge 62 bod 3) – driver-side.
- **Hledání failure módů (judge 63 bod 3) proběhlo iterací 64:** 8 čerstvých živých kol (vč. t=1.2 a
  fixture 7/8) = 8/8 perfect, nový failure mód neodhalen. Další živá kola mají smysl jen jako dobové
  ověření trasy, ne jako pátrání; případný nový směr = deterministická fixture, jen driver najde
  nový failure mód. Ochranné vzory jsou reusable: scrollbar-trap aritmetika (fixture 8), rovnováha
  `()` v validátoru (iterace 61/62), CDP :hover/:active (fixture 7), sdílený glitch registr (iterace 63).
- **Kdyby se flake „Script failed to execute" znovu objevil** (iter 56: 0/90; dále bez flaku):
  zachytit fázi + error code a porovnat timing s CDP mouse eventy.
- Ponaučení iterace 53/64: nég./diskriminační kontroly i živá kola běží **lokálně** (Strata + Electron
  grader, žádná externí API) – iterace 64 miała 8 lokálních volání, 0 externích.
- Suite **9/9 exit 0** po iteraci 64 (known-failure kontroly 239/258/284, fixtury clause13/two-track/
  focus-outline-2px-mut, CLI guard, integrita evidence cache, mutační audit, hover/active capability,
  smoke coverage). NOTES smyčky má 119 řádků, kompletní po iteraci 64.

Neověřené na tomto PC: nic – grader i trasa modelu běží native na Linuxu (Electron headless);
testy vyžadující Windows se v repozitáři nejsou.
