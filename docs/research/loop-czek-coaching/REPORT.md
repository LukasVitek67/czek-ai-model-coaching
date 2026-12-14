# Průběžná zpráva – smyčka czek-ai model coaching (iterace 68 – stress batch transfer8 t=1.5: 8/8 perfect, 0 recidiv známých módů)

## Co se v této iteraci změnilo (iterace 68)
1. **Stress batch 8 živých kol 380–387 na jiném presetu** (transfer8 – gutter 64 → efektivně 79, cap 940,
   prahy 560/880; pravidla v11, t=1.5, maxTokens 8192, jen lokální Strata) – pokračování open itemu
   judge 67 bod 3 (rozšířit statistiku na jiný preset/teplotu místo dalšího opakování transfer5 t=1.5).
   Transfer8 dosud běžel jen při t≤1.2. Výsledek: **8/8 perfect 130/130**, všechna kola stop / 1 pokus /
   0 validačních retry, gradeOutputHash `6426ea60…` == baseline, errorCount 0.
   **Recidive známých módů 0×: 2-track (284/365), focusOutline (359), paren (348); žádný nový failure mód.**
2. **Kumulativní statistika transfer8** (z docs/research cache, 18 kol): 17/18 perfect, jediná porážka
   348 (101/130, paren mód, t=1.2, v10 – před validátorem rovnováhy `()`; od iterace 61 chytán cssvalidate
   + mustCatch). Concentrated na stres: t=1.5 transfer8 = 10 kol (360, 363 v10 + 380–387 v11) = **10/10
   perfect**. Samotný batch 8/8 → horní mez miss-rate ~31,8 % (rule of three 37,5 %); n=8 je slabé, berme
   jako korelát (stejné ponaučení jako iterace 67).
3. **Závěr:** pravidla v11 generalizují na cizí geometrii (gutter 64/cap 940) při stresové teplotě 1,5 –
   cílená klauzule nepotřebná; loop zůstává formálně uzavřen na 130/130 (od iterace 32).
4. **Měření před → po:** žádná změna skriptů (čistě měřicí iterace). Suite **před 9/9 exit 0**
   (iterace 67, 294 rec) → **po 9/9 exit 0**: smoke 302 rec, css validace 297 clean + glitche 4/4 + 0 FP,
   coverage 9/9 (transfer8 best = 387), known-failures 239/258/284/359 + fixtury 130/130, focus mutace
   2px → 120/130, negative, grader-fallback, css-validation, evidence-cache, prompt-hygiene, coach-cli,
   mutation-audit, hover-capability – vše exit 0. Skóre benchmarku se nemění (130/130 od iterace 32).
5. **Stav:** commit `a573e8d` (`test(loop): stress batch 380-387 transfer8 t=1.5 v11 - 8/8 perfect,
   0 recurrence of 2-track/focusOutline/paren modes`), strom čistý, **1 unpushed commit**. Driver mezitím
   pushnul `3294580` (obsahuje `3444bcd` z iterace 67) – open item „push" je tím vyřízený. Secret scan
   diffu čistý (jen results-cache + submise + evidence). Evidence
   `docs/research/loop-czek-coaching/iteration-68-transfer8-stress.txt`. NOTES 118 řádků.
   Živá kola 8, externí API 0, klíče nespotřebovány.

## Dokončení iterace 67 (historie)
- Stress batch 372–379 (transfer5, v11, t=1.5): 8/8 perfect 130/130; 2-track mód 0/8 recidiv;
  kumulativně v11 t=1.5 transfer5 12/13 perfect (miss-rate 7,7 %, CP horní mez ~36 %); klauzule
  nepotřebná (třídu 2-track chrání known-fail 284 + fixture 130/130). `3444bcd`.

