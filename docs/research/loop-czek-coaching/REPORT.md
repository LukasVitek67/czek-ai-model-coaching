# Průběžná zpráva – smyčka czek-ai model coaching (iterace 51)

## Co se v této iteraci změnilo (iterace 51)
1. **Objeven a opraven nový failure mód – na straně GRADERU, ne modelu: slepá skřína assertion `focusOutline`.**
   - **Mutační audita** (8 single-line mutací round-334.css + 2 kontroly, starý grader → nový): m1 cap 1120→1100 = 121/130, m2 hero tracks 2→1 = 124/130, m3 hero gap = 124/130, m4 hero padding = 124/130, m5 project gap = 121/130, m6 aspect-ratio = 120/130, m7 card bg = 120/130 – vše detekováno. Ale **m8 focus outline 3px→2px dával PRED 130/130** – benchmark nedokázal rozeznat špatnou outline.
   - **Root cause:** programový `$('a').focus()` v Electron 43 headless nespustí `:focus-visible` (`matches(':focus-visible') === false`, overeno probe fvt-test.cjs incl. `focus({focusVisible:true})`), takže computed outline = UA focus ring a assertion porovnávala UA ring se sebou; autorské pravidlo se nikdy nenasmerovalo.
   - **Oprava v grade.cjs:** Electron větev `observe()` je nyní třífázová – (1) executeJavaScript (iframe+CSS+markup), (2) CDP `debugger attach('1.3')` + `Input.dispatchKeyEvent` Tab (rawKeyDown+keyUp, vk 9) = reálná klávesnice → keyboard modalita, `:focus-visible` souhlasí, (3) executeJavaScript focus() + měření 11 pozorovacích klíčů. Probe fvt-test2.cjs: po Tab keydown/keyup `matchesFV === true`, měří se autorské pravidlo.
2. **Měření po opravě (evidence `iteration-51-focus-outline-blindspot.txt`, 66 řádků):**
   - m8 mutace 3px→2px: **120/130, 10× focusOutline** (expected "3px" actual "2px", šířky 320,587,588,589,887,888,889,1167,1168,1510); t2 (pryc `a:focus-visible` rule): 120/130 (actual "1px"); t3 (unconditional 5px): 120/130 beze změny (dřív taky detekováno).
   - **Žádná regrese:** round-334 (normal) 130/130 beze změny (gradeOutputHash baseline `6426ea60…` platí); 7 preset-best kol (307/334/279/278/283/327/333) vsech 7× 130/130; known-fail kontroly beze změny – 239 = 129/130 (jen pageOverflow@320), 258 = 120/130 (10× featureColor), 284 = 121/130; fixtury clause13 + two-track 130/130; codex rekonstrukce 7/7 presetů 130/130.
   - **publicRows 7/7 presetů bajtově identické** se starou evidenci (diff potvrzen: mění se jen `fixtureHash` `f0d62ef0…` → `6c051481…` a `fetchedAt`) – focusOutline zůstává 3px na všech 3 viditelných šířkách, tréninkový cyklus pro model pozmeněn není.
   - **Suite 6/6 exit 0:** smoke (250 rec, coverage 7/7, known-fail 129/120/121, fixtury 130/130 + nová focusOutline kontrola), smoke-negative 3/3, grader-fallback, css-validation (2/2 glitchi, 0 FP), evidence-cache (7/7 hash == sha256(grade.cjs) s novým hashem), prompt-hygiene (7/7).
3. **Nová deterministická kontrola:** fixture `test/fixtures/focus-outline-2px-mut.css` (round-334.css s 3px→2px na řádku 36); smoke.js očekává přesně 120/130 se 10× focusOutline; smoke-negative stub pro tento fixture přidán (scénáře 1/2/3 stagnují).
4. **Stav:** commit `100790d` (`fix(grader): make focusOutline assertion discriminating via CDP Tab key focus`, 12 souborů, +226/−42) na `loop/czek-coaching`, strom čistý, **1 unpushed commit** (push dělá driver). Worker iterace 51 stihl commit + NOTES + evidenci, vyčerpal čas před reportem – tento report ho doplňuje. BEST.md smyčky touto iterací upraven nebyl. **Důsledek: benchmark je teď přísnější** (focusOutline je reálná assertion), ale žádná stávající successful submission ani known-fail kontrola na skóre nezměnily.

