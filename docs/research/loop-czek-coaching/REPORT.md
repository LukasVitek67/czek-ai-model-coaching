# Průběžná zpráva – smyčka czek-ai model coaching (iterace 58)

## Co se v této iteraci změnilo (iterace 58)
1. **Fixture '7' (transfer7) – první fixture se stavy :hover/:active (krok schválený judge 57).** Layout dle
   transfer1 (prahy 560/880, cap 1040, gutter 56), viditelné šířky [390, 800, 1300], skrytých 10 včetně hran
   T1@616, T2@936 a cap@1096; referenční alter() vnucuje `.card:hover rgb(180,214,198)` a `.card:active
   rgb(255,190,140)`. Grader měří barvu pozadí karty 2 pod CDP myší (Input.dispatchMouseEvent – capability
   dokázána v iteraci 55) na každé skryté šířce → **15 testů na šířku, 150 celkem** (dynamický keysPerWidth;
   fixtury 0–6 zůstávají na 13 testů/130).
2. **Slepá skříň dokázána a diskriminace změřena:** starý grader (verze před touto iterací) na round-334.css +
   sabotážní `.card:hover { background: rgb(0,0,0) }` → **130/130** (chybějící/špatný hover neviditelný). Nový
   fixture: reference **150/150**, CSS bez hover/active pravidel **130/150** (všech 20 chyb hoverColor/
   activeColor, 0 layout chyb), špinavá hover barva **140/150** (10× hoverColor, 0 layout chyb).
3. **Fixture bug zachycený živým kolem (kolo 337 = 133/150):** výška rámečku 1400px nestačila 1-sloupcovému
   pásmu (~1850 px obsahu) → vnitřní scrollbar → referenční mainWidth o 15 px nižší na šířkách 615–617 (16
   layout chyb) – selhala fixture, ne CSS modelu. Fix: výška **2200px**; round-337.css po přegrádování
   **150/150**. Souvisle ošetřen timeout: default 90 s pro variant 7 (25 s pro 0–6 zachováno) – první běh
   kola 337 spadl na „grader --grade nevratil vysledek", protože Electron child potřeboval ~35–45 s.
4. **Živé kolo 338 (transfer7, t=0.2, pravidla v10): 150/150 perfect, „chyby: žádné"** – model obě
   interaktivní stavy zreprodukoval jen z generických pozorování v promptu (hoverColor/activeColor v obs +
   jedna vysvětlující věta), pravidlo v11 nebylo potřeba. Repo BEST.md auto-update: transfer7 best → kolo 338.
5. **Evidence cache 8/8** přegenerovaná (fixtureHash `d59c095d2b83…`); publicRows variantů 0–6 bajtově
   identické s předzmeněným stavem (žádný drift); transfer7 nově s klíči hoverColor/activeColor.
6. **Regresní brána – suite 9/9 exit 0** (smoke: 253 round records, validace 250 submisí clean, glitche 2/2,
   0 FP, coverage **8/8** s transfer7=338, known-failure 239/258/284 bez změny, fixtury clause13/two-track/
   focusOutline-mut 130/130; smoke-negative 3/3 se stubem +transfer7; grader-fallback, css-validation,
   evidence-cache, prompt-hygiene 8/8, coach-cli, mutation-audit, hover-capability – vše exit 0).
7. **Stav:** commit `aaa6e3c` (`test(loop): iteration 58 transfer7 fixture with CDP-measured :hover/:active states`)
   na `loop/czek-coaching`, strom čistý, **1 unpushed commit** (push dělá driver; driver pushnul `69b0294` =
   accept iterace 57). Změny: grade.cjs, coach.mjs, test/smoke.js, test/smoke-negative.js, test/evidence-cache.js,
   test/prompt-hygiene.js, BEST.md (repo, auto), 8× evidence-*.json, +round-338.json (cache), submissions
   round-337/338 + raw-337/338. Secret scan diffu čistý. NOTES kompletní po iteraci 58 (118 ř.).

## Historie (předchozí iterace)
- **Iterace 57:** live ověření trasy po iteracích 53–56 – kolo 336 (normal, v10, t=0.2) = 130/130 perfect,
  gradeOutputHash `6426ea60…` == baseline; suite 9/9. Commit `f4522b0` (accept `69b0294`).
