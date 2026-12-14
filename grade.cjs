'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

let reference = `
  @layer reset, structure, detail;
  @layer reset { * { box-sizing: border-box } body { margin: 0 } }
  @layer structure {
    main { width: min(1120px, calc(100% - 48px)); margin-inline: auto; container: work / inline-size }
    .hero { display: grid; grid-template-columns: 2fr 1fr; gap: 24px; align-items: end; padding-block: 48px }
    .projects { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 24px }
    .card { aspect-ratio: 4 / 3; min-width: 0; overflow-wrap: anywhere }
    @container work (width < 840px) { .projects { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 16px } }
    @container work (width < 540px) { .projects, .hero { grid-template-columns: 1fr } .hero { padding-block: 24px; gap: 12px } }
  }
  @layer detail {
    .card { background: rgb(218, 234, 224); padding: 18px }
    .card.featured { background: rgb(255, 222, 155) }
    @container work (width >= 840px) { .featured { grid-column: span 2 } }
    a:focus-visible { outline: 3px solid rgb(0, 76, 110); outline-offset: 4px }
    .card { transition: transform 160ms ease }
    @media (prefers-reduced-motion: reduce) { .card { transition-duration: 0s } }
  }`;
const markup = '<main><header class="hero"><h1>Northline Studio</h1><a href="#work">Explore projects</a></header><section id="work" class="projects"><article class="card featured">Systems</article><article class="card">Product</article><article class="card">Fieldwork</article><article class="card">ExtraordinarilyLongUnbrokenProjectNameForOverflow</article></section></main>';
let codexReconstruction = `
  *, ::before, ::after { box-sizing: border-box }
  body { margin: 0 }
  main { inline-size: calc(100% - 48px); max-inline-size: 1120px; margin: auto; container-type: inline-size }
  .hero { display: grid; grid-template-columns: minmax(0, 2fr) minmax(0, 1fr); align-items: end; gap: 24px; padding: 48px 0 }
  .projects { display: grid; gap: 16px; grid-template-columns: minmax(0, 1fr) }
  .card { aspect-ratio: 4 / 3; min-inline-size: 0; overflow-wrap: anywhere; padding: 18px; background: #daeae0 }
  .featured { background: #ffde9b }
  a:focus-visible { outline: solid 3px #004c6e; outline-offset: 4px }
  @container (inline-size < 540px) { .hero { grid-template-columns: minmax(0, 1fr); padding: 24px 0; gap: 12px } }
  @container (inline-size >= 540px) { .projects { grid-template-columns: repeat(2, minmax(0, 1fr)) } }
  @container (inline-size >= 840px) { .projects { grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 24px } .featured { grid-column-end: span 2 } }
`;
// Pět fixture: '0' normal, '1' transfer (jiné prahy/gutter/cap/barvy), '2' transfer2, '3' transfer3 –
// hardere varianta (prahy 520/980 leží v container prostoru na hranách, které model musí spočítat
// jako viewport - gutter; skryté šířky pokrývají obě hrany obou prahů i hranu capu).
// '4' transfer4 (iterace 30): úzké 2-track pásmo - prahy 700/780 v container prostoru; reálný
// gutter je 71 px (56 + 15 scrollbar), takže hrany prahů leží ve viewport 771/851 a capu v 1151;
// skryté šířky hustě střídnou obě hrany obou prahů i hranu capu.
// '5' transfer5 (iterace 31): extrémní novelty - velmi úzké 12px 2-track pásmo (prahy 770/782 v
// container prostoru; gutter 56+15=71, tedy hrany ve viewport 841/853) a cap 800 ležící teprve
// 18 px nad druhým prahem (hrana capu ve viewport 871). Skryté šířky střídnou obě hrany pásma,
// hranu capu a obsahují i 320/1440; veřejné vzorky [790, 845, 1300] ukazují všech 3 stavů.
// '6' transfer6 (iterace 36): cap SPLÝVÁ přesně s druhým prahem (cap == T2 == 880 v container
// prostoru, prahy 620/880; gutter 56+15=71). Přechod 2→3 tracků tak nastává přesně na hraně capu:
// viewport 950 (container 879) jsou stále 2 traky, 951 (container 880 = cap = T2) už 3 traky a
// dál cap. Skryté šířky střídnou hrany T1 (690/691/692) i hranu capu (950/951/952) a pokrývají
// cap oblast (990/1200/1440); veřejné vzorky [420, 800, 1300] ukazují všech 3 stavů a desktop
// vzorek leží přesně na capu (mainWidth 880 = cap), aby cap šel z pozorování odvodit.
const variant = process.env.CZEK_COURSE_TRANSFER || '0';
const transfer = variant === '1';
// '7' transfer7 (iterace 58): prvni fixture s :hover/:active stavy - layout jako transfer1
// (prahy 560/880 v container prostoru, cap 1040, gutter 56). Ramek je vysoky 2200px, aby
// CDP mys trefila kartu 2 (vychozi 150px by merovany element schovala) a obsah
// 1-sloupcoveho pasma (~1850 px) dale nepretekl - bez vnitniho scrollbaru je mainWidth
// = viewport - 56 presne, bez +15 px. Reference i codex
// rekonstrukce obsahuji .card:hover/.card:active barvy; grader je meri pres CDP
// Input.dispatchMouseEvent (capability z iterace 55): 15 testu na sirku (13 + hoverColor
// + activeColor), oproti 13 u fixture 0-6.
// '8' transfer8 (iterace 60): novy gutter 64 (dotud pouzity 40/48/56) + cap 940 lezici 60 px nad
// prahem T2 880 v container prostoru - hrana capu tak lezi STRICTNE uvnitr 3-track pasma,
// na rozdil od fixture 6 (cap == T2) i fixture 5 (12px pasmo). Prah 560/880 v container
// prostoru; ramek ma height 0 => vertikalni scrollbar (+15 px), efektivni gutter 64+15=79
// (overeno z evidence: main 341 pri viewport 420). Hrany prahu tak lezi ve viewport 639/959
// a hrana capu v 1019. Skryte sirky stridaji hrany T1 (638/639/640), hrany T2 (958/959/960),
// hrany capu (1018/1019) a obsahuji 320/1440. Viditelne vzorky [420, 800, 1300] ukazuji
// vsech 3 stavu a desktop vzorek lezi presne na capu (mainWidth 940 = cap), aby slo cap
// odvodit z pozorovani.
// '9' transfer9 (iterace 70): nova geometrie - gutter 72 (dalsi novy; dotud 40/48/56/64) +
// ramek height 0 => vertikalni scrollbar (+15 px), effective gutter 87. Prah 640/920 v
// container prostoru (2-track pasmo 280 px), cap 1040 lezici 120 px nad prahem T2 - novy
// vztah capu (dotud 0/+18/+60, tj. cap == T2, T2+18, T2+60). Hrany prahu tak lezi ve
// viewport 727/1007 a hrana capu v 1127. Skryte sirky stridaji hrany T1 (726/727/728),
// hrany T2 (1006/1007/1008), hrany capu (1126/1127) a obsahuji 320/1440. Viditelne
// vzorky [420, 860, 1300] ukazuji vsech 3 stavu; desktop vzorek 1300 ma mainWidth 1040
// = cap (container 1213 > cap), aby slo cap odvodit z pozorovani.
// '10' transfer10 (iterace 72): nova geometrie - gutter 0 (prvni pouzita hodnota; dotud
// 40/48/56/64/72) + ramek height 0 => vertikalni scrollbar (+15 px), takze EFFECTIVNI gutter
// je 15 i pri deklarovane 0 - odvodit ho musi model z pozorovani (mainWidth = viewport - 15),
// ne z markupu. Prah 600/860 v container prostoru (novy par), cap 900 = T2 + 40 (novy vztah
// capu; 3-track pasmo meri jen 40 px). Hrany prahu tak lezi ve viewport 615/875 a hrana capu
// v 915. Skryte sirky stridaji hrany T1 (614/615/616), hrany T2 (874/875/876), hrany capu
// (914/915) a obsahuji 320/1440. Viditelne vzorky [420, 700, 1300] ukazuji vsech 3 stavu;
// desktop vzorek 1300 ma mainWidth 900 = cap, aby slo cap odvodit z pozorovani.
// '11' transfer11 (iterace 74): nova geometrie - gutter 80 (dalsi novy; dotud 0/40/48/56/64/72) +
// ramek height 0 => vertikalni scrollbar (+15 px), effective gutter 95. Prah 580/920 v
// container prostoru (novy par a novy rozptyl 340; dotud 12/80/260/280/300/320/460), cap 1010
// = T2 + 90 (novy vztah capu; dotud 0/+18/+20/+40/+60/+120/+160/+280/+300). Hrany prahu tak
// lezi ve viewport 675/1015 a hrana capu v 1105. Skryte sirky stridaji hrany T1 (674/675/676),
// hrany T2 (1014/1015/1016), hrany capu (1104/1105) a obsahuji 320/1440. Viditelne vzorky
// [420, 760, 1300] ukazuji vsech 3 stavu; desktop vzorek 1300 ma mainWidth 1010 = cap, aby
// slo cap odvodit z pozorovani.
const thresholds = variant === '1' ? [600, 900] : variant === '2' ? [480, 760] : variant === '3' ? [520, 980] : variant === '4' ? [700, 780] : variant === '5' ? [770, 782] : variant === '6' ? [620, 880] : variant === '7' ? [560, 880] : variant === '8' ? [560, 880] : variant === '9' ? [640, 920] : variant === '10' ? [600, 860] : variant === '11' ? [580, 920] : [540, 840];
const visible = variant === '1' ? [420, 810, 1330] : variant === '2' ? [360, 700, 1400] : variant === '3' ? [360, 720, 1440] : variant === '4' ? [600, 800, 1300] : variant === '5' ? [790, 845, 1300] : variant === '6' ? [420, 800, 1300] : variant === '7' ? [390, 800, 1300] : variant === '8' ? [420, 800, 1300] : variant === '9' ? [420, 860, 1300] : variant === '10' ? [420, 700, 1300] : variant === '11' ? [420, 760, 1300] : [390, 750, 1280];
const hidden = variant === '1'
  ? [320, 670, 671, 672, 970, 971, 972, 1235, 1236, 1530]
  : variant === '2'
    ? [320, 519, 520, 521, 799, 800, 801, 1079, 1120, 1600]
    : variant === '3'
      ? [320, 575, 576, 577, 1035, 1036, 1037, 1055, 1056, 1600]
      : variant === '4'
        ? [320, 770, 771, 772, 850, 851, 852, 1150, 1151, 1440]
        : variant === '5'
          ? [320, 840, 841, 842, 852, 853, 854, 870, 871, 1440]
          : variant === '6'
            ? [320, 690, 691, 692, 950, 951, 952, 990, 1200, 1440]
            // transfer7: hrany prahu ve viewport 616/936 a hrana capu v 1096 (gutter 56,
            // bez scrollbaru - ramek 2200px vysoky); stridave obě hrany + 320/1440.
            : variant === '7'
              ? [320, 615, 616, 617, 935, 936, 937, 1095, 1096, 1440]
              // transfer8: efektivni gutter 79 (64 + 15 scrollbar), hrany prahu ve viewport
              // 639/959 a hrana capu v 1019; stridave obě hrany + hrana capu + 320/1440.
              : variant === '8'
                ? [320, 638, 639, 640, 958, 959, 960, 1018, 1019, 1440]
                // transfer9: efektivni gutter 87 (72 + 15 scrollbar), hrany prahu ve viewport
                // 727/1007 a hrana capu v 1127; stridave obě hrany + hrana capu + 320/1440.
                : variant === '9'
                  ? [320, 726, 727, 728, 1006, 1007, 1008, 1126, 1127, 1440]
                  // transfer10: efektivni gutter 15 (0 + 15 scrollbar), hrany prahu ve viewport
                  // 615/875 a hrana capu v 915; stridave obě hrany + hrana capu + 320/1440.
                  : variant === '10'
                    ? [320, 614, 615, 616, 874, 875, 876, 914, 915, 1440]
                    // transfer11: efektivni gutter 95 (80 + 15 scrollbar), hrany prahu ve viewport
                    // 675/1015 a hrana capu v 1105; stridave obě hrany + hrana capu + 320/1440.
                    : variant === '11'
                      ? [320, 674, 675, 676, 1014, 1015, 1016, 1104, 1105, 1440]
                  : [320, 587, 588, 589, 887, 888, 889, 1167, 1168, 1510];
