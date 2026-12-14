# Průběžná zpráva – smyčka czek-ai model coaching (iterace 37)

## Co se v této iteraci změnilo (iterace 37)
1. **Evidence parity pro iteraci 36 (focus judge 36, bod 2):** nový
   `docs/research/loop-czek-coaching/iteration-36-smoke-validation.txt` – iterace 36 nestihla
   zapsat verbatim výstup smoke (parity s iterací 35 chyběla). Soubor vznikl **re-runem
   `node test/smoke.js` na commitu `bcb7552`** (obsahuje commit iterace 36 `8e1ddcb`):
   - smoke PASS: 249 round records, css validace **245 submisí clean, glitche 2/2 zachyceny, 0 FP**,
     fixture coverage **7/7** (normal=277 transfer=278 transfer2=279 transfer3=307 transfer4=283
     transfer5=327 transfer6=333), known-failures **239 (129/130 pageOverflow@320), 258 (120/130
     10x featureColor), 284 (121/130 chybí 2-track stav)** reprodukovány, clause13 fixture 130/130,
     two-track fixture 130/130.
   - `node test/smoke-negative.js` PASS 3/3 scénářů.
   - Navíc v iteraci 37 ověřeno: `fixtureHash` v `evidence-transfer6.json`
     (`a83c2b5ae04f…`) se rovná `sha256` stávajícího `grade.cjs` → evidence je synchronní s kódem.
   - Kola 328–333 přímo z round JSON: všechna transfer6, 130/130, finish=stop, attempts=1,
     validationRetries=0, errorCount=0, pravidla v10 (t=0.7 ×4, t=0.2 ×2) – tvrzení iterace 36
     potvrzena nezávislým během.
2. **Bez změny kódu pravidel ani benchmarku** – čistě měřicí/evidence iterace. Skóre se nemění
   (loop je formálně uzavřen od iterace 32); přínos je verifikovatelnost: reviewer má v docs/research
   verbatim čísla iterace 36 bez spouštění Electrona (results/ je v .gitignore).
3. **Stav worktree:** commit `efda7df` (`docs(loop): add iteration-36 smoke validation evidence for
   reviewers`) na `loop/czek-coaching`, strom čistý (1 commit před origin, push dělá driver).
   Diff bez klíčů (jen textový evidence soubor; skenováno).
4. **NOTES.md** sloučen do iterace 36–37 (118 řádků, pod limitem 120).

## Co se změnilo v iteraci 36 (předchozí report)
1. **Nový fixture „6" transfer6 (focus judge 35, bod 1 – nový těžký preset místo dalšího vzorkování):**
   cap splývá přesně s druhým prahem (`cap == T2 == 880` v container prostoru, prahy 620/880, gutter
   56+15=71). Přechod 2→3 tracků tak nastává přesně na hraně capu: viewport 950 (container 879) jsou
   ještě 2 traky, 951 (container 880 = cap = T2) už 3 traky. Skryté šířky
   `[320, 690, 691, 692, 950, 951, 952, 990, 1200, 1440]` stříhají hrany T1 i hranu capu a pokrývají
   cap oblast; veřejné vzorky `[420, 800, 1300]` ukazují všech 3 stavů a desktop vzorek leží přesně
   na capu (mainWidth 880 = cap), takže cap jde z pozorování odvodit. Evidence:
   `docs/research/loop-czek-coaching/evidence-transfer6.json` (fixtureHash a83c2b5a…).
2. **Měření na transfer6:** reference 130/130 (assert v graderu) + codex baseline 130/130; subsequently
   6 live kol s pravidlem v10 (kola 328–333, t=0.7 ×4, t=0.2 ×2) = **6/6 perfect, průměr 130,00**,
   vše finish=stop, attempts=1, validationRetries=0, 0 chyb (ověřeno přímo z round JSON 328–333).
   **Žádný nový failure mód na této geometrii** – model odvodil `100vw - 71px`, cap 880, prahy
   620/880 i overflow-wrap i na hraně cap == T2.
3. **Kód:** `grade.cjs` (varianta 6: prahy/viditelné/skryté šířky + codex rekonstrukce 1120→880,
   540→620, 840→880, barvy), `coach.mjs` (preset + prahy varianty 6), `test/smoke.js` (coverage
   7/7, transfer6 kryt perfect submisí 328–333), `test/smoke-negative.js` (+transfer6 stub), repo
   `BEST.md` (sekce preset: transfer6 – nejlepší CSS kolo 333, 130/130, neupravená odpověď modelu).
4. **Testy:** `node test/smoke.js` PASS – 249 round records, coverage **7/7**, validace 245 submisí
   clean, glitche 2/2 zachyceny, 0 FP; known-failures 239 (129/130), 258 (120/130), 284 (121/130)
   reprodukovány, clause13 fixture 130/130, two-track fixture 130/130; `node test/smoke-negative.js`
   PASS 3/3.
