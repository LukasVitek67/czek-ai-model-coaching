# Průběžná zpráva – smyčka czek-ai model coaching (iterace 69 – doplněny 6 useklých diff.txt záznamů, objeven write-cap driveru ~120 kB, suite 9/9)

## Co se v této iteraci změnilo (iterace 69)
1. **Open item judge 62–68 „doplnit useklý diff.txt iterace 62" vyřízen + systematický nález.**
   Scan všech 68 dokončených iterací ukázal, že useklých diff.txt je **6, ne jen 0062**:
   0018, 0033, 0034, 0061, 0062, 0065. Root cause: driver zapisuje tělo diffu s capem
   **~120 kB** – všechna useklá těla končí na 120 008–120 286 B, přičemž největší
   nedotčené tělo je 111 928 B (0016). Postiženo 6/68 iterací (8,8 %) – všechny s diffem
   nad limitem. Příčina je driver-side (write/capture cap), zvenčí smyčky neopravitelná,
   dopad na záznamy ale ano.
2. **Náprava všech 6 bajtově ověřena.** Postup: base..head rekonstruovány z log sekce
   diff.txt (base = parent nejstaršího commitu), plný diff regenerován z `git diff`,
   ověření: (1) uložené tělo = bajtový prefix regenerovaného, (2) hlavička (stat + log)
   nedotčena, (3) soubor končí newline, (4) počet hunks == počet souborů ze stat.
   | iterace | rozsah | před → po (B) | hunks | doplněno |
   |---|---|---|---|---|
   | 0018 | 6e55622..d92bbb8 | 126 511 → 261 375 | 26→96 | 134 864 B |
   | 0033 | 1eaf796..ba47261 | 123 149 → 144 011 | 30→45 | 20 862 B |
   | 0034 | 93f8ea6..ce94fa7 | 124 333 → 173 330 | 25→61 | 48 997 B |
   | 0061 | 730bb1d..68e7eec | 123 111 → 126 975 | 39→40 | 3 864 B |
   | 0062 | 730bb1d..6f26e15 | 123 151 → 127 356 | 38→40 | 4 205 B |
   | 0065 | b819ad3..6f27ba7 | 123 004 → 147 923 | 26→42 | 24 919 B |

   Celkem **+237 711 B** chybějícího diff obsahu. Iterace 0062 má nyní chybějící hunky
   `test/smoke.js` + `test/smoke-negative.js` (mustCatch 2/348 + copy-loop), přesně dle
   verdictu 62. Původní useklé verze zůstávají v historii loops repo (soubory trackované);
   opravy v loops repo nechávám záměrně necommitnuté, aby je driver sloučil se stavem.
3. **Měření před → po:** záznamy **6/68 useklých → 0/68** (ověřeno bajtově z gitu).
   Suite **9/9 exit 0**: smoke 302 rec, css validace 297 clean + glitche 4/4 + 0 FP,
   coverage 9/9 (normal=356, transfer=278, transfer2=279, transfer3=307, transfer4=283,
   transfer5=379, transfer6=333, transfer7=364, transfer8=387), known-failures
   239/258/284/359 + fixtury 130/130, focus mutace 2px → 120/130, grader-fallback,
   css-validation, evidence-cache, prompt-hygiene, coach-cli, mutation-audit 13/13,
   hover-capability. Skóre benchmarku se nemění (130/130 od iterace 32). Živá kola 0,
   externí API 0, klíče nespotřebovány.
4. **Stav:** driver mezitím pushnul `a573e8d` + `36e3a55` (open item „push a573e8d"
   vyřízený); před commitom této iterace HEAD 36e3a55 == origin, 0 unpushed, strom čistý.
   Nový commit **`69a12d7`** (`docs(loop): iteration 69 - repair 6 truncated diff.txt
   records (driver ~120 kB body cap), suite 9/9`), **1 unpushed**, strom čistý.
   Secret scan evidence i všech 6 opravených diffů čistý. Evidence
   `docs/research/loop-czek-coaching/iteration-69-diff-truncation-repair.txt`.
   NOTES 119 řádků, kompletní po iteraci 69.

