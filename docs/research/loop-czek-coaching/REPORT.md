# Průběžná zpráva – smyčka czek-ai model coaching (iterace 33)

## Co se v této iteraci změnilo (iterace 33)
1. **Pravidlo v10 = v9 + klauzole (14) „samokontrola stav-versus-prah" (focus judge 32, bod 2):**
   - Root cause glitche na transfer5 (kolo 284): model s v9 dal střední 2-track stav jen `.hero`
     (query na 770 px) a `.projects` přeskočilo z 1 na 3 traky (query az na 782 px) – na šířkách
     841/842/852 (container 770/771/781, uvnitř 12px pásma) takchyběly 9 bodů → 121/130.
   - Klauzole (14) je obecná (ne opis reference): každá změna stavu prvku musí nastat přesně na svém
     prahu; model si má postavit tabulku (vzorek → pozorované sloupce hero/projects) a ověřit, že jeho
     query produkují každý pozorovaný stav ve správném prahu; střední 2-track stav `.projects` musí
     startovat na prvním prahu, nesmí být odložen na druhý a nesmí přeskočit z 1 na 3.
   - **v10 prefix je bajtove v9** (ověřeno programovsky), od této iterace výchozí pravidlo (`--rules v10`).
2. **Měření před → po (transfer5, jediná fixture s miss):**
   - **Před (v9):** transfer5 9/10 perfect, glitch rate 10 % (t=0.7: 1/5, t=1.2: 0/3, t=0.2: 0/2).
   - **Po (v10):** transfer5 **12/12 perfect** – kola 294–299 (t=0.7), 300–302 (t=0.2), 303–305 (t=1.2);
     průměr **130,00**, vše finish=stop, attempts=1, validationRetries=0. **0 rekurrencí glitche**,
     včetně teploty 0.7, kde v9 glitch zaznamenal (1/5).
   - **Regrese:** transfer3 s v10 **2/2 perfect** (306 t=0.2, 307 t=0.7). Transfer5 celkem **21/22**.
   - Upřímná interpretace: glitch je stochastický (rate 10 %), takže 12/12 samo o sobě není důkaz
     kauzality; v10 ale vzniklo z root cause 284 a ve 12 čerstvých vzorcích (včetně rizové teploty)
     miss nemělo ani jednou.
3. **Testy:** smoke **223 recordů OK**; fixture coverage **6/6** (transfer5=305, transfer3=307 – nové
   v10 submise); known-failure kontroly 239 (129/130 pageOverflow@320), 258 (120/130 featureColor),
   284 (121/130 chybí 2-track stav .projects) reprodukovány; clause-13 fixture 130/130; negative 3/3.
   evidence-transfer3.json se při behu refetch-oval (fixtureHash = hash grade.cjs, změněný v iteracích
   30/31); publicRows bajtove identické – známé chování z iterace 26.
4. **Stav worktree:** commit `ba47261` (`feat(loop): add rule v10 with threshold self-check clause (14)
   - 12/12 perfect on transfer5`) na `loop/czek-coaching`, strom čistý (1 commit před origin, push dělá
   driver). BEST.md v repozitáři auto-aktualizován (transfer3 best → kolo 307). NOTES.md 118 řádků.

## Co se změnilo v iteraci 32 (předchozí report)
1. **Vyčíslení četnosti stochastického 2-track glitche na transfer5:** 6 čerstvých kol s v9 (288–293)
   → vše 130/130, 0 rekurrencí; transfer5 celkem 9/10 (rate 10 %), v9 live 28/29, průměr 129,69.
2. **Formální uzavření loopu:** cíl 130/130 trvale splněn na 5 z 6 presetů při teplotách 0.2–1.2;
   za 32 iterací žádný nový failure mód; doporučení ukončit (`strata-loop stop czek-coaching`).
3. Commity `b4a0fbc` + `88abeae`, smoke 209 recordů.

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
| **33 (tato iterace)** | **transfer5 + transfer3 (regrese)** | **v10 (+14)** | **0.2/0.7/1.2** | **transfer5 12/12 perfect, průměr 130,00 (před: v9 9/10); transfer3 2/2; transfer5 celkem 21/22** |

## Commits
`ba47261` (feat(loop): add rule v10 with threshold self-check clause (14) - 12/12 perfect on
transfer5) na `loop/czek-coaching` – lokální, push dělá driver; dříve `b4a0fbc`, `88abeae`, `f4c40be`,
`976daf2`, `9f6c499`, `b87d20e`, `83c6f0a`, `12acf90`, `82aff1d`, `594a7b5`, `ea41a70`, `74f1471`
(accepted, na origin přes `22d70f5`), `95d6456`, `785bbe7`, `1ea7a08`, `530fef6`, `7f839e7`,
`b58dba0`, `d92bbb8`, `d944bbf`, `47c6f8e`, `990c9e9`, `6bc3d6a`, `4f07565`, `d0f4aef`, `78885ea`,
`6082a64`, `430ade4`, `f77fa96`. Strom čistý.

## Co jeOTEVŘENÉ příště
- Loop zůstal formálně uzavřen (iterace 32); iterace 33 splnila judge 32 variantu „pokračuješ → posilni
  pravidlo pro extrema pásma (v10) s before/after" – hotovo: **12/12 vs 9/10 před**.
- zbývá jen: (a) formální ukončení (`strata-loop stop czek-coaching`), nebo (b) další v10 vzorky na
  transfer5 pro zhuštění odhadu glitch rate (přidaná hodnota malá – rate 10 % byl ustálený a v10 mělo
  0 miss ve 12 vzorcích), nebo (c) root-causeation nového živého glitche, pokud driver najde jiný mód.
- Known-failure kontrola kola 284 zůstává v smoke; regresní test validatoru na novém glitchu je nemožný,
  dokud model nový glitch nevytvoří.

Neověřené na tomto PC: nic – grader i trasa modelu běží native na Linuxu (Electron headless);
testy vyžadující Windows se v repozitáři nejsou.