5. **Stav worktree:** commit `8e1ddcb` (`test(loop): add transfer6 fixture (cap == T2 edge geometry)
   - 6/6 perfect live rounds, smoke coverage 7/7`) na `loop/czek-coaching`; žádná změna skriptů
   pravidel ani benchmarku – jen fixture + testy + evidence.

## Co se změnilo v iteraci 35
1. **Deterministický fixture reprodukcce módu kola 284 jako aktivní test (focus judge 34, bod 2):**
   nový `test/fixtures/round-284-two-track-fix.css` = `submissions/round-284.css` + jediný diff – přidán
   chybějící střední 2-track stav `.projects { grid-template-columns: repeat(2, minmax(0, 1fr)); }`
   do existující query `@container page (min-width: 770px)` (gap zůstává bazový 16px, featured
   v 2-track stavu zůstává v jednom traku). Tím je mechanismus glitche módu 284 dokázán aktivně,
   stejný pattern jako clause13 fixture pro barevný mód (iterace 29):
   - **Před:** `submissions/round-284.css` → **121/130** (9 chyb: projectTracks/featureWidth/cardWidth na 841/842/852) – pasivní known-failure kontrola.
   - **Po:** `test/fixtures/round-284-two-track-fix.css` → **130/130** (0 chyb).
2. **Integrace do `test/smoke.js`:** known-failure blok kola 284 nyní po pasivní kontrole 121/130
   přegrádovává fixture a vyžaduje 130/130; výstup smoke nově hlásí „two-track fixture 130/130".
3. **Evidence pro reviewery (focus judge 34, bod 3):** nový
   `docs/research/loop-czek-coaching/iteration-35-smoke-validation.txt` s verbatim výstupem smoke,
   known-failure skóre 239/258/284, statistikou validace (239 submisí clean, glitche 2/2 zachyceny,
   0 FP), fixture coverage 6/6 a měřením fixture 121 → 130 – protože `results/` je v `.gitignore`,
   má reviewer tak co ověřit bez spouštění Electrona.
4. **Testy:** `node test/smoke.js` PASS – 243 round records, coverage 6/6, known-failures 239/258/284
   reprodukovány, clause13 fixture 130/130, two-track fixture 130/130;
   `node test/smoke-negative.js` PASS 3/3.
5. **Stav worktree:** commit `1230b69` na `loop/czek-coaching`, strom čistý; žádné klíče v diffu;
   žádná změna skriptů pravidel ani benchmarku – jen test + evidence.

## Co se změnilo v iteraci 34
1. **Zhuštění odhadu glitch rate na transfer5 (focus judge 33, bod 2):** 20 čerstvých kol s výchozím
   pravidlem v10 při t=0.7 (kola 308–327) – všechna 130/130, průměr **130,00**, vše finish=stop,
   attempts=1, validationRetries=0. Žádná rekurence 2-track glitche ani žádný jiný miss.
2. **Statistika:** před v10 transfer5 12/12 perfect (horní mez miss rate ≈ 25 %); po **32/32 perfect**
   (t=0.7 26/26, t=0.2 3/3, t=1.2 3/3), horní mez ≈ **9,4 %** (3/32). Srovnání s v9 (1 miss/10):
   data mírně prospívají v10, ale glitch je stochastický, takže to není důkaz kauzality.
3. Commity `ce94fa7`, `44d0ab9` (docs); smoke 243 rekordů OK.

