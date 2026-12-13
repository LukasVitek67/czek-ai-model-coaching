# Průběžná zpráva – smyčka czek-ai model coaching (iterace 9)

## Co se v této iteraci změnilo
1. **Stability study transfer3 (open focus soudce č. 1):** měřil jsem opakovane baseline i coaching vzorky při teplotě 0.2 i 0.7, aby 130/130 z kola 99 nebylo jen jeden šťastný běh. Kola 100–104 (nové odpovědi modelu, CSS se bajtově liší, finish=stop, attempts=1):
   - **baseline t=0.2:** kolo 98 = 83/130, kolo 100 = **130/130**
   - **baseline t=0.7:** kolo 101 = 99/130 (width 9 + layout 22)
   - **coaching t=0.2:** kolo 99 = 130/130, kolo 102 = 99/130, kolo 104 = **130/130**
   - **coaching t=0.7:** kolo 103 = **130/130**
   - **Průměr: coaching 124,75 (3/4 vzorků 130) vs baseline 104 (1/3).** Přínos coachingu drží (+20,75 Průměrně), ale 130/130 **není** garance ani s coachingem.
2. **Klíčový nález – společná porážka kol 101/102:** obě usekly `min(100% - 71px, 1000px)` místo `100vw - 71px`; `100%` je containig block bez scrollbaru, takže mainWidth je o 15 px nižší na každé šířce (234/249, 489/504, 949/964…). Úspěšná kola (99/100/103/104) všechnausesla `100vw`. Stávající coaching pravidlo explicitně neříká „100vw“ – to je konkrétní cíl pro příští iteraci (navazuje na off-by-one focus soudce č. 3).
3. **coach.mjs:** přidan `CZEK_TEMPERATURE` env (dřív hardcoded 0.2); záznam kola teď ukládá skutečnou teplotu. Smoke před i po: `OK smoke: 390,750,1280 | round records OK (20)`.
4. **BEST.md** (repo) se aktualizoval automaticky: transfer3 best = 130/130 (kolo 104, novější než 99); ostatní presety bez změny. Evidence cache round-100..104.json commitnuta.
5. **Bezpečnost:** grep diffu a nových záznamů na klíče/tokany prázdný; smyčka používá jen lokální Strata; commit `a217a39` na `loop/czek-coaching`, strom čistý.

## Čísla před → po (130 testů, skryté šířky, grader v Chromium)
| kolo | preset | coaching | teplota | skóre |
|------|---|---|---|---|
| 1–5, 90–97 | dle předchozích zpráv | — | 0.2 | (stabilní historie: 53→130 normal, 91→130 transfer, 130 transfer2 ×2, edge case 512 tokenu, 115 transfer off-by-one) |
| 98 | transfer3 | ne | 0.2 | 83/130 – baseline |
| 99 | transfer3 | ano | 0.2 | 130/130 |
| 100 | transfer3 | ne | 0.2 | **130/130** – baseline tentokrát dokázal 130 |
| 101 | transfer3 | ne | 0.7 | 99/130 – mainWidth −15 px (100% místo 100vw) |
| 102 | transfer3 | ano | 0.2 | 99/130 – stejná chyba 100% vs 100vw i s coachingem |
| 103 | transfer3 | ano | 0.7 | **130/130** |
| 104 | transfer3 | ano | 0.2 | **130/130** – nový best transfer3 |

## Commity
`a217a39` (test(stability): transfer3 – opakovane vzorky baseline/coaching při teplotě 0.2/0.7, kola 100–104; CZEK_TEMPERATURE env) na `loop/czek-coaching`; dříve `6bc3d6a`, `b975636`, `d944bbf`, `27be303`, `8d32031`, `990c9e9`. Strom čistý.

## Co je otevřené příště
- **Coaching pravidlo contra 100vw:** doplnit do obecných pravidel větu „gutter počítej proti viewportu (100vw), ne proti procentům rodiče – scrollbar bere ~15 px“ a změřit na transfer3, jestli to zvýší coaching success rate nad 3/4 (nebo aspoň odstraní dominantní chybu 101/102).
- Více vzorků pro statistiku (nyní 4 coaching / 3 baseline na transfer3); případně i na normal/transfer2.
- Fixture-variant coverage v smoke/CI jedním příkazem (referenční + codex rekonstrukce pro všech 4 variant) – pořád otevřené.

Neověřené na tomto PC: nic – grader i trasa modelu běží native na Linuxu (Electron headless); testy vyžadující Windows se v repozitáři nejsou.
