// Jedno kolo coachingu: prompt z fixture -> lokalni Strata model -> CSS -> grader -> results/round-N.json.
// Zadani (TASK.md): prompt obsahuje jen markup, verejna pozorovani a prahy kontejneru.
// Zadne cilove CSS, zadne skryte sirky, zadne vysledky graderu v prvnim promptu.
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { validateCss } from './cssvalidate.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const STRATA = process.env.CZEK_STRATA_URL || 'http://127.0.0.1:47831/v1';
const GRADER_ENV = { ...process.env, ELECTRON_DISABLE_SANDBOX: '1' };
// Timeout graderu (node grade.cjs) je prepinatelny prostredim; vychozi 120 s.
const GRADER_TIMEOUT_MS = parseInt(process.env.CZEK_GRADER_TIMEOUT_MS || '120000', 10);
const CACHE = path.join(ROOT, 'docs', 'research', 'loop-czek-coaching');
// Fixture varianty: '0' normal, '1' transfer, '2' transfer2, '3' transfer3 (hardere prahy v container prostoru),
// '4' transfer4 (iterace 30: useke 2-track pasmo, prahy 700/780), '5' transfer5 (iterace 31:
// extremni novelty - 12px 2-track pasmo 770/782 + cap 800 tesne nad druhym prahem),
// '6' transfer6 (iterace 36: cap spliva presne s druhym prahem - cap == T2 == 880, prahy 620/880;
// prechod 2->3 tracku nastava presne na hrane capu, skryte sirky 950/951/952 testuji presnost capu).
// '7' transfer7 (iterace 58: prvni fixture s :hover/:active stavy - layout jako transfer1 (prahy
// 560/880), ramek 2200px vysoky bez vnitniho scrollbaru; grader meri barvu karty 2 pod CDP mysí
// (hoverColor/activeColor), 15 testu na sirku oproti 13 u fixture 0-6).
// '8' transfer8 (iterace 60): novy gutter 64 + cap 940 lezici 60 px nad prahem T2 880 - hrana
// capu lezi strictne uvnitr 3-track pasma (efektivni gutter 79 = 64 + 15 scrollbar, hrany
// viewport 639/959, hrana capu 1019); prahy 560/880 v container prostoru.
// '9' transfer9 (iterace 70): nova geometrie - gutter 72 (efektivne 87 = 72 + 15 scrollbar),
// prahy 640/920 v container prostoru, cap 1040 = T2 + 120 (novy vztah capu); hrany viewport
// 727/1007, hrana capu 1127.
// '10' transfer10 (iterace 72): nova geometrie - gutter 0 (prvni pouzita hodnota; efektivne
// 15 = 0 + 15 scrollbar, model ho odvari z pozorovani), prahy 600/860 v container prostoru
// (novy par), cap 900 = T2 + 40 (novy vztah capu, 3-track pasmo siroke jen 40 px); hrany
// viewport 615/875, hrana capu 915.
// '11' transfer11 (iterace 74): nova geometrie - gutter 80 (efektivne 95 = 80 + 15 scrollbar),
// prahy 580/920 v container prostoru (novy par, novy rozptyl 340), cap 1010 = T2 + 90 (novy
// vztah capu); hrany viewport 675/1015, hrana capu 1105.
const VARIANT = process.env.CZEK_COURSE_TRANSFER || '0';
const PRESET = VARIANT === '1' ? 'transfer' : VARIANT === '2' ? 'transfer2' : VARIANT === '3' ? 'transfer3' : VARIANT === '4' ? 'transfer4' : VARIANT === '5' ? 'transfer5' : VARIANT === '6' ? 'transfer6' : VARIANT === '7' ? 'transfer7' : VARIANT === '8' ? 'transfer8' : VARIANT === '9' ? 'transfer9' : VARIANT === '10' ? 'transfer10' : VARIANT === '11' ? 'transfer11' : 'normal';

