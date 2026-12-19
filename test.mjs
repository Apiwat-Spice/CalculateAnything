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
  toolsEngine: fs.readFileSync(new URL('./tools-engine.js', import.meta.url), 'utf8'),
  toolsStudio: fs.readFileSync(new URL('./tools-studio.js', import.meta.url), 'utf8'),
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

test('HealthEngine Age calculator handles exact years/months/days, leap years, and month-end dates', () => {
  const std = H.calcAge({ birthDateStr: '2000-05-15', asOfDateStr: '2026-12-19' });
  assert.equal(std.years, 26);
  assert.equal(std.months, 7);
  assert.equal(std.days, 4);
  assert.equal(std.totalMonths, 319);
  assert.equal(std.isBirthdayToday, false);
  assert.equal(std.nextBirthdayDate, '2027-05-15');
  assert.equal(std.daysUntilNextBirthday, 147);

  const bday = H.calcAge({ birthDateStr: '1995-12-19', asOfDateStr: '2026-12-19' });
  assert.equal(bday.years, 31);
  assert.equal(bday.months, 0);
  assert.equal(bday.days, 0);
  assert.equal(bday.isBirthdayToday, true);
  assert.equal(bday.daysUntilNextBirthday, 0);

  const monthEnd = H.calcAge({ birthDateStr: '2023-01-31', asOfDateStr: '2023-03-01' });
  assert.equal(monthEnd.years, 0);
  assert.equal(monthEnd.months, 1);
  assert.equal(monthEnd.days, 1);

  const leapNon = H.calcAge({ birthDateStr: '2024-02-29', asOfDateStr: '2025-02-28' });
  assert.equal(leapNon.years, 1);
  assert.equal(leapNon.months, 0);
  assert.equal(leapNon.days, 0);

  const leapBefore = H.calcAge({ birthDateStr: '2024-02-29', asOfDateStr: '2028-02-28' });
  assert.equal(leapBefore.years, 3);
  assert.equal(leapBefore.months, 11);
  assert.equal(leapBefore.days, 30);

  const future = H.calcAge({ birthDateStr: '2030-01-01', asOfDateStr: '2026-12-19' });
  assert.equal(future.error, 'birthInFuture');
});

test('HealthEngine Macros, Daily Water Intake, and 90-min Sleep Cycle', () => {
  const mac = H.calcMacros({ calories: 2000, preset: 'balanced' });
  assert.equal(mac.proteinGrams, 150);
  assert.equal(mac.carbsGrams, 200);
  assert.ok(Math.abs(mac.fatGrams - 600 / 9) < 1e-6);
  assert.equal(H.calcMacros({ calories: 2000, preset: 'custom', proteinPct: 50, carbsPct: 50, fatPct: 10 }).error, 'macroSumNot100');

  const water = H.calcWater({ weightKg: 60, exerciseMin: 30, climate: 'hot' });
  assert.equal(water.totalMl, 60 * 33 + 350 + 500);

  const sleep = H.calcSleep({ mode: 'wakeAt', hour: 6, minute: 30, fallAsleepMin: 15 });
  assert.equal(sleep.suggestions.length, 4);
  assert.equal(sleep.suggestions[0].time, '21:15'); // 6 cycles (9h) + 15m before 06:30
  assert.equal(sleep.suggestions[1].time, '22:45'); // 5 cycles (7.5h) + 15m before 06:30
});

// 2b. ToolsEngine tests (Finance, Everyday, Study & Engineering)
const toolsCtx = vm.createContext({ Math, Number, String, Array, Object, Date, Error, parseFloat, parseInt, isFinite });
vm.runInContext(files.toolsEngine, toolsCtx);
const TE = toolsCtx.ToolsEngine;

