# Průběžná zpráva – smyčka czek-ai model coaching (iterace 17)

## Co se v této iteraci změnilo
1. **v5 se stalo vestavěným výchozím coaching pravidlem (open focus soudce z iterace 16: „adopt v5 jako výchozí pravidlo, nahradit ruční text v4“):**
   - `coach.mjs` nyní obsahuje konstantu `COACH_RULES.v5` (text identický s kolou 148–170) a přepínač `--rules <název>` (nebo env `CZEK_COACH_RULE`), který coaching zapne z vestavěného pravidla; `--coaching <text>` zůstává pro ad-hoc texty. Round JSON zapisuje `settings.rules`. Znění je generické – žádné skryté šířky ani hodnoty z referenčního CSS. Ověřeno dry-runem (prompt obsahuje v5 text) a chybou při neznámém názvu pravidla.
2. **Regresní check v5 na lehčích presetech (normal/transfer2, baseline 130; srovnání s v4 z iterace 13, které tam mělo průměr 125 z 2 kol):**
   - **transfer2: 7/7 perfect, průměr 130,00** – t=0.2 kola 175–178 (130×4) + t=0.7 kola 182–184 (130×3). Regrese 0 (v4 tam mělo 120 v jednom ze dvou kol).
   - **normal: 5/7 perfect, průměr 127,0** – t=0.2 kola 171–174 (120, 130, 130, 130 = průměr 127,5) + t=0.7 kola 179–181 (119, 130, 130 = průměr 126,33). Obě porážky jsou ve známých failure modes, které v5 (layout pravidlo) řešit nemá: kolo 171 = cardColor rgb(218,234,208) vs rgb(218,234,224) (stejná chyba jako u v4 v kole 130), kolo 179 = chybějící 1-sloupcový stav projektové mřížky na malých šířkách (projectTracks 2 místo 1, t=0.7).
   - Všech 14 kol: finish=stop, attempts=1, `rules=v5`, stejný hlášený model; cílené failure modes v5 (padding projects, middle stav) 0×.
3. **Dokumentace a testy:** nová sekce „Iterace 17“ v `docs/research/loop-czek-coaching/coaching-rules-transfer3.md`; grep diffů na klíče/tokany prázdný (repo nemá private/, smyčka používá jen lokální Strata); `node test/smoke.js` OK před i po (86 → 100 round records); commit `f77fa96` na `loop/czek-coaching`, strom čistý. BEST.md se automaticky aktualizoval (normal best = 130/130, kolo 181 – remiza newer-wins).

## Čísla před → po (130 testů, skryté šířky, grader v Chromium/Electron headless)
| kolo | preset | pravidla | teplota | skóre |
|------|---|---|---|---|
| 98–104 | transfer3 | baseline/v1 | 0.2/0.7 | baseline průměr 104; v1 122,25 (3/4) |
| 105–111 | transfer3 | v2 (+100vw) | 0.2 | 6/7 perfect, průměr 128,71 |
| 112–118 | transfer3 | v4 (+2-track stav, +minmax(0,1fr)) | 0.2 | 7/7 perfect, průměr 130,00 |
| 119–129 | transfer3 | v4 | 0.7/0.2 | 11/11 perfect, průměr 130,00 |
| 130–133 | normal/transfer2 | v4 | 0.2 | průměr 125 / 125 (baseline 130) |
| 4/97/134–136 | transfer | baseline | 0.2 | průměr 108,8 (1/5) |
| 137–147 | transfer | v4 | 0.2/0.7 | 127,5 (7/8) / 124,0 (1/3) |
| 148–167 | transfer | v5 | 0.2/0.7 | **20/20 perfect, průměr 130,00** |
| 168–170 | transfer3 | v5 | 0.2 | 3/3 perfect (regrese 0) |
| **171–181** | **normal** | **v5 (vestavěné)** | **0.2/0.7** | **5/7 perfect, průměr 127,0 (v4: 125)** |
| **175–184** | **transfer2** | **v5 (vestavěné)** | **0.2/0.7** | **7/7 perfect, průměr 130,00 (v4: 125)** |

Shrnutí: **v5 je od iterace 17 výchozím pravidlem smyčky** (`--rules v5`). Na transferu drží 20/20 perfect (130,00), na transfer3 bezztrátově 3/3 a na lehčích presetech není horší než v4: transfer2 7/7 perfect 130,00, normal 5/7 (127,0 vs v4 125) se ztrátami jen ve známých barvových/threshold failure modes mimo dosah layout pravidel v5.

## Commits
`f77fa96` (feat(coaching): v5 jako vestavene vychozi pravidlo (--rules v5) + regression check normal/transfer2) na `loop/czek-coaching`; dříve `430ade4`, `6082a64`, `d0f4aef`, `78885ea`, `4f07565`, `1a229bf`, `a217a39`, `6bc3d6a`, `d944bbf`, `47c6f8e`, `990c9e9`. Strom čistý.

## Co je otevřené příště
- **Pravidlo v6 cílené na cardColor a na 1-sloupcový stav projektové mřížky** (porážky 171/179) – měřit jen na presetu, kde baseline < 130 (transfer/transfer3), protože na normal/transfer2 nelze přínos oddělit od šumu; alternatively overit v6 i na normal/transfer2 jako regressi.
- **Fixture-variant coverage v smoke/CI jedním příkazem** (reference + rekonstrukce pro všech 4 variant) – dlouhodobě otevřené.
- **Fallback graderu rozšířit i na timeout/signal** (dnešní fallback pokrývá jen spawn error) a sledovat headless chování v judge sandboxi.

Neověřené na tomto PC: nic – grader i trasa modelu běží native na Linuxu (Electron headless); testy vyžadující Windows se v repozitáři nejsou.