if (variant !== '0') {
  const alter = variant === '1'
    ? (css) => css.replace('1120px', '1180px').replace('100% - 48px', '100% - 56px')
        .replaceAll('540px', '600px').replaceAll('840px', '900px')
        .replace('218, 234, 224', '216, 226, 249').replace('#daeae0', '#d8e2f9')
        .replace('255, 222, 155', '244, 211, 224').replace('#ffde9b', '#f4d3e0')
    : variant === '2'
      ? (css) => css.replace('1120px', '1040px').replace('100% - 48px', '100% - 40px')
          .replaceAll('540px', '480px').replaceAll('840px', '760px')
          .replace('218, 234, 224', '226, 224, 245').replace('#daeae0', '#e2e0f5')
          .replace('255, 222, 155', '255, 214, 170').replace('#ffde9b', '#ffd6aa')
      : variant === '4'
        ? (css) => css.replace('1120px', '1080px').replace('100% - 48px', '100% - 56px')
            .replaceAll('540px', '700px').replaceAll('840px', '780px')
            .replace('218, 234, 224', '225, 227, 244').replace('#daeae0', '#e1e3f4')
            .replace('255, 222, 155', '248, 205, 219').replace('#ffde9b', '#f8cddb')
      : variant === '5'
        ? (css) => css.replace('1120px', '800px').replace('100% - 48px', '100% - 56px')
            .replaceAll('540px', '770px').replaceAll('840px', '782px')
            .replace('218, 234, 224', '219, 230, 245').replace('#daeae0', '#dbe6f5')
            .replace('255, 222, 155', '252, 216, 168').replace('#ffde9b', '#fcd8a8')
      : variant === '6'
        ? (css) => css.replace('1120px', '880px').replace('100% - 48px', '100% - 56px')
            .replaceAll('540px', '620px').replaceAll('840px', '880px')
            .replace('218, 234, 224', '223, 229, 246').replace('#daeae0', '#dfe5f6')
            .replace('255, 222, 155', '251, 213, 188').replace('#ffde9b', '#fbd5bc')
      : variant === '7'
        ? (css) => css.replace('1120px', '1040px').replace('100% - 48px', '100% - 56px')
            .replaceAll('540px', '560px').replaceAll('840px', '880px')
            .replace('218, 234, 224', '210, 228, 240').replace('#daeae0', '#d2e4f0')
            .replace('255, 222, 155', '250, 214, 165').replace('#ffde9b', '#fad6a5')
            // Hover/active stavy (iterace 58): prvni replacement cili referencni CSS
            // (detail layer), druhy codex rekonstrukci (flat CSS) - kazdy zasahne jen
            // jeden z obou stringu, druhy na referenci nalezne jen kdyz by tam byl.
            .replace('.card { transition: transform 160ms ease }',
              '.card { transition: transform 160ms ease }\n    .card:hover { background: rgb(180, 214, 198) }\n    .card:active { background: rgb(255, 190, 140) }')
            .replace('gap: 24px } .featured { grid-column-end: span 2 } }',
              'gap: 24px } .featured { grid-column-end: span 2 } }\n.card:hover { background: rgb(180, 214, 198) }\n.card:active { background: rgb(255, 190, 140) }')
      : variant === '8'
        ? (css) => css.replace('1120px', '940px').replace('100% - 48px', '100% - 64px')
            .replaceAll('540px', '560px').replaceAll('840px', '880px')
            .replace('218, 234, 224', '224, 231, 214').replace('#daeae0', '#e0e7d6')
            .replace('255, 222, 155', '249, 224, 176').replace('#ffde9b', '#f9e0b0')
      : variant === '9'
        ? (css) => css.replace('1120px', '1040px').replace('100% - 48px', '100% - 72px')
            .replaceAll('540px', '640px').replaceAll('840px', '920px')
            .replace('218, 234, 224', '212, 233, 228').replace('#daeae0', '#d4e9e4')
            .replace('255, 222, 155', '251, 226, 182').replace('#ffde9b', '#fbe2b6')
      : variant === '10'
        ? (css) => css.replace('1120px', '900px').replace('calc(100% - 48px)', '100%')
            .replaceAll('540px', '600px').replaceAll('840px', '860px')
            .replace('218, 234, 224', '215, 232, 238').replace('#daeae0', '#d7e8ee')
            .replace('255, 222, 155', '247, 219, 232').replace('#ffde9b', '#f7dbe8')
      : variant === '11'
        ? (css) => css.replace('1120px', '1010px').replace('calc(100% - 48px)', 'calc(100% - 80px)')
            .replaceAll('540px', '580px').replaceAll('840px', '920px')
            .replace('218, 234, 224', '226, 228, 244').replace('#daeae0', '#e2e4f4')
            .replace('255, 222, 155', '250, 216, 230').replace('#ffde9b', '#fad8e6')
      : (css) => css.replace('1120px', '1000px').replace('100% - 48px', '100% - 56px')
          .replaceAll('540px', '520px').replaceAll('840px', '980px')
          .replace('218, 234, 224', '208, 232, 222').replace('#daeae0', '#d0e8de')
          .replace('255, 222, 155', '252, 220, 180').replace('#ffde9b', '#fcdcb4');
  reference = alter(reference);
  codexReconstruction = alter(codexReconstruction);
}
function coachingFor(failureTypes) {
  const reminders = [
    [['mainWidth', 'pageOverflow'], 'Derive the fixed outer gutter from the mobile samples and the content cap from the desktop sample. Allow tracks and items to shrink below their min-content width.'],
    [['heroTracks', 'heroGap', 'heroPadding', 'projectTracks', 'projectGap'], 'Evaluate both breakpoint boundaries against the main container inline size. Test one pixel below and exactly at each threshold. Set track count, gap and padding separately.'],
    [['featureWidth', 'cardWidth'], 'Infer the featured span only after choosing the correct track count. Include the internal grid gap in the measured width of a spanning item.'],
    [['focusOutline'], 'Use :focus-visible and check the outline width after keyboard focus.'],
  ];
  return '\nPrevious submission missed ' + failureTypes.join(', ') + '. ' +
    reminders.filter(([keys]) => keys.some((key) => failureTypes.includes(key))).map(([, tip]) => tip).join(' ');
}
// argv u electronu muze obsahovat i additional flagy (napr. --ozone-platform), tak mode hledame v celém argv.
const mode = process.argv.includes('--evidence') ? '--evidence' : process.argv.includes('--grade') ? '--grade' : null;
// Temp adresar pro profil graderu: os.tmpdir() (recti TMPDIR), ale kdyz neni pouzitelny
// (napr. read-only /tmp v reviewer sandboxu - EROFS/ENOTDIR na mkdtemp), spocitame do
// repo-local .tmp-czek/, aby slo grader spustit i tam. Electron child zdedi TMPDIR=tento
// base, aby mel Chromium tiez zapiselny temp.
function makeTempDir(prefix) {
  const bases = [os.tmpdir(), path.join(__dirname, '.tmp-czek')];
  let lastErr;
  for (let i = 0; i < bases.length; i++) {
    try {
      if (i === 1) fs.mkdirSync(bases[1], { recursive: true });
      return { dir: fs.mkdtempSync(path.join(bases[i], prefix)), base: bases[i] };
    } catch (e) { lastErr = e; }
  }
  throw lastErr;
}
if (!process.versions.electron) {
  const { dir: tmp, base: tmpBase } = makeTempDir('czek-reconstruct-');
  try {
    const env = { ...process.env, CZEK_RECON_PROFILE: tmp, TMPDIR: tmpBase };
    delete env.ELECTRON_RUN_AS_NODE;
    // Na Linuxu bez root nemame SUID chrome-sandbox; grader i tak blokuje external requests.
    if (process.platform === 'linux') env.ELECTRON_DISABLE_SANDBOX = '1';
    // Ozone headless: grader ma skryte okno a realny display nepotrebuje. Na Linuxu je to
    // nejstoprovnější cesta - ozone wayland se bez WAYLAND_DISPLAY dokaze pri initulu zaseknout
    // (hang, zadna chyba; stacil 25s timeout). Mereni overeno identicke: publicRows bajtove stejne
    // pro vsech 4 fixture variant a přegrádování best CSS (130/130) headless = headed.
    // Kdyby headless platforma neběhla, zkusíme to bez flagu (předchozí chování).
    const headlessFlag = process.platform === 'linux' ? ['--ozone-platform=headless'] : [];
    // Timeout je prepinatelny prostredim, aby ho test/grader-fallback.js mohl snizit (jinak 25 s).
    // Iterace 58: fixture 7 meri i hover/active pres CDP mys a na 10 skrytych sirkach trva
    // mereni i self-check vetsne (~35-45 s), tak ma vychozi timeout navyseny na 90 s;
    // fixture 0-6 zustava na 25 s (hang detekce z iterace 22).
    const timeoutMs = parseInt(process.env.CZEK_GRADER_TIMEOUT_MS || (variant === '7' ? '90000' : '25000'), 10);
    let result = spawnSync(require('electron'), [...headlessFlag, __filename, ...process.argv.slice(2)], { env, windowsHide: true, stdio: 'inherit', timeout: timeoutMs });
    // Fallback (bez headless flagu) pri LIBOVOLNEM neuspechu prvniho pokusu: spawn failure,
    // timeout (error ETIMEDOUT + signal SIGTERM) i usmrceni signalem bez timeoutu (napr. OOM kill -
    // spawnSync v tom pripade ma error=null a signal!=null; overeno na Node 26, test/grader-fallback.js).
    if (headlessFlag.length && (result.error || result.signal)) {
      result = spawnSync(require('electron'), [__filename, ...process.argv.slice(2)], { env, windowsHide: true, stdio: 'inherit', timeout: timeoutMs });
    }
    if (result.error) throw result.error;
    process.exitCode = result.status ?? 1;
  } finally { fs.rmSync(tmp, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); }
} else {
  const { app, BrowserWindow } = require('electron');
  app.setPath('userData', process.env.CZEK_RECON_PROFILE);
  app.whenReady().then(async () => {
    const win = new BrowserWindow({ show: false });
    // Benchmark CSS is untrusted. Serve all documents locally and forbid external requests.
    win.webContents.session.webRequest.onBeforeRequest((request, done) => done({ cancel: !/^(?:about:|data:)/.test(request.url) }));
    await win.loadURL('about:blank');
    // Iterace 51: assertion focusOutline byla nediskriminacni - :focus-visible nespelne po
    // programovem focus() (overeno v Electron 43 headless: matches(':focus-visible')===false),
    // tak grader porovnavaval UA focus ring 3px se sebou a kazda sirka outline modelu v
    // :focus-visible prosla. Oprava: CDP Tab keydown/keyup pred merením = reálna klávesnica
    // (presune focus na prvý odkaz a nastaví keyboard modalitu -> :focus-visible souhlasí
    // a meri se autorské pravidlo). observe() je kvuli tomu ve třech fázích:
    // iframe+CSS -> Tab -> focus+měření. (Mutace 3px->2px ted da 10x focusOutline err.)
    const dbg = win.webContents.debugger;
    dbg.attach('1.3');
    const tabKey = async () => {
      const params = { key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9, nativeVirtualKeyCode: 9 };
      await dbg.sendCommand('Input.dispatchKeyEvent', { type: 'rawKeyDown', ...params });
      await dbg.sendCommand('Input.dispatchKeyEvent', { type: 'keyUp', ...params });
    };
    const observe = async (css, width) => {
      await win.webContents.executeJavaScript(`(${async ({ css, width, markup, height }) => {
        const frame = document.createElement('iframe');
        frame.style.width = width + 'px';
        // Iterace 58: fixture 7 posila ramek 2200px vysoky, aby karta 2 byla uvnitr
        // viditelne a CDP mys do ni trefila; obsah 1-sloupcoveho pasma (~1850 px)
        // dale nepretece, tak bez vnitniho scrollbaru a mainWidth = viewport - gutter
        // bez +15 px. Ostatni varianty: height = 0.
        if (height) frame.style.height = height + 'px';
        frame.srcdoc = '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'">' + markup;
        const loaded = new Promise((resolve) => frame.addEventListener('load', resolve, { once: true }));
        document.body.append(frame);
        await loaded;
        const doc = frame.contentDocument;
        const sheet = doc.createElement('style');
        sheet.textContent = css;
        doc.head.append(sheet);
        return true;
      }})(${JSON.stringify({ css, width, markup, height: variant === '7' ? 2200 : 0 })})`);
      // Iterace 58: fixture 7 mersi :hover/:active pres CDP mys (Input.dispatchMouseEvent)
      // - pattern z iterace 51/55. Skryte okno v ozone headless ma viewport 1x1, tak setSize
      // i pri show:false (finding B iterace 55). Ostatni varianty hover nemeri - ich se
      // netyka a jejich mereni zustava bajtove identicke.
      if (variant === '7') win.setSize(width + 120, 1500);
      await tabKey();
      const base = await win.webContents.executeJavaScript(`(${async (width) => {
        const frame = document.querySelector('iframe');
        const doc = frame.contentDocument;
        const $ = (s) => doc.querySelector(s);
        const style = (s) => frame.contentWindow.getComputedStyle($(s));
        const box = (s) => Math.round($(s).getBoundingClientRect().width);
        $('a').focus();
        return {
          mainWidth: box('main'), heroTracks: style('.hero').gridTemplateColumns.split(' ').length,
          heroGap: style('.hero').gap, heroPadding: style('.hero').paddingTop,
          projectTracks: style('.projects').gridTemplateColumns.split(' ').length, projectGap: style('.projects').gap,
          featureWidth: box('.featured'), cardWidth: box('.card:nth-child(2)'),
          cardRatio: style('.card').aspectRatio, featureColor: style('.featured').backgroundColor,
          cardColor: style('.card:nth-child(2)').backgroundColor, focusOutline: style('a').outlineWidth,
          pageOverflow: doc.documentElement.scrollWidth > width,
        };
      }})(${width})`);
      const removeFrame = () => win.webContents.executeJavaScript(`(() => { const f = document.querySelector('iframe'); if (f) f.remove(); return true; })()`);
      if (variant !== '7') { await removeFrame(); return base; }
      // Stred karty 2 v souradnicich okna (pozice ramku + element uvnitr ramku).
      const center = await win.webContents.executeJavaScript(`(() => {
        const f = document.querySelector('iframe');
        const fr = f.getBoundingClientRect();
        const r = f.contentDocument.querySelector('.card:nth-child(2)').getBoundingClientRect();
        return { x: Math.round(fr.x + r.x + r.width / 2), y: Math.round(fr.y + r.y + r.height / 2) };
      })()`);
      const bg2 = () => win.webContents.executeJavaScript(`(() => {
        const doc = document.querySelector('iframe').contentDocument;
        return getComputedStyle(doc.querySelector('.card:nth-child(2)')).backgroundColor;
      })()`);
      await dbg.sendCommand('Input.dispatchMouseEvent', { type: 'mouseMoved', x: center.x, y: center.y });
      const hoverColor = await bg2();
      await dbg.sendCommand('Input.dispatchMouseEvent', { type: 'mousePressed', x: center.x, y: center.y, button: 'left', buttons: 1, clickCount: 1 });
      const activeColor = await bg2();
      await dbg.sendCommand('Input.dispatchMouseEvent', { type: 'mouseReleased', x: center.x, y: center.y, button: 'left', buttons: 0, clickCount: 1 });
      // Vynulovat hover (mys prec pres ramku), aby dalsi observe nezarazila karty pod
      // kurzorem do base mereni.
      await dbg.sendCommand('Input.dispatchMouseEvent', { type: 'mouseMoved', x: 2, y: 2 });
      await removeFrame();
      return { ...base, hoverColor, activeColor };
    };
    const publicRows = [];
    for (const width of visible) publicRows.push({ width, ...await observe(reference, width) });
    if (mode === '--evidence') console.log(JSON.stringify({ publicRows }));
    const targets = new Map();
    for (const width of hidden) targets.set(width, await observe(reference, width));
    // Iterace 58: pocet testu na sirku je dynamicky - 13 u fixture 0-6, 15 u fixture 7
    // (hoverColor + activeColor). Porovnavaji se vsechny klice, ktere observe vraci.
    const keysPerWidth = Object.keys(targets.values().next().value).length;
    const grade = async (css) => {
      const errors = [];
      for (const [width, expected] of targets) {
        const actual = await observe(css, width);
        for (const [key, value] of Object.entries(expected)) if (actual[key] !== value) errors.push({ width, key, expected: value, actual: actual[key] });
      }
      return { points: hidden.length * keysPerWidth - errors.length, total: hidden.length * keysPerWidth, errors };
    };
    assert.equal((await grade(reference)).points, hidden.length * keysPerWidth);
    const codex = await grade(codexReconstruction);
    console.log(JSON.stringify({ codex: codex.points, total: codex.total, hiddenViewports: hidden.length, failures: codex.errors }));
    if (mode === '--grade') {
      const file = process.argv[process.argv.indexOf('--grade') + 1];
      if (!file || fs.statSync(file).size > 512 * 1024) throw new Error('Provide a CSS file up to 512 KiB');
      const result = await grade(fs.readFileSync(file, 'utf8'));
      console.log(JSON.stringify(result));
    }
    app.quit();
  }).catch((error) => { console.error(error); app.exit(1); });
}
