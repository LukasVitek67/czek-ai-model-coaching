iteration: 93
branch: loop/czek-coaching
commit: 0508f87 — `test(loop): end-to-end retry test proves coach.mjs regenerates degenerate responses (judge 92 item 3)`
unpushed: 1 (0508f87; push dělá driver) | working tree: čistý | secret-scan diff čistý; klíče nespotřebovány; externí API: 0; živá kola: 0

## Iterace 93 — end-to-end retry test: coach.mjs regeneruje degenerovanou odpověď (judge 92 bod 3)

- **Před:** HEAD f9c5c2a == origin (driver pushnul accepted 92), tree čistý, main nedotčen; Strata API 200; fixtureHash f7e9c3bb… == sha256(grade.cjs); kontrola (d) ve validátoru exists (iterace 92), ale chování celého main() u degenerované odpovědi nebylo end-to-end overeno; suite 10/10.
- **Důvod kroku (judge 92 bod 3):** dokončit fail-close obraz — ověřit, že coach.mjs po novém validátoru skutečně regeneruje u degenerované odpovědi, a zvážit případ „CSS jen v komentáři".
- **Nový test `test/degenerate-retry-e2e.js` (suite 10 → 11):**
  - **A (offline, 3 scénáře):** generateWithRetry na přesný text kola 442 → validationRetries=1, attempts=2, rejected uložen, výsledek == platná odpověď; kontrafaktual z historie (record round-442.json: před kontrolou (d) prolétla, vr=0, 13/130); „CSS jen v komentáři" (`/* TODO… */`) → 1 chyba „not CSS" — validator upravit nebylo potřeba, kontrola (d) jej už pokrývá.
  - **B (e2e přes stub Strata):** lokální stub HTTP server (CZEK_STRATA_URL, žádné volání skutečné Straty) + skutečný běh `coach.mjs --round 9001` (preset normal, v11, grader lokálně): exit 0, 130/130, vr=1, att=2, gradeOutputHash == baseline 6426ea60…, raw-9001.attempt1.txt zachoval degenerovaný text s hlavičkou `validation_problems: not CSS`, 2. request nese regenerační prompt citující kontrolu (d) → retry spustila именно ona; cleanup v finally + `--refresh-best` → BEST.md bajtově identický (ověřeno v testu).
- **Mutace kontroly (negative controls):** M1 zakázání kontrolu (d) → test SELŽE na A1; M2 odebrání writeAttemptFiles z main() → test SELŽE na ENOENT attempt1 (A projde); obě mutace vráceny (git diff prázdný) → test je citlivý na validátor i na e2e wiring.
- **Po:** suite **11/11 PASS** (exit 0); smoke 362 rec / 353 clean / glitche 5/5 / 0 FP / coverage 12/12 (identické s iterací 92, po testu žádný artefakt); css-validation 5/5 (205/207/2/348/442); e2e test 1,7 s (grader ~1,3 s). Ponaučení: spawnSync uvnitř testu deadlokuje stub server (blocked event loop) — nutný async execFile.
- **Závěr:** fail-close obraz kompletní — degenerované odpovědi (vč. komentář-only) validátor zachytí a celé main() je regeneruje a zachová glitch data; skóre se nemění (strop 130/130 od iterace 32), skripty (coach.mjs, cssvalidate.mjs, grade.cjs) nedotčeny, provozní teplota 0.2 nedotčena.
- **Změny:** test/degenerate-retry-e2e.js (nový), test/core-tests.json (10→11), evidence `docs/research/loop-czek-coaching/iteration-93-degenerate-retry-e2e.md`, NOTES.md. Skóre se nemění.
- **6 kritérií incidentu všechna NE** — smyčka zůstává CLOSED.

## Souhrn předchozího stavu

- Iterace 92: stres t=1.8 (kola 438–447) 7/9 perfect + fix validátoru kontrola (d) (degenerovaná odpověď kola 442, fail-open konec). Iterace 91: transfer8/9/10/11 pod v11 → fixtury 1–11 živě pokryty CELÉ pod v11. Iterace 90/89/88/85/83/82/80/79: monitoring + formální CLOSED; iterace 78: default budget 8192; iterace 87: transfer6/7; iterace 86: transfer2/3/4; iterace 84: transfer1.
- Generalizace dokázána na 12 fixtur; pod v11 živě všechny presety transfer1–11 + stres t=1.5; mez t=1.8 změřena (miss-rate 22,2 % vs. 0 % na t=1.5).

## Stav a open next

- Smyčka **CLOSED**: incident v iteraci 93 nenastal (suite 11/11, 0 drift, hash baseline, fixtureHash sedí, API 200); fail-close obraz dle judge 92 dokončen.
- Open (driver): pushnout 0508f87; opravit generování report-before.md v iterateWork (snapshot stale 6+ iterací); objemový cap ~120 kB na diff.txt.
- Open (user): otevřít PR na main a formálně retire smyčku dle `docs/research/loop-czek-coaching/loop-status-and-incident-criteria.md`.
- Open (loop): další teploty/varianty měřit jen na žádost nebo incident; mód „featured aspect-ratio:auto" sledovat, klauzula zatím nepotřebná.
- Raw prvního pokusu kola 406 remains lost (data před fixem); od iterace 77 funkce prokazána live (416).
- Live rounds iteration 93: 0 (jen stub e2e test, žádná volání skutečné Straty); external APIs: 0; keys not consumed.
