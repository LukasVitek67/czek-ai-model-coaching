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