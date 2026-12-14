# Průběžná zpráva – smyčka czek-ai model coaching (iterace 55)

## Co se v této iteraci změnilo (iterace 55)
1. **Hover/active measurement capability – open item judge 54 bod 3 splněn.**
   - **Survey:** grader (grade.cjs) má 13 assertion a žádná neměří `:hover`/`:active`; referenční CSS (grade.cjs r. 8–26) obsahuje jen transition + prefers-reduced-motion, žádné hover/active pravidlo. Závěr: **gap je designový** (fixture markup + veřejná pozorování stav nezavery, model ho nevidí), nikoliv slepá skříň (tu řešily iterace 51/54).
   - **Přitom ale audit iterace 52 poznamenal:** kdyby fixture hover/active zavery, stávající `observe()` (programový focus(), žádná CDP myš) stav `:hover`/`:active` spustit nedokáže – stejný pattern jako focusOutline v iteraci 51. Ošetřující mechanismus proto test ověřuje: CDP myš (Input.dispatchMouseEvent) stavy fakt spustí a změř.
2. **Nový test `test/hover-capability.js`, začleněn do `test/core-tests.json` (8 → 9 testů).** Jeden Electron okno (show:false, ozone headless), iframe 400×300 s `<button>` a pravidly `button:hover{outline:9px solid rgb(0,76,110)}`, `button:active{outline-color:rgb(255,0,0)}`.
   - **Naměřené fáze (Electron 43.8.7, Linux headless):** sanity viewport [900, 673]; bez vstupu outlineWidth **0px** (negative control); CDP mouseMoved → **9px, rgb(0, 76, 110)** (:hover měřitelný); mousePressed → **rgb(255, 0, 0)** (:active měřitelný); mouseReleased → zpět **rgb(0, 76, 110)** (stav se vrací). EXIT 0, **stabilní 6/6 po sobe jdoucích behů**, žádný flaky.
   - **Findings pro budoucí fixture se hover stavem:**
     A) Programový `:hover`/`:active` NELZE vyvolat – negative control dokazuje, že bez CDP myši zůstane outline 0px (assertion bez CDP myši by byla slepá skříň, stejný pattern jako iterace 51).
     B) **Skryté okno (show:false) má v ozone headless viewport 1×1** – CDP myš nad obsahem nemíří (žádný mousemove listener, žádné `:hover`). První run testu na tom spadl; fix: `win.setSize()` i při show:false (900×700 → viewport [900, 673]), show() není třeba. POZOR: `observe()` v grade.cjs taktéž běží ve skrytém okně – interakce závislé na hit-testu by Potřebovaly setSize ověřit. (Tab keydown funguje i 1×1 – focus se hit-testu nedotýká, proto iterace 51 bez этого fixu prosla.)
     C) **Klik na `<a href="#x">` v srcdoc iframe naviguje na prázdný dokument** (frame existuje, ale bez content – „no anchor"); první verze fixture s `<a>` selhala v fázi released 6/6 behů. Fix: fixture používá `<button>` (activation bez navigace).
     D) Občasné „Script failed to execute" z rendereru (~1/4 běhů, root cause neznámý, po změně fixture se neobjevil) – test má proto runJs retry 3× + in-page diagnostiku; reálná chyba (ramek chybí) po 3 pokusech FAIL.
   - **Negativní kontrola testu:** poškozená kopie bez CDP mouseMoved → EXIT 1 s „AssertionError: CDP mouseMoved musi spustit :hover (9px)" – test skutečně odhalí rozbitou CDP myš path, není tautologie.
3. **Suite po změně 9/9 exit 0** (dřív 8/8): smoke (251 rec, coverage 7/7 normal=335 transfer=278 transfer2=279 transfer3=307 transfer4=283 transfer5=327 transfer6=333, known-fail 239=129/130 pageOverflow@320 / 258=120/130 10× featureColor / 284=121/130 2-track, fixtury clause13/two-track 130/130 + mutace 2px→120/130 10×, css validace 247 clean, glitche 2/2, 0 FP), smoke-negative 3/3, grader-fallback 3/3, css-validation, evidence-cache 7/7, prompt-hygiene 7/7, coach-cli PASS, mutation-audit PASS (13/13), hover-capability PASS. **Čísla identická s iterací 54.**
4. **Dopad na skóre: ŽÁDNÝ** – živá kola tato iterace negenerovala (jen lokální grader/Electron), grade.cjs nedotčen (fixtureHash `6c051481…` platí), **benchmark je od iterace 32 uzavřen na 130/130.**
5. **Stav:** commit `e477aef` (`test(loop): hover/active measurement capability test via CDP mouse, wire into core-tests (8->9)`) na `loop/czek-coaching`, strom čistý, **1 unpushed commit** (push dělá driver; driver mezitím pushnul `c49329e` = accept iterace 54). Změny: +test/hover-capability.js (149 ř.), core-tests.json 8→9, evidence `docs/research/loop-czek-coaching/iteration-55-hover-capability.txt` (68 ř.). Secret scan diffu čistý. NOTES kompletní po iteraci 55 (119 ř.).

