# Průběžná zpráva – smyčka czek-ai model coaching (iterace 49)

## Co se v této iteraci změnilo (iterace 49)
1. **Konvence `gradeOutputHash` v evidence-cache (judge 48, bod 2):**
   - `coach.mjs`: `grade()` počítá `gradeOutputHash = sha256(verbatim řádek výstupu grádu + "\n")`
     a ukládá ho do každého round recordu (cache + results). Konvence je forward-looking; první
     další live kolo pole end-to-end ověří (živá kola se dále generovat nebudou – judge 47 bod 3).
   - **Měření PERED:** 0 / 250 cache round záznamů mělo pole `gradeOutputHash`; evidence
     iterace 47 neobsahovala žádný hash výstupu grádu (jen fixtureHash).
   - **Determinismus:** 3× přegrádováno `submissions/round-334.css` → verbatim řádek
     `{"points":130,"total":130,"errors":[]}`, sha256(řádek+\n) = `6426ea60…031e` **3/3 bajtově
     identický** – tím SE REPLIKUJE hash citovaný v NOTES iterace 48, který judge 48 označil za
     neověřitelný (artifact iterace 47 hash nepožíral). Nyní je v evidenci i v testu.
   - **Backfill:** `round-334.json` (cache + results/) doplněn o `gradeOutputHash` z čerstvého
     přegrádování (provenance zaznamenaná v evidenci; deterministicky bajtově = původní měření).
   - **Měření PO:** `test/evidence-cache.js` rozšířen – baseline round-334 (formát + hodnota
     `6426ea60…`), formátový sweep všech round záznamů s polem, 3 unit kontroly; negative control
     (tampered hash → **exit 1**, 2× FAIL), restore → **exit 0**. Suite **6/6 exit 0**.
2. **Erratum iterace 48 (judge 48, bod 1):** claim „25 nezávislých přegrádování" vs. 17
   zaznamenaných runů. Commit `7911e85` byl rejectem zahozen a v repozitáři chybí
   (ověřeno: `git log --all | grep -c 7911e85` = 0 z 98 commitů; HEAD = `a4ab67a`), takže se
   k němu už nelze doplnit záznam – náprava je erratum v NOTES + evidenci. Ponaučení zapsáno:
   **žádné headline číslo bez odpovídajícího záznamu**. Částečná substance (determinismus) je
   iterací 49 nezávisle obnovena a zaznamenána (3/3 shodný hash).
3. **Suite po změně:** všech 6 core testů PASS – smoke (250 záznamů, coverage 7/7, known-fail
   239=129/130, 258=120/130, 284=121/130, fixtury 130/130, glitche 2/2, 0 FP), smoke-negative,
   grader-fallback, css-validation, evidence-cache (baseline OK), prompt-hygiene – 6/6 exit 0.
4. **Stav git:** commit `1869eb6` (4 soubory, +99/−2: coach.mjs, test/evidence-cache.js,
   round-334.json backfill, evidence `iteration-49-gradehash-convention.txt`) na
   `loop/czek-coaching`, strom čistý, 1 unpushed commit (push dělá driver; `a4ab67a` už driver
   megapushl). Žádné klíče v diffu (secret-scan čistý), docs/CHAT-LOG.md a docs/HANDOFF.md
   nedotčeny, větva neměněna, nic nesmazáno. NOTES smyčky 119 řádků (pod limitem 120, starší
   bloky zkomprimovány). Žádná změna pravidel ani benchmarku – **skóre se nemění** (loop
   formálně uzavřen od iterace 32, 130/130).

## Historie (předchozí iterace)
- **Iterace 48 (REJECTED, commit zahozen):** opakovatelnost grádu – determinismus doložen, ale
  headline „25 runů" bez záznamu (evidence měla 17) a neověřitelný hash → erratum v iteraci 49.
- **Iterace 47:** ověření živého pipeline po 15 refaktorech – kolo 334 (normal, v10, t=0.2) =
  130/130 perfect, stop/1 pokus/0 retry; suite 6/6 (55b34f2).
- **Iterace 46:** ověření nápravy report-before.md – 0045/report-before.md bajtově == 0044/report.md
  (sha 6550678a…) → agent-side pravidlo FUNKCNI; rescan 45 snapshotů: pokazené jen 0028/0037/0044
  (6,7 %), 0011 bez snapshotu (rejected); suite 6/6 (92a2bd8).
- **Iterace 45:** forensika report-before.md – root cause 3 pokazených snapshotů (worker přepsal
  loops BEST.md před judge snapshotem, loop.mjs:532/552), driver patch navržen v evidenci (e5a8ca8).
