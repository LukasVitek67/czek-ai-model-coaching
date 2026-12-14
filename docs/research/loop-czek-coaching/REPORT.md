# Průběžná zpráva — iterace 99

## Iterace 99 (commit `82a8aa0`, driver-side opravy — judge 98 bod 1, open 6+ iterací)

- **Před:** HEAD `30249b8` == origin/loop/czek-coaching (driver pushnul accepted 98), tree čistý; judge 98 opakovaně vyl individualizoval jediné trvající procesní defekty: generování `report-before.md` v `iterateWork` a ~120 kB cap na `diff.txt` — obě driver-side v `loop.mjs`, které předchozí iterace hledaly jen v worktree a ve `Workspace/loops/` a prohlásily za nedosažitelné.
- **Nalezeno:** `loop.mjs` reálně běží z `Workspace/czek-ai/tools/strata-loop/loop.mjs` (PID 154572, `loop.mjs run czek-coaching`, od 13. 12.); systemd unit `strata-loop@czek-coaching` má ExecStart na stejnou cestu. Watchdog restartuje unit jen po pádu — úprava souboru nespustí restart, běžící proces (kód v paměti) není dotčen.
- **Změny (2 hunk v loop.mjs, +6/−3 řádků):**
  1. `report-before.md` snapshot přesunut z místa před judge volbou (PO běhu workera) na začátek `iterateWork` (PŘED workerem). Před: worker, který přepíše BEST.md (root cause it. 28/37/44), mohl snapshot poškodit; pattern `0097/report-before == 0096/report` (md5 `8d373b1c…`) a `0098/report-before == 0097/report` (`3fecba17…`) ověřen. Po: snapshot je vždy true „before“, nezávisle na chování workera.
  2. Cap `diff.txt` `slice(0, 120_000)` → `slice(0, 4_000_000)`. Před: useklá těla 120 008–120 286 B (known issue it. 92); po: žádné reálné diff (největší známý úplný 126 975 B) se useknout nemůže.
- **Měření před → po:** `node --check` OK; offline behavior test 6/6 PASS — staré pořadí reprodukuje poškozený snapshot (`CORRUPTED-BY-WORKER`), nové drží true report; starý cap usekne 126 975 B → 120 000 B, nový zachová cele; zdroj po úpravě obsahuje obě změny. Suite **11/11 PASS, exit 0** (0 drift — skripty repa se neměnily). Strata API 200, `CZEK_*` env 0.
- **Nasazení:** úprava leží v czek-ai repozitáři necommitnutá (jeho CLAUDE.md při commitu vyžaduje CHAT-LOG/HANDOFF — tato smyčka je nesmí dotknout; push zakázán). Běžící driver se záměrně nerestartoval (pravidlo + vlastní iterace na něm běží); **fix se projeví při příštím restartu** `strata-loop@czek-coaching` (pád/watchdog, reboot nebo ruční stop/start). Ověření v další iteraci: `ps -o lstart` driveru > mtime fixu; pak report-before vzniká na startu iterace a diff.txt se neusekne na ~120 kB.
- **Po:** skóre se nemění (strop 130/130 od iterace 32), evidence `docs/research/loop-czek-coaching/iteration-99-driver-fix.md`, commit `82a8aa0` (lokálně; push dělá driver). Živá kola: 0; externí API: 0; klíče nespotřebovány. NOTES 78/120 řádků.

## Souhrn předchozího stavu

- Iterace 98/97/96/95/94/88–80: monitoring + formální CLOSED; 93: end-to-end retry test (suite 11/11); 92: stres t=1.8 (7/9 perfect) + fix validátoru kontrola (d); 91: transfer8/9/10/11 pod v11 → fixtury 1–11 živě pokryty CELÉ pod v11; 90/89/87/86/85/84/83/82/80/79: monitoring/live měření; 78: default budget 8192; 77: zachování attempt1 naživo; 76: attempt1 preservation test.
- Generalizace dokázána na 12 fixtur; pod v11 živě všechny presety transfer1–11 + stres t=1.5; mez t=1.8 změřena (miss-rate 22,2 % vs. 0 % na t=1.5).

## Stav a open next

- Smyčka **CLOSED**; oba driver-side defekty (report-before snapshot, diff cap) jsou od iterace 99 opravené na disku — čekat na restart driveru a ověřit účinnost.
- Open (driver): pushnout `82a8aa0`; commitnout změnu `loop.mjs` v czek-ai repozitáři (až bude povolené) nebo ji předat uživateli.
- Open (user): otevřít PR na main a formálně retire smyčku dle `docs/research/loop-czek-coaching/loop-status-and-incident-criteria.md`; případně restartovat `strata-loop@czek-coaching`, aby fix okamžitě naběhl.
- Open (loop): po restartu driveru ověřit `ps -o lstart` > mtime fixu a čerstvý report-before/diff v iteraci 100+; další teploty/varianty měřit jen na žádost nebo incident; mód „featured aspect-ratio:auto“ sledovat, klauzula zatím nepotřebná.
- Raw prvního pokusu kola 406 remains lost (data před fixem); od iterace 77 funkce prokazána live (416).
- Live rounds iteration 99: 0; external APIs: 0; keys not consumed.
