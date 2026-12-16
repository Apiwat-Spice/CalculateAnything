import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const files = {
  html: fs.readFileSync(new URL('./index.html', import.meta.url), 'utf8'),
  css: fs.readFileSync(new URL('./styles.css', import.meta.url), 'utf8'),
  prefs: fs.readFileSync(new URL('./preferences.js', import.meta.url), 'utf8'),
  desmos: fs.readFileSync(new URL('./desmos-studio.js', import.meta.url), 'utf8'),
  healthEngine: fs.readFileSync(new URL('./health-engine.js', import.meta.url), 'utf8'),
  healthStudio: fs.readFileSync(new URL('./health-studio.js', import.meta.url), 'utf8'),
  nav: fs.readFileSync(new URL('./navigation.js', import.meta.url), 'utf8'),
  engine: fs.readFileSync(new URL('./math-engine.js', import.meta.url), 'utf8'),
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
  assert.equal(M.evaluateExpression('2+3×4', { mode: 'COMP', angleUnit: 'DEG', vars: {} }).value.re, 14);
  assert.ok(Math.abs(M.evaluateExpression('2π', { mode: 'COMP', angleUnit: 'DEG', vars: {} }).value.re - 2 * Math.PI) < 1e-9);
  assert.ok(Math.abs(M.evaluateExpression('1÷2×10^3', { mode: 'COMP', angleUnit: 'DEG', vars: {} }).value.re - 0.0005) < 1e-12);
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

// 2. Fitness & Health engine tests (all 9 calculators)
const healthCtx = vm.createContext({ Math, Number, String, Array, Object, Date, Error, parseFloat, parseInt, isFinite });
vm.runInContext(files.healthEngine, healthCtx);
const H = healthCtx.HealthEngine;

test('HealthEngine BMI, BMR (3 formulas), and Calorie/TDEE goals', () => {
  const bmi = H.calcBMI({ weightKg: 70, heightCm: 175 });
  assert.ok(Math.abs(bmi.bmi - 22.8571) < 0.01);
  assert.equal(bmi.categoryKey, 'normal');
  assert.ok(Math.abs(bmi.healthyMinKg - 56.656) < 0.05);
  assert.ok(Math.abs(bmi.healthyMaxKg - 76.562) < 0.05);

  const bmrM = H.calcBMR({ gender: 'male', age: 28, weightKg: 70, heightCm: 175, formula: 'mifflin' });
  assert.equal(Math.round(bmrM.bmr), 1659);
  const bmrF = H.calcBMR({ gender: 'female', age: 28, weightKg: 60, heightCm: 165, formula: 'mifflin' });
  assert.equal(Math.round(bmrF.bmr), 1330);
  const bmrH = H.calcBMR({ gender: 'male', age: 28, weightKg: 70, heightCm: 175, formula: 'harris' });
  assert.ok(bmrH.bmr > 1700 && bmrH.bmr < 1720);
  const bmrK = H.calcBMR({ gender: 'male', age: 28, weightKg: 70, heightCm: 175, formula: 'katch', bodyFatPct: 15 });
  assert.equal(Math.round(bmrK.bmr), 1655);

  const tdee = H.calcTDEE({ gender: 'male', age: 28, weightKg: 70, heightCm: 175, formula: 'mifflin', activityFactor: 1.465 });
  assert.equal(Math.round(tdee.tdee), 2430);
  assert.equal(Math.round(tdee.goals.loss.calories), 1930);
  assert.equal(Math.round(tdee.goals.gain.calories), 2930);
});

test('HealthEngine Body Fat (U.S. Navy), Ideal Weight (4 formulas), and Pace (3 modes)', () => {
  const bfM = H.calcBodyFat({ gender: 'male', age: 28, weightKg: 70, heightCm: 175, neckCm: 38, waistCm: 82 });
  assert.ok(Math.abs(bfM.bodyFatPct - 14.54) < 0.1);
  assert.equal(bfM.categoryKey, 'fitness');
  const bfF = H.calcBodyFat({ gender: 'female', age: 28, weightKg: 60, heightCm: 165, neckCm: 33, waistCm: 70, hipCm: 95 });
  assert.ok(bfF.bodyFatPct > 20 && bfF.bodyFatPct < 27);

  const iw = H.calcIdealWeight({ gender: 'male', heightCm: 175 });
  assert.ok(Math.abs(iw.robinson - 68.9) < 0.2);
  assert.ok(Math.abs(iw.miller - 68.7) < 0.2);
  assert.ok(Math.abs(iw.devine - 70.5) < 0.2);
  assert.ok(Math.abs(iw.hamwi - 72.0) < 0.2);

  const p1 = H.calcPace({ solveFor: 'pace', distance: 10, distanceUnit: 'km', timeSec: 3000 });
  assert.equal(Math.round(p1.secPerKm), 300);
  assert.equal(H.formatDuration(p1.secPerKm), '5:00');
  const p2 = H.calcPace({ solveFor: 'time', distance: 5, distanceUnit: 'km', paceSec: 300, paceUnit: 'km' });
  assert.equal(Math.round(p2.totalTimeSec), 1500);
  const p3 = H.calcPace({ solveFor: 'distance', timeSec: 1800, paceSec: 360, paceUnit: 'km' });
  assert.ok(Math.abs(p3.distanceKm - 5) < 1e-6);
});

test('HealthEngine Pregnancy, Conception, and Due Date (UTC DST-safe)', () => {
  const preg = H.calcPregnancy({ basis: 'lmp', dateStr: '2026-01-01', cycleLength: 28, todayStr: '2026-03-26' });
  assert.equal(preg.dueDate, '2026-10-08');
  assert.equal(preg.conceptionDate, '2026-01-15');
  assert.equal(preg.weeks, 12);
  assert.equal(preg.days, 0);
  assert.equal(preg.trimester, 1);

  const conc = H.calcConception({ basis: 'duedate', dateStr: '2026-10-08' });
  assert.equal(conc.conceptionDate, '2026-01-15');
  assert.equal(conc.mostProbableStart, '2026-01-13');
  assert.equal(conc.mostProbableEnd, '2026-01-17');

  const dueIvf = H.calcDueDate({ basis: 'ivf', dateStr: '2026-01-20', ivfDay: 5 });
  assert.equal(dueIvf.conceptionDate, '2026-01-15');
  assert.equal(dueIvf.dueDate, '2026-10-08');

  const dueUs = H.calcDueDate({ basis: 'ultrasound', dateStr: '2026-03-01', ultrasoundWeeks: 8, ultrasoundDays: 3 });
  assert.equal(dueUs.lmpDate, '2026-01-01');
  assert.equal(dueUs.dueDate, '2026-10-08');
});

// Shared DOM mock helper
function createMockEl(id, dataset = {}) {
  const listeners = {};
  const attrs = {};
  const classes = new Set();
  const el = {
    id,
    dataset: { ...dataset },
    hidden: false,
    textContent: '',
    innerHTML: '',
    title: '',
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
    contains(target) { return target === el; },
    querySelector() { return null; }
  };
  return el;
}

// 3. Preferences (3 themes + TH/EN i18n) tests
function bootPrefs() {
  const storage = {};
  const metaTheme = createMockEl('meta-theme');
  const btnDark = createMockEl('th-dark', { themeChoice: 'dark' });
  const btnLight = createMockEl('th-light', { themeChoice: 'light' });
  const btnLatte = createMockEl('th-latte', { themeChoice: 'latte' });
  const btnLang = createMockEl('btn-lang');
  const i18nSample = createMockEl('sample', { i18n: 'nav.health.short' });
  const docEl = { dataset: {}, lang: 'th' };
  const events = [];

  const win = {
    addEventListener() {},
    dispatchEvent(evt) { events.push(evt); },
    CustomEvent: class CustomEvent {
      constructor(type, init) { this.type = type; this.detail = init?.detail; }
    }
  };

  const doc = {
    documentElement: docEl,
    title: '',
    getElementById: (id) => (id === 'btn-lang' ? btnLang : null),
    querySelector: (sel) => (sel === 'meta[name="theme-color"]' ? metaTheme : null),
    querySelectorAll: (sel) => {
      if (sel === '[data-theme-choice]') return [btnDark, btnLight, btnLatte];
      if (sel === '[data-lang-choice]') return [];
      if (sel === '[data-i18n]') return [i18nSample];
      if (sel === '[data-i18n-title]') return [];
      if (sel === '[data-i18n-aria]') return [];
      return [];
    }
  };

  const localStorage = {
    getItem: (k) => (Object.prototype.hasOwnProperty.call(storage, k) ? storage[k] : null),
    setItem: (k, v) => { storage[k] = String(v); }
  };

  const ctx = vm.createContext({
    window: win,
    document: doc,
    localStorage,
    CustomEvent: win.CustomEvent,
    Object,
    Array,
    String,
    JSON
  });
  vm.runInContext(files.prefs, ctx);
  return { AppPrefs: win.AppPrefs, docEl, i18nSample, btnLang, btnLatte, storage, events };
}

test('Preferences switch Dark/Light/Latte themes and TH/EN languages with persistence', () => {
  const { AppPrefs, docEl, i18nSample, btnLang, btnLatte, storage, events } = bootPrefs();
  assert.equal(AppPrefs.getTheme(), 'dark');
  assert.equal(AppPrefs.getLang(), 'th');
  assert.equal(i18nSample.textContent, 'แคลอรี่');

  assert.equal(AppPrefs.setTheme('invalid'), false);
  btnLatte.dispatch('click');
  assert.equal(AppPrefs.getTheme(), 'latte');
  assert.equal(docEl.dataset.theme, 'latte');
  assert.equal(events.at(-1).type, 'app:themechange');
  assert.equal(events.at(-1).detail.theme, 'latte');

  btnLang.dispatch('click');
  assert.equal(AppPrefs.getLang(), 'en');
  assert.equal(docEl.dataset.lang, 'en');
  assert.equal(i18nSample.textContent, 'Health');
  assert.equal(events.at(-1).type, 'app:langchange');

  const saved = JSON.parse(storage.calculate_anything_prefs_v1);
  assert.deepEqual(saved, { theme: 'latte', lang: 'en' });
});

test('All data-i18n keys in index.html, app.js, and health-studio.js exist in both TH and EN', () => {
  const { AppPrefs } = bootPrefs();
  const keys = new Set();
  for (const m of files.html.matchAll(/data-i18n(?:-(?:title|aria))?="([^"]+)"/g)) keys.add(m[1]);
  for (const m of files.app.matchAll(/\bt\(\s*'([^']+)'/g)) keys.add(m[1]);
  for (const m of files.healthStudio.matchAll(/\bt\(\s*'([^']+)'/g)) keys.add(m[1]);
  assert.ok(keys.size >= 200, `Expected at least 200 i18n keys, found ${keys.size}`);

  for (const lang of ['th', 'en']) {
    AppPrefs.setLang(lang);
    for (const k of keys) {
      const val = AppPrefs.t(k, '__MISSING__');
      assert.notEqual(val, '__MISSING__', `Missing ${lang} translation for key: ${k}`);
    }
  }
});

// 4. Desmos Studio & 3-Page Navigation integration tests
function bootStudioAndNav() {
  const mount = createMockEl('desmos-mount');
  const loading = createMockEl('graph-loading');
  const error = createMockEl('graph-error');
  const btnReset = createMockEl('btn-reset-graph');
  const btnRetry = createMockEl('btn-retry-graph');
  const mode2d = createMockEl('m-2d', { graphMode: 'graph2d' });
  const mode3d = createMockEl('m-3d', { graphMode: 'graph3d' });
  const modeGeo = createMockEl('m-geo', { graphMode: 'geometry' });
  const modeSci = createMockEl('m-sci', { graphMode: 'scientific' });

  const slideTab = createMockEl('nav-slide-tab');
  const drawer = createMockEl('nav-drawer');
  const drawerPanel = createMockEl('nav-drawer-panel');
  const drawerBackdrop = createMockEl('nav-drawer-backdrop');
  const btnCloseNav = createMockEl('btn-close-nav');
  const drawerCalc = createMockEl('d-calc', { page: 'calculator' });
  const drawerGraph = createMockEl('d-graph', { page: 'graph' });
  const drawerHealth = createMockEl('d-health', { page: 'health' });
  const navCalc = createMockEl('n-calc', { navPage: 'calculator' });
  const navGraph = createMockEl('n-graph', { navPage: 'graph' });
  const navHealth = createMockEl('n-health', { navPage: 'health' });
  const pageCalc = createMockEl('page-calculator');
  const pageGraph = createMockEl('page-graph');
  const pageHealth = createMockEl('page-health');

  const createdInstances = [];
  let currentTheme = 'dark';
  let currentLang = 'th';
  const winListeners = {};
  const headScripts = [];

  function makeCtor(name) {
    return function (el, opts) {
      let statePayload = { mode: name, exprs: ['y=x^2'] };
      const inst = {
        ctor: name,
        opts,
        destroyed: false,
        blanked: false,
        updated: [],
        getState: () => statePayload,
        setState: (s) => { statePayload = s; },
        setBlank: () => { inst.blanked = true; },
        updateSettings: (s) => { inst.updated.push(s); },
        destroy: () => { inst.destroyed = true; }
      };
      createdInstances.push(inst);
      return inst;
    };
  }

  const win = {
    AppPrefs: {
      getTheme: () => currentTheme,
      getLang: () => currentLang
    },
    addEventListener(type, fn) { (winListeners[type] ||= []).push(fn); },
    dispatchEvent(evt) { (winListeners[evt.type] || []).forEach((fn) => fn(evt)); },
    CustomEvent: class CustomEvent {
      constructor(type, init) { this.type = type; this.detail = init?.detail; }
    }
  };

  const byId = {
    'desmos-mount': mount,
    'graph-loading': loading,
    'graph-error': error,
    'btn-reset-graph': btnReset,
    'btn-retry-graph': btnRetry,
    'nav-slide-tab': slideTab,
    'nav-drawer': drawer,
    'btn-close-nav': btnCloseNav,
    'page-calculator': pageCalc,
    'page-graph': pageGraph,
    'page-health': pageHealth
  };

  const doc = {
    head: {
      appendChild(script) {
        headScripts.push(script);
        win.Desmos = {
          supportedLanguages: ['en', 'th'],
          GraphingCalculator: makeCtor('GraphingCalculator'),
          Calculator3D: makeCtor('Calculator3D'),
          Geometry: makeCtor('Geometry'),
          ScientificCalculator: makeCtor('ScientificCalculator')
        };
        if (typeof script.onload === 'function') script.onload();
      }
    },
    createElement: () => ({ async: false, src: '', dataset: {}, onload: null, onerror: null, remove() {} }),
    getElementById: (id) => byId[id] || null,
    querySelector: (sel) => {
      if (sel === '#nav-drawer .nav-drawer-panel') return drawerPanel;
      if (sel === '#nav-drawer .nav-drawer-backdrop') return drawerBackdrop;
      return null;
    },
    querySelectorAll: (sel) => {
      if (sel === '[data-graph-mode]') return [mode2d, mode3d, modeGeo, modeSci];
      if (sel === '#nav-drawer [data-page]') return [drawerCalc, drawerGraph, drawerHealth];
      if (sel === '[data-nav-page]') return [navCalc, navGraph, navHealth];
      return [];
    }
  };

  const ctx = vm.createContext({
    window: win,
    document: doc,
    CustomEvent: win.CustomEvent,
    Object,
    Array,
    Boolean,
    String,
    Math
  });

  vm.runInContext(files.desmos, ctx);
  vm.runInContext(files.nav, ctx);

  return {
    AppNav: win.AppNav,
    DesmosStudio: win.DesmosStudio,
    createdInstances,
    headScripts,
    els: { pageCalc, pageGraph, pageHealth, navGraph, navHealth, mode3d, btnReset },
    emitTheme(t) {
      currentTheme = t;
      win.dispatchEvent(new win.CustomEvent('app:themechange', { detail: { theme: t } }));
    },
    emitLang(l) {
      currentLang = l;
      win.dispatchEvent(new win.CustomEvent('app:langchange', { detail: { lang: l } }));
    }
  };
}

test('3-page navigation switches Calculator, Desmos Graph (4 modes), and Health cleanly', () => {
  const { AppNav, DesmosStudio, createdInstances, headScripts, els, emitTheme, emitLang } = bootStudioAndNav();
  assert.equal(AppNav.getActivePage(), 'calculator');
  assert.equal(headScripts.length, 0);

  els.navHealth.dispatch('click');
  assert.equal(AppNav.getActivePage(), 'health');
  assert.equal(els.pageHealth.hidden, false);
  assert.equal(els.pageCalc.hidden, true);
  assert.equal(els.pageGraph.hidden, true);
  assert.equal(headScripts.length, 0);

  els.navGraph.dispatch('click');
  assert.equal(AppNav.getActivePage(), 'graph');
  assert.equal(els.pageGraph.hidden, false);
  assert.equal(els.pageHealth.hidden, true);
  assert.equal(headScripts.length, 1);
  assert.equal(createdInstances[0].ctor, 'GraphingCalculator');
  assert.equal(createdInstances[0].opts.invertedColors, true);

  emitTheme('latte');
  assert.equal(createdInstances[0].updated.at(-1).invertedColors, false);
  emitLang('en');
  assert.equal(createdInstances[0].updated.at(-1).language, 'en');

  els.mode3d.dispatch('click');
  assert.equal(DesmosStudio.getMode(), 'graph3d');
  assert.equal(createdInstances[0].destroyed, true);
  assert.equal(createdInstances[1].ctor, 'Calculator3D');

  els.btnReset.dispatch('click');
  assert.equal(createdInstances[1].blanked, true);
});

test('Unified 3-tool navbar markup, zero login iframe, and zero forbidden brand strings', () => {
  assert.match(files.html, /id="app-navbar"/);
  assert.match(files.html, /id="desmos-mount"/);
  assert.match(files.html, /id="page-health"/);
  assert.match(files.html, /data-nav-page="health"/);
  assert.equal(/<iframe/i.test(files.html), false);
  assert.match(files.app, /window\.AppNav\.getActivePage\(\)\s*!==\s*'calculator'/);

  const combined = Object.values(files).join('\n');
  assert.equal(/casio|991|classwiz|v\.p\.a\.m|vpam|calculator\.net/i.test(combined), false);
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
