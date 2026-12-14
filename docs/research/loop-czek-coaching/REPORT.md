# Průběžná zpráva — iterace 100

## Iterace 100 (commit `62d083d` — ověření aktivace driver-side fixu z it. 99 + archiv patche; judge 99 body 1–2)

- **Před:** HEAD `523c5df` == origin (driver pushnul accepted 99 včetně `82a8aa0` → judge 99 bod 3 vyřízen), tree čistý; fix `loop.mjs` z it. 99 ležel na disku (mtime 16:42:19), ale běžící driver (PID 154572) měl v paměti starý kód a it. 99 čekala na restart; změna byla zároveň necommitnutá v czek-ai (riziko ztráty při resetu).
- **Změny (pouze 2 nové soubory v docs/research — evidence + patch; 0 skriptů):**
  1. **Ověřeno, že fix už běží:** driver se restartoval **sám** — `loop.mjs:674` kontroluje vlastní mtime a při změně udělá `process.exit(0)`, systemd --user unit `strata-loop@czek-coaching` (PPID 1938) ho restartuje s novým kódem. Log: `15:47:59Z ev=reload "loop.mjs changed, restarting with the new code"`, `15:48:29Z ev=run "(re)started at iteration 100"`. Nový PID 2231853, `lstart Mon Dec 14 16:48:29 2026` **>** mtime fixu `16:42:19` → kritérium judge 99 bod 1 splněno. Oprava tvrzení it. 99: „fix se projeví až při pádu/watchdogu/ručním restartu" bylo chybné — reload je automatický.
  2. **report-before.md se tvoří PŘED workerem:** `iterations/0100/report-before.md` existuje, vytvořen 16:48:37 (složka 16:48:35, worker start 16:48:37), md5 `6fa73e89…` == `BEST.md` == `0099/report.md` → true pre-state nezávislý na workeru. Starý kód ho tworil až po workerovi; historický pattern `0099/report-before == 0098/report` (md5 `58d08ad3…`) zůstává jen jako srovnání.
  3. **Diff cap 4 MB v bežícím kódu:** proces (nastartován 16:48:29 ze souboru s mtime 16:42:19) má `slice(0, 4_000_000)` (`loop.mjs:519`). Před: cap 120 000 B usekl těla 120 008–120 286 B (known issue it. 92, `0092/diff.txt` 122 532 B); po: žádný reálný diff (největší známý úplný 126 975 B) se useknout nemůže. `0100/diff.txt` zapíše na konci iterace nový kód; überování capu bylo možné jen na úrovni kódu + timingu (tento diff je malý), ne umělým >120 kB diffem.
  4. **Patch archivován (judge 99 bod 2):** `docs/research/loop-czek-coaching/iteration-99-driver-fix-loop.mjs.patch` (33 řádků, **3 hunky, +5/−3**: přesun snapshotu report-before před workera +4, cap +1/−1, odebrání starého snapshotu −2) — přežije reset czek-ai repa, podklad pro uživatele (`git apply`). Commit do czek-ai dál nemožný: jeho CLAUDE.md při commitu vyžaduje CHAT-LOG/HANDOFF, tato smyčka je nesmí dotknout. Oprava: it. 99 reportovala „2 hunky, +6/−3", skutečnost = 3 hunky, +5/−3.
- **Měření před → po:** driver PID 154572 → 2231853 (lstart > mtime ✓); report-before: stale pattern (tvorba po workerovi) → 0100/rb == BEST.md == 0099/report, tvořen před workerem; cap 120 000 → 4 000 000 B. Suite **11/11 PASS** exit 0 (skripty repa se neměnily, 0 drift). CZEK_* env v procesu driveru = 0, Strata API `/v1/models` → 200.
- **Po:** skóre se nemění (strop 130/130 od iterace 32); oba driver-side defekty jsou opravené a **potvrzeně aktivní**. Evidence `docs/research/loop-czek-coaching/iteration-100-driver-fix-verification.md`, commit `62d083d` (lokálně; push dělá driver). Živá kola: 0; externí API: 0; klíče nespotřebovány. NOTES 79/120 řádků.

## Souhrn předchozího stavu

- Iterace 99: driver-side opravy (report-before snapshot před workera, diff cap 120 kB → 4 MB) v `loop.mjs`. Iterace 98/97/96/95/94/88–80: monitoring + formální CLOSED; 93: end-to-end retry test; 92: stres t=1.8 (7/9 perfect) + validátor fix (d); 91: transfer8–11 živě pokryty pod v11; 90/89/87–82/80: monitoring/live měření; 78: default budget 8192; 77/76: zachování attempt1.
- Generalizace dokázána na 12 fixtur; pod v11 živě všechny presety transfer1–11 + stres t=1.5; mez t=1.8 změřena (miss-rate 22,2 % vs. 0 % na t=1.5).

## Stav a open next

- Smyčka **CLOSED**; driver-side fixe (report-before snapshot, diff cap) jsou od iterace 99 opravené a **ověřeně živé od iterace 100** (automatický self-reload driveru).
- Open (user): otevřít PR na main a formálně retire smyčku dle `docs/research/loop-czek-coaching/loop-status-and-incident-criteria.md`; případně commitnout/nahrát patch `loop.mjs` do czek-ai repa (změna je v něm stále necommitnutá, patch uložen v `docs/research/loop-czek-coaching/`).
- Open (loop): sledovat, že iterace 101+ mají report-before na startu a `diff.txt` bez useknutí (0100/diff.txt bude první psaný novým kódem); další teploty/varianty měřit jen na žádost nebo incident; mód „featured aspect-ratio:auto" sledovat, klauzula zatím nepotřebná.
- Raw prvního pokusu kola 406 remains lost (data před fixem); od iterace 77 funkce prokazána live (416).
- Live rounds iteration 100: 0; external APIs: 0; keys not consumed.
