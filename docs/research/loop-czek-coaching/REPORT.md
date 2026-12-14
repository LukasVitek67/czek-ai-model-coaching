# Průběžná zpráva – smyčka czek-ai model coaching (iterace 13)

## Co se v této iteraci změnilo
1. **Stability study pravidla v4 na transfer3 (hlavní open focus soudce – „7/7 může být štěstí"):**
   - **t=0.7, 8 nových kol (119–126): 8/8 perfect, průměr 130,00** – poprvé změřena v4 při vyšší teplotě.
   - **t=0.2, 3 další kola (127–129): 3/3 perfect** → celkem v4 na transfer3: **t=0.2 10/10 (průměr 130,00), t=0.7 8/8 (průměr 130,00), dohromady 18/18, 0 chyb ve všech kolech**, finish=stop, attempts=1. Průměr 130,00 se potvrdil jako stabilita, ne štěstí.
2. **Vzorky aktuálních pravidel na lehčích fixturech (baseline tam byly 130 – jde o stabilitu, ne přínos):** normal t=0.2: kolo 130 = 120/130 (10 color chyb – cardColor rgb(218,234,208) vs 234,224; stejná stylová chyba jako kolo 95), kolo 131 = 130/130. transfer2 t=0.2: kolo 132 = 130/130, kolo 133 = 120/130 (chybí 2-track stav na 799–801 + pageOverflow na 320 – prahová/hranová chyba). **Nález:** na fixturech, kde baseline už byl 130, coaching občas uškodí (barva, prahová logika); transfer3 zůstává jediný meritelný preset pro pravidla.
3. **Evidence:** normal/transfer2 se přefetchly (fixtureHash v cache byl starší); publicRows bajtove identické, změnil se jen hash/timestamp – měření srovnatelné.
4. **BEST.md** se automaticky aktualizoval (remíza 130 → novější kolo: normal = kolo 131, transfer3 = kolo 129).
5. **Bezpečnost a testy:** grep diffu na klíče/tokany prázdný; smyčka používá jen lokální Strata; `node test/smoke.js` OK (49 round records); commit `78885ea` na `loop/czek-coaching`, strom čistý.

## Čísla před → po (130 testů, skryté šířky, grader v Chromium/Electron headless)
| kolo | preset | pravidla | teplota | skóre |
|------|---|---|---|---|
| 98–104 | transfer3 | baseline/v1 | 0.2/0.7 | baseline průměr 104; v1 122,25 (3/4) |
| 105–111 | transfer3 | v2 (+100vw) | 0.2 | 6/7 perfect, průměr 128,71 |
| 112–118 | transfer3 | v4 (+2-track stav, +minmax(0,1fr)) | 0.2 | 7/7 perfect, průměr 130,00 |
| **119–126** | **transfer3** | **v4** | **0.7** | **8/8 perfect, průměr 130,00** |
| **127–129** | **transfer3** | **v4** | **0.2** | **3/3 perfect → celkem t=0.2 10/10** |
| **130–131** | **normal** | **v4** | **0.2** | **120, 130 (průměr 125; baseline 130)** |
| **132–133** | **transfer2** | **v4** | **0.2** | **130, 120 (průměr 125; baseline 130)** |

Shrnutí: v4 na transfer3 = **18/18 perfect při obou teplotách (průměr 130,00)**; na lehčích fixturech má coaching nevýznamné/občas negativní rozdíly oproti baseline 130 (barva, prahová hrana) – transfer3 je meritelný preset.

## Commity
`78885ea` (test(coaching): stability study v4 – transfer3 10/10 pri t=0.2 a 8/8 pri t=0.7; normal/transfer2 vzorky, kola 119–133) na `loop/czek-coaching`; dříve `4f07565`, `1a229bf`, `a217a39`, `6bc3d6a`, `d944bbf`, `47c6f8e`, `990c9e9`. Strom čistý.

## Co je otevřené příště
- **Fixture-variant coverage v smoke/CI jedním příkazem** (reference + codex rekonstrukce pro všech 4 variant) – dlouhodobě otevřené.
- **Fallback graderu rozšířit i na timeout/signal** (dnešní fallback pokrývá jen spawn error) a sledovat headless chování v judge sandboxi.
- **Případné pravidlo v5** cílené na cardColor (barva karty) a prahovou hraniční logiku (container inline size na hranách) – nález z kol 130/133; měřit jen na transfer3, kde je baseline < 130,jinak přínos nelze oddělit od šumu.

Neověřené na tomto PC: nic – grader i trasa modelu běží native na Linuxu (Electron headless); testy vyžadující Windows se v repozitáři nejsou.
