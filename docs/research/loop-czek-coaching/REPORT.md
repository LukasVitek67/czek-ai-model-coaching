iteration: 79
branch: loop/czek-coaching
commit: bcb79f8 — `docs(loop): iteration 79 - formalize CLOSED status and incident criteria (judge 78)`
unpushed: 1 (bcb79f8; push dělá driver) | working tree: čistý | secret-scan diff čistý (jen „maxTokens“ řádky); klíče nespotřebovány; externí API: 0

## Splněný open item judge 78 (formální rozhodnutí o stavu smyčky)
Pravidla smyčky zakazují ptát se uživatele, takže iterace 79 rozhodla sama a zdokumentovala:
- **Rozhodnutí CLOSED:** smyčka je funkčně uzavřená — strop 130/130 od iterace 32, pravidla v11 vychozí, generalizace dokázána na 12 fixturách, suite 10/10, validátor/attempt-preservation/evidence-cache/grader-fallback ověřené naživo. Důsledek: **žádné další umělé iterace** (žádné nové fixture geometrie, stres batche, teplotní sweepy); jediná povolená aktivita je monitorovací kolo při incidentu nebo na žádost uživatele. O PR na main dělá uživatel.
- **Kritéria incidentů** (6 bodů: regrese skóre pod 130/130 s defaultem, finish≠stop/attempts>3×(1+vr), hash drift ≠ `6426ea60…`, suite fail nebo nový glitch třída mimo must-catch-glitches.cjs, fail-open validátoru, fixture drift, nedostupnost Strata API) + reakční protokol (reprodukce na cache, bisekce dle iterace 61, mustCatch i do smoke-negative sandboxu dle ponaučení 62). Dokument: `docs/research/loop-czek-coaching/loop-status-and-incident-criteria.md`.
- **Měření před uzavřením:** monitorovací kolo **420** (normal preset, default `env -u CZEK_MAX_TOKENS -u CZEK_TEMPERATURE`) = **130/130**, kategorie {}, errorCount 0, maxTokens=8192, attempts=1, vr=0, gradeOutputHash `6426ea60…` == baseline; BEST.md auto-refresh (normal best 417→420, tie-break novější). **Suite 10/10 PASS**; smoke 335 round records, 327 submisí clean, glitche 4/4 zachyceny, 0 FP, fixture coverage 12/12 (normal=420).
- Změny v commitu bcb79f8 (5 souborů, +297/−23): status dokument, evidence round-420.json, raw-420.txt + round-420.css, BEST.md. Živá kola: 1.

## Souhrn předchozího stavu (iterace 76–78, z BEST.md)
- Iterace 78: obnovení a ověření výchozího rozpočtu po max_tokens stressu — reziduální env prázdný, 3 živá kola s defaultem (417–419) = 3/3 perfect, attempts=1, vr=0, hash baseline; suite 10/10.
- Iterace 77: zachování rejected odpovědí (`raw-N.attemptK.txt`) doloženo naživo — kolo 416 (576 tokenů) validátor reálně chytil „unbalanced parentheses", vr=1, attempt1 ≠ finální, regenerace 130/130.
- Iterace 76: `generateWithRetry` vrací `rejected`, main() je ukládá; offline test 4/4 (core 9→10).
- Generalizace dokázána na 12 fixturách (transfer2–11 + fixtures), v11 = výchozí pravidla.

## Stav a open next
- Smyčka je **CLOSED** (rozhodnutí iterace 79): strop 130/130, kritéria incidentů formální; další iterace jen při incidentu podle dokumentu, jinak idle.
- Open (driver): push bcb79f8 + accepted report, patch report-before.md generování v iterateWork, objemový cap ~120 kB na diff.txt (dlouhodobé eskalace).
- Open (uživatel): otevřít PR na main (uzavření úkolů smyčky) — smyčka sama neposílá PR.
- Raw prvního pokusu kola 406 zůstává ztracen (data před opravou); od iterace 77 funkce doložena naživu (416).
- Živá kola iterace 79: 1; externí API: 0; klíče nespotřebovány.
