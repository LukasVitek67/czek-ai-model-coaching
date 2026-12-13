# Průběžná zpráva – smyčka czek-ai model coaching (iterace 3)

## Co se v této iteraci změnilo
1. **Retry v `coach.mjs` při `finish_reason=length`** (dřív se useklá odpověď podepsala jako běžná): nově `generateWithRetry` – při useknutí pošle pokračovací instrukci (max 3 pokusy), text spojí a počet pokusů zapíše do `results/round-N.json` i hlavičky `raw-N.txt`. `max_tokens` je теперь nastavitelné přes `CZEK_MAX_TOKENS` (výcho 8192), aby šlo useknutí uměle otestovat.
2. **Evidence cache řízená hashem fixture:** místo věčného mergování platí cache jen do té doby, než souhlasí `fixtureHash` (sha256 obsahu `grade.cjs`); po skutečné změně fixture se pozorování stáhnou znova. Mtime by po git checkoutu lhal, proto hash.
3. **Měření – retry cesta (kolo 90, `CZEK_MAX_TOKENS=2048`, normal, bez coachingu):** pokus 1 usekl (`length`), pokus 2 odpověď dotočil (`stop`), spojené CSS **95/130**, záznam `attempts: 2`. Dřív bychom useklou CSS nechal grádnout jako běžnou (srov. kolo 1–2: 53, 68/130). Pri 513 tunech model vrací prázdný obsah (reasoning sežere celý rozpočet) – retry tam nepomáhá, chybová zpráva теперь uvádí počet pokusů.
4. **Měření – happy path po úpravách (kolo 91, normal, default 8192, bez coachingu):** **130/130**, `finish=stop`, `attempts=1`, 0 chyb – změny main cestu nerozbily, regrese nevznikla.
5. **Cache ověřena:** starší cache bez hashem se v příštím běhu stáhne znova (0,9 s), další běhy ji复用í (0,11 s). `node test/smoke.js` po změně skriptů prochází (`OK smoke: 390,750,1280`).

## Čísla před → po (130 testů, skryté šířky, grader v Chromium)
| kolo | preset | coaching | max_tokens | skóre |
|------|---|---|---|---|
| 1 | normal | ne | 2048 | 53/130 (useklý CSS) |
| 2 | normal | ano | 2048 | 68/130 (useklý CSS) |
| 3 | normal | ne | 8192 | **130/130** – baseline bez coachingu |
| 4 | transfer | ne | 8192 | 91/130 |
| 5 | transfer | ano (obecná pravidla) | 8192 | **130/130** – finish=stop, 0 chyb |
| 90 | normal | ne | 2048 (test retru) | 95/130 – pokus 1 usekl, pokus 2 dotočil (attempts=2) |
| 91 | normal | ne | 8192 | **130/130** – happy path po úpravách (attempts=1) |

Nejlepší CSS zůstává 130/130 (kolo 3 normal, kolo 5 transfer); regrese se zahazují dle README.

## Commity
`1c21433` (feat: retry při useknuté odpovědi + cache řízená hashem fixture) a `39736af` (test: kolo 91 happy path 130/130) na `loop/czek-coaching`. Strom čistý; grep kontrola klíčů v diffu prázdná (smyčka používá jen lokální Strata, `private/` nic neobsahuje). Kola 90/91 jsou záměrně oddělená čísla testovacích kol, ať se náměří do pořadí 1–5.

## Co je otevřené příště
- **`BEST.md` v repozitáři (TASK §2.4, focus #1 soudce):** nejlepší skóre 130 je tie – kolo 3 (normal) a kolo 5 (transfer); vyřešit uložení per-preset (nebo nejvyšší skóre) a formát (čisté CSS vs. markdown).
- **Zopakovat měření na normal presetu S coachingem** – baseline 130/130 má kolo 3, s coachingem normal zatím neměřeno; regresi zahodit dle README.
- Volitelně: ověřit chování při dále rostoucím počtu tokenů / přidat další fixture.

Neověřené na tomto PC: nic – grader i trasa modelu běží native na Linuxu (Electron headless); testy vyžadující Windows se v repozitáři nejsou.