## Čísla před → po (130 testů, skryté šířky, grader v Chromium/Electron headless)
| kolo | preset | pravidla | teplota | skóre |
|------|---|---|---|---|
| 98–104 | transfer3 | baseline/v1 | 0.2/0.7 | baseline průměr 104; v1 122,25 (3/4) |
| 105–111 | transfer3 | v2 (+100vw) | 0.2 | 6/7 perfect, průměr 128,71 |
| 112–129 | transfer3 | v4 (+2-track stav, +minmax(0,1fr)) | 0.2/0.7 | 18/18 perfect, průměr 130,00 |
| 4/97/134–136 | transfer | baseline | 0.2 | průměr 108,8 (1/5) |
| 137–147 | transfer | v4 | 0.2/0.7 | 127,5 (7/8) / 124,0 (1/3) |
| 148–167 | transfer | v5 | 0.2/0.7 | **20/20 perfect, průměr 130,00** |
| 168–170 | transfer3 | v5 | 0.2 | 3/3 perfect (regrese 0) |
| 171–181 | normal | v5 (vestavěné) | 0.2/0.7 | 5/7 perfect, průměr 127,0 |
| 175–184 | transfer2 | v5 (vestavěné) | 0.2/0.7 | 7/7 perfect, průměr 130,00 |
| 185–197 | transfer/normal | v6 | 0.2/0.7 | 3/3 / 8/10 perfect, průměr 122,2 |
| 198–215 | normal/transfer/transfer3 | v7 | 0.2/0.7 | 16/18 perfect (2 model glitchi: 73, 77) |
| 216–229 | normal | v7 (vestavěné výchozí) | 0.2/0.7 | 14/14 perfect, průměr 130,00 |
| 230–244 | transfer/transfer3 | v7 | 0.2/0.7 | 14/15 perfect, průměr 129,93 |
| 245–246 | normal/transfer3 | v7 + validátor CSS | 0.2 | 2/2 perfect; validace 2/2 glitchů, 0 FP/159 raw |
| 247 | normal | v7 + grader fallback/retry | 0.2 | 130/130; grader-fallback test 3/3 |
| 26 | transfer2 + transfer3 | v7 | 0.7 | 9/9 perfect, průměr 130,00 |
| 27 | transfer3 ×6 + normal + transfer | v8 | 0.2/0.7 | 7/8 perfect; 0× pageOverflow (cíl) |
| 28 | transfer3 ×5 + normal ×3 + transfer ×2 | v9 | 0.2/0.7 | 10/10 perfect; klauzole (13) přidána |
| 29 | transfer3/normal/transfer/transfer2 | v9 | 0.2/0.7 | 5/5 perfect; barevný mód dokázán fixturem |
| 30 | transfer4 (nový – úzké pásmo 700/780) | v9 | 0.2/0.7/1.0/1.2 | 4/4 perfect; žádný nový failure mód |
| 31 | transfer5 (nový – 12px pásmo 770/782 + cap 800) | v9 | 0.2/0.7/1.2 | 3/4 perfect (1× 121 – známý 2-track mód) |
| 32 | transfer5 (repetition – glitch rate) | v9 | 0.2/0.7/1.2 | 6/6 perfect; transfer5 9/10 → loop formálně uzavřen |
| 33 | transfer5 + transfer3 (regrese) | v10 (+14) | 0.2/0.7/1.2 | transfer5 12/12 perfect, průměr 130,00 (před: v9 9/10); transfer3 2/2; transfer5 celkem 21/22 |
| 34 | transfer5 (repetition – glitch rate) | v10 | 0.7 | 20/20 perfect, průměr 130,00; v10 transfer5 celkem 32/32, horní mez miss rate ~9,4 % |
| 35 | transfer5 – deterministický fixture módu 284 | v10 (beze změny) | – | fixture 121 → 130/130; aktivní kontrola v smoke; evidence pro reviewery |
| 36 | transfer6 (nový – cap == T2 == 880, hrana capu = přechod 2→3) | v10 | 0.7 ×4, 0.2 ×2 | reference + codex 130/130; 6/6 live perfect, průměr 130,00; smoke coverage 7/7, 249 rec |
| **37 (tato iterace)** | **transfer6 – evidence parity (bez změny pravidel)** | **v10 (beze změny)** | – | **re-run smoke na bcb7552 PASS: 249 rec, 7/7, 245 clean/2-2/0 FP, known-failures 239/258/284, fixtury 130/130, negative 3/3; fixtureHash == sha256(grade.cjs)** |

## Commits
`efda7df` (docs(loop): add iteration-36 smoke validation evidence for reviewers) na
`loop/czek-coaching` – lokální, push dělá driver; dříve `8e1ddcb`, `1230b69`, `ce94fa7`, `44d0ab9`,
`ba47261`, `b4a0fbc`, `88abeae`, `f4c40be`, `976daf2`, `b87d20e`, `83c6f0a`, `12acf90`, `82aff1d`,
`594a7b5`, `ea41a70`, `74f1471` (accepted, na origin přes `22d70f5`), `95d6456`, `785bbe7`,
`1ea7a08`, `530fef6`, `7f839e7`, `b58dba0`, `d92bbb8`, `d944bbf`, `47c6f8e`, `990c9e9`, `6bc3d6a`,
`4f07565`, `d0f4aef`, `78885ea`, `6082a64`, `430ade4`, `f77fa96`. Strom čistý.

## Co je OTVŘENÉ příště
- Loop zůstává formálně uzavřen (iterace 32); judge 36 bod 2 (evidence parity) je touto iterací
  splněn – chybějící `iteration-36-smoke-validation.txt` existuje a obsahuje re-runem ověřená
  čísla. Prostor edge geometrií je pokryt (transfer4 úzké pásmo, transfer5 12px pásmo,
  transfer6 cap == T2), další novely (preset 7+) mají mizivou přidanou hodnotu.
- zbývá jen: (a) formální ukončení (`strata-loop stop czek-coaching` – decision drivera/uživatele),
  nebo (b) root-cause nového živého glitche, pokud driver najde jiný mód; další vzorkování
  transfer5/transfer6 nedoporucuji (řekl i judge 36).
- Known-failure kontroly 239/258/284 a fixtury clause13 + two-track zůstávají v smoke.

Neověřené na tomto PC: nic – grader i trasa modelu běží native na Linuxu (Electron headless);
testy vyžadující Windows se v repozitáři nejsou.