## Historie (předchozí iterace)
- **Iterace 54:** mutační audit všech 13 graderových assertion – 13/13 discriminační, žádná slepá skříň; negative control against před-CDP grade.cjs → focusOutline mutace 130/130 → FAIL exit 1; test/mutation-audit.js (core 7→8); suite 8/8. Commit `570d78b`.
- **Iterace 53:** coach.mjs usage + guard proti neznámým flagům (exit 2), test/coach-cli.js (core 6→7); `--help` dřív tichem spustil placené kolo. Commit `55c10db`.
- **Iterace 52:** live ověření zpřísněného graderu – kolo 335 (normal, v10, t=0.2) = 130/130, gradeOutputHash `6426ea60…` == baseline; audit: hover/active neexistují. Commit `0d4f763`.
- **Iterace 51:** grader fix – focusOutline slepá skříň (programový focus() v Electron headless nespustí `:focus-visible`); CDP Tab keydown/keyup; m8 mutace 130/130 → 120/130 (10× focusOutline); fixture focus-outline-2px-mut.css. Commit `100790d`.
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
| 51 | grader fix: focusOutline slepá skříň (bez živých kol) | v10 (pravidla bez změny) | – | m8 mutace před 130/130 → po 120/130 (10× focusOutline); suite 6/6; fixtureHash `6c051481…` |
| 52 | live ověření zpřísněného graderu end-to-end | v10 (bez změny) | 0.2 | kolo 335 = 130/130 perfect, gradeOutputHash `6426ea60…` == baseline; suite 6/6 |
| 53 | coach.mjs usage + guard proti neznámým flagům (bez živých kol) | v10 (bez změny) | – | před: `--help` spustil placené kolo → po: exit 2 na neznámý flag; test/coach-cli.js (core 6→7); suite 7/7 |
| 54 | mutační audit všech 13 assertion (bez živých kol) | v10 (pravidla bez změny) | – | 13/13 assertion detekováno cílenou mutací (baseline 130/130), žádná slepá skříň; nég. kontrola against před-CDP grade.cjs → FAIL exit 1; test/mutation-audit.js (core 7→8), suite 8/8 |
| **55 (tato iterace)** | **hover/active measurement capability (bez živých kol)** | **v10 (pravidla bez změny)** | – | **survey: grader hover/active neměří a reference je nemá → gap designový, ne slepá skříň; nový test/hover-capability.js (core 8→9): CDP myš měří :hover 9px rgb(0,76,110) / :active rgb(255,0,0) / release zpět, negative control (bez myši) 0px a poškozená kopie exit 1; stabilní 6/6 runů; suite 9/9 exit 0, čísla identická s iterací 54; skóre se nemění (130/130)** |

## Commits
`e477aef` (`test(loop): hover/active measurement capability test via CDP mouse, wire into core-tests (8->9)`) na `loop/czek-coaching`
– lokální, push dělá driver (1 unpushed; driver pushnul accept commit `c49329e` iterace 54); dříve `570d78b`, `55c10db`, `0d4f763`, `100790d`, `4c64e82`, `853b2a3`, `1869eb6`, `a4ab67a`, `55b34f2`,
`92a2bd8`, `e5a8ca8`, `998ed58`, `cdaf3d8`, `2f5efbe`, `ccd6e4c`, `9f7526a`, `2a0b641`, `dd90d2c`,
`c50a2b8`, `425ba94`, `2e73e95`, `d7f823f`, `19b168b`, `9e78449`, `efda7df`, `8e1ddcb`, `1230b69`,
`ce94fa7`, `44d0ab9`, `ba47261`, `b4a0fbc`, `88abeae`, `f4c40be`, `976daf2`, `83c6f0a`, `12acf90`,
`82aff1d`, `594a7b5`, `ea41a70`, `74f1471`, `95d6456`, `530fef6`, `d944bbf`, `47c6f8e`, `990c9e9`,
`6bc3d6a`, `4f07565`, `d0f4aef`, `78885ea`, `6082a64`, `430ade4`, `f77fa96`.
Strom čistý.

## Co je OTVŘENÉ příště
- **Loop považovat za dokončený (judge 48/49; iterace 51–55 grader fix + live ověření + CLI guard + mutační audit + hover/active capability).** Judge 54 bod 3 (hover/active gap) touto iteracím uzavřen. Zbývá jen mimo pravomoc smyčky:
  (a) push commitu `e477aef` (a formálně `strata-loop stop` / PR) – rozhodnutí drivera/uživatele;
  (b) driver-side patch report-before.md v `iterateWork` (připraven v evidenci iterace 45) – vyžaduje restart
  service strata-loop@czek-coaching, mimo pravomoc smyčky (TASK §3); historické snapshoty 0028/0037/0044 se
  samy neopraví.
- **Nový směr jen pokud driver najde nový failure mód**, ten pak ošetřit deterministickou fixturou (judge 49/53).
  **Kdyby driver někdy chtěl fixture se hover/active stavem:** test/hover-capability.js dokazuje, že CDP myš
  (Input.dispatchMouseEvent) stavy spustí a změř; strážné body z(findings B/C): skryté okno v ozone headless má
  viewport 1×1 → treba setSize i pri show:false u čehokoliv závislého na hit-testu (grade.cjs observe() taktéž
  běží ve skrytém okně), a ve srcdoc fixturech nepoužívat `<a href>` (navigace na prázdný dokument) – `<button>`.
- **Ponaučení iterace 53** platí i nadále: nég. kontrola against starý kód smí spawnout placená kola – v této
  iteraci byl nég. control čistě lokální (Electron test, žádná API), proto safe.
- Suite **9/9** (known-failure kontroly 239/258/284, fixtury clause13/two-track/focus-outline-2px-mut, CLI guard
  coach-cli, integrita evidence cache, trvalý mutační audit a hover/active capability pokryty testy). NOTES smyčky
  má 119 řádků, kompletní po iteraci 55.

Neověřené na tomto PC: nic – grader i trasa modelu běží native na Linuxu (Electron headless);
testy vyžadující Windows se v repozitáři nejsou.
