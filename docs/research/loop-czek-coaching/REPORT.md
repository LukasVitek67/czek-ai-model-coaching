# Průběžná zpráva – smyčka czek-ai model coaching (iterace 5)

## Co se v této iteraci změnilo
1. **Dokončen open focus soudce (iterace 3–4): změřeno normal preset S coachingem.** Nové kolo 92 běželo s obecnými pravidly z kola 5 (breakpointy na inline-size kontejneru, odvození gutteru z pozorování, konzistence na hranách), `max_tokens=8192`, teplota 0.2. Výsledek: **130/130, finish_reason=stop, attempts=1, 0 chyb** – rule pipeline je ověřena na čerstvém měření, ne jen na starém baseline.
2. **Nezávislost měření:** `submissions/round-92.css` se bajtově liší od `round-91.css` (nová odpověď modelu), takže 130/130 není opakování starého souboru, ale nové potvrzení.
3. **BEST.md** se aktualizoval automaticky `updateBest()` (remízu 130 vyhrává novější kolo → nejlepší normal je nyní kolo 92, transfer zůstává kolo 5, oba 130/130). Vložené CSS pochází z neupravené odpovědi modelu.
4. **Smoke test** (`node test/smoke.js`) prochází po změně (`OK smoke: 390,750,1280`). Kontrola diffu na klíče/tokeny prázdná (smyčka používá jen lokální Strata).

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

Nejlepší CSS zůstává 130/130 pro obě presety; regrese se zahazují dle README. TASK §2.4 (BEST.md v repozitáři) je uzavřena od iterace 4.

## Commity
`8d32031` (test(coach): kolo 92 – normal preset s coachingem 130/130, ověření rule pipeline) na `loop/czek-coaching`; dříve `990c9e9` (BEST.md v repozitáři), `1c21433` (retry + cache hash) a `39736af` (kolo 91). Strom čistý; grep kontrola klíčů v diffu prázdná.

## Co je otevřené příště
- **Persistovat důkazy okrajových případů:** smoke assertion na pole `attempts`/`finishReason` v round records (nebo commited záznam pro 512-token empty-content případ, kde retry nepomáhá – reasoning sežere vše).
- **Třetí čerstvá fixture:** nová varianta `CZEK_COURSE_TRANSFER=1` a měření na ní, aby se pravidla ověřila mimo dosavadní fixture (normal i transfer už mají 130/130).
- Volitelně: měření s vyšší teplotou / více vzorků pro ověření stability 130/130.

Neověřené na tomto PC: nic – grader i trasa modelu běží native na Linuxu (Electron headless); testy vyžadující Windows se v repozitáři nejsou.
