# Průběžná zpráva – smyčka czek-ai model coaching (iterace 67 – stress batch: monitor 2-track módu, 0/8 recidiv)

## Co se v této iteraci změnilo (iterace 67)
1. **Stress batch 8 živých kol 372–379** (transfer5, pravidla v11, t=1.5, maxTokens 8192, jen lokální
   Strata) – pokračování open itemu judge 66 bod 2: sledování známého layout módu kola 365
   (střední 2-track stav na pruzích 841/842/852, třída kola 284). Výsledek: **8/8 perfect 130/130**,
   všechna kola stop / 1 pokus / 0 validačních retry, gradeOutputHash `6426ea60…` == baseline.
   **Recidiva 2-track módu 0/8; focusOutline mód 0/8; žádný nový failure mód.**
2. **Kumulativní statistika v11 t=1.5 transfer5:** 13 kol (365–367, 370–371 + 372–379) = 12 perfect,
   jediná porážka 365 (121/130, 9× layout = 2-track mód). Bodový odhad miss-rate **7,7 %** (1/13);
   95% Clopper–Pearson horní mez **~36,0 %**; samotný batch 0/8 → horní mez ~36,9 % (rule of three 37,5 %).
   Statistiky zůstávají slabé (n=13, jedna teplota) – berme jako korelát, ne důkaz. Přínos: 0 recidiv
   v 8 po sobě jdoucích kolích přesně na teplotě, která odhalila oba nové módy (359 focusOutline, 365 2-track).
3. **Závěr pro open item „případně cílená klauzule": klauzule teď nepotřebná** – třídu 2-track už
   pokrývají klauzule (3)/(6)/(14) v pravidlech a deterministická brána v smoke (known-fail 284
   121/130 + fixture `round-284-two-track-fix.css` 130/130); selhání 365 je samplingová nestabilita
   při t=1.5, ne rule gap (v10 mělo 32/32 perfect při t≤1.2).
4. **Měření před → po:** žádná změna skriptů (čistě měřicí iterace). Suite **před 9/9 exit 0**
   (iterace 66, 286 rec) → **po 9/9 exit 0**: smoke 294 rec, css validace 289 clean + glitche 4/4 + 0 FP,
   coverage 9/9 (transfer5 best = 379), known-failures 239/258/284/359 + fixtury 130/130, focus mutace 51,
   negative 3/3, grader-fallback, css-validation, evidence-cache, prompt-hygiene, coach-cli,
   mutation-audit 13/13, hover-capability – vše exit 0. Skóre benchmarku se nemění (130/130 od iterace 32).
5. **Stav:** commit `3444bcd` (`test(loop): stress batch 372-379 transfer5 t=1.5 v11 - 2-track mode
   0/8 recurrence, 8/8 perfect`), strom čistý, **1 unpushed commit**. Driver mezitím pushnul `fa55a9c`
   + `6f27ba7` (origin `89a3e16`) – open item „push" je tím vyřízený. Secret scan diffu čistý
   (jen results-cache + submise + evidence). Evidence
   `docs/research/loop-czek-coaching/iteration-67-two-track-monitor.txt`. NOTES 119 řádků.
   Živá kola 8, externí API 0, klíče nespotřebovány.

## Dokončení iterace 66 (historie)
- Deterministická fixture pro focusOutline failure mód do smoke (judge 65 bod 1): fixture
  `round-359-focus-visible-fix.css` (359 + jediná rule `a:focus-visible`) = 130/130; known-fail 359
  = 120/130 10× focusOutline; smoke-negative sandbox + stub doplněn (bez kopie exit 1 = ponaučení 62).
  Měření: round-359 120/130 → fixture 130/130; suite 9/9 před i po. `fa55a9c`.

## Historie (dřívější iterace)
- **Iterace 62–65:** reject iter 61 opraven; single source of truth pro mustCatch glitche; 8 čerstvých
  živých kol = 8/8 perfect; stres t=1.5 odhalil focusOutline mód (kolo 359) → pravidlo **v11** vychozi;
  v11 t=1.5 ×5 = 4/5 perfect, t=0.2 ×2 = 2/2 perfect. `6f26e15`, `eeddbed`, `706c782`, `6f27ba7`.
- **Iterace 58–60:** fixture '7' transfer7 s CDP :hover/:active (ref 150/150); fixture '8' transfer8
  (gutter 64→79, cap 940); kola 338/339 perfect. `aaa6e3c`, `e4ed5a9`.
- **Iterace 51–57:** grader fix focusOutline slepá skříň (CDP Tab); live ověření trasy (335, 336);
  coach.mjs usage+guard; mutační audit 13/13; hover/active capability; forensika flaku
  „Script failed to execute" (`<button>` 60/60 stabilní, `<a href>` 25/30 = závod navigation commit).
- **Iterace 43–32:** prompt-hygiene, evidence-cache, grader-fallback, css-validation, fixture
  coverage, known-failure kontroly 239/258/284; fixtury transfer4/5/6; pravidla v1–v10 →
  **LOOP formálně uzavřen na 130/130 od iterace 32**.

