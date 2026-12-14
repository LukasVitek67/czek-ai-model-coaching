# Coaching rules – transfer3 (versionované znění)

Pravidla se v kole předávají přes `node coach.mjs --coaching "<text>"`. Text je obecný
(žádná skrytá šířka, žádná hodnota z referenčního CSS); konkrétní čísla (71 px, 1000 px)
model odvozuje z veřejných pozorování.

## v1 (kola 99, 102, 104)

> Previous submission missed width and layout tests. General rules: (1) The two thresholds
> apply to the main container inline size, not the viewport. Container size = viewport width
> minus the fixed outer gutter, clamped by the content cap. Derive the gutter from the mobile
> sample and the cap from the desktop sample; test one pixel below and exactly at each
> threshold. (2) Size main with a min()/max-inline-size pair so it never exceeds the cap and
> keeps the gutter on both sides. (3) Set track count, gap and hero padding separately per
> breakpoint: one column below the first threshold (smaller gap and padding), two columns
> between the thresholds, three columns with the wider gap above the second. (4) A featured
> item spans two tracks only when three tracks exist; its measured width includes the
> internal grid gap.

Výsledek (t=0.2): 130, 99, 130 → 2/3 perfect, průměr 119,67. Porážka 102: `min(100% - 71px,
1000px)` místo `100vw - 71px` (31 width chyb, −15 px na každé šířce).

## v2 = v1 + pravidlo viewport vs. procenta (kola 105–111, iterace 10)

Přidán bod (2): gutter se počítá proti viewportu, ne proti procentům rodiče – scrollbar bere
~15 px a procenta z containing blocku se počítají bez scrollbaru, takže kontejner je o ~15 px
širší na každé šířce. Main width má být viewport-based délka typu `min(100vw - <gutter>px,
<cap>)`.

> Previous submission missed width and layout tests. General rules: (1) The two thresholds
> apply to the main container inline size, not the viewport. Container size = viewport width
> minus the fixed outer gutter, clamped by the content cap. Derive the gutter from the mobile
> sample and the cap from the desktop sample; test one pixel below and exactly at each
> threshold. (2) Measure the gutter against the viewport, not against percentages of the
> parent: a vertical scrollbar costs roughly 15 px, and percentage widths of a containing
> block are computed without the scrollbar, which makes the container about 15 px wider at
> every viewport. Build the main width from a viewport-based length such as min(100vw -
> <gutter>px, <cap>). (3) Set track count, gap and hero padding separately per breakpoint:
> one column below the first threshold (smaller gap and padding), two columns between the
> thresholds, three columns with the wider gap above the second. (4) A featured item spans
> two tracks only when three tracks exist; its measured width includes the internal grid
> gap.

Výsledek (t=0.2, kola 105–111): 130, 121, 130, 130, 130, 130, 130 → **6/7 perfect, průměr
128,71** (v1: 2/3, 119,67). Všech 7 kol použilo `min(100vw - 71px, 1000px)` a **0 width chyb
ve všech 7 kolách** (v1 porážka 102 měla 31 width chyb). Jediná porážka (106, 121/130) je
nový, jiný failure mode: chybí
2-track stav mezi prahy (layout-only chyby na 1035–1037), nikoliv scrollbar chyba.

## v4 = v2 + middle 2-track stav + minmax(0, 1fr) (kola 112–118, iterace 12)

Navíc k v2: (3) project mřížka musí obsahovat všechny tři column states jako samostatné kroky –
middle two-column stav se nesmí přeskočit ani zhrnout (cíl: porážka 106 z v2 a kolo 113 z v3);
(5) track sizes mají být `minmax(0, 1fr)` místo holého `1fr`, aby se položky zmenšily pod
min-content šířku (cíl: overflow z holého 1fr, kolo 113 z v3 – viz NOTES iterace 11).

