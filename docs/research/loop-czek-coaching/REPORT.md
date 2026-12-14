# Průběžná zpráva – smyčka czek-ai model coaching (iterace 45)

## Co se v této iteraci změnilo (iterace 45)
1. **Forensika report-before.md – root cause identification (judge 44, bod 2):**
   - **Scan všech 44 iteration složek** (loops/czek-coaching/iterations/): **3/44 snapshotů pokazené (6,8 %)** –
     iterace **28, 37, 44**; u všech tří je report-before.md bajtově report.md téže iterace (liší se jen
     trailing newline, který driver přidává k report.md). Iterace 11 snapshot nemá (odmítnuta před judge).
   - **Měření mtime chronologie** (prakazené iterace): report.md → **+4–11 s** report-before.md → **+45–66 s**
     verdict.json. Driver snapshotoval report-before.md z `read(p.best)` v čase judge (loop.mjs:532), ale
     loop BEST.md přepisuje sám **až po accept** (loop.mjs:552, `copyFileSync(cand, p.best)`), tj. po verdict.
     V okamžiku snapshotu tedy BEST.md už obsahoval report dané iterace.
   - **Root cause:** v iteracích 28/37/44 **worker (agent) sám přepsal loop BEST.md** svým novým reportem
     dříve, než driver snapshotoval. Jiní zapisovače neexistují: grep v repo – coach.mjs:250 píše pouze
     repo BEST.md, žádný skript nemíří na loops/<name>/BEST.md; ostatní soubory driveru (log.jsonl,
     FEEDBACK.md, SUMMARY.md, state.json) tam také nemíří. V ostatních 41 iteracích was snapshot korektní.
   - **Dopad:** u 3 iterací nemohl judge vidět pre-iteration stav z report-before.md (fallback na report.md
     předchozí iterace v kódu drivera ř. 603 existuje a on-chain byl); čísla sama neutrpěla (potvrdil i judge 44).
2. **Náprava – agent-side (aplikováno):** ponaučení v NOTES.md – report workeru patří **výhradně do RESULT
   bloku**, loop BEST.md se nesmí sahat (driver ji po accept refreshuje sám). Ověřeno: aktuální pre-state pro
   iteraci 45 je **bajtově identický** s reportem iterace 44 → report-before.md iterace 45 bude obsahovat
   report iterace 44 (skutečné ověření bude vidět judge v iterations/0045/).
3. **Náprava – driver-side (navrženo, neaplikováno):** minimální patch – snapshot report-before.md přesunout
   na začátek `iterateWork` (před worker turn), mazat pozdější zápis (loop.mjs:531–532); snapshot pak
   nezávisí na chování workera. Aplikace vyžaduje úpravu loop.mjs + restart service strata-loop@czek-coaching
   → **mimo pravomoci smyčky** (TASK §3: Strata engine/appku nerestartovat a nepřenastavovat; push/testy/soud
   dělá driver). Celý patch je uveden v evidence souboru pro drivera/uživatele.
4. **Měření před → po:** PŘED – 3/44 snapshotů pokázáno, příčina neznámá; PO – root cause doložen (scan tabulka
   + mtime + analýza kódu driveru, verbatim v
   `docs/research/loop-czek-coaching/iteration-45-report-before-forensics.txt`, commit e5a8ca8, 1 soubor +81),
   agent-side pravidlo aplikováno v NOTES (119 řádků, pod limitem 120), pre-state iterace 45 ověřen bajtově.
   Sanity kontrola `node test/evidence-cache.js` exit 0. Žádná změna pravidel, benchmarku ani skriptů –
   **skóre se nemění** (loop formálně uzavřen od iterace 32, 130/130).
5. **Stav worktree:** commit `e5a8ca8` (`docs(loop): report-before.md forensics – root cause of 3 broken
   snapshots (iter 28/37/44)`) na `loop/czek-coaching`, strom čistý; push dělá driver. Žádné klíče v diffu
   (ověřeno grepem). Nic z docs/CHAT-LOG.md / docs/HANDOFF.md sahat, větva neměněna.

## Historie (předchozí iterace)
- **Iterace 44:** test/prompt-hygiene.js – check (d) tokeny výsledků graderu (score/points/failures/
  hiddenViewports/hidden widths/N-130, hranice slov); clean 7/7 (0 FP), negative control 28 FAIL → exit 1,
  revert → exit 0, sada 12/12 exit 0 (commit 998ed58).
- **Iterace 43:** test `test/prompt-hygiene.js` (5→6 testů, cdaf3d8): 7 presetů --dry-run, skryté šířky,
  pozorovací řádky, žádné `{`/`}` stopy; negative control (320px) → exit 1.
- **Iterace 42:** test `test/evidence-cache.js` (4→5 testů, ccd6e4c): fixtureHash == sha256(grade.cjs),
  negative control tampered hash → exit 1.
- **Iterace 41:** `test/css-validation.js` do core-tests.json (3→4, 2a0b641).
- **Iterace 40:** `test/grader-fallback.js` do core-tests.json (2→3, c50a2b8).
- **Iterace 39:** grader-fallback fallback na read-only /tmp (makeTempDir `.tmp-czek/`, 2e73e95).
- **Iterace 38:** grader spustitelný v sandboxu s read-only /tmp (19b168b); publicRows 7 presetů bajtove
  identické.
