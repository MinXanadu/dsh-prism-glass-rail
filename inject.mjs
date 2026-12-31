#!/usr/bin/env node
// inject.mjs — attach (or detach) a native Liquid Glass pane beneath DSH's left sidebar, in the
// running app, without restarting it.
//
// Route: SIGUSR1 opens the Electron main process inspector (DSH ships with that fuse enabled),
// then one Runtime.evaluate loads native/glass-frost.node there and wires the pane. The inspector is
// closed again as soon as the work is done.
//
// Usage:
//   node inject.mjs [--pid <main pid>] [--style 0..100|clear|regular] [--tint r,g,b,a] [--wait <seconds>]
//   node inject.mjs --detach
//   node inject.mjs --status
// The main pid comes from --pid, else $PRISM_GLASS_PPID (set by the bundle's host entry), else pgrep.
import { setTimeout as sleep } from 'node:timers/promises';
import { appendFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import http from 'node:http';
import { createPanes, sidebarBounds, observeBounds } from './panes.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const MODULE = path.join(here, 'native', 'glass-frost.node');
const argv = process.argv.slice(2);
const opt = (k, d) => { const i = argv.indexOf(k); return i >= 0 && argv[i + 1] ? argv[i + 1] : d; };
const styleArg = opt('--style', 'clear');
const STYLE = styleArg === 'regular' ? 100 : styleArg === 'clear' ? 0 : Number(styleArg);
if (!Number.isInteger(STYLE) || STYLE < 0 || STYLE > 100) throw new RangeError('Invalid frost level');
const WAIT_S = Number(opt('--wait', '20'));
const DETACH = argv.includes('--detach');
const STATUS = argv.includes('--status');
const TINT = opt('--tint', '') ? opt('--tint', '').split(',').map(Number) : null;
const PORTS = [9229];

function log(...m) {
  const line = `[prism-glass ${new Date().toISOString()}] ${m.join(' ')}`;
  if (process.env.PRISM_GLASS_LOG) { try { appendFileSync(process.env.PRISM_GLASS_LOG, line + '\n'); } catch {} }
  else if (!process.env.PRISM_GLASS_QUIET) console.error(line);
}

function mainPid() {
  if (opt('--pid')) return Number(opt('--pid'));
  if (process.env.PRISM_GLASS_PPID) return Number(process.env.PRISM_GLASS_PPID);
  try {
    const out = execFileSync('pgrep', ['-f', '/Contents/MacOS/DeepSeek Harness$'], { encoding: 'utf8' }).trim();
    return out ? Number(out.split('\n')[0]) : 0;
  } catch { return 0; }
}

const getJson = url => new Promise((resolve, reject) => {
  http.get(url, res => { let b = ''; res.on('data', d => b += d); res.on('end', () => { try { resolve(JSON.parse(b)); } catch (e) { reject(e); } }); }).on('error', reject);
});

async function inspectorUrl() {
  for (const port of PORTS) {
    try { const list = await getJson(`http://127.0.0.1:${port}/json`); const t = list.find(x => x.webSocketDebuggerUrl); if (t) return t.webSocketDebuggerUrl; } catch {}
  }
  return null;
}

async function openInspector(pid) {
  let url = await inspectorUrl();
  // Let a previous instance finish its own cleanup, never borrow its session.
  for (let i = 0; url && i < 5; i++) { await sleep(100); url = await inspectorUrl(); }
  if (url) throw new Error('Debug port in use; refusing to use an existing debugger');
  if (!url) {
    process.kill(pid, 'SIGUSR1');
    for (let i = 0; i < 60 && !url; i++) { await sleep(150); url = await inspectorUrl(); }
  }
  if (!url) throw new Error('inspector did not open on the main process');
  if (!/^ws:\/\/127\.0\.0\.1:9229\/[a-f0-9-]+$/i.test(url)) throw new Error('Unexpected debugger endpoint');
  return url;
}

// Everything below runs inside DSH's main process; parameters are interpolated as literals.
const REQ = "typeof require === 'function' ? require : process.mainModule.require.bind(process.mainModule)";

const sides = [!argv.includes('--no-left'), !argv.includes('--no-right')];
const INJECT = `(() => {
  const sides = ${JSON.stringify(sides)};
  let panes, rollback;
  const MODULE = ${JSON.stringify(MODULE)}, STYLE = ${JSON.stringify(STYLE)}, TINT = ${JSON.stringify(TINT)};
  try {
    const req = ${REQ};
    const electron = req('electron');
    if (!electron || !electron.BrowserWindow) return { ok: false, fatal: true, error: 'not the Electron main process' };
    const glass = req(MODULE);
    if (!glass.isSupported()) return { ok: false, fatal: true, error: 'NSGlassEffectView unavailable (needs macOS 26+)' };
    const previous = globalThis.__prismGlass;
    if (previous?.revisionTag === '2.3.1' && previous.glass === glass) {
      previous.configure(sides, STYLE, TINT);
      previous.sync();
      return {ok:true,reused:true,sides,style:STYLE,tint:TINT};
    }
    previous?.dispose();
    const wins = electron.BrowserWindow.getAllWindows().filter(w => !w.isDestroyed() && w.webContents && !w.webContents.isDestroyed());
    const win = wins.sort((a, b) => b.getBounds().width * b.getBounds().height - a.getBounds().width * a.getBounds().height)[0];
    if (!win) return { ok: false, error: 'no window yet' };
    const wc = win.webContents;
    panes = (${createPanes.toString()})(glass,win);
    panes.configure(sides,STYLE,TINT);
    const originalBackground = win.getBackgroundColor();
    // The window's gray "sidebar" vibrancy material would sit on top of the glass. Keep it off,
    // even when DSH re-applies it after unminimize / leaving fullscreen.
    const originalVibrancy = win.setVibrancy;
    rollback = () => {
      win.setVibrancy = originalVibrancy;
      if (!win.isDestroyed()) { win.setVibrancy('sidebar'); win.setBackgroundColor(originalBackground); }
    };
    win.setVibrancy = function (material) { return originalVibrancy.call(this, material ? null : material); };
    win.setVibrancy(null);
    win.setBackgroundColor('#00000000');
    const MEASURE = ${JSON.stringify('('+sidebarBounds.toString()+')()')};
    const WATCH = ${JSON.stringify('('+observeBounds.toString()+')()')};
    let disposed = false, pendingResize, retry, visible = '', revision = 0;
    const mark = async sides => {
      const flags = sides.map(Boolean).join(',');
      if (visible === flags || disposed) return;
      const state = sides.map(v=>v?'on':'off');
      await wc.executeJavaScript('Object.assign(document.documentElement.dataset,' + JSON.stringify({prismGlass:state[0],prismGlassRight:state[1]}) + ');void 0');
      visible = flags;
    };
    const sync = async () => {
      if (disposed || wc.isDestroyed()) return;
      const ticket = ++revision;
      try {
        const rects = await wc.executeJavaScript(MEASURE);
        if (disposed || ticket !== revision) return;
        await mark(panes.paint(rects,wc.getZoomFactor()));
      } catch {
        if (!disposed && ticket === revision) await mark([false,false]).catch(()=>{});
      }
    };
    const syncSoon = () => {
      if (!disposed && !pendingResize) pendingResize = setTimeout(() => { pendingResize=null; sync(); }, 16);
    };
    const onLoad = () => { visible = ''; syncSoon(); };
    let settle;
    const watchLoop = async () => {
      if (disposed || wc.isDestroyed()) return;
      let delay = 16;
      try {
        if (await wc.executeJavaScript(WATCH) && !disposed) {
          // Catch the final layout if a transition ends while the observer is rearming.
          clearTimeout(settle); settle=setTimeout(sync,100);
        }
      } catch { delay = 1200; }
      await sync();
      if (!disposed) retry = setTimeout(watchLoop, delay);
    };
    win.on('resize', syncSoon);
    wc.on('did-finish-load', onLoad);
    wc.on('did-navigate', onLoad);
    const dispose = () => {
      if (disposed) return; disposed = true;
      clearTimeout(pendingResize);
      clearTimeout(retry);
      clearTimeout(settle);
      win.removeListener('closed', dispose);
      win.removeListener('resize', syncSoon);
      wc.removeListener('did-finish-load', onLoad);
      wc.removeListener('did-navigate', onLoad);
      try { wc.executeJavaScript("delete document.documentElement.dataset.prismGlass; delete document.documentElement.dataset.prismGlassRight").catch(() => {}); } catch {}
      panes.close();
      try { rollback(); } catch {}
      delete globalThis.__prismGlass;
    };
    win.on('closed', dispose);
    globalThis.__prismGlass = { revisionTag:'2.3.1', glass, id:panes.ids[0], win, sync, dispose, configure:panes.configure, last:panes.last };
    sync(); watchLoop();
    return { ok:true, ids:panes.ids, sides, style:STYLE, tint:TINT };
  } catch (e) {
    panes?.close();
    try { rollback?.(); } catch {}
    return { ok:false, fatal:true, error:String(e) };
  }
})()`;

const DETACH_EXPR = `(() => {
  const s = globalThis.__prismGlass; if (!s) return { ok: true, detached: false };
  try {
    if (typeof s.dispose === 'function') { s.dispose(); return { ok: true, detached: true }; }
    // A pane left by an older injector has no dispose hook: take it down by hand.
    const win = s.win, wc = win && win.webContents;
    try { s.glass.detach(s.id); } catch {}
    try { wc.executeJavaScript("document.documentElement.dataset.prismGlass = 'off'", true).catch(() => {}); } catch {}
    try { delete win.setVibrancy; } catch {}
    try { Object.getPrototypeOf(win).setVibrancy.call(win, 'sidebar'); win.setBackgroundColor('#00000000'); } catch {}
    delete globalThis.__prismGlass;
    return { ok: true, detached: true, legacy: true };
  } catch (e) { return { ok: false, error: String(e) }; }
})()`;

const STATUS_EXPR = `(() => { const s = globalThis.__prismGlass; if (!s) return { attached: false }; return { attached: true, id: s.id, rect: s.last }; })()`;

async function withInspector(url, fn) {
  const ws = new WebSocket(url);
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = () => rej(new Error('inspector socket failed')); });
  let seq = 0; const pending = new Map();
  ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); } };
  const call = (method, params = {}) => new Promise(res => { const i = ++seq; pending.set(i, res); ws.send(JSON.stringify({ id: i, method, params })); });
  const evaluate = async expression => {
    const r = await call('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
    if (r.result?.exceptionDetails) throw new Error(r.result.exceptionDetails.text + ' ' + (r.result.exceptionDetails.exception?.description || ''));
    return r.result?.result?.value;
  };
  try { return await fn(evaluate); } finally { try { ws.close(); } catch {} }
}