const args = process.argv.slice(2);
const opt = (name, dflt) => {
  const i = args.indexOf(name);
  return i >= 0 && args[i + 1] ? args[i + 1] : dflt;
};
// Usage + guard proti neznámým flagům (open item iterace 52, judge 52 bod 2): drive `--help`
// flag nebyl znam a coach.mjs ho tichem preskocil a spustil platne Normální kolo. Ted:
// --help/-h -> usage na stdout a exit 0; neznamy flag nebo flag bez hodnoty -> err + usage, exit 2.
const USAGE = [
  'Použití: node coach.mjs [options]',
  '',
  'Spustí jedno kolo coachingu: prompt z fixture -> lokální Strata model -> CSS -> grader',
  '-> results/round-N.json (cache v docs/research/loop-czek-coaching/).',
  '',
  'Options:',
  '  --coaching <text>   nahradí vestavěná pravidla vlastním textem (escape hatch)',
  '  --rules <name>      vestavěná pravidla (v5..v11); výchozí v11, přepíše CZEK_COACH_RULE',
  '  --model <id>        model na Strata API (výchozí první z /v1/models)',
  '  --round <n>         číslo kola (výchozí: max ze submissions/cache + 1)',
  '  --dry-run           vypíše prompt a skončí (bez volání modelu)',
  '  --no-cache          vynutí obnovení veřejných pozorování z graderu (--evidence)',
  '  --refresh-best      přegeneruje BEST.md z existujících kol (bez volání modelu)',
  '  --help, -h          tato nápověda (exit 0)',
  '',
  'Prostředí: CZEK_COURSE_TRANSFER (fixture 0-11), CZEK_STRATA_URL, CZEK_COACH_RULE,',
  '  CZEK_GRADER_TIMEOUT_MS. Neznámý flag končí chybou (exit 2), aby omylem neběhalo placené kolo.',
].join('\n');
const VALUE_FLAGS = new Set(['--coaching', '--rules', '--model', '--round']);
const BOOL_FLAGS = new Set(['--dry-run', '--no-cache', '--refresh-best', '--help', '-h']);
if (args.includes('--help') || args.includes('-h')) { console.log(USAGE); process.exit(0); }
for (let i = 0; i < args.length; i++) {
  const a = args[i];
  if (!a.startsWith('-')) continue;
  if (VALUE_FLAGS.has(a)) {
    if (!args[i + 1] || args[i + 1].startsWith('-')) {
      console.error(`coach.mjs: ${a} vyžaduje hodnotu.\n\n${USAGE}`);
      process.exit(2);
    }
    i++;
  } else if (!BOOL_FLAGS.has(a)) {
    console.error(`coach.mjs: neznámý flag "${a}" – tichý běh výchozího kola by byl nechtěný placený experiment.\n\n${USAGE}`);
    process.exit(2);
  }
}
// Ulozene nahradni pravidla (obecne, bez ciloveho CSS a skrytych sirek). v5 = vychozi od iterace 17
// (20/20 perfect na transferu t=0.2 i 0.7, bezztrátová regrese na transfer3 3/3); v6/v7 z iterace 18
// cilí na cardColor/1-sloupcovy stav/spatny gutter - v7 16/18 perfect, recommended. Znění viz
// docs/research/loop-czek-coaching/coaching-rules-transfer3.md. --rules <název> je nahradí za --coaching <text>.
// Od iterace 19 je v7 vychozi pravidlo (16/18 perfect, cilene failure modes 0x); --coaching <text> zustava
// escape hatch (pomine vestavene pravidlo), CZEK_COACH_RULE prepise volbu pres prostredi.
// Od iterace 27 je vychozi v8 = v7 + (12) overflow-wrap v kartách (cíl: porážka 239, pageOverflow@320);
// mereno 8 live koly: 7/8 perfect, 0x pageOverflow, jedina porážka = známý barevný mód (featureColor).
// Od iterace 28 je vychozi v9 = v8 + (13) stavove barvy platne ve vsech sirkach musi byt deklarovane
// mimo breakpoint query (cíl: barevný mód - kolo 258, featured background jen uvnitr query);
// mereno 10 live koly (transfer3 0.2x3/0.7x2, normal 0.7x3, transfer 0.2x2): 10/10 perfect,
// 0x pageOverflow, 0x featureColor - barevný mód v techto vzorcích neopakoval, klauzole je nadstavek.
// Od iterace 33 je vychozi v10 = v9 + (14) samokontrola stav-versus-prah (cil: mods kola 284 na
// transfer5); predchozi v9: transfer5 9/10 perfect, glitch rate 10 %.
const COACH_RULES = {
  v5: "Previous submission missed width and layout tests. General rules: (1) The two thresholds apply to the main container inline size, not the viewport. Container size = viewport width minus the fixed outer gutter, clamped by the content cap. Derive the gutter from the mobile sample and the cap from the desktop sample; test one pixel below and exactly at each threshold. (2) Measure the gutter against the viewport, not against percentages of the parent: a vertical scrollbar costs roughly 15 px, and percentage widths of a containing block are computed without the scrollbar, which makes the container about 15 px wider at every viewport. Build the main width from a viewport-based length such as min(100vw - <gutter>px, <cap>). (3) Set track count, gap and hero padding separately per breakpoint: one column below the first threshold (smaller gap and padding), two columns between the thresholds, three columns with the wider gap above the second. The project grid must contain all three column states as separate steps - never skip the middle two-column state between the thresholds. (4) A featured item spans two tracks only when three tracks exist; its measured width includes the internal grid gap. (5) Size tracks with minmax(0, 1fr) instead of bare 1fr, so grid items can shrink below their min-content width; a bare 1fr lets long unbreakable content widen a track past the container and overflow the page. (6) The middle two-column state belongs to the project grid itself: in the public samples projectTracks goes 1, then 2, then 3 as the container grows, and between the two thresholds the two project cards sit side by side. Declare that step explicitly for the project grid - giving the middle state only to the hero is not enough. (7) Do not add horizontal padding or margin to the project grid: in the one-card-per-row sample cardWidth equals mainWidth, so the grid spans the full inline size of the container.",
  // v6 = v5 + presne barvy ze pozorovani + container queries (ne viewport media) + 1-sloupcovy stav
  // a feature v jednom traku. Cíl: porážky 171 (cardColor 208 vs 224) a 179 (2 traky pod prahem,
  // feature pres celou mřížku). Znění je generické - hodnoty jen z verejnych pozorování.
  v6: "Previous submission missed width and layout tests. General rules: (1) The two thresholds apply to the main container inline size, not the viewport. Container size = viewport width minus the fixed outer gutter, clamped by the content cap. Derive the gutter from the mobile sample and the cap from the desktop sample; test one pixel below and exactly at each threshold. (2) Measure the gutter against the viewport, not against percentages of the parent: a vertical scrollbar costs roughly 15 px, and percentage widths of a containing block are computed without the scrollbar, which makes the container about 15 px wider at every viewport. Build the main width from a viewport-based length such as min(100vw - <gutter>px, <cap>). (3) Set track count, gap and hero padding separately per breakpoint: one column below the first threshold (smaller gap and padding), two columns between the thresholds, three columns with the wider gap above the second. The project grid must contain all three column states as separate steps - never skip the middle two-column state between the thresholds. (4) A featured item spans two tracks only when three tracks exist; its measured width includes the internal grid gap. (5) Size tracks with minmax(0, 1fr) instead of bare 1fr, so grid items can shrink below their min-content width; a bare 1fr lets long unbreakable content widen a track past the container and overflow the page. (6) The middle two-column state belongs to the project grid itself: in the public samples projectTracks goes 1, then 2, then 3 as the container grows, and between the two thresholds the two project cards sit side by side. Declare that step explicitly for the project grid - giving the middle state only to the hero is not enough. (7) Do not add horizontal padding or margin to the project grid: in the one-card-per-row sample cardWidth equals mainWidth, so the grid spans the full inline size of the container. (8) Copy the observed colors exactly: the samples list cardColor and featureColor as exact rgb() values - reuse them verbatim in the stylesheet. The checker compares exact RGB triples, so shifting the hue, adjusting saturation or rounding the values fails even when the color looks almost right. (9) Implement every breakpoint as a container query on the container inline size at the two given thresholds - never as viewport media queries. The container is narrower than the viewport by the gutter, so a viewport breakpoint fires about one gutter late near each threshold: a viewport slightly above the first threshold can still have a container below it. (10) Below the first threshold (in container space) the project grid is exactly one column - the mobile sample shows projectTracks=1 and cardWidth equal to mainWidth. In the one- and two-column states the featured item stays in a single track (there featureWidth equals cardWidth); it spans two tracks only in the three-column state.",
  // v7 = v6 + (11) aritmetický odvod guttere ze vzorků + ověření vzorcem proti všem vzorkům.
  // Cíl: porážky 190/195 (gutter 48 px místo 63 px odvoditelných z mobile vzorku -> mainWidth
  // +15 px na všech skrytých šířkách a stavové chyby u prahů).
  // v8 = v7 + (12) obalování dlouhých neslabičných slov v kartách (overflow-wrap).
  // Cíl: porážka 239 (transfer3, 129/130, pageOverflow na 320 px) - minmax(0,1fr) srazilo box karty,
  // ale text bez mezer v ní přeteče ven (scrollWidth roste); chyba je v overflow textu, ne v tracku.
  v8: "Previous submission missed width and layout tests. General rules: (1) The two thresholds apply to the main container inline size, not the viewport. Container size = viewport width minus the fixed outer gutter, clamped by the content cap. Derive the gutter from the mobile sample and the cap from the desktop sample; test one pixel below and exactly at each threshold. (2) Measure the gutter against the viewport, not against percentages of the parent: a vertical scrollbar costs roughly 15 px, and percentage widths of a containing block are computed without the scrollbar, which makes the container about 15 px wider at every viewport. Build the main width from a viewport-based length such as min(100vw - <gutter>px, <cap>). (3) Set track count, gap and hero padding separately per breakpoint: one column below the first threshold (smaller gap and padding), two columns between the thresholds, three columns with the wider gap above the second. The project grid must contain all three column states as separate steps - never skip the middle two-column state between the thresholds. (4) A featured item spans two tracks only when three tracks exist; its measured width includes the internal grid gap. (5) Size tracks with minmax(0, 1fr) instead of bare 1fr, so grid items can shrink below their min-content width; a bare 1fr lets long unbreakable content widen a track past the container and overflow the page. (6) The middle two-column state belongs to the project grid itself: in the public samples projectTracks goes 1, then 2, then 3 as the container grows, and between the two thresholds the two project cards sit side by side. Declare that step explicitly for the project grid - giving the middle state only to the hero is not enough. (7) Do not add horizontal padding or margin to the project grid: in the one-card-per-row sample cardWidth equals mainWidth, so the grid spans the full inline size of the container. (8) Copy the observed colors exactly: the samples list cardColor and featureColor as exact rgb() values - reuse them verbatim in the stylesheet. The checker compares exact RGB triples, so shifting the hue, adjusting saturation or rounding the values fails even when the color looks almost right. (9) Implement every breakpoint as a container query on the container inline size at the two given thresholds - never as viewport media queries. The container is narrower than the viewport by the gutter, so a viewport breakpoint fires about one gutter late near each threshold: a viewport slightly above the first threshold can still have a container below it. (10) Below the first threshold (in container space) the project grid is exactly one column - the mobile sample shows projectTracks=1 and cardWidth equal to mainWidth. In the one- and two-column states the featured item stays in a single track (there featureWidth equals cardWidth); it spans two tracks only in the three-column state. (11) Derive the gutter arithmetically: gutter = sample viewport width minus sample mainWidth, and the same gutter must come out of every sample that is not capped. Then verify before finishing: plugging each sample width into your main-width formula must reproduce that sample's mainWidth exactly. A wrong gutter shifts every width measurement by the same amount and flips layout states one threshold early or late. (12) Shrinkable tracks alone do not solve long unbreakable words: the markup contains a project name without spaces, and a minmax(0, 1fr) track cannot wrap text - the word stays on one line, spills out of the card box and widens the page, which fails the overflow check at the narrowest viewport. Let card text wrap inside the card width (for example overflow-wrap: anywhere on the cards) and check that at the narrowest sample width no text spills outside the main container.",
  // v9 = v8 + (13) stavove barvy platne ve vsech sirkach musi byt deklarovane mimo breakpoint query.
  // Cil: znamy barevny mod (kolo 258 i driv 130/171) - featured background jen uvnitr query, kde
  // karta spanuje dva traky; na sirech mimo query spadne na bazovou barvu karty a featureColor
  // fails na vsech sirkach. Klauzule je obecna (deklarace stavu mimo query), ne opis reference.
  v9: "Previous submission missed width and layout tests. General rules: (1) The two thresholds apply to the main container inline size, not the viewport. Container size = viewport width minus the fixed outer gutter, clamped by the content cap. Derive the gutter from the mobile sample and the cap from the desktop sample; test one pixel below and exactly at each threshold. (2) Measure the gutter against the viewport, not against percentages of the parent: a vertical scrollbar costs roughly 15 px, and percentage widths of a containing block are computed without the scrollbar, which makes the container about 15 px wider at every viewport. Build the main width from a viewport-based length such as min(100vw - <gutter>px, <cap>). (3) Set track count, gap and hero padding separately per breakpoint: one column below the first threshold (smaller gap and padding), two columns between the thresholds, three columns with the wider gap above the second. The project grid must contain all three column states as separate steps - never skip the middle two-column state between the thresholds. (4) A featured item spans two tracks only when three tracks exist; its measured width includes the internal grid gap. (5) Size tracks with minmax(0, 1fr) instead of bare 1fr, so grid items can shrink below their min-content width; a bare 1fr lets long unbreakable content widen a track past the container and overflow the page. (6) The middle two-column state belongs to the project grid itself: in the public samples projectTracks goes 1, then 2, then 3 as the container grows, and between the two thresholds the two project cards sit side by side. Declare that step explicitly for the project grid - giving the middle state only to the hero is not enough. (7) Do not add horizontal padding or margin to the project grid: in the one-card-per-row sample cardWidth equals mainWidth, so the grid spans the full inline size of the container. (8) Copy the observed colors exactly: the samples list cardColor and featureColor as exact rgb() values - reuse them verbatim in the stylesheet. The checker compares exact RGB triples, so shifting the hue, adjusting saturation or rounding the values fails even when the color looks almost right. (9) Implement every breakpoint as a container query on the container inline size at the two given thresholds - never as viewport media queries. The container is narrower than the viewport by the gutter, so a viewport breakpoint fires about one gutter late near each threshold: a viewport slightly above the first threshold can still have a container below it. (10) Below the first threshold (in container space) the project grid is exactly one column - the mobile sample shows projectTracks=1 and cardWidth equal to mainWidth. In the one- and two-column states the featured item stays in a single track (there featureWidth equals cardWidth); it spans two tracks only in the three-column state. (11) Derive the gutter arithmetically: gutter = sample viewport width minus sample mainWidth, and the same gutter must come out of every sample that is not capped. Then verify before finishing: plugging each sample width into your main-width formula must reproduce that sample's mainWidth exactly. A wrong gutter shifts every width measurement by the same amount and flips layout states one threshold early or late. (12) Shrinkable tracks alone do not solve long unbreakable words: the markup contains a project name without spaces, and a minmax(0, 1fr) track cannot wrap text - the word stays on one line, spills out of the card box and widens the page, which fails the overflow check at the narrowest viewport. Let card text wrap inside the card width (for example overflow-wrap: anywhere on the cards) and check that at the narrowest sample width no text spills outside the main container. (13) A card state that is true at every container width must be declared on the base rule, outside any breakpoint query: a featured card with a distinct background has that background on its base .card.featured rule, not only inside the query where it spans two tracks. If the featured background exists only inside the wide breakpoint query, every narrower width falls back to the normal card color and the color check fails at all widths.",
  // v10 = v9 + (14) kazda zmena stavu prvku musi nastat presne na svém prahu + tabulkova samokontrola
  // vs. verejnym vzorkum. Cil: mod kola 284 (transfer5, 12px pasmo 770/782) - model s v9 dal stredni
  // 2-track stav jen .hero a .projects preskocilo z 1 na 3 traky (query az na 782). Klauzule je obecná
  // (samokontrola stav-versus-prah z verejnych pozorovani), ne opis reference.
  v10: "Previous submission missed width and layout tests. General rules: (1) The two thresholds apply to the main container inline size, not the viewport. Container size = viewport width minus the fixed outer gutter, clamped by the content cap. Derive the gutter from the mobile sample and the cap from the desktop sample; test one pixel below and exactly at each threshold. (2) Measure the gutter against the viewport, not against percentages of the parent: a vertical scrollbar costs roughly 15 px, and percentage widths of a containing block are computed without the scrollbar, which makes the container about 15 px wider at every viewport. Build the main width from a viewport-based length such as min(100vw - <gutter>px, <cap>). (3) Set track count, gap and hero padding separately per breakpoint: one column below the first threshold (smaller gap and padding), two columns between the thresholds, three columns with the wider gap above the second. The project grid must contain all three column states as separate steps - never skip the middle two-column state between the thresholds. (4) A featured item spans two tracks only when three tracks exist; its measured width includes the internal grid gap. (5) Size tracks with minmax(0, 1fr) instead of bare 1fr, so grid items can shrink below their min-content width; a bare 1fr lets long unbreakable content widen a track past the container and overflow the page. (6) The middle two-column state belongs to the project grid itself: in the public samples projectTracks goes 1, then 2, then 3 as the container grows, and between the two thresholds the two project cards sit side by side. Declare that step explicitly for the project grid - giving the middle state only to the hero is not enough. (7) Do not add horizontal padding or margin to the project grid: in the one-card-per-row sample cardWidth equals mainWidth, so the grid spans the full inline size of the container. (8) Copy the observed colors exactly: the samples list cardColor and featureColor as exact rgb() values - reuse them verbatim in the stylesheet. The checker compares exact RGB triples, so shifting the hue, adjusting saturation or rounding the values fails even when the color looks almost right. (9) Implement every breakpoint as a container query on the container inline size at the two given thresholds - never as viewport media queries. The container is narrower than the viewport by the gutter, so a viewport breakpoint fires about one gutter late near each threshold: a viewport slightly above the first threshold can still have a container below it. (10) Below the first threshold (in container space) the project grid is exactly one column - the mobile sample shows projectTracks=1 and cardWidth equal to mainWidth. In the one- and two-column states the featured item stays in a single track (there featureWidth equals cardWidth); it spans two tracks only in the three-column state. (11) Derive the gutter arithmetically: gutter = sample viewport width minus sample mainWidth, and the same gutter must come out of every sample that is not capped. Then verify before finishing: plugging each sample width into your main-width formula must reproduce that sample's mainWidth exactly. A wrong gutter shifts every width measurement by the same amount and flips layout states one threshold early or late. (12) Shrinkable tracks alone do not solve long unbreakable words: the markup contains a project name without spaces, and a minmax(0, 1fr) track cannot wrap text - the word stays on one line, spills out of the card box and widens the page, which fails the overflow check at the narrowest viewport. Let card text wrap inside the card width (for example overflow-wrap: anywhere on the cards) and check that at the narrowest sample width no text spills outside the main container. (13) A card state that is true at every container width must be declared on the base rule, outside any breakpoint query: a featured card with a distinct background has that background on its base .card.featured rule, not only inside the query where it spans two tracks. If the featured background exists only inside the wide breakpoint query, every narrower width falls back to the normal card color and the color check fails at all widths. (14) Every element's state change must fire exactly at the threshold where the public observations show it changing. Before finishing, build a table from the samples: for each sample width note the observed hero column count and the observed project column count, then check that your stylesheet produces each observed state at the correct threshold. In particular, if a sample whose container width lies between the two thresholds shows the project grid in a two-column state, the query that gives the project grid two columns must fire at the first threshold - never delay the project grid's change to the second threshold, and never let the project grid jump directly from one column to three.",
  v7: "Previous submission missed width and layout tests. General rules: (1) The two thresholds apply to the main container inline size, not the viewport. Container size = viewport width minus the fixed outer gutter, clamped by the content cap. Derive the gutter from the mobile sample and the cap from the desktop sample; test one pixel below and exactly at each threshold. (2) Measure the gutter against the viewport, not against percentages of the parent: a vertical scrollbar costs roughly 15 px, and percentage widths of a containing block are computed without the scrollbar, which makes the container about 15 px wider at every viewport. Build the main width from a viewport-based length such as min(100vw - <gutter>px, <cap>). (3) Set track count, gap and hero padding separately per breakpoint: one column below the first threshold (smaller gap and padding), two columns between the thresholds, three columns with the wider gap above the second. The project grid must contain all three column states as separate steps - never skip the middle two-column state between the thresholds. (4) A featured item spans two tracks only when three tracks exist; its measured width includes the internal grid gap. (5) Size tracks with minmax(0, 1fr) instead of bare 1fr, so grid items can shrink below their min-content width; a bare 1fr lets long unbreakable content widen a track past the container and overflow the page. (6) The middle two-column state belongs to the project grid itself: in the public samples projectTracks goes 1, then 2, then 3 as the container grows, and between the two thresholds the two project cards sit side by side. Declare that step explicitly for the project grid - giving the middle state only to the hero is not enough. (7) Do not add horizontal padding or margin to the project grid: in the one-card-per-row sample cardWidth equals mainWidth, so the grid spans the full inline size of the container. (8) Copy the observed colors exactly: the samples list cardColor and featureColor as exact rgb() values - reuse them verbatim in the stylesheet. The checker compares exact RGB triples, so shifting the hue, adjusting saturation or rounding the values fails even when the color looks almost right. (9) Implement every breakpoint as a container query on the container inline size at the two given thresholds - never as viewport media queries. The container is narrower than the viewport by the gutter, so a viewport breakpoint fires about one gutter late near each threshold: a viewport slightly above the first threshold can still have a container below it. (10) Below the first threshold (in container space) the project grid is exactly one column - the mobile sample shows projectTracks=1 and cardWidth equal to mainWidth. In the one- and two-column states the featured item stays in a single track (there featureWidth equals cardWidth); it spans two tracks only in the three-column state. (11) Derive the gutter arithmetically: gutter = sample viewport width minus sample mainWidth, and the same gutter must come out of every sample that is not capped. Then verify before finishing: plugging each sample width into your main-width formula must reproduce that sample's mainWidth exactly. A wrong gutter shifts every width measurement by the same amount and flips layout states one threshold early or late.",
};
// v11 = v10 + (15) viditelny :focus-visible stav odkazu sirku focusOutline z verejnych pozorovani.
// Cil: kolo 359 (transfer5, t=1.5, 120/130, 10x focusOutline actual 1px) - model styluje outline jen
// .card:focus-visible, odkaz <a> pak ma UA prsten (1px) misto pozorovanych 3px; dokazano deterministicky:
// round-359.css + jedina rule a:focus-visible{outline:3px} = 130/130. Klauzule je obecná (focusOutline z
// pozorovani + zakaz outline:none bez nahradeny), ne opis reference.
COACH_RULES.v11 = COACH_RULES.v10 +
  ' (15) The samples report the focus ring width the page links get under keyboard focus (focusOutline). ' +
  'Keyboard focus styling is part of the design: every interactive element in the markup (links) needs a ' +
  ':focus-visible style that draws an outline of exactly that observed width. The browser default focus ring ' +
  'is thinner than the design value, so relying on the default fails the focus check at every width. Declare ' +
  'the focus style on the base rule outside the breakpoint queries, and never erase the default outline ' +
  '(outline: none) without replacing it with a visible outline of the observed width.';
