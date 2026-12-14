# Průběžná zpráva – smyčka czek-ai model coaching (iterace 32) – LOOP FORMÁLNĚ UZAVŘEN

## Co se v této iteraci změnilo (iterace 32)
1. **Vyčíslení četnosti stochastického 2-track glitche na transfer5 (focus judge 31):**
   - 6 čerstvých live kol s v9: 288/289/290 (t=0.7), 291/292 (t=1.2), 293 (t=0.2) →
     **vše 130/130**, vše finish=stop, attempts=1, validationRetries=0. **Nula rekurrencí.**
   - Transfer5 celkem (kola 284–293): **9/10 perfect**, glitch rate **10 %** – jediná miss je
     kolo 284 (t=0.7, 121/130, známý 2-track mód z kol 145/146, coverovaný pravidlem (6)).
     Podle teploty: t=0.7 → 1/5, t=1.2 → 0/3, t=0.2 → 0/2.
   - v9 live celkem: **28/29 perfect, průměr 129,69** (t=0.2: 10/10, t=0.7: 13/14,
     t=1.0: 1/1, t=1.2: 4/4); podle presetů: transfer3 7/7, normal 4/4, transfer 3/3,
     transfer2 1/1, transfer4 4/4, transfer5 9/10.
2. **Formální uzavření loopu (dle větve judge 31 – glitch ne rekuroval → souhrnná zpráva):**
   - Cíl TASK 130/130 je **trvale splněn na 5 z 6 presetů** (normal, transfer, transfer2,
     transfer3, transfer4) při teplotách 0.2–1.2. Nejtvrdší fixture transfer5 (12px pásmo
     770/782 + cap 800 těsně nad druhým prahem) dosahuje s v9 **9/10** a jediná miss je
     známý stochastický mód, ne nový failure mód.
   - Za 32 iterací se nenašel **žádný nový failure mód**; pravidla v1→v9 vznikala jen z
     měřených porážek (baseline transfer3 průměr 104 → v9 130/130); cílené módy
     pageOverflow a featureColor dlouhodobě 0×.
   - Doporučení: loop splnil svůj účel, další vzorkování má mizivou přidanou hodnotu;
     o ukončení rozhoduje driver/uživatel (`strata-loop stop czek-coaching`).
3. **Testy:** smoke **209 recordů** OK; fixture coverage **6/6** (transfer5=293); known-failure
   kontroly 239 (129/130 pageOverflow@320), 258 (120/130 featureColor), 284 (121/130)
   reprodukovány; clause-13 fixture 130/130; negative test **3/3**; grader-fallback 3/3.
4. **Stav worktree:** commity `b4a0fbc` (`feat(loop): quantify transfer5 2-track glitch
   frequency - 6 fresh v9 rounds perfect`) + `88abeae` (`docs(loop): iteration 32 closing
   summary - loop formally closed`) na `loop/czek-coaching`, strom čistý; push dělá driver
   (state: iterace 31 accepted → v30). NOTES.md 119 řádků, iterace 32 zapsána.

## Co se změnilo v iteraci 31 (předchozí report)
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
| 31 | transfer5 (nový – 12px pásmo 770/782 + cap 800) | v9 (vestavěné) | 0.2/0.7/1.2 | 3/4 perfect (1× 121 – známý 2-track mód, 9 chyb), průměr 127,75; coverage 6/6, negative 3/3 |
| **32 (tato iterace)** | **transfer5 (repetition – vyčíslení glitch rate)** | v9 (vestavěné) | **0.2/0.7/1.2** | **6/6 perfect, 0 rekurrencí; transfer5 9/10 celkem, v9 live 28/29 průměr 129,69 → loop formálně uzavřen** |

Shrnutí: glitche na transfer5 se ve 6 čerstvých vzorcích (t=0.7/1.2/0.2) neobjevily ani
jednou – celková četnost známého stochastického 2-track módu je 1/10 (jediný výskyt kolo 284,
t=0.7). Cíl TASK 130/130 je trvale splněn na 5 z 6 presetů; transfer5 má 9/10 s jediným
známým a pravidlem coverovaným módem. Loop je formálně uzavřen souhrnnou zprávou.

## Commits
`b4a0fbc` (feat(loop): quantify transfer5 2-track glitch frequency - 6 fresh v9 rounds perfect) +
`88abeae` (docs(loop): iteration 32 closing summary - loop formally closed) na
`loop/czek-coaching` – lokální, 2 commity před origin, push dělá driver; dříve `f4c40be`,
`976daf2`, `9f6c499`, `b87d20e`, `83c6f0a`, `12acf90`, `82aff1d`, `594a7b5`, `ea41a70`, `74f1471`
(accepted, na origin přes `22d70f5`), `95d6456`, `785bbe7`, `1ea7a08`, `530fef6`, `7f839e7`,
`b58dba0`, `d92bbb8`, `d944bbf`, `47c6f8e`, `990c9e9`, `6bc3d6a`, `4f07565`, `d0f4aef`, `78885ea`,
`6082a64`, `430ade4`, `f77fa96`. Strom čistý.

## Co je otevřené příště
- **Loop je formálně uzavřen** – doporučeno ukončit (`strata-loop stop czek-coaching`); rozhoduje
  driver/uživatel. Jediná další smysluplná akce: potvrzovací vzorky, ale jejich přidaná hodnota je
  mizivá (glitch rate 1/10 je ustálený, mód známý a coverovaný pravidlem (6)).
- Pokud by loop přesto pokračoval a glitch na transfer5 rekuroval: posílit pravidlo (6) pro
  extrémně úzká pásma (v10) a přeměřit before/after – known-failure kontrola kola 284 už v smoke je.
- Regresní test validatoru na skutečném novém glitchu zůstává nemožný, dokud model glitch
  nevytvoří; deterministický test (2/2, 0 FP) je hlavní důkaz.

Neověřené na tomto PC: nic – grader i trasa modelu běží native na Linuxu (Electron headless);
testy vyžadující Windows se v repozitáři nejsou.
