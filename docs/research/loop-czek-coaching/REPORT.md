# Průběžná zpráva – smyčka czek-ai model coaching (iterace 31)

## Co se v této iteraci změnilo (iterace 31)
1. **Extrémní novelty fixture `transfer5` (varianta `5`, dle judge feedbacku iterace 30):**
   - Velmi úzké 2-track pásmo: prahy **770/782** v container prostoru (šířka pásma jen **12 px**),
     gutter 71 px → hrany pásma ve viewport **841/853**; **cap 800** leží teprve 18 px nad druhým
     prahem (hrana capu ve viewport **871**). Skryté šířky hustě střídnou obě hrany pásma i hranu capu.
   - Veřejné vzorky `[790, 845, 1300]` pokrývají všechny tři stavy (evidence transfer5):
     790 → mainWidth 719 (1 track), 845 → 774 (2 tracky, uvnitř pásma), 1300 → 800 (cap, 3 tracky).
   - **Sanity:** reference i codex rekonstrukce grádují na nové fixture **130/130**.
2. **Měření – 4 live kola s v9 na transfer5 (kola 284–287):**
   - **284 (t=0.7): 121/130 – první živý glitch na této fixture.** Chybí střední 2-track stav
     `.projects` – query na 770 px stylovala jen `.hero` a `.projects` přeskočila z 1 na 3 tracky;
     na šířkách 841/842/852 (container 770/771/781, uvnitř pásma) tak zustal 1 track → **9 chyb**
     (projectTracks/featureWidth/cardWidth × 3 šířky), kategorie layout. Jde o **známý mód z kol
     145/146, který pravidlo (6) coveruje** – glitch je stochastický (1× ze 4 vzorků).
   - **285 (t=0.2), 286 (t=0.7), 287 (t=1.2): všechna 130/130**, vše finish=stop, attempts=1,
     validationRetries=0. Průměr iterace **127,75**; v9 live celkem **22/23 perfect** (předtím 19/19).
3. **Testy:** fixture coverage ve `test/smoke.js` rozšířena na **6/6** (transfer5=287); přidána
   known-failure regresní kontrola kola 284 (očekává přesně 121/130, 9 chyb na 841/842/852);
   negative test **3/3** (+stub round-284 v `test/smoke-negative.js`, perfect submise presetu 25).
4. **Stav worktree:** commit `f4c40be` (`feat(loop): add transfer5 fixture (12px band 770/782 + cap 800)
   + rounds 284-287`) na `loop/czek-coaching`, strom čistý, **1 commit před origin** (push dělá driver;
   driver stav: iterace 30 accepted → v29, wins 29/losses 1). Worker iterace 31 nestihl napsat report –
   `iterations/0031` je prázdná a `docs/research/loop-czek-coaching/REPORT.md` je ještě z iterace 30;
   tento report ji doplňuje. NOTES.md 120 řádků, iterace 31 zapsána.

## Co se změnilo v iteraci 30 (předchozí report)
1. **Novelty search (hlavní focus judge feedbacku iterace 29) – nový tvrdší fixture `transfer4` (varianta `4`):**
   - Benchmark byl sycený (130/130 na všech 4 presetech), takže místo dalších vzorků vznikla pátá fixture
     s **úzkým 2-track pásmem**: prahy 700/780 v container prostoru, gutter 56, cap 1080.
   - Z evidence overwriteván reálný gutter **71 px** (56 + 15 px scrollbar; mainWidth = viewport − 71 na
     všech existujících presetech), takže hrany prahů leží ve viewport **771/851** a hrana capu v **1151**.
   - Skryté šířky hustě střídnou obě hrany obou prahů i capu: `[320, 770, 771, 772, 850, 851, 852, 1150, 1151, 1440]`;
     veřejné vzorky `[600, 800, 1300]` pokrývají všechny tři stavy (1/2/3 tracky + cap).
   - **Sanity:** reference i codex rekonstrukce grádují na nové fixture **130/130**; hrany fungují
     (770 → 1 track, 771 → 2 tracky, 850 → 2, 851 → 3 – ověřeno při přegrádování staré submise: 74/130,
     což je očekávané, protože jde o jiný preset).
2. **Měření – 4 čerstvá live kola s v9 na transfer4 (kola 280–283):** t=0.7 (280), t=0.2 (281),
   t=1.0 (282), t=1.2 (283) → **4/4 perfect 130/130**, vše finish=stop, attempts=1, validationRetries=0.
   Model správně odvodil `min(100vw - 71px, 1080px)`, prahy 700/780 i `overflow-wrap: anywhere`.
   **Nový failure mód se neobjevil ani při teplotě 1,2** – pravidla v9 generalizují i na nepoužitý
   layout režim (úzké 2-track pásmo). Benchmark je tak realně sycený napříč pěti presetami a teplotami 0.2–1.2.