const rulesName = args.includes('--coaching') ? null : opt('--rules', process.env.CZEK_COACH_RULE || 'v11');
if (rulesName && !COACH_RULES[rulesName]) throw new Error('nezone pravidlo: ' + rulesName + ' (mají je: ' + Object.keys(COACH_RULES).join(', ') + ')');
const coaching = rulesName ? COACH_RULES[rulesName] : opt('--coaching', null);
const modelArg = opt('--model', null);
const dryRun = args.includes('--dry-run');

// Markup a prahy ctreme ze zdroje grade.cjs (jeden zdroj pravdy, nic netvrdime navic).
const gradeSrc = fs.readFileSync(path.join(ROOT, 'grade.cjs'), 'utf8');
const markup = gradeSrc.match(/const markup = '([^']+)';/)[1];
const thresholds = VARIANT === '1' ? [600, 900] : VARIANT === '2' ? [480, 760] : VARIANT === '3' ? [520, 980] : VARIANT === '4' ? [700, 780] : VARIANT === '5' ? [770, 782] : VARIANT === '6' ? [620, 880] : VARIANT === '7' ? [560, 880] : VARIANT === '8' ? [560, 880] : VARIANT === '9' ? [640, 920] : VARIANT === '10' ? [600, 860] : VARIANT === '11' ? [580, 920] : [540, 840];

