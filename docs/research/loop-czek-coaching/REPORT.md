# Průběžná zpráva – smyčka czek-ai model coaching (iterace 6)

## Co se v této iteraci změnilo
1. **Dokončen open focus soudce (iterace 5): třetí čerstvá fixture.** Do `grade.cjs` přidána varianta `CZEK_COURSE_TRANSFER=2` (preset `transfer2`): jiné prahy 480/760 px (dřív 540/840 a 600/900), gutter 40 px, cap 1040 px, jiné barvy karet, jiné veřejné šířky (360/700/1400) a jiné skryté šířky (320, 519, 520, 521, 799, 800, 801, 1079, 1120, 1600 – kolem obou hranic a u capu). `coach.mjs` variantu podporuje (preset, prahy v promptu, cache `evidence-transfer2.json`); fixture hash se změní → evidence se stáhne nově.
2. **Ověření fixture:** reference i codex rekonstrukce dávají na variantě 2 **130/130** (assert v graderu prošel), smoke test (`node test/smoke.js`) prochází i po změně (`OK smoke: 390,750,1280`).
3. **Měření na nové fixture (open focus soudce – ověření pravidla mimo dosavadní fixture):**
   - **Kolo 93** (transfer2, **bez coachingu**, teplota 0.2, max_tokens 8192): **130/130, finish=stop, attempts=1, 0 chyb.** Nezávisle přegrádováno `grade.cjs --grade submissions/round-93.css` → 130/130, 0 failures.
   - **Kolo 94** (stabilní vzorek, stejný preset i nastavení): **130/130, finish=stop, attempts=1, 0 chyb.**
   - `round-93.css` i `round-94.css` se bajtově liší od předchozích odpovědí (nové odpovědi modelu, ne replay) a BEST.md si je automaticky přebírá (`updateBest()`: transfer2=130/130, kolo 94).
4. **Bezpečnost:** grep diffu na klíče/tokeny prázdný (jediná hitla řádek s `Object.keys`); smyčka používá jen lokální Strata; commit `27be303` na `loop/czek-coaching`, strom čistý.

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

Poznání: na třetí čerstvé fixture model dosáhl 130/130 i **bez** coachingu a ve dvou po sobě jdoucích vzorcích – pravidla/task pipeline jsou tak ověřena mimo obě dosavadní fixture a 130/130 není jediný šťastný tah. Nejlepší CSS zůstává 130/130 pro všechny tři presety; regrese se zahazují dle README.

## Commity
`27be303` (feat(grade): treti fixture CZEK_COURSE_TRANSFER=2 – kola 93, 94) na `loop/czek-coaching`; dříve `8d32031` (kolo 92), `990c9e9` (BEST.md v repozitáři), `1c21433` (retry + cache hash), `39736af` (kolo 91). Strom čistý; grep kontrola klíčů v diffu prázdná.

## Co je otevřené příště
- **Persistovat důkazy okrajových případů:** smoke assertion na pole `attempts`/`finishReason` v round records a/nebo commited záznam pro 512-token empty-content případ (retry v něm nepomáhá – reasoning sežere vše).
- **Stabilita na starších fixturech:** opakovанé vzorky (např. vyšší teplota) na normal/transfer presetu pro dokreslení obrazu stability 130/130.
- Volitelně: coaching round na transfer2 (baseline je už 130, takže přínos coachingu by bylo třeba měřit na harder fixture).

Neověřené na tomto PC: nic – grader i trasa modelu běží native na Linuxu (Electron headless); testy vyžadující Windows se v repozitáři nejsou.
