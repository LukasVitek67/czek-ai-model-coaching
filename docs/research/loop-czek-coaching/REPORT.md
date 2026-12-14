iteration: 77
branch: loop/czek-coaching
commit: 7f9284c — `feat(loop): iteration 77 - live-verify raw-N.attemptK.txt preservation (judge 76.3)`
unpushed: 1 (7f9284c; push dělá driver) | working tree: čistý | REPORT.md: bez změny (accepted report patří driverovi)
Poznámka: worker iterace 77 nestihl napsat report, ale vše zkommited a zapsal do NOTES; čísla níže jsou z result files (round-411..416.json, iteration-77-attempt-preservation-live.txt).

## Splněné body judge 76
- **Bod 3 (hlavní):** zachování rejected odpovědí (iterace 76, jen offline stub) ověřeno **naživo mimo stub**. Retry byl deterministicky vynucen přes CZEK_MAX_TOKENS (useklá odpověď → validátor chytne glitch); preset transfer11 everywhere, 6 živých kol 411–416.

## Měření iterace 77 (6 živých kol, transfer11, max_tokens stress)
- **KOLO 416 (maxTokens=576) – klíčový důkaz:** validátor reálnou cestou chytil `unbalanced parentheses: 1 unclosed (` (useklý CSS uprostřed deklinace), validationRetries=1, attempts=6. `raw-416.attempt1.txt` = 1381 B / 74 řádků useklého prvního textu s hlavičkou `finish_reason: length, validation_problems: unbalanced parentheses`; `raw-416.txt` = 1745 B / 102 řádků finální odpovědi; těla se liší (ověřeno). Regenerace **130/130**, gradeOutputHash `6426ea60…` == baseline. Přesně scénář kola 406 z iterace 75, tentokrát s glitch daty zachovanými.
- **411 (256 tok), 413 (384), 415 (512):** reasoning (~500+ tokenů) sní budget → content prázdný, vr=1 „empty CSS", score=null; `raw-411/413/415.attempt1.txt` vznikly (text prázdný = glitch data byla opravdu prázdná).
- **412 (1024), 414 (640):** attempts=2/3, vr=0, **130/130**, hash 6426ea60 == baseline; attempt soubory nevznikly (správně – nic nebylo rejectnuto).
- Delongový závěr: max_tokens ≤ 512 dává prázdný content, 576 usekne uprostřed CSS, 640+ stihne dokončit.
- **Regrese suite:** před 10/10; po 6 nových záznamech smoke i evidence-cache selhaly na nových testovacích předpokladech (ne na chybě loopu): (1) smoke tvrdil attempts ≤ 3, kolo s vr=1 může mít až 3×(1+vr)=6 → strop opraven na 3×(1+validationRetries); (2) evidence-cache chtěl hash i na neohodnoceném failure kole → skip null-hash u score=null. Po opravách **suite 10/10 exit 0** (smoke 331 rec, css validace 323 clean, glitche 4/4, 0 FP, coverage 12/12 transfer11=416; evidence-cache 12/12 presetů).
- **BEST.md auto-refresh:** transfer11 best 410 → 416 (130/130 tie-break novější, skóre stejné). Strop skóre **130/130 od iterace 32 nezměněn**.
- Změny v commitu 7f9284c: evidence iteration-77-attempt-preservation-live.txt, round-411..416.json, submise raw-411..416 (+attempt soubory u 411/413/415/416), CSS submise 412/414/416, opravy test/smoke.js + test/evidence-cache.js, BEST.md (auto-refresh). Secret-scan čistý; klíče nespotřebovány; externí API: 0.

## Souhrn předchozího stavu (iterace 75–76, z BEST.md)
- Iterace 76: `generateWithRetry` vrací `rejected`, `main()` je ukládá jako `raw-N.attemptK.txt`; offline test attempt1-preservation.js 4/4 (core 9→10), suite 10/10. BEST transfer11 best = kolo 410 (urovnáno vs. report 75 „406").
- Generalizace dokázána na 12 fixturách (transfer2–11 + fixtures), v11 = vychozí pravidla; loop v údržbovém režimu dle judge 74/75.

## Stav a open next
- Loop zůstává v **údržbovém režimu**: score strop 130/130 od iterace 32, nové fixture geometrie se nepridávají; další iterace jen monitoring při incidentu, jinak idle.
- Open: push 7f9284c a accepted report (driver); driver-side patch report-before.md v iterateWork a objemový cap ~120 kB na diff.txt (eskalováno dříve); formální stop/PR rozhoduje uživatel.
- Raw prvního pokusu kola 406 zůstává ztracen (data před opravou); od iterace 77 funkce doložena naživu (416).
- Živá kola iterace 77: 6; externí API: 0.