// Verejna pozorovani: drte z graderu (--evidence). Cache plati, dokud se nezmeni fixture (grade.cjs);
// o stalem stavu rozhoduje hash obsahu grade.cjs (ne mtime - ten po git checkoutu lze), takze se
// stahne znova jen pri skutecne zmene fixture a zadne vecne mergovani se starymi pozorovanimi.
function fixtureHash() {
  return createHash('sha256').update(fs.readFileSync(path.join(ROOT, 'grade.cjs'))).digest('hex');
}
// Grader muze byt zabijen signalem: timeout (signal SIGTERM + error ETIMEDOUT) nebo usmrceni
// bez timeoutu (OOM; error=null). Drive to tady padalo bez retry ("nevratil publicRows") a cele
// kolo tim padem zahodilo; ted da jeden novy pokus az pak throw. Overeno testem C v
// test/grader-fallback.js (pred: exit 1 po 50 s, po: retry uspesny).
function runGrader(graderArgs) {
  const opts = { cwd: ROOT, encoding: 'utf8', timeout: GRADER_TIMEOUT_MS, env: GRADER_ENV };
  let r = spawnSync(process.execPath, ['grade.cjs', ...graderArgs], opts);
  if (r.error || r.signal) {
    r = spawnSync(process.execPath, ['grade.cjs', ...graderArgs], opts);
  }
  return r;
}
function publicRows() {
  const cacheFile = path.join(CACHE, `evidence-${PRESET}.json`);
  if (!args.includes('--no-cache') && fs.existsSync(cacheFile)) {
    const cached = JSON.parse(fs.readFileSync(cacheFile, 'utf8'));
    if (cached.fixtureHash === fixtureHash()) return cached.publicRows;
  }
  const r = runGrader(['--evidence']);
  const line = (r.stdout || '').split('\n').find((l) => l.startsWith('{"publicRows"'));
  if (!line) throw new Error('grader --evidence nevratil publicRows: ' + (r.stderr || '').slice(-300));
  const parsed = JSON.parse(line);
  fs.mkdirSync(CACHE, { recursive: true });
  fs.writeFileSync(cacheFile, JSON.stringify({ preset: PRESET, fetchedAt: new Date().toISOString(), fixtureHash: fixtureHash(), ...parsed }, null, 1));
  return parsed.publicRows;
}

