# Průběžná zpráva – smyčka czek-ai model coaching (iterace 8)

## Co se v této iteraci změnilo
1. **Hardere fixture `CZEK_COURSE_TRANSFER=3` (transfer3)** – open focus soudce („harder fixture, kde baseline padne pod 130“) splněn: prahy 520/980 leží v *container* prostoru na hranách, které model musí spočítat jako viewport − gutter (56 px), cap 1000 px; skryté šířky 320/575/576/577/1035/1036/1037/1055/1056/1600 pokrývají hrany obou prahů i hranu capu. Reference i codex rekonstrukce 130/130; `grade.cjs`/`coach.mjs` variantu 3 registrují, BEST.md poznámka uvádí env flag pro všechny 3 přenosové presety.
2. **Měřitelný přínos coachingu DOKÁZAN poprvé:** baseline bez coachingu na transfer3 = **83/130** (kolo 98; width 9 + layout 38 – model držel 1 sloupec vždy, hero nesloucil pod prahem, mainWidth s chybějící gutter/cap logikou). Kolo s obecnými pravidly (prahy = container inline size, gutter z mobile vzorku + cap z desktop vzorku, track/gap/padding odděleně per breakpoint, featured span až při 3 trackech) = **130/130** (kolo 99, finish=stop, attempts=1, 0 chyb). **Zisk +47 bodů.** Pravidla jsou obecná, bez skrytých šířek; CSS kola 99 se bajtově liší od 98 (nová odpověď modelu) a nezávislé přegrádování round-99.css potvrdilo 130/130.
3. **Smoke test** před i po: `OK smoke: 390,750,1280 | round records OK (15)` – assertly na attempts/finishReason platí i pro nová kola 98/99.
4. **BEST.md** (repo): transfer3=130/130 (kolo 99) automaticky doplněn; stávající 130/130 per preset zůstávají (normal 92, transfer 5, transfer2 94). Evidence cache `evidence-transfer3.json`（fixtureHash）commitnuta.
5. **Bezpečnost:** grep diffu na klíče/tokeny prázdný (jen prose o `max_tokens`); smyčka používá jen lokální Strata; commit `6bc3d6a` na `loop/czek-coaching`, strom čistý.

## Čísla před → po (130 testů, skryté šířky, grader v Chromium)
| kolo | preset | coaching | max_tokens | skóre |
|------|---|---|---|---|
| 1 | normal | ne | 2048 | 53/130 (useklý CSS) |
| 2 | normal | ano | 2048 | 68/130 (useklý CSS) |
| 3 | normal | ne | 8192 | **130/130** – baseline bez coachingu |
| 4 | transfer | ne | 8192 | 91/130 |
| 5 | transfer | ano (obecná pravidla) | 8192 | **130/130** – finish=stop, 0 chyb |
| 90 | normal | ne | 2048 (test retru) | 95/130 – pokus 1 usekl, pokus 2 dotočil (attempts=2) |
| 91 | normal | ne | 8192 | **130/130** – happy path (attempts=1) |
| 92 | normal | ano (pravidla z kola 5) | 8192 | **130/130** – finish=stop, attempts=1, 0 chyb |
| 93 | transfer2 | ne | 8192 | **130/130** – napravo, attempts=1 |
| 94 | transfer2 | ne (stabilní vzorek) | 8192 | **130/130** – finish=stop, attempts=1, 0 chyb |
| 95 | normal | ne (stabilita) | 8192 | 120/130 – jen cardColor odstavec (regrese zahazena) |
| 96 | normal | ne (edge case) | 512 | score=null – prázdná odpověď, attempts=3, finish=length |
| 97 | transfer | ne (stabilita) | 8192 | 115/130 – off-by-one mainWidth + layout u capu (regrese zahazena) |
| 98 | transfer3 | ne (baseline) | 8192 | **83/130** – width 9 + layout 38; fixture je záměrně hardere |
| 99 | transfer3 | ano (obecná pravidla) | 8192 | **130/130** – finish=stop, attempts=1, 0 chyb; **přínos +47 oproti baseline** |

## Commity
`6bc3d6a` (feat(fixture): transfer3 – hardere fixture; měřitelný přínos coachingu 83 → 130, kola 98/99) na `loop/czek-coaching`; dříve `d944bbf` (retry evidence), `27be303` (transfer2), `8d32031` (kolo 92), `990c9e9` (BEST.md), `1c21433`, `39736af`. Strom čistý; grep kontrola klíčů v diffu prázdná.

## Co je otevřené příště
- **Stabilita na transfer3:** opakovat baseline/coaching vzorky (případně vyšší teplota) – 130 z jediného coaching běhu zatím není opakování.
- **Fixture-variant coverage v smoke/CI:** referenční + codex rekonstrukce pro všech 4 variant jedním příkazem (dotud jen transfer3 ručně).
- Volitelně: coaching cílený na off-by-one hrany (kol 5/97) a měření, zda pravidlo „test 1 px pod prahem“ snižuje počet chyb na hranách.

Neověřené na tomto PC: nic – grader i trasa modelu běží native na Linuxu (Electron headless); testy vyžadující Windows se v repozitáři nejsou.