## Dokončení iterace 68 (historie)
- Stress batch 380–387 (transfer8 gutter 64/cap 940, v11, t=1.5): 8/8 perfect 130/130,
  0 recidiv 2-track/focusOutline/paren; kumulativně transfer8 17/18, t=1.5 10/10. `a573e8d`.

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
| **iter 69** | **náprava záznamů (živá kola 0)** | – | – | **6/68 → 0/68 useklých diff.txt; +237 711 B; suite 9/9; skóre 130/130** |

## Commits
`69a12d7` (`docs(loop): iteration 69 - repair 6 truncated diff.txt records (driver ~120 kB
body cap), suite 9/9`) na `loop/czek-coaching` – lokální, push dělá driver (**1 unpushed**);
driver mezitím pushnul `a573e8d` + `36e3a55`; dříve `3444bcd`, `89a3e16`, `fa55a9c`, `6f27ba7`,
`706c782`, `eeddbed`, `6f26e15`, `450d655`, `e4ed5a9`, `aaa6e3c`, `f4522b0`, `1788489`, `e477aef`,
`570d78b`, `55c10db`, `0d4f763`, `4c64e82`, `853b2a3`, `1869eb6`, `a4ab67a`, `55b34f2`, `92a2bd8`,
`e5a8ca8`, `998ed58`, `cdaf3d8`, `2f5efbe`, `ccd6e4c`, `9f7526a`, `2a0b641`, `dd90d2c`, `c50a2b8`,
`425ba94`, `2e73e95`, `d7f823f`, `19b168b`, `9e78449`, `efda7df`, `8e1ddcb`, `1230b69`, `ce94fa7`,
`44d0ab9`, `ba47261`, `b4a0fbc`, `88abeae`, `f4c40be`, `976daf2`, `83c6f0a`, `12acf90`, `82aff1d`,
`594a7b5`, `d0f4aef`, `78885ea`, `6082a64`, `430ade4`, `f77fa96`. Strom čistý.

## Co je OTVŘENÉ příště
- Zbývající open items jsou mimo pravomoc smyčky: (a) formální `strata-loop stop` / PR
  (rozhodnutí drivera/uživatele; push a573e8d je vyřízený); (b) driver-side patch
  report-before.md v `iterateWork` (projevuje se v 0058/0062, vyžaduje restart service).
- **Nový finding iterace 69:** driver má write-cap ~120 kB na tělo diff.txt – u budoucích
  iterací s velkým diffem se záznam může opět useknout; workaround = regenerace z gitu
  podle postupu v evidenci (base..head z log sekce, bajtová prefix kontrola).
- Stress statistika je pokryta na dvou presetech (transfer5 12/13 + transfer8 17/18
  kumulativně, t=1.5: transfer5 12/13, transfer8 10/10). Podle judge 68 neruskovat další
  opakovací batche na stávajících fixturách; novou iteraci má smysl zahájit jen při novém
  failure módu nebo recidivě sledovaných tříd, nebo při driver-side podnětu.
- Ochranné vzory jsou reusable: rovnováha `()` ve validátoru (iter 61/62), sdílený glitch
  registr (iter 63), CDP :hover/:active (iter 55/58), scrollbar-trap aritmetika (fixture 8),
  focus-visible fixture (iter 65/66), stress-batch monitoring (iter 67/68), **regenerace
  useklých diff záznamů z gitu s bajtovou verifikací (iter 69)**.
- Ponaučení iterace 69: open item „doplnit 1 useklý diff" byl ve skutečnosti systematický
  problém 6 iterací – scan hromadně (hunks vs. stat + newline na konci) odhalí celý vzorec
  a regenerace z gitu je levná a stoprocentně ověřitelná.
- Suite **9/9 exit 0** po iteraci 69. NOTES smyčky má 119 řádků, kompletní po iteraci 69.

Neověřené na tomto PC: nic – grader i trasa modelu běží native na Linuxu (Electron headless);
testy vyžadující Windows se v repozitáři nejsou.