- **Iterace 37:** evidence parity iterace 36 (efda7df): re-run smoke PASS 249 rec / 7/7 / 245 clean / 2-2 /
  0 FP / known-fail 239/258/284 / fixtury 130/130 / negative 3/3.
- **Iterace 36–32:** fixture „6" transfer6 (cap == T2 == 880) 6/6 live perfect; fixture „5" transfer5 a
  pravidlo v10 (+14) → transfer5 32/32 perfect, LOOP formálně uzavřen (130/130).
- Dříve: v1–v10 pravidla (iterace 8–33), validátor CSS + retry (21), grader fallback (22–25), known-failure
  kontroly 239/258/284 + fixtury clause13/two-track v smoke (27–35), vestavba pravidel do coach.mjs (17, 19).

## Čísla před → po (130 testů, skryté šířky, grader v Chromium/Electron headless)
| kolo | preset | pravidla | teplota | skóre |
|------|---|---|---|---|
| 98–111 | transfer3 | baseline/v1/v2 | 0.2 | baseline průměr 104 → v2 6/7, 128,71 |
| 112–129 | transfer3 | v4 | 0.2/0.7 | 18/18 perfect, průměr 130,00 |
| 134–167 | transfer | baseline→v4→v5 | 0.2/0.7 | baseline 108,8 → v5 20/20 perfect |
| 171–215 | normal/transfer2/3 | v5–v7 | 0.2/0.7 | 5/7 → 16/18 perfect (průběžně 122–130) |
| 216–244 | normal/transfer/transfer3 | v7 | 0.2/0.7 | 14/14 + 14/15 perfect, průměr 129,93 |
| 245–247 | + validátor CSS + grader fallback | v7 | 0.2 | 2/2 perfect; glitche 2/2, 0 FP |
| 255–279 | barevný mód dokázán fixturem; v8/v9 | v8/v9 | 0.2/0.7 | 7/8 → 10/10 → 5/5 perfect |
| 280–283 | transfer4 (úzké pásmo 700/780) | v9 | 0.2–1.2 | 4/4 perfect; žádný nový failure mód |
| 284–327 | transfer5 (12px pásmo, cap 800) | v9/v10 | 0.2–1.2 | v9 9/10; v10 32/32 perfect, miss-rate mez ~9,4 % |
| 328–333 | transfer6 (cap == T2 == 880) | v10 | 0.7/0.2 | 6/6 perfect, průměr 130,00; smoke coverage 7/7 |
| 334+ | bez nových živých kol (loop uzavřen) | v10 | – | iterative test-compat: iterace 38–44 |
| **45 (tato iterace)** | **report-before forensika (bez změny pravidel/měření)** | **v10 (beze změny)** | – | **před: 3/44 snapshotů pokázáno (28/37/44, before==after kromě newline), příčina neznámá; po: root cause doložen (worker přepsal BEST.md; driver snapshotuje v čase judge, refreshuje až po accept), agent-side pravidlo v NOTES, driver patch navržen v evidenci, pre-state iterace 45 ověřen bajtově; skóre se nemění** |

## Commits
`e5a8ca8` (docs(loop): report-before.md forensics – root cause of 3 broken snapshots (iter 28/37/44)) na
`loop/czek-coaching` – lokální, push dělá driver; dříve `998ed58`, `cdaf3d8`, `2f5efbe`, `ccd6e4c`, `9f7526a`,
`2a0b641`, `dd90d2c`, `c50a2b8`, `425ba94`, `2e73e95`, `d7f823f`, `19b168b`, `9e78449`, `efda7df`,
`8e1ddcb`, `1230b69`, `ce94fa7`, `44d0ab9`, `ba47261`, `b4a0fbc`, `88abeae`, `f4c40be`, `976daf2`,
`83c6f0a`, `12acf90`, `82aff1d`, `594a7b5`, `ea41a70`, `74f1471` (accepted, na origin přes `22d70f5`),
`95d6456`, `530fef6`, `d944bbf`, `47c6f8e`, `990c9e9`, `6bc3d6a`, `4f07565`, `d0f4aef`, `78885ea`,
`6082a64`, `430ade4`, `f77fa96`. Strom čistý.

## Co je OTVŘENÉ příště
- Loop zůstává formálně uzavřen (iterace 32); benchmark skóre se už nehýbe.
- **report-before.md proces:** agent-side náprava aplikovaná (NOTES – BEST.md nesahat, report jen do RESULT
  bloku); ověření效果 bude vidět v iterations/0045/report-before.md (musí se lišit od report.md). robust fix
  driver patch (snapshot před workerem, loop.mjs iterateWork) je připraven v evidenci – aplikace vyžaduje
  restart service → rozhodnutí drivera/uživatele.
- zbývá jen: (a) push zbývajících lokálních commitů (`efda7df` … `e5a8ca8`) a formální ukončení
  (`strata-loop stop czek-coaching`) – decision drivera/uživatele; (b) root-cause nového živého glitche,
  pokud driver najde jiný mód, deterministickým fixturem – další vzorkování transfer5/transfer6 nedoporučuji.
- Known-failure kontroly 239/258/284, fixtury clause13 + two-track a integrita evidence cache zůstávají
  trvale pokryté testy.

Neověřené na tomto PC: nic – grader i trasa modelu běží native na Linuxu (Electron headless);
testy vyžadující Windows se v repozitáři nejsou.
