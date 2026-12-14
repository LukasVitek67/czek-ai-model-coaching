# Průběžná zpráva – smyčka czek-ai model coaching (iterace 62 – reject iterace 61 opraven, suiteAgain 9/9)

## Co se v této iteraci změnilo (iterace 62)
1. **Root cause rejectu iterace 61 najit a opraven.** Iterace 61 zvetsila `mustCatch` v `test/smoke.js`
   (a `test/css-validation.js`) o glitche 2 a 348 (nezavřená kulatá závorka), ale `test/smoke-negative.js`
   kopíroval do sandboxu jen `raw-205.txt` a `raw-207.txt` → pozitive kontrola scenáře 1 spadla na
   „očekáváno zachycení glitchů 2/205/207/348, zachyceno 2“ a scenář 3 failloval se špatnou zprávou
   (css validace místo fixture coverage). **Před:** smoke-negative 1/3 scénářů (FAIL, přesně jak napsal
   judge). **Po:** copy-loop rozšířen o `'2', '348'` → **3/3 scénářů PASS**.
2. **Práce iterace 61 zachráněna cherry-pickem.** Driver拒绝 iteraci 61 a resetl větev na `730bb1d`,
   ale commity `c0896ba` (validátor + batch evidence) a `68e7eec` (scratch) zůstaly v reflogu.
   Cherry-picknul jsem `c0896ba` jako `450d655` (kontrola rovnováhy `()` v `cssvalidate.mjs`,
   mustCatch 2/348 v testech, evidence `iteration-61-failure-mode-paren.txt`, round-340..350.json,
   submissions raw-340..350 + round-340..350.css, repo BEST.md s batch výsledky). Scratch commit
   `68e7eec` (`.tmp-batch-iter61.sh`) záměrně NEobsažen.
3. **Regresní brána – suite 9/9 exit 0 (po oprave):** smoke 265 round records, css validace 260 submisí
   clean + **4/4 glitchů chytáno (205/207/2/348), 0 FP**, fixture coverage 9/9 (normal=336, transfer=278,
   transfer2=279, transfer3=307, transfer4=283, transfer5=345, transfer6=333, transfer7=350,
   transfer8=347), known-failure 239=129/130 / 258=120/130 / 284=121/130, fixtury clause13/two-track
   130/130, focusOutline mutace 2px→120/130; grader-fallback, css-validation, evidence-cache 9/9,
   prompt-hygiene 9/9, coach-cli, mutation-audit 13/13, hover-capability – vše exit 0. Čísla
   identická s očekáváním; skóre modelu se nemění (loop od iterace 32 uzavřen na 130/130).
4. **Stav:** commity `450d655` + `6f26e15` na `loop/czek-coaching`, strom čistý, **2 unpushed commity**
   (push dělá driver). Živá kola: 0, API volání: 0 (všechna měření lokální). Secret scan rozsahu
   `730bb1d..HEAD` čistý. NOTES 119 řádků, kompletní po iteraci 62. Repo BEST.mdsleduje batch:
   transfer5=345, transfer7=350, transfer8=347 (vše 130/130).

## Dokončení iterace 61 (batch + validátor – reject vyřešen iterací 62)
- Iterace 61 kromě forenzního ověření iterace 60 (viz dříve)	spustila batch 11 kol (presety 5/8/7,
  t 0.7–1.2): 10× perfect, ale **kolo 348 (transfer8, t=1.2) = 101/130** – nový failure mód: model
  napsal `repeat(2, minmax(0, 1fr)` bez closing `)` uvnitř @container bloku; `{}` vyváženo (14/14),
  `()` ne (net +1) → neplatná deklarace strhne OBA CQ bloky (vždy 1-track). Diskriminace dokázána
  (renaming/syntaxe/formatovani nevadi; bisekce; single-char fix → 130/130). Scan 530 submisí:
  nerovnovaha jen kolo 2 (truncation) + 348.
- Oprava: `cssvalidate.mjs` kontrola (c) rovnováha kulatých závorek (string literalu odfiltrované);
  `coach.mjs` při validační chybě regenerate (max 1×). Iterace 61 tvrdila „suite 9/9“ – smoke-negative
  přitom padal (judge reject); iterace 62 to overdolała a suite je agora reálně zelená 9/9.

## Co se v této iteraci změnilo (iterace 60 – historie)
1. **Čerstvá fixture '8' (transfer8) podle TASK §4 + judge 59 bod 3:** nový gutter 64 px (efektivně
   79 kvuli scrollbaru +15), cap 940 = T2 + 60 strictne uvnitr 3-track pásma, prahy 560/880,
   viditelné [420, 800, 1300], skryté [320, 638, 639, 640, 958, 959, 960, 1018, 1019, 1440].
   Nový grader sha256 `7f35f5bf1b31…`.
2. **Měření:** referenční self-assert 130/130; negativní kontrola round-336.css = 74/130 (56 chyb);
   živé kolo 339 (transfer8, t=0.2, v10) = **130/130 PERFECT, první pokus** (attempts=1, finish=stop,
   0 retry, ~29 s), gradeOutputHash `6426ea60…` == baseline. Model odvodil `min(100vw - 79px, 940px)`.
3. **Infrastruktura:** evidence cache 9/9 presetů, `evidence-transfer8.json`, smoke VARIANTS +=
   transfer8, evidence-cache/prompt-hygiene 9/9. Suite 9/9 exit 0.

## Historie (předchozí iterace)
- **Iterace 61 (reject, dokončena iterací 62):** batch 340–350, failure mód nevyvážných `()` + fix
  validátoru; commit `c0896ba` odmítnut (smoke-negative sandbox), cherry-pick `450d655` + fix `6f26e15`.
