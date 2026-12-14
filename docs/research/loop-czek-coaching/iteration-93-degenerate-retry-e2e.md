# Iterace 93 — end-to-end retry test: coach.mjs regeneruje degenerovanou odpověď (judge 92 bod 3)

## Problém

Iterace 92 přidala do validátoru kontrolu (d) (odpověď bez deklarčního bloku `{` = „not CSS"),
která zachytila degenerovanou odpověď kola 442 (`@container style placeholders`, 30 B, 13/130
při t=1.8). Judge 92 bod 3 ale požadoval dokončit fail-close obraz: **ověřit, že coach.mjs
po novém validátoru skutečně regeneruje** — tj. end-to-end důkaz přes celé `main()`, ne jen
unit kontrolu `validateCss()`. Druhická část: zvážit test na „CSS jen v komentáři".

## Řešení

Nový test `test/degenerate-retry-e2e.js` (core suite 10 → 11):

**Část A (offline, 3 scénáře):**
- A1) `generateWithRetry` s degenerovanou odpovědí (přesný text kola 442) první a platnou
  (round-421.css) druhou → validationRetries=1, attempts=2, rejected[0].text == degenerovaný
  text, výsledek == platná odpověď.
- A2) kontrafaktual z historie: kolo 442 za validátoru PŘED kontrolou (d) odpověď prolétla
  (record round-442.json: validationRetries=0, 13/130); dnes `validateCss` vrací přesně 1 chybu.
- A3) „CSS jen v komentáři" (`/* TODO: add styles later */`) → 1 chyba „not CSS" (kontrola (d));
  fail-close tak pokrývá i tento případ, validator upravit nebylo potřeba.

**Část B (end-to-end přes stub Strata):**
- Lokální stub HTTP server (`node:http`, CZEK_STRATA_URL): GET /v1/models → stub-model;
  POST /chat/completions → 1. volání degenerovaný text (kolo 442), 2. volání round-421.css.
  Žádné volání skutečné Straty, žádná externí API.
- Skutečný běh `node coach.mjs --round 9001` (preset normal, pravidla v11, grader lokálně):
  - exit 0, stdout `130/130`;
  - record: validationRetries=1, attempts=2, score 130/130, gradeOutputHash ==
    baseline 6426ea60… (round-421), reportedModel=stub-model;
  - `raw-9001.attempt1.txt` zachoval degenerovaný text + hlavniku `validation_problems: not CSS`;
  - `raw-9001.txt` hlavička `attempts: 2 validationRetries: 1`;
  - kauzalita: 2. request nese regenerační prompt citující „not CSS: response contains no
    declaration block" → retry spustila саме kontrola (d);
  - cleanup v `finally`: stub artifacty (submissions/results/cache round-9001) smazány a
    `--refresh-best` → BEST.md bajtově identický s předtestním stavem (ověřeno v testu).

## Mutace kontroly (negative controls, obě provedeny a vrátány)

- **M1** — zakázání kontrolu (d) ve cssvalidate.mjs (`if (false && firstOpen === -1)`):
  test SELŽE na `A1) validationRetries=1` → test je citlivý na validátorový fix.
- **M2** — odebrání `writeAttemptFiles(...)` z main() v coach.mjs:
  test SELŽE na `ENOENT raw-9001.attempt1.txt` (část A projde) → test je citlivý na
  end-to-end wiring zachování attempt souborů.
- Po obou mutacích git diff na dotčených souborech prázdný (restore ověřen).

## Čísla před → po

- Před: suite 10/10; fail-close image validátor (d) jen na úrovni `validateCss` (iterace 92),
  end-to-end chování main() u degenerované odpovědi neovereno.
- Po: suite **11/11 PASS** (exit 0); smoke 362 rec / 353 clean / glitche 5/5 / 0 FP /
  coverage 12/12 (identické s iterací 92, žádný artefakt po testu nezůstal);
  css-validation 5/5 glitchů (205/207/2/348/442); nový e2e test 1,7 s (grader ~1,3 s).
- Skóre se nemění (strop 130/130 od iterace 32); BEST.md bez změny; živá kola 0;
  externí API 0; klíče nespotřebovány.

## Změny

- `test/degenerate-retry-e2e.js` (nový test), `test/core-tests.json` (10 → 11),
  tento evidence soubor, NOTES.md, BEST.md (report). Skripty (coach.mjs, cssvalidate.mjs,
  grade.cjs) nedotčeny.