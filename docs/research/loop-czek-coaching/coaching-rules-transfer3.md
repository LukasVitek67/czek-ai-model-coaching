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
