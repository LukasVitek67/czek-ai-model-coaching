# Iterace 92 — stres na teplotě t=1.8 (nová mez) + validátor: degenerovaná odpověď (kolo 442)

Důvod kroku (judge 91 bod 3): smyčka pokračuje → měřit novou čerstvou variaci nebo stres
teploty. Zvolen stres t=1.8 — dosud ověřené maximum bylo t=1.5 (iterace 67/68/75: ~24 kol
pod v11 všechna perfect). Cíl: zjistit, kde se miss-rate láme, a zachytit nové glitche.

Před stav: HEAD 46543c0 (driver pushnul accepted 91) na loop/czek-coaching, tree čistý,
main nedotčen. Strata API 127.0.0.1:47831/v1/models → 200. CZEK_* env: 0 (jen inline).
fixtureHash sha256(grade.cjs) = f7e9c3bb52f8… (grade.cjs v iteraci neměnný).

## Živá kola (v11, maxTokens 8192, t=1.8) —kola 438–447

| kolo | preset     | skóre   | profil                          | hash     |
|------|------------|---------|---------------------------------|----------|
| 438  | transfer5  | 130/130 | stop/1/vr=0/err=0               | 6426ea60 |
| 439  | transfer5  | 130/130 | stop/1/vr=0                     | 6426ea60 |
| 440  | transfer8  | 130/130 | stop/1/vr=0                     | 6426ea60 |
| 441  | transfer8  | 120/130 | 10x cardRatio(auto/4÷3)         | 7f09545f |
| 442  | transfer11 | 13/130  | NG — placeholder text, viz níže | 6a605cfe |
| 443  | transfer11 | 130/130 | stop/1/vr=0                     | 6426ea60 |
| 444  | transfer8  | 130/130 | stop/1/vr=0                     | 6426ea60 |
| 445  | transfer5  | 130/130 | stop/1/vr=0                     | 6426ea60 |
| 446  | transfer11 | 130/130 | stop/1/vr=0                     | 6426ea60 |
| 447  | transfer8  | 130/130 | stop/1/vr=0                     | 6426ea60 |

Výsledek: **7/9 perfect (77,8 %)** vs. t=1.5: ~24/24 perfect pod v11. Miss-rate na t=1.8
= 2/9 (22,2 %) — t=1.8 je mimo ověřenou obálku; provozní teplota zůstává 0.2.

## Analyzované porážky

**Kolo 441 (transfer8, 120/130):** známý mód „featured ztraci aspect-ratio" —
`.card.featured{…aspect-ratio:auto…}` (bazová rule i CQ blok), 10x cardRatio na všech
skrytých šířkách. První výskyt módu pod v11; jediný předchozí výskyt byl kolo 395 (pre-v11,
t=0.7). Klauzula nepridávána (mód se drží mimo provozní teplotu; precedent iterací 72/73).

**Kolo 442 (transfer11, 13/130) — NOVÝ MÓD:** model místo CSS vrátil 30B prostý text
`@container style placeholders` (finish=stop, attempts=1, vr=0). Validace dosud prolétla:
`{}` i `()` jsou vyvážené (prázdné), kontroly (a)–(c) hledají poškozené CSS, ne absenci.
Měřeno: `validateCss(round-442.css)` → **[] před fixem, 1 error po fixu**.

## Fix: validátor (d) „not CSS / degenerovaná odpověď"

- `cssvalidate.mjs`: nová kontrola (d) — pokud v odpovědi (po odebrání komentářů) není
  jediný `{`, není to deklarční blok → error `not CSS: response contains no declaration
  block`. Coach.mjs při validaci regeneruje (max 1x), takže podobná odpověď už nedostane
  13/130, ale regenerát.
- `test/must-catch-glitches.cjs`: přidán klíč 442 (single source of truth, iterace 63) —
  smoke-negative sandbox ho zkopíruje automaticky (raw-442.txt existuje).
- `test/css-validation.js`: 2 nové unit kontroly (placeholder → 1 error, CSS jen v
  komentáři → 1 error) + OK zpráva již není hardcodovaná na starý seznam glitchů.

Měření po fixu:
- css-validation: 362 raw souborů, glitche **5/5 zachyceny** (205/207/2/348/442),
  **0 falešných poplachů**, známé neúspěšné kolo 4/4, unit OK.
- smoke: 362 rec, 353 clean, glitche 5/5, 0 FP, coverage 12/12 (transfer5=445
  transfer8=447 transfer11=446), known-failure 239/258/284/359 + fixtury OK.
- **Suite 10/10 PASS** (všechny testy exit 0).

## Incident kritéria (6) — všechna NE, smyčka zůstává CLOSED

1) suite PASS 10/10; 2) fixtureHash f7e9c3bb… == sha256(grade.cjs); 3) Strata API 200;
4) CZEK_* env 0; 5) baseline hash 6426ea60 sedí u všech perfect kol; 6) validátor fail-close
(442 nyní fail-close, 0 FP). Žádná regrese skóre BEST (strop 130/130 od iterace 32).

BEST.md (auto, tie-break newest): transfer5→445, transfer8→447, transfer11→446.

Změny: cssvalidate.mjs, test/must-catch-glitches.cjs, test/css-validation.js, evidence
(tento soubor), cache round-438..447.json, submissions raw+css, BEST.md.
Živá kola: 9; externí API: 0; klíče nespotřebovány.

Open: driver-side report-before snapshot + diff cap; uživatel PR/retire. T=1.8 stres
zůstal zdokumentován jako mimo-obálkový; další teploty měřit jen na žádost/incident.