> Previous submission missed width and layout tests. General rules: (1) The two thresholds
> apply to the main container inline size, not the viewport. Container size = viewport width
> minus the fixed outer gutter, clamped by the content cap. Derive the gutter from the mobile
> sample and the cap from the desktop sample; test one pixel below and exactly at each
> threshold. (2) Measure the gutter against the viewport, not against percentages of the
> parent: a vertical scrollbar costs roughly 15 px, and percentage widths of a containing
> block are computed without the scrollbar, which makes the container about 15 px wider at
> every viewport. Build the main width from a viewport-based length such as min(100vw -
> <gutter>px, <cap>). (3) Set track count, gap and hero padding separately per breakpoint:
> one column below the first threshold (smaller gap and padding), two columns between the
> thresholds, three columns with the wider gap above the second. The project grid must
> contain all three column states as separate steps - never skip the middle two-column state
> between the thresholds. (4) A featured item spans two tracks only when three tracks exist;
> its measured width includes the internal grid gap. (5) Size tracks with minmax(0, 1fr)
> instead of bare 1fr, so grid items can shrink below their min-content width; a bare 1fr
> lets long unbreakable content widen a track past the container and overflow the page.

Výsledek (t=0.2, kola 112–118): **130 ×7 → 7/7 perfect, průměr 130,00** (v2: 6/7, 128,71;
v1: 2/3, 119,67; baseline bez coachingu: 104). Všech 7 kol: `min(100vw - 71px, 1000px)`,
`minmax(0, 1fr)`, 0 chyb, finish=stop, attempts=1. Cílené failure modes (přeskočený middle
stav, holé 1fr → overflow) se neobjevily ani v jednom kole.

Stabilita (iterace 13): transfer3 t=0.7, kola 119–126 = **8/8 perfect (průměr 130,00)**; t=0.2
kola 127–129 = 3/3 → celkem v4: t=0.2 **10/10**, t=0.7 **8/8**, průměr 130,00 při obou teplotách.
Na lehčích fixturech (normal, transfer2, t=0.2) v4 coaching občas uškodí oproti baseline 130:
kolo 130 normal = 120 (cardColor 218,234,208 vs 224), kolo 133 transfer2 = 120 (chybí 2-track stav
na 799–801 + pageOverflow na 320). Transfer3 zůstává meritelný preset pro pravidla.

Poznámka k měření: kola 112–118 běží po opravě graderu na ozone headless (`--ozone-platform=
headless`, grade.cjs) – headless publicRows jsou bajtove identické s headed evidence pro všech
4 fixture variant a přegrádování best CSS dává stejná skóra (130/130), takže série je srovnatelná
s kolou 105–111 (headed).
## v5 = v4 + middle 2-track stav eksplicitně pro projektovou mřížku + zákaz horizontálního paddingu projects (iterace 15)

Cílené failure modes z kol 137/145/146 (preset transfer, v4):
- kolo 137 (t=0.2, 110/130): model dal `.projects { padding: 0 24px 48px }` → všech 20 width chyb
  o 48 px (2×24). Ve veřejných pozorováních ale cardWidth == mainWidth v řádku s jednou kartou
  (349 = 349 pri width 420), takže projects mřížka nemá horizontální odsazení.
- kola 145/146 (t=0.7, 121/130): middle 2-track stav model nasadil jen pro `.hero`, projektová
  mřížka přeskočila 1→3 sloupce (projectTracks errors na 671/672/970). Container queries samotné
  fungovaly (hrany 600/900 seděly) – chyběl střední stav přímo pro `.projects`.

Nové body oproti v4 (zbytek znění beze změny):
> (6) The middle two-column state belongs to the project grid itself: in the public samples
> projectTracks goes 1, then 2, then 3 as the container grows, and between the two thresholds
> the two project cards sit side by side. Declare that step explicitly for the project grid -
> giving the middle state only to the hero is not enough. (7) Do not add horizontal padding or
> margin to the project grid: in the one-card-per-row sample cardWidth equals mainWidth, so the
> grid spans the full inline size of the container.

Výsledek (preset transfer, CZEK_COURSE_TRANSFER=1):
- t=0.2, kola 148–151: **130 ×4 → 4/4 perfect, průměr 130,00** (v4 na transferu t=0.2: 7/8, průměr 127,5;
  baseline 108,8). Obě cílené chyby (padding projects, middle stav) se neobjevily ani v jednom kole.
- t=0.7, kola 152–154: **130 ×3 → 3/3 perfect, průměr 130,00** (v4 na transferu t=0.7: 121/121/130, průměr 124,0;
  2 ze 3 kol ztratilo middle stav projects).
