# Průběžná zpráva – smyčka czek-ai model coaching (iterace 15)

## Co se v této iteraci změnilo
1. **Nové pravidlo v5 cílené na zbývající failure modes v4 na presetu transfer** (předchozí open focus soudce). Analýzou kol 137/145/146 se ukázalo, že zapsaný diagnosis „threshold-edge / viewport breakpoints“ z iterace 14 byl nepřesný – container query hrany 600/900 seděly; skutečné chyby byly:
   - **kolo 137 (t=0.2, 110/130):** model dal `.projects { padding: 0 24px 48px }` → 20 width chyb, všechny o 48 px; ve veřejných pozorováních ale cardWidth == mainWidth v řádku s jednou kartou (349 = 349 pri width 420), takže projects mřížka nemá horizontální odsazení.
   - **kola 145/146 (t=0.7, 121/130):** middle 2-track stav model nasadil jen pro `.hero`, projektová mřížka přeskočila 1→3 sloupce (projectTracks errors na 671/672/970).
   - **v5 = v4 + dva body:** (6) middle two-column stav patří přímo projektové mřížce (projectTracks 1→2→3 z pozorování; střední stav jen v hero nestačí); (7) žádný horizontální padding/margin projects gridu (cardWidth == mainWidth v one-card-per-row vzorku). Znění je obecné, odvozené z veřejných pozorování, bez skrytých šířek a hodnot z referenčního CSS.
2. **Měření na presetu transfer (CZEK_COURSE_TRANSFER=1)** – jediném presetu, kde je co překonávat (baseline 108,8; na transfer3 v4 už dávalo 18/18 perfect, normal/transfer2 měly baseline 130):
   - **t=0.2, kola 148–151: 130 ×4 → průměr 130,00, perfect 4/4** (v4: 7/8, průměr 127,5; baseline: 108,8).
   - **t=0.7, kola 152–154: 130 ×3 → průměr 130,00, perfect 3/3** (v4: 121/121/130, průměr 124,0, 2 ze 3 kol ztratilo middle stav projects).
   - Celem **7/7 perfect, 0 chyb**, všechny kolá finish=stop, attempts=1, stejný hlášený model; cílené chyby (padding projects, middle stav) se neobjevily ani v jednom kole.
3. **Dokumentace a testy:** znění v5 + výsledky v `docs/research/loop-czek-coaching/coaching-rules-transfer3.md`; grep diffů na klíče/tokany prázdný; smyčka používá jen lokální Strata; `node test/smoke.js` OK před i po (63 → 70 round records); commit `6082a64` na `loop/czek-coaching`, strom čistý. BEST.md v repozitáři se automaticky aktualizoval (transfer best = 130/130, kolo 154).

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
| 4/97/134–136 | transfer | baseline | 0.2 | 91, 115, 97, 111, 130 → průměr 108,8 (1/5) |
| 137–144 | transfer | v4 | 0.2 | 110, 130×7 → průměr 127,5 (7/8) |
| 145–147 | transfer | v4 | 0.7 | 121, 121, 130 → průměr 124,0 (1/3) |
| **148–151** | **transfer** | **v5** | **0.2** | **130×4 → průměr 130,00 (4/4)** |
| **152–154** | **transfer** | **v5** | **0.7** | **130×3 → průměr 130,00 (3/3)** |

Shrnutí: v5 na transferu **zvedla t=0.2 průměr 127,5 → 130,0 (perfect 7/8 → 4/4) a t=0.7 průměr 124,0 → 130,0 (1/3 → 3/3); obě cílené chyby mizí**. V5 není otestovaná na transfer3/normal/transfer2 (tam v4 už dává 130, baseline 130 – přínos od šumu nelze oddělit); vzorek 7 kol je střední, cílené failure modes měly frekvenci ~12–67 %, takže 7/7 je silný, ne definitive signál.

## Commits
`6082a64` (test(coaching): pravidlo v5 (stredni 2-track stav projektu + zakaz horizontalniho paddingu projects) – transfer 7/7 perfect prumer 130,00 pri t=0.2 i t=0.7, 0 chyb, kola 148–154) na `loop/czek-coaching`; dříve `d0f4aef`, `78885ea`, `4f07565`, `1a229bf`, `a217a39`, `6bc3d6a`, `d944bbf`, `47c6f8e`, `990c9e9`. Strom čistý.

## Co je otevřené příště
- **Víc vzorků v5** (např. 10+ kol na transferu při t=0.2/0.7) aby se 7/7 potvrdilo jako stabilita, ne štěstí; Případne overit, ze v5 nedela regression tam, kde v4 davalo 130.
- **Zvazit v5 jako vychozi pravidlo** pro dalsi preskouskavana kola (nahradit v4 v coach textu).
- **Fixture-variant coverage v smoke/CI jedním příkazem** (reference + rekonstrukce pro všech 4 variant) – dlouhodobě otevřené.
- **Fallback graderu rozšířit i na timeout/signal** (dnešní fallback pokrývá jen spawn error) a sledovat headless chování v judge sandboxi.

Neověřené na tomto PC: nic – grader i trasa modelu běží native na Linuxu (Electron headless); testy vyžadující Windows se v repozitáři nejsou.