## Čísla před → po (130 testů; transfer7 má 150 testů; skryté šířky, grader Chromium/Electron headless)
| kolo | preset | pravidla | teplota | skóre |
|------|---|---|---|---|
| 98–167 | transfer3/transfer | baseline→v5 | 0.2/0.7 | baseline 104–108,8 → v5 20/20 perfect |
| 171–244 | normal/transfer/transfer3 | v5–v7 | 0.2/0.7 | 5/7 → 16/18 → 14/15 perfect (průběžně 122–130) |
| 245–279 | + validátor, v8/v9 | v7–v9 | 0.2/0.7 | glitche 2/2, 0 FP; barevný mód dokázán fixturem; 15/15 perfect |
| 280–327 | transfer4/5 | v9/v10 | 0.2–1.2 | v9 9/10 na transfer5; v10 32/32 perfect |
| 328–339 | transfer6/7/8 + live | v10 | 0.2/0.7 | 6/6 + 336/338/339 perfect |
| 340–350 | batch iter 61 | v10 | 0.7–1.2 | 10/11; kolo 348 = 101/130 (paren mód, fix validátoru) |
| 351–358 | iter 64 čerstvá živá kola | v10 | 0.7–1.2 | 8/8 perfect, 0 nových módů |
| 359–364 | iter 65 stres t=1.5 (v10) | v10 | 1.5 | 5/6 perfect; kolo 359 = 120/130, 10× focusOutline = NOVÝ MÓD |
| 365–371 | iter 65 měření v11 | v11 | 1.5 / 0.2 | t=1.5 ×5 = 4/5 perfect (365 = 2-track mód 121/130); t=0.2 ×2 = 2/2 perfect |
| iter 66 | fixture + suite (živá kola 0) | – | – | round-359 120/130 → fixture 130/130; suite 9/9 exit 0 před i po |
| **iter 67** | **stress batch 372–379 (živá kola 8)** | **v11** | **1.5** | **8/8 perfect 130/130; 2-track mód 0/8 recidiv; kumulativně v11 t=1.5 transfer5 12/13 perfect** |

## Commits
`3444bcd` (`test(loop): stress batch 372-379 transfer5 t=1.5 v11 - 2-track mode 0/8 recurrence,
8/8 perfect`) na `loop/czek-coaching` – lokální, push dělá driver (**1 unpushed**); driver pushnul
`89a3e16` (obsahuje `fa55a9c`, `6f27ba7`); dříve `6f27ba7`, `706c782`, `eeddbed`, `6f26e15`, `450d655`,
`e4ed5a9`, `aaa6e3c`, `f4522b0`, `1788489`, `e477aef`, `570d78b`, `55c10db`, `0d4f763`, `4c64e82`,
`853b2a3`, `1869eb6`, `a4ab67a`, `55b34f2`, `92a2bd8`, `e5a8ca8`, `998ed58`, `cdaf3d8`, `2f5efbe`,
`ccd6e4c`, `9f7526a`, `2a0b641`, `dd90d2c`, `c50a2b8`, `425ba94`, `2e73e95`, `d7f823f`, `19b168b`,
`9e78449`, `efda7df`, `8e1ddcb`, `1230b69`, `ce94fa7`, `44d0ab9`, `ba47261`, `b4a0fbc`, `88abeae`,
`f4c40be`, `976daf2`, `83c6f0a`, `12acf90`, `82aff1d`, `594a7b5`, `ea41a70`, `74f1471`, `95d6456`,
`530fef6`, `d944bbf`, `47c6f8e`, `990c9e9`, `6bc3d6a`, `4f07565`, `d0f4aef`, `78885ea`, `6082a64`,
`430ade4`, `f77fa96`. Strom čistý.

## Co je OTVŘENÉ příště
- **Monitor 2-track módu (třída 284/365) lze snít – recidiva 0/8 v batchi t=1.5 s v11, třída je
  deterministicky bránovaná (known-fail 284 + fixture 130/130 v smoke).** Zbývající open items jsou
  mimo pravomoc smyčky nebo investigativní:
- Zbývá jen mimo pravomoc smyčky: (a) formální `strata-loop stop` / PR a push `3444bcd`
  (rozhodnutí drivera/uživatele; push `fa55a9c` + `6f27ba7` už driver udělal); (b) driver-side patch
  report-before.md v `iterateWork` (projevuje se v 0058/0062, vyžaduje restart service);
  (c) doplnit useklý diff.txt iterace 62.
- Novou iteraci má smysl zahájit jen pokud driver najde nový failure mód nebo recidivu sledovaných
  tříd; opakovat živá kola na stávajících fixturách už nemá smysl (v11: 12/13 při stresu t=1.5,
  100 % při t≤1.2 od iterace 33).
- Ochranné vzory jsou reusable: rovnováha `()` ve validátoru (iter 61/62), sdílený glitch registr
  (iter 63), CDP :hover/:active (iter 55/58), scrollbar-trap aritmetika (fixture 8), focus-visible
  fixture via focusOutline z pozorování (iter 65/66), **stress-batch monitoring s kumulativní
  statistkou (iter 67)**.
- Ponaučení iterace 67: batch single-temperature experiment nedává silnou statistiku (horní mez
  ~36 % i při 8/8); hodnota je v 0 recidivách consecutive kol na stresové teplotě + existující
  deterministické bráně, ne v číslu miss-rate samotném.
- Suite **9/9 exit 0** po iteraci 67. NOTES smyčky má 119 řádků, kompletní po iteraci 67.

Neověřené na tomto PC: nic – grader i trasa modelu běží native na Linuxu (Electron headless);
testy vyžadující Windows se v repozitáři nejsou.
