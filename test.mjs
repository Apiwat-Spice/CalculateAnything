import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const files = {
  html: fs.readFileSync(new URL('./index.html', import.meta.url), 'utf8'),
  css: fs.readFileSync(new URL('./styles.css', import.meta.url), 'utf8'),
  engine: fs.readFileSync(new URL('./math-engine.js', import.meta.url), 'utf8'),
  nav: fs.readFileSync(new URL('./navigation.js', import.meta.url), 'utf8'),
  app: fs.readFileSync(new URL('./app.js', import.meta.url), 'utf8')
};

const results = [];

function test(name, fn) {
  try {
    fn();
    results.push({ name, ok: true });
  } catch (err) {
    results.push({ name, ok: false, err });
  }
}

// 1. Math & electrical engine tests
const engineCtx = vm.createContext({ Math, Number, String, Array, Object, Error, parseFloat, parseInt, isFinite });
vm.runInContext(files.engine, engineCtx);
const M = engineCtx.CalcEngine;

test('COMP precedence and implicit multiplication', () => {
  const r1 = M.evaluateExpression('2+3×4', { mode: 'COMP', angleUnit: 'DEG', vars: {} }).value;
  assert.equal(r1.re, 14);
  const r2 = M.evaluateExpression('2π', { mode: 'COMP', angleUnit: 'DEG', vars: {} }).value;
  assert.ok(Math.abs(r2.re - 2 * Math.PI) < 1e-9);
  const r3 = M.evaluateExpression('1÷2×10^3', { mode: 'COMP', angleUnit: 'DEG', vars: {} }).value;
  assert.ok(Math.abs(r3.re - 0.0005) < 1e-12);
});

test('COMP trigonometry, combinatorics, DMS, and unary power precedence', () => {
  assert.ok(Math.abs(M.evaluateExpression('sin(30)+cos(60)', { mode: 'COMP', angleUnit: 'DEG', vars: {} }).value.re - 1) < 1e-9);
  assert.equal(M.evaluateExpression('5!', { mode: 'COMP', angleUnit: 'DEG', vars: {} }).value.re, 120);
  assert.equal(M.evaluateExpression('5C2', { mode: 'COMP', angleUnit: 'DEG', vars: {} }).value.re, 10);
  assert.equal(M.evaluateExpression('5P2', { mode: 'COMP', angleUnit: 'DEG', vars: {} }).value.re, 20);
  assert.equal(M.evaluateExpression('30°30°', { mode: 'COMP', angleUnit: 'DEG', vars: {} }).value.re, 30.5);
  assert.equal(M.evaluateExpression('-2²', { mode: 'COMP', angleUnit: 'DEG', vars: {} }).value.re, -4);
});

test('Electrical functions: parallel impedance, XL, XC, f0, and dB', () => {
  assert.equal(M.evaluateExpression('100∥100', { mode: 'COMP', angleUnit: 'DEG', vars: {} }).value.re, 50);
  assert.equal(M.evaluateExpression('10+100∥100', { mode: 'COMP', angleUnit: 'DEG', vars: {} }).value.re, 60);
  assert.ok(Math.abs(M.evaluateExpression('XL(50,0.1)', { mode: 'COMP', angleUnit: 'DEG', vars: {} }).value.re - 10 * Math.PI) < 1e-9);
  assert.equal(M.evaluateExpression('dB(10)', { mode: 'COMP', angleUnit: 'DEG', vars: {} }).value.re, 20);
});

test('CMPLX phasor arithmetic and parallel complex impedance', () => {
  const ph = M.evaluateExpression('10∠30×2∠60', { mode: 'CMPLX', angleUnit: 'DEG', vars: {} }).value;
  assert.ok(Math.abs(ph.re) < 1e-9);
  assert.ok(Math.abs(ph.im - 20) < 1e-9);
  const zp = M.evaluateExpression('(3+4i)∥(3−4i)', { mode: 'CMPLX', angleUnit: 'DEG', vars: {} }).value;
  assert.ok(Math.abs(zp.re - 25 / 6) < 1e-9);
  assert.ok(Math.abs(zp.im) < 1e-9);
});

test('BASE-N bitwise arithmetic and radix formatting', () => {
  const val = M.evaluateBaseN('FF and 0F', 'HEX', 0);
  assert.equal(val, 15);
  assert.equal(M.formatBaseN(val, 'BIN'), '1111');
  assert.equal(M.formatBaseN(val, 'HEX'), 'F');
});

