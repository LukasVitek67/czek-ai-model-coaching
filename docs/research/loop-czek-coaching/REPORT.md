iteration: 84
branch: loop/czek-coaching
commit: e71c563 — `docs(loop): iteration 84 - transfer1 live rounds 422-424 all 130/130 (t=0.2/0.7/1.5, v11), suite 10/10, loop stays CLOSED`
unpushed: 1 (e71c563; push dělá driver) | working tree: čistý (jen gitignored results/) | secret-scan diff čistý; klíče nespotřebovány; externí API: 0; živá kola: 3

## Iterace 84 — živá měření transfer1 (CZEK_COURSE_TRANSFER=1), ne další idle monitoring pass
Podle judge 83 („měřit čerstvou transfer variantu místo dalších idle monitoring pass") a TASK §4 („pokud už model dosahuje 130, přidej čerstvou variantu a měř na ní"). Fixture '1' (transfer, prahy 600/900) naposledy živě měřena v éře pravidel v9 (kola 273/274/278, iterace 28–29); current default (v11 + validátor) na ní od té doby neživě neměřil.
- **Před:** HEAD 7161b0e == origin (driver pushnul accepted 83), main f844317 nedotčen, tree čistý; suite baseline z iterace 83 = 10/10 (336 rec), skripty od té doby neměněné.
- **Živá kola (Strata API lokální, model qwen4-35b-a3b-ud-iq4_xs, budget 8192, pravidla v11):** kolo 422 (t=0.2) = **130/130**, kolo 423 (t=0.7) = **130/130**, kolo 424 (t=1.5 stress) = **130/130** — 3/3 perfect, vse finish=stop, attempts=1, vr=0, errorCount 0, gradeOutputHash `6426ea60…` == baseline. Žádný nový failure mod; transfer1 generalizuje pod v11 i ve stresu t=1.5 bez klauzule.
- **Po:** suite **10/10 PASS** (exit 0 na všech 10 testech): 339 round records, 331 clean submisí, glitche 4/4 zachyceny, 0 FP, fixture coverage 12/12 (transfer=424), known-fail 239/258/284/359 bez změny, fixtury 130/130.
- **6 kritérií incidentu — všechna NE:** (1) skóre 130/130 (422–424, err 0); (2) finish=stop/maxTokens=8192/attempts=1/vr=0; (3) hash == baseline; (4) suite PASS, 0 nových glitchů; (5) validátor fail-close (css-validation PASS, mustCatch 4/4); (6) fixtureHash `f7e9c3bb…` == sha256(grade.cjs), Strata API 200 (loaded, context 131 072), CZEK_* env: 0.
- **Změny:** BEST.md transfer best 278 → 424 (130/130 tie-break newest), evidence `docs/research/loop-czek-coaching/iteration-84-transfer1-live.txt`, cache round-422/423/424.json, raw-422/423/424.txt, round-422/423/424.css (commit e71c563). Skripty nedotčeny. Skóre se nemění — strop 130/130 od iterace 32.

## Souhrn předchozího stavu (iterace 79–83, z BEST.md)
- Iterace 83: monitorovací check, suite 10/10, 6 kritérií NE, commit 68c6f33 (pushnut driverem jako 7161b0e).
- Iterace 82: monitorovací check bez živých kol; commit 6340571 (pushnut jako f3779f0).
- Iterace 81: monitorovací kolo 421 = 130/130; commit 17ac9d6 (pushnut jako 7157afb).
- Iterace 80: monitorovací check; commit d1d34e4 (pushnut jako fa8af06).
- Iterace 79: formální rozhodnutí CLOSED + 6 kritérií incidentů; kolo 420 = 130/130; commit bcb79f8.
- Iterace 78: obnovení výchozího rozpočtu — 3 živá kola (417–419) = 3/3 perfect.
- Iterace 77: zachování rejected odpovědí doloženo naživo (kolo 416, validátor chytil „unbalanced parentheses", regenerace 130/130).
- Iterace 76: `generateWithRetry` vrací `rejected`, main() je ukládá; offline test 4/4 (core 9→10).
- Generalizace dokázána na 12 fixturách (transfer2–11 + fixtures), v11 = výchozí pravidla; od iterace 84 i transfer1 ověřen pod v11 živě (3/3 včetně t=1.5).

## Stav a open next
- Smyčka je **CLOSED**: incident v iteraci 84 nenastal (suite 10/10, hash baseline, fixtureHash sedí, API dostupná); další povolená aktivita je jen monitorovací kolo při incidentu nebo na žádost uživatele. Judge 83 varuje: 4 idle monitoring iterace po sobě nic nepřidávají — další hodnota už jen z měření čerstvých variabilních podmínek na žádost.
- Open (driver): push e71c563 + accepted report, patch report-before.md generování v iterateWork (snapshot před iterací), objemový cap ~120 kB na diff.txt.
- Open (uživatel): otevřít PR na main a formálně retire-smyčku dle CLOSED dokumentu — smyčka sama neposílá PR.
- Raw prvního pokusu kola 406 zůstává ztracen (data před opravou); od iterace 77 funkce doložena naživu (416).
- Živá kola iterace 84: 3 (422–424, transfer1); externí API: 0; klíče nespotřebovány.