- **Iterace 44:** test/prompt-hygiene.js – check (d) tokeny výsledků graderu; clean 7/7 (0 FP),
  negative control 28 FAIL → exit 1, revert → exit 0, sada 12/12 (998ed58).
- **Iterace 43:** test `test/prompt-hygiene.js` (5→6 testů, cdaf3d8): 7 presetů --dry-run, skryté
  šířky, pozorovací řádky, žádné `{`/`}` stopy; negative control (320px) → exit 1.
- **Iterace 42:** test `test/evidence-cache.js` (4→5 testů): fixtureHash == sha256(grade.cjs),
  negative control tampered hash → exit 1.
- **Iterace 41/40:** `test/css-validation.js` a `test/grader-fallback.js` do core-tests.json.
- **Iterace 39/38:** grader + grader-fallback spustitelné v sandboxu s read-only /tmp
  (makeTempDir `.tmp-czek/`, TMPDIR pro dcery); publicRows 7 presetů bajtově identické.
- **Iterace 36–32:** fixture „6" transfer6 (cap == T2 == 880) 6/6 live perfect; fixture „5"
  transfer5 a pravidlo v10 (+14) → transfer5 32/32 perfect, LOOP formálně uzavřen (130/130).
- Dříve: v1–v10 pravidla (iterace 8–33), validátor CSS + retry (21), grader fallback (22–25),
  known-failure kontroly 239/258/284 + fixtury clause13/two-track v smoke (27–35), vestavba
  pravidel do coach.mjs (17, 19).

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
| 334 | normal, v10, t=0.2 (live ověření, iter 47) | v10 | 0.2 | 130/130 perfect, stop/1/0 retry |
| 45–46 | report-before forensika + ověření (bez změny měření) | v10 | – | root cause doložen; 0045/report-before == 0044/report bajtově; suite 6/6 |
| 48 | opakovatelnost grádu (REJECTED) | v10 | – | determinismus 0 rozptylu, ale „25 runů" bez záznamu → commit zahozen, erratum v 49 |
| **49 (tato iterace)** | **konvence gradeOutputHash (bez živých kol)** | **v10 (bez změny)** | **–** | **před: 0/250 recordů s hashem; po: konvence v coach.mjs + baseline `6426ea60…` v testu, determinismus 3/3 bajtově identický (replikuje citaci iter 48), negative tampered → exit 1, suite 6/6; skóre se nemění (uzavřeno 130/130)** |

## Commits
`1869eb6` (test(loop): gradeOutputHash convention for evidence cache – sha256 of verbatim grader
line in every round record) na `loop/czek-coaching` – lokální, push dělá driver (1 unpushed);
dříve `a4ab67a` (driver accepted), `55b34f2`, `92a2bd8`, `e5a8ca8`, `998ed58`, `cdaf3d8`, `2f5efbe`,
`ccd6e4c`, `9f7526a`, `2a0b641`, `dd90d2c`, `c50a2b8`, `425ba94`, `2e73e95`, `d7f823f`, `19b168b`,
`9e78449`, `efda7df`, `8e1ddcb`, `1230b69`, `ce94fa7`, `44d0ab9`, `ba47261`, `b4a0fbc`, `88abeae`,
`f4c40be`, `976daf2`, `83c6f0a`, `12acf90`, `82aff1d`, `594a7b5`, `ea41a70`, `74f1471`, `95d6456`,
`530fef6`, `d944bbf`, `47c6f8e`, `990c9e9`, `6bc3d6a`, `4f07565`, `d0f4aef`, `78885ea`, `6082a64`,
`430ade4`, `f77fa96`. Strom čistý.

## Co je OTVŘENÉ příště
- **Dále verificarční iterace nepřidávat (judge 48 bod 3): loop považovat za dokončený.** Zbývá
  jen formální uzavření: (a) push commitů na `loop/czek-coaching` a `strata-loop stop` / PR –
  rozhodnutí drivera/uživatele; (b) driver-side patch report-before.md (snapshot před worker turn
  v `iterateWork`, připraven v evidenci iterace 45) – vyžaduje restart service
  strata-loop@czek-coaching, mimo pravomoc smyčky (TASK §3); historické snapshoty 0028/0037/0044
  se samy neopraví.
- První případné budoucí live kolo automaticky ověří pole `gradeOutputHash` end-to-end (suite
  6/6 i known-failure kontroly 239/258/284, fixtury clause13/two-track a integrita evidence cache
  zůstávají trvale pokryté testy).

Neověřené na tomto PC: nic – grader i trasa modelu běží native na Linuxu (Electron headless);
testy vyžadující Windows se v repozitáři nejsou.
