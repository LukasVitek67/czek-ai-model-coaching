# Průběžná zpráva – smyčka czek-ai model coaching (iterace 70 – nová geometrie fixture 9/transfer9, živá kola 388/389 perfect 130/130, suite 9/9)

## Co se v této iteraci změnilo (iterace 70)
1. **Nová fixture '9' transfer9 podle judge 69 bod 3** („nová geometrie/fixtura namísto opakování
   batchů na transfer5/8"). Loop je od iterace 32 formálně uzavřen (130/130), jediný
   sanctionovaný směr je tedy nová geometrie.
   - **Geometrie:** gutter 72 px (další nová hodnota; doposud 40/48/56/64), efektivní gutter
     **87 px** kvůli +15 px svislého scrollbaru (frame height 0); prahy **640/920** v container
     prostoru (2-track pásmo 280 px); **cap 1040 = T2 + 120** – nový vztah capu (dotud 0/+18/+60,
     tj. cap == T2, T2+18, T2+60), hrana capu leží uvnitř 3-track pásma; hrany viewport
     T1@727, T2@1007, cap@1127.
   - **Vzorky:** visible [420, 860, 1300] (mobil 1 track, tablet 2 tracky, desktop main 1040 = cap);
     hidden [320, 726, 727, 728, 1006, 1007, 1008, 1126, 1127, 1440] – straddle všech three edges + krajní.
   - **alter():** 1120px→1040px, 100%−48px→100%−72px, 540→640, 840→920, barvy #d4e9e4 / #fbe2b6.
2. **Měření:** self-check graderu (node grade.cjs, CZEK_COURSE_TRANSFER=9): codex **130/130** na
   všech 10 skrytých šířkách, failures [], reference assert prošel tichem. Geometrie ověřena z
   publicRows evidence-transfer9.json: w=420 → main 333 = 420 − 87 (1 track); w=860 → main 773
   (2 tracky); w=1300 → main 1040 = cap (3 tracky).
3. **Živá kola (coach.mjs, lokální Strata API, model qwen4-35b-a3b-ud-iq4_xs, v11 rules):**
   - round **388** transfer9 t=0.7 → **130/130**, attempts=1, finish=stop, validationRetries=0,
     gradeOutputHash 6426ea60… == baseline;
   - round **389** transfer9 t=1.5 (stress) → **130/130**, attempts=1, finish=stop.
   **V11 rules generalizují na novou geometrii bez cílené klauzule** (2-track/focusOutline/paren
   módy 0×). Ponaučení during iterace: hex featured musí být **#fbe2b6 = rgb(251,226,182)**;
   chybný hex #fbe6b6 = 120/130 (10× featureColor), opraveno.
4. **FixtureHash / evidence cache:** změna grade.cjs invaliduje cache všech presetů (jeden hash
   pro vše, pattern z iterace 60): 7f35f5bf… → **c14a611a…**. Regenerováno všech 10 evidence-*.json;
   kontrola driftu: publicRows presetů 0–8 **bajtově identické** (cmp, 0 drift), diff každého
   souboru +2/−2 jen fetchedAt + fixtureHash. Nový soubor evidence-transfer9.json.
5. **Testy:** smoke VARIANTS + '9' → coverage **10/10** (transfer9=389), 304 round records,
   glitche 4/4, known-failures 239/258/284/359 OK; smoke-negative 3/3 (+ sandbox kolo 29
   transfer9 dle ponaučení iterace 62); evidence-cache 10/10 (WIDTHS transfer9=[420,860,1300]);
   prompt-hygiene + '9'. **Suite 9/9 exit 0** (smoke, smoke-negative, grader-fallback,
   css-validation, evidence-cache, prompt-hygiene, coach-cli, mutation-audit, hover-capability).
6. **Stav:** HEAD iterace začátek 1efebf8; driver mezitím pushnul `69a12d7` + `1efebf8`
   (iteration 69 accepted) → open item „push 69a12d7" vyřízený. Nový commit **`6341ca8`**
   (`test(loop): iteration 70 - transfer9 fixture (gutter 72/eff 87, thresholds 640/920, cap T2+120)`),
   **1 unpushed**, strom čistý (push dělá driver). Živá kola 2, externí API 0, klíče
   nespotřebovány. Evidence `docs/research/loop-czek-coaching/iteration-70-transfer9-fixture.txt`.
   NOTES 119 řádků, kompletní po iteraci 70. Změny v loops repo (NOTES/SUMMARY/log.jsonl/state.json)
   nechávám necommitnuté, aby je driver sloučil (convence z iterace 69).

## Dokončení iterace 69 (historie)
1. **Open item judge 62–68 „doplnit useklý diff.txt iterace 62" vyřízen + systematický nález.**
   Scan všech 68 dokončených iterací ukázal, že useklých diff.txt je **6, ne jen 0062**:
   0018, 0033, 0034, 0061, 0062, 0065. Root cause: driver zapisuje tělo diffu s capem
   **~120 kB** – všechna useklá těla končí na 120 008–120 286 B, přičemž největší
   nedotčené tělo je 111 928 B (0016). Postiženo 6/68 iterací (8,8 %).
2. **Náprava všech 6 bajtově ověřena** (base..head z log sekce diff.txt, prefix kontrola,
   hunk count == stat, newline na konci): 0018 +134 864 B, 0033 +20 862 B, 0034 +48 997 B,
   0061 +3 864 B, 0062 +4 205 B, 0065 +24 919 B → celkem **+237 711 B**; záznamy
   **6/68 useklých → 0/68**.

## Historie (dřívější iterace)
- **Iterace 62–67:** reject iter 61 opraven; single source of truth pro mustCatch glitche;
  fixture focusOutline (round-359 + `a:focus-visible` = 130/130); 8 čerstvých živých kol
  8/8; stres t=1.5 odhalil focusOutline mód → pravidla v11; stress batch 372–379 8/8.
- **Iterace 58–60:** fixture '7' transfer7 s CDP :hover/:active (ref 150/150); fixture '8'
  transfer8; kola 338/339 perfect. `aaa6e3c`, `e4ed5a9`.
- **Iterace 51–57:** grader fix focusOutline slepá skříň (CDP Tab); live ověření trasy;
  coach.mjs usage+guard; mutační audit 13/13; hover/active capability; forensika flaku
  „Script failed to execute".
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
| **iter 70** | **fixture 9 transfer9 + živá kola 388–389** | v11 | 0.7 / 1.5 | **2/2 perfect 130/130; codex self-check 130/130; suite 9/9; fixtureHash 7f35f5bf→c14a611a; publicRows 0–8 bez driftu** |

## Commits
`6341ca8` (`test(loop): iteration 70 - transfer9 fixture (gutter 72/eff 87, thresholds 640/920,
cap T2+120)`) na `loop/czek-coaching` – lokální, push dělá driver (**1 unpushed**); driver
mezitím pushnul `69a12d7` + `1efebf8` (iteration 69 accepted); dříve `3444bcd`, `89a3e16`,
`fa55a9c`, `6f27ba7`, `706c782`, `eeddbed`, `6f26e15`, `450d655`, `e4ed5a9`, `aaa6e3c`, `f4522b0`,
`1788489`, `e477aef`, `570d78b`, `55c10db`, `0d4f763`, `4c64e82`, `853b2a3`, `1869eb6`, `a4ab67a`,
`55b34f2`, `92a2bd8`, `e5a8ca8`, `998ed58`, `cdaf3d8`, `2f5efbe`, `ccd6e4c`, `9f7526a`, `2a0b641`,
`dd90d2c`, `c50a2b8`, `425ba94`, `2e73e95`, `d7f823f`, `19b168b`, `9e78449`, `efda7df`, `8e1ddcb`,
`1230b69`, `ce94fa7`, `44d0ab9`, `ba47261`, `b4a0fbc`, `88abeae`, `f4c40be`, `976daf2`, `83c6f0a`,
`12acf90`, `82aff1d`, `594a7b5`, `d0f4aef`, `78885ea`, `6082a64`, `430ade4`, `f77fa96`.
Strom čistý.

## Co je OTVŘENÉ příště
- Zbývající open items jsou mimo pravomoc smyčky: (a) push `6341ca8` (dělá driver); (b) formální
  `strata-loop stop` / PR (rozhodnutí drivera/uživatele); (c) driver-side patch report-before.md
  v `iterateWork` (projevuje se v 0058/0062, vyžaduje restart service).
- **Driver write-cap ~120 kB na tělo diff.txt** (finding iterace 69) – u budoucích iterací s
  velkým diffem se záznam může opět useknout; workaround = regenerace z gitu podle postupu
  v evidenci iterace 69 (base..head z log sekce, bajtová prefix kontrola).
- **Stress statistika:** pokryta na transfer5 (12/13) + transfer8 (17/18 kumulativně, t=1.5:
  transfer8 10/10). Transfer9 má zatím jen 2 kola (t=0.7 i t=1.5, obě perfect) = doklad
  generalizace, ne stress Coverage. Podle judge 68/69 neruskovat další opakovací batche na
  stávajících fixturách; novou iteraci má smysl zahájit jen při novém failure módu nebo
  recidivě sledovaných tříd, nebo při driver-side podnětu. Geometrické pokrytí je teď 10
  presetů (fixture 0–9).
- Ochranné vzory jsou reusable: rovnováha `()` ve validátoru (iter 61/62), sdílený glitch
  registr (iter 63), CDP :hover/:active (iter 55/58), scrollbar-trap aritmetika (fixture 8),
  focus-visible fixture (iter 65/66), stress-batch monitoring (iter 67/68), regenerace
  useklých diff z gitu s bajtovou verifikací (iter 69), **nová geometrie fixture +
  regenerace všech evidence po změně fixtureHash (iter 70)**.
- Ponaučení iterace 70: (1) barvy v alter() musí odpovídat přesným rgb triple graderu
  (#fbe2b6 = rgb(251,226,182), ne #fbe6b6 – 10× featureColor fail); (2) fixtureHash je jeden
  pro vše → každá změna grade.cjs vyžaduje regeneraci všech evidence-*.json s kontrolou
  driftu publicRows (cmp, 0 drift).
- Suite **9/9 exit 0** po iteraci 70. NOTES smyčky má 119 řádků, kompletní po iteraci 70.

Neověřené na tomto PC: nic – grader i trasa modelu běží native na Linuxu (Electron headless);
testy vyžadující Windows se v repozitáři nejsou.
