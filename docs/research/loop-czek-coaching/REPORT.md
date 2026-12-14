# Průběžná zpráva – smyčka czek-ai model coaching (iterace 28)

## Co se v této iteraci změnilo
1. **Známý barevný mód rozchodováno (položka č. 2 z judge feedbacku iterace 27):**
   - **Root cause (kolo 258, 120/130, featureColor fail na všech 10 šířkách):** model deklaroval
     `.card.featured { background }` jen uvnitř `@container (min-width: 980px)` (kde karta spanuje 2 traky);
     bazní rule bez barvy chyběla, takže na šířkách mimo query karta spadla na normální cardColor.
   - **Pravidlo v9 = v8 + klauzole (13)** (obecná: stav platný ve všech šířkách musí být deklarovaný na
     bazové rule mimo breakpoint query; ne opis reference) a **od této iterace vestavěné výchozí pravidlo**
     (přepínač `--rules`/`CZEK_COACH_RULE` zůstává). Ověřeno programově: prefix v9 je bajtove v8.
2. **Měření – 10 čerstvých live kol s v9:** transfer3 t=0.2 (265–267): 130×3; transfer3 t=0.7 (268–269): 130×2;
   normal t=0.7 (270–272): 130×3; transfer t=0.2 (273–274): 130×2 → **10/10 perfect, průměr 130,00**,
   vše finish=stop, attempts=1, validationRetries=0, rules=v9.
   - **Cílené módy 0×:** žádné `pageOverflow` (v8 mělo 0/8), žádné `featureColor` (v8 mělo 1/8); všech 10
     submisí obsahuje `overflow-wrap` a bazní `.card.featured` background mimo query (kontrolní grep).
   - **Upřímnost.statistika:** barevný mód je vzácný (1/8 u v8) a v těchto 10 kol neopakoval, takže přínos
     klauzole (13) proti skutečné porážce není přímo doložen. Doloženo je: v9 je nadmnožina v8, 10/10 perfect,
     0 regrese – proto promovna jako výchozí. Více vzorků patří do dalších iterací.
3. **Testy:** `test/smoke.js` OK – 190 records, 186 clean submisí, glitche 2/2, 0 FP, fixture coverage 4/4
   (normal=272, transfer=274, transfer2=252, transfer3=269, vše 130/130), known-failure round 239: 129/130
   pageOverflow@320; `test/smoke-negative.js` 3/3 scénářů PASS.
4. **Stav worktree:** commit `b87d20e` (`feat(loop): rule v9 (state-colors-outside-query clause) + 10 fresh
   perfect rounds`) na `loop/czek-coaching`, strom čistý; push dělá driver. Secrets grep v diffu prázdný
   (jen `maxTokens` config), `private/keys.json` do commitu není. NOTES.md 119 řádků.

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
| **28 (tato iterace)** | transfer3 ×5 + normal ×3 + transfer ×2 | **v9 (vestavěné)** | **0.2/0.7** | **10/10 perfect, průměr 130,00; 0× pageOverflow, 0× featureColor; barevný mód root-caused + klauzole (13)** |

Shrnutí: poslední známý failure mód (barevný mód – chybějící bazní `.card.featured` barva mimo breakpoint
query) má identifikovanou příčinu (kolo 258) a je zakódovaný jako obecná klauzole (13) v pravidle v9, které
je od této iterace vestavěné výchozí; v 10 čerstvých kolech napříč třemi presety a oběma teplotami 10/10
perfect a ani jeden cílený mód (pageOverflow, featureColor) 0×.

## Commits
`b87d20e` (feat(loop): rule v9 (state-colors-outside-query clause) + 10 fresh perfect rounds) na
`loop/czek-coaching` – lokální, driver pushne po accepted; dříve `83c6f0a`, `12acf90`, `82aff1d`, `594a7b5`,
`ea41a70`, `74f1471` (accepted, na origin přes `22d70f5`), `95d6456`, `785bbe7`, `1ea7a08`, `530fef6`, `7f839e7`,
`b58dba0`, `d92bbb8`, `d944bbf`, `47c6f8e`, `990c9e9`, `6bc3d6a`, `a217a39`, `4f07565`, `d0f4aef`, `78885ea`,
`6082a64`, `430ade4`, `f77fa96`. Strom čistý.

## Co je otevřené příště
- Více vzorků v9 napříč presety (hlavně transfer3 při 0.2/0.7 a normal při 0.7) na potvrzení, že v9 nedělá
  regresi a cílené módy (pageOverflow, featureColor) dlouhodobě 0×; případně zvážit, jestli vestavěné výchozí
  ponechat u v9.
- Přínos klauzole (13) proti skutečné porážce barevným módem zůstává nedoložen, dokud barevný mód znovu
  nevznikne (je vzácný); až k takovému baru se klauzole otestuje přímo a případně se root-causeuje.
- Živý RegRes test validátoru na skutečném novém glitchu zůstává nemožný, dokud model glitch nevytvoří;
  deterministický test (2/2, 0 FP) je hlavní důkaz.

Neověřené na tomto PC: nic – grader i trasa modelu běží native na Linuxu (Electron headless); testy vyžadující
Windows se v repozitáři nejsou.
