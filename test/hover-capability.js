// Hover/active mereni pres CDP (iterace 55, open item judge 54 bod 3): audit iterace 52
// poznamenal, ze grader nema zadne hover/active assertion - referencni CSS v grade.cjs je
// nema, dokud je fixture (markup + verejne pozorovani) nezavery. Tento test
// dokazuje, ze mereni techto stavu v headless Electronu FUNGUJE, jakmile se posle reálna
// myš pres CDP (Input.dispatchMouseEvent) - stejny pattern jako CDP Tab fix z iterace 51:
// programovy :hover/:active NELZE vyvolat, tak assertion bez CDP myši by byla slepa skrin.
//
// Faze (jedno Electron okno, iframe s <button> a pravidly button:hover{outline:9px} a
// button:active{outline-color:red}):
//   1) bez vstupu             -> outlineWidth '0px'   (negative control: hover rule neviditelna)
//   2) CDP mouseMoved na tlacitko -> outlineWidth '9px'   (:hover meratelny pres CDP)
//   3) CDP mousePressed       -> outlineColor 'rgb(255, 0, 0)' (:active meratelny pres CDP)
//   4) CDP mouseReleased      -> outlineColor zpet na hover barvu (stav se vraci)
// Kdekoli faze nesouhlasi = FAIL exit 1. Findings: (a) programovy :hover/:active nelze
// vyvolat - negative control faze 1; (b) skryte okno v ozone headless ma viewport 1x1,
// CDP mys do nej nemine -> treba setSize i pri show:false (faze 0); (c) klik na <a href>
// v srcdoc iframe naviguje na prazdny dokument (ramek uz ma, ale bez content) - proto
// fixture pouziva <button> (activation behavior bez navigace). Beh: node
// test/hover-capability.js (2 spawny, ~6 s).
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

