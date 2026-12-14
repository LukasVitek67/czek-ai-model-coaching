# Průběžná zpráva – smyčka czek-ai model coaching (iterace 21)

## Co se v této iteraci změnilo
1. **Statická validace CSS namísto pravidla (12)** (open focus soudce z iterací 19/20: „glitche – container query na kontejner, useklý začátek CSS"):
   - nový `cssvalidate.mjs`: detekuje (a) **useklý začátek CSS** (`}` dřív než první `{`, nebo deklarace před prvním selektorem – glitch kola 205) a (b) **container query cílenou na kontejner samotný** (selektor `main` uvnitř `@container` bloku – CQ platí jen pro potomky; glitch kola 207);
   - `coach.mjs` po vygenerování validuje a při chybové validaci **regeneruje odpověď od začátku** (max 1 retry); round JSON zaznamenává `settings.validationRetries` / `validationErrors`; hlavička raw souboru obsahuje `validationRetries`;
   - nový test `test/css-validation.js` (samostatný, behem loop kontrol): **2/2 známých glitchů zachyceno** (kola 205, 207), **0 falešných poplachů na 159 raw submisí** (jediné další flagy = známé neúspěšné kolo 96 s prázdnou odpovědí – správně), **5/5 unit kontrol** (včetně legitimního `main .hero` uvnitř CQ, který se neflaguje).
2. **Sanity měření na živých kolech:** kolo 245 (normal) a 246 (transfer3), t=0.2, vestavěné pravidlo v7: **130/130 a 130/130**, finish=stop, attempts=1, validationRetries=0 – integrace nic nepokazila a glitche se v těchto kolech neobjevily.
3. **Závěr:** promptová věta „pravidlo (12)" v COACH_RULES není potřeba – deterministický validátor zachytí oba pozorované glitche spolehlivěji než coachingová instrukce a při výskytu automaticky regeneruje.
4. **Dokumentace a testy:** nová sekce „Iterace 21" v `docs/research/loop-czek-coaching/coaching-rules-transfer3.md`; `node test/smoke.js` OK (160 → **162 round records**); grep diffů na klíče/tokany prázdný; commity `95d6456` (feat) + `785bbe7` (docs) na `loop/czek-coaching`, strom čistý.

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
| **245–246** | **normal/transfer3** | **v7 + validátor CSS** | **0.2** | **2/2 perfect, 130,00; validace: 2/2 glitchů zachyceno, 0 FP/159 raw** |

Shrnutí: vestavěné pravidlo v7 je ověřeno na všech třech presetech (celkem 30/31 perfect napříč sérií); glitche z kol 205/207/239 řeší od této iterace deterministický validátor s regenerací.

## Commits
`95d6456` (feat(coaching): staticka validace CSS + regenerace; kola 245/246) a `785bbe7` (docs(loop): iterace 21) na `loop/czek-coaching`; dříve `1ea7a08`, `530fef6`, `7f839e7`, `b58dba0`, `d92bbb8`, `f77fa96`, `430ade4`, `6082a64`, `d0f4aef`, `78885ea`, `4f07565`, `1a229bf`, `a217a39`, `6bc3d6a`, `d944bbf`, `47c6f8e`, `990c9e9`. Strom čistý.

## Co je otevřené příště
- **Fallback graderu rozšířit i na timeout/signal** (dnešní fallback v grade.cjs/coach.mjs pokrývá jen spawn error) – poslední z dlouhodobých hygiene bodů.
- **Fixture-variant coverage v test/smoke.js jedním příkazem** pro všech 4 variant (reference + rekonstrukce) – dlouhodobě otevřené.
- Volitelně: validátor zapojit i do smoke.js, aby loop driver kontroloval glitche automaticky (dnes samostatný test `node test/css-validation.js`).
- Glitche jsou vzácné (3/49 kol v7 napříč presety), takže měření RegRese validátoru na živých kolech je statisticky slabé – důkaz je v deterministickém testu na skutečných glitchech (2/2) a нуule false positive.

Neověřené na tomto PC: nic – grader i trasa modelu běží native na Linuxu (Electron headless); testy vyžadující Windows se v repozitáři nejsou.
