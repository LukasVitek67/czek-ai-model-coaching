# Průběžná zpráva – smyčka czek-ai model coaching (iterace 1)

## Co se v této iteraci změnilo
1. **Nový skript `coach.mjs`** – jedno kolo coachingu: prompt postavený jen z fixture (markup + veřejná pozorování z `--evidence` + prahy kontejneru, žádné cílové CSS ani skryté šířky) → volání lokálního Strata API (`http://127.0.0.1:47831/v1`, model `qwen4-35b-a3b-ud-iq4_xs`) → uložení `submissions/round-N.css` (+ surová odpověď s `finish_reason`) → známka `grade.cjs --grade` → zápis `results/round-N.json` a cache do `docs/research/loop-czek-coaching/`. Chyby graderu se automaticky kategoriizují (šířka / rozložení / barva / ohraničení / přetečení).
2. **Oprava gradru pro Linux** (`grade.cjs`): Electron bez SUID sandbox na tomto PC padal; na Linuxu se teď automaticky nastaví `ELECTRON_DISABLE_SANDBOX=1`. `node test/smoke.js` prochází (390, 750, 1280).
3. **Nalezený limit a odstraněn:** Strata engine započítává *reasoning tokeny* do `max_tokens`. Při `max_tokens=2048` se odpověď modelu usekla uprostřed rule (model nestihl dokonal stylesheet). Po zvednutí na `8192` (a pokynu k kompaktnímu CSS) odpověď dostane `finish_reason: stop` a je kompletní.

## Čísla před → po (130 testů, skryté šířky, grader v Chromium)
| kolo | preset | coaching | max_tokens | skóre |
|---|---|---|---|---|
| 1 | normal | ne | 2048 | **53/130** (useklý CSS: chyběly barvy, breakpoints, gutter +16px) |
| 2 | normal | ano (obecná pravidla) | 2048 | **68/130** (useklý CSS; opravená šířka main) |
| 3 | normal | ne | 8192 | **130/130** – čistý baseline bez coachingu |
| 4 | transfer | ne | 8192 | **91/130** |

Kategorie chyb v přenosovém kole 4: rozložení 30 (off-by-one na hranách breakpointů – prahy platí pro *container* inline size, ne viewport; např. viewport 671 → container 600), šířka 9 (model si systematicky zmenšil `main` o 15px – špatný odhad gutter 56px z pozorování). Barvy, focus outline ani přetečení v přenosu už Chorva – paletu z pozorování model správně převzal.

## Commit
`8cefbba` na `loop/czek-coaching` (feat: skript coach.mjs + měření okruhů 1–4). Smoke test po změně skriptů běží. Klíče: žádné se v repozitáři neobjevily (grep kontrola prázdná; smyčka používá jen lokální Strata).

## Co je otevřené příště
- **Coaching kolo na transfer presetu (91 → cil 130):** obecné pravidlo o tom, že prahy kontejnerových dotazů platí pro inline size kontejneru (šířka viewportu minus scrollbar a gutter), a jak odvodit gutter z veřejných pozorování (main = viewport − scrollbar − 2×gutter).
- Zopakovat měření na normal presetu s coachingem po oprávce (round 3 je nyní reference 130/130; regresi zahodit dle README).
- Volitelně: overit chování pri stale rostoucim poctu tokenů / pripadnej dalsi fixture.

Neověřené na tomto PC: nic – grader i trasa modelu beží native na Linuxu (Electron headless).