// Temp adresar jako makeTempDir v grade.cjs (iterace 38): os.tmpdir() (cti TMPDIR), kdyz neni
// pouzitelny (read-only /tmp v reviewer sandboxu), fallback na repo-local .tmp-czek/.
function makeTempDir(prefix) {
  const bases = [os.tmpdir(), path.join(__dirname, '..', '.tmp-czek')];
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
  const { dir: tmp, base: tmpBase } = makeTempDir('czek-hover-cap-');
  try {
    const env = { ...process.env, CZEK_RECON_PROFILE: tmp, TMPDIR: tmpBase };
    delete env.ELECTRON_RUN_AS_NODE;
    if (process.platform === 'linux') env.ELECTRON_DISABLE_SANDBOX = '1';
    const headlessFlag = process.platform === 'linux' ? ['--ozone-platform=headless'] : [];
    const timeoutMs = parseInt(process.env.CZEK_GRADER_TIMEOUT_MS || '25000', 10);
    let result = spawnSync(require('electron'), [...headlessFlag, __filename], { env, windowsHide: true, stdio: 'inherit', timeout: timeoutMs });
    // Fallback bez headless flagu pri libovolnem neuspechu (konvence grade.cjs).
    if (headlessFlag.length && (result.error || result.signal)) {
      result = spawnSync(require('electron'), [__filename], { env, windowsHide: true, stdio: 'inherit', timeout: timeoutMs });
    }
    if (result.error) throw result.error;
    process.exitCode = result.status ?? 1;
  } finally { fs.rmSync(tmp, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); }
} else {
  const { app, BrowserWindow } = require('electron');
  app.setPath('userData', process.env.CZEK_RECON_PROFILE);
  app.whenReady().then(async () => {
    // Pozor (iterace 55): skryte okno (show:false) ma v ozone headless viewport 1x1, takze
    // CDP mys nad obsahem nemini (zadny mousemove, zadne :hover). setSize da oknu realnu
    // plochu i skryte; show() neni treba.
    const win = new BrowserWindow({ show: false, width: 900, height: 700 });
    win.setSize(900, 700);
    // Sterna jako v graderu: vse lokalne, external requests zakazane.
    win.webContents.session.webRequest.onBeforeRequest((request, done) => done({ cancel: !/^(?:about:|data:)/.test(request.url) }));
    await win.loadURL('about:blank');
    const dbg = win.webContents.debugger;
    dbg.attach('1.3');
    // Obcasne "Script failed to execute" z rendereru (flaky, ~1/4 bahu) - logujeme a
    // opakujeme; kdyz by chyba byla realna (ramek chybi), pokusu take selhou a test spadne.
    const runJs = async (name, code, tries = 3) => {
      let last;
      for (let i = 1; i <= tries; i++) {
        try { return await win.webContents.executeJavaScript(code); }
        catch (e) {
          last = e;
          console.error('FAIL v fazi ' + name + ' (pokus ' + i + '/' + tries + '): ' + e.message);
          await new Promise((r) => setTimeout(r, 150));
        }
      }
      throw last;
    };
    // Fixture: iframe 400x300 v 0,0 s odkazem a hover/active pravidly. (Podobu observe()
    // v grade.cjs, ale bez ${} substituci - caste stringy v ramci stranky.)
    await runJs('setup', `(async () => {
      const frame = document.createElement('iframe');
      frame.style.cssText = 'position:absolute;left:0;top:0;width:400px;height:300px;border:0';
      frame.srcdoc = '<meta http-equiv="Content-Security-Policy" content="default-src \\'none\\'; style-src \\'unsafe-inline\\'">' +
        '<main style="margin:0"><button type="button" style="display:inline-block;padding:8px">Explore projects</button></main>';
      const loaded = new Promise((resolve) => frame.addEventListener('load', resolve, { once: true }));
      document.body.append(frame);
      await loaded;
      const sheet = frame.contentDocument.createElement('style');
      sheet.textContent = 'button { outline: 0 solid transparent } button:hover { outline: 9px solid rgb(0, 76, 110) } button:active { outline-color: rgb(255, 0, 0) }';
      frame.contentDocument.head.append(sheet);
      return true;
    })()`);
    let measureN = 0;
    const measure = async () => {
      measureN += 1;
      let last;
      for (let i = 1; i <= 3; i++) {
        const r = await runJs('measure#' + measureN + '/pokus' + i, `(() => {
          try {
            const frame = document.querySelector('iframe');
            const doc = frame && frame.contentDocument;
            const a = doc && doc.querySelector('button');
            if (!a) return { error: 'no anchor', hasFrame: !!frame, docState: doc ? doc.readyState : null };
            const s = getComputedStyle(a);
            return { width: s.outlineWidth, color: s.outlineColor, viewport: [window.innerWidth, window.innerHeight] };
          } catch (e) { return { error: String((e && e.message) || e) }; }
        })()`);
        if (!r.error) return r;
        last = r;
        console.error('measure#' + measureN + ' ve-strane chyba: ' + JSON.stringify(r));
        await new Promise((res) => setTimeout(res, 150));
      }
      throw new Error('measure#' + measureN + ' selhalo 3x: ' + JSON.stringify(last));
    };
    const center = () => runJs('center', `(() => {
      const f = document.querySelector('iframe').getBoundingClientRect();
      const r = document.querySelector('iframe').contentDocument.querySelector('button').getBoundingClientRect();
      return { x: Math.round(f.x + r.x + r.width / 2), y: Math.round(f.y + r.y + r.height / 2) };
    })()`);
    const rows = {};
    rows.before = await measure();
    const { x, y } = await center();
    await dbg.sendCommand('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y });
    rows.hover = await measure();
    await dbg.sendCommand('Input.dispatchMouseEvent', { type: 'mousePressed', x, y, button: 'left', buttons: 1, clickCount: 1 });
    rows.active = await measure();
    await dbg.sendCommand('Input.dispatchMouseEvent', { type: 'mouseReleased', x, y, button: 'left', buttons: 0, clickCount: 1 });
    rows.released = await measure();
    console.log(JSON.stringify(rows));
    // 0) sanity: skryte okno musi mit realny viewport (bez setSize je 1x1 a myš nemine cil).
    assert.ok(rows.before.viewport[0] > 100, 'viewport okna musi byt realny (setSize), not 1x1');
    // 1) negative control: bez CDP myši zusta hover rule neviditelna (sirka 0px).
    assert.equal(rows.before.width, '0px', 'bez vstupu musi zstat outline 0px (negative control)');
    // 2) CDP mouseMoved spusti :hover -> 9px.
    assert.equal(rows.hover.width, '9px', 'CDP mouseMoved musi spustit :hover (9px)');
    // 3) CDP mousePressed spusti :active -> cervena outline barva.
    assert.equal(rows.active.color, 'rgb(255, 0, 0)', 'CDP mousePressed musi spustit :active');
    // 4) po pusteni tkitka se return na hover stav.
    assert.equal(rows.released.color, 'rgb(0, 76, 110)', 'po mouseReleased zpet na hover barvu');
    app.quit();
  }).catch((error) => { console.error(error); app.exit(1); });
}