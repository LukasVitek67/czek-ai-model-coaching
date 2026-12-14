# Průběžná zpráva – smyčka czek-ai model coaching (iterace 14)

## Co se v této iteraci změnilo
1. **Měření pravidla v4 na presetu transfer (CZEK_COURSE_TRANSFER=1)** – jediný preset, který aktuálními pravidly měřit nebyl (kola 4/5/97 pocházela ze starších pravidel: 91/130/115). TASK.md výslovně cílí: „pokud už model dosahuje 130, přidej čerstvou variantu a měř na ní“.
   - **Baseline bez coachingu, t=0.2, 5 kol (4, 97, 134, 135, 136): 91, 115, 97, 111, 130 → průměr 108,8, perfect 1/5.** Opakovaný failure mode: `mainWidth` na všech skrytých šířkách – model odvodí gutter ~31 px místo 71 px (56 + scrollbar 15); např. 320→289 místo 249.
   - **v4 coaching, t=0.2, 8 kol (137–144): 110, 130×7 → průměr 127,5, perfect 7/8, žádná width chyba** (baseline ji měl ve 4/5 kol) – pravidla (1)–(2) (container inline size + viewport-based gutter) fungují i na tomhle presetu.
   - **t=0.7, 3 kola (145–147): 121, 121, 130 → průměr 124,0** (t=0.7 baseline na transferu neměříme; na transfer3 bylo v4 8/8).
2. **Nález pro pravidlo v5:** zbývající chyby v4 na transferu jsou výhradně layout/threshold-edge – hranová logika container inline size (viewport 670 → container 599 < 600, 671 → 600, 970 → 899, 971 → 900; model vyhodnotí breakpoints proti viewportu, resp. ztratí middle 2-track stav). **cardColor na transferu padl nikdy** (barvy spolehlivě odečte z pozorování) – v5 by tedy měla cílit na prahovou hranici, nie na barvu; měřit na presetu s baseline < 130 (transfer: 108,8), kde je přínos oddelitelný od šumu.
3. Evidence-transfer.json se přefetchla (fixtureHash v cache byl starší); BEST.md v repozitáři se automaticky aktualizoval: **transfer = 130/130 (kolo 147)**.
4. **Bezpečnost a testy:** grep diffu na klíče/tokany prázdný; smyčka používá jen lokální Strata; `node test/smoke.js` OK (63 round records, +14 oproti iteraci 13); commit `d0f4aef` na `loop/czek-coaching`, strom čistý.

## Čísla před → po (130 testů, skryté šířky, grader v Chromium/Electron headless)
| kolo | preset | pravidla | teplota | skóre |
|------|---|---|---|---|
| 98–104 | transfer3 | baseline/v1 | 0.2/0.7 | baseline průměr 104; v1 122,25 (3/4) |
| 105–111 | transfer3 | v2 (+100vw) | 0.2 | 6/7 perfect, průměr 128,71 |
| 112–118 | transfer3 | v4 (+2-track stav, +minmax(0,1fr)) | 0.2 | 7/7 perfect, průměr 130,00 |
| 119–126 | transfer3 | v4 | 0.7 | 8/8 perfect, průměr 130,00 |
| 127–129 | transfer3 | v4 | 0.2 | 3/3 perfect → celkem t=0.2 10/10 |
| 130–131 | normal | v4 | 0.2 | 120, 130 (průměr 125; baseline 130) |
| 132–133 | transfer2 | v4 | 0.2 | 130, 120 (průměr 125; baseline 130) |
| **4/97/134–136** | **transfer** | **baseline** | **0.2** | **91, 115, 97, 111, 130 → průměr 108,8 (1/5)** |
| **137–144** | **transfer** | **v4** | **0.2** | **110, 130×7 → průměr 127,5 (7/8)** |
| **145–147** | **transfer** | **v4** | **0.7** | **121, 121, 130 → průměr 124,0** |

Shrnutí: v4 na transfer3 = 18/18 perfect při obou teplotách; **na presetu transfer zvedá coaching průměr 108,8 → 127,5 (+18,75) při t=0.2 (perfect 1/5 → 7/8), width chyby mizí**; zbývá jen threshold-edge layout chyba (1 kolo z 8, 2 ze 3 při t=0.7).

## Commits
`d0f4aef` (test(coaching): mereni v4 na presetu transfer – baseline průměr 108,8 vs v4 127,5, 7/8 perfect při t=0.2, kola 134–147) na `loop/czek-coaching`; dříve `78885ea`, `4f07565`, `1a229bf`, `a217a39`, `6bc3d6a`, `d944bbf`, `47c6f8e`, `990c9e9`. Strom čistý.

## Co je otevřené příště
- **Pravidlo v5 cílené na threshold-edge logiku** (container inline size na hranách: jeden pixel pod a přesně na prahu; stav se volí podle kontejneru, nie viewportu) – měřit na transferu (baseline 108,8), kde je přínos oddelitelný; nález z kol 137/145/146.
- **Fixture-variant coverage v smoke/CI jedním příkazem** (reference + rekonstrukce pro všech 4 variant) – dlouhodobě otevřené.
- **Fallback graderu rozšířit i na timeout/signal** (dnešní fallback pokrývá jen spawn error) a sledovat headless chování v judge sandboxi.

Neověřené na tomto PC: nic – grader i trasa modelu běží native na Linuxu (Electron headless); testy vyžadující Windows se v repozitáři nejsou.
