// Host entry. The bundle's client renders the form for these volatile fields. DSH
// writes changes in place: `config.<field>.get()` always returns the live value. This plugin
// listens for committed changes and runs inject.mjs against the Electron main process,
// which attaches the native Liquid Glass pane under the main window's sidebar, updates its
// style/tint, or removes it. Runs on every DSH launch, so the pane survives restarts.
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { release } from 'node:os';
import Schema from '@deepseek-ai/schemastery';

const here = path.dirname(fileURLToPath(import.meta.url));
export const name = 'dsh-prism-glass-rail';

/** Sidebar glass settings (macOS 26+). Volatile: edited live from the plugin's form. */
export const Config = Schema.object({
  enabled: Schema.boolean().default(true).description('启用原生液态玻璃侧边栏（macOS 26+）；关闭会恢复 DSH 原来的侧栏').volatile(),
  style: Schema.union([Schema.natural().max(100).step(1), 'clear', 'regular']).default(0).description('磨砂程度：0% 通透，100% 磨砂').volatile(),
  tint: Schema.natural().min(0).max(100).step(5).default(35).description('玻璃色调的不透明度（%），0 为不加色调').volatile(),
  left: Schema.boolean().default(true).volatile(),
  right: Schema.boolean().default(true).volatile(),
  auroraLeft: Schema.boolean().default(true).volatile(),
  auroraRight: Schema.boolean().default(true).volatile(),
  follow: Schema.boolean().default(true).volatile(),
  height: Schema.natural().min(10).max(80).step(5).default(35).volatile(),
  intensity: Schema.natural().min(0).max(100).step(5).default(30).volatile(),
  speed: Schema.union([1, 2, 3]).default(1).volatile(),
  fps: Schema.union([12, 24, 30]).default(24).volatile(),
  lowPower: Schema.boolean().default(false).volatile(),
  still: Schema.boolean().default(false).volatile(),
  particleMode: Schema.union(['mixed','stars','glyphs','off']).default('mixed').volatile(),
  starDensity: Schema.natural().max(100).step(5).default(25).volatile(),
  starLight: Schema.natural().max(100).step(5).default(35).volatile(),
  twinkle: Schema.union([1,2,3]).default(1).volatile(),
  glyphDensity: Schema.natural().max(100).step(5).default(20).volatile(),
  glyphLight: Schema.natural().max(100).step(5).default(25).volatile(),
  waveSpeed: Schema.union([1,2,3]).default(1).volatile(),
  interactive: Schema.boolean().default(true).volatile(),
  reactive: Schema.boolean().default(false).volatile(),
});

// Dark blue-gray tint; the percentage above scales its alpha.
const TINT_RGB = [0.05, 0.07, 0.12];

const RETRY_MIN_MS = 1000;
const RETRY_MAX_MS = 60000;

function commandFor(config) {
  const left = config.left.get(), right = config.right.get();
  const enabled = config.enabled.get() === true && (left || right);
  if (!enabled) return { key: 'off', args: ['--detach'] };
  const style = String(config.style.get());
  const tint = Math.min(100, Math.max(0, Number(config.tint.get()) || 0));
  return {
    key: JSON.stringify([style, tint, left, right]),
    args: ['--wait', '20', '--style', style, ...(!left ? ['--no-left'] : []), ...(!right ? ['--no-right'] : []),
      ...(tint > 0 ? ['--tint', [...TINT_RGB, tint / 100].map(n => n.toFixed(2)).join(',')] : [])],
  };
}

export function apply(ctx, config) {
  if (process.platform !== 'darwin' || process.arch !== 'arm64' || parseInt(release(), 10) < 25 ||
      !process.versions.electron || process.env.PRISM_GLASS_OFF === '1') return;
  const env = {
    PATH: process.env.PATH,
    HOME: process.env.HOME,
    ELECTRON_RUN_AS_NODE: '1',
    PRISM_GLASS_PPID: String(process.ppid),
    PRISM_GLASS_LOG: path.join(here, 'inject.log'),
    PRISM_GLASS_QUIET: '1',
  };
  let child = null;
  let desired = null;
  let appliedKey = '';
  let retryTimer = null;
  let retryDelay = RETRY_MIN_MS;
  let cleanupDetachTried = false;
  let disposed = false;

  const clearRetry = () => {
    if (retryTimer !== null) { clearTimeout(retryTimer); retryTimer = null; }
  };
  const warn = message => console.warn('[prism-glass]', message);

  const launchCleanupDetach = () => {
    if (!disposed || child || cleanupDetachTried) return;
    cleanupDetachTried = true;
    let proc;
    let settled = false;
    const completed = (ok, detail) => {
      if (settled) return;
      settled = true;
      if (child === proc) child = null;
      if (!ok) warn(detail);
    };
    try {
      proc = spawn(process.execPath, [path.join(here, 'inject.mjs'), '--detach'], { env, detached: true, stdio: 'ignore' });
    } catch (error) {
      warn('could not start cleanup: ' + error.message);
      return;
    }
    child = proc;
    proc.once('error', error => completed(false, 'cleanup helper unavailable: ' + error.message));
    proc.once('close', code => completed(code === 0, 'could not detach glass; check inject.log (exit ' + code + ')'));
    proc.unref();
  };

  const schedule = () => {
    if (disposed || child || retryTimer !== null || !desired || desired.key === appliedKey) return;
    retryTimer = setTimeout(() => { retryTimer = null; flush(); }, retryDelay);
    retryTimer.unref?.();
    retryDelay = Math.min(retryDelay * 2, RETRY_MAX_MS);
  };

  const start = command => {
    const key = command.key;
    let proc;
    let settled = false;
    const completed = (ok, detail) => {
      if (settled) return;
      settled = true;
      if (child === proc) child = null;
      appliedKey = ok ? key : null;
      if (disposed) {
        if (key !== 'off' || !ok) launchCleanupDetach();
        return;
      }
      if (ok) {
        retryDelay = RETRY_MIN_MS;
        clearRetry();
        if (desired && desired.key !== appliedKey) flush();
      } else {
        warn(detail);
        schedule();
      }
    };
    try {
      proc = spawn(process.execPath, [path.join(here, 'inject.mjs'), ...command.args], { env, detached: true, stdio: 'ignore' });
    } catch (error) {
      appliedKey = null;
      warn('helper unavailable: ' + error.message);
      if (!disposed) schedule();
      return;
    }
    child = proc;
    proc.once('error', error => completed(false, 'helper unavailable: ' + error.message));
    proc.once('close', code => completed(code === 0, code === 0 ? '' : 'could not apply appearance; check inject.log (exit ' + code + ')'));
    proc.unref();
  };

  function flush() {
    if (disposed || child || !desired || desired.key === appliedKey) return;
    clearRetry();
    start(desired);
  }

  const sync = () => {
    if (disposed) return;
    const next = commandFor(config);
    if (desired && next.key === desired.key) return;
    desired = next;
    clearRetry();
    retryDelay = RETRY_MIN_MS;
    // An in-flight helper finishes first; its callback applies only the latest command.
    if (!child) flush();
  };

  // Loader commits volatile fields before notifying their owning fiber. No idle polling is needed.
  ctx.on('loader/volatile-update', sync);
  sync();
  ctx.effect(() => () => {
    // Unloading must restore the window even if an update or retry is in flight.
    disposed = true;
    clearRetry();
    if (!child && appliedKey !== 'off') launchCleanupDetach();
  }, 'prism-glass: injector');
}
