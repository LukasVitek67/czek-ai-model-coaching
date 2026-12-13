# Průběžná zpráva – smyčka czek-ai model coaching (iterace 4)

## Co se v této iteraci změnilo
1. **Dokončena TASK §2.4 – `BEST.md` v repozitáři** (open focus soudce 3 iterace v pořadí): nově `updateBest()` v `coach.mjs` čte záznamy kol z cache `docs/research/loop-czek-coaching/` (protože `results/` je v `.gitignore`), vybere **per preset nejlepší skóre** (remízu vyhrává novější kolo = poslední ověření) a zapíše `BEST.md` s vloženým neupraveným CSS + metadaty (model, finish_reason, attempts, coaching, zdroj). Vyřešen tie round 3/5: nejlepší normal = kolo 91 (130/130), nejlepší transfer = kolo 5 (130/130).
2. **Ověření měřením (před → po):** záznamy uváděly 130/130 pro obě best; přegrádování suspectů potvrdilo **round-91.css (normal) = 130/130, 0 chyb** a **round-5.css (transfer) = 130/130, 0 chyb**. Vložené CSS bloky v `BEST.md` jsou verifikovaně identické se `submissions/round-91.css` / `round-5.css`.
3. **ZjištěnáPast:** transfer CSS přegrádovaného bez `CZEK_COURSE_TRANSFER=1` dopadne na **80/130** (měří se proti jiné fixture) – do `BEST.md` je appendnutá varovná poznámka, jak best CSS správně grádnovat.
4. **Automatizace:** každé další kolo v `coach.mjs` aktualizuje `BEST.md` automaticky; flag `--refresh-best` doplní/regeneruje BEST.md bez volání modelu (takto nastaveno tentokrát). `node test/smoke.js` po změně skriptů prochází (`OK smoke: 390,750,1280`).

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
| 92* | — | — | — | *iterace 4 neměřila nové kolo modelu; měřila přegrádování best souborů: 130/130 + 130/130* |

Nejlepší CSS zůstává 130/130; regrese se zahazují dle README. TASK §2.4 (BEST.md v repozitáři) je uzavřena.

## Commity
`990c9e9` (feat: BEST.md v repozitáři – nejlepší CSS per preset, TASK 2.4) na `loop/czek-coaching`; dříve `1c21433` (retry + cache hash) a `39736af` (kolo 91). Strom čistý; grep kontrola klíčů v diffu prázdná (smyčka používá jen lokální Strata, `private/` nic neobsahuje).

## Co je otevřené příště
- **Změřit normal preset S coachingem** (baseline 130/130 existuje z kol 3/91; coached kolo by ověřilo rule pipeline na čerstvém měření, regresi zahodit dle README).
- Persist retry evidence pro okrajový případ 512 tokenů (prázdný obsah) – commited záznam, nebo smoke assertion na pole `attempts`/`finishReason` v round records.
- Volitelně: další čerstvá fixture, když normal/transfer dosáhly 130.

Neověřené na tomto PC: nic – grader i trasa modelu běží native na Linuxu (Electron headless); testy vyžadující Windows se v repozitáři nejsou.
