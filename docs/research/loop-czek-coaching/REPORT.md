# Průběžná zpráva – smyčka czek-ai model coaching (iterace 16)

## Co se v této iteraci změnilo
1. **Větší vzorek pravidla v5 na presetu transfer (hlavní open focus soudce z iterace 15: „potvrdit 7/7 jako stabilitu, ne štěstí“):**
   - **t=0.2, kola 155–160 (dalších 6 kol): 130 ×6 → celkem 10/10 perfect, průměr 130,00** (kola 148–151 + 155–160).
   - **t=0.7, kola 161–167 (dalších 7 kol): 130 ×7 → celkem 10/10 perfect, průměr 130,00** (kola 152–154 + 161–167).
   - Všech 16 nových kol: 130/130, 0 chyb, finish=stop, attempts=1, stejný hlášený model; cílené failure modes v5 (horizontální padding projects, chybějící middle 2-track stav projektové mřížky) se neobjevily ani v jednom kole.
2. **Regresní check v5 na transfer3 (kde v4 mělo 18/18 perfect), t=0.2, kola 168–170: 3/3 perfect** – v5 nic nepokazila; baseline tam byl 130, takže přínos od šumu nelze oddělit, ale regrese také 0.
3. **Dokumentace a testy:** nová sekce „Iterace 16“ v `docs/research/loop-czek-coaching/coaching-rules-transfer3.md`; grep diffů na klíče/tokany prázdný; smyčka používá jen lokální Strata; `node test/smoke.js` OK před i po (70 → 86 round records); commit `430ade4` na `loop/czek-coaching`, strom čistý. BEST.md se automaticky aktualizoval (transfer best = 130/130, kolo 167).

## Čísla před → po (130 testů, skryté šířky, grader v Chromium/Electron headless)
| kolo | preset | pravidla | teplota | skóre |
|------|---|---|---|---|
| 98–104 | transfer3 | baseline/v1 | 0.2/0.7 | baseline průměr 104; v1 122,25 (3/4) |
| 105–111 | transfer3 | v2 (+100vw) | 0.2 | 6/7 perfect, průměr 128,71 |
| 112–118 | transfer3 | v4 (+2-track stav, +minmax(0,1fr)) | 0.2 | 7/7 perfect, průměr 130,00 |
| 119–126 | transfer3 | v4 | 0.7 | 8/8 perfect, průměr 130,00 |
| 127–129 | transfer3 | v4 | 0.2 | 3/3 perfect → celkem t=0.2 10/10 |
| 130–131 | normal | v4 | 0.2 | 120, 130 (průměr 125; baseline 130) |
| 132–133 | transfer2 | v4 | 0.2 | 130, 120 (průměr 125; baseline 130) |
| 4/97/134–136 | transfer | baseline | 0.2 | 91, 115, 97, 111, 130 → průměr 108,8 (1/5) |
| 137–144 | transfer | v4 | 0.2 | 110, 130×7 → průměr 127,5 (7/8) |
| 145–147 | transfer | v4 | 0.7 | 121, 121, 130 → průměr 124,0 (1/3) |
| 148–151 | transfer | v5 | 0.2 | 130×4 → průměr 130,00 (4/4) |
| 152–154 | transfer | v5 | 0.7 | 130×3 → průměr 130,00 (3/3) |
| **155–160** | **transfer** | **v5** | **0.2** | **130×6 → celkem 10/10, průměr 130,00** |
| **161–167** | **transfer** | **v5** | **0.7** | **130×7 → celkem 10/10, průměr 130,00** |
| **168–170** | **transfer3** | **v5** | **0.2** | **130×3 → regrese 0 (3/3)** |

Shrnutí: **v5 drží 130/130 ve 20/20 kolech na transferu pri t=0.2 i t=0.7 (průměr 130,00)** – 7/7 z iterace 15 se potvrdilo jako stabilita, ne štěstí; oproti baseline 108,8 a v4 (127,5 / 124,0) je to zdokumentovaný skok. Na transfer3 je v5 bezztrátová (3/3 regression check). Na normal/transfer2 (baseline 130) zůstává neověřená – tam přínos od šumu nelze oddělit.

## Commits
`430ade4` (test(coaching): v5 stabilni - transfer 20/20 perfect prumer 130,00 (t=0.2 i 0.7), transfer3 regrese 0/3 (kola 155-170)) na `loop/czek-coaching`; dříve `6082a64`, `d0f4aef`, `78885ea`, `4f07565`, `1a229bf`, `a217a39`, `6bc3d6a`, `d944bbf`, `47c6f8e`, `990c9e9`. Strom čistý.

## Co je otevřené příště
- **Zvazit v5 jako vychozi pravidlo** pro dalsi preskouskavana kola (nahradit v4 v coach textu) a overit ji na normal/transfer2 (baseline 130 – sledovat jen regressi, ne prinos).
- **Fixture-variant coverage v smoke/CI jedním příkazem** (reference + rekonstrukce pro všech 4 variant) – dlouhodobě otevřené.
- **Fallback graderu rozšířit i na timeout/signal** (dnešní fallback pokrývá jen spawn error) a sledovat headless chování v judge sandboxi.

Neověřené na tomto PC: nic – grader i trasa modelu běží native na Linuxu (Electron headless); testy vyžadující Windows se v repozitáři nejsou.
