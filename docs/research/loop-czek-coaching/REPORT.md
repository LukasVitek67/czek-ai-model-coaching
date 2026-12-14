# Průběžná zpráva – smyčka czek-ai model coaching (iterace 46)

## Co se v této iteraci změnilo (iterace 46)
1. **Ověření nápravy report-before.md (judge 45, next-focus bod 3):**
   - **PŘED:** v iteraci 45 byla sice aplikována agent-side náprava (report workeru jen do RESULT bloku,
     loops BEST.md nesahat), ale bez důkazu, že funguje; pokazené snapshoty 3/44 (0028/0037/0044) měly
     pouze inferovanou příčinu.
   - **PO – verification target:** `iterations/0045/report-before.md` sha256 = `6550678a9a9dec83…` (89 ř.),
     `iterations/0044/report.md` sha256 = `6550678a9a9dec83…` (89 ř.) → **bajtově identické**;
     `iterations/0045/report.md` = `b49a3c1a6d50d050…` (95 ř.) → od snapshotu liší. První diff řádek:
     „(iterace 44)“ vs „(iterace 45)“. Worker iterace 45 nepřepsal loops BEST.md → driver snapshotoval
     skutečný pre-iteration stav. **Agent-side pravidlo FUNKCNI.**
   - loops BEST.md po acceptu = `b49a3c1a6d50d050…` == report iterace 45 (driver ji refreshoval sám).
2. **Rescan všech 45 iteration adresářů (sha256, verbatim tabulka v evidenci):**
   - pokazené snapshoty: stále jen **3/45 (0028/0037/0044) = 6,7 %**; po normalizaci trailing newline
     (`sed '$a\'`) je before==report pro všechny tři doloženo (report.md končí `0a`, before ne);
     **žádný nový pokazený snapshot** od zavedení pravidla (iterace 45 je první pod pravidlem a je čistá).
   - 0012: before == report iterace 0010 (`fe65a94b…`) – korektní (0011 была rejected, takže opravdový
     pre-state je poslední accepted report); 0011: žádný snapshot (odmítnuta před judge) – očekáváno.
   - Historické snapshoty 28/37/44 se samy nevyhojí; robustní řešení je jen driver patch (snapshot před
     workerem v iterateWork) – viz bod 4.
3. **Sanity suite po změně:** všech 6 core testů PASS (smoke, smoke-negative, grader-fallback,
   css-validation, evidence-cache, prompt-hygiene) – 6/6 exit 0. Žádný skript nebyl změněn, jen dokumentace.
4. **Měření před → po:** PŘED – 3/44 snapshotů pokázáno, náprava neověřena; PO – náprava doložena
   (bajtová shoda 0045-before == 0044-report, rescan tabulka + newline forensike), evidence
   `docs/research/loop-czek-coaching/iteration-46-report-before-verification.txt` (commit `92a2bd8`),
   NOTES smyčky 119 řádků (pod limitem 120), suite 6/6. Žádná změna pravidel, benchmarku ani skriptů –
   **skóre se nemění** (loop formálně uzavřen od iterace 32, 130/130).
5. **Stav worktree:** commit `92a2bd8` (`docs(loop): verify report-before.md fix – iter 45 snapshot
   byte-identical to iter 44 report`) na `loop/czek-coaching`, strom čistý; push dělá driver. Žádné klíče
   v diffu (grep kontrola), nic z docs/CHAT-LOG.md / docs/HANDOFF.md sahat, větva neměněna.

## Historie (předchozí iterace)
- **Iterace 45:** forensika report-before.md – root cause 3 pokazených snapshotů (worker přepsal loops
  BEST.md před judge snapshotem, loop.mjs:532/552), agent-side pravidlo v NOTES, driver patch navržen
  v evidenci (e5a8ca8).
- **Iterace 44:** test/prompt-hygiene.js – check (d) tokeny výsledků graderu; clean 7/7 (0 FP),
  negative control 28 FAIL → exit 1, revert → exit 0, sada 12/12 (commit 998ed58).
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
| 45 | report-before forensika (bez změny pravidel/měření) | v10 | – | root cause 3 pokazených snapshotů doložen, agent-side pravidlo v NOTES |
| **46 (tato iterace)** | **ověření nápravy report-before (bez změny pravidel/měření)** | **v10 (beze změny)** | – | **před: 3/44 snapshotů pokázáno, náprava neověřena; po: 0045/report-before.md bajtově == 0044/report.md (6550678a…, 89 ř.) ≠ 0045/report.md (b49a3c1a…, 95 ř.) → pravidlo FUNKCNI; rescan 45 snapshotů: pokazené jen 0028/0037/0044 (6,7 %), 0012 korektní (before==0010), 0011 bez snapshotu (rejected); suite 6/6 PASS; skóre se nemění** |

## Commits
`92a2bd8` (docs(loop): verify report-before.md fix – iter 45 snapshot byte-identical to iter 44 report) na
`loop/czek-coaching` – lokální, push dělá driver; dříve `e5a8ca8`, `998ed58`, `cdaf3d8`, `2f5efbe`, `ccd6e4c`,
`9f7526a`, `2a0b641`, `dd90d2c`, `c50a2b8`, `425ba94`, `2e73e95`, `d7f823f`, `19b168b`, `9e78449`, `efda7df`,
`8e1ddcb`, `1230b69`, `ce94fa7`, `44d0ab9`, `ba47261`, `b4a0fbc`, `88abeae`, `f4c40be`, `976daf2`,
`83c6f0a`, `12acf90`, `82aff1d`, `594a7b5`, `ea41a70`, `74f1471` (accepted, na origin přes `22d70f5`),
`95d6456`, `530fef6`, `d944bbf`, `47c6f8e`, `990c9e9`, `6bc3d6a`, `4f07565`, `d0f4aef`, `78885ea`,
`6082a64`, `430ade4`, `f77fa96`. Strom čistý.

## Co je OTVŘENÉ příště
- Loop zůstává formálně uzavřen (iterace 32); benchmark skóre se už nehýbe.
- **Driver-side patch report-before.md:** snapshot před worker turn v `iterateWork` (mimo workerovo
  chování) je připraven v evidenci iterace 45; aplikace vyžaduje restart service
  strata-loop@czek-coaching → rozhodnutí drivera/uživatele (TASK §3: engine/appku nerestartovat).
  Historické snapshoty 0028/0037/0044 se samy neopraví.
- zbývá jen: (a) push zbývajících lokálních commitů (`efda7df` … `92a2bd8`) a formální ukončení
  (`strata-loop stop czek-coaching`) – decision drivera/uživatele; (b) root-cause nového živého glitche,
  pokud driver najde jiný mód, deterministickým fixturem – další vzorkování transfer5/transfer6
  nedoporučuji (potvrzeno judgeem 42–45).
- Known-failure kontroly 239/258/284, fixtury clause13 + two-track a integrita evidence cache zůstávají
  trvale pokryté testy (6/6 PASS i v této iteraci).

Neověřené na tomto PC: nic – grader i trasa modelu běží native na Linuxu (Electron headless);
testy vyžadující Windows se v repozitáři nejsou.
