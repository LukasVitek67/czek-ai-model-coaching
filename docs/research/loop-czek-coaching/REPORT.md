# Průběžná zpráva – smyčka czek-ai model coaching (iterace 57)

## Co se v této iteraci změnilo (iterace 57)
1. **Live ověření trasy po změnách iterací 53–56 (první živé kolo od kola 335/iterace 52).** Od posledního live
   kola prošly změny coach.mjs (usage + guard neznámých flagů, exit 2 – iterace 53) a tři nové testy
   (coach-cli, mutation-audit, hover-capability – iterace 54–56); iterace 56 byla docs-only. Nový failure mód od
   driveru evidován není (judge 56 bod 3), proto šlo o regresní ověření end-to-end trasy.
2. **Kolo 336 (normal preset, pravidla v10, t=0.2, maxTokens 8192): 130/130 perfect, kategorie chyb {}** –
   finishReason=stop, attempts=1, validationRetries=0; `gradeOutputHash 6426ea60…` == baseline kol 334/335
   (konvence iterace 49). Trasa prompt → model → CSS → grader → cache funguje po všech změnách.
3. **Předkontroly:** strom čistý, **0 unpushed commitů** – driver pushnul `d3b34ec` (accept iterace 56), tj. ani
   `1788489` z iterace 56 není na origin dloužit; fixtureHash grade.cjs `6c051481…` souhlasí; Strata API
   `/v1/models` odpovídá (model naložen); `node coach.mjs --help` → usage, exit 0 (guard z 53 funguje).
4. **Repo BEST.md auto-update (chování aplikace):** normal best → kolo 336. Nová best CSS používá obecné
   `a:focus-visible` místo `.hero a:focus-visible` z kola 335; grader ji měří na 130/130 → ekvivalentní
   varianta, ne regrese.
5. **Regresní brána – suite 9/9 exit 0** (smoke 20 s: 252 round records, validace 248 submisí clean, glitche
   2/2, 0 FP, coverage 7/7 s normal=336, known-failure 239/258/284 bez změny, fixtury clause13/two-track/
   focusOutline-mut 130/130; smoke-negative, grader-fallback, css-validation, evidence-cache, prompt-hygiene,
   coach-cli, mutation-audit 18 s, hover-capability – vše exit 0). Čísla konzistentní s iterací 56.
6. **Dopad na skóre: ŽÁDNÝ** – benchmark je od iterace 32 uzavřen na 130/130 (cíl držen), grade.cjs nedotčen.
7. **Stav:** commit `f4522b0` (`test(loop): iteration 57 live round 336 verification (130/130, hash==baseline) + suite 9/9 gate, evidence`)
   na `loop/czek-coaching`, strom čistý, **1 unpushed commit** (push dělá driver). Změny: BEST.md (auto),
   +docs/research/loop-czek-coaching/iteration-57-live-round.txt, +round-336.json (cache), submissions/round-336.css,
   submissions/raw-336.txt. Secret scan diffu čistý. NOTES kompletní po iteraci 57 (119 ř.).

## Historie (předchozí iterace)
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
| 55 | hover/active measurement capability (bez živých kol) | v10 (pravidla bez změny) | – | survey: grader hover/active neměří a reference je nemá → gap designový; test/hover-capability.js (core 8→9): CDP myš měří :hover 9px / :active red / release zpět, negative control 0px; suite 9/9 |
| 56 | forensika flaky „Script failed to execute" (bez živých kol) | v10 (pravidla bez změny) | – | `<button>` fixture 60/60 exit 0 i při 4× paralelní zátěži, 0× flake; `<a href>` varianta 25/30 FAIL (83 %); zachyt flake přímo 0/90 → root-cause hypotéza: závod navigation commit vs executeJavaScript; TMPDIR writable i /dev/null fallback exit 0; suite 9/9 |
| **57 (tato iterace)** | **live ověření trasy po iteracích 53–56 (1 živé kolo)** | **v10 (pravidla bez změny)** | **0.2** | **kolo 336 (normal) = 130/130 perfect, stop/1/0, gradeOutputHash `6426ea60…` == baseline; předkontroly: 0 unpushed commitů (driver pushnul `d3b34ec`), fixtureHash `6c051481…`, --help exit 0; suite 9/9 exit 0 (smoke 252 rec, coverage 7/7 normal=336); skóre 130/130** |

## Commits
`f4522b0` (`test(loop): iteration 57 live round 336 verification (130/130, hash==baseline) + suite 9/9 gate, evidence`)
na `loop/czek-coaching` – lokální, push dělá driver (1 unpushed; driver pushnul `d3b34ec` = accept iterace 56);
dříve `1788489`, `e477aef`, `570d78b`, `55c10db`, `0d4f763`, `100790d`, `4c64e82`, `853b2a3`, `1869eb6`, `a4ab67a`,
`55b34f2`, `92a2bd8`, `e5a8ca8`, `998ed58`, `cdaf3d8`, `2f5efbe`, `ccd6e4c`, `9f7526a`, `2a0b641`, `dd90d2c`,
`c50a2b8`, `425ba94`, `2e73e95`, `d7f823f`, `19b168b`, `9e78449`, `efda7df`, `8e1ddcb`, `1230b69`,
`ce94fa7`, `44d0ab9`, `ba47261`, `b4a0fbc`, `88abeae`, `f4c40be`, `976daf2`, `83c6f0a`, `12acf90`,
`82aff1d`, `594a7b5`, `ea41a70`, `74f1471`, `95d6456`, `530fef6`, `d944bbf`, `47c6f8e`, `990c9e9`,
`6bc3d6a`, `4f07565`, `d0f4aef`, `78885ea`, `6082a64`, `430ade4`, `f77fa96`.
Strom čistý.

## Co je OTVŘENÉ příště
- **Loop považovat za dokončený (judge 48/49; iterace 51–57: grader fix + live ověření + CLI guard + mutační
  audit + hover/active capability + forensika flaku + live ověření trasy po změnách).** Zbývá jen mimo pravomoc
  smyčky:
  (a) push commitu `f4522b0` a formální `strata-loop stop` / PR – rozhodnutí drivera/uživatele;
  (b) driver-side patch report-before.md v `iterateWork` (připraven v evidenci iterace 45) – vyžaduje restart
  service strata-loop@czek-coaching, mimo pravomoc smyčky (TASK §3); historické snapshoty 0028/0037/0044 se
  samy neopraví.
- **Nový směr jen pokud driver najde nový failure mód**, ten pak ošetřit deterministickou fixturou (judge 49/53/56).
  **Kdyby driver někdy chtěl fixture se hover/active stavem:** test/hover-capability.js dokazuje, že CDP myš
  (Input.dispatchMouseEvent) stavy spustí a změř; strážné body z findingů B/C/D: skryté okno v ozone headless má
  viewport 1×1 → treba setSize i pri show:false u čehokoliv závislého na hit-testu, ve srcdoc fixturech nepoužívat
  `<a href>` (klik commitne prázdný dokument, 25/30 failů; měřit až po navigation settle, počítat s občasným
  „Script failed to execute").
- **Kdyby se flake „Script failed to execute" znovu objevil** (iterace 56: 0/90, iterace 57: 0 živých kol kromě
  336 – stabilní): zachytit fázi + error code a porovnat timing s CDP mouse eventy.
- **Ponaučení iterace 53** platí i nadále: nég. kontrola against starý kód smí spawnout placená kola –iterace 55–57
  měly nég. kontroly čistě lokální (Electron testy, žádná API), proto safe. Jediné placené kolo této iterace bylo
  zamýšlené (live ověření trasy).
- Suite **9/9** (known-failure kontroly 239/258/284, fixtury clause13/two-track/focus-outline-2px-mut, CLI guard
  coach-cli, integrita evidence cache, trvalý mutační audit a hover/active capability pokryty testy). NOTES smyčky
  má 119 řádků, kompletní po iteraci 57.

Neověřené na tomto PC: nic – grader i trasa modelu běží native na Linuxu (Electron headless);
testy vyžadující Windows se v repozitáři nejsou.