- **Iterace 56:** forensika flaky „Script failed to execute" – `<button>` fixture 60/60 stabilní (i při 4×
  paralelní zátěži), `<a href>` varianta 25/30 FAIL (83 %, prázdný complete dokument); přímý zachyt flake 0/90 →
  root-cause hypotéza: závod navigation commit vs executeJavaScript; TMPDIR ověřen; suite 9/9. Commit `1788489`.
- **Iterace 55:** hover/active measurement capability – CDP myš měří `:hover`/`:active` (test/hover-capability.js,
  core 8→9); gap designový, ne slepá skříň; negative control 0px. Commit `e477aef`.
- **Iterace 54:** mutační audit všech 13 graderových assertion – 13/13 discriminační; nég. kontrola against
  před-CDP grade.cjs → FAIL exit 1; test/mutation-audit.js (core 7→8). Commit `570d78b`.
- **Iterace 53:** coach.mjs usage + guard proti neznámým flagům (exit 2); test/coach-cli.js (core 6→7). Commit `55c10db`.
- **Iterace 52:** live ověření zpřísněného graderu – kolo 335 = 130/130, hash `6426ea60…` == baseline. Commit `0d4f763`.
- **Iterace 51:** grader fix – focusOutline slepá skříň (CDP Tab); m8 mutace 130/130 → 120/130. Commit `100790d`.
- **Iterace 50:** regresní brána před uzavřením – suite 6/6, čísla identická s 49. Commit `4c64e82`.
- **Iterace 49:** konvence `gradeOutputHash`; determinismus 3/3. Commit `1869eb6`. Erratum iterace 48 („25 runů"
  bez záznamu → REJECTED).
- **Iterace 47:** ověření živého pipeline po 15 refaktorech – kolo 334 = 130/130. Commit `55b34f2`.
- **Iterace 45–46:** report-before forensika – root cause 3 pokazených snapshotů; agent-side pravidlo FUNKČNÍ
  (0045 snapshot bajtově == 0044 report). Commity `e5a8ca8`, `92a2bd8`.
- **Iterace 43–42:** test/prompt-hygiene.js (core 5→6), test/evidence-cache.js (core 4→5).
- **Iterace 40–41:** grader-fallback.js, css-validation.js do core-tests.json.
- **Iterace 38–39:** grader + fallback v sandboxu s read-only /tmp; publicRows 7 presetů bajtově identické.
- **Iterace 36–32:** fixtury transfer5/transfer6, pravidlo v10 → LOOP formálně uzavřen (130/130).
- Dříve: v1–v10 pravidla (iterace 8–33), validátor CSS + retry (21), grader fallback (22–25), known-failure
  kontroly 239/258/284 + fixtury ve smoke (27–35), vestavba pravidel do coach.mjs (17, 19).

## Čísla před → po (130 testů; transfer7 od iterace 58 má 150 testů; skryté šířky, grader v Chromium/Electron headless)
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
| 55 | hover/active measurement capability (bez živých kol) | v10 (pravidla bez změny) | – | survey: grader hover/active neměří a reference je nemá → gap designový; test/hover-capability.js (core 8→9): CDP myš měří :hover 9px / :active red / release zpět, negative control 0px; suite 9/9 |
| 56 | forensika flaky „Script failed to execute" (bez živých kol) | v10 (pravidla bez změny) | – | `<button>` fixture 60/60 exit 0 i při 4× paralelní zátěži, 0× flake; `<a href>` varianta 25/30 FAIL (83 %); zachyt flake přímo 0/90 → root-cause hypotéza: závod navigation commit vs executeJavaScript; TMPDIR writable i /dev/null fallback exit 0; suite 9/9 |
| 57 | live ověření trasy po iteracích 53–56 (1 živé kolo) | v10 (pravidla bez změny) | 0.2 | kolo 336 (normal) = 130/130 perfect, gradeOutputHash `6426ea60…` == baseline; suite 9/9 exit 0 |
| 337 | transfer7 – fixture bug (rámeček 1400px, scrollbar na 615–617) | v10 | 0.2 | 133/150 vinou fixture, ne modelu; po fixu 2200px přegrádováno 150/150 |
| **58 (tato iterace)** | **fixture '7' transfer7: CDP měření :hover/:active (150 testů) + živé kolo** | **v10 (pravidla bez změny)** | **0.2** | **diskriminace: ref 150/150, bez hover/active 130/150, špinavá hover 140/150 (starý grader 130/130 = slepá skříň doložena); kolo 338 = 150/150 perfect; evidence 8/8 fixtureHash `d59c095d…`, 0–6 bajtově identické; suite 9/9 exit 0, smoke coverage 8/8** |

