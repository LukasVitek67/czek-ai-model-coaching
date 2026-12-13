# Průběžná zpráva – smyčka czek-ai model coaching (iterace 10)

## Co se v této iteraci změnilo
1. **Coaching pravidlo v2 – open focus soudce č. 1:** do obecných pravidel jsem přidal bod „gutter se počítá proti viewportu (100vw), ne proti procentům rodiče – svislý scrollbar bere ~15 px a procenta z containing blocku se počítají bez scrollbaru, takže kontejner je o ~15 px širší na každé šířce; main width má být viewport-based délka typu `min(100vw - <gutter>px, <cap>)`“. Změřeno na transfer3, t=0.2, nových 7 kol (105–111):
   - **v1 pravidlo (kola 99/102/104): 130, 99, 130 → 2/3 perfect, průměr 119,67**
   - **v2 pravidlo (kola 105–111): 130, 121, 130, 130, 130, 130, 130 → 6/7 perfect, průměr 128,71**
   - Všech 7 kol v2 použilo `min(100vw - 71px, 1000px)` a **0 width chyb ve všech 7 kolách** – dominantní chyba kol 101/102 (`100%` místo `100vw`, 31 width chyb, −15 px) zmizela.
   - Jediná porážka (kolo 106, 121/130) je **nový, jiný failure mode**: chybí 2-track stav mezi prahy (layout-only chyby na 1035–1037: projectTracks 1/2), nikoliv scrollbar chyba → cíl pro příští iteraci.
2. **Oprava aritmetiky dle soudce:** starý coaching průměr (v1, všechny teploty, vzorky 99/102/103/104 = 99,130,130,130) je **122,25**, ne 124,75; přínos proti baseline (104) je +18,25.
3. **Verzná coaching pravidla v repozitáři:** `docs/research/loop-czek-coaching/coaching-rules-transfer3.md` (znění v1 i v2 + naměřené výsledky), aby pravidla nebyla jen v CLI historky.
4. **BEST.md (repo)** se aktualizoval automaticky: transfer3 best = 130/130 (kolo 111); ostatní presety bez změny. Záznamy kol 105–111 (json + raw + css) commitnuty.
5. **Bezpečnost:** grep diffu a nových záznamů na klíče/tokany prázdný; smyčka používá jen lokální Strata; commit `1a229bf` na `loop/czek-coaching`, strom čistý; smoke před i po: `OK smoke: 390,750,1280 | round records OK (27)`.

## Čísla před → po (130 testů, skryté šířky, grader v Chromium)
| kolo | preset | pravidla | teplota | skóre |
|------|---|---|---|---|
| 1–5, 90–97 | dle předchozích zpráv | — | 0.2 | (historie: 53→130 normal, 91→130 transfer, 130 transfer2 ×2, edge case 512 tokenu, 115 transfer off-by-one) |
| 98 | transfer3 | bez coachingu | 0.2 | 83/130 – baseline |
| 99 | transfer3 | v1 | 0.2 | 130/130 |
| 100 | transfer3 | bez coachingu | 0.2 | 130/130 |
| 101 | transfer3 | bez coachingu | 0.7 | 99/130 – 100% místo 100vw |
| 102 | transfer3 | v1 | 0.2 | 99/130 – stejná chyba i s coachingem |
| 103 | transfer3 | v1 | 0.7 | 130/130 |
| 104 | transfer3 | v1 | 0.2 | 130/130 |
| 105–111 | transfer3 | **v2 (+100vw)** | 0.2 | **130, 121, 130, 130, 130, 130, 130 – 6/7 perfect, průměr 128,71** |

Shrnutí: baseline transfer3 průměr 104 (83/130/99); v1 coaching 122,25 (3/4 perfect napříč teplotami); **v2 coaching 128,71 (6/7 perfect)** a nulové width chyby.

## Commity
`1a229bf` (test(coaching): pravidlo „gutter proti 100vw“ – transfer3 6/7 perfect; kola 105–111) na `loop/czek-coaching`; dříve `a217a39`, `6bc3d6a`, `b975636`, `d944bbf`, `27be303`, `8d32031`, `990c9e9`. Strom čistý.

## Co je otevřené příště
- **Pravidlo contra 2-track stav mezi prahy** (porážka 106: mezi prahy má být 2-track mřížka, model ji sometimes vynechá) – doplnit do obecných pravidel a změřit, zda se v2 dostane na 7/7.
- Více vzorků pro statistiku (nyní 7 v2 / 3 v1 na transfer3); případně i na normal/transfer2.
- Fixture-variant coverage v smoke/CI jedním příkazem (referenční + codex rekonstrukce pro všech 4 variant) – pořád otevřené.

Neověřené na tomto PC: nic – grader i trasa modelu běží native na Linuxu (Electron headless); testy vyžadující Windows se v repozitáři nejsou.
