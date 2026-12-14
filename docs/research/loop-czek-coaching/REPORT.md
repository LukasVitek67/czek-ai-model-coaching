iteration: 92
branch: loop/czek-coaching
commit: 69a9f12 — `fix(loop): validator catches degenerate non-CSS response (round 442, t=1.8 stress)`
unpushed: 1 (69a9f12; push dělá driver) | working tree: čistý | secret-scan diff čistý (jen field name `maxTokens`); klíče nespotřebovány; externí API: 0; živá kola: 9

## Iterace 92 — stres t=1.8 odhalil 2 porážky + fix validátoru (degenerovaná odpověď)

- **Před:** HEAD 46543c0 == origin (driver pushnul accepted 91), tree čistý, main nedotčen; Strata API 200; fixtureHash f7e9c3bb… == sha256(grade.cjs); CZEK_* env 0.
- **Důvod kroku (judge 91 bod 3):** smyčka pokračuje → stres teploty. Zvoleno t=1.8 — nová mez nad dosud ověřené maximum t=1.5 (~24 kol pod v11 všechna perfect, iterace 67/68/75).
- **9 živých kol 438–447** (transfer5/8/11, v11, maxTokens 8192, t=1.8): **7/9 perfect (77,8 %)**, vse perfect kola have hash 6426ea60… == baseline, stop/1/vr=0/err=0.
  - **Kolo 441** (transfer8, **120/130**): známý mód „featured ztraci aspect-ratio" (`.card.featured{aspect-ratio:auto}`, 10x cardRatio) — první výskyt pod v11; klauzula nepridána (mód se drží mimo provozní teplotu 0.2, precedent iterací 72/73).
  - **Kolo 442** (transfer11, **13/130**) — **NOVÝ MÓD**: model místo CSS vrátil 30B prostý text `@container style placeholders`; finish=stop, attempts=1, vr=0. Validátor dosud prolétal (prázdné vyvážené `{}`/`()` kontroly (a)–(c) nepokryjí absenci CSS).
- **Fix (měřeno před po):** `validateCss(round-442.css)` → **[] před, 1 error po**. Přidána kontrola (d) do `cssvalidate.mjs` (odpověď bez jediného deklarčního bloku `{` = „not CSS" → coach regeneruje), klíč 442 do `test/must-catch-glitches.cjs` (single source of truth — sandbox kopie automaticky, raw-442.txt existuje), 2 nové unit kontroly + dynamická OK zpráva v `test/css-validation.js`.
- **Po:** css-validation **5/5 glitchů zachyceno** (205/207/2/348/442), **0 FP na 362 raw**; smoke 362 rec / 353 clean / coverage 12/12 (transfer5=445, transfer8=447, transfer11=446), known-failure 239/258/284/359 OK; **suite 10/10 PASS** (exit 0).
- **Závěr:** t=1.8 je mimo ověřenou obálku v11 (miss-rate 22,2 % vs. 0 % na t=1.5); provozní teplota 0.2 nedotčena, strop 130/130 od iterace 32 platí. Nový glitch 442 je now fail-close (regenerace), fail-open konec.
- **Změny:** cssvalidate.mjs, test/must-catch-glitches.cjs, test/css-validation.js, evidence `docs/research/loop-czek-coaching/iteration-92-t18-stress-validator.md`, cache round-438..447.json, submissions raw+css, BEST.md (auto: transfer5→445, transfer8→447, transfer11→446). Skóre se nemění.
- **6 kritérií incidentu všechna NE** — smyčka zůstává CLOSED.

## Souhrn předchozího stavu

- Iterace 91: transfer8/9/10/11 pod v11 (kola 433–437) = 5/5 perfect → fixture 1–11 pod v11 živě pokryty CELÉ. Iterace 90: transfer5 (431/432). Iterace 89/88/85/83/82/80/79: monitoring + formální CLOSED a 6 incident kritérií; iterace 78: default budget 8192 obnoven. Iterace 87: transfer6/7. Iterace 86: transfer2/3/4. Iterace 84: transfer1.
- Generalizace dokázána na 12 fixtur; pod v11 živě všechny presety transfer1–11 + stres t=1.5; nově změřena i mez t=1.8.

## Stav a open next

- Smyčka **CLOSED**: incident v iteraci 92 nenastal (suite 10/10, 0 drift, hash baseline, fixtureHash sedí, API 200); objevený mód 442 je zachycen a regenerován.
- Open (driver): pushnout 69a9f12; patch report-before.md generování v iterateWork (snapshot stale 5+ iterací); objemový cap ~120 kB na diff.txt.
- Open (user): otevřít PR na main a formálně retire smyčku dle `docs/research/loop-czek-coaching/loop-status-and-incident-criteria.md`.
- Open (loop): další teploty/varianty měřit jen na žádost nebo incident; mód „featured aspect-ratio:auto" sledovat, klauzula zatím nepotřebná.
- Raw prvního pokusu kola 406 remains lost (data před fixem); od iterace 77 funkce prokazána live (416).
- Live rounds iteration 92: 9 (kola 438–447, t=1.8, 7/9 perfect); external APIs: 0; keys not consumed.
