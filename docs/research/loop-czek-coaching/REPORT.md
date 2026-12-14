# Průběžná zpráva – smyčka czek-ai model coaching (iterace 60 + forenzní ověření iterace 61)

## Ověření this iterace (iterace 61 – jen forenzní přezkum, žádná nová měření, žádné editace)
Worker iterace 60 stihl commitnout vše včetně aktualizovaného BEST.md, ale nestihl vrátit report.
Tato iterace ověřila stav bez nové práce:
- `git status`: větve `loop/czek-coaching`, strom **čistý**, **1 unpushed commit** `d2bfe98`
  (`test(loop): iteration 60 fresh transfer8 fixture (gutter 64, cap 940 inside 3-track band) + live
  round 339 perfect 130/130`); `git log e8ee4bd..HEAD` potvrzuje právě tento jediný commit.
- `git diff --stat e8ee4bd..HEAD`: 20 souborů, +484/−31 (BEST.md, coach.mjs, grade.cjs, 9×
  evidence-*.json, nový iteration-60-transfer8.txt, round-339.json, submissions/raw-339.txt +
  round-339.css, 4 testy) – přesně dle reportu iterace 60.
- Evidence `docs/research/loop-czek-coaching/iteration-60-transfer8.txt` (51 ř.) a
  `round-339.json` na disku souhlasí s claimy: ref **130/130**, neg. kontrola round-336.css
  **74/130 (56 err)**, živé kolo 339 **130/130 první pokus** (attempts=1, finish=stop,
  validationRetries=0, pravidla v10, ~29 s), gradeOutputHash `6426ea60…031e` == baseline;
  `evidence-transfer8.json` nový (fixtureHash `7f35f5bf…`, publicRows 420/800/1300).
- `sha256(grade.cjs)` = `7f35f5bf1b31e298…` == fixtureHash v evidence cache – integrita drží.
- NOTES: **119 řádků, kompletní po iteraci 60** (řádek iterace 60 zapracován). Secret scan
  evidence souborů čistý. Živá kola v iteraci 61: 0, API volání: 0.

## Co se v této iteraci změnilo (iterace 60)
1. **Čerstvá fixture '8' (transfer8) podle TASK §4 + judge 59 bod 3:** bench je od iterace 32
   uzavřen na 130/130, proto nová varianta mimo původní fixtury. Design: **nový gutter 64 px**
   (dosud max 56) → v rámečku s height=0 svislý scrollbar stojí +15 px, **efektivní gutter 79 px**;
   **cap 940 = T2 (880) + 60**, takže hrana capu (viewport 1019) leží *strictne uvnitř* 3-track
   pásma (fixture 6 měla cap == T2, fixture 5 12px pásmo – transfer8 je třetí geometrický režim);
   prahy 560/880, viditelné vzorky [420, 800, 1300] (desktop přesně na capu → cap odvoditelný),
   skryté šířky [320, 638, 639, 640, 958, 959, 960, 1018, 1019, 1440] – každá dvojice straddle
   reálnou namerovanou hranu (první návrh bez scrollbar aritmetiky zahozen). alter() mění i barvy
   (rgb(224,231,214) / rgb(249,224,176)) a cap 1120→940. Nový grader: sha256 `7f35f5bf1b31…`.
2. **Měření (Electron headless):** referenční self-assert **130/130** (`{"codex":130,"total":130,
   "hiddenViewports":10,"failures":[]}`); negativní kontrola `round-336.css` (CSS normal presetu)
   na fixture 8 = **74/130, 56 chyb** (mainWidth +16 px na všech 10 šířkách, state flips 638/958,
   barvy) → fixture tvrdě diskriminuje; **živé kolo 339** (transfer8, t=0.2, pravidla v10) =
   **130/130 PERFECT, první pokus** (attempts=1, finish=stop, 0 validation retries, ~29 s),
   gradeOutputHash `6426ea60…` == baseline (determinismus). Model odvodil efektivní gutter 79 px
   a napsal `width: min(100vw - 79px, 940px)` – algebraicky ekvivalent referenčnímu
   `min(940px, 100% - 64px)` při scrollbaru. Pravidla v10 tak obstála i mimo původní fixture.
3. **Infrastruktura:** evidence cache refreshnutá pro všech 9 presetů (nový fixtureHash;
   publicRows presetů 0–7 bajtově identické, jen fetchedAt/fixtureHash); nový
   `evidence-transfer8.json` (14 klíčů/řádek bez hoverColor); smoke VARIANTS += transfer8
   (coverage 9/9, kolo 339), smoke-negative stub round-28, evidence-cache/prompt-hygiene +=
   transfer8 (9/9); dedicated evidence `iteration-60-transfer8.txt`. **Suite 9/9 exit 0**
   (known-failure 239/258/284 procházejí i s novým hashem graderu).
