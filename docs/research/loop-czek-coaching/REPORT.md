# Průběžná zpráva — iterace 101

## Iterace 101 (commit `7c7f30f` — monitorovací check: potvrzení běhu driver-side fixů z it. 99–100, judge 100 bod 3)

- **Před:** HEAD `85ff83c` == origin/loop/czek-coaching, tree čistý, main nedotčen; driver PID 2231853 běží od `Mon Dec 14 16:48:29 2026` (lstart > mtime fixu 16:42:19), cap `slice(0, 4_000_000)` v `loop.mjs:519`.
- **Měření (0 živých kol dle judge 97/98/100 — žádná umělá měření; jen verifikace):**
  1. **report-before.md na startu iterace:** `iterations/0101/report-before.md` vznikl **16:58:09.347 PŘED workerem** (ložka 0101 16:58:07.579), md5 `6a0e3bd2…` == `BEST.md` == `0100/report.md` → true pre-state. Druhá po sobě jdoucí iterace se správným patternem; starý stale pattern (`NNNN/rb == NNNN-1/report`) se neobjevil.
  2. **diff.txt psaný novým kódem bez useknutí:** tělo `0100/diff.txt` (**7004 B**, zapsáno 16:54:55 novým procesem) je **bajtově identické** s `git diff 523c5df..62d083d` (porovnání `==` True). Sken napříč iteracemi: v okně 119–123 kB je **jen `0092/diff.txt` (122 532 B)** = known issue starého capu, 0 nových useklých; největší úplné diffy 261 375 / 173 330 / 147 923 B (0018/0034/0065) jsou všechny > starý cap 120 000 B → pod novým capem nemohly být useknuty. Limitace: reálné diffy jsou i nadále malé, umělý >120 kB diff nebyl testován (stejné limitace jako it. 100).
  3. **Suite + drift:** **11/11 PASS** exit 0 (smoke, smoke-negative, grader-fallback, css-validation, evidence-cache, prompt-hygiene, coach-cli, mutation-audit, hover-capability, attempt1-preservation, degenerate-retry-e2e). Smoke: **362 rec / 353 clean / glitche 5/5 / 0 FP / coverage 12/12** — identické s it. 92–100, **0 drift**. `0100/tests.json` 11/11 před i po; `0100/verdict.json` accept (7 → 8).
  4. **Kritéria incidentu 6/6 NE:** 445–447 semuanya 130/130 (strop od it. 32); `round-447.json` (transfer8) gradeOutputHash `6426ea60…` == baseline, maxTokens 8192; sha256(grade.cjs) = `f7e9c3bb…` == fixtureHash; Strata API `/v1/models` → 200; CZEK_* env v driver procesu = 0.
- **Po:** skóre se nemění (strop 130/130); oba driver-side fixe jsou potvrzeně živé **dvojí iteraci po sobě**. Evidence `docs/research/loop-czek-coaching/iteration-101-monitoring-check.md`, commit `7c7f30f` (lokálně; push dělá driver). Živá kola: 0; externí API: 0; klíče nespotřebovány. NOTES 80/120 řádků.

## Souhrn předchozího stavu

- Iterace 100: ověření aktivace driver-side fixu z it. 99 (self-reload driveru při iteraci 100, `ev=reload` + `(re)started at iteration 100`), archiv patche (3 hunky, +5/−3). Iterace 99: driver-side opravy (report-before snapshot před workera, diff cap 120 kB → 4 MB) v `loop.mjs`. Iterace 98/97/96/95/94/88–80: monitoring + formální CLOSED; 93: end-to-end retry test; 92: stres t=1.8 (7/9 perfect) + validátor fix (d); 91: transfer8–11 živě pokryty pod v11; 90/89/87–82/80: monitoring/live měření; 78: default budget 8192; 77/76: zachování attempt1.
- Generalizace dokázána na 12 fixtur; pod v11 živě všechny presety transfer1–11 + stres t=1.5; mez t=1.8 změřena (miss-rate 22,2 % vs. 0 % na t=1.5).

## Stav a open next

- Smyčka **CLOSED**; driver-side fixe (report-before snapshot, diff cap) jsou od it. 99 opravené, od it. 100 potvrzeně živé a v it. 101 reověřeny (2. po sobě jdoucí iterace se správným patternem, diff bajtově kompletní).
- Open (user): otevřít PR na main a formálně retire smyčku dle `docs/research/loop-czek-coaching/loop-status-and-incident-criteria.md`; případně commitnout/nahrát patch `loop.mjs` do czek-ai repa — změna je v něm stále necommitnutá (`git status`: `M tools/strata-loop/loop.mjs`), jeho CLAUDE.md při commitu vyžaduje CHAT-LOG/HANDOFF, tato smyčka je nesmí dotknout; patch uložen v `docs/research/loop-czek-coaching/iteration-99-driver-fix-loop.mjs.patch` (riziko ztráty při resetu čeká).
- Open (loop): sledovat iterace 102+ — report-before na startu iterace, `diff.txt` bez useknutí; další teploty/varianty měřit jen na žádost nebo incident; mód „featured aspect-ratio:auto" sledovat, klauzula zatím nepotřebná.
- Raw prvního pokusu kola 406 remains lost (data před fixem); od iterace 77 funkce prokazána live (416).
- Live rounds iteration 101: 0; external APIs: 0; keys not consumed.
