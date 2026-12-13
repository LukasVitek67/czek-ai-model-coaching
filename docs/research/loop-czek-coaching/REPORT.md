# Průběžná zpráva – smyčka czek-ai model coaching (iterace 7)

## Co se v této iteraci změnilo
1. **Persistovaná evidence okrajového případu (open focus soudce):** `coach.mjs` теперь ukládá i neúspěšné kolo – při prázdné odpovědi zapíše `submissions/raw-N.txt`, record se `score: null` a polem `failure` (dřív hodil výjimku před záznamem). Smoke test (`test/smoke.js`) nyní assertuje u každého recordu od kola 90: `settings.attempts` (1–3), `settings.finishReason` ∈ {stop, length}, rozsah skóre a shodu hlavičky `raw-N.txt` s recordem; neúspěšný record musí nést `failure`.
2. **Commited záznam 512-token případu (kolo 96):** `CZEK_MAX_TOKENS=512` → model vrací prázdný obsah (reasoning sežere vše), 3 pokusy, `finish=length`, `score=null`, `failure: "model nevratil CSS (3 pokusu, finish=length, maxTokens=512)"`, exit code 1; `raw-96.txt` má 35 bajtů (jen hlavička). Retry v tomhle režimu truly nepomáhá – důkaz je trvale v repozitáři.
3. **Opravená chyba číslování kol:** automatické číslo bralo dříve jen `round-*.css`, takže neúspěšné kolo bez CSS nechalo číslo a další kolo jeho record přepsalo (poprvé se to stalo v běhu – kolo 95 smazalo 512 záznam). Číslo kola je теперь max ze všech zdrojů (`round-*.css`, `raw-*.txt`, cache recordy).
4. **Stabilitní vzorky na starších presetech (temp 0.2, max_tokens 8192, bez coachingu):**
   - **Kolo 95** (normal): **120/130** – jediná kategorie `color`: model podal `cardColor rgb(218,234,208)` místo `rgb(218,234,224)` na 10 skrytých šířkách.
   - **Kolo 97** (transfer): **115/130** – `width` (off-by-one `mainWidth` na hranách 670–672, 970–972, +1 px pres) a `layout` (`featureWidth`/`cardWidth` u capu 1235–1236).
   - Závěr: **130/130 není na každém vzorku garance** – bez coachingu model občas mílí barvu nebo delá off-by-one na hranách breakpointů; presně to odpovídá obecným pravidlům z kola 5 (prahy = inline size kontejneru, ne viewport).
5. **BEST.md nezměněn:** regrese (120/130, 115/130) se zahodila dle README, per preset zůstává 130/130 (normal kolo 92, transfer kolo 5, transfer2 kolo 94). Evidence cache normal/transfer se přefetchly (fixtureHash z iterace 6), `publicRows` bajtově identické.
6. **Bezpečnost:** grep diffu na klíče/tokeny prázdný (jen prose o `max_tokens`); smyčka používá jen lokální Strata; commit `d944bbf` na `loop/czek-coaching`, strom čistý. Smoke test před i po: `OK smoke: 390,750,1280 | round records OK (13)`.

## Čísla před → po (130 testů, skryté šířky, grader v Chromium)
| kolo | preset | coaching | max_tokens | skóre |
|------|---|---|---|---|
| 1 | normal | ne | 2048 | 53/130 (useklý CSS) |
| 2 | normal | ano | 2048 | 68/130 (useklý CSS) |
| 3 | normal | ne | 8192 | **130/130** – baseline bez coachingu |
| 4 | transfer | ne | 8192 | 91/130 |
| 5 | transfer | ano (obecná pravidla) | 8192 | **130/130** – finish=stop, 0 chyb |
| 90 | normal | ne | 2048 (test retru) | 95/130 – pokus 1 usekl, pokus 2 dotočil (attempts=2) |
| 91 | normal | ne | 8192 | **130/130** – happy path (attempts=1) |
| 92 | normal | ano (pravidla z kola 5) | 8192 | **130/130** – finish=stop, attempts=1, 0 chyb |
| 93 | transfer2 (nová fixture) | ne | 8192 | **130/130** – napravo, attempts=1; nezávisle přegrádováno 130/130 |
| 94 | transfer2 | ne (stabilní vzorek) | 8192 | **130/130** – finish=stop, attempts=1, 0 chyb |
| 95 | normal | ne (stabilita) | 8192 | 120/130 – jen cardColor odstavec (regrese zahazena) |
| 96 | normal | ne (edge case) | 512 | score=null – prázdná odpověď, attempts=3, finish=length (commited record) |
| 97 | transfer | ne (stabilita) | 8192 | 115/130 – off-by-one mainWidth + layout u capu (regrese zahazena) |

## Commity
`d944bbf` (test(coach): persist retry evidence – record pro 512-token failure, smoke assertly, stability vzorky 95/97) na `loop/czek-coaching`; dříve `27be303` (transfer2 fixture), `8d32031` (kolo 92), `990c9e9` (BEST.md), `1c21433` (retry + cache hash), `39736af` (kolo 91). Strom čistý; grep kontrola klíčů v diffu prázdná.

## Co je otevřené příště
- **Měřitelný přínos coachingu:** postavit/nebo použít harder fixture (nebo nižší max_tokens), kde baseline padne pod 130, a tam změřit coaching round – teď je baseline všude 130, takže přínos pravidel nejde číselně ukázat.
- **Coaching round na transfer2** (baseline 130 z kol 93/94) – až bude harder měřítko.
- **Fixture-variant coverage v smoke/CI:** přegrát reference + codex rekonstrukci pro všech 3 varianty jedním příkazem.
- Volitelně:vyšší teplota jakoadditional stability vzorky; coaching by mohl cílit na off-by-one u hran (pravidlo z kol 5/97).

Neověřené na tomto PC: nic – grader i trasa modelu běží native na Linuxu (Electron headless); testy vyžadující Windows se v repozitáři nejsou.
