# Průběžná zpráva – smyčka czek-ai model coaching (iterace 23)

## Co se v této iteraci změnilo
1. **CSS validace zapojena do `test/smoke.js` jedním příkazem** (položka „next focus" sudce z iterace 22):
   - `node test/smoke.js` teď v jednom běhu covers: grader `--evidence` (3 veřejné šířky) → kontroly round records (attempts/finishReason/raw hlavičky) → **inline CSS validace přes `cssvalidate.mjs`** (`require()` ESM funguje na Node 26, žádný ESM/CJS friction).
   - Pravidla shodná s `test/css-validation.js`: známé glitche (205 useklý začátek, 207 CQ cílená na kontejner) musí být zachyceny; submise se `score!=null` nesmí vyvolat falešný poplach; `score=null` (např. prázdná odpověď kolo 96) je známá chyba a do FP se nepočítá.
   - Samostatný test `test/css-validation.js` zůstává (unit kontroly `validateCss` na syntetických vstupech).
   - **Měření (Node 26.13.1):** PŘED – starý smoke OK (163 round records, 0,6 s). **PO – nový smoke OK:** `390,750,1280 | round records OK (163) | css validace: 159 submisí clean, glitche 2/2 zachyceny, 0 FP`, čas 0,6 s (stejně jako před, validace je jen fs+regex). Cross-check: `test/css-validation.js` hlásí 162 raw = 159 clean + 2 glitche (205/207) + 1 známé neúspěšné (96) – souhlasí. `test/grader-fallback.js` 3/3 pass. Grep diffu na klíče/tokany prázdný.
2. **Otevřený bod iterace 22 „pushnout 74f1471" je vyřízený:** driver iteration 22 accepted a na větvi je `22d70f5 docs(loop): czek-coaching iteration 22 accepted` – origin má iteraci 22.
3. **Stav worktree:** commit `ea41a70` na `loop/czek-coaching`, strom čistý.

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
| **23 (tato iterace)** | – | **test infrastructure** | – | **smoke jedním příkazem: 163 records OK + 159 raw clean + glitche 2/2 + 0 FP, 0,6 s; glitche 205/207 detekovány i v new raw submisích** |

Shrnutí: vestavěné pravidlo v7 je ověřeno na všech třech presetech (celkem 30/32 perfect napříč sérií); glitche z kol 205/207/239 řeší deterministický validátor s regenerací, od této iterace jej loop driver spouští automaticky v smoke; mrtvý/hangující grader zvládne fallback v grade.cjs i retry v coachovi.

## Commits
`ea41a70` (test(smoke): zapojit CSS validaci (cssvalidate.mjs) do smoke.js) na `loop/czek-coaching` – lokální, driver pushne po accepted; dříve `74f1471` (accepted, na origin přes `22d70f5`), `95d6456`, `785bbe7`, `1ea7a08`, `530fef6`, `7f839e7`, `b58dba0`, `d92bbb8`, `d944bbf`, `47c6f8e`, `990c9e9`, `6bc3d6a`, `a217a39`, `4f07565`, `d0f4aef`, `78885ea`, `6082a64`, `430ade4`, `f77fa96`. Strom čistý.

## Co je otevřené příště
- **Fixture-variant coverage v `test/smoke.js` jedním příkazem** pro všech 4 variant (reference + rekonstrukce) – dlouhodobě otevřená poslední položka z open listu sudce.
- Glitche jsou vzácné (3/49 kol v7 napříč presety), takže měření RegRese validátoru na živých kolech je statisticky slabé – důkaz je v deterministickém testu na skutečných glitchech (2/2) a nule false positive; od iterace 23 se validace kontroluje v každém smoke automaticky.
- Volitelně: negative test, že smoke skutečně spadne při regresi validátoru (dnes ověřeno только přímým behem obou testů, ne umělou poruchou).

Neověřené na tomto PC: nic – grader i trasa modelu běží native na Linuxu (Electron headless); testy vyžadující Windows se v repozitáři nejsou.