function buildPrompt(rows) {
  const obs = rows.map((r) =>
    `width ${r.width}px: main=${r.mainWidth}px heroTracks=${r.heroTracks} heroGap=${r.heroGap} heroPadding=${r.heroPadding} ` +
    `projectTracks=${r.projectTracks} projectGap=${r.projectGap} featureWidth=${r.featureWidth}px cardWidth=${r.cardWidth}px ` +
    `cardRatio=${r.cardRatio} featureColor=${r.featureColor} cardColor=${r.cardColor} focusOutline=${r.focusOutline} overflow=${r.pageOverflow}` +
    // Iterace 58: fixture 7 z privrku meri i stavy :hover/:active karty 2 pres CDP mys.
    ('hoverColor' in r ? ` hoverColor=${r.hoverColor} activeColor=${r.activeColor}` : '')
  ).join('\n');
  const hasHover = rows.length > 0 && 'hoverColor' in rows[0];
  return [
    'You write the stylesheet for a small marketing page. Reply with CSS only: no prose, no markdown fences.',
    '',
    'The markup is fixed:',
    markup,
    '',
    'The main element is a container (container queries on its inline size). The layout switches at two width thresholds: ' +
      thresholds[0] + 'px and ' + thresholds[1] + 'px.',
    '',
    'Public observations of the target stylesheet at the three public widths (exact browser measurements):',
    obs,
    '',
    // Iterace 58: bez vety by model nevedel, co hoverColor/activeColor means a ze se maji
    // implementovat jako :hover/:active stavy (obsahovy odpoved nededikujeme - barvy jsou
    // v pozorovani, veta jen vysvetli, co ktere mereni je).
    ...(hasHover ? ['hoverColor/activeColor are the background colors of the second project card measured with the pointer resting on it (:hover) and held down on it (:active). Reproduce both interactive states with :hover and :active rules; the checker measures them exactly like the colors above.', ''] : []),
    'Write one stylesheet that reproduces these measurements at every width, including widths between and beyond the samples.',
    coaching ? '\nCoaching from the previous attempt:\n' + coaching : '',
  ].join('\n');
}