## Commits
`aaa6e3c` (`test(loop): iteration 58 transfer7 fixture with CDP-measured :hover/:active states`)
na `loop/czek-coaching` – lokální, push dělá driver (1 unpushed; driver pushnul `69b0294` = accept iterace 57);
dříve `f4522b0`, `1788489`, `e477aef`, `570d78b`, `55c10db`, `0d4f763`, `100790d`, `4c64e82`, `853b2a3`, `1869eb6`, `a4ab67a`,
`55b34f2`, `92a2bd8`, `e5a8ca8`, `998ed58`, `cdaf3d8`, `2f5efbe`, `ccd6e4c`, `9f7526a`, `2a0b641`, `dd90d2c`,
`c50a2b8`, `425ba94`, `2e73e95`, `d7f823f`, `19b168b`, `9e78449`, `efda7df`, `8e1ddcb`, `1230b69`,
`ce94fa7`, `44d0ab9`, `ba47261`, `b4a0fbc`, `88abeae`, `f4c40be`, `976daf2`, `83c6f0a`, `12acf90`,
`82aff1d`, `594a7b5`, `ea41a70`, `74f1471`, `95d6456`, `530fef6`, `d944bbf`, `47c6f8e`, `990c9e9`,
`6bc3d6a`, `4f07565`, `d0f4aef`, `78885ea`, `6082a64`, `430ade4`, `f77fa96`.
Strom čistý.

## Co je OTVŘENÉ příště
- **Loop považovat za dokončený (judge 48/49; iterace 51–58: grader fix + live ověření + CLI guard + mutační
  audit + hover/active capability + forensika flaku + live ověření trasy + fixture '7' s CDP měřením hover/
  active).** Zbývá jen mimo pravomoc smyčky:
  (a) push commitu `aaa6e3c` a formální `strata-loop stop` / PR – rozhodnutí drivera/uživatele;
  (b) driver-side patch report-before.md v `iterateWork` (připraven v evidenci iterace 45) – vyžaduje restart
  service strata-loop@czek-coaching, mimo pravomoc smyčky (TASK §3); historické snapshoty 0028/0037/0044 se
  samy neopraví.
- **Nový směr jen pokud driver najde nový failure mód**, ten pak ošetřit deterministickou fixturou (judge 49/53/56).
  **Fixture s hover/active stavy je od iterace 58 hotový** (transfer7): strážné body z findingů B/C/D jsou
  zabudované v grade.cjs – skryté okno v ozone headless má viewport 1×1 → setSize i pri show:false; ve srcdoc
  fixturech se nepoužívá `<a href>` (karta je `<article>`, klik je bezpečný); měření až po navigation settle;
  výška rámečku musí překrýt obsah i v 1-sloupcovém pásmu (2200px), jinak scrollbar trap na hranách prahů.
- **Kdyby se flake „Script failed to execute" znovu objevil** (iterace 56: 0/90; iterace 58: živá kola 337/338
  s CDP mouse eventy bez flaku): zachytit fázi + error code a porovnat timing s CDP mouse eventy.
- **Ponaučení iterace 53** platí i nadále: nég. kontrola against starý kód smí spawnout placená kola –iterace 55–58
  měly nég./diskriminační kontroly čistě lokální (Electron grader, žádná API), proto safe. Jediná placená kola
  této iterace (337 – selhání timeoutem fixture, 338 – perfect) byla zamýšlená (live ověření transfer7).
- Suite **9/9** (known-failure kontroly 239/258/284, fixtury clause13/two-track/focus-outline-2px-mut, CLI guard
  coach-cli, integrita evidence cache 8/8, trvalý mutační audit, hover/active capability a smoke coverage 8/8
  pokryty testy). NOTES smyčky má 118 řádků, kompletní po iteraci 58.

Neověřené na tomto PC: nic – grader i trasa modelu běží native na Linuxu (Electron headless);
testy vyžadující Windows se v repozitáři nejsou.
