# Průběžná zpráva – smyčka czek-ai model coaching (iterace 22)

## Co se v této iteraci změnilo
1. **Fallback graderu rozšířen na timeout/signal** (poslední dlouhodobá hygiene položka z otevřených bodů iterace 21):
   - `grade.cjs`: podmínka fallbacku (headless → bez flagu) je teď `result.error || result.signal` – dosud pokrývala jen spawn error; usmrcení signálem bez timeoutu (OOM kill, `error=null`, signal=SIGKILL) fallback nespustilo. Timeout je přepnitelný přes `CZEK_GRADER_TIMEOUT_MS` (default 25000 ms).
   - `coach.mjs`: nový helper `runGrader()` – jedno zopakování při `r.error || r.signal`, timeout `CZEK_GRADER_TIMEOUT_MS` (default 120000 ms); používá ho `publicRows()` i `grade()`. Dřív mrtvý grader hodil bez retry („grader nevrátil publicRows") a celé kolo tim padem zahodilo.
   - Nový test `test/grader-fallback.js` (deterministický, fake electron přes `ELECTRON_OVERRIDE_DIST_PATH`): scénáře A) hang→timeout fallback, B) self-SIGKILL→signal fallback, C) coach `--dry-run`, kde fake zabije rodice SIGKILLem → retry `runGrader()`.
   - **Měření (Node 26.13.1):** PŘED – A projela (exit 0, 2 volání, ~25 s), **B selhala (exit 1, 1 volání)**, **C selhala (exit 1, 1 volání, 0,2 s**; varianta hang: exit 1, 2 volání, 50,2 s – grade.cjs vycerpá vnitřní retry 2×25 s a coach retry nemá). **PO: všech 3 scénářů pass, celý test 1,0 s** (timeouty sníženy přes env na 400/500 ms).
   - Ponaučení z testování: (1) stub Strata server musí běžet v samostatném procesu – `spawnSync` blokuje event loop testu a `fetch(/models)` by nikdy nedostala odpověď (naměřeno: 180 s deadlock, 0 volání); (2) stdout falešného electrona unika přes zděděné fd (stdio:'inherit') i po zabití rodice – fake po kill nesmí vypsat `publicRows`, jinak by starý coach „uspěl" z unikalého výstupu (naměřeno: exit 0 při killparent bez `exit 1`).
2. **Sanity měření na živém kole:** kolo 247 (normal), t=0.2, vestavěné pravidlo v7: **130/130**, finish=stop, attempts=1, validationRetries=0, 0 chyb. Změna grade.cjs invalidovala evidence cache (fixtureHash `df662a93…` → `b1aa6476…`) a evidence-normal.json se znovu stáhla. `node test/smoke.js` OK (163 round records); grep diffů na klíče/tokany prázdný.
3. **BEST.md se auto-updatoval:** normal best = 130/130, kolo 247 (remíza newer-wins).
4. **Stav worktree:** commit `74f1471` na `loop/czek-coaching`, strom čistý; worker iteration 22 nestihla sepjat report ani commit pushnout – viz otevřené body.

## Čísla před → po (130 testů, skryté šířky, grader v Chromium/Electron headless)
| kolo | preset | pravidla | teplota | skóre |
|------|---|---|---|---|
| 98–104 | transfer3 | baseline/v1 | 0.2/0.7 | baseline průměr 104; v1 122,25 (3/4) |
| 105–111 | transfer3 | v2 (+100vw) | 0.2 | 6/7 perfect, průměr 128,71 |
| 112–129 | transfer3 | v4 (+2-track stav, +minmax(0,1fr)) | 0.2/0.7 | 18/18 perfect, průměr 130,00 |
| 4/97/134–136 | transfer | baseline | 0.2 | průměr 108,8 (1/5) |
| 137–147 | transfer | v4 | 0.2/0.7 | 127,5 (7/8) / 124,0 (1/3) |
| 148–167 | transfer | v5 | 0.2/0.7 | **20/20 perfect, průměr 130,00** |
| 168–170 | transfer3 | v5 | 0.2 | 3/3 perfect (regrese 0) |
| 171–181 | normal | v5 (vestavěné) | 0.2/0.7 | 5/7 perfect, průměr 127,0 |
| 175–184 | transfer2 | v5 (vestavěné) | 0.2/0.7 | 7/7 perfect, průměr 130,00 |
| 185–197 | transfer/normal | v6 | 0.2/0.7 | 3/3 / 8/10 perfect, průměr 122,2 (2× gutter 48 px) |
| 198–215 | normal/transfer/transfer3 | v7 | 0.2/0.7 | 16/18 perfect (2 model glitchi: 73, 77) |
| 216–229 | normal | v7 (vestavěné výchozí) | 0.2/0.7 | 14/14 perfect, průměr 130,00, 0 glitchů |
| 230–244 | transfer/transfer3 | v7 (vestavěné výchozí) | 0.2/0.7 | 14/15 perfect, průměr 129,93 (1× 129 overflow 320 px) |
| 245–246 | normal/transfer3 | v7 + validátor CSS | 0.2 | 2/2 perfect, 130,00; validace: 2/2 glitchů zachyceno, 0 FP/159 raw |
| **247** | **normal** | **v7 + grader fallback/retry** | **0.2** | **130/130, finish=stop, attempts=1; test grader-fallback 3/3 pass (před: 1/3)** |

Shrnutí: vestavěné pravidlo v7 je ověřeno na všech třech presetech (celkem 30/32 perfect napříč sérií); glitche z kol 205/207/239 řeší deterministický validátor s regenerací; mrtvý/hangující grader od této iterace zvládne fallback v grade.cjs i retry v coachovi.

## Commits
`74f1471` (fix(grader): fallback na timeout/signal, retry mrtveho graderu v coachovi; kolo 247) na `loop/czek-coaching` – **lokální, zatím neposlaný na origin** (origin je na `6e2d2d2` = iterace 21 accepted); dříve `95d6456`, `785bbe7`, `1ea7a08`, `530fef6`, `7f839e7`, `b58dba0`, `d92bbb8`, `d944bbf`, `47c6f8e`, `990c9e9`, `6bc3d6a`, `a217a39`, `1a229bf`, `4f07565`, `d0f4aef`, `78885ea`, `6082a64`, `430ade4`, `f77fa96`. Strom čistý.

## Co je otevřené příště
- **Pushnout commit `74f1471` na origin/loop/czek-coaching** – worker iteration 22 doběhl bez reportu a commit zůstal jen lokálně (worktree je čistý, obsah je hotový a otestovaný).
- **`cssvalidate.mjs` zapojit do `test/smoke.js` jedním příkazem**, aby loop driver kontroloval glitche automaticky (dnes samostatný test `node test/css-validation.js`).
- **Fixture-variant coverage v `test/smoke.js` jedním příkazem** pro všech 4 variant (reference + rekonstrukce) – dlouhodobě otevřené.
- Glitche jsou vzácné (3/49 kol v7 napříč presety), takže měření RegRese validátoru na živých kolech je statisticky slabé – důkaz je v deterministickém testu na skutečných glitchech (2/2) a nule false positive.

Neověřené na tomto PC: nic – grader i trasa modelu běží native na Linuxu (Electron headless); testy vyžadující Windows se v repozitáři nejsou.