test('Fraction S<=>D and ENG SI prefix formatting', () => {
  const frac = M.toFraction(0.75);
  assert.equal(M.formatFraction(frac), '3/4');
  const eng = M.formatEngineering(4700);
  assert.equal(eng.text, '4.7×10^3');
  assert.equal(eng.prefix, 'k');
});

// 2. Navigation slide tab & Desmos iframe lifecycle tests
function createMockEl(id, dataset = {}) {
  const listeners = {};
  const attrs = {};
  const classes = new Set();
  const el = {
    id,
    dataset: { ...dataset },
    hidden: false,
    _src: '',
    get src() { return this._src; },
    set src(v) { this._src = v; attrs.src = v; },
    classList: {
      toggle(cls, force) {
        if (force === undefined) {
          if (classes.has(cls)) classes.delete(cls);
          else classes.add(cls);
        } else if (force) classes.add(cls);
        else classes.delete(cls);
      },
      contains(cls) { return classes.has(cls); }
    },
    setAttribute(k, v) { attrs[k] = String(v); },
    getAttribute(k) { return Object.prototype.hasOwnProperty.call(attrs, k) ? attrs[k] : null; },
    removeAttribute(k) { delete attrs[k]; },
    addEventListener(type, fn) { (listeners[type] ||= []).push(fn); },
    dispatch(type, evt = {}) { (listeners[type] || []).forEach((fn) => fn(evt)); },
    contains(target) { return target === el; }
  };
  return el;
}

function bootNav() {
  const slideTab = createMockEl('nav-slide-tab');
  const drawer = createMockEl('nav-drawer');
  const drawerPanel = createMockEl('nav-drawer-panel');
  const drawerBackdrop = createMockEl('nav-drawer-backdrop');
  const btnCloseNav = createMockEl('btn-close-nav');
  const btnCalc = createMockEl('btn-calc', { page: 'calculator' });
  const btnGraph = createMockEl('btn-graph', { page: 'graph' });
  const pageCalc = createMockEl('page-calculator');
  const pageGraph = createMockEl('page-graph');
  const desmosFrame = createMockEl('desmos-frame', { src: 'https://www.desmos.com/calculator' });
  const graphLoading = createMockEl('graph-loading');
  const btnReloadGraph = createMockEl('btn-reload-graph');

  const byId = {
    'nav-slide-tab': slideTab,
    'nav-drawer': drawer,
    'btn-close-nav': btnCloseNav,
    'page-calculator': pageCalc,
    'page-graph': pageGraph,
    'desmos-frame': desmosFrame,
    'graph-loading': graphLoading,
    'btn-reload-graph': btnReloadGraph
  };

  const winListeners = {};
  const dispatched = [];
  let rafQueue = [];

  const win = {
    addEventListener(type, fn) { (winListeners[type] ||= []).push(fn); },
    dispatchEvent(evt) { dispatched.push(evt); },
    dispatchWin(type, evt = {}) { (winListeners[type] || []).forEach((fn) => fn(evt)); },
    CustomEvent: class CustomEvent {
      constructor(type, init) { this.type = type; this.detail = init?.detail; }
    },
    requestAnimationFrame(cb) { rafQueue.push(cb); return rafQueue.length; },
    cancelAnimationFrame() { rafQueue = []; },
    flushRaf() { const q = rafQueue; rafQueue = []; q.forEach((cb) => cb()); }
  };

  const doc = {
    getElementById: (id) => byId[id] || null,
    querySelector: (sel) => {
      if (sel === '#nav-drawer .nav-drawer-panel') return drawerPanel;
      if (sel === '#nav-drawer .nav-drawer-backdrop') return drawerBackdrop;
      return null;
    },
    querySelectorAll: (sel) => (sel === '#nav-drawer [data-page]' ? [btnCalc, btnGraph] : [])
  };

  const ctx = vm.createContext({
    window: win,
    document: doc,
    CustomEvent: win.CustomEvent,
    requestAnimationFrame: win.requestAnimationFrame,
    cancelAnimationFrame: win.cancelAnimationFrame,
    Object,
    Array,
    Boolean,
    String,
    Math
  });

  vm.runInContext(files.nav, ctx);
  return {
    AppNav: win.AppNav,
    els: { slideTab, drawer, drawerPanel, drawerBackdrop, btnCloseNav, btnCalc, btnGraph, pageCalc, pageGraph, desmosFrame, graphLoading, btnReloadGraph },
    win,
    dispatched
  };
}