- Všech 7 kol: finish=stop, attempts=1, 0 chyb, stejný hlášený model; CSS používá container queries
  na `main` se třemi stavy pro obě mřížky.

## Iterace 16 – potvrzení stability v5 (větší vzorek + regression check na transfer3)

Navazuje na open focus iterace 15 (zvětšit vzorek v5, ověřit regressi tam, kde v4 dávalo 130):
- **transfer t=0.2, kola 155–160 (dalších 6):** 130 ×6 → celkem **10/10 perfect, průměr 130,00**
  (kola 148–151 + 155–160).
- **transfer t=0.7, kola 161–167 (dalších 7):** 130 ×7 → celkem **10/10 perfect, průměr 130,00**
  (kola 152–154 + 161–167).
- **transfer3 t=0.2 regression check, kola 168–170 (3 kola):** 130 ×3 → v5 tu nic nepokazila
  (v4 tam mělo 18/18 perfect; baseline 130, přínos od šumu nelze oddělit, ale regrese také 0).
- Všech 16 nových kol: finish=stop, attempts=1, 0 chyb, stejný hlášený model.

Závěr: v5 drží 130/130 ve 20/20 kolech na transferu (t=0.2 i 0.7) – 7/7 z iterace 15 se potvrdilo
jako stabilita, ne štěstí; cílené failure modes (padding projects, middle stav) se neobjevily ani
jednou. Na transfer3 je v5 bezztrátová (3/3). Na normal/transfer2 (baseline 130) zůstává
neověřená – tam přínos od šumu nejde oddělit.

## Iterace 17 – v5 jako vestavěné výchozí pravidlo + regression check na normal/transfer2

Open focus iterace 16: „Adopt v5 jako výchozí coaching pravidlo (nahradit v4) a sledovat regressi na
normal/transfer2.“

Změna v `coach.mjs`: konstanta `COACH_RULES` s textem v5 (identickým s kolou 148–170) a přepínač
`--rules <název>` (nebo `CZEK_COACH_RULE`), který coaching zapne z vestavěného pravidla; `--coaching
<text>` zůstává pro ad-hoc texty. Round JSON zapisuje `settings.rules`. Znění je generické (žádné
skryté šířky, žádné hodnoty z referenčního CSS).

Regression check (baseline 130 na obou presetech; srovnání s v4 z iterace 13: normal průměr 125 z 2 kol,
transfer2 průměr 125 z 2 kol – přínos od šumu nelze oddělit, sleduje se jen regrese):

| preset | t | kola | skóre | perfect | průměr |
|---|---|---|---|---|---|
| normal | 0.2 | 171–174 | 120, 130, 130, 130 | 3/4 | 127,50 |
| normal | 0.7 | 179–181 | 119, 130, 130 | 2/3 | 126,33 |
| transfer2 | 0.2 | 175–178 | 130 ×4 | 4/4 | 130,00 |
| transfer2 | 0.7 | 182–184 | 130 ×3 | 3/3 | 130,00 |

- **transfer2: 7/7 perfect, průměr 130,00** – regrese 0 (v4 tam mělo 120 v jednom ze dvou kol).
- **normal: 5/7 perfect** (celkem průměr 127,0 vs v4 125) – dvě porážky, obě ve známých failure modes,
  které v5 (layout pravidlo) řešit nemá:
  - kolo 171 (t=0.2): cardColor rgb(218,234,208) vs rgb(218,234,224) – stejná barvová chyba jako kolo 130 (v4);
  - kolo 179 (t=0.7): projectTracks 2 místo 1 na malých šířkách (320–589) – model preskočil 1-sloupecový stav.
- Všech 14 kol: finish=stop, attempts=1, `rules=v5`.

Závěr: v5 se stává výchozím pravidlem smyčky; na lehčích presetech není horší než v4 (transfer2 jasně 130, normal o něco
v průměru výš), známé slabiny (cardColor na normal, občas chybějící 1-sloupecový stav při
t=0.7) zůstávají a kandidují na další pravidlo (v6) – ale měřit se budou jen tam, kde baseline < 130.

## Iterace 18 – pravidla v6 a v7 (barvy, container queries, odvod guttere)

