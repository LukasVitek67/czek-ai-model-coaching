# Iterace 100 — ověření, že driver-side fix z iterace 99 naběhl + archiv patche

Datum: 2026-12-14 16:48–17:10 (Europe/Prague). Smyčka CLOSED, skóre 130/130 od iterace 32.
Judge 99 body 1–3: ověřit restart driveru (lstart > mtime fixu), předat necommitnutou změnu loop.mjs, push 82a8aa0.

## 1. Driver se restartoval s novým (opraveným) kódem (kritérium judge 99 bod 1: SPLNĚNO)

- Starý driver PID 154572 (z it. 99) je pryč; nový **PID 2231853**, `ps -o lstart` = **Mon Dec 14 16:48:29 2026**.
- Mtime fixu na disku: `tools/strata-loop/loop.mjs` = **2026-12-14 16:42:19** → lstart > mtime ✓.
- **Oprava tvrzení it. 99:** driver NUTNO ručně neresartovat — `loop.mjs:674` kontroluje vlastní mtime a při
  změně udělá `process.exit(0)`; systemd --user unit `strata-loop@czek-coaching` (PPID 1938 = systemd --user)
  ho restartuje s novým kódem. Log `loops/czek-coaching/log.jsonl`:
  - `15:47:59Z ev=reload "loop.mjs changed, restarting with the new code"` (= 16:47:59 SELČ)
  - `15:48:29Z ev=run "loop czek-coaching (work) (re)started at iteration 100"` (= 16:48:29 SELČ)

## 2. report-before.md se tvoří PŘED workerem (nové chování aktivní)

- `iterations/0100/report-before.md` existuje, vytvořeno **16:48:37** (složka 0100/ 16:48:35; worker běží od 16:48:37),
  tedy na startu iterace — starý kód ho tworil až PO workeru ( proto v 0098 „při kontrole prázdný").
- Obsah: md5 `6fa73e89509513f1536dd65fbb7204f5` == `BEST.md` == `iterations/0099/report.md` → pravý pre-state
  (report iterace 99), nezávislý na chování workera.
- Starý pattern pro srovnání (tvorba starým kódem): `0099/report-before.md` == `0098/report.md`
  (md5 `58d08ad38256ee9135d6109c9d952113`).

## 3. Diff cap 4 MB v bežícím kódu

- Bežící proces (nastartován 16:48:29 ze souboru s mtime 16:42:19) má `slice(0, 4_000_000)` — `loop.mjs:519`.
- `iterations/0100/diff.txt` zapíše na konci iterace nový kód; known-issue zůstatky: `0092/diff.txt` 122 532 B
  (useklý starým capem, historie), `0099/diff.txt` 3 754 B, `0098/diff.txt` 3 047 B (bez useknutí).

## 4. Archiv patche (judge 99 bod 2 — předání, commit do czek-ai není povolen)

- Změna loop.mjs je v czek-ai repozitáři/stále necommitnutá (`M tools/strata-loop/loop.mjs`); jeho CLAUDE.md
  při commitu vyžaduje CHAT-LOG/HANDOFF — tato smyčka je nesmí dotknout. Proto patch uložen do tohohle repa:
  **`docs/research/loop-czek-coaching/iteration-99-driver-fix-loop.mjs.patch`** (33 řádků, **3 hunky, +5/−3**:
  přesun snapshotu report-before před workera (+4), cap 120_000→4_000_000 (+1/−1), odebrání starého snapshotu (−2)).
- Pozor: it. 99 reportovala „2 hunky, +6/−3"; skutečnost = 3 hunky, +5/−3 (judge 99 si všiml jen počtu řádků).
- Patch přežije reset czek-ai repa a slouží jako podklad pro uživatele (apply: `git apply` v Workspace/czek-ai).

## 5. Zbývající kritéria a stav

- `82a8aa0` je na `origin/loop/czek-coaching` (ověřeno `git branch -r --contains`; HEAD `523c5df` == origin)
  → judge 99 bod 3 (push) vyřízen driverem.
- Suite **11/11 PASS** (smoke, smoke-negative, grader-fallback, css-validation, evidence-cache, prompt-hygiene,
  coach-cli, mutation-audit, hover-capability, attempt1-preservation, degenerate-retry-e2e) — skripty repa se
  v této iteraci neměnily (diff = tento evidence + patch), 0 drift.
- Incident kritéria: CZEK_* env v procesu driveru = **0**; Strata API `/v1/models` → **200**; tree čistý po commitu.
- Živá kola: 0; externí API: 0; klíče nespotřebovány.