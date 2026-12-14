# Stav smyčky czek-coaching a kritéria incidentů (iterace 79)

Datum: 2026-12-14. Větev: loop/czek-coaching.

Tento dokument vyřizuje dlouhodobý open item „formální rozhodnutí o konci údržbového
režimu“ (judge 76 bod 1, 77 bod 3, 78). Pravidla smyčky zakazují ptát se uživatele,
takže rozhodnutí dělá iterace sama a je tady zdokumentované.

## 1. Rozhodnutí

Smyčka je **funkčně uzavřená** (CLOSED):

- Strop skóre **130/130** na skrytých šířkách dosažen a držen od **iterace 32**;
  od té doby se generalizace ověřuje jen na čerstvých fixturách a stresových kolách.
- Pravidla **v11** jsou vychozí; miss-rate sledovaných módů (2-track, aspect-ratio,
  paren, focusOutline) je 0 % na čerstvých kolách (iterace 67–68, 73, 75, 77–78).
- Generalizace dokázána na **12 fixturách** (normal + transfer…transfer11), suite 10/10.
- Validátor, zachování prvního pokusu, evidence cache, grader fallback, CLI guard
  jsou ověřené naživo (iterace 21, 53, 76–78).

Důsledek: **žádné další umělé iterace** (nové fixture geometrie, stres batche,
 teplotní sweepy). Jediná povolená aktivita je monitorovací kolo při incidentu
 (kritéria níže) nebo žádosti uživatele. Otevření PR na main dělá uživatel,
 smyčka push nedělá.

## 2. Kritéria incidentů (kdy smyčku znovu otevřít)

Incident = platí alespoň jedno z:

1. **Regrese skóre:** živé kolo s výchozím nastavením (default budget 8192, žádný
   CZEK_* override) dosáhne méně než 130/130 v libovolném presetu, nebo
   finish != stop / attempts > 3×(1+validationRetries).
2. **Hash drift:** gradeOutputHash optimálního řádku se liší od baseline
   `6426ea60…` u kola, které jiné chyby nemá (zmenil se grader, Chromium nebo fixture).
3. **Suite:** jakýkoli test z test/core-tests.json spadne (aktuálně 10/10), nebo
   smoke najde glitch třídu, kterou nechytá test/must-catch-glitches.cjs.
4. **Validátor:** reálná submise, kterou cssvalidate.mjs neschválí a grader ji
   přesto ohodnotí níže než 130/130 (fail-open validátoru).
5. **Fixture drift:** fixtureHash grade.cjs/seeds souhlasí s cache, ale publicRows
   seedů se změní bez záměrné změny (zmenil se environment/marker).
6. **Dostupnost:** lokální Strata API nedostupné nebo model smazán déle než
   jedno monitorovací okno (kolo nelze ověřit).

## 3. Reakce na incident

1. Nekódovat naslepo: reprodukovat na cachovaných kolech (`docs/research/.../round-N.json`)
   a pregradovat known-failure fixture.
2. Bisekovat (base + queries, single-char fixes) podle postupu iterace 61.
3. Nový failure mod zaznamenat do evidence + must-catch-glitches.cjs + smoke sandboxe
   (ponaučení iterace 62: každý mustCatch MUSÍ být zkopírován i do smoke-negative).
4. Až oprava prokáže čísla (před/po), teprve commitovat; iterace s opravou = jeden
   focused step s měřením.

## 4. Měření iterace 79 (ověření zdraví před uzavřením)

- Monitorovací kolo **420** (normal preset, default: `env -u CZEK_MAX_TOKENS -u CZEK_TEMPERATURE`):
  **130/130**, kategorie {}, errorCount 0, maxTokens=8192, attempts=1, vr=0,
  gradeOutputHash `6426ea60…` == baseline. BEST.md auto-refresh: normal best 420.
- Suite: **10/10 PASS** (smoke, smoke-negative, grader-fallback, css-validation,
  evidence-cache, prompt-hygiene, coach-cli, mutation-audit, hover-capability,
  attempt1-preservation). Smoke: 335 round recordů, 327 submisí clean, glitche 4/4,
  0 FP, fixture coverage 12/12 (normal=420).
- Externí API: 0; klíče nespotřebovány (jen lokální Strata).

Závěr: trasa je zdravá, rozhodnutí CLOSED + kritéria incidentů jsou formální.
Driver-side open items (push, report-before.md patch, diff.txt cap) zůstávají
u drivera a tento dokument jich neřeší.