# Průběžná zpráva – smyčka czek-ai model coaching (iterace 72 – nová fixture 10/transfer10 + 3 živá kola, 2/3 perfect, zachycen NOVEN failure mód „featured aspect-ratio auto ve 3-track stavu", suite 9/9)

## Co se v této iteraci změnilo (iterace 72)
1. **Nová geometrie fixture `10`/transfer10** (podle judge 71 bod 3 – nová geometrie, ne opakovací kolo):
   - **gutter deklarovaný 0** – první použitá hodnota (dosud 40/48/56/64/72); frame height 0 → svislý
     scrollbar +15 px, takže efektivní gutter 15 i při deklarované 0. Model ho musí odvodit z pozorování
     (mainWidth = viewport − 15).
   - **prahy 600/860** v container prostoru (nový pár; dosud použité: 540/840, 600/900, 480/760, 520/980,
     700/780, 770/782, 620/880, 560/880 ×2, 640/920).
   - **cap 900 = T2 + 40** – nový vztah capu (dosud +0/+18/+20/+60/+120/+160/+280/+300); 3-track pásmo
     měří jen 40 px.
   - hrany: T1 viewport 615, T2 viewport 875, cap viewport 915; skryté šířky
     [320, 614, 615, 616, 874, 875, 876, 914, 915, 1440] – strídají hrany T1 (container 599/600/601),
     hrany T2 (859/860/861), hranu capu (mainWidth 899→900) a 320/1440.
   - viditelné vzorky [420, 700, 1300]: 1-track (main 405), 2-track (main 685), 3-track+cap (main 900 = cap,
     odvoditelný); barvy karta #d7e8ee = rgb(215,232,238), featured #f7dbe8 = rgb(247,219,232) (hex == rgb,
     ponaučení iterace 70).
   - Self-check: `CZEK_COURSE_TRANSFER=10 node grade.cjs` – reference assert + codexReconstruction **130/130**
     (hiddenViewports 10). Evidence-transfer10: 420 → main 405 (gutter 15), 700 → 685, 1300 → 900 = cap;
     barvy souhlasí; overflow false.
2. **FixtureHash `c14a611a…` → `bb92f345…`**; všech 11 evidence regenerováno přes `coach.mjs --dry-run`;
   publicRows presetů 0–9 **bajtově identické** se starými (0 drift; porovnání se zálohou /tmp/czek-ev-bak).
