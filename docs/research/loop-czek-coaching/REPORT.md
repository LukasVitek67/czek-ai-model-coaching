# Průběžná zpráva – smyčka czek-ai model coaching (iterace 73 – monitor nového módu „featured aspect-ratio auto" na transfer10, 4 čerstvá kola t=0.7 = 4/4 perfect,modus ne recidivoval, suite 9/9)

## Co se v této iteraci změnilo (iterace 73)
1. **Monitorovací měření nového failure módu (open item iterace 72):** mód „featured ztraci aspect-ratio"
   (`.card.featured { aspect-ratio: auto }` ve 3-track container query, kolo 395 = 125/130, 5× cardRatio na
   875/876/914/915/1440) byl zatím doložen jen 1× ze 2 vzorků t=0.7. Cíl iterace: overit, zda recidivuje.
2. **4 čerstvá živá kola transfer10, t=0.7, pravidla v11, lokální model (externí API 0):**
   - kolo **397** → **130/130**, stop/1/0vr, hash 6426ea60… == baseline, 0 chyb;
   - kolo **398** → **130/130**, stop/1/0vr, hash == baseline, 0 chyb;
   - kolo **399** → **130/130**, stop/1/0vr, hash == baseline, 0 chyb;
   - kolo **400** → **130/130**, stop/1/0vr, hash == baseline, 0 chyb.
   - **4/4 perfect; sledovaný mód 0× ze 4.**
3. **Kumulativní statistika transfer10:** t=0.7 celkem **5/6 perfect** (jediná porážka 395), miss-rate
   ~16,7 %, horní mez rule of three 3/6 = 50 % → **dokaz systematičnosti neexistuje**. Transfer10 dohromady
   7 kol (t=0.2 1/1, t=0.7 5/6). **Rozhodnutí: cílená klauzule/validátor proti „aspect-ratio: auto u
   featured" zatím nepotřebná** (stejný postup jako u 2-track/focusOutline tříd); mód zůstává na listku
   sledovaných, při další recidivitě (≥2/6) zvážit klauzuli.
4. **Testy (suite 9/9 exit 0):** smoke **315 round records** (dříve 311, +4), css validace 310 submisí clean,
   glitche 4/4, 0 FP, fixture coverage **11/11** (transfer10=400), known-failures 239/258/284/359 OK,
   fixtury 130/130; smoke-negative, grader-fallback, css-validation, evidence-cache, prompt-hygiene,
   coach-cli, mutation-audit, hover-capability: PASS. BEST.md (repo) auto-refresh: transfer10 130/130
   (kolo 400), ostatní presety bez změny.
5. **Změny v repozitáři:** ŽÁDNÁ změna skriptů (čistě měřicí iterace). 4× round-397..400.json (cache
   docs/research), 4× submissions/raw + css, BEST.md (auto-refresh), evidence
   `iteration-73-transfer10-aspect-ratio-monitor.txt`.
6. **Stav:** HEAD **`61b5a5d`** (`test(loop): iteration 73 - aspect-ratio mode monitor on transfer10, fresh
   rounds 397-400 (t=0.7), 4/4 perfect 130/130, suite 9/9`) na `loop/czek-coaching`, **1 unpushed** (driver
   mezitím pushnul `008adaf` = iterace 72 accepted), strom čistý. Živá kola 4, externí API 0, klíče
   nespotřebovány. NOTES 119 řádků, kompletní po iteraci 73.

## Dokončení iterace 72 (historie)
Nová fixture **10/transfer10** (judge 71 bod 3): gutter 0 (první použitá hodnota, efektivně 15 ze scrollbaru),
prahy 600/860, cap 900 = T2+40, hrany 615/875/915; self-check codex 130/130; fixtureHash c14a611a→bb92f345,
publicRows 0–9 bez driftu. Živá kola 394–396: 2/3 perfect; kolo 395 odhalilo **nový failure mód „featured
ztraci aspect-ratio"** (125/130, 5× cardRatio auto vs 4/3). Commit `55311f3`.

