# Průběžná zpráva – smyčka czek-ai model coaching (iterace 29)

## Co se v této iteraci změnilo
1. **Barevný mód (klauzole 13) dokázán deterministicky – hlavní otevřená položka judge feedbacku iterace 28:**
   - **Root cause upředeno:** `submissions/round-258.css` (120/130, 10× featureColor) nemá žádnou bazovou
     rule `.card.featured { background }` **vůbec** (ani uvnitř query) – featured karta dědí barvu `.card`
     rgb(208, 232, 222) místo očekávané rgb(252, 220, 180) na všech 10 skrytých šířkách.
   - **Nový fixture `test/fixtures/round-258-clause13-fix.css`** = round-258.css + jediný diff (bazová rule
     `.card.featured { background: rgb(252, 220, 180); }` mimo breakpoint query) → **130/130**. Tím je
     mechanismus klauzule (13) (stavová barva musí být na bazové rule mimo query) doložen přímým A/B měřením,
     bez čekání na vzácný výskyt barevného módu u modelu.
   - **Zapojeno do `test/smoke.js`** jako known-failure kontrola: round-258.css musí grádrovat přesně
     120/130 se 10× featureColor (stejný pattern jako round-239 z iterace 27) + fixture musí dát 130/130.
   - **`test/smoke-negative.js` rozšířen:** sandbox dostal round-258.css, fixture a stub výsledek 120/130;
     test zpět **3/3 scénářů** (dřív po přidání kontroly správně spadl na 2/3 – negative test ukázal, že
     sandbox potřebuje nové soubory, což je přesně его purpose).
2. **Měření – 5 čerstvých live kol s v9 (kola 275–279):** transfer3 t=0.7 ×2 (275–276), normal t=0.7 (277),
   transfer t=0.2 (278), transfer2 t=0.2 (279) → **5/5 perfect 130/130**, vše finish=stop, attempts=1,
   validationRetries=0, rules=v9. **Kontrolní grep:** všech 5 submisí obsahuje `overflow-wrap` i bazovou
   `.card.featured` barvu mimo query → cílené módy (pageOverflow, featureColor) 0×; **v9 celkem 15/15 perfect**
   (iterace 28: 10/10 + tato: 5/5), průměr 130,00.
3. **Testy:** `test/smoke.js` OK – 195 records, 191 clean submisí, glitche 2/2, 0 FP, fixture coverage 4/4
   (normal=277, transfer=278, transfer2=279, transfer3=276, vše 130/130), known-failure 239 (129/130
   pageOverflow@320) + known-failure 258 (120/130 10× featureColor) + clause13 fixture 130/130;
   `test/smoke-negative.js` 3/3.
4. **Stav worktree:** commit `9f6c499` (`test(loop): deterministic clause-13 fixture from round 258 + 5 fresh
   perfect v9 rounds`) na `loop/czek-coaching`, strom čistý; push dělá driver. Secrets grep v diffu prázdný,
   `private/keys.json` do commitu není. BEST.md auto-update (remízy 130 → novější kolo). NOTES.md 120 řádků.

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
| 27 | transfer3 ×6 + normal + transfer | v8 (vestavěné) | 0.2/0.7 | 7/8 perfect, průměr 128,75; 0× pageOverflow (cíl), 1× známý barevný mód; kolo 239 root-caused + regresní kontrola ve smoke |
| 28 | transfer3 ×5 + normal ×3 + transfer ×2 | v9 (vestavěné) | 0.2/0.7 | 10/10 perfect, průměr 130,00; 0× pageOverflow, 0× featureColor; klauzole (13) přidána |
| **29 (tato iterace)** | transfer3 ×2 + normal + transfer + transfer2 | v9 (vestavěné) | **0.2/0.7** | **5/5 perfect, průměr 130,00 (v9 celkem 15/15); barevný mód dokázán deterministicky fixturem (120/130 → 130/130 jediným diffem)** |

Shrnutí: poslední známý failure mód (barevný mód) má teraz přímý deterministický důkaz – fixture z kola 258
s jediným diffem (bazová `.card.featured` barva mimo query) gráduje 130/130, kontroly 120/130 i 130/130 běží
v smoke a negative test 3/3. v9 má 15/15 perfect live kol napříč čtyřmi presety a oběma teplotami, cílené módy
(pageOverflow, featureColor) dlouhodobě 0×.

## Commits
`9f6c499` (test(loop): deterministic clause-13 fixture from round 258 + 5 fresh perfect v9 rounds) na
`loop/czek-coaching` – lokální, driver pushne po accepted; dříve `b87d20e`, `83c6f0a`, `12acf90`, `82aff1d`,
`594a7b5`, `ea41a70`, `74f1471` (accepted, na origin přes `22d70f5`), `95d6456`, `785bbe7`, `1ea7a08`,
`530fef6`, `7f839e7`, `b58dba0`, `d92bbb8`, `d944bbf`, `47c6f8e`, `990c9e9`, `6bc3d6a`, `a217a39`, `4f07565`,
`d0f4aef`, `78885ea`, `6082a64`, `430ade4`, `f77fa96`. Strom čistý.

## Co je otevřené příště
- Benchmark je sycený (130/130 everywhere): zvážit, zda objetivo loopu nenaplňuje a namísto dalšího šlikování
  vzorkůhledat **nové failure módy** (např. atakovat preset mimo stávající fixture, vyšší teplotu, vetsi
  maxTokens/rozdílenu variantu) nebo uzavírat loop.
- Více vzorků v9 nad 15/15 je posible, ale hranice užitečnosti statistiky je zrejme presahena; drive priority
  je novelty search nez li vetsi n.
- Přínos klauzole (13) je ted dokazan na fixture (mechanimus), nie na realne porazce modelu - live barevny mod
  stale se neobjevil (vzácny);azu k novemu glitu se root-causeuje.
- RegRes test validatoru na skutecnem novem glitchu zustava nemozny, dokud model glitch nevytvoří; deterministicky
  test (2/2, 0 FP) je hlavní dukaz.

Neověřené na tomto PC: nic – grader i trasa modelu běží native na Linuxu (Electron headless); testy vyžadující
Windows se v repozitáři nejsou.