Open focus iterace 17: „pravidlo v6 cílené na cardColor a na 1-sloupcový stav projektové mřížky“
(porážky 171/179 na normal presetu). Měření na normal/transfer2 nelze oddělit od šumu (baseline 130),
proto v6/v7 měříme na normal (kde failure modes vznikají) + regrese na transferu/transfer3.

- **v6 = v5 + (8) exact colors** (kopírovat pozorované rgb() hodnoty doslova – grader porovnává
  triplety; kolo 171 napsalo 218,234,208 místo pozorovaných 218,234,224), **(9) breakpointy jako
  container queries na inline size kontejneru** (nikdy viewport media queries), **(10) 1-sloupcový
  stav pod prvním prahem + featured v jednom traku ve 1/2-sloupcovém stavu**.
- **v7 = v6 + (11) gutter =šířka vzorku − mainWidth vzorku, ověřit vzorec proti všem vzorkům.**
  Cíl: porážky 190/195 z v6 (gutter 48 px místo 63 px → mainWidth +15 px na všech skrytých šířkách).

| preset | t | pravidlo | kola | skóre | perfect | průměr |
|---|---|---|---|---|---|---|
| transfer | 0.2 | v6 | 185–187 | 130 ×3 | 3/3 | 130,00 |
| normal | 0.2 | v6 | 188–192 | 130,130,91,130,130 | 4/5 | 122,20 |
| normal | 0.7 | v6 | 193–197 | 130,130,91,130,130 | 4/5 | 122,20 |
| normal | 0.2 | v7 | 198–201, 209–212 | 130 ×8 | 8/8 | 130,00 |
| normal | 0.7 | v7 | 202–205 | 130,130,130,73 | 3/4 | 121,75 |
| transfer | 0.2 | v7 | 206–208 | 130,77,130 | 2/3 | 112,33 |
| transfer3 | 0.2 | v7 | 213–215 | 130 ×3 | 3/3 | 130,00 |

- **Cílené failure modes v6/v7: 0×** – cardColor (v5: 1/7 na normal), chybějící 1-sloupcový stav
  (v5: 1/7), špatný gutter (v6: 2/10 na normal; v7: 0/18 – pravidlo (11) funguje, gutter 63/71 vždy správně).
- Zbylé 2 kolapsy v7 jsou glitchi modelu mimo cíl pravidel: kolo 205 = useklý začátek CSS (chybí
  selektor main → width pravidlo neplatí a @container nikam nematchuje), kolo 207 = container query
  cílí na samotný kontejner (`@container studio { main {…} }` – query matchuje jen potomky kontejneru).
- Srovnání na normal (jediný preset s měřitelnými porážkami): v5 5/7 perfect průměr 127,0;
  v6 8/10 průměr 122,2; **v7 11/12 perfect průměr 125,25** a ani jedna porážka cíleným mode.
- Doporučení: v7 jako výchozí pravidlo další iterace; glitche (useklý začátek, container query na
  sebe) sledovat, případně cílit pravidlem (12) „container query nesmí cílit kontejner samotný“.

## Iterace 19 – v7 jako vestavěné výchozí pravidlo + potvrzovací vzorek na normal

- **Změna v `coach.mjs`:** výchozí pravidlo je nyní `v7` (dřív bez coachingu, dokud se nepředá `--rules`/
  `CZEK_COACH_RULE`). `--coaching <text>` zůstává escape hatch (na příkazové řádce hasne vestavěné pravidlo),
  `--rules <název>` přepíná v5/v6/v7. Ověřeno dry-runem (default prompt obsahuje bod (11), `--rules v5` ne,
  `--coaching` má přednost) a smokem (131 → 145 round records).
- **Měření (preset normal, výchozí pravidlo bez přepínačů):** t=0.2 kola 216–222 = 130 ×7;
  t=0.7 kola 223–229 = 130 ×7 → **14/14 perfect, průměr 130,00**, všechny finish=stop, attempts=1,
  rules=v7 v round JSON, stejný model (requested=reported).
- Kontext: v7 mělo v iteraci 18 na normal 11/12 perfect (průměr 125,25) se 2 glitchi modelu mimo cíl
  pravidel (useklý začátek CSS, container query cílená na kontejner). 14/14 bez glitchi naznačuje, že
  glitchi byly vzácné (celkem 2/32 kol v7 na všech presetech), nikoli systémová chyba pravidla.
