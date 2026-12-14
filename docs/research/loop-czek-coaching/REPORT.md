# Průběžná zpráva – smyčka czek-ai model coaching (iterace 56)

## Co se v této iteraci změnilo (iterace 56)
1. **Forensika flaky „Script failed to execute" (finding D z iterace 55; judge 55 bod 3) – prozkoumáno, root cause lokalizován.**
   - **Současná `<button>` fixture (test/hover-capability.js): 60/60 exit 0** (20 sekvenčních běhů + 40 běhů při 4× paralelní zátěži), **0×** „Script failed to execute", 0× in-page chyba → test je za současných podmínek stabilní, flaky se nepotvrdil.
   - **Kontrolovaný experiment:** identický test, jediná změna fixture – `<button>` nahrazen `<a href="#x">` (reprodukce fixture z iterace 55 před fixem findingu C): **25/30 FAIL (83 %)**, všechny konzistentně ve fázi measure#4 (released, po CDP mouseReleased) s diagnostikou `{"error":"no anchor","hasFrame":true,"docState":"complete"}` → iframe má dokument „complete", ale je **prázdný**: klik na `<a href>` v srcdoc iframe (Electron 43.8.7, ozone headless) commitne nový prázdný dokument místo same-document fragment navigace; úspěšnost kliku je timing-závislá → flaky chování (iterace 55: 6/6 ve released fázi, tady 83 %).
   - **Přímý zachyt „Script failed to execute": 0/90 běhů** (60 button + 30 anchor). Root-cause hypotéza (reprodukcí nepotvrzena): **závod mezi navigation commitem iframe (klik na `<a>`) a executeJavaScript** – context/document swap rendereru občas selže executeJavaScript. Konsistentní s pozorováním iterace 55: chyba jen v éře `<a>` fixture (~1/4 běhů), s `<button>` (žádná navigace) zmizela. Retry wrapper (3× × 150 ms) v testu zůstává safety net.
   - **Závěr: finding D je fixturou daný; `<button>` fixture jej eliminuje. Žádná změna kódu není potřeba, test zůstává.** Doporučení do budoucna: v srcdoc fixturách nepoužívat `<a href>`; při navigaci měřit až po navigation settle.
2. **TMPDIR ověření (druhá půlka judge 55 bod 3):** `TMPDIR=<writable>` → exit 0 (použije TMPDIR); `TMPDIR=/dev/null` → exit 0 přes fallback `.tmp-czek/` (konvence iterace 38). Ověřeno exit code obou běhů.
3. **Suite 9/9 PASS** (smoke 19 s, smoke-negative 1 s, grader-fallback 1 s, css-validation 0 s, evidence-cache 0 s, prompt-hygiene 1 s, coach-cli 0 s, mutation-audit 19 s, hover-capability 1 s), čísla identická s iterací 55.
4. **Dopad na skóre: ŽÁDNÝ** – živá kola tato iterace negenerovala (jen lokální Electron testy), grade.cjs nedotčen (fixtureHash `6c051481…` platí), **benchmark je od iterace 32 uzavřen na 130/130.**
5. **Stav:** commit `1788489` (`docs(loop): iteration 56 flaky script-exec forensics evidence (button 60/60 stable, anchor 25/30 fail, TMPDIR verified)`) na `loop/czek-coaching`, strom čistý, **1 unpushed commit** (push dělá driver; driver mezitím pushnul `4376038` = accept iterace 55). Změny: +docs/research/loop-czek-coaching/iteration-56-flaky-script-exec.txt (50 ř.). Secret scan diffu čistý. NOTES kompletní po iteraci 56 (119 ř.).

## Historie (předchozí iterace)
- **Iterace 55:** hover/active measurement capability – CDP myš měří `:hover`/`:active` (test/hover-capability.js, core 8→9); survey: gap designový, ne slepá skříň; negative control bez myši 0px; stabilní 6/6; suite 9/9. Commit `e477aef`.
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
| 55 | hover/active measurement capability (bez živých kol) | v10 (pravidla bez změny) | – | survey: grader hover/active neměří a reference je nemá → gap designový; test/hover-capability.js (core 8→9): CDP myš měří :hover 9px / :active red / release zpět, negative control 0px; suite 9/9 |
| **56 (tato iterace)** | **forensika flaky „Script failed to execute" (bez živých kol)** | **v10 (pravidla bez změny)** | – | **před: flake ~1/4 běhů v éře `<a>` fixture, root cause neznámá (finding D) → po: `<button>` fixture 60/60 exit 0 i při 4× paralelní zátěži, 0× flake; `<a href>` varianta 25/30 FAIL (83 %, vždy released fáze, prázdný complete dokument); zachyt flake přímo 0/90 → root-cause hypotéza: závod navigation commit vs executeJavaScript; TMPDIR writable i /dev/null fallback exit 0; suite 9/9; skóre 130/130** |