## Historie (předchozí iterace)
- **Iterace 50:** regresní brána před formálním uzavřením (judge 49: žádné další verificarční iterace) – suite 6/6 exit 0, čísla identická s iterací 49; ověřeno 0 unpushed commitů před iterací (driver megapushnul `853b2a3` == origin); commit `4c64e82`.
- **Iterace 49:** konvence `gradeOutputHash` v coach.mjs (sha256 verbatim řádku grádu do každého round recordu); determinismus 3/3 bajtově identický (`6426ea60…`), backfill round-334, negative tampered → exit 1, suite 6/6 (1869eb6). Erratum iterace 48 („25 runů" bez záznamu).
- **Iterace 48 (REJECTED, commit zahozen):** opakovatelnost grádu – determinismus doložen, ale headline „25 runů" bez záznamu → erratum v iteraci 49.
- **Iterace 47:** ověření živého pipeline po 15 refaktorech – kolo 334 (normal, v10, t=0.2) = 130/130 perfect, stop/1 pokus/0 retry; suite 6/6 (55b34f2).
- **Iterace 46:** ověření nápravy report-before.md – 0045/report-before.md bajtově == 0044/report.md (sha 6550678a…) → agent-side pravidlo FUNKCNI; pokazené jen 0028/0037/0044 (6,7 %); suite 6/6 (92a2bd8).
- **Iterace 45:** forensika report-before.md – root cause 3 pokazených snapshotů, driver patch navržen v evidenci (e5a8ca8).
- **Iterace 44/43:** test/prompt-hygiene.js (negative control → exit 1, revert → exit 0; 998ed58, cdaf3d8).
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
| **51 (tato iterace)** | **grader fix: focusOutline slepá skřína (bez živých kol)** | **v10 (pravidla bez změny)** | **–** | **m8 mutace před 130/130 → po 120/130 (10× focusOutline); round-334 130/130; 7 best kol 130/130; known-fail 129/120/121 beze změny; publicRows 7/7 bajtově identické; codex 7/7; suite 6/6; fixtureHash `6c051481…`; skóre se nemění (uzavřeno 130/130)** |

## Commits
`100790d` (`fix(grader): make focusOutline assertion discriminating via CDP Tab key focus`) na `loop/czek-coaching`
– lokální, push dělá driver (1 unpushed); dříve `4c64e82`, `853b2a3`, `1869eb6`, `a4ab67a`, `55b34f2`,
`92a2bd8`, `e5a8ca8`, `998ed58`, `cdaf3d8`, `2f5efbe`, `ccd6e4c`, `9f7526a`, `2a0b641`, `dd90d2c`,
`c50a2b8`, `425ba94`, `2e73e95`, `d7f823f`, `19b168b`, `9e78449`, `efda7df`, `8e1ddcb`, `1230b69`,
`ce94fa7`, `44d0ab9`, `ba47261`, `b4a0fbc`, `88abeae`, `f4c40be`, `976daf2`, `83c6f0a`, `12acf90`,
`82aff1d`, `594a7b5`, `ea41a70`, `74f1471`, `95d6456`, `530fef6`, `d944bbf`, `47c6f8e`, `990c9e9`,
`6bc3d6a`, `4f07565`, `d0f4aef`, `78885ea`, `6082a64`, `430ade4`, `f77fa96`.
Strom čistý.

## Co je OTVŘENÉ příště
- **Loop považovat za dokončený (judge 48/49; iterace 51 grader fix, ne nový sampling).** Zbývá jen mimo pravomoc smyčky:
  (a) `strata-loop stop` / PR – rozhodnutí drivera/uživatele; commit `100790d` je unpushed, push dělá driver;
  (b) driver-side patch report-before.md v `iterateWork` (připraven v evidenci iterace 45) – vyžaduje restart
  service strata-loop@czek-coaching, mimo pravomoc smyčky (TASK §3); historické snapshoty 0028/0037/0044 se
  samy neopraví.
- **Benchmark je od iterace 51 přísnější** (focusOutline je reálná assertion přes CDP Tab). Nový směr jen pokud
  driver najde nový failure mód, ten pak ošetřit deterministickým fixturem (judge 49). Pattern z iterace 51:
  assertion na focus-stavy musí posílat reálnou klávesnici přes CDP `Input.dispatchKeyEvent`, jinak se porovnává
  UA ring se sebou.
- Suite 6/6, known-failure kontroly 239/258/284, fixtury clause13/two-track/**focus-outline-2px-mut** a integrita
  evidence cache zůstávají trvale pokryté testy. NOTES smyčky má 119/120 řádků – další iterace už bude potřebovat
  kompresi starších bloků.

Neověřené na tomto PC: nic – grader i trasa modelu běží native na Linuxu (Electron headless);
testy vyžadující Windows se v repozitáři nejsou.