- BEST.md se auto-updatoval: normal best = 130/130, kolo 229 (remiza newer-wins).
- Otevřené: pravidlo (12) cílené na glitche (container query jen na potomky; validace/useklý začátek),
  fixture-variant coverage v smoke jedním příkazem, fallback graderu na timeout/signal.

## Iterace 20 – regrese vestavěného v7 na transfer/transfer3 (bez přepínačů)

- **Cíl:** ověřit, že změna defaultu na v7 (iterace 19, měřeno jen na normal) nic nepokazila na
  presetech transfer a transfer3, kde dosud běhalo v7 jen s přepínačem `--rules`.
- **Měření (vestavěné pravidlo, `CZEK_COURSE_TRANSFER=1/3`, žádný `--rules`):**
  - transfer: t=0.2 kola 230–233 = 130 ×4; t=0.7 kola 234–237 = 130 ×4 → **8/8 perfect, průměr 130,00**.
  - transfer3: t=0.2 kola 238–241 = 130/129/130/130; t=0.7 kola 242–244 = 130 ×3 → **6/7 perfect**.
  - jediná porážka: kolo 239 (t=0.2) 129/130, `pageOverflow` na 320 px (modelův overflow glitch,
    mimo cílené failure modes pravidla; srovnatelné s glitchi kol 205/207).
- **Souhrn:** 14/15 perfect, průměr 129,93; všechny finish=stop, attempts=1, rules=v7 v round JSON,
  stejný model (requested=reported). Cílené chyby (gutter, cardColor, 1-sloupcový stav, threshold edges) 0×.
- Srovnání: v5 mělo transfer 20/20; v7 s přepínačem 2/3 transfer + 3/3 transfer3 (iterace 18).
  Vestavěné v7 tedy regresi nezavádí – rozdíl 1 bod je v limitu šumu.
- Smoke OK (160 round records), grep diffu na klíče prázdný (jen `maxTokens`), commit 530fef6.
- Otevřené: pravidlo (12) cílené na glitche (container query jen na potomky; validace useklého začátku CSS),
  fixture-variant coverage v smoke jedním příkazem, fallback graderu na timeout/signal.

## Iterace 21 – statická validace CSS namísto pravidla (12)

Glitche z iterace 18 (kolo 205 useklý začátek CSS, kolo 207 `@container studio { main {} }`) řeší
tentokrát nicht prompt, ale deterministická validace odpoled: `cssvalidate.mjs` detekuje (a) `}`
dřív než první `{` nebo deklarace před prvním selektorem (useklý začátek) a (b) selektor `main`
uvnitř `@container` bloku (CQ platí jen pro potomky kontejneru). `coach.mjs` po vygenerování
validuje a při chybě regenerate odpoved od začátku (max 1 retry); round JSON zaznamenává
`settings.validationRetries`/`validationErrors`.

Měření (`node test/css-validation.js`): 2/2 známých glitchů zachyceno, 0 falešných poplachů na
159 raw submisí (jediné další flagy = známé neúspěšné kolo 96 s prázdnou odpovědí), 5/5 unit
kontrol. Sanity kola 245 (normal) a 246 (transfer3), t=0.2, pravidlo v7: obě 130/130,
validationRetries=0, finish=stop. Pravidlová verze (12) v COACH_RULES tedy není potřeba –
validátor zachytí oba glitche spolehlivěji než coachingová věta.

## Iterace 22 – fallback graderu na timeout/signal (nikoliv jen spawn error)

Poslední dlouhodobá hygiene položka z judge feedbacku. `grade.cjs` retryoval s headless flagem jen
při `result.error`; signal bez timeoutu (OOM kill, `error=null`) ale fallback nespustil – a `coach.mjs`
u mrtvého graderu retry neměl vůbec.

Změny:
- `grade.cjs`: podmínka fallbacku `result.error` → `result.error || result.signal`; timeout
  přepnitelný přes `CZEK_GRADER_TIMEOUT_MS` (default 25000).
