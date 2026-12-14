# Průběžná zpráva – smyčka czek-ai model coaching (iterace 54)

## Co se v této iteraci změnilo (iterace 54)
1. **Mutační audit všech 13 graderových assertion – open item judge 51 bod 3 splněn** (iterace 52 z assertion udělala jen přehled bez mutací; tento audit je completes methodou iterace 51).
   - Baseline: `submissions/round-334.css` (130/130, preset normal). 13 cílených mutací, každá míří na právě jednu assertion graderu (`node grade.cjs --grade`, 14 spawnů, ~19 s).
   - **Výsledek: 13/13 assertion discriminační – žádná slepá skříň.** Skóre po mutacích a cílové errors:
     mainWidth (cap 1120→1119) 128/130, 1 err; heroTracks 124/130, 6 err; heroGap 124/130, 6 err; heroPadding 124/130, 6 err; projectTracks 121/130, 3 err; projectGap 124/130, 3 err; featureWidth (span 2→1) 127/130, 3 err; cardWidth (margin 2px) 120/130, 10 err; cardRatio 120/130, 10 err; featureColor 120/130, 10 err; cardColor 120/130, 10 err; focusOutline (3px→2px) 120/130, 10 err; pageOverflow (bez overflow-wrap) 129/130, 1 err@320 (známý pattern kola 239). Kaskády vedlejších keys (featureWidth/cardWidth u layout mutací) jsou očekávané.
   - **Negative control:** dočasně starý `grade.cjs` (`git show '100790d^:grade.cjs'`, před CDP Tab fixem) → mutace focusOutline dala 130/130 a audit FAIL exit 1 s hlášením „SLEPÁ SKŘÍŇ". Po obnovení PASS exit 0; sha256(grade.cjs) = `6c051481…` == fixtureHash baseline iterace 51, grade.cjs v gitu nedotčen (ověрено hash + status).
2. **Nový test `test/mutation-audit.js`, začleněn do `test/core-tests.json` (7 → 8 testů).** Audit je tak trvalý – případná nová slepá skříň v graderu/bytu v mutacích spadne test.
3. **Suite po změně 8/8 exit 0** (dřív 7/7): smoke (251 rec, coverage 7/7 normal=335…transfer6=333, known-fail 239=129/130 pageOverflow@320 / 258=120/130 featureColor / 284=121/130 2-track, fixtury clause13/two-track/focus-outline-2px-mut 130/130 + mutace 2px→120/130, css validace 247 clean, glitche 2/2, 0 FP), smoke-negative 3/3, grader-fallback 3/3, css-validation, evidence-cache 7/7, prompt-hygiene 7/7, coach-cli PASS, mutation-audit PASS. **Čísla identická s iterací 53.**
4. **Stav:** commit `570d78b` (`test(loop): mutation audit for all 13 grader assertions, wire into core-tests (7->8)`) na `loop/czek-coaching`, strom čistý, **1 unpushed commit** (push dělá driver). Evidence `docs/research/loop-czek-coaching/iteration-54-mutation-audit.txt`. Secret scan diffu čistý. Živá kola tato iterace negenerovala (jen lokální grader); **skóre se nemění – benchmark je od iterace 32 uzavřen na 130/130.**