4. **Stav:** commit `d2bfe98` na `loop/czek-coaching`, strom čistý, **1 unpushed commit**
   (push dělá driver). Živá kola: 1 (placené API volání 1). Secret scan čistý.
   NOTES 119 řádků, kompletní po iteraci 60.

## Co se v iteraci 59 změnilo (historie)
1. **Evidence parity pro iteraci 58 uzavřena (open item judge 58 bod 2):** diskriminační měření
   fixture '7' (transfer7, :hover/:active) byla v iteraci 58 zaznamenána jen v NOTES.md; vznikl
   dedikovaný soubor `docs/research/loop-czek-coaching/iteration-58-transfer7-discrimination.txt`
   (49 ř.), který navíc **všech 6 běhů v iteraci 59 znovu spustil (reprodukce)** – čísla se shodují
   s claimy commitu `aaa6e3c`:
   - baseline `round-338.css` (nový grader `d59c095d…`, fixture 7): **150/150, 0 errors**
   - referenční CSS (programovsky extrahované z grade.cjs – template literal + alter() varianty 7
     z kódu, ne ručně opsaný řetězec; sanity: hover rule přítomna, codex pattern `grid-column-end`
     nepřitekl, prahy 560/880/1040): **150/150, 0 errors**
   - `round-338.css` bez `.card:hover`/`.card:active`: **130/150** (20 errors = 10× hoverColor +
     10× activeColor, actual = base rgb(210,228,240), **0 layout chyb**)
   - `round-338.css` se špinavou hover barvou rgb(0,0,0): **140/150** (10 errors = jen hoverColor,
     activeColor sedí, 0 layout chyb)
   - **starý grader** (`git show aaa6e3c^:grade.cjs`, sha256 `6c051481…` == baseline iterace 51) na
     `round-334.css` + appended sabotáží `.card:hover { background: rgb(0,0,0) }` (fixture 0):
     **130/130, 0 errors → slepá skříň dokázána**
   - kontrola: stejná sabotovaná CSS na novém graderu fixture 0: **130/130** (fixture 0 hover
     neměří; diskriminace přichází až z fixture 7)
   - mutace prepared se sanity kontrolami (právě 1 výskyt hover barvy, žádné :hover/:active po
     odebrání); scratch `.tmp-czek/iter59/` po měření smazán, do repozitáře nepatří žádný
     referenční ani mutovaný CSS; secret scan čistý.
2. **Regresní brána – suite 9/9 exit 0:** smoke (253 round records, validace 250 submisí clean,
   glitche 2/2, 0 FP, coverage 8/8 transfer7=338, known-failure 239=129/130 / 258=120/130 /
   284=121/130, fixtury clause13/two-track/focusOutline-mut 130/130 + mutace 2px→120/130),
   smoke-negative 3/3, grader-fallback, css-validation, evidence-cache 8/8, prompt-hygiene 8/8,
   coach-cli, mutation-audit, hover-capability – vše exit 0. Čísla identická s iteracemi 57/58.
3. **Stav:** commit `e4ed5a9` na `loop/czek-coaching`, strom čistý, **1 unpushed commit**
   (push dělá driver; driver pushnul `8f8b35e` = accept iterace 58). Změny: pouze nový evidence
   soubor (docs-only). `grade.cjs` nedotčen. Žádná živá kola, žádná API volání.

## Historie (předchozí iterace)
- **Iterace 59:** evidence parity iter 58 – všech 6 diskriminačních měření transfer7 zreprodukováno,
   čísla identická s claimy `aaa6e3c`; docs-only commit `e4ed5a9`.
- **Iterace 58:** fixture '7' transfer7 – první fixture s CDP měřením :hover/:active (15 testů na
  šířku, 150 celkem; prahy 560/880, cap 1040, rámeček 2200px); diskriminace ref 150/150, bez hover
  130/150, špinavá hover 140/150, starý grader slepý 130/130; kolo 338 = 150/150 perfect; fixture
  bug (1400px rámeček → scrollbar trap 615–617, kolo 337 = 133/150) zachycen a opraven. Commit `aaa6e3c`.
- **Iterace 57:** live ověření trasy po iteracích 53–56 – kolo 336 (normal, v10, t=0.2) = 130/130
  perfect, gradeOutputHash `6426ea60…` == baseline; suite 9/9. Commit `f4522b0`.
- **Iterace 56:** forensika flaky „Script failed to execute" – `<button>` fixture 60/60 stabilní,
  `<a href>` varianta 25/30 FAIL; root-cause hypotéza: závod navigation commit vs executeJavaScript.
  Commit `1788489`.