3. **Testy:** fixture coverage ve `test/smoke.js` rozšířena na **5/5** (transfer4=283); stub v
   `test/smoke-negative.js` dostal perfect transfer4 kolo (24) → negative test zpět **3/3**.
   `test/smoke.js` OK – 199 records, 195 clean submisí, glitche 2/2, 0 FP, known-failure 239 + 258 + clause13 fixture.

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
| 185–197 | transfer/normal | v6 | 0.2/0.7 | 3/3 / 8/10 perfect, průměr 122,2 (2× gutter 48 px) |
| 198–215 | normal/transfer/transfer3 | v7 | 0.2/0.7 | 16/18 perfect (2 model glitchi: 73, 77) |
| 216–229 | normal | v7 (vestavěné výchozí) | 0.2/0.7 | 14/14 perfect, průměr 130,00, 0 glitchů |
| 230–244 | transfer/transfer3 | v7 (vestavěné výchozí) | 0.2/0.7 | 14/15 perfect, průměr 129,93 (1× 129 overflow 320 px) |
| 245–246 | normal/transfer3 | v7 + validátor CSS | 0.2 | 2/2 perfect, 130,00; validace: 2/2 glitchů zachyceno, 0 FP/159 raw |
| 247 | normal | v7 + grader fallback/retry | 0.2 | 130/130, finish=stop, attempts=1; test grader-fallback 3/3 pass (před: 1/3) |
| 23 | – | test infrastructure | – | smoke jedním příkazem: 163 records OK + 159 raw clean + glitche 2/2 + 0 FP, 0,6 s |
| 24 | – | test infrastructure | – | fixture coverage 4/4 v smoke (reference + codex rekonstrukce + nejlepší submise presetu), vše 130/130 |
| 25 | – | test infrastructure | – | negative test 3/3 scénářů za 0,7 s; zapojeno do core-tests.json |
| 26 | transfer2 + transfer3 | v7 (vestavěné) | 0.7 | 9/9 perfect, průměr 130,00; 0 glitchů, 0 validačních regenerací |
| 27 | transfer3 ×6 + normal + transfer | v8 (vestavěné) | 0.2/0.7 | 7/8 perfect, průměr 128,75; 0× pageOverflow (cíl), 1× známý barevný mód; kolo 239 root-caused |
| 28 | transfer3 ×5 + normal ×3 + transfer ×2 | v9 (vestavěné) | 0.2/0.7 | 10/10 perfect, průměr 130,00; 0× pageOverflow, 0× featureColor; klauzole (13) přidána |
| 29 | transfer3 ×2 + normal + transfer + transfer2 | v9 (vestavěné) | 0.2/0.7 | 5/5 perfect, průměr 130,00 (v9 celkem 15/15); barevný mód dokázán deterministicky fixturem (120/130 → 130/130 jediným diffem) |
| 30 | transfer4 (nový – úzké 2-track pásmo 700/780) | v9 (vestavěné) | 0.2/0.7/1.0/1.2 | 4/4 perfect, průměr 130,00; žádný nový failure mód; fixture coverage 5/5, negative 3/3 |
| **31 (tato iterace)** | **transfer5 (nový – 12px pásmo 770/782 + cap 800)** | v9 (vestavěné) | **0.2/0.7/1.2** | **3/4 perfect (1× 121 – známý 2-track mód, 9 chyb), průměr 127,75; coverage 6/6, negative 3/3** |

Shrnutí: extrémní novelty fixture transfer5 (12px pásmo, cap těsně nad druhým prahem) prolomila domek
„benchmark je sycený“ – model s pravidly v9 na ní poprvé v živém měření selhal (121/130), ale o **známý
stochastický mód** (chybějící střední 2-track stav `.projects`, mód z kol 145/146, pravidlo (6) ho
coveruje), ne o nový failure mód; zbývající 3 vzorky (t=0.2/0.7/1.2) jsou 130/130. Cílené módy
(pageOverflow, featureColor) dlouhodobě 0×.

## Commits
`f4c40be` (feat(loop): add transfer5 fixture (12px band 770/782 + cap 800) + rounds 284-287) na
`loop/czek-coaching` – lokální, 1 commit před origin, driver pushne po accepted; dříve `976daf2`,
`9f6c499`, `b87d20e`, `83c6f0a`, `12acf90`, `82aff1d`, `594a7b5`, `ea41a70`, `74f1471` (accepted, na
origin přes `22d70f5`), `95d6456`, `785bbe7`, `1ea7a08`, `530fef6`, `7f839e7`, `b58dba0`, `d92bbb8`,
`d944bbf`, `47c6f8e`, `990c9e9`, `6bc3d6a`, `4f07565`, `d0f4aef`, `78885ea`, `6082a64`, `430ade4`,
`f77fa96`. Strom čistý.

## Co je otevřené příště
- **Opakovat měření na transfer5 (hlavně t=0.7,-event. i 1.2):** odhadovat četnost stochastického
  2-track glitche (zatím 1× ze 4). Pravidlo (6) mód coveruje a 3/4 vzorků je perfect; pokud se glitch
  bude opakovat, zvážit posílení pravidla (6) pro extrémně úzká pásma a přidat known-failure kontrolu
  do smoke (round-284 už jako regresní kontrola přesně 121/130 v smoke je).
- **Případně formální uzavření loopu souhrnnou zprávou:** cíl TASK 130/130 je splněn na 5 z 6 presetů
  trvale; transfer5 má 3/4 perfect s jediným známým stochastickým módem – benchmark není zcela sycený,
  ale nenašel se žádný *nový* failure mód.
- Přínos klauzole (13) je dokázán na fixture (mechanismus), ne na reálné porážce modelu – živý barevný
  mód se neobjevil (vzácný); až k novému glitu, root-causeovat a přidat known-failure kontrolu do smoke.
- Regresní test validatoru na skutečném novém glitchu zůstává nemožný, dokud model glitch nevytvoří;
  deterministický test (2/2, 0 FP) je hlavní důkaz.
- Commit `f4c40be` čeká na accept/push driverem (state.json: iterace 30 accepted → v29).

Neověřené na tomto PC: nic – grader i trasa modelu běží native na Linuxu (Electron headless); testy
vyžadující Windows se v repozitáři nejsou.