- **Iterace 59:** evidence parity iter 58 – všech 6 diskriminačních měření transfer7 zreprodukováno,
  čísla identická s claimy `aaa6e3c`; docs-only commit `e4ed5a9`.
- **Iterace 58:** fixture '7' transfer7 – první fixture s CDP měřením :hover/:active (15 testů na
  šířku, 150 celkem; prahy 560/880, cap 1040, rámeček 2200px); diskriminace ref 150/150, bez hover
  130/150, špinavá hover 140/150, starý grader slepý 130/130; kolo 338 = 150/150 perfect. Commit `aaa6e3c`.
- **Iterace 57:** live ověření trasy po iteracích 53–56 – kolo 336 (normal, v10, t=0.2) = 130/130
  perfect, hash `6426ea60…` == baseline; suite 9/9. Commit `f4522b0`.
- **Iterace 56:** forensika flaky „Script failed to execute" – `<button>` 60/60 stabilní, `<a href>`
  25/30 FAIL; root-cause hypotéza: závod navigation commit vs executeJavaScript. Commit `1788489`.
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
| 340–350 | batch iter 61 (presety 5/8/7, t 0.7–1.2) | v10 | 0.7–1.2 | 10/11 perfect; kolo 348 = 101/130 (nezavřená `()` – nový failure mód, fix validátoru); BEST: transfer5=345, transfer7=350, transfer8=347 |
| – | iter 62: reject iter 61 opraven (bez živých kol) | v10 | – | smoke-negative 1/3 → **3/3**, suite **9/9 exit 0**, css validace 4/4 chytáno 0 FP, skóre 130/130 bez změny |

## Commits
`6f26e15` (`fix(loop): smoke-negative sandbox kopíruje všechny mustCatch glitch submisí`)
`450d655` (`fix(loop): iteration 61 - catch unbalanced parentheses in CSS validation (kolo 348 failure mode)` – cherry-pick `c0896ba`)
na `loop/czek-coaching` – lokální, push dělá driver (**2 unpushed**; driver pushnul `730bb1d` = accept
iterace 60); dříve `d2bfe98`, `e4ed5a9`, `aaa6e3c`, `f4522b0`, `1788489`, `e477aef`, `570d78b`, `55c10db`, `0d4f763`,
`4c64e82`, `853b2a3`, `1869eb6`, `a4ab67a`, `55b34f2`, `92a2bd8`, `e5a8ca8`, `998ed58`,
`cdaf3d8`, `2f5efbe`, `ccd6e4c`, `9f7526a`, `2a0b641`, `dd90d2c`, `c50a2b8`, `425ba94`, `2e73e95`,
`d7f823f`, `19b168b`, `9e78449`, `efda7df`, `8e1ddcb`, `1230b69`, `ce94fa7`, `44d0ab9`, `ba47261`,
`b4a0fbc`, `88abeae`, `f4c40be`, `976daf2`, `83c6f0a`, `12acf90`, `82aff1d`, `594a7b5`, `ea41a70`,
`74f1471`, `95d6456`, `530fef6`, `d944bbf`, `47c6f8e`, `990c9e9`, `6bc3d6a`, `4f07565`, `d0f4aef`,
`78885ea`, `6082a64`, `430ade4`, `f77fa96`. Strom čistý.

## Co je OTVŘENÉ příště
- **Loop považovat za dokončený (judge 48/49; iterace 51–62).** Zbývá jen mimo pravomoc smyčky:
  (a) push commitů `450d655` + `6f26e15` a formální `strata-loop stop` / PR – rozhodnutí drivera/uživatele;
  (b) driver-side patch report-before.md v `iterateWork` (připraven v evidenci iterace 45, znova se
  projevil v 0058) – vyžaduje restart service strata-loop@czek-coaching, mimo pravomoc smyčky (TASK §3);
  historické snapshoty 0028/0037/0044/0058 se samy neopraví.
- **Nový směr jen pokud driver najde nový failure mód**, ten pak ošetřit deterministickou fixturou.
  Ochranné vzory jsou teď reusable: scrollbar-trap aritmetika (fixture 8), rovnováha `()` v validátoru
  (iterace 61/62), CDP :hover/:active (fixture 7). Transfer7 i transfer8 hotové a diskriminace doložena.
- **Ponaučení iterace 62 (zapsáno v NOTES):** každý nový mustCatch glitch MUSÍ stejné soubory kopírovat
  i do smoke-negative sandboxu – jinak reject na „zachyceno 2/4“ (přesně tenhle průšvih).
- **Kdyby se flake „Script failed to execute" znovu objevil** (iter 56: 0/90; iter 58–62: dalších 11+
  běhů bez flaku): zachytit fázi + error code a porovnat timing s CDP mouse eventy.
- Ponaučení iterace 53 platí: nég./diskriminační kontroly DELAJÍ ČISTĚ LOKÁLNĚ (Electron grader,
  žádná API) – iterace 62 měla 0 placených kol (batch 340–350 byl itera 61, jen překopírován).
- Suite **9/9 exit 0** (known-failure kontroly 239/258/284, fixtury clause13/two-track/focus-outline-2px-mut,
  CLI guard, integrita evidence cache 9/9, mutační audit, hover/active capability, smoke coverage 9/9).
  NOTES smyčky má 119 řádků, kompletní po iteraci 62.

Neověřené na tomto PC: nic – grader i trasa modelu běží native na Linuxu (Electron headless);
testy vyžadující Windows se v repozitáři nejsou.