3. **Živá kola na transfer10 (v11 pravidla, lokální model)** – 3 kola, externí API 0:
   - kolo **394** transfer10 t=0.2 → **130/130**, finish=stop, attempts=1, validationRetries=0,
     gradeOutputHash 6426ea60… == baseline, errorCount 0, kategorie {};
   - kolo **395** transfer10 t=0.7 → **125/130**, finish=stop, attempts=1, vr=0, errorCount 5, kategorie
     {layout: 5} – **NOVÝ FAILURE MÓD „featured ztraci aspect-ratio"**: model ve 3-track container query dal
     `.card.featured { aspect-ratio: auto }` → 5× cardRatio (auto vs 4/3) na šířkách 875/876/914/915/1440
     (všechny 3-track). Feature span byl správně (0× featureWidth) – model ztratil poměr 4/3 u featured karty
     právě ve 3-track stavu; gradeOutputHash 395 = c6b93848… (liší se od baseline);
   - kolo **396** transfer10 t=0.7 → **130/130**, stop/1/0, hash 6426ea60… == baseline, 0 chyb.
   - Bilance: **2/3 perfect**; nový mód zatím **1× ze 2** t=0.7 vzorků (nesystematický, ale nový a
     sledovatelný – kategorie „featured span × aspect-ratio" dosud v loopu nezaznamenaná). Cílená klauzule
     zatím nepotřebná (mód 1×/2, nejde o recidiční třídu typu 2-track/focusOutline).
4. **Testy (suite 9/9 exit 0):**
   - smoke: **311 round records** (dříve 308, +3), css validace 306 submisí clean, glitche 4/4, **0 FP**,
     fixture coverage **11/11** (transfer10=396), known-failures 239/258/284/359 OK, fixtury 130/130;
   - smoke-negative (sandbox +transfer10 stub round-30), grader-fallback, css-validation, evidence-cache
     (11/11 presetů, hash bb92f345…), prompt-hygiene (11/11 presetů), coach-cli, mutation-audit,
     hover-capability: PASS.
   - BEST.md (repo) auto-refresh: sekce preset transfer10 s 130/130 (kolo 394) přibyla; ostatní presety bez změny.
5. **Změny v repozitáři:** grade.cjs varianta '10' (thresholds/visible/hidden/alter); coach.mjs PRESET/
   thresholds/usage/BEST poznámka; test/smoke.js (VARIANTS 11), test/smoke-negative.js (stub round-30),
   test/evidence-cache.js (PRESETS+WIDTHS), test/prompt-hygiene.js (PRESETS 11); 11× evidence-*.json (hash),
   evidence-transfer10.json (nový), 3× round-394/395/396.json, 3× submissions/raw + css,
   iteration-72-transfer10-fixture.txt.
6. **Stav:** HEAD **`55311f3`** (`test(loop): add fixture 10 transfer10 (gutter 0, thresholds 600/860, cap
   T2+40)`) na `loop/czek-coaching`, **1 unpushed** (driver mezitím pushnul `99d50be` = iterace 71 accepted),
   strom čistý. Worker 72 došel na čase dřív, než zapsal report – iterace 72 je tímto doplněna. NOTES 115
   řádků, kompletní po iteraci 72. Živá kola 3, externí API 0, klíče nespotřebovány.

## Dokončení iterace 71 (historie)
Čerstvá živá kola transfer9 t=0.2/0.7 podle judge 70 bod 1: kola 390–393 (t=0.2 ×3, t=0.7 ×1) = **4/4 perfect
130/130**, vse stop/1/0vr, hash 6426ea60… == baseline, 0 nových módů; transfer9 celkem **6/6** (t=0.2 3/3 –
nové pokrytí, t=0.7 2/2, t=1.5 1/1). Čistě měřicí iterace bez změny skriptů; suite 9/9, smoke 308 rec,
coverage 10/10; commit `eb0a649`.

## Dokončení iterace 70 (historie)
Nová fixture **9/transfer9** (judge 69 bod 3): gutter 72 (ef. 87 kvůli scrollbaru), prahy 640/920,
cap 1040 = T2+120, edges 727/1007/1127, hidden straddle všech three edges; alter() barvy #d4e9e4/#fbe2b6.
Self-check codex 130/130; živá kola 388/389 2/2 perfect. FixtureHash 7f35f5bf→c14a611a, publicRows 0–8
bajtově identické. Commit `6341ca8`. Ponaučení: hex featured musí být #fbe2b6 = rgb(251,226,182).

## Dokončení iterace 69 (historie)
Doplnění useklých diff.txt: scan 68 iterací našel 6 useklých (0018/0033/0034/0061/0062/0065) – driver
zapisuje tělo diffu s capem ~120 kB. Obnoveno regenerací z gitu, bajtově ověřeno, +237 711 B → 0/68
useklých. Commit `69a12d7`.

## Historie (dřívější iterace)
- **Iterace 62–68:** reject iter 61 opraven; single source of truth pro mustCatch glitche; fixture
  focusOutline; stres t=1.5 odhalil focusOutline mód → pravidla v11; stress batche transfer5 12/13 a
  transfer8 17/18 (t=1.5: 10/10).
- **Iterace 58–60:** fixture '7' transfer7 s CDP :hover/:active (ref 150/150); fixture '8'.
- **Iterace 51–57:** grader fix focusOutline slepá skříň; live ověření trasy; coach.mjs usage+guard;
  mutační audit 13/13; hover/active capability; forensika flaku.
- **Iterace 43–32:** prompt-hygiene, evidence-cache, grader-fallback, css-validation, fixture coverage,
  known-failure kontroly; fixtury transfer4/5/6; pravidla v1–v10 → **LOOP formálně uzavřen na 130/130 od
  iterace 32**.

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
| iter 71 | čerstvá kola 390–393 transfer9 (t=0.2 ×3, t=0.7) | v11 | 0.2 / 0.7 | 4/4 perfect 130/130, hash == baseline; transfer9 celkem 6/6; suite 9/9; skóre 130/130 (strop) |
| **iter 72** | **fixture 10 transfer10 + živá kola 394–396** | v11 | 0.2 / 0.7 / 0.7 | **2/3 perfect (394, 396 = 130/130; 395 = 125/130 = nový mód aspect-ratio); codex 130/130; suite 9/9; fixtureHash c14a611a→bb92f345; publicRows 0–9 bez driftu; coverage 11/11** |

## Commits
`55311f3` (`test(loop): add fixture 10 transfer10 (gutter 0, thresholds 600/860, cap T2+40)`) na
`loop/czek-coaching` – lokální, **1 unpushed** (push dělá driver); driver mezitím pushnul `99d50be`
(iterace 71 accepted). Dříve `eb0a649`, `6341ca8`, `69a12d7`, `3444bcd`, `89a3e16`, `fa55a9c`, `6f27ba7`,
`706c782`, `eeddbed`, `6f26e15`, `450d655`, `e4ed5a9`, `aaa6e3c`, `f4522b0`, `1788489`, `e477aef`,
`570d78b`, `55c10db`, `0d4f763`, `4c64e82`, `853b2a3`, `1869eb6`, `a4ab67a`, `55b34f2`, `92a2bd8`,
`e5a8ca8`, `998ed58`, `cdaf3d8`, `2f5efbe`, `ccd6e4c`, `9f7526a`, `2a0b641`, `dd90d2c`, `c50a2b8`,
`425ba94`, `2e73e95`, `d7f823f`, `19b168b`, `9e78449`, `efda7df`, `8e1ddcb`, `1230b69`, `ce94fa7`,
`44d0ab9`, `ba47261`, `b4a0fbc`, `88abeae`, `f4c40be`, `976daf2`, `83c6f0a`, `12acf90`, `82aff1d`,
`594a7b5`, `d0f4aef`, `78885ea`, `6082a64`, `430ade4`, `f77fa96`. Strom čistý.

## Co je OTVŘENÉ příště
- **Nový failure mód ke sledování (doporučení iterace 72):** „featured ztraci aspect-ratio" –
  `.card.featured { aspect-ratio: auto }` ve 3-track container query (kolo 395, 5× cardRatio na
  875/876/914/915/1440). Zatím 1× ze 2 t=0.7 vzorků na transfer10 → dalším krokem je pár čerstvých kol
  transfer10 t=0.7 (případně dle judgeho zadání) k ověření, zda mód recidivuje; pravidlo/validátor proti
  „aspect-ratio: auto u featured ve span stavu" teprve tehdy, pokud se prokáže systematičnost (cilena
  klauzule zatím nepotrebna – stejný postup jako u 2-track/focusOutline tříd).
