# Průběžná zpráva – smyčka czek-ai model coaching (iterace 20)

## Co se v této iteraci změnilo
1. **Regrese vestavěného výchozího pravidla v7 na presetech transfer a transfer3** (open focus soudce z iterace 19: „Regrese vestavěného v7 na transfer/transfer3 presetech (bez přepínačů) – ověřit, že změna defaultu nic nepokazila"):
   - běh bez `--rules`/`--coaching` (jen `CZEK_COURSE_TRANSFER=1/3` + teplota), tedy skutečné výchozí chování od iterace 19;
   - **transfer**: t=0.2 kola 230–233 = 130 ×4; t=0.7 kola 234–237 = 130 ×4 → **8/8 perfect, průměr 130,00**;
   - **transfer3**: t=0.2 kola 238–241 = 130/129/130/130; t=0.7 kola 242–244 = 130 ×3 → **6/7 perfect**;
   - jediná porážka: kolo 239 (t=0.2) 129/130 – `pageOverflow` na 320 px, modelův overflow glitch mimo cílené failure modes pravidla (srovnatelné s glitchi 205/207 z iterace 18);
   - všech 15 kol: finish=stop, attempts=1, rules=v7 v round JSON, errorCount kromě 239 = 0, stejný model (requested=reported `qwen4-35b-a3b-ud-iq4_xs`).
2. **Závěr regrese:** vestavěné v7 **regresi nezavádí** – celkem **14/15 perfect, průměr 129,93**; cílené chyby (gutter, cardColor, 1-sloupcový stav, threshold edges) 0×. Srovnání: v5 mělo transfer 20/20, v7 s přepínačem 2/3 transfer + 3/3 transfer3 (iterace 18) – rozdíl 1 bod je v limitu šumu.
3. **Dokumentace a testy:** nová sekce „Iterace 20" v `docs/research/loop-czek-coaching/coaching-rules-transfer3.md`; `node test/smoke.js` OK (160 round records); grep diffů na klíče/tokany prázdný (jen neškodný `maxTokens`); commity `530fef6` + `7f839e7` na `loop/czek-coaching`, strom čistý. BEST.md se auto-updatoval (remiza newer-wins).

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
| **230–244** | **transfer/transfer3** | **v7 (vestavěné výchozí)** | **0.2/0.7** | **14/15 perfect, průměr 129,93** (1× 129 overflow 320 px) |

Shrnutí: **vestavěné výchozí pravidlo v7 je ověřeno na všech třech presetech** (normal 14/14, transfer 8/8, transfer3 6/7 = celkem 28/29 perfect napříč touto sérií); jediná porážka je bodový modelový overflow glitch, ne systematická chyba pravidla.

## Commits
`530fef6` (test(coaching): regrese vestaveneho v7 na transfer/transfer3 – 14/15 perfect) a `7f839e7` (docs(loop): iterace 20) na `loop/czek-coaching`; dříve `b58dba0`, `d92bbb8`, `f77fa96`, `430ade4`, `6082a64`, `d0f4aef`, `78885ea`, `4f07565`, `1a229bf`, `a217a39`, `6bc3d6a`, `d944bbf`, `47c6f8e`, `990c9e9`. Strom čistý.

## Co je otevřené příště
- **Pravidlo (12) cílené na glitche:** „container query nesmí cílit kontejner samotný, jen jeho potomky" a ochrana proti useklému začátku CSS (retry/validace selektoru) – glitche jsou zatím vzácné (3/47 kol v7 napříč presety: 205, 207, 239), přínos může být v šumu – měřit pečlivě a nevzdát se, pokud nepřinese nic.
- **Fixture-variant coverage v smoke/CI jedním příkazem** (reference + rekonstrukce pro všech 4 variant) – dlouhodobě otevřené.
- **Fallback graderu rozšířit i na timeout/signal** (dnešní fallback pokrývá jen spawn error).

Neověřené na tomto PC: nic – grader i trasa modelu běží native na Linuxu (Electron headless); testy vyžadující Windows se v repozitáři nejsou.
