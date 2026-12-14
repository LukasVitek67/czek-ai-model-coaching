# Průběžná zpráva – smyčka czek-ai model coaching (iterace 30)

## Co se v této iteraci změnilo
1. **Novelty search (hlavní focus judge feedbacku iterace 29) – nový tvrdší fixture `transfer4` (varianta `4`):**
   - Benchmark byl sycený (130/130 na všech 4 presetech), takže místo dalších vzorků vznikla pátá fixture
     s **úzkým 2-track pásmem**: prahy 700/780 v container prostoru, gutter 56, cap 1080.
   - Z evidence overwriteván reálný gutter **71 px** (56 + 15 px scrollbar; mainWidth = viewport − 71 na
     všech existujících presetech), takže hrany prahů leží ve viewport **771/851** a hrana capu v **1151**.
   - Skryté šířky hustě střídnou obě hrany obou prahů i capu: `[320, 770, 771, 772, 850, 851, 852, 1150, 1151, 1440]`;
     veřejné vzorky `[600, 800, 1300]` pokrývají všechny tři stavy (1/2/3 tracky + cap).
   - **Sanity:** reference i codex rekonstrukce grádují na nové fixture **130/130**; hrany fungují
     (770 → 1 track, 771 → 2 tracky, 850 → 2, 851 → 3 – ověřeno při přegrádování staré submise: 74/130,
     což je očekávané, protože jde o jiný preset).
2. **Měření – 4 čerstvá live kola s v9 na transfer4 (kola 280–283):** t=0.7 (280), t=0.2 (281),
   t=1.0 (282), t=1.2 (283) → **4/4 perfect 130/130**, vše finish=stop, attempts=1, validationRetries=0.
   Model správně odvodil `min(100vw - 71px, 1080px)`, prahy 700/780 i `overflow-wrap: anywhere`.
   **Nový failure mód se neobjevil ani při teplotě 1,2** – pravidla v9 generalizují i na nepoužitý
   layout režim (úzké 2-track pásmo). Benchmark je tak realně sycený napříč pěti presety a teplotami 0.2–1.2.
3. **Testy:** fixture coverage ve `test/smoke.js` rozšířena na **5/5** (transfer4=283); stub v
   `test/smoke-negative.js` dostal perfect transfer4 kolo (24) → negative test zpět **3/3**
     ( mezitím správně spadl na 2/3 – sandbox potřeboval nový preset, přesně jeho purpose).
   `test/smoke.js` OK – 199 records, 195 clean submisí, glitche 2/2, 0 FP, known-failure 239 + 258 + clause13 fixture.
4. **Stav worktree:** commit `976daf2` (`feat(loop): add transfer4 fixture (narrow 2-track band 700/780)
   + 4 perfect v9 rounds`) na `loop/czek-coaching`, strom čistý; push dělá driver. Secrets grep v diffu prázdný,
   `private/keys.json` do commitu není. Repo BEST.md auto-update (přibyl preset transfer4=130/130, kolo 283).
   NOTES.md 120 řádků.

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
| 29 | transfer3 ×2 + normal + transfer + transfer2 | v9 (vestavěné) | 0.2/0.7 | 5/5 perfect, průměr 130,00 (v9 celkem 15/15); barevný mód dokázán deterministicky fixturem (120/130 → 130/130 jediným diffem) |
| **30 (tato iterace)** | **transfer4 (nový – úzké 2-track pásmo 700/780)** | v9 (vestavěné) | **0.2/0.7/1.0/1.2** | **4/4 perfect, průměr 130,00; žádný nový failure mód; fixture coverage 5/5, negative 3/3** |

Shrnutí: novelty search podle judge feedbacku přidal pátý fixture s výrazně jiným layout režimem (úzké
2-track pásmo, prahy 700/780) a model s pravidly v9 na něm dosáhl 130/130 ve všech čtyřech vzorcích,
i při teplotě 1,2 – žádné nové failure módy. Cílené módy (pageOverflow, featureColor) dlouhodobě 0×.

## Commits
`976daf2` (feat(loop): add transfer4 fixture (narrow 2-track band 700/780) + 4 perfect v9 rounds) na
`loop/czek-coaching` – lokální, driver pushne po accepted; dříve `9f6c499`, `b87d20e`, `83c6f0a`, `12acf90`,
`82aff1d`, `594a7b5`, `ea41a70`, `74f1471` (accepted, na origin přes `22d70f5`), `95d6456`, `785bbe7`,
`1ea7a08`, `530fef6`, `7f839e7`, `b58dba0`, `d92bbb8`, `d944bbf`, `47c6f8e`, `990c9e9`, `6bc3d6a`,
`a217a39`, `4f07565`, `d0f4aef`, `78885ea`, `6082a64`, `430ade4`, `f77fa96`. Strom čistý.

## Co je otevřené příště
- **Nový failure mód se i po pěti presetech a teplotách 0.2–1.2 nenašel** – pokud loop pokračuje,
  jediné další novelty kroky jsou extrémnější (prahy velmi blízko k capu, gutter ~0, jiný markup –
  ten je ale pevný v zadání) nebo **formální uzavření loopu souhrnnou zprávou** (cíl TASK 130/130 je
  splněn na všech presetech včetně nového transfer4).
- Více vzorků v9 nad 19/19 perfect má mizivou přidanou hodnotu; statistická hranice užitečnosti je
  zjevně přesáhnutá.
- Přínos klauzole (13) je dokázán na fixture (mechanismus), ne na reálné porážce modelu – živý barevný
  mód se neobjevil (vzácný); až k novému glitu, root-causeovat a přidat known-failure kontrolu do smoke.
- Regresní test validatoru na skutečném novém glitchu zůstává nemožný, dokud model glitch nevytvoří;
  deterministický test (2/2, 0 FP) je hlavní důkaz.

Neověřené na tomto PC: nic – grader i trasa modelu běží native na Linuxu (Electron headless); testy
vyžadující Windows se v repozitáři nejsou.