- **Iterace 55:** hover/active measurement capability (test/hover-capability.js, core 8→9). Commit `e477aef`.
- **Iterace 54:** mutační audit všech 13 graderových assertion – 13/13 discriminační. Commit `570d78b`.
- **Iterace 53:** coach.mjs usage + guard proti neznámým flagům (test/coach-cli.js, core 6→7). Commit `55c10db`.
- **Iterace 52:** live ověření zpřísněného graderu – kolo 335 = 130/130, hash `6426ea60…` == baseline. Commit `0d4f763`.
- **Iterace 51:** grader fix – focusOutline slepá skříň (CDP Tab); m8 mutace 130/130 → 120/130. Commit `100790d`.
- **Iterace 50:** regresní brána před uzavřením – suite 6/6. Commit `4c64e82`.
- **Iterace 49:** konvence `gradeOutputHash`; determinismus 0 rozptylu. Commit `1869eb6`.
- **Iterace 47:** ověření živého pipeline po 15 refaktorech – kolo 334 = 130/130. Commit `55b34f2`.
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
| – | iter 59: evidence parity iter 58 (bez živých kol) | v10 | – | baseline 150/150, ref 150/150, bez hover 130/150, špinavá hover 140/150, starý grader+sabotáž 130/130; suite 9/9 |

## Commits
`d2bfe98` (`test(loop): iteration 60 fresh transfer8 fixture (gutter 64, cap 940 inside 3-track band) + live round 339 perfect 130/130`)
na `loop/czek-coaching` – lokální, push dělá driver (1 unpushed; driver pushnul `e8ee4bd` = accept
iterace 59); dříve `e4ed5a9`, `aaa6e3c`, `f4522b0`, `1788489`, `e477aef`, `570d78b`, `55c10db`, `0d4f763`,
`100790d`, `4c64e82`, `853b2a3`, `1869eb6`, `a4ab67a`, `55b34f2`, `92a2bd8`, `e5a8ca8`, `998ed58`,
`cdaf3d8`, `2f5efbe`, `ccd6e4c`, `9f7526a`, `2a0b641`, `dd90d2c`, `c50a2b8`, `425ba94`, `2e73e95`,
`d7f823f`, `19b168b`, `9e78449`, `efda7df`, `8e1ddcb`, `1230b69`, `ce94fa7`, `44d0ab9`, `ba47261`,
`b4a0fbc`, `88abeae`, `f4c40be`, `976daf2`, `83c6f0a`, `12acf90`, `82aff1d`, `594a7b5`, `ea41a70`,
`74f1471`, `95d6456`, `530fef6`, `d944bbf`, `47c6f8e`, `990c9e9`, `6bc3d6a`, `4f07565`, `d0f4aef`,
`78885ea`, `6082a64`, `430ade4`, `f77fa96`. Strom čistý.

## Co je OTVŘENÉ příště
- **Loop považovat za dokončený (judge 48/49; iterace 51–60).** Zbývá jen mimo pravomoc smyčky:
  (a) push commitu `d2bfe98` a formální `strata-loop stop` / PR – rozhodnutí drivera/uživatele;
  (b) driver-side patch report-before.md v `iterateWork` (připraven v evidenci iterace 45, znova se
  projevil v 0058) – vyžaduje restart service strata-loop@czek-coaching, mimo pravomoc smyčky
  (TASK §3); historické snapshoty 0028/0037/0044/0058 se samy neopraví.
- **Judge 59 bod 3 (ověření pravidel mimo původní fixture) vyřízen iterací 60:** transfer8
  (gutter 64/efektivně 79, cap 940 uvnitř 3-track pásma) – pravidla v10 obstála na čerstvé geometrii
  (kolo 339 = 130/130 první pokus); body 1–2 judge 59 zůstávají driveru/uživateli.
- **Nový směr jen pokud driver najde nový failure mód**, ten pak ošetřit deterministickou fixturou
  (judge 49/53/56/58). Transfer7 (hover/active) i transfer8 (nová geometrie gutter/cap) jsou hotové
  a diskriminace doložena v dedicated evidencích; strážné body z findingů B/C/D zabudované v
  grade.cjs (viewport 1×1 → setSize i pri show:false; žádné `<a href>` ve srcdoc fixturách;
  měření až po navigation settle; rámeček 2200px fixture 7 proti scrollbar-trapu; u fixture 8
  naopak scrollbar aritmetika +15 px započtena do skrytých šířek).
- **Kdyby se flake „Script failed to execute" znovu objevil** (iter 56: 0/90; iter 58–60: celkem
  9+ běhů s CDP myší bez flaku): zachytit fázi + error code a porovnat timing s CDP mouse eventy.
- Ponaučení iterace 53 platí: nég./diskriminační kontroly DELAJÍ ČISTĚ LOKÁLNĚ (Electron grader,
  žádná API) – iterace 60 měla 1 placené kolo (339) a zbytek lokálně; iterace 61 nic neměřila.
- Suite **9/9** (known-failure kontroly 239/258/284, fixtury clause13/two-track/focus-outline-2px-mut,
  CLI guard, integrita evidence cache 9/9, mutační audit, hover/active capability, smoke coverage 9/9).
  NOTES smyčky má 119 řádků, kompletní po iteraci 60.

Neověřené na tomto PC: nic – grader i trasa modelu běží native na Linuxu (Electron headless);
testy vyžadující Windows se v repozitáři nejsou.
