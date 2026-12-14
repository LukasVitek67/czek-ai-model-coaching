# Průběžná zpráva – smyčka czek-ai model coaching (iterace 19)

## Co se v této iteraci změnilo
1. **v7 se stalo vestavěným výchozím pravidlem** (open focus soudce z iterace 18: „Adopt v7 as the default rule and confirm with a larger normal-preset sample"):
   - `coach.mjs`: výchozí pravidlo je nyní `v7` (dřív bez coachingu, dokud se nepředá `--rules`/`CZEK_COACH_RULE`). `--coaching <text>` zůstává escape hatch (na příkazové řádce hasne vestavěné pravidlo), `--rules v5/v6/v7` přepíná, `CZEK_COACH_RULE` přepisuje přes prostředí.
   - Ověřeno dry-runem (default prompt obsahuje bod (11) odvod guttere, `--rules v5` ne, `--coaching` má přednost) a smokem před i po (131 → 145 round records).
2. **Potvrzovací vzorek na normal presetu bez přepínačů (tj. skutečné výchozí chování), 14 kol (216–229):**
   - t=0.2 (216–222): 130 ×7; t=0.7 (223–229): 130 ×7 → **14/14 perfect, průměr 130,00**.
   - Všechna kola: finish=stop, attempts=1, rules=v7 v round JSON, errorCount 0, stejný model (requested=reported `qwen4-35b-a3b-ud-iq4_xs`).
   - Glitchi z iterace 18 (kolo 205 useklý začátek CSS, kolo 207 container query cílená na kontejner) se v 14 kolech neztvořily → celkem 2/32 kol v7 na všech presetech; jde spíš o vzácné model glitchi než systémovou chybu pravidla.
3. **Dokumentace a testy:** nová sekce „Iterace 19" v `docs/research/loop-czek-coaching/coaching-rules-transfer3.md`; grep diffů na klíče/tokany prázdný (jen neškodný `maxTokens`); `node test/smoke.js` OK před i po; commit `b58dba0` na `loop/czek-coaching`, strom čistý. BEST.md se auto-updatoval: normal best = 130/130, kolo 229 (remiza newer-wins).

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
| **216–229** | **normal** | **v7 (vestavěné výchozí)** | **0.2/0.7** | **14/14 perfect, průměr 130,00, 0 glitchů** |

Shrnutí: **v7 je vestavěné výchozí pravidlo a na normal presetu potvrdilo 14/14 perfect** (průměr 130,00) napříč oběma teplotami; cílené failure modes (cardColor, 1-sloupcový stav, špatný gutter) zůstávají 0× a ani jeden z glitchů iterace 18 se neztvořil. Celkem u v7: 30/32 perfect napříč normal/transfer/transfer3.

## Commits
`b58dba0` (feat(coaching): v7 jako vestavene vychozi pravidlo + potvrzovací vzorek 14/14 na normal) na `loop/czek-coaching`; dříve `d92bbb8`, `f77fa96`, `430ade4`, `6082a64`, `d0f4aef`, `78885ea`, `4f07565`, `1a229bf`, `a217a39`, `6bc3d6a`, `d944bbf`, `47c6f8e`, `990c9e9`. Strom čistý.

## Co je otevřené příště
- **Pravidlo (12) cílené na dva zjištěné glitchi:** „container query nesmí cílit kontejner samotný, jen jeho potomky" a ochrana proti useklému začátku CSS (retry/validace selektoru) – měřit na normal/transfer; glitchi jsou zatím vzácné (2/32), takže přínos může být v šumu – měřit pečlivě a nevzdát se, pokud nepřinese nic.
- **Regrese v7 jako výchozího pravidla na transfer/transfer3** (momentálně měřeno jen na normal; v iteraci 18 mělo v7 na transfer 2/3 a transfer3 3/3 s přepínačem, tentokréní vestavěné chování tam ještě nebylo ověřeno).
- **Fixture-variant coverage v smoke/CI jedním příkazem** (reference + rekonstrukce pro všech 4 variant) – dlouhodobě otevřené.
- **Fallback graderu rozšířit i na timeout/signal** (dnešní fallback pokrývá jen spawn error).

Neověřené na tomto PC: nic – grader i trasa modelu běží native na Linuxu (Electron headless); testy vyžadující Windows se v repozitáři nejsou.
