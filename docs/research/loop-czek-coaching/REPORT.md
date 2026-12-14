iteration: 75
branch: loop/czek-coaching
commit: 18f2383 — `test(loop): iteration 75 - final stress batch transfer11 t=1.5, rounds 403-410 8/8 perfect 130/130, validator caught+fixed 1 glitch (round 406), suite 9/9`
unpushed: 2 (f8f00d1, 18f2383; push dělá driver) | working tree: čistý | REPORT.md: bez změny (accepted report patří driverovi)

## Splněný bod judge 74 (bod 1: finální stress batch na transfer11 při t=1.5)
Transfer11 (gutter 80/ef. 95, prahy 580/920, cap 1010 = T2+90) běžel dosud jen při t=0.2/0.7 (kola 401/402). Iterace 75 provedla 8 živých kol 403–410 při t=1.5, pravidla v11, maxTokens 8192, lokální Strata qwen4-35b-a3b-ud-iq4_xs (žádná externí API, žádné změny skriptů — čistě měření).

## Měření před → po
- Batch: **8/8 perfect 130/130**; gradeOutputHash 6426ea60… == baseline ve všech 8 JSON; errorCount 0; kategorie {} ; finishReason=stop ve všech.
- Nový data point: kolo **406** — attempts=2, validationRetries=1; validátor (iterace 21) při t=1.5 poprvé ve stress batchích reálně chytil glitch na prvním pokusu a nechal regenerovat → finální submise 130/130 (1 pokus z 8 = 12,5 %; iterace 67/68 měly všechny stop/1/0vr). Glitch prvního pokusu není samostatně dochován (raw-406 přepsán) → open item.
- Sledované módy: „featured aspect-ratio: auto" **0×/8** (grep v submisích prázdný; kumulativně transfer10 zůstává 1×/6 — prah pro klauzulu ≥2/6 nedosažen), 2-track 0×, focusOutline 0×, paren 0× — **žádný nový failure mód**.
- Kumulativně transfer11 (v11): **10/10 perfect** přes tři teploty (t=0.7: 401, t=0.2: 402, t=1.5: 403–410); miss-rate 0 %, horní mez při 0/8 ~37,5 % (rule of three, slabé n — korelát).
- Skóre benchmarku: strop **130/130 od iterace 32 nezměněn** (před i po).
- BEST.md auto-refresh: transfer11 best = kolo 406 (tie-break novější).

## Testy (suite 9/9, exit 0)
- smoke: **325 round records** (dříve 317, +8), css validace **320 submisí clean** (+8), glitche 4/4 zachyceny, 0 FP, fixture coverage **12/12** (transfer11=410), known-failures 239/258/284/359 OK, fixtury 130/130
- PASS: smoke-negative, grader-fallback, css-validation, evidence-cache, prompt-hygiene, coach-cli, mutation-audit, hover-capability

## Změny v repozitáři (commit 18f2383, 26 souborů, +1305/−20)
- 8× round-403..410.json (cache docs/research), 8× submissions/round-*.css + raw-*.txt, BEST.md (auto-refresh), evidence docs/research/loop-czek-coaching/iteration-75-transfer11-stress.txt
- Žádná změna skriptů; secret-scan nových souborů čistý; klíče nespotřebovány (private/keys.json nečteno)

## Stav a open items
- Loop je dle judge 74 **formálně uzavírán**: score strop 130/130, generalizace dokázána na 12 fixturách; další nové fixture geometrie se už nepridávají (judge 74 bod 1) — další iterace by měly zůstat v údržbovém režimu (monitoring jen při incidentu, jinak idle).
- Open (mimo pravomoc smyčky): push f8f00d1 + 18f2383 a accepted report (driver); driver-side patch report-before.md v iterateWork a objemový cap ~120 kB na diff.txt (eskalováno dříve); formální stop/PR rozhoduje uživatel.
- Open drobnost: raw prvního (validátorom chybeného) pokusu kola 406 není dochován — coach.mjs ho přepíše regenerací; případně zachovávat jako raw-406.attempt1.
- Živá kola tato iterace: 8; externí API: 0.
<<<
