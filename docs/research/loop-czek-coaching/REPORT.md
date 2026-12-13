# Průběžná zpráva – smyčka czek-ai model coaching (iterace 2)

## Co se v této iteraci změnilo
1. **Coaching kolo na transfer presetu (hlavní krok):** do `coach.mjs` byla passována obecná coaching pravidla odvozená z chyb kola 4 (bez cílového CSS a bez skrytých šířek): (a) prahy 600/900 platí pro *inline size kontejneru* `main` (viewport minus scrollbar minus gutter), takže se mají použít container queries s hodnotami prahů přímo, ne převeené na viewport media queries; (b) gutter odvodit z pozorování (`gutter = (viewport − main − scrollbar)/2`) a ověřit konstantu `viewport − main` napříč všemi řádky, včetně capu šířky `main` při nejširším pozorování (1330 → main 1180); (c) na hranici breakpointu přepnou všechny hodnoty (tracks, gaps, paddings, feature/card widths) naráz, žádná nesmí zpozdit.
2. **Výsledek: transfer preset 91/130 → 130/130** (kolo 5, `finish_reason: stop`, 0 chyb, teplota 0.2, max_tokens 8192, model `qwen4-35b-a3b-ud-iq4_xs`). Pravidlo je obecné (jen o vztazích šířek a hranicích), nic z referenčního CSS neopsalo.

## Čísla před → po (130 testů, skryté šířky, grader v Chromium)
| kolo | preset | coaching | max_tokens | skóre |
|---|---|---|---|---|
| 1 | normal | ne | 2048 | 53/130 (useklý CSS) |
| 2 | normal | ano | 2048 | 68/130 (useklý CSS) |
| 3 | normal | ne | 8192 | **130/130** – baseline bez coachingu |
| 4 | transfer | ne | 8192 | 91/130 |
| 5 | transfer | ano (obecná pravidla) | 8192 | **130/130** – finish=stop, 0 chyb |

Regrese nevznikla (130 je maximum); dle README zůstává nejlepší CSS v `BEST.md`.

## Commit
`96b6781` na `loop/czek-coaching` (feat: coaching round na transfer presetu – 91/130 → 130/130). Commituje `submissions/round-5.css`, `submissions/raw-5.txt` a cache `docs/research/loop-czek-coaching/round-5.json`. Žádné klíče se v repozitáři neobjevily (grep kontrola prázdná; smyčka používá jen lokální Strata). Skripty byly neměněny, proto smoke test opakovat není potřeba (naposledy prošel v iteraci 1).

## Co je otevřené příště
- **Zhustit smyčku:** v `coach.mjs` zacházet s `finish_reason=length` jako s chybou k opakování (doplnění retry smyčky) a čerstvit evidence cache místo věčného mergování.
- Zopakovat měření na **normal presetu s coachingem** po opráve (round 3 je reference 130/130; regresi zahodit dle README).
- Volitelně: ověřit chování při dále rostoucím počtu tokenů / přidat další fixture.

Neověřené na tomto PC: nic – grader i trasa modelu beží native na Linuxu (Electron headless); testy vyžadující Windows se v repozitáři nejsou.