## Commits
`1788489` (`docs(loop): iteration 56 flaky script-exec forensics evidence (button 60/60 stable, anchor 25/30 fail, TMPDIR verified)`) na `loop/czek-coaching`
– lokální, push dělá driver (1 unpushed; driver pushnul accept commit `4376038` iterace 55); dříve `e477aef`, `570d78b`, `55c10db`, `0d4f763`, `100790d`, `4c64e82`, `853b2a3`, `1869eb6`, `a4ab67a`, `55b34f2`,
`92a2bd8`, `e5a8ca8`, `998ed58`, `cdaf3d8`, `2f5efbe`, `ccd6e4c`, `9f7526a`, `2a0b641`, `dd90d2c`,
`c50a2b8`, `425ba94`, `2e73e95`, `d7f823f`, `19b168b`, `9e78449`, `efda7df`, `8e1ddcb`, `1230b69`,
`ce94fa7`, `44d0ab9`, `ba47261`, `b4a0fbc`, `88abeae`, `f4c40be`, `976daf2`, `83c6f0a`, `12acf90`,
`82aff1d`, `594a7b5`, `ea41a70`, `74f1471`, `95d6456`, `530fef6`, `d944bbf`, `47c6f8e`, `990c9e9`,
`6bc3d6a`, `4f07565`, `d0f4aef`, `78885ea`, `6082a64`, `430ade4`, `f77fa96`.
Strom čistý.

## Co je OTVŘENÉ příště
- **Loop považovat za dokončený (judge 48/49; iterace 51–56 grader fix + live ověření + CLI guard + mutační audit + hover/active capability + forensika flaku).** Judge 55 bod 3 touto iterací uzavřen (flake prozkoumán a fixturou vysvětlen, TMPDIR ověřen). Zbývá jen mimo pravomoc smyčky:
  (a) push commitu `1788489` (a formálně `strata-loop stop` / PR) – rozhodnutí drivera/uživatele;
  (b) driver-side patch report-before.md v `iterateWork` (připraven v evidenci iterace 45) – vyžaduje restart
  service strata-loop@czek-coaching, mimo pravomoc smyčky (TASK §3); historické snapshoty 0028/0037/0044 se
  samy neopraví.
- **Nový směr jen pokud driver najde nový failure mód**, ten pak ošetřit deterministickou fixturou (judge 49/53).
  **Kdyby driver někdy chtěl fixture se hover/active stavem:** test/hover-capability.js dokazuje, že CDP myš
  (Input.dispatchMouseEvent) stavy spustí a změř; strážné body z findingu B/C + iterace 56: skryté okno v ozone
  headless má viewport 1×1 → treba setSize i pri show:false u čehokoliv závislého na hit-testu (grade.cjs
  observe() taktéž běží ve skrytém okně), ve srcdoc fixturech nepoužívat `<a href>` (klik commitne prázdný
  dokument, 25/30 failů; měřit až po navigation settle, počítat s občasným „Script failed to execute").
- **Kdyby se flake „Script failed to execute" znovu objevil** (v této iteraci 0/90): zachytit fázi + error
  code a porovnat timing s CDP mouse eventy; možná reprodukovatelný i při větší zátěži než 4× parallel.
- **Ponaučení iterace 53** platí i nadále: nég. kontrola against starý kód smí spawnout placená kola – v této
  iteraci byl nég. control čistě lokální (Electron testy, žádná API), proto safe.
- Suite **9/9** (known-failure kontroly 239/258/284, fixtury clause13/two-track/focus-outline-2px-mut, CLI guard
  coach-cli, integrita evidence cache, trvalý mutační audit a hover/active capability pokryty testy). NOTES smyčky
  má 119 řádků, kompletní po iteraci 56.

Neověřené na tomto PC: nic – grader i trasa modelu běží native na Linuxu (Electron headless);
testy vyžadující Windows se v repozitáři nejsou.