## Dokončení iterace 71 (historie)
Čerstvá živá kola transfer9 t=0.2/0.7: kola 390–393 = **4/4 perfect 130/130**; transfer9 celkem 6/6 přes
tři teploty. Čistě měřicí iterace; commit `eb0a649`.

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
| iter 70 | fixture 9 transfer9 + živá kola 388–389 | v11 | 0.7 / 1.5 | 2/2 perfect 130/130; codex 130/130; suite 9/9; fixtureHash 7f35f5bf→c14a611a; publicRows 0–8 bez driftu |
| iter 71 | čerstvá kola 390–393 transfer9 (t=0.2 ×3, t=0.7) | v11 | 0.2 / 0.7 | 4/4 perfect 130/130, hash == baseline; transfer9 celkem 6/6; suite 9/9; skóre 130/130 (strop) |
| iter 72 | fixture 10 transfer10 + živá kola 394–396 | v11 | 0.2 / 0.7 / 0.7 | 2/3 perfect (394, 396 = 130/130; 395 = 125/130 = nový mód aspect-ratio); codex 130/130; suite 9/9; fixtureHash c14a611a→bb92f345; publicRows 0–9 bez driftu; coverage 11/11 |
| **iter 73** | **monitor módu transfer10, kola 397–400 (t=0.7 ×4)** | v11 | 0.7 | **4/4 perfect 130/130, hash == baseline, mód 0×/4; transfer10 t=0.7 kumulativně 5/6, miss-rate ~16,7 % → klauzula nepotřebná; suite 9/9; bez změny skriptů** |

## Commits
`61b5a5d` (`test(loop): iteration 73 - aspect-ratio mode monitor on transfer10, fresh rounds 397-400
(t=0.7), 4/4 perfect 130/130, suite 9/9`) na `loop/czek-coaching` – lokální, **1 unpushed** (push dělá
driver); driver mezitím pushnul `008adaf` (iterace 72 accepted). Dříve `55311f3`, `eb0a649`, `6341ca8`,
`69a12d7`, `3444bcd`, `89a3e16`, `fa55a9c`, `6f27ba7`, `706c782`, `eeddbed`, `6f26e15`, `450d655`,
`e4ed5a9`, `aaa6e3c`, `f4522b0`, `1788489`, `e477aef`, `570d78b`, `55c10db`, `0d4f763`, `4c64e82`,
`853b2a3`, `1869eb6`, `a4ab67a`, `55b34f2`, `92a2bd8`, `e5a8ca8`, `998ed58`, `cdaf3d8`, `2f5efbe`,
`ccd6e4c`, `9f7526a`, `2a0b641`, `dd90d2c`, `c50a2b8`, `425ba94`, `2e73e95`, `d7f823f`, `19b168b`,
`9e78449`, `efda7df`, `8e1ddcb`, `1230b69`, `ce94fa7`, `44d0ab9`, `ba47261`, `b4a0fbc`, `88abeae`,
`f4c40be`, `976daf2`, `83c6f0a`, `12acf90`, `82aff1d`, `594a7b5`, `d0f4aef`, `78885ea`, `6082a64`,
`430ade4`, `f77fa96`. Strom čistý.

## Co je OTVŘENÉ příště
- **Sledovaný failure mód „featured ztraci aspect-ratio" zůstává otevřený, ale ne systematičtý:** po iteraci
  73 je poměr 1× ze 6 vzorků t=0.7 na transfer10 (miss-rate ~16,7 %). Cílená klauzule/validátor se zvažuje
  až při další recidivitě (≥2 ze 6); dosud platí stejný postup jako u 2-track/focusOutline tříd (deterministická
  branou known-failure záznam, ne klauzule v promptu).
- Dle judge 68–72 **neruskovat opakovací batche** na stávajících fixturách (fixtury pokrývají 11 presetů 0–10);
  novou iteraci má smysl zahájit při novém failure módu/recidivě, nové geometrii (jiný gutter/prah/cap vztah)
  nebo při driver-side podnětu.
- Zbývající open items jsou mimo pravomoc smyčky: (a) push `61b5a5d` (dělá driver); (b) formální
  `strata-loop stop` / PR (rozhodnutí drivera/uživatele); (c) driver-side patch report-before.md v
  `iterateWork` a objemový cap ~120 kB na tělo diff.txt (finding iterace 69; vyžaduje restart service,
  eskalovat uživateli).
- Ochranné vzory jsou reusable: rovnováha `()` ve validátoru (iter 61/62), sdílený glitch registr (iter 63),
  CDP :hover/:active (iter 55/58), scrollbar-trap aritmetika (fixture 8), focus-visible fixture (iter 65/66),
  stress-batch monitoring (iter 67/68), regenerace useklých diff z gitu (iter 69), nová geometrie fixture +
  regenerace evidence (iter 70/72), doplnění teplotního pokrytí drobným čerstvým batchem (iter 71),
  monitorovací batch nového módu bez změny skriptů (iter 73).
- Ponaučení iterace 73: jeden incidentální failure mód z malé vzorky (1/2) nelze interpretovat jako
  systematický – až 4 čerstvá kola ukázala 0/4 recidiv; rozhodnutí o klauzuli patří až po dosečení
  statistikum (prah ≥2/6), nie po prvním výskytu.

Neověřené na tomto PC: nic – grader i trasa modelu běží native na Linuxu (Electron headless);
testy vyžadující Windows se v repozitáři nejsou.
