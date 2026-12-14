# Průběžná zpráva – smyčka czek-ai model coaching (iterace 71 – čerstvá kola transfer9 t=0.2/0.7, 4/4 perfect 130/130, transfer9 celkem 6/6, suite 9/9)

## Co se v této iteraci změnilo (iterace 71)
1. **Čerstvá živá kola transfer9 podle judge 70 bod 1** („pár čerstvých kol transfer9 při
   t=0.2/0.7 pro posílení generalizačního dokazu, ne opakovací stres batch"). Iterace 70
   pokryla transfer9 jen t=0.7 (kolo 388) a t=1.5 (kolo 389); **t=0.2 zůstalo neovereno**.
   - round **390** transfer9 t=0.2 → **130/130**, finish=stop, attempts=1,
     validationRetries=0, gradeOutputHash 6426ea60… == baseline, errorCount 0;
   - round **391** transfer9 t=0.2 → **130/130**, stop/1/0, hash == baseline;
   - round **392** transfer9 t=0.2 → **130/130**, stop/1/0, hash == baseline;
   - round **393** transfer9 t=0.7 → **130/130**, stop/1/0, hash == baseline.
   **4/4 perfect**, kategorie chyb {} u všech kol; žádné opakování stresu t=1.5.
2. **Kumulativní statistika transfer9 (v11, lokální model): 6/6 perfect 130/130** –
   t=0.2 3/3 (nová pokrytí, dříve 0 kol), t=0.7 2/2 (388, 393), t=1.5 1/1 (389).
   Módy 2-track/focusOutline/paren 0×, **žádný nový failure mód** → v11 rules generalizují na
   geometrii transfer9 (gutter 72/ef. 87, prahy 640/920, cap 1040 = T2+120) napříč třemi
   teplotami bez cílené klauzule.
3. **Čistě měřicí iterace – žádná změna skriptů** (grade.cjs/coach.mjs/testy nedotčeny,
   fixtureHash beze změny, evidence cache ostatních presetů nedotčena). Změny: 4× cache
   round-390..393.json, 4× submissions/raw + round-390..393.css, BEST.md auto-refresh
   (transfer9 best 389 → 393, obě 130/130), evidence soubor.
4. **Testy:** suite **9/9 exit 0** (smoke, smoke-negative, grader-fallback, css-validation,
   evidence-cache, prompt-hygiene, coach-cli, mutation-audit, hover-capability);
   smoke: **308 round records** (dříve 304, +4), css validace 303 submisí clean, glitche
   4/4 zachyceny, **0 FP**, fixture coverage **10/10** (transfer9=393), known-failures
   239/258/284/359 OK, fixtury 130/130.
5. **Stav:** HEAD iterace začátek c89fca1 (driver pushnul iteraci 70 → open item „push
   6341ca8" vyřízený). Nový commit **`eb0a649`** (`test(loop): iteration 71 - fresh transfer9
   rounds 390-393 (t=0.2 x3, t=0.7), 4/4 perfect 130/130, suite 9/9`), **1 unpushed**, strom
   čistý (push dělá driver). Živá kola 4, externí API 0, klíče nespotřebovány.
   Evidence `docs/research/loop-czek-coaching/iteration-71-transfer9-fresh-rounds.txt`.
   NOTES 119 řádků, kompletní po iteraci 71. Změny v loops repo nechávám necommitnuté
   (konvence z iterace 69).

## Dokončení iterace 70 (historie)
Nová fixture **9/transfer9** (judge 69 bod 3): gutter 72 (ef. 87 kvůli scrollbaru), prahy
640/920, cap 1040 = T2+120 (nový vztah capu), edges 727/1007/1127, hidden straddle všech
three edges; alter() barvy #d4e9e4/#fbe2b6. Self-check codex 130/130; živá kola 388/389
2/2 perfect. FixtureHash 7f35f5bf→c14a611a, regenerováno všech 10 evidence, publicRows 0–8
bajtově identické (0 drift). Commit `6341ca8`. Ponaučení: hex featured musí být #fbe2b6 =
rgb(251,226,182), ne #fbe6b6 (10× featureColor fail).

## Dokončení iterace 69 (historie)
Doplnění useklých diff.txt: scan 68 iterací našel 6 useklých (0018/0033/0034/0061/0062/0065)
– driver zapisuje tělo diffu s capem ~120 kB. Obnoveno regenerací z gitu, bajtově ověřeno,
+237 711 B → 0/68 useklých. Commit `69a12d7`.

## Historie (dřívější iterace)
- **Iterace 62–68:** reject iter 61 opraven; single source of truth pro mustCatch glitche;
  fixture focusOutline; stres t=1.5 odhalil focusOutline mód → pravidla v11; stress batche
  transfer5 12/13 a transfer8 17/18 (t=1.5: 10/10).
- **Iterace 58–60:** fixture '7' transfer7 s CDP :hover/:active (ref 150/150); fixture '8'.
- **Iterace 51–57:** grader fix focusOutline slepá skříň; live ověření trasy; coach.mjs
  usage+guard; mutační audit 13/13; hover/active capability; forensika flaku.
- **Iterace 43–32:** prompt-hygiene, evidence-cache, grader-fallback, css-validation,
  fixture coverage, known-failure kontroly; fixtury transfer4/5/6; pravidla v1–v10 →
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
| iter 68 | stress batch 380–387 (živá kola 8) | v11 | 1.5 | 8/8 perfect 130/130 na transfer8; 0 recidiv; kumulativně transfer8 17/18, t=1.5 10/10 |
| iter 69 | náprava záznamů (živá kola 0) | – | – | 6/68 → 0/68 useklých diff.txt; +237 711 B; suite 9/9; skóre 130/130 |
| iter 70 | fixture 9 transfer9 + živá kola 388–389 | v11 | 0.7 / 1.5 | 2/2 perfect 130/130; codex self-check 130/130; suite 9/9; fixtureHash 7f35f5bf→c14a611a; publicRows 0–8 bez driftu |
| **iter 71** | **čerstvá kola 390–393 transfer9 (t=0.2 ×3, t=0.7)** | v11 | 0.2 / 0.7 | **4/4 perfect 130/130, hash == baseline, 0 nových módů; transfer9 celkem 6/6 (t=0.2 pokrytí 0→3/3); suite 9/9; skóre 130/130 (strop)** |

## Commits
`eb0a649` (`test(loop): iteration 71 - fresh transfer9 rounds 390-393 (t=0.2 x3, t=0.7),
4/4 perfect 130/130, suite 9/9`) na `loop/czek-coaching` – lokální, push dělá driver
(**1 unpushed**); driver mezitím pushnul `c89fca1` (iteration 70 accepted → open item
„push 6341ca8" vyřízen); dříve `6341ca8`, `69a12d7`, `3444bcd`, `89a3e16`, `fa55a9c`,
`6f27ba7`, `706c782`, `eeddbed`, `6f26e15`, `450d655`, `e4ed5a9`, `aaa6e3c`, `f4522b0`,
`1788489`, `e477aef`, `570d78b`, `55c10db`, `0d4f763`, `4c64e82`, `853b2a3`, `1869eb6`,
`a4ab67a`, `55b34f2`, `92a2bd8`, `e5a8ca8`, `998ed58`, `cdaf3d8`, `2f5efbe`, `ccd6e4c`,
`9f7526a`, `2a0b641`, `dd90d2c`, `c50a2b8`, `425ba94`, `2e73e95`, `d7f823f`, `19b168b`,
`9e78449`, `efda7df`, `8e1ddcb`, `1230b69`, `ce94fa7`, `44d0ab9`, `ba47261`, `b4a0fbc`,
`88abeae`, `f4c40be`, `976daf2`, `83c6f0a`, `12acf90`, `82aff1d`, `594a7b5`, `d0f4aef`,
`78885ea`, `6082a64`, `430ade4`, `f77fa96`. Strom čistý.

## Co je OTVŘENÉ příště
- Zbývající open items jsou mimo pravomoc smyčky: (a) push `eb0a649` (dělá driver); (b)
  formální `strata-loop stop` / PR (rozhodnutí drivera/uživatele); (c) driver-side patch
  report-before.md v `iterateWork` a objemový cap ~120 kB na tělo diff.txt (finding iterace
  69; vyžaduje restart service, eskalovat uživateli).
- **Stress/generalizační statistika:** transfer9 má nyní 6 kol přes 3 teploty (t=0.2 3/3,
  t=0.7 2/2, t=1.5 1/1) = solidní doklad generalizace v11 na novou geometrii. Podle judge
  68/69/70 neruskovat další opakovací batche na stávajících fixturách; novou iteraci má
  smysl zahájit jen při novém failure módu nebo recidivě sledovaných tříd, nebo při
  driver-side podnětu. Geometrické pokrytí je 10 presetů (fixture 0–9).
- Ochranné vzory jsou reusable: rovnováha `()` ve validátoru (iter 61/62), sdílený glitch
  registr (iter 63), CDP :hover/:active (iter 55/58), scrollbar-trap aritmetika (fixture 8),
  focus-visible fixture (iter 65/66), stress-batch monitoring (iter 67/68), regenerace
  useklých diff z gitu (iter 69), nová geometrie fixture + regenerace evidence (iter 70),
  **doplnění teplotního pokrytí nového fixture drobným čerstvým batchem dle judgeho zadání
  (iter 71)**.
- Ponaučení iterace 71: čerstvá kolo přes cache evidence trvají ~25 s/kolo a jsou stabilní
  (vše stop/1/0vr, hash == baseline); t=0.2 je na transfer9 nejlevnější způsob, jak
  posílit generalizační doklad, aniž by šlo o opakovací stres.

Neověřené na tomto PC: nic – grader i trasa modelu běží native na Linuxu (Electron headless);
testy vyžadující Windows se v repozitáři nejsou.
