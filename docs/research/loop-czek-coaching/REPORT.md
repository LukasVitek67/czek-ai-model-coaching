iteration: 78
branch: loop/czek-coaching
commit: 02bb03c — `test(loop): iteration 78 - verify default budget restored after max_tokens stress (judge 77.2)`
unpushed: 1 (02bb03c; push dělá driver) | working tree: čistý | secret-scan diff čistý; klíče nespotřebovány; externí API: 0

## Splněný bod judge 77 (bod 2)
Obnovení a ověření výchozího rozpočtu modelu po max_tokens stressu iterace 77:
- **Reziduální env:** `env | grep CZEK` prázdný; jediná konfigurace `MAX_TOKENS` je env v coach.mjs:212 (`CZEK_MAX_TOKENS || '8192'`), žádný file-based prepis neexistuje → reziduální nastavení ze stressu nemůže přetrvat.
- **3 živá kola s výchozím rozpočtem** (env -u CZEK_MAX_TOKENS -u CZEK_TEMPERATURE): 417 (normal), 418/419 (transfer11 = stress preset) = **3/3 perfect 130/130**, všechna `maxTokens=8192`, `attempts=1` (≤3), `validationRetries=0`, `finish=stop`, gradeOutputHash `6426ea60…` == baseline, errorCount 0. Stress preset transfer11 se plně vrátil k normálnímu chování (0 rejectů, 0 regenerací).
- **Regrese suite: 10/10 PASS** (smoke, smoke-negative, grader-fallback, css-validation, evidence-cache, prompt-hygiene, coach-cli, mutation-audit, hover-capability, attempt1-preservation). Smoke po kolech 417–419: 334 round records, 326 submisí clean, glitche 4/4 zachyceny, 0 FP, fixture coverage 12/12 (normal=417, transfer11=419).
- **BEST.md auto-refresh:** normal best 417, transfer11 best 419 (tie-break novější, 130/130). Strop skóre **130/130 od iterace 32 nezměněn**.
- Změny v commitu 02bb03c: evidence iteration-78-default-budget-restore.txt, cache round-417..419.json, submise raw-417..419.txt + CSS 417..419, BEST.md. Živá kola: 3.

## Souhrn předchozího stavu (iterace 75–77, z BEST.md)
- Iterace 77: zachování rejected odpovědí (`raw-N.attemptK.txt`) doloženo naživo mimo stub — kolo 416 (maxTokens=576) validátor reálně chytil „unbalanced parentheses", vr=1, attempts=6, attempt1 (1381 B useklého) ≠ finální (1745 B), regenerace 130/130. Suite 10/10 po opravách testů (strop attempts = 3×(1+vr); skip null-hash u score=null).
- Iterace 76: `generateWithRetry` vrací `rejected`, main() je ukládá jako `raw-N.attemptK.txt`; offline test 4/4 (core 9→10).
- Generalizace dokázána na 12 fixturách (transfer2–11 + fixtures), v11 = výchozí pravidla; loop v údržbovém režimu dle judge 74/75.

## Stav a open next
- Loop zůstává v **údržbovém režimu**: score strop 130/130 od iterace 32, nové fixture geometrie se nepridávají; další iterace jen monitoring při incidentu, jinak idle.
- Open (driver): push 02bb03c + accepted report, patch report-before.md generování v iterateWork, objemový cap ~120 kB na diff.txt (dlouhodobé eskalace).
- Open (uživatel): formální rozhodnutí o konci údržbového režimu — buď uzavřít loop (130/130 strop, generalizace na 12 fixturách) a otevřít PR, nebo definovat kritéria incidentů pro idle monitoring. V tomto loopu není kdoikoli, komu by se dala položit; doporučeno: uzavřít.
- Raw prvního pokusu kola 406 zůstává ztracen (data před opravou); od iterace 77 funkce doložena naživu (416).
- Živá kola iterace 78: 3; externí API: 0; klíče nespotřebovány.