async function main() {
  const pid = mainPid();
  if (!Number.isSafeInteger(pid) || pid <= 1) { log('invalid main pid'); process.exit(2); }
  const url = await openInspector(pid);
  let verified = false;
  const result = await withInspector(url, async evaluate => {
    if (!await evaluate(`process.pid === ${pid} && process.type === 'browser'`)) throw new Error('Wrong application process');
    verified = true;
    if (STATUS) return evaluate(STATUS_EXPR);
    if (DETACH) return evaluate(DETACH_EXPR);
    const deadline = Date.now() + WAIT_S * 1000;
    for (;;) {
      const r = await evaluate(INJECT);
      if (r && (r.ok || r.fatal)) return r;
      if (Date.now() > deadline) return { ok: false, error: 'timed out waiting for the main window', last: r };
      await sleep(500);
    }
  }).finally(async () => {
    if (!verified) return;
    await withInspector(url, evaluate => evaluate(`setTimeout(() => { try { (${REQ})('node:inspector').close(); } catch {} }, 50); true`)).catch(() => log('debugger cleanup failed'));
  });
  log((STATUS ? 'status ' : DETACH ? 'detach ' : 'inject ') + JSON.stringify(result));
  process.exit(result && (result.ok || result.attached) ? 0 : 1);
}

main().catch(e => { log('error ' + (e.stack || e.message)); process.exit(1); });
