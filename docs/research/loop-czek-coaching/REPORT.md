# Průběžná zpráva – smyčka czek-ai model coaching (iterace 34)

## Co se v této iteraci změnilo (iterace 34)
1. **Zhuštění odhadu glitch rate na transfer5 (focus judge 33, bod 2):** 20 čerstvých kol s výchozím
   pravidlem v10 při t=0.7 (kola 308–327) – všechna 130/130, průměr **130,00**, vše finish=stop,
   attempts=1, validationRetries=0. Žádná rekurence 2-track glitche (mód kola 284) ani žádný jiný miss.
2. **Statistika před → po (transfer5, jediná fixture s miss):**
   - **Před:** v10 transfer5 12/12 perfect (0 miss / 12 kol); 95% horní mez miss rate (rule of three) ≈ 25 %.
   - **Po:** v10 transfer5 **32/32 perfect** (t=0.7 26/26, t=0.2 3/3, t=1.2 3/3); horní mez ≈ **9,4 %** (3/32).
   - Srovnání s v9 (1 miss / 10 = 10 %): pokud by v10 mělo stejnou míru missů 10 %, pravděpodobnost
     0 missů ve 32 vzorcích je 0,9^32 ≈ 3,4 % – data mírně prospívají v10, ale glitch je stochastický,
     takže to není důkaz kauzality (stejné upřímné omezení jako v iteraci 33).
3. **Testy:** smoke **243 rekordů OK**; fixture coverage **6/6** (transfer5 best → kolo 327);
   known-failure kontroly 239 (129/130 pageOverflow@320), 258 (120/130 featureColor), 284
   (121/130 chybí 2-track stav .projects) reprodukovány; clause-13 fixture 130/130; CSS validace
   239 submisí clean, glitche 2/2 zachyceny, 0 FP.
4. **Stav worktree:** commit `ce94fa7` (`test(loop): 20 fresh v10 transfer5 rounds at t=0.7 - 20/20
   perfect, 0/32 misses`) na `loop/czek-coaching`, strom čistý (1 commit před origin, push dělá driver).
   Repo BEST.md auto-aktualizován (transfer5 best → kolo 327; shoda 130/130 → novější kolo). Kola
   z cachována v `docs/research/loop-czek-coaching/round-308..327.json` (results/ je v .gitignore).
   Žádné klíče v diffu (skenováno); žádná změna skriptů ani pravidel – jen měření.

## Co se změnilo v iteraci 33 (předchozí report)
1. **Pravidlo v10 = v9 + klauzole (14) „samokontrola stav-versus-prah" (focus judge 32, bod 2):**
   root cause glitche na transfer5 (kolo 284): střední 2-track stav jen `.hero` a `.projects` přeskočilo
   z 1 na 3 traky → na šířkách 841/842/852 chyběly 9 bodů → 121/130. Klauzole (14) je obecná: každá
   změna stavu musí nastat přesně na svém prahu; střední 2-track stav `.projects` musí startovat na
   prvním prahu, nesmí přeskočit z 1 na 3. v10 prefix je bajtove v9; od této iterace výchozí pravidlo.
2. **Měření před → po:** před (v9) transfer5 9/10 perfect (glitch rate 10 %); po (v10) 12/12 perfect
   (kola 294–305), transfer3 regrese 2/2; transfer5 celkem 21/22.
3. Smoke 223 rekordů OK; commit `ba47261`.

## Co se změnilo v iteraci 32
1. **Vyčíslení četnosti stochastického 2-track glitche na transfer5:** 6 čerstvých kol s v9 (288–293)
   → vše 130/130, 0 rekurrencí; transfer5 celkem 9/10 (rate 10 %), v9 live 28/29, průměr 129,69.
2. **Formální uzavření loopu:** cíl 130/130 trvale splněn na 5 z 6 presetů při teplotách 0.2–1.2;
   doporučení ukončit (`strata-loop stop czek-coaching`).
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
| 33 | transfer5 + transfer3 (regrese) | v10 (+14) | 0.2/0.7/1.2 | transfer5 12/12 perfect, průměr 130,00 (před: v9 9/10); transfer3 2/2; transfer5 celkem 21/22 |
| **34 (tato iterace)** | **transfer5 (repetition – glitch rate)** | **v10** | **0.7** | **20/20 perfect, průměr 130,00; v10 transfer5 celkem 32/32, horní mez miss rate ~9,4 %** |

## Commits
`ce94fa7` (test(loop): 20 fresh v10 transfer5 rounds at t=0.7 - 20/20 perfect, 0/32 misses) na
`loop/czek-coaching` – lokální, push dělá driver; dříve `ba47261`, `b4a0fbc`, `88abeae`, `f4c40be`,
`976daf2`, `9f6c499`, `b87d20e`, `83c6f0a`, `12acf90`, `82aff1d`, `594a7b5`, `ea41a70`, `74f1471`
(accepted, na origin přes `22d70f5`), `95d6456`, `785bbe7`, `1ea7a08`, `530fef6`, `7f839e7`,
`b58dba0`, `d92bbb8`, `d944bbf`, `47c6f8e`, `990c9e9`, `6bc3d6a`, `4f07565`, `d0f4aef`, `78885ea`,
`6082a64`, `430ade4`, `f77fa96`. Strom čistý.

## Co jeOTEVŘENÉ příště
- Loop zůstává formálně uzavřen (iterace 32); iterace 34 splnila judge 33 variantu „pokračuješ →
  zhuštění odhadu glitch rate na transfer5" – hotovo: **0 miss / 32 kol s v10** (horní mez ~9,4 %),
  přičemž další vzorkování má už jen mizivou přidanou hodnotu.
- zbývá jen: (a) formální ukončení (`strata-loop stop czek-coaching`), nebo (b) root-cause nového
  živého glitche a regresní test validátoru na skutečném glitchi, pokud driver najde jiný mód, nebo
  (c) deterministický fixture reprodukcce módu kola 284 jako validator test (smoke known-failure
  kontrolu 284 už má).
- Known-failure kontroly 239/258/284 zůstávají v smoke.

Neověřené na tomto PC: nic – grader i trasa modelu běží native na Linuxu (Electron headless);
testy vyžadující Windows se v repozitáři nejsou.
