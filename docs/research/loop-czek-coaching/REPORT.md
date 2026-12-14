iteration: 87
branch: loop/czek-coaching
commit: 1c3f16c — `docs(loop): iteration 87 - live rounds transfer6/7 under v11, 3/3 perfect (130/130, 150/150), suite 10/10, incident criteria all NE`
unpushed: 1 (1c3f16c; push dělá driver) | working tree: čistý | secret-scan diff čistý; klíče nespotřebovány; externí API: 0; živá kola: 3

## Iterace 87 — živá měření transfer6/transfer7 pod v11 (poslední 2 z judge-85 seznamu, dle judge 86 bod 1)
Judge 86 instruct: „Measure transfer6 and transfer7 live under v11 — the last two untested variable conditions from the judge-85 list." Tyto presety naposledy živě prošly v éře v10 (transfer6: iterace 36, kola 328–333; transfer7: iterace 58–64, kola 338/364); od zavedení v11 (iterace 65) živě neměřeny.
- **Před:** HEAD 58238f1 (driver pushnul accepted 86 = ca29a77), tree čistý; suite baseline 10/10 (342 rec); Strata API 200, CZEK_* env 0.
- **Živá kola (default budget 8192, pravidla v11):** kolo 428 (transfer6, t=0.7) = **130/130**, kolo 429 (transfer7, t=0.7, 15 testů/šířka incl. :hover/:active) = **150/150**, kolo 430 (transfer6, t=1.5 stress) = **130/130** → **3/3 perfect**, vse finish=stop / attempts=1 / vr=0 / err=0 / maxTokens=8192; hash 6426ea60… == baseline (transfer6), 10a912df… == hash předchozího transfer7 kola 364 (odlišný baseline fixture 7 s 15 testy je v pořádku), kategorie {} — **0 nových failure modů**. Tím je seznam judge-85 variabilních podmínek (transfer1/2/3/4/6/7) pod v11 pokryt celý.
- **Po:** suite **10/10 exit 0** (smoke: 345 rec — 342+3, 337 clean, glitche 4/4, 0 FP, coverage 12/12 transfer6=430 transfer7=429, known-fail 239/258/284/359 bez změny, fixtury 130/130). 6 kritérií incidentu všechna NE (fixtureHash f7e9c3bb… == sha256(grade.cjs), API 200, env 0) — smyčka zůstává CLOSED.
- **Změny:** evidence `docs/research/loop-czek-coaching/iteration-87-transfer67-live.txt`, cache round-428/429/430.json, raw-428/429/430.txt, round-428/429/430.css, BEST.md auto-update (transfer6→430, transfer7→429). Skripty nedotčeny. Skóre se nemění — strop 130/130 od iterace 32.

## Souhrn předchozího stavu (iterace 79–86, z BEST.md)
- Iterace 86: živá měření transfer2/3/4 pod v11 (kola 425–427) = 3/3 perfect, commit ca29a77 (pushnut jako 58238f1).
- Iterace 85: monitoring check v CLOSED režimu, suite 10/10, 6 kritérií NE, commit 4b14ddf.
- Iterace 84: live transfer1 (CZEK_COURSE_TRANSFER=1) pod v11: kola 422–424 (t=0.2/0.7/1.5) = 3/3 perfect, commit e71c563.
- Iterace 83/82: monitoring checks, suite 10/10, commity 68c6f33 / 6340571 (pushnuty).
- Iterace 81: monitoring kolo 421 = 130/130. Iterace 80/79: monitoring + formální CLOSED rozhodnutí + 6 incident criteria.
- Iterace 78: obnoven default budget — 3 live kola (417–419) = 3/3 perfect.
- Iterace 77/76: zachování rejectnutých pokusů dokázáno live (kolo 416) + offline test 4/4 (core 9→10).
- Generalizace dokázána na 12 fixtur (transfer1–11 + fixtures); pod v11 živě ověřeny transfer1/2/3/4/6/7 + stres t=1.5.

## Stav a open next
- Smyčka je **CLOSED**: v iteraci 87 incident nenastal (suite 10/10, hash baseline, fixtureHash sedí, API dostupné); judge-85 seznam neoverených variabilních podmínek je now pokryt celý — další čerstvá měření mají smysl jen na žádost nebo při incidentu.
- Open (driver): push 1c3f16c + accepted report, patch report-before.md generování v iterateWork (snapshot před iterací), objemový cap ~120 kB na diff.txt.
- Open (user): otevřít PR na main a formálně retire-smyčku dle CLOSED dokumentu — loop sám PR neposílá.
- Raw prvního pokusu kola 406 remains lost (data před fixem); od iterace 77 funkce prokazána live (416).
- Live rounds iteration 87: 3; external APIs: 0; keys not consumed.