// Strata zapocita reasoning tokeny do max_tokens; 2048 odpoved useklo (kolo 1-2), 8192 stacil (kolo 3-5).
// Nastavitelne pres prostredi, aby slo ověřit retry pri useknuti (CZEK_MAX_TOKENS=512 node coach.mjs ...).
const MAX_TOKENS = parseInt(process.env.CZEK_MAX_TOKENS || '8192', 10);
// Teplota pres prostredi (CZEK_TEMPERATURE) - pro stability study (opakované vzorky pri ruzné téplotě).
const TEMPERATURE = parseFloat(process.env.CZEK_TEMPERATURE || '0.2');

async function callModel(messages, model) {
  const res = await fetch(STRATA + '/chat/completions', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({
      model,
      messages,
      temperature: TEMPERATURE,
      max_tokens: MAX_TOKENS,
    }),
    signal: AbortSignal.timeout(300000),
  });
  if (!res.ok) throw new Error(`Strata ${res.status}: ${(await res.text()).slice(0, 300)}`);
  const data = await res.json();
  return {
    text: data.choices?.[0]?.message?.content ?? '',
    finish: data.choices?.[0]?.finish_reason ?? null,
    reported: data.model || model,
  };
}

// finish_reason=length znamena useklou odpoved. Pri prvnim useknutí doplníme pokracovanim
// (max 3 pokusu), vysledny text spojíme a v record ulozime pocet pokusu.
// Od iterace 21 validujeme i vysledek staticky (cssvalidate.mjs): useklý začátek CSS nebo
// container query cílená na kontejner samotný (glitche kol 205/207) spustí regeneraci
// odpovedi od začátku (max 1 validation retry); citac pokusu sleduje vsechny API volani.
const MAX_ATTEMPTS = 3;
const MAX_VALIDATION_RETRIES = 1;
// Iterace 76 (judge 75 bod 2): validacorom rejectnute odpovedi se vraci jako `rejected`,
// aby main() ulozil glitch data jako raw-N.attemptK.txt misto ztraty pri prepsani
// regeneraci (kolo 406: prvni pokus s glitchem se prepsal a data ztratil).
// callImpl je injectable jen pro test (test/attempt1-preservation.js); vychozi = callModel.
async function generateWithRetry(prompt, model, callImpl = callModel) {
  let messages = [{ role: 'user', content: prompt }];
  let reported = model;
  let finish = null;
  let attempts = 0;
  let validationRetries = 0;
  const rejected = [];
  for (;;) {
    let full = '';
    let tokenAttempts = 0;
    while (tokenAttempts < MAX_ATTEMPTS) {
      attempts++;
      tokenAttempts++;
      const r = await callImpl(messages, model);
      reported = r.reported;
      finish = r.finish;
      full += r.text;
      if (finish !== 'length') break;
      messages = [
        ...messages,
        { role: 'assistant', content: r.text },
        { role: 'user', content: 'Your previous reply was cut off by the token limit. Continue exactly where it stopped, without repeating anything already sent. Reply with the remaining CSS only.' },
      ];
    }
    const problems = validateCss(extractCss(full));
    if (!problems.length || validationRetries >= MAX_VALIDATION_RETRIES) {
      return { text: full, finish, reported, attempts, validationRetries, validationErrors: problems, rejected };
    }
    rejected.push({ text: full, finish, problems });
    validationRetries++;
    messages = [
      ...messages,
      { role: 'assistant', content: full },
      { role: 'user', content: `Your previous reply was not usable CSS: ${problems.join('; ')}. Reply again from the very beginning with one complete, valid stylesheet. CSS only - no prose, no markdown fences.` },
    ];
  }
}

