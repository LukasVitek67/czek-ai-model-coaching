# Průběžná zpráva – smyčka czek-ai model coaching (iterace 18)

## Co se v této iteraci změnilo
1. **Pravidla v6 a v7 v `COACH_RULES` (open focus soudce z iterace 17: „pravidlo v6 cílené na cardColor a na 1-sloupcový stav projektové mřížky“):**
   - **v6 = v5 + tři body:** (8) kopírovat pozorované barvy `cardColor`/`featureColor` doslova (grader porovnává přesné RGB triplety – kolo 171 napsalo 218,234,208 místo pozorovaných 218,234,224), (9) všechny breakpointy jako container queries na inline size kontejneru, nikdy viewport media queries, (10) 1-sloupcový stav pod prvním prahem a featured item v jednom traku ve 1/2-sloupcovém stavu.
   - **v7 = v6 + (11):** gutter =šířka vzorku − mainWidth vzorku (aritmeticky ze vzorků) a ověření, že vzorec main-width reprodukuje mainWidth všech vzorků. Cíl: porážky 190/195 z v6, kde model určil gutter 48 px místo 63 px → mainWidth +15 px na všech skrytých šířkách.
   - Znění je generické (hodnoty jen z verejných pozorování, žádné skryté šířky, žádné referenční CSS). Ověřeno dry-runem a smokem.
2. **Měření 31 kol (185–215), všechna finish=stop, attempts=1:**
   - **v6:** transfer t=0.2 regrese 3/3 perfect (185–187); normal t=0.2 (188–192) 130,130,**91**,130,130 a t=0.7 (193–197) 130,130,**91**,130,130 → 8/10 perfect, průměr 122,2. Obě porážky = špatný gutter 48 px (mainWidth +15 px všude) – mode mimo cíl v6, ale viditelný poprvé v dostatečném vzorku.
   - **v7:** normal t=0.2 (198–201, 209–212) 130×8; normal t=0.7 (202–205) 130,130,130,**73**; transfer t=0.2 (206–208) 130,**77**,130; transfer3 t=0.2 regrese (213–215) 130×3 → **16/18 perfect**. Pravidlo (11) funguje: gutter správný (63/71) ve všech 18 kolech v7, mode „špatný gutter“ 0×.
   - **Cílené failure modes (cardColor, chybějící 1-sloupcový stav, špatný gutter): u v6/v7 dohromady 0×** (v5 je mělo na normal 2× ze 7 kol). Zbývající 2 kolapsy v7 jsou glitchi modelu mimo cíl pravidel: kolo 205 = useklý začátek CSS (chybí selektor `main`, width pravidlo neplatí a @container nematchuje), kolo 207 = container query cílí na kontejner samotný (`@container studio { main {…} }` – query matchuje jen potomky kontejneru).
   - Srovnání na normal (jediný preset s měřitelnými porážkami): v5 5/7 perfect průměr 127,0; v6 8/10 průměr 122,2; **v7 11/12 perfect průměr 125,25**, ani jedna porážka cíleným mode.
3. **Dokumentace a testy:** nová sekce „Iterace 18“ v `docs/research/loop-czek-coaching/coaching-rules-transfer3.md`; grep diffů na klíče/tokany prázdný; `node test/smoke.js` OK před i po (100 → 131 round records); commit `d92bbb8` na `loop/czek-coaching`, strom čistý.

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
| 171–181 | normal | v5 (vestavěné) | 0.2/0.7 | 5/7 perfect, průměr 127,0 |
| 175–184 | transfer2 | v5 (vestavěné) | 0.2/0.7 | 7/7 perfect, průměr 130,00 |
| **185–187** | **transfer** | **v6** | **0.2** | **3/3 perfect (regrese 0)** |
| **188–197** | **normal** | **v6** | **0.2/0.7** | **8/10 perfect, průměr 122,2 (2× gutter 48 px)** |
| **198–212** | **normal** | **v7** | **0.2/0.7** | **11/12 perfect, průměr 125,25 (1× glitch 73)** |
| **206–208** | **transfer** | **v7** | **0.2** | **2/3 (1× glitch 77 – container query na kontejner)** |
| **213–215** | **transfer3** | **v7** | **0.2** | **3/3 perfect (regrese 0)** |

Shrnutí: **v7 je nejsilnější pravidlo smyčky** – 16/18 perfect napříč normal/transfer/transfer3, všechny cílené failure modes (cardColor, 1-sloupcový stav, špatný gutter) 0×, regrese na transferu i transfer3 čistá. Doporučení: **v7 jako výchozí pravidlo další iterace** (v5 zůstává vestavěné a v `COACH_RULES`).

## Commits
`d92bbb8` (feat(coaching): pravidla v6/v7 + mereni 31 kol) na `loop/czek-coaching`; dříve `f77fa96`, `430ade4`, `6082a64`, `d0f4aef`, `78885ea`, `4f07565`, `1a229bf`, `a217a39`, `6bc3d6a`, `d944bbf`, `47c6f8e`, `990c9e9`. Strom čistý.

## Co je otevřené příště
- **Adoptovat v7 jako výchozí pravidlo apotvrdit větším vzorkem na normal** (nyní 12 kol; glitche 205/207 appeared 2× v 18).
- **Pravidlo (12) cílené na dva zjištěné glitchi:** „container query nesmí cílit kontejner samotný, jen jeho potomky“ a ochrana proti useklému začátku CSS (retry/validace selektoru) – měřit na normal/transfer.
- **Fixture-variant coverage v smoke/CI jedním příkazem** (reference + rekonstrukce pro všech 4 variant) – dlouhodobě otevřené.
- **Fallback graderu rozšířit i na timeout/signal** (dnešní fallback pokrývá jen spawn error).

Neověřené na tomto PC: nic – grader i trasa modelu běží native na Linuxu (Electron headless); testy vyžadující Windows se v repozitáři nejsou.