test('Slide navigation defaults to calculator and lazy-loads Desmos', () => {
  const { AppNav, els } = bootNav();
  assert.equal(AppNav.getActivePage(), 'calculator');
  assert.equal(AppNav.isNavOpen(), false);
  assert.equal(els.pageCalc.hidden, false);
  assert.equal(els.pageGraph.hidden, true);
  assert.equal(els.desmosFrame.getAttribute('src'), null);
  assert.equal(els.slideTab.getAttribute('aria-expanded'), 'false');
});

test('Slide drawer opens, switches to Desmos graph, preserves iframe, and rejects invalid pages', () => {
  const { AppNav, els, dispatched } = bootNav();
  els.slideTab.dispatch('click');
  assert.equal(AppNav.isNavOpen(), true);
  assert.equal(els.slideTab.getAttribute('aria-expanded'), 'true');
  assert.equal(els.drawer.getAttribute('aria-hidden'), 'false');

  assert.equal(AppNav.switchPage('unknown'), false);
  assert.equal(AppNav.getActivePage(), 'calculator');

  els.btnGraph.dispatch('click');
  assert.equal(AppNav.getActivePage(), 'graph');
  assert.equal(AppNav.isNavOpen(), false);
  assert.equal(els.pageGraph.hidden, false);
  assert.equal(els.pageCalc.hidden, true);
  assert.equal(els.desmosFrame.getAttribute('src'), 'https://www.desmos.com/calculator');
  assert.equal(els.graphLoading.hidden, false);
  assert.equal(dispatched.at(-1).type, 'app:pagechange');
  assert.equal(dispatched.at(-1).detail.page, 'graph');

  els.desmosFrame.dispatch('load');
  assert.equal(els.graphLoading.hidden, true);

  AppNav.switchPage('calculator');
  assert.equal(els.pageCalc.hidden, false);
  assert.equal(els.pageGraph.hidden, true);
  assert.equal(els.desmosFrame.getAttribute('src'), 'https://www.desmos.com/calculator');
});

test('Slide drawer closes on Escape, supports touch swipe, and reloads Desmos cleanly', () => {
  const { AppNav, els, win } = bootNav();
  win.dispatchWin('touchstart', { touches: [{ clientX: 10, clientY: 120 }], target: els.pageCalc });
  win.dispatchWin('touchend', { changedTouches: [{ clientX: 90, clientY: 125 }] });
  assert.equal(AppNav.isNavOpen(), true);

  win.dispatchWin('keydown', { key: 'Escape', preventDefault() {} });
  assert.equal(AppNav.isNavOpen(), false);

  AppNav.switchPage('graph');
  AppNav.reloadGraph();
  assert.equal(els.desmosFrame.getAttribute('src'), 'about:blank');
  els.desmosFrame.dispatch('load');
  assert.equal(els.graphLoading.hidden, false);
  win.flushRaf();
  assert.equal(els.desmosFrame.getAttribute('src'), 'https://www.desmos.com/calculator');
  els.desmosFrame.dispatch('load');
  assert.equal(els.graphLoading.hidden, true);
});

test('HTML markup contract and zero third-party calculator trademarks', () => {
  assert.match(files.html, /id="nav-slide-tab"/);
  assert.match(files.html, /id="nav-drawer"/);
  assert.match(files.html, /data-src="https:\/\/www\.desmos\.com\/calculator"/);
  assert.match(files.app, /window\.AppNav\.getActivePage\(\)\s*!==\s*'calculator'/);

  const combined = Object.values(files).join('\n');
  assert.equal(/casio|991|classwiz|v\.p\.a\.m|vpam/i.test(combined), false);
});

let failed = 0;
for (const r of results) {
  if (r.ok) {
    console.log(`PASS: ${r.name}`);
  } else {
    failed++;
    console.error(`FAIL: ${r.name}\n  ${r.err.message}`);
  }
}

console.log(`\nSummary: ${results.length - failed}/${results.length} passed`);
if (failed > 0) process.exit(1);
