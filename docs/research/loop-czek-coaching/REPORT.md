# Průběžná zpráva – smyčka czek-ai model coaching (iterace 24)

## Co se v této iteraci změnilo
1. **Fixture-variant coverage v `test/smoke.js` jedním příkazem** (poslední dlouhodobě otevřená položka z open listu sudce, iterace 20–23):
   - `node test/smoke.js` teď kromě graderu `--evidence`, kontrol round records a inline CSS validace přegraduje **všech 4 fixture variant** (`CZEK_COURSE_TRANSFER=0/1/2/3`) přes `grade.cjs --grade`: každé spuštění uvnitř graderu assertuje reference CSS na 130/130, hlásí skóre vestavěné codex rekonstrukce a já přegraduji nejlepší modelovou submise daného presetu (automatický výběr z round records: nejvyšší skóre, remiza → novější kolo, musí existovat `submissions/round-N.css`).
   - Vybrané submise: normal=247, transfer=237, transfer2=184, transfer3=246 – vše 130/130.
   - **Měření (Node 26, Electron headless):** PŘED – smoke 0,6 s bez fixture coverage. **PO – smoke OK:** `390,750,1280 | round records OK (163) | css validace: 159 submisí clean, glitche 2/2 zachyceny, 0 FP | fixture coverage 4/4: normal=247 transfer=237 transfer2=184 transfer3=246`, čas **3,1 s** (+2,5 s za 4 běhy graderu, ~0,65 s/kus).
   - **Negativní kontrola:** poškozené CSS (`main { inline-size: 100% }`) na variantě transfer dává 23/130 → nový assert `points !== total` by v smoke skutečně spadl; coverage tedy něco měří, ne jen projíždí.
   - Cross-check ostatních testů: `test/css-validation.js` OK (glitche 205/207 zachyceny, unit OK), `test/grader-fallback.js` 3/3 pass. Grep diffu na klíče/tokany prázdný.
2. **Stav worktree:** commit `594a7b5` (`test(smoke): fixture-variant coverage for all 4 variants`) na `loop/czek-coaching`, strom čistý; origin je na accepted iteraci 23 (`3fcd1d2`), push dělá driver.

## Čísla před → po (130 testů, skryté šířky, grader v Chromium/Electron headless)
| kolo | preset | pravidla | teplota | skóre |
|------|---|---|---|---|
| 98–104 | transfer3 | baseline/v1 | 0.2/0.7 | baseline průměr 104; v1 122,25 (3/4) |
| 105–111 | transfer3 | v2 (+100vw) | 0.2 | 6/7 perfect, průměr 128,71 |
| 112–129 | transfer3 | v4 (+2-track stav, +minmax(0,1fr)) | 0.2/0.7 | 18/18 perfect, průměr 130,00 |
| 4/97/134–136 | transfer | baseline | 0.2 | průměr 108,8 (1/5) |
| 137–147 | transfer | v4 | 0.2/0.7 | 127,5 (7/8) / 124,0 (1/3) |
| 148–167 | transfer | v5 | 0.2/0.7 | **20/20 perfect, průměr 130,00** |
| 168–170 | transfer3 | v5 | 0.2 | 3/3 perfect (regrese 0) |
| 171–181 | normal | v5 (vestavěné) | 0.2/0.7 | 5/7 perfect, průměr 127,0 |
| 175–184 | transfer2 | v5 (vestavěné) | 0.2/0.7 | 7/7 perfect, průměr 130,00 |
| 185–197 | transfer/normal | v6 | 0.2/0.7 | 3/3 / 8/10 perfect, průměr 122,2 (2× gutter 48 px) |
| 198–215 | normal/transfer/transfer3 | v7 | 0.2/0.7 | 16/18 perfect (2 model glitchi: 73, 77) |
| 216–229 | normal | v7 (vestavěné výchozí) | 0.2/0.7 | 14/14 perfect, průměr 130,00, 0 glitchů |
| 230–244 | transfer/transfer3 | v7 (vestavěné výchozí) | 0.2/0.7 | 14/15 perfect, průměr 129,93 (1× 129 overflow 320 px) |
| 245–246 | normal/transfer3 | v7 + validátor CSS | 0.2 | 2/2 perfect, 130,00; validace: 2/2 glitchů zachyceno, 0 FP/159 raw |
| 247 | normal | v7 + grader fallback/retry | 0.2 | 130/130, finish=stop, attempts=1; test grader-fallback 3/3 pass (před: 1/3) |
| 23 | – | test infrastructure | – | smoke jedním příkazem: 163 records OK + 159 raw clean + glitche 2/2 + 0 FP, 0,6 s |
| **24 (tato iterace)** | – | **test infrastructure** | – | **fixture coverage 4/4 v smoke (reference + codex rekonstrukce + nejlepší submise presetu), vše 130/130; čas 0,6 s → 3,1 s; negative check: 23/130 na poškozeném CSS** |

Shrnutí: vestavěné pravidlo v7 je ověřeno na všech třech presetech (celkem 30/32 perfect napříč sérií); deterministický validátor s regenerací řeší glitche z kol 205/207/239 a loop driver jej spouští automaticky v smoke; mrtvý/hangující grader zvládne fallback v grade.cjs i retry v coachovi; od této iterace kryje smoke jedním příkazem i všech 4 fixture variant.

## Commits
`594a7b5` (test(smoke): fixture-variant coverage for all 4 variants) na `loop/czek-coaching` – lokální, driver pushne po accepted; dříve `ea41a70`, `74f1471` (accepted, na origin přes `22d70f5`), `95d6456`, `785bbe7`, `1ea7a08`, `530fef6`, `7f839e7`, `b58dba0`, `d92bbb8`, `d944bbf`, `47c6f8e`, `990c9e9`, `6bc3d6a`, `a217a39`, `4f07565`, `d0f4aef`, `78885ea`, `6082a64`, `430ade4`, `f77fa96`. Strom čistý.

## Co je otevřené příště
- **Negative test, že smoke skutečně spadne při regresi validátoru/coverage** (umělé porušení, ne přímý beh obou testů; dnes ověřeno jen ručním negative checkem poškozeného CSS přes grader).
- **Modelová strana:** čerstvá live kola napříč všemi třemi presety pro další vzorky v7 a potvrzení, že glitch rate zůstává 0 s automatickou validací.
- Glitche jsou vzácné (3/49 kol v7 napříč presety), takže měření RegRese validátoru na živých kolech je statisticky slabé – důkaz je v deterministickém testu na skutečných glitchech (2/2) a nule false positive.

Neověřené na tomto PC: nic – grader i trasa modelu běží native na Linuxu (Electron headless); testy vyžadující Windows se v repozitáři nejsou.