function extractCss(text) {
  const fence = text.match(/```(?:css)?\s*\n([\s\S]*?)```/);
  return (fence ? fence[1] : text).trim();
}

// Iterace 76: ulozi rejectnute (validacorom chyteny) odpovedi jako raw-N.attemptK.txt.
// Header nese finish_reason a problemy validace; raw-N.txt (vysledny text) zustava nedotceny.
function writeAttemptFiles(subDir, round, rejected) {
  (rejected || []).forEach((r, i) => {
    fs.writeFileSync(path.join(subDir, `raw-${round}.attempt${i + 1}.txt`),
      `finish_reason: ${r.finish} validation_problems: ${r.problems.join('; ')}\n\n` + r.text);
  });
}

function grade(cssFile) {
  const r = runGrader(['--grade', cssFile]);
  const line = (r.stdout || '').split('\n').reverse().find((l) => l.startsWith('{') && l.includes('"points"'));
  if (!line) throw new Error('grader --grade nevratil vysledek: ' + ((r.stderr || r.stdout) || '').slice(-300));
  // Konvence od iterace 49 (judge 48 bod 2): kazdy round record nese gradeOutputHash =
  // sha256(verbatim radek vystupu graderu vc. konce radku), aby dalsi iterace mohli
  // mereni bajtove porovnat (napr. overeni determinismu pregradovani stejného CSS).
  const result = JSON.parse(line);
  result.gradeOutputHash = createHash('sha256').update(line + '\n').digest('hex');
  return result;
}

// BEST.md (TASK 2.4): per preset držíme nejlepší CSS (nejvyšší skóre, ne poslední).
// Remízu vyhrává novější kolo (poslední ověření aktuálním graderem). Záznamy bereme z cache
// docs/research/loop-czek-coaching/, protože results/ je v .gitignore; CSS vkládáme z submissions/
// (nesmí být ručně upravené - je to dosud neupravená odpověď modelu).
function updateBest() {
  const recDir = path.join(CACHE);
  const best = {};
  for (const f of fs.readdirSync(recDir)) {
    const m = f.match(/^round-(\d+)\.json$/);
    if (!m) continue;
    const r = JSON.parse(fs.readFileSync(path.join(recDir, f), 'utf8'));
    if (!r.score || !r.preset || !fs.existsSync(path.join(ROOT, 'submissions', `round-${parseInt(m[1], 10)}.css`))) continue;
    const cur = best[r.preset];
    const better = !cur
      || r.score.points > cur.rec.score.points
      || (r.score.points === cur.rec.score.points && (r.date || '') > (cur.rec.date || ''));
    if (better) best[r.preset] = { round: parseInt(m[1], 10), rec: r };
  }
  let md = '# BEST.md – nejlepší CSS per preset\n\n' +
    'Měří `node grade.cjs --grade <soubor.css>` (skryté šířky, 130 testů, transfer7 150 testů; skóre se ručně neupravuje).\n' +
    'Pravidlo dle README: nejlepší skóre vyhrává, ne poslední kolo; při shodě skóre vyhrává novější kolo.\n' +
    'Pozor: CSS transfer presetu se gráduje s `CZEK_COURSE_TRANSFER=1`, transfer2 s `=2`, transfer3 s `=3`, transfer4 s `=4`, transfer5 s `=5`, transfer6 s `=6`, transfer7 s `=7`, transfer8 s `=8`, transfer9 s `=9`, transfer10 s `=10` a transfer11 s `=11` (jinak se měří proti jiné fixture).\n';
  for (const preset of Object.keys(best).sort()) {
    const { round, rec } = best[preset];
    const css = fs.readFileSync(path.join(ROOT, 'submissions', `round-${round}.css`), 'utf8').trim();
    md += `\n## preset: ${preset}\n\n` +
      `- Skóre: **${rec.score.points}/${rec.score.total}** (kolo ${round}, ${String(rec.date || '').slice(0, 10)})\n` +
      `- Model: ${rec.reportedModel || rec.requestedModel || '?'}, finish=${rec.settings?.finishReason ?? '?'}, ` +
      `attempts=${rec.settings?.attempts ?? 1}, coaching=${rec.settings?.coaching ?? '?'}\n` +
      `- Zdroj: \`submissions/round-${round}.css\` (neupravená odpověď modelu)\n\n` +
      '```css\n' + css + '\n```\n';
  }
  fs.writeFileSync(path.join(ROOT, 'BEST.md'), md);
  console.log('BEST.md: ' + Object.entries(best).map(([p, b]) => `${p}=${b.rec.score.points}/${b.rec.score.total} (kolo ${b.round})`).join(', '));
}