- `coach.mjs`: helper `runGrader()` – jedno zopakování při `r.error || r.signal`, timeout
  `CZEK_GRADER_TIMEOUT_MS` (default 120000); používá ho `publicRows()` i `grade()`.
- Nový test `test/grader-fallback.js` (deterministický, fake electron přes
  `ELECTRON_OVERRIDE_DIST_PATH`): A) hang→timeout fallback, B) self-SIGKILL→signal fallback,
  C) coach `--dry-run` s fake, který zabije rodice SIGKILLem → runGrader retry.

Měření (Node 26.13.1, spawnSync probe: timeout = `{status:null, signal:'SIGTERM',
error:'ETIMEDOUT'}`, self-kill = `{status:null, signal:'SIGKILL', error:null}`):
- PŘED: A projela (exit 0, 2 volání, ~25 s – timeout na Node 26 nastavuje error); **B selhala
  (exit 1, 1 volání)**; **C selhala (exit 1, 1 volání, 0,2 s**; varianta hang: exit 1, 2 volání,
  50,2 s – grade.cjs vycerpá internal retry 2×25 s a coach retry nemá).
- PO: A/B/C všechna pass, celý test 1,0 s (timeouty sníženy přes env na 400/500 ms).

Ponaučení z testování: (1) stub Strata server musí běžet v samostatném procesu – `spawnSync`
blokuje event loop testu a `fetch(/models)` by nikdy nedostala odpověď (naměřeno: 180 s
deadlock, 0 volání). (2) stdout falešného electronu unika přes zděděné fd (stdio:'inherit') i po
zabití rodice – fake po kill nesmí vypsat `publicRows`, jinak by starý coach „uspěl" z výstupu,
který unikal přes fd (naměřeno: exit 0 při killparent bez `exit 1`).

Sanity: kolo 247 (normal) = **130/130**, finish=stop, attempts=1; evidence cache invalidated
změnou grade.cjs (fixtureHash) a znovu stažena. Smoke OK (163 round records), grep diffu na
klíče prázdný. Otevřené: cssvalidate.mjs jako součást smoke jedním příkazem, fixture-variant
coverage v smoke.

## Iterace 28 – pravidlo v9 (klauzole 13: stavové barvy mimo breakpoint query) + 10 fresh kol

- **Cíl (judge feedback iter. 27):** více vzorků napříč presety k potvrzení absence regrese a
  trvalého 0× pageOverflow; otestovat obecnou klauzoli pro známý barevný mód (bazní `.card.featured`
  barva mimo breakpoint query).
- **Root cause barevného módu (kolo 258, 120/130, featureColor fail na všech 10 šířkách):** model
  deklaroval `.card.featured { background }` jen uvnitř `@container (min-width: 980px)` (kde karta
  spanuje 2 traky), bazní rule bez barvy chyběla – na šířkách mimo query karta spadla na normální
  cardColor. Klauzole (13) je obecná: stav platný ve všech šířkách musí být na bazové rule mimo query.
- **v9 = v8 + (13)** (programově ověřeno, že prefix je bajtově v8). Od této iterace vestavěné
  výchozí pravidlo (přepínač `--rules`/`CZEK_COACH_RULE` zůstává).
- **Měření – 10 live kol s v9:** transfer3 t=0.2 (265–267): 130×3; transfer3 t=0.7 (268–269): 130×2;
  normal t=0.7 (270–272): 130×3; transfer t=0.2 (273–274): 130×2 → **10/10 perfect, průměr 130,00**,
  vše finish=stop, attempts=1, validationRetries=0, rules=v9.
- **Cílené módy 0×:** žádné `pageOverflow` (v8: 0/8), žádné `featureColor` (v8: 1/8); všech 10 submisí
  má `overflow-wrap` a bazní `.card.featured` background mimo query (kontrolní grep).
- **Upřímnost:** barevný mód v 10 kol neopakoval (je vzácný – 1/8 u v8), takže přínos klauzole (13)
  proti skutečné porážce není přímo doložen; doloženo je: v9 je nadmnožina v8, 10/10 perfect, 0 regrese.
- **Testy:** smoke OK (190 records, 186 clean, glitche 2/2, 0 FP, coverage 4/4: normal=272,
  transfer=274, transfer2=252, transfer3=269), known-failure round 239 129/130; smoke-negative 3/3.
