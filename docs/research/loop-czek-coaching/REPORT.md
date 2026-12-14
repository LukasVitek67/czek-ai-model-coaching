# Průběžná zpráva – smyčka czek-ai model coaching (iterace 12)

## Co se v této iteraci změnilo
1. **Oprava graderu – ozone headless (blok, který odmítl iteraci 11):** grader (Electron) se na Linuxu spouští s `--ozone-platform=headless` (jen linux; fallback bez flagu, kdyby headless platforma nepoběhla). Důvod: ozone wayland se bez `WAYLAND_DISPLAY` pri initulu zasekne (hang bez žádné chyby, 25s timeout); cookie/x11 fallback z iterace 11 (commit `53cf6d6`, mimo větev) v judge prostředí selhal – smoke hlásil „grader nevrátil publicRows". argv u electrona přitom obsahuje i additional flagy, takže `grade.cjs` detekuje `--evidence`/`--grade` přes celé argv. **Ekvivalence měření ověřena:** headless publicRows jsou bajtove identické se headed evidencí pro všech 4 fixture variant (normal/transfer/transfer2/transfer3) a přegrádování známých best CSS (round-92 normal, round-111 transfer3) dává headless 130/130. Smoke: před itercí grader hangoval a selhával, po opravě `OK smoke: 390,750,1280 | round records OK (34)` za 0,65 s.
2. **Coaching pravidlo v4 = v2 + middle 2-track stav + `minmax(0, 1fr)`:** body (3) „project grid musí obsahovat všechny tři column states jako samostatné kroky, middle two-column stav se nesmí přeskočit" (cíl: porážka 106 z v2) a (5) „track sizes `minmax(0, 1fr)` místo holého `1fr`, aby se položky zmenšily pod min-content šířku" (cíl: overflow z holého 1fr, nález z odmítnuté iterace 11). Znění v repozitáři: `docs/research/loop-czek-coaching/coaching-rules-transfer3.md`.
3. **Měření v4 na transfer3, t=0.2, 7 nových kol (112–118):** **130 ×7 = 7/7 perfect, průměr 130,00** – poprvé v historii série. Všech 7 kol: `min(100vw - 71px, 1000px)`, `minmax(0, 1fr)`, 0 chyb, finish=stop, attempts=1. Cílené failure modes (přeskočený middle stav, holé 1fr → overflow) se neobjevily ani v jednom kole.
4. **Počty kol:** čísla 112–118 se znovupoužila – záznamy odmítnuté iterace 11 (112–124) nejsou na větvi (commit `53cf6d6` nebyl accepted), takže jde o čerstvé nezávislé round records v repozitáři.
5. **Bezpečnost:** grep diffu a nových záznamů na klíče/tokany prázdný; smyčka používá jen lokální Strata; commit `4f07565` na `loop/czek-coaching`, strom čistý; smoke po změně OK (34 recordů).

## Čísla před → po (130 testů, skryté šířky, grader v Chromium/Electron)
| kolo | preset | pravidla | teplota | skóre |
|------|---|---|---|---|
| 1–5, 90–97 | dle předchozích zpráv | — | 0.2 | (historie: 53→130 normal, 91→130 transfer, 130 transfer2 ×2, edge case 512 tokenu, 115 transfer off-by-one) |
| 98 | transfer3 | bez coachingu | 0.2 | 83/130 – baseline |
| 99 | transfer3 | v1 | 0.2 | 130/130 |
| 100 | transfer3 | bez coachingu | 0.2 | 130/130 |
| 101 | transfer3 | bez coachingu | 0.7 | 99/130 – 100% místo 100vw |
| 102 | transfer3 | v1 | 0.2 | 99/130 – stejná chyba i s coachingem |
| 103 | transfer3 | v1 | 0.7 | 130/130 |
| 104 | transfer3 | v1 | 0.2 | 130/130 |
| 105–111 | transfer3 | v2 (+100vw) | 0.2 | 130, 121, 130, 130, 130, 130, 130 – 6/7 perfect, průměr 128,71 |
| 112–118 | transfer3 | **v4 (+2-track stav, +minmax(0,1fr))** | 0.2 | **130 ×7 – 7/7 perfect, průměr 130,00** |

Shrnutí: baseline transfer3 průměr 104 (83/130/99); v1 coaching 122,25 (3/4 perfect napříč teplotami); v2 128,71 (6/7); **v4 130,00 (7/7)** a 0 chyb ve všech kolou. (Iterace 11 měřila v3 pravidlo 6/7, průměr 128,29, ale commity byly odmítnuty kvůli selhání smoke v judge prostředí – viz NOTES.)

## Commity
`4f07565` (test(coaching): pravidlo v4 – transfer3 7/7 perfect; grader na ozone headless; kola 112–118) na `loop/czek-coaching`; dříve `1a229bf`, `a217a39`, `6bc3d6a`, `d944bbf`, `47c6f8e`, `b975636`, `990c9e9`. Strom čistý.

## Co je otevřené příště
- **Více vzorků v4** – 7/7 může být i štěstí; minimálně 10+ kol, případně t=0.7, aby se průměr 130,00 potvrdil.
- **Vzorky na normal/transfer2** s aktuálními pravidly (baseline tam byly všechny 130, jde o stabilitu).
- **Fixture-variant coverage v smoke/CI jedním příkazem** (reference + codex rekonstrukce pro všech 4 variant) – pořád otevřené.
- Sledovat headless grader v judge prostředí (fallback bez flagu by měl pokrýt platformy bez headless ozone).

Neověřené na tomto PC: nic – grader i trasa modelu běží native na Linuxu (Electron headless); testy vyžadující Windows se v repozitáři nejsou.
