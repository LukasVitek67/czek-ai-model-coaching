iteration: 74
branch: loop/czek-coaching
commit: f8f00d1 — `test(loop): iteration 74 - add fixture 11 transfer11 (gutter 80/eff. 95, thresholds 580/920, cap T2+90), live rounds 401-402 perfect 130/130, suite 9/9`
unpushed: 1 (f8f00d1; push dělá driver) | working tree: čistý | REPORT.md: bez změny (accepted report patří driverovi)

## Splněný bod judge 73 (bod 1: nová geometrie fixture)
Fixture '11' / preset transfer11 — všechny čtyři geometrické vztahy nové oproti fixturám 0–10:
- gutter deklarovaný **80** (dosud 0/40/48/56/64/72); frame height 0 → scrollbar +15 → efektivní **95** (dosud 15/55/63/71/79/87)
- prahy **580/920** (nový pár; rozptyl 340 nový — dosud 12/80/260/280/300/320/460)
- cap **1010 = T2 + 90** (nový vztah capu — dosud +0/+18/+20/+40/+60/+120/+160/+280/+300)
- hrany viewport: T1 675, T2 1015, cap 1105; skryté šířky [320, 674, 675, 676, 1014, 1015, 1016, 1104, 1105, 1440] (strídají všechny tři hrany + krajní); viditelné [420, 760, 1300] (1-track main 325 / 2-track 665 / 3-track main 1010 = cap odvoditelný)
- barvy karta #e2e4f4, featured #fad8e6 (hex == rgb dle ponaučení iterace 70)

## Měření před → po
- Self-check `CZEK_COURSE_TRANSFER=11 node grade.cjs`: reference assert + codexReconstruction **130/130** (hiddenViewports 10)
- Negativní kontrola: nejlepší CSS transfer10 (round-400.css, 130/130) → na transfer11 **74/130** (cardColor/cardWidth/featureColor/featureWidth/mainWidth po 10, projectTracks 2, heroTracks/G Padding/Gap 1+1+1) → fixture diskriminační, přepoužití starého bestu neúčinné
- Evidence cache: fixtureHash **bb92f345… → f7e9c3bb…**; všech 12 evidence regenerováno graderem; publicRows 11 předchozích presetů **bajtově identické (0 drift)** — diff +22/−22 (jen fetchedAt + hash)
- Živá kola (v11 pravidla, lokální model qwen4-35b-a3b-ud-iq4_xs, externí API 0):
  - kolo **401** transfer11 t=0.7 → **130/130**, finish=stop, attempts=1, validationRetries=0, hash 6426ea60… == baseline, 0 chyb
  - kolo **402** transfer11 t=0.2 → **130/130**, stop/1/0, 0 chyb
  - bilance **2/2 perfect na první pokus** přes dvě teploty; BEST.md auto-refresh: transfer11=130/130 (kolo 402, tie-break novější)
- Sledovaný mód „featured aspect-ratio: auto": na transfer11 **0×** (kumulativně transfer10 zůstává 1×/6 — prah pro klauzuli ≥2/6 nedosažen, monitoring otevřen)

## Testy (suite 9/9, exit 0)
- smoke: **317 round records** (dříve 315, +2), css validace **312 submisí clean** (dříve 310, +2), glitche 4/4 zachyceny, 0 FP, fixture coverage **12/12** (transfer11=402), known-failures 239/258/284/359 OK, fixtury 130/130
- PASS: smoke-negative (sandbox +transfer11 stub round-31), grader-fallback, css-validation, evidence-cache (12/12 presetů, hash f7e9c3bb…), prompt-hygiene (12/12 presetů), coach-cli, mutation-audit, hover-capability

## Změny v repozitáři (commit f8f00d1)
- grade.cjs: varianta '11' (thresholds/visible/hidden/alter + komentář); coach.mjs: PRESET/thresholds/usage/BEST poznámka
- test/smoke.js (VARIANTS 12), test/smoke-negative.js (stub round-31), test/evidence-cache.js (PRESETS+WIDTHS), test/prompt-hygiene.js (PRESETS 12)
- 12× evidence-*.json (hash refresh + nový transfer11), 2× round-401/402.json, 2× submissions/raw+css, BEST.md (auto-refresh), docs/research/loop-czek-coaching/iteration-74-transfer11-fixture.txt

## Stav a open items
- Skóre benchmarku: strop **130/130 od iterace 32 nezměněn**; transfer11 je další geometrický doklad generalizace (2/2 perfect)
- Živá kola tato iterace: 2; externí API: 0; klíče nespotřebovány (sken diff klíčů čistý)
- Open (mimo pravomoc smyčky): push f8f00d1 + accepted report (driver); driver-side patch report-before.md v iterateWork a objemový cap ~120 kB na diff.txt (eskalováno dříve)
- Doporučení pro iteraci 75: dle judge vést — buď monitoring recidivity „aspect-ratio" módu na transfer10 (prah ≥2/6), nebo čerstvý stress batch na transfer11 (např. t=1.5) jako první exposed geometrie; opakovací batche na starých fixturách neruskovat
<<<