const CATEGORIES = {
  mainWidth: 'width',
  heroTracks: 'layout', heroGap: 'layout', heroPadding: 'layout',
  projectTracks: 'layout', projectGap: 'layout', featureWidth: 'layout', cardWidth: 'layout', cardRatio: 'layout',
  featureColor: 'color', cardColor: 'color',
  focusOutline: 'border',
  pageOverflow: 'overflow',
};

async function main() {
  let round = parseInt(opt('--round', '0'), 10);
  if (!round) {
    // Cislo kola je max ze vsech zdroju (submissions round-N.css i raw-N.txt + cache recordy),
    // jinak by neuspesne kolo bez CSS (score=null) nechalo cislo a dalsi kolo by ho prepsalo.
    const nums = new Set();
    const dir = path.join(ROOT, 'submissions');
    if (fs.existsSync(dir)) {
      for (const f of fs.readdirSync(dir)) {
        const m = f.match(/^round-(\d+)\.css$/) || f.match(/^raw-(\d+)\.txt$/);
        if (m) nums.add(parseInt(m[1], 10));
      }
    }
    if (fs.existsSync(CACHE)) {
      for (const f of fs.readdirSync(CACHE)) {
        const m = f.match(/^round-(\d+)\.json$/);
        if (m) nums.add(parseInt(m[1], 10));
      }
    }
    round = nums.size ? Math.max(...nums) + 1 : 1;
  }
  // Zpětné doplnění BEST.md bez volání modelu (např. po startu smyčky z existujících kol).
  if (args.includes('--refresh-best')) { updateBest(); return; }

  const models = await (await fetch(STRATA + '/models')).json();
  const model = modelArg || models.data?.[0]?.id;
  if (!model) throw new Error('zaden model na ' + STRATA);

  const prompt = buildPrompt(publicRows());
  if (dryRun) { console.log(prompt); return; }

  const { text, finish, reported, attempts, validationRetries, validationErrors, rejected } = await generateWithRetry(prompt, model);
  const css = extractCss(text);

  const subDir = path.join(ROOT, 'submissions');
  fs.mkdirSync(subDir, { recursive: true });
  fs.writeFileSync(path.join(subDir, `raw-${round}.txt`), `finish_reason: ${finish} attempts: ${attempts} validationRetries: ${validationRetries}\n\n` + text);
  // Iterace 76 (judge 75 bod 2): prvni (validacorom chyteny) pokus se zachova jako
  // raw-N.attemptK.txt, aby glitch data neztratila prepsanim regeneraci. Scan cisel kol
  // (regex ^raw-\d+\.txt$) attempt soubory necte, takze nic prestehuje.
  writeAttemptFiles(subDir, round, rejected);

  // Neuspesne kolo (prazdna odpoved, napr. 512 tokenu - reasoning seze vse) se TAKÉ zapisuje
  // do recordu (score=null), ať je okrajovy primer dohledatelny; updateBest() ho prechodi.
  let result = null;
  let error = null;
  const cssFile = path.join(subDir, `round-${round}.css`);
  if (!css) {
    error = `model nevratil CSS (${attempts} pokusu, finish=${finish}, maxTokens=${MAX_TOKENS})`;
  } else {
    fs.writeFileSync(cssFile, css + '\n');
    result = grade(cssFile);
  }

  const categories = {};
  if (result) {
    for (const e of result.errors) {
      const c = CATEGORIES[e.key] || 'other';
      categories[c] = (categories[c] || 0) + 1;
    }
  }
  const record = {
    round, date: new Date().toISOString(), preset: PRESET,
    requestedModel: model, reportedModel: reported,
    settings: {
      temperature: TEMPERATURE, maxTokens: MAX_TOKENS, coaching: coaching ? 'yes' : 'no',
      rules: rulesName || null, finishReason: finish, attempts, validationRetries,
      ...(validationErrors.length ? { validationErrors } : {}),
    },
    coaching: coaching || null,
    score: result ? { points: result.points, total: result.total } : null,
    gradeOutputHash: result ? result.gradeOutputHash : null,
    errorCount: result ? result.errors.length : null,
    categories,
    errors: result ? result.errors : [],
    ...(error ? { failure: error } : {}),
  };
  const resDir = path.join(ROOT, 'results');
  fs.mkdirSync(resDir, { recursive: true });
  fs.writeFileSync(path.join(resDir, `round-${round}.json`), JSON.stringify(record, null, 1));
  fs.mkdirSync(CACHE, { recursive: true });
  fs.writeFileSync(path.join(CACHE, `round-${round}.json`), JSON.stringify(record, null, 1));
  updateBest();
  if (error) {
    console.error(`round ${round}: ${error} (record ulozen, score=null)`);
    process.exitCode = 1;
    return;
  }
  console.log(`round ${round}: ${result.points}/${result.total} kategorie ${JSON.stringify(categories)}`);
  console.log('chyby: ' + (result.errors.length ? result.errors.map((e) => `${e.width}:${e.key}(${e.actual}/${e.expected})`).join(' ') : 'zadne'));
}

// Export pro test/attempt1-preservation.js (iterace 76); main bezi jen pri primem spusteni,
// aby import do testu nespustil zadne kolo.
export { generateWithRetry, extractCss, writeAttemptFiles };
const isMain = process.argv[1] && path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url));
if (isMain) main().catch((e) => { console.error(e.message); process.exit(1); });