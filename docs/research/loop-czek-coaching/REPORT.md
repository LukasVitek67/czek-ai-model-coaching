# Průběžná zpráva – smyčka czek-ai model coaching (iterace 26)

## Co se v této iteraci změnilo
1. **Čerstvá live kola vestavěného pravidla v7 na dosud neověřených kombinacích (položka č. 3 z judge feedbacku iterace 25):**
   - **transfer2 při teplotě 0.7** (kola 248–252): 5/5 perfect, průměr 130,00 – dříve bylo transfer2 ověřeno 7/7 jen při 0.2.
   - **transfer3 při teplotě 0.7** (kola 253–256): 4/4 perfect, průměr 130,00 (regrese po iteracích 112–129 a 168–170).
   - Všechna 9 kol: `finish=stop`, `attempts=1`, `validationRetries=0`, `rules=v7` (v settings round JSON), 0 glitchů, 0 validačních regenerací.
   - **Statistika v7 se posílila:** celkem 39/40 perfect napříč sérií; glitch rate zůstal na 3/58 kol (dřív 3/49) – nová kola glitch nepřidala.
   - **Nález:** evidence cache `evidence-transfer2/3.json` byla v repozitáři commitnutá se starým fixtureHash (`df662a93`, před změnou grade.cjs z iterace 22); tento běh ji refetchla na `b1aa6476`, `publicRows` bajtove identické – jen timestamp a hash.
   - **Živý test RegRese validátoru na nových glitchech** (díl položky 3 feedbacku): nelze – žádný nový glitch v 9 kolech nevznikl; důkaz validity zůstává v deterministickém testu (2/2 zachyceno, 0 FP na 168 submisích).
2. **Testy:** `test/smoke.js` OK – 172 records, 168 clean submisí, glitche 2/2, 0 FP, fixture coverage 4/4 (normal=247, transfer=237, transfer2=252, transfer3=256, vše 130/130); `test/smoke-negative.js` 3/3 scénářů PASS. Klíčový grep v diffu prázdný.
3. **Stav worktree:** commit `12acf90` (`feat(loop): live v7 rounds 248-256 - transfer2/transfer3 t=0.7 all perfect 130/130`) na `loop/czek-coaching`, strom čistý; push dělá driver.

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
| 24 | – | test infrastructure | – | fixture coverage 4/4 v smoke (reference + codex rekonstrukce + nejlepší submise presetu), vše 130/130; čas 0,6 s → 3,1 s |
| 25 | – | test infrastructure | – | negative test 3/3 scénářů za 0,7 s; zapojeno do core-tests.json; smoke 3,2 s OK |
| **26 (tato iterace)** | transfer2 + transfer3 | **v7 (vestavěné)** | **0.7** | **9/9 perfect, průměr 130,00; 0 glitchů, 0 validačních regenerací; evidence cache s opraveným fixtureHash** |

Shrnutí: vestavěné pravidlo v7 je nyní ověřeno na všech třech obtížnějších presetech pri obou teplotách (transfer2 i transfer3 perfect i při 0.7); glitche modelu zůstávají vzácné (3/58 kol) a deterministický validátor s regenerací je zakryt automatizovaným negative testem v core-tests.

## Commits
`12acf90` (feat(loop): live v7 rounds 248-256 - transfer2/transfer3 t=0.7 all perfect 130/130) na `loop/czek-coaching` – lokální, driver pushne po accepted; dříve `82aff1d`, `594a7b5`, `ea41a70`, `74f1471` (accepted, na origin přes `22d70f5`), `95d6456`, `785bbe7`, `1ea7a08`, `530fef6`, `7f839e7`, `b58dba0`, `d92bbb8`, `d944bbf`, `47c6f8e`, `990c9e9`, `6bc3d6a`, `a217a39`, `4f07565`, `d0f4aef`, `78885ea`, `6082a64`, `430ade4`, `f77fa96`. Strom čistý.

## Co je otevřené příště
- Projít poslední nedosažený případ (kolo 239: 129/130, pageOverflow 320 px na presetu transfer3) a případně jej zahrnout do regresních fixture kontrol ve smoke.
- Další čerstvá live kola napříč presety (hlavně normal pri 0.7 a transfer) pro další posílení statistiky v7 (glitch rate 3/58 je stále vzácnost, ne systémová porucha).
- Živý RegRes test validátoru na skutečném novém glitchu zůstává nemožný, dokud model glitch nevytvoří; deterministický test (2/2, 0 FP) je hlavní důkaz.

Neověřené na tomto PC: nic – grader i trasa modelu běží native na Linuxu (Electron headless); testy vyžadující Windows se v repozitáři nejsou.
