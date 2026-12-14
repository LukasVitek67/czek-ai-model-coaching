# Měření pravidla v4 na presetu transfer (CZEK_COURSE_TRANSFER=1, iterace 14)

Preset transfer (prahy 600/900 v container prostoru, gutter 56 + scrollbar ≈ 71 px, cap 1180 px)
doposud měřil jen staré pravidlo (kola 4, 5, 97: 91, 130, 115). TASK.md cíl: „pokud už model
dosahuje 130, přidej čerstvou variantu a měř na ní“ – v4 pravidlo (viz
coaching-rules-transfer3.md) se měří i tady, aby se ověřilo mimo transfer3.

## Baseline bez coachingu (t=0.2)

| kolo | skóre | chyby |
|---|---|---|
| 4 (dřív) | 91 | width 9, layout 30 |
| 97 (dřív) | 115 | width 9, layout 6 |
| 134 | 97 | width 9, layout 24 |
| 135 | 111 | width 10, layout 9 |
| 136 | 130 | – |

Průměr **108,8**, perfect **1/5**. Opakovaný failure mode: `mainWidth` na všech skrytých
šířkách (model odvodí gutter ~31 px místo 71 px = 56 + scrollbar 15; např. 320→289 místo 249,
1235→1180 bez capu nebo 1204).

## Pravidlo v4 s coachingem (t=0.2, kola 137–144)

110, 130, 130, 130, 130, 130, 130, 130 → průměr **127,5**, perfect **7/8**.

- Žádná width chyba ve všech 8 kolách (baseline je měl ve 4/5 kol) – pravidla (1)–(2)
  (container inline size + viewport-based gutter) fungují i na tomhle presetu.
- Porážka 137 (110/130, layout 20): threshold-edge + span aritmetika – na viewportu 670 je
  container 599 < 600 (1 sloupec, featured = celá šířka), model ale použil viewport 670 ≥ 600;
  dále featureWidth/cardWidth off po všech skrytých šířkách.

## t=0.7 (kola 145–147)

121, 121, 130 → průměr 124,0 (baseline t=0.7 na transferu neměříme; na transfer3 bylo v4
8/8). Porážky 145/146 stejný failure mode: chybí middle 2-track stav na 671/672/970
(container 600/601/899 → 2 sloupce), model dá 1 sloupec – vyhodnotí breakpoints proti
viewportu nebo jinde než na hranách containeru.

## Návaznost pro pravidlo v5

Zbývající chyby v4 na transferu jsou výhradně layout/threshold-edge (hranová logika
container inline size: 670→599, 671→600, 970→899, 971→900); cardColor tady padl nikdy
(barvy model spolehlivě odečte z pozorování). Kandidát v5: věty o tom, že stav se volí
podle inline size kontejneru na každé hraně zvlášť (jeden pixel pod a přesně na prahu),
měřit na presetu s baseline < 130 (transfer: 108,8).