- Zbývající open items jsou mimo pravomoc smyčky: (a) push `55311f3` (dělá driver); (b) formální
  `strata-loop stop` / PR (rozhodnutí drivera/uživatele); (c) driver-side patch report-before.md v
  `iterateWork` a objemový cap ~120 kB na tělo diff.txt (finding iterace 69; vyžaduje restart service,
  eskalovat uživateli).
- **Stress/generalizační statistika:** transfer10 má 3 kola přes 2 teploty (t=0.2 1/1, t=0.7 1/2 + 1× nový
  mód). Podle judge 68/69/70/71 neruskovat opakovací batche na stávajících fixturách; novou iteraci má
  smysl zahájit při novém failure módu/recidivě, nové geometrii (fixtury pokrývají 11 presetů, 0–10) nebo
  při driver-side podnětu.
- Ochranné vzory jsou reusable: rovnováha `()` ve validátoru (iter 61/62), sdílený glitch registr (iter 63),
  CDP :hover/:active (iter 55/58), scrollbar-trap aritmetika (fixture 8), focus-visible fixture (iter 65/66),
  stress-batch monitoring (iter 67/68), regenerace useklých diff z gitu (iter 69), nová geometrie fixture +
  regenerace evidence (iter 70/72), doplnění teplotního pokrytí drobným čerstvým batchem (iter 71).
- Ponaučení iterace 72: gutter 0 je první hodnota, kde model vidí efektivní gutter jen z pozorování
  (scrollbar +15) – odvozovací doklad generalizace; nový vztah capu (+40) zúžil 3-track pásmo na 40 px a
  odhalil dosud nezachycený mód ztráty poměru featured karty.

Neověřené na tomto PC: nic – grader i trasa modelu běží native na Linuxu (Electron headless);
testy vyžadující Windows se v repozitáři nejsou.
