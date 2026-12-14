# Průběžná zpráva – smyčka czek-ai model coaching (iterace 27)

## Co se v této iteraci změnilo
1. **Kolo 239 (transfer3, 129/130, pageOverflow na 320 px) rozchodováno (položka č. 2 z judge feedbacku iterace 26):**
   - **Root cause:** v CSS chybí `overflow-wrap` na `.card`. Pravidlo (5) v7 sice donutí model použít `minmax(0, 1fr)` (box karty se srazí pod min-content), ale dlouhé neslabičné jméno projektu v markupu (`ExtraordinarilyLongUnbrokenProjectNameForOverflow`) se v boxu nezalomí – text přeteče z boxu ven a zvýší `documentElement.scrollWidth`.
   - **Důkaz:** přegrádování `submissions/round-239.css` na varianta 3 reprodukuje 129/130 s jedinou chybou `pageOverflow@320`; probe měření ukáže `scrollWidth=371 > 320` při všech elementech v bounds (right ≤ 277) → jediný zdroj overflow je text. Reference fixture má `overflow-wrap: anywhere`, proto na 320 neproteče.
2. **Pravidlo v8 = v7 + klauzole (12)** (obecná: dlouhá neslabičná slova se musí v kartách zalamovat, track minmax(0,1fr) text nezalomí) a **od této iterace vestavěné výchozí pravidlo** (`coach.mjs`, přepínač `--rules`/`CZEK_COACH_RULE` zůstává).
   - **Měření – 8 live kol s v8:** transfer3 t=0.2 (257–260): 130, 120, 130, 130; transfer3 t=0.7 (261–262): 130, 130; normal t=0.2 (263): 130; transfer t=0.2 (264): 130 → **7/8 perfect, průměr 128,75**.
   - **Cílený failure mode 0×:** žádné `pageOverflow` ani v jedné z 8 submisí; všech 8 submisí obsahuje `overflow-wrap` (model klauzoli dodržel).
   - **Jediná porážka (258, 120/130)** je známý barevný mód – model dal featured barvu do `.hero` a postrádá bazní `.card.featured { background }` (featureColor fail na všech 10 šířkách); nesouvisí s klauzurou (12) a vyskytoval se už u v4/v5/v7 (kola 130/171).
   - **Upřímnost.statistika:** 8 kol nestačí k tomu tvrdit, že v8 je *lepší* než v7 (v7 mělo transfer3 ~19/20); tvzení je: v8 je nadmnožina v7, na cílený mód 0× a bez регrese – proto promovna jako výchozí. Více vzorků patří do dalších iterací.
3. **Regresní fixture kontrola kola 239 ve `test/smoke.js`** (druhá část judge feedbacku): smoke teď gráduje `submissions/round-239.css` na varianta 3 a assertuje **přesně 129/130 s jedinou chybou `pageOverflow@320`** – zachytí drift fixture/graderu i neočekávanou opravu. `test/smoke-negative.js` upraven: sandbox kopíruje round-239.css a stub grader u něj vrací known-failure výsledek.
4. **Testy:** `test/smoke.js` OK – 180 records, 176 clean submisí, glitche 2/2, 0 FP, fixture coverage 4/4 (normal=263, transfer=264, transfer2=252, transfer3=262, vše 130/130), known-failure round 239: 129/130; `test/smoke-negative.js` 3/3 scénářů PASS. Klíčový grep v diffu prázdný. Evidence `evidence-transfer.json` se refetchla ze starého fixtureHash (`df662a93` → `b1aa6476`), `publicRows` bajtove identické (jen timestamp/hash).
5. **Stav worktree:** commit `83c6f0a` (`feat(loop): rule v8 (overflow-wrap clause) + round-239 root cause and smoke regression check`) na `loop/czek-coaching`, strom čistý; push dělá driver. NOTES.md 120 řádků.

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
| 26 | transfer2 + transfer3 | v7 (vestavěné) | 0.7 | 9/9 perfect, průměr 130,00; 0 glitchů, 0 validačních regenerací |
| **27 (tato iterace)** | transfer3 ×6 + normal + transfer | **v8 (vestavěné)** | **0.2/0.7** | **7/8 perfect, průměr 128,75; 0× pageOverflow (cíl), 1× známý barevný mód; kolo 239 root-caused + regresní kontrola ve smoke** |

Shrnutí: poslední nedosažený případ (kolo 239) má identifikovanou příčinu (chybějící `overflow-wrap` – text přeteče i po minmax(0,1fr)), je zakódovaná jako regresní kontrola ve smoke a pravidlo v8 ji adresuje obecnou klauzurou; v 8 čerstvých kolech se cílený mód neobjevil ani jednou.

## Commits
`83c6f0a` (feat(loop): rule v8 (overflow-wrap clause) + round-239 root cause and smoke regression check) na `loop/czek-coaching` – lokální, driver pushne po accepted; dříve `12acf90`, `82aff1d`, `594a7b5`, `ea41a70`, `74f1471` (accepted, na origin přes `22d70f5`), `95d6456`, `785bbe7`, `1ea7a08`, `530fef6`, `7f839e7`, `b58dba0`, `d92bbb8`, `d944bbf`, `47c6f8e`, `990c9e9`, `6bc3d6a`, `a217a39`, `4f07565`, `d0f4aef`, `78885ea`, `6082a64`, `430ade4`, `f77fa96`. Strom čistý.

## Co je otevřené příště
- Více vzorků v8 napříč presety (hlavně transfer3 při 0.2/0.7 a normal při 0.7) na potvrzení, že v8 nedělá regresi a cílený overflow mód dlouhodobě 0×; případně zvážit, jestli vestavěné výchozí ponechat u v8.
- Známý barevný mód (chybějící bazní `.card.featured` barva – kolo 258, dříve 130/171): candidate obecná klauzole („bazní barva featured karty musi být deklarovaná mimo breakpoint query“) – merit na kolech, kde barevný mód padá.
- Živý RegRes test validátoru na skutečném novém glitchu zůstává nemožný, dokud model glitch nevytvoří; deterministický test (2/2, 0 FP) je hlavní důkaz.

Neověřené na tomto PC: nic – grader i trasa modelu běží native na Linuxu (Electron headless); testy vyžadující Windows se v repozitáři nejsou.
