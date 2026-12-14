iteration: 76
branch: loop/czek-coaching
commit: 0aa0426 — `feat(loop): iteration 76 - preserve validator-rejected first attempt as raw-N.attemptK.txt`
unpushed: 1 (0aa0426; push dělá driver, edb3cc7 už je na originu) | working tree: čistý | REPORT.md: bez změny (accepted report patří driverovi)

## Splněné body judge 75
- **Bod 2 (hlavní):** open item iterace 75 vyřízený — první (validátorom chybený) pokus se už ztrácí přepsáním regenerace. `generateWithRetry` v coach.mjs vrací pole `rejected` (validací chycené odpovědi) a `main()` je ukládá jako `raw-<kolo>.attempt<k>.txt` s hlavičkou `finish_reason + validation_problems`. Scan čísel kol (`^raw-\d+\.txt$`) attempt soubory ignoruje, takže round numbering ani stávající testy se nemění.
- **Bod 1:** rozpor BEST.md best-round oficiálně urovnán v NOTES — repo BEST.md (auto-refresh) pro transfer11 uvádí best = **kolo 410** (tie-break novější, řádky 241/243), report iterace 75 „406“ byl nepřesný detail, ne fabrikovaný výsledek.

## Měření před → po
- **Před:** kolo 406 (iterace 75) — validátor při t=1.5 chytil glitch prvního pokusu (attempts=2, vr=1), finální submise 130/130, ale raw prvního pokusu byl přepsán → glitch data nenávratně ztracena.
- **Po:** nový offline test `test/attempt1-preservation.js` (stub callModel, **0 volání Strata, 0 živých kol**): **4/4 scénářů OK** — (1) glitch+regenerace: rejected=1, text rejectu == první odpověď, vr=1, attempts=2; (2) platna od prvního: rejected=0; (3) obě neplatné: retry cap, rejected=1; (4) writeAttemptFiles zapíše `raw-406.attempt1.txt` s hlavičkou a scan regex attempt soubor ignoruje / `raw-406.txt` dál čte.
- **Regrese:** suite **10/10 exit 0** (dřív 9/9; +attempt1-preservation): smoke, smoke-negative, grader-fallback, css-validation, evidence-cache, prompt-hygiene, coach-cli, mutation-audit, hover-capability. CLI guard beze změny: `--help` exit 0, neznámý flag exit 2, `--dry-run` OK.
- Skóre benchmarku: strop **130/130 od iterace 32 nezměněn** (pred i po; žádná新的 geometrie dle judge 74).

## Změny v repozitáři (commit 0aa0426, 4 soubory, +138/−6)
- coach.mjs (+33/−6: rejected + writeAttemptFiles + export/isMain guard), test/core-tests.json (9→10), test/attempt1-preservation.js, evidence docs/research/loop-czek-coaching/iteration-76-attempt1-preservation.txt
- Secret-scan nových/změněných souborů čistý; klíče nespotřebovány (private/keys.json nečteno); externí API: 0.

## Stav a open items
- Loop zůstává v **údržbovém režimu** dle judge 74/75: score strop 130/130, generalizace dokázána na 12 fixturách, nové fixture geometrie se nepridávají; další iterace jen monitoring při incidentu, jinak idle.
- Open drobnost vyřízena touto iterací (raw attempt preservation); **raw prvního pokusu kola 406 zůstává ztracen** (data před opravou) — oprava platí od dalších kol s validačním retry.
- Open (mimo pravomoc smyčky): push 0aa0426 a accepted report (driver); driver-side patch report-before.md v iterateWork a objemový cap ~120 kB na diff.txt (eskalováno dříve); formální stop/PR rozhoduje uživatel.
- Živá kola tato iterace: 0; externí API: 0.