## Historie (předchozí iterace)
- **Iterace 53:** coach.mjs usage + guard proti neznámým flagům (exit 2), test/coach-cli.js (core 6→7); `--help` dřív tichem spustil placené kolo. Commit `55c10db`.
- **Iterace 52:** live ověření zpřísněného graderu – kolo 335 (normal, v10, t=0.2) = 130/130, gradeOutputHash `6426ea60…` == baseline; audit: hover/active neexistují. Commit `0d4f763`.
- **Iterace 51:** grader fix – focusOutline slepá skřína (programový focus() v Electron headless nespustí `:focus-visible`); CDP Tab keydown/keyup; m8 mutace 130/130 → 120/130 (10× focusOutline); fixture focus-outline-2px-mut.css. Commit `100790d`.
- **Iterace 50:** regresní brána před uzavřením – suite 6/6 exit 0, čísla identická s iterací 49; commit `4c64e82`.
- **Iterace 49:** konvence `gradeOutputHash` v coach.mjs; determinismus 3/3 bajtově identický; suite 6/6 (`1869eb6`). Erratum iterace 48 („25 runů" bez záznamu).
- **Iterace 48 (REJECTED):** opakovatelnost grádu – headline „25 runů" bez záznamu → erratum v iteraci 49.
- **Iterace 47:** ověření živého pipeline po 15 refaktorech – kolo 334 = 130/130; suite 6/6 (`55b34f2`).
- **Iterace 46:** ověření nápravy report-before.md – 0045 snapshot bajtově == 0044 report → agent-side pravidlo FUNKČNÍ; suite 6/6 (`92a2bd8`).
- **Iterace 45:** forensika report-before.md – root cause 3 pokazených snapshotů, driver patch v evidenci (`e5a8ca8`).
- **Iterace 44/43:** test/prompt-hygiene.js (negative control → exit 1, revert → exit 0; `998ed58`, `cdaf3d8`).
- **Iterace 42/41/40:** test/evidence-cache.js, css-validation.js a grader-fallback.js do core-tests.json.
- **Iterace 39/38:** grader + fallback v sandboxu s read-only /tmp; publicRows 7 presetů bajtově identické.
- **Iterace 36–32:** fixtury transfer5/transfer6, pravidlo v10 → LOOP formálně uzavřen (130/130).
- Dříve: v1–v10 pravidla (iterace 8–33), validátor CSS + retry (21), grader fallback (22–25), known-failure kontroly 239/258/284 + fixtury ve smoke (27–35), vestavba pravidel do coach.mjs (17, 19).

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
| 334 | normal, v10, t=0.2 (live ověření, iter 47) | v10 | 0.2 | 130/130 perfect, stop/1/0 retry |
| 45–46 | report-before forensika + ověření | v10 | – | root cause doložen; suite 6/6 |
| 48 | opakovatelnost grádu (REJECTED) | v10 | – | determinismus 0 rozptylu, ale „25 runů" bez záznamu → erratum v 49 |
| 49 | konvence gradeOutputHash | v10 (bez změny) | – | před 0/250 → konvence + baseline hash v testu; suite 6/6 |
| 50 | regresní brána před uzavřením (bez živých kol) | v10 (bez změny) | – | suite 6/6 exit 0, čísla shodná s iterací 49 |
| 51 | grader fix: focusOutline slepá skřína (bez živých kol) | v10 (pravidla bez změny) | – | m8 mutace před 130/130 → po 120/130 (10× focusOutline); suite 6/6; fixtureHash `6c051481…` |
| 52 | live ověření zpřísněného graderu end-to-end | v10 (bez změny) | 0.2 | kolo 335 = 130/130 perfect, gradeOutputHash `6426ea60…` == baseline; suite 6/6 |
| 53 | coach.mjs usage + guard proti neznámým flagům (bez živých kol) | v10 (bez změny) | – | před: `--help` spustil placené kolo → po: exit 2 na neznámý flag; test/coach-cli.js (core 6→7); suite 7/7 |
| **54 (tato iterace)** | **mutační audit všech 13 assertion (bez živých kol)** | **v10 (pravidla bez změny)** | – | **před: audit jen přehled (iter 52) → po: 13/13 assertion detekováno cílenou mutací (baseline 130/130, tabulka výše), žádná slepá skříň; nég. kontrola against před-CDP grade.cjs → focusOutline mutace 130/130 → FAIL exit 1; nový test/mutation-audit.js (core 7→8), suite 8/8 exit 0, čísla identická s iterací 53; skóre se nemění (130/130)** |

## Commits
`570d78b` (`test(loop): mutation audit for all 13 grader assertions, wire into core-tests (7->8)`) na `loop/czek-coaching`
– lokální, push dělá driver (1 unpushed); dříve `55c10db`, `0d4f763`, `100790d`, `4c64e82`, `853b2a3`, `1869eb6`, `a4ab67a`, `55b34f2`,
`92a2bd8`, `e5a8ca8`, `998ed58`, `cdaf3d8`, `2f5efbe`, `ccd6e4c`, `9f7526a`, `2a0b641`, `dd90d2c`,
`c50a2b8`, `425ba94`, `2e73e95`, `d7f823f`, `19b168b`, `9e78449`, `efda7df`, `8e1ddcb`, `1230b69`,
`ce94fa7`, `44d0ab9`, `ba47261`, `b4a0fbc`, `88abeae`, `f4c40be`, `976daf2`, `83c6f0a`, `12acf90`,
`82aff1d`, `594a7b5`, `ea41a70`, `74f1471`, `95d6456`, `530fef6`, `d944bbf`, `47c6f8e`, `990c9e9`,
`6bc3d6a`, `4f07565`, `d0f4aef`, `78885ea`, `6082a64`, `430ade4`, `f77fa96`.
Strom čistý.

## Co je OTVŘENÉ příště
- **Loop považovat za dokončený (judge 48/49; iterace 51–54 grader fix + live ověření + CLI guard + plný mutační audit).** Zbývá jen mimo pravomoc smyčky:
  (a) push commitu `570d78b` (a formálně `strata-loop stop` / PR) – rozhodnutí drivera/uživatele;
  (b) driver-side patch report-before.md v `iterateWork` (připraven v evidenci iterace 45) – vyžaduje restart
  service strata-loop@czek-coaching, mimo pravomoc smyčky (TASK §3); historické snapshoty 0028/0037/0044 se
  samy neopraví.
- **Nový směr jen pokud driver najde nový failure mód**, ten pak ošetřit deterministickou fixturou (judge 49/53).
  **Mutační audit jetouto iterací dokončen (13/13 assertion) – další auditting assertion nemá co hledat;**
  pattern z iterace 51 zůstává platný: assertion na stavové interakce musí posílat reálnou klávesnici/myš přes CDP.
- **Ponaučení iterace 53** platí i nadále: nég. kontrola against starý kód smí spawnout placená kola – v této
  iteraci byl nég. control čistě lokální (grader, žádná API), proto safe.
- Suite **8/8** (known-failure kontroly 239/258/284, fixtury clause13/two-track/focus-outline-2px-mut, CLI guard
  coach-cli, integrita evidence cache a trvalý mutační audit assertion pokryty testy). NOTES smyčky má 119/120 řádků.

Neověřené na tomto PC: nic – grader i trasa modelu běží native na Linuxu (Electron headless);
testy vyžadující Windows se v repozitáři nejsou.