## Historie (dřívější iterace)
- **Iterace 62–66:** reject iter 61 opraven; single source of truth pro mustCatch glitche; fixture
  focusOutline (round-359 + `a:focus-visible` = 130/130, known-fail 359 = 120/130); 8 čerstvých
  živých kol = 8/8 perfect; stres t=1.5 odhalil focusOutline mód (359) → pravidla **v11** vychozi.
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
| iter 67 | stress batch 372–379 (živá kola 8) | v11 | 1.5 | 8/8 perfect; 2-track mód 0/8 recidiv; kumulativně v11 t=1.5 transfer5 12/13 |
| **iter 68** | **stress batch 380–387 (živá kola 8)** | **v11** | **1.5** | **8/8 perfect 130/130 na transfer8; 0 recidiv 2-track/focusOutline/paren; kumulativně transfer8 17/18, t=1.5 10/10** |

## Commits
`a573e8d` (`test(loop): stress batch 380-387 transfer8 t=1.5 v11 - 8/8 perfect, 0 recurrence of
2-track/focusOutline/paren modes`) na `loop/czek-coaching` – lokální, push dělá driver (**1 unpushed**);
driver pushnul `3294580` (obsahuje `3444bcd`); dříve `3444bcd`, `89a3e16`, `fa55a9c`, `6f27ba7`,
`706c782`, `eeddbed`, `6f26e15`, `450d655`, `e4ed5a9`, `aaa6e3c`, `f4522b0`, `1788489`, `e477aef`,
`570d78b`, `55c10db`, `0d4f763`, `4c64e82`, `853b2a3`, `1869eb6`, `a4ab67a`, `55b34f2`, `92a2bd8`,
`e5a8ca8`, `998ed58`, `cdaf3d8`, `2f5efbe`, `ccd6e4c`, `9f7526a`, `2a0b641`, `dd90d2c`, `c50a2b8`,
`425ba94`, `2e73e95`, `d7f823f`, `19b168b`, `9e78449`, `efda7df`, `8e1ddcb`, `1230b69`, `ce94fa7`,
`44d0ab9`, `ba47261`, `b4a0fbc`, `88abeae`, `f4c40be`, `976daf2`, `83c6f0a`, `12acf90`, `82aff1d`,
`594a7b5`, `d0f4aef`, `78885ea`, `6082a64`, `430ade4`, `f77fa96`. Strom čistý.

## Co je OTVŘENÉ příště
- Zbývající open items jsou mimo pravomoc smyčky nebo investigativní:
  (a) formální `strata-loop stop` / PR a push `a573e8d` (rozhodnutí drivera/uživatele);
  (b) driver-side patch report-before.md v `iterateWork` (projevuje se v 0058/0062, vyžaduje restart
  service); (c) doplnit useklý diff.txt iterace 62.
- Stress statistika je pokryta na dvou presetech (transfer5 12/13 + transfer8 17/18 kumulativně,
  t=1.5: transfer5 12/13, transfer8 10/10). Novou iteraci má smysl zahájit jen pokud driver najde
  nový failure mód nebo recidivu sledovaných tříd; opakovat živá kola na stávajících fixturách
  už nemá smysl (v11: 100 % při t≤1.2 od iterace 33, t=1.5 transfer8 10/10).
- Ochranné vzory jsou reusable: rovnováha `()` ve validátoru (iter 61/62), sdílený glitch registr
  (iter 63), CDP :hover/:active (iter 55/58), scrollbar-trap aritmetika (fixture 8), focus-visible
  fixture via focusOutline z pozorování (iter 65/66), stress-batch monitoring s kumulativní
  statistkou napříč presetami (iter 67/68).
- Ponaučení iterace 68: stres na cizí geometrii (jiný gutter/cap) je levný a informativní – potvrdil
  generalizaci pravidel v11; single-temperature batch opět nedává silnou statistiku (horní mez ~32 %
  při 8/8), hodnota je v 0 recidivách consecutive kol + deterministických bránách.
- Suite **9/9 exit 0** po iteraci 68. NOTES smyčky má 118 řádků, kompletní po iteraci 68.

Neověřené na tomto PC: nic – grader i trasa modelu běží native na Linuxu (Electron headless);
testy vyžadující Windows se v repozitáři nejsou.
