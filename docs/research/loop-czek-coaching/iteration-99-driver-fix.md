# Iterace 99 — driver-side opravy (judge 98 bod 1): report-before snapshot + diff cap

## Co se našlo

- Driver `loop.mjs` existuje a běží z `Workspace/czek-ai/tools/strata-loop/loop.mjs`
  (PID 154572, `loop.mjs run czek-coaching`, od 13. 12.). Předchozí iterace ho hledaly jen v
  worktree a ve `Workspace/loops/` a proto jej považuje za nedosažitelný; systemd unit
  `strata-loop@czek-coaching.service` má ExecStart na stejnou cestu.
- Watchdog (`watchdog.sh`) restartuje unit jen po pádu (`is-active` ne, `is-failed` ano) —
  změna souboru nespustí restart, takže úprava na disku je pro běžící proces bezpečná.
- Stale-snapshot pattern ověřen md5: `0097/report-before.md == 0096/report.md` (8d373b1c…),
  `0098/report-before.md == 0097/report.md` (3fecba17…). Při přijímané iteraci je to obsahově
  SPRÁVNĚ (p.best = report poslední přijaté iterace), ale snapshot se v kódu pořizuje **po** běhu
  workera — worker, který přepíše BEST.md (root cause it. 28/37/44, fixoval se jen promptem),
  by snapshot poškodil.

## Změny v loop.mjs (2 hunk, driver-side, tento repo mění jen evidenci)

1. **report-before.md snapshot** přesunut z místa před judge volbou (po worker turnu) na začátek
   `iterateWork` — BEFORE workeru, takže přepis BEST.md workarem nemůže zkazit „report before“.
2. **diff.txt cap** `slice(0, 120_000)` → `slice(0, 4_000_000)` (known signature useklých těl
   120 008–120 286 B; největší známý úplný diff 126 975 B — 0061 regenerovaný v it. 69).

## Ověření (před → po)

- `node --check loop.mjs` → OK; `git diff` v czek-ai: 2 hunky (+6/−3 řádků), `oldReport` zůstává
  v scope pro `workJudgePrompt`.
- Offline behavior test (`/tmp/iter99-fix-test.mjs`, 6 kontrol):
  - OLD order reprodukuje bug: snapshot == `CORRUPTED-BY-WORKER` (přepsaný BEST.md) — PASS.
  - NEW order drží true previous report i po přepisu workera — PASS.
  - OLD cap 120 000 usekne diff 126 975 B na 120 000 — PASS; NEW cap 4 M ho nechá celkem — PASS.
  - Zdroj po úpravě obsahuje nový cap i snapshot před worker turnem — PASS (2/2).
  - **Celkem 6/6 PASS** (dřív: 2 z 6 by failovaly na novém chování).
- Suite core-tests (11 testů): **11/11 PASS, exit 0** — 0 drift (skripty tohoto repozitáře se neměnily).
- Strata API HTTP 200; `CZEK_*` env proměnných: 0.

## Nasazení a co zůstává open

- Úprava leží na disku v czek-ai repo **necommitnutá** (jeho CLAUDE.md vyžaduje u commitu
  CHAT-LOG/HANDOFF, ty tato smyčka nesmí dotknout; push v tomto kole zakázán). Běžící driver
  (PID 154572) má kód načtený v paměti — **fix se projeví až při příštím restartu**
  `strata-loop@czek-coaching` (pád/watchdog, reboot nebo ruční stop/start). Driver se
  záměrně nerestartoval (pravidlo + vlastní iterace na něm běží).
- Ověření v budoucí iteraci: `ps -o lstart` driveru > mtime fixu; pak `report-before.md` vznikne
  na startu každé iterace a diff.txt se už nikdy neusekne na ~120 kB.
- Živá kola: 0; externí API: 0; klíče nespotřebovány; skóre se nemění (strop 130/130 od it. 32).