test('ToolsEngine Finance: Loan (effective & flat), VAT/WHT, DCA, Split Bill, Thai Tax', () => {
  const eff = TE.calcLoan({ principal: 1000000, downPayment: 0, annualRatePct: 6, termMonths: 120, rateType: 'effective' });
  assert.ok(Math.abs(eff.monthlyPayment - 11102.05) < 0.1);
  const flat = TE.calcLoan({ principal: 600000, downPayment: 100000, annualRatePct: 3, termMonths: 60, rateType: 'flat' });
  assert.equal(flat.loanAmount, 500000);
  assert.equal(flat.totalInterest, 75000);
  assert.ok(Math.abs(flat.monthlyPayment - 575000 / 60) < 0.01);

  const vatEx = TE.calcVatWht({ amount: 10000, mode: 'excludeVat', vatRate: 7, whtRate: 3 });
  assert.ok(Math.abs(vatEx.vatAmount - 700) < 1e-9);
  assert.ok(Math.abs(vatEx.grossAmount - 10700) < 1e-9);
  assert.ok(Math.abs(vatEx.whtAmount - 300) < 1e-9);
  assert.ok(Math.abs(vatEx.netPayable - 10400) < 1e-9);
  const vatIn = TE.calcVatWht({ amount: 10700, mode: 'includeVat', vatRate: 7, whtRate: 3 });
  assert.ok(Math.abs(vatIn.baseAmount - 10000) < 0.01);

  const dca = TE.calcDCA({ initialAmount: 100000, monthlyContribution: 5000, annualReturnPct: 6, years: 10 });
  assert.equal(dca.totalContributed, 700000);
  assert.ok(dca.futureValue > 1000000);

  const bill = TE.calcSplitBill({ subtotal: 1000, serviceChargePct: 10, vatPct: 7, tipAmount: 23, people: 4 });
  assert.ok(Math.abs(bill.grandTotal - 1200) < 0.01);
  assert.ok(Math.abs(bill.perPerson - 300) < 0.01);

  const tax = TE.calcThaiTax({ annualIncome: 600000, expenseMode: 'standard50', personalAllowance: 60000, socialSecurity: 9000, extraDeductions: 31000 });
  // Net = 600k - 100k - 100k = 400k -> 0..150k (0) + 150k..300k (7,500) + 300k..400k (10,000) = 17,500
  assert.equal(tax.netIncome, 400000);
  assert.equal(tax.taxPayable, 17500);
});

test('ToolsEngine Everyday: Unit Converter (Thai area), Electric Bill, Fuel/EV, Percent, Date Diff', () => {
  const area = TE.convertUnit({ category: 'area', value: 1, fromUnit: 'rai', toUnit: 'sqm' });
  assert.equal(area.result, 1600);
  assert.equal(area.thaiArea.rai, 1);
  const area2 = TE.convertUnit({ category: 'area', value: 2100, fromUnit: 'sqm', toUnit: 'sqWa' });
  assert.equal(area2.result, 525);
  assert.equal(area2.thaiArea.rai, 1);
  assert.equal(area2.thaiArea.ngan, 1);
  assert.equal(area2.thaiArea.sqWa, 25);

  const temp = TE.convertUnit({ category: 'temperature', value: 100, fromUnit: 'c', toUnit: 'f' });
  assert.equal(temp.result, 212);

  const elec = TE.calcElectricBill({ watts: 1000, quantity: 1, hoursPerDay: 5, daysPerMonth: 30, ratePerKwh: 4 });
  assert.equal(elec.kwhPerMonth, 150);
  assert.equal(elec.costPerMonth, 600);

  const ev = TE.calcFuelEV({ mode: 'ev', distanceKm: 100, roundTrip: true, evEfficiency: 15, evUnit: 'kwhPer100km', electricityPrice: 4, passengers: 2 });
  assert.equal(ev.totalDistanceKm, 200);
  assert.equal(ev.energyUsed, 30);
  assert.equal(ev.totalCost, 120);
  assert.equal(ev.costPerPerson, 60);

  const disc = TE.calcPercent({ mode: 'discount', price: 1000, discount1: 20, discount2: 10 });
  assert.ok(Math.abs(disc.finalPrice - 720) < 1e-9);
  assert.ok(Math.abs(disc.effectiveDiscountPct - 28) < 1e-9);

  const dd = TE.calcDateDiff({ startDateStr: '2026-12-01', endDateStr: '2026-12-08', includeEndDate: false });
  assert.equal(dd.totalDays, 7);
  assert.equal(dd.workingDays, 5);
  assert.equal(dd.weekendDays, 2);
});

test('ToolsEngine Study & EE: GPA/GPAX, Resistor Color Code, Ohm Law, Divider, Equations', () => {
  const gpa = TE.calcGPA({
    courses: [{ credits: 3, grade: 'A' }, { credits: 3, grade: 'B' }],
    prevGpax: 3.0,
    prevCredits: 6,
    targetGpax: 3.5,
    nextCredits: 6
  });
  assert.equal(gpa.termGpa, 3.5);
  assert.equal(gpa.newGpax, 3.25);
  assert.equal(gpa.requiredGpa, 4.0);

  const r4 = TE.calcResistor({ bands: 4, band1: 'brown', band2: 'black', multiplier: 'red', tolerance: 'gold' });
  assert.equal(r4.ohms, 1000);
  assert.equal(r4.formatted, '1 kΩ');
  assert.equal(r4.tolerancePct, 5);
  const r5 = TE.calcResistor({ bands: 5, band1: 'red', band2: 'red', band3: 'black', multiplier: 'brown', tolerance: 'brown' });
  assert.equal(r5.ohms, 2200);

  const ohm = TE.calcOhmLaw({ solveFor: 'v', i: 2, r: 10 });
  assert.equal(ohm.v, 20);
  assert.equal(ohm.p, 40);

  const div = TE.calcVoltageDivider({ vin: 12, r1: 1000, r2: 2000 });
  assert.equal(div.vout, 8);

  const q = TE.calcEquation({ mode: 'quadratic', a: 1, b: -5, c: 6 });
  assert.equal(q.rootType, 'twoReal');
  assert.equal(q.x1, 3);
  assert.equal(q.x2, 2);

  const l2 = TE.calcEquation({ mode: 'linear2', m2: { a1: 2, b1: 1, c1: 5, a2: 1, b2: -1, c2: 1 } });
  assert.equal(l2.status, 'unique');
  assert.ok(Math.abs(l2.x - 2) < 1e-9);
  assert.ok(Math.abs(l2.y - 1) < 1e-9);

  const l3 = TE.calcEquation({ mode: 'linear3', m3: [[1, 1, 1, 6], [2, -1, 1, 3], [1, 2, -1, 2]] });
  assert.equal(l3.status, 'unique');
  assert.ok(Math.abs(l3.x - 1) < 1e-9);
  assert.ok(Math.abs(l3.y - 2) < 1e-9);
  assert.ok(Math.abs(l3.z - 3) < 1e-9);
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
  assert.equal(i18nSample.textContent, 'สุขภาพ');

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

test('All data-i18n keys in index.html, app.js, health-studio.js, and tools-studio.js exist in both TH and EN', () => {
  const { AppPrefs } = bootPrefs();
  const keys = new Set();
  for (const m of files.html.matchAll(/data-i18n(?:-(?:title|aria))?="([^"]+)"/g)) keys.add(m[1]);
  for (const m of files.app.matchAll(/\bt\(\s*'([^']+)'/g)) keys.add(m[1]);
  for (const m of files.healthStudio.matchAll(/\bt\(\s*'([^']+)'/g)) keys.add(m[1]);
  for (const m of files.toolsStudio.matchAll(/\bt\(\s*'([^']+)'/g)) keys.add(m[1]);
  assert.ok(keys.size >= 350, `Expected at least 350 i18n keys, found ${keys.size}`);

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
  const drawerPreg = createMockEl('d-preg', { page: 'pregnancy' });
  const drawerFinance = createMockEl('d-fin', { page: 'finance' });
  const drawerEveryday = createMockEl('d-ev', { page: 'everyday' });
  const drawerStudy = createMockEl('d-study', { page: 'study' });
  const navCalc = createMockEl('n-calc', { navPage: 'calculator' });
  const navGraph = createMockEl('n-graph', { navPage: 'graph' });
  const navHealth = createMockEl('n-health', { navPage: 'health' });
  const navPreg = createMockEl('n-preg', { navPage: 'pregnancy' });
  const navFinance = createMockEl('n-fin', { navPage: 'finance' });
  const navEveryday = createMockEl('n-ev', { navPage: 'everyday' });
  const navStudy = createMockEl('n-study', { navPage: 'study' });
  const pageCalc = createMockEl('page-calculator');
  const pageGraph = createMockEl('page-graph');
  const pageHealth = createMockEl('page-health');
  const pagePreg = createMockEl('page-pregnancy');
  const pageFinance = createMockEl('page-finance');
  const pageEveryday = createMockEl('page-everyday');
  const pageStudy = createMockEl('page-study');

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
    'page-health': pageHealth,
    'page-pregnancy': pagePreg,
    'page-finance': pageFinance,
    'page-everyday': pageEveryday,
    'page-study': pageStudy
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
      if (sel === '#nav-drawer [data-page]') return [drawerCalc, drawerGraph, drawerHealth, drawerPreg, drawerFinance, drawerEveryday, drawerStudy];
      if (sel === '[data-nav-page]') return [navCalc, navGraph, navHealth, navPreg, navFinance, navEveryday, navStudy];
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
    els: { pageCalc, pageGraph, pageHealth, pagePreg, pageFinance, pageEveryday, pageStudy, navGraph, navHealth, navPreg, navFinance, navEveryday, navStudy, mode3d, btnReset },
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

test('7-page navigation switches all categories including dedicated Pregnancy tab', () => {
  const { AppNav, DesmosStudio, createdInstances, headScripts, els, emitTheme, emitLang } = bootStudioAndNav();
  assert.equal(AppNav.getActivePage(), 'calculator');
  assert.equal(headScripts.length, 0);

  els.navHealth.dispatch('click');
  assert.equal(AppNav.getActivePage(), 'health');
  assert.equal(els.pageHealth.hidden, false);
  assert.equal(els.pagePreg.hidden, true);
  assert.equal(headScripts.length, 0);

  els.navPreg.dispatch('click');
  assert.equal(AppNav.getActivePage(), 'pregnancy');
  assert.equal(els.pagePreg.hidden, false);
  assert.equal(els.pageHealth.hidden, true);

  els.navFinance.dispatch('click');
  assert.equal(AppNav.getActivePage(), 'finance');
  assert.equal(els.pageFinance.hidden, false);

  els.navEveryday.dispatch('click');
  assert.equal(AppNav.getActivePage(), 'everyday');
  assert.equal(els.pageEveryday.hidden, false);

  els.navStudy.dispatch('click');
  assert.equal(AppNav.getActivePage(), 'study');
  assert.equal(els.pageStudy.hidden, false);

  els.navGraph.dispatch('click');
  assert.equal(AppNav.getActivePage(), 'graph');
  assert.equal(els.pageGraph.hidden, false);
  assert.equal(els.pageStudy.hidden, true);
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

test('Unified 7-tab navbar markup, dedicated Pregnancy nav, zero login iframe, and zero forbidden brand strings', () => {
  assert.match(files.html, /id="app-navbar"/);
  assert.match(files.html, /id="desmos-mount"/);
  assert.match(files.html, /id="page-health"/);
  assert.match(files.html, /id="page-pregnancy"/);
  assert.match(files.html, /id="page-finance"/);
  assert.match(files.html, /id="page-everyday"/);
  assert.match(files.html, /id="page-study"/);
  assert.match(files.html, /data-nav-page="pregnancy"/);
  assert.match(files.html, /data-nav-page="finance"/);
  assert.match(files.html, /data-nav-page="everyday"/);
  assert.match(files.html, /data-nav-page="study"/);
  assert.match(files.html, /data-preg-tool="pregnancy"/);
  assert.match(files.html, /data-tools-id="age"/);
  assert.match(files.html, /href="styles\.css\?v=/);
  assert.match(files.html, /src="navigation\.js\?v=/);
  assert.match(files.html, /src="tools-studio\.js\?v=/);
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
