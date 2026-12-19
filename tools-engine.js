/* ==========================================================================
   CalculateAnything Tools Engine (Finance, Everyday, Unit, Study & EE)
   Pure Math & UTC Date Functions — Zero DOM dependencies
   ========================================================================== */

(function (root) {
  'use strict';

  const MS_PER_DAY = 86400000;

  function isNum(n) {
    return typeof n === 'number' && Number.isFinite(n);
  }

  function isPos(n) {
    return isNum(n) && n > 0;
  }

  function isNonNeg(n) {
    return isNum(n) && n >= 0;
  }

  function pad2(n) {
    return String(n).padStart(2, '0');
  }

  function parseUtcDate(yyyyMmDd) {
    if (typeof yyyyMmDd !== 'string') return null;
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(yyyyMmDd.trim());
    if (!m) return null;
    const y = Number(m[1]);
    const mo = Number(m[2]);
    const d = Number(m[3]);
    if (mo < 1 || mo > 12 || d < 1 || d > 31) return null;
    const dt = new Date(Date.UTC(y, mo - 1, d));
    if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== mo - 1 || dt.getUTCDate() !== d) {
      return null;
    }
    return dt;
  }

  function daysInUtcMonth(year, monthIndex) {
    return new Date(Date.UTC(year, monthIndex + 1, 0)).getUTCDate();
  }

  function addUtcMonthsClamped(date, monthsToAdd) {
    const totalMonths = date.getUTCFullYear() * 12 + date.getUTCMonth() + monthsToAdd;
    const year = Math.floor(totalMonths / 12);
    const monthIndex = ((totalMonths % 12) + 12) % 12;
    const day = Math.min(date.getUTCDate(), daysInUtcMonth(year, monthIndex));
    return new Date(Date.UTC(year, monthIndex, day));
  }

  /* ===================== 1. FINANCE CALCULATORS ===================== */

  function calcLoan({
    principal,
    downPayment = 0,
    annualRatePct = 0,
    termMonths,
    rateType = 'effective'
  } = {}) {
    if (!isPos(principal) || !isNonNeg(downPayment) || !isNonNeg(annualRatePct) || !isPos(termMonths)) {
      return { error: 'invalidInput' };
    }
    const n = Math.round(termMonths);
    if (n < 1 || n > 600) return { error: 'invalidInput' };
    const loanAmount = principal - downPayment;
    if (loanAmount <= 0) return { error: 'downPaymentTooHigh' };

    const years = n / 12;
    let monthlyPayment;
    let totalInterest;
    let totalPayment;
    const schedule = [];

    if (rateType === 'flat') {
      totalInterest = loanAmount * (annualRatePct / 100) * years;
      totalPayment = loanAmount + totalInterest;
      monthlyPayment = totalPayment / n;

      const monthlyPrincipal = loanAmount / n;
      const monthlyInterest = totalInterest / n;
      let balance = loanAmount;
      const totalYears = Math.ceil(n / 12);
      for (let yr = 1; yr <= totalYears; yr += 1) {
        const monthsThisYear = Math.min(12, n - (yr - 1) * 12);
        const pPaid = monthlyPrincipal * monthsThisYear;
        const iPaid = monthlyInterest * monthsThisYear;
        balance = Math.max(0, balance - pPaid);
        schedule.push({ year: yr, principalPaid: pPaid, interestPaid: iPaid, balance });
      }
    } else {
      const r = (annualRatePct / 100) / 12;
      if (r === 0) {
        monthlyPayment = loanAmount / n;
      } else {
        const factor = Math.pow(1 + r, n);
        monthlyPayment = loanAmount * (r * factor) / (factor - 1);
      }
      totalPayment = monthlyPayment * n;
      totalInterest = Math.max(0, totalPayment - loanAmount);

      let balance = loanAmount;
      let yearPrincipal = 0;
      let yearInterest = 0;
      for (let m = 1; m <= n; m += 1) {
        const interest = balance * r;
        const principalPart = Math.min(balance, monthlyPayment - interest);
        balance = Math.max(0, balance - principalPart);
        yearPrincipal += principalPart;
        yearInterest += interest;
        if (m % 12 === 0 || m === n) {
          schedule.push({
            year: Math.ceil(m / 12),
            principalPaid: yearPrincipal,
            interestPaid: yearInterest,
            balance
          });
          yearPrincipal = 0;
          yearInterest = 0;
        }
      }
    }

    return {
      rateType,
      principal,
      downPayment,
      loanAmount,
      termMonths: n,
      annualRatePct,
      monthlyPayment,
      totalInterest,
      totalPayment,
      totalCostWithDown: totalPayment + downPayment,
      schedule
    };
  }

  function calcVatWht({ amount, mode = 'excludeVat', vatRate = 7, whtRate = 3 } = {}) {
    if (!isNonNeg(amount) || !isNonNeg(vatRate) || !isNonNeg(whtRate)) {
      return { error: 'invalidInput' };
    }
    const vatFactor = vatRate / 100;
    const whtFactor = whtRate / 100;

    let baseAmount;
    let vatAmount;
    let grossAmount;
    if (mode === 'includeVat') {
      grossAmount = amount;
      baseAmount = amount / (1 + vatFactor);
      vatAmount = grossAmount - baseAmount;
    } else {
      baseAmount = amount;
      vatAmount = baseAmount * vatFactor;
      grossAmount = baseAmount + vatAmount;
    }
    const whtAmount = baseAmount * whtFactor;
    const netPayable = grossAmount - whtAmount;

    return {
      mode,
      vatRate,
      whtRate,
      baseAmount,
      vatAmount,
      grossAmount,
      whtAmount,
      netPayable
    };
  }

  function calcDCA({
    initialAmount = 0,
    monthlyContribution = 0,
    annualReturnPct = 7,
    years = 10
  } = {}) {
    if (!isNonNeg(initialAmount) || !isNonNeg(monthlyContribution) || !isNum(annualReturnPct) || !isPos(years)) {
      return { error: 'invalidInput' };
    }
    if (initialAmount === 0 && monthlyContribution === 0) return { error: 'invalidInput' };
    const totalYears = Math.round(years);
    if (totalYears < 1 || totalYears > 80) return { error: 'invalidInput' };

    const r = (annualReturnPct / 100) / 12;
    let balance = initialAmount;
    let contributed = initialAmount;
    const yearly = [];

    for (let yr = 1; yr <= totalYears; yr += 1) {
      for (let m = 1; m <= 12; m += 1) {
        balance = balance * (1 + r) + monthlyContribution;
        contributed += monthlyContribution;
      }
      yearly.push({
        year: yr,
        contributed,
        profit: balance - contributed,
        balance
      });
    }

    const totalProfit = balance - contributed;
    const profitPct = contributed > 0 ? (totalProfit / contributed) * 100 : 0;

    return {
      futureValue: balance,
      totalContributed: contributed,
      totalProfit,
      profitPct,
      years: totalYears,
      yearly
    };
  }

  function calcSplitBill({
    subtotal,
    serviceChargePct = 10,
    vatPct = 7,
    tipAmount = 0,
    people = 2
  } = {}) {
    if (
      !isNonNeg(subtotal) ||
      !isNonNeg(serviceChargePct) ||
      !isNonNeg(vatPct) ||
      !isNonNeg(tipAmount) ||
      !isPos(people)
    ) {
      return { error: 'invalidInput' };
    }
    const count = Math.max(1, Math.round(people));
    const serviceCharge = subtotal * (serviceChargePct / 100);
    const taxableBase = subtotal + serviceCharge;
    const vatAmount = taxableBase * (vatPct / 100);
    const grandTotal = taxableBase + vatAmount + tipAmount;
    const perPerson = grandTotal / count;

    return {
      subtotal,
      serviceCharge,
      vatAmount,
      tipAmount,
      grandTotal,
      people: count,
      perPerson
    };
  }

  const THAI_TAX_BRACKETS = Object.freeze([
    Object.freeze({ min: 0,       max: 150000,   rate: 0 }),
    Object.freeze({ min: 150000,  max: 300000,   rate: 5 }),
    Object.freeze({ min: 300000,  max: 500000,   rate: 10 }),
    Object.freeze({ min: 500000,  max: 750000,   rate: 15 }),
    Object.freeze({ min: 750000,  max: 1000000,  rate: 20 }),
    Object.freeze({ min: 1000000, max: 2000000,  rate: 25 }),
    Object.freeze({ min: 2000000, max: 5000000,  rate: 30 }),
    Object.freeze({ min: 5000000, max: Infinity, rate: 35 })
  ]);

  function calcThaiTax({
    annualIncome,
    expenseMode = 'standard50',
    customExpense = 0,
    personalAllowance = 60000,
    socialSecurity = 9000,
    extraDeductions = 0
  } = {}) {
    if (
      !isNonNeg(annualIncome) ||
      !isNonNeg(customExpense) ||
      !isNonNeg(personalAllowance) ||
      !isNonNeg(socialSecurity) ||
      !isNonNeg(extraDeductions)
    ) {
      return { error: 'invalidInput' };
    }

    const expenseDeducted = expenseMode === 'custom'
      ? Math.min(annualIncome, customExpense)
      : Math.min(100000, annualIncome * 0.5);
    const totalAllowances = personalAllowance + socialSecurity + extraDeductions;
    const netIncome = Math.max(0, annualIncome - expenseDeducted - totalAllowances);

    let taxPayable = 0;
    let marginalRatePct = 0;
    const brackets = THAI_TAX_BRACKETS.map((b) => {
      const taxableInBracket = Math.max(0, Math.min(netIncome, b.max) - b.min);
      const tax = taxableInBracket * (b.rate / 100);
      taxPayable += tax;
      if (netIncome > b.min) marginalRatePct = b.rate;
      return {
        min: b.min,
        max: b.max,
        rate: b.rate,
        taxable: taxableInBracket,
        tax
      };
    });

    const effectiveRatePct = annualIncome > 0 ? (taxPayable / annualIncome) * 100 : 0;

    return {
      annualIncome,
      expenseDeducted,
      totalAllowances,
      netIncome,
      taxPayable,
      monthlyTax: taxPayable / 12,
      effectiveRatePct,
      marginalRatePct,
      brackets
    };
  }

  /* ===================== 2. EVERYDAY CALCULATORS ===================== */

  const UNIT_DEFS = Object.freeze({
    length: Object.freeze([
      { id: 'm',  factor: 1 },
      { id: 'km', factor: 1000 },
      { id: 'cm', factor: 0.01 },
      { id: 'mm', factor: 0.001 },
      { id: 'in', factor: 0.0254 },
      { id: 'ft', factor: 0.3048 },
      { id: 'yd', factor: 0.9144 },
      { id: 'mi', factor: 1609.344 }
    ]),
    weight: Object.freeze([
      { id: 'kg', factor: 1 },
      { id: 'g',  factor: 0.001 },
      { id: 'mg', factor: 0.000001 },
      { id: 't',  factor: 1000 },
      { id: 'lb', factor: 0.45359237 },
      { id: 'oz', factor: 0.028349523125 },
      { id: 'kheed', factor: 0.1 }
    ]),
    area: Object.freeze([
      { id: 'sqm',  factor: 1 },
      { id: 'sqWa', factor: 4 },
      { id: 'ngan', factor: 400 },
      { id: 'rai',  factor: 1600 },
      { id: 'sqkm', factor: 1000000 },
      { id: 'sqft', factor: 0.09290304 },
      { id: 'acre', factor: 4046.8564224 },
      { id: 'ha',   factor: 10000 }
    ]),
    volume: Object.freeze([
      { id: 'l',    factor: 1 },
      { id: 'ml',   factor: 0.001 },
      { id: 'm3',   factor: 1000 },
      { id: 'cup',  factor: 0.2365882365 },
      { id: 'tbsp', factor: 0.0147867648 },
      { id: 'gal',  factor: 3.785411784 }
    ]),
    temperature: Object.freeze([
      { id: 'c' },
      { id: 'f' },
      { id: 'k' }
    ]),
    speed: Object.freeze([
      { id: 'kmh', factor: 1 / 3.6 },
      { id: 'ms',  factor: 1 },
      { id: 'mph', factor: 0.44704 },
      { id: 'kt',  factor: 0.5144444444 }
    ]),
    data: Object.freeze([
      { id: 'b',  factor: 1 },
      { id: 'kb', factor: 1024 },
      { id: 'mb', factor: 1024 * 1024 },
      { id: 'gb', factor: 1024 * 1024 * 1024 },
      { id: 'tb', factor: 1024 * 1024 * 1024 * 1024 }
    ])
  });

  function convertTemperature(value, fromUnit, toUnit) {
    let c;
    if (fromUnit === 'f') c = (value - 32) * (5 / 9);
    else if (fromUnit === 'k') c = value - 273.15;
    else c = value;

    if (toUnit === 'f') return c * (9 / 5) + 32;
    if (toUnit === 'k') return c + 273.15;
    return c;
  }

  function convertUnit({ category = 'area', value, fromUnit, toUnit } = {}) {
    if (!isNum(value)) return { error: 'invalidInput' };
    const defs = UNIT_DEFS[category];
    if (!defs) return { error: 'invalidInput' };

    const fromDef = defs.find((u) => u.id === fromUnit) || defs[0];
    const toDef = defs.find((u) => u.id === toUnit) || defs[1] || defs[0];

    let result;
    let allConversions;
    let thaiArea = null;

    if (category === 'temperature') {
      result = convertTemperature(value, fromDef.id, toDef.id);
      allConversions = defs.map((u) => ({
        id: u.id,
        value: convertTemperature(value, fromDef.id, u.id)
      }));
    } else {
      const baseVal = value * fromDef.factor;
      result = baseVal / toDef.factor;
      allConversions = defs.map((u) => ({
        id: u.id,
        value: baseVal / u.factor
      }));

      if (category === 'area' && baseVal >= 0) {
        const totalSqWa = baseVal / 4;
        const rai = Math.floor(totalSqWa / 400);
        const remAfterRai = totalSqWa - rai * 400;
        const ngan = Math.floor(remAfterRai / 100);
        const sqWa = remAfterRai - ngan * 100;
        thaiArea = { rai, ngan, sqWa, sqm: baseVal };
      }
    }

    return {
      category,
      fromUnit: fromDef.id,
      toUnit: toDef.id,
      value,
      result,
      allConversions,
      thaiArea
    };
  }

  function calcElectricBill({
    watts,
    quantity = 1,
    hoursPerDay = 8,
    daysPerMonth = 30,
    ratePerKwh = 4.18
  } = {}) {
    if (
      !isPos(watts) ||
      !isPos(quantity) ||
      !isNonNeg(hoursPerDay) || hoursPerDay > 24 ||
      !isPos(daysPerMonth) || daysPerMonth > 31 ||
      !isNonNeg(ratePerKwh)
    ) {
      return { error: 'invalidInput' };
    }
    const kwhPerDay = (watts * quantity * hoursPerDay) / 1000;
    const kwhPerMonth = kwhPerDay * daysPerMonth;
    const kwhPerYear = kwhPerMonth * 12;
    const costPerDay = kwhPerDay * ratePerKwh;
    const costPerMonth = kwhPerMonth * ratePerKwh;
    const costPerYear = kwhPerYear * ratePerKwh;

    return {
      totalWatts: watts * quantity,
      kwhPerDay,
      kwhPerMonth,
      kwhPerYear,
      costPerDay,
      costPerMonth,
      costPerYear
    };
  }

  function calcFuelEV({
    mode = 'fuel',
    distanceKm,
    roundTrip = false,
    efficiency = 15,
    fuelPrice = 36,
    evEfficiency = 6.5,
    evUnit = 'kmPerKwh',
    electricityPrice = 4.18,
    passengers = 1
  } = {}) {
    if (!isPos(distanceKm) || !isPos(passengers)) return { error: 'invalidInput' };
    const totalDistanceKm = roundTrip ? distanceKm * 2 : distanceKm;
    const count = Math.max(1, Math.round(passengers));

    let energyUsed;
    let totalCost;
    if (mode === 'ev') {
      if (!isPos(evEfficiency) || !isNonNeg(electricityPrice)) return { error: 'invalidInput' };
      energyUsed = evUnit === 'kwhPer100km'
        ? (totalDistanceKm / 100) * evEfficiency
        : totalDistanceKm / evEfficiency;
      totalCost = energyUsed * electricityPrice;
    } else {
      if (!isPos(efficiency) || !isNonNeg(fuelPrice)) return { error: 'invalidInput' };
      energyUsed = totalDistanceKm / efficiency;
      totalCost = energyUsed * fuelPrice;
    }

    return {
      mode,
      totalDistanceKm,
      energyUsed,
      totalCost,
      costPerKm: totalCost / totalDistanceKm,
      passengers: count,
      costPerPerson: totalCost / count
    };
  }

  function calcPercent({
    mode = 'discount',
    price = 1000,
    discount1 = 20,
    discount2 = 0,
    cost = 500,
    sellingPrice = 750,
    markupPct = 40,
    x = 25,
    y = 200
  } = {}) {
    if (mode === 'discount') {
      if (!isNonNeg(price) || !isNum(discount1) || discount1 < 0 || discount1 > 100 || !isNum(discount2) || discount2 < 0 || discount2 > 100) {
        return { error: 'invalidInput' };
      }
      const after1 = price * (1 - discount1 / 100);
      const finalPrice = after1 * (1 - discount2 / 100);
      const savedAmount = price - finalPrice;
      const effectiveDiscountPct = price > 0 ? (savedAmount / price) * 100 : 0;
      return { mode, price, after1, finalPrice, savedAmount, effectiveDiscountPct };
    }

    if (mode === 'margin') {
      if (!isNonNeg(cost) || !isPos(sellingPrice)) return { error: 'invalidInput' };
      const profit = sellingPrice - cost;
      const marginPct = (profit / sellingPrice) * 100;
      const calcMarkupPct = cost > 0 ? (profit / cost) * 100 : Infinity;
      return { mode, cost, sellingPrice, profit, marginPct, markupPct: calcMarkupPct };
    }

    if (mode === 'markup') {
      if (!isNonNeg(cost) || !isNum(markupPct)) return { error: 'invalidInput' };
      const calcSell = cost * (1 + markupPct / 100);
      const profit = calcSell - cost;
      const marginPct = calcSell > 0 ? (profit / calcSell) * 100 : 0;
      return { mode, cost, markupPct, sellingPrice: calcSell, profit, marginPct };
    }

    if (!isNum(x) || !isNum(y)) return { error: 'invalidInput' };
    const xPctOfY = (x / 100) * y;
    const xIsWhatPctOfY = y !== 0 ? (x / y) * 100 : NaN;
    const pctChange = x !== 0 ? ((y - x) / Math.abs(x)) * 100 : NaN;
    return { mode: 'basic', x, y, xPctOfY, xIsWhatPctOfY, pctChange };
  }

  function calcDateDiff({ startDateStr, endDateStr, includeEndDate = false } = {}) {
    const startRaw = parseUtcDate(startDateStr);
    const endRaw = parseUtcDate(endDateStr);
    if (!startRaw || !endRaw) return { error: 'invalidDate' };

    const isReversed = startRaw.getTime() > endRaw.getTime();
    const start = isReversed ? endRaw : startRaw;
    const end = isReversed ? startRaw : endRaw;

    const rawDays = Math.round((end.getTime() - start.getTime()) / MS_PER_DAY);
    const totalDays = rawDays + (includeEndDate ? 1 : 0);

    let totalMonths = (end.getUTCFullYear() - start.getUTCFullYear()) * 12 + (end.getUTCMonth() - start.getUTCMonth());
    let anchor = addUtcMonthsClamped(start, totalMonths);
    if (anchor.getTime() > end.getTime()) {
      totalMonths -= 1;
      anchor = addUtcMonthsClamped(start, totalMonths);
    }
    const years = Math.floor(totalMonths / 12);
    const months = totalMonths % 12;
    const days = Math.round((end.getTime() - anchor.getTime()) / MS_PER_DAY);

    // O(1) weekday & weekend count across [start, end) or [start, end]
    const spanDays = totalDays;
    const fullWeeks = Math.floor(spanDays / 7);
    const remDays = spanDays % 7;
    let workingDays = fullWeeks * 5;
    let weekendDays = fullWeeks * 2;
    const startDow = start.getUTCDay(); // 0=Sun..6=Sat
    for (let i = 0; i < remDays; i += 1) {
      const dow = (startDow + i) % 7;
      if (dow === 0 || dow === 6) weekendDays += 1;
      else workingDays += 1;
    }

    return {
      isReversed,
      totalDays,
      years,
      months,
      days,
      weeks: Math.floor(totalDays / 7),
      remainingDays: totalDays % 7,
      workingDays,
      weekendDays
    };
  }

  /* ===================== 3. STUDY & ENGINEERING ===================== */

  const GRADE_POINTS = Object.freeze({
    'A':  4.0,
    'B+': 3.5,
    'B':  3.0,
    'C+': 2.5,
    'C':  2.0,
    'D+': 1.5,
    'D':  1.0,
    'F':  0.0
  });

  function calcGPA({ courses = [], prevGpax = 0, prevCredits = 0, targetGpax, nextCredits } = {}) {
    if (!Array.isArray(courses) || courses.length === 0) return { error: 'invalidInput' };
    if (!isNonNeg(prevGpax) || prevGpax > 4 || !isNonNeg(prevCredits)) return { error: 'invalidInput' };

    let termCredits = 0;
    let termPoints = 0;
    for (let i = 0; i < courses.length; i += 1) {
      const c = courses[i];
      const cr = Number(c.credits);
      const gp = Object.prototype.hasOwnProperty.call(GRADE_POINTS, c.grade)
        ? GRADE_POINTS[c.grade]
        : Number(c.grade);
      if (!isPos(cr) || !isNonNeg(gp) || gp > 4) return { error: 'invalidInput' };
      termCredits += cr;
      termPoints += cr * gp;
    }

    if (termCredits <= 0) return { error: 'invalidInput' };
    const termGpa = termPoints / termCredits;
    const totalCredits = prevCredits + termCredits;
    const totalPoints = prevGpax * prevCredits + termPoints;
    const newGpax = totalPoints / totalCredits;

    let requiredGpa = null;
    let isAchievable = null;
    if (isNum(targetGpax) && targetGpax >= 0 && targetGpax <= 4 && isPos(nextCredits)) {
      const reqPoints = targetGpax * (totalCredits + nextCredits) - totalPoints;
      requiredGpa = reqPoints / nextCredits;
      isAchievable = requiredGpa <= 4.0001;
    }

    return {
      termCredits,
      termGpa,
      totalCredits,
      newGpax,
      requiredGpa,
      isAchievable
    };
  }

  const RESISTOR_COLORS = Object.freeze({
    black:  Object.freeze({ digit: 0, mult: 1,          tol: null, hex: '#1a1d24' }),
    brown:  Object.freeze({ digit: 1, mult: 10,         tol: 1,    hex: '#7c4722' }),
    red:    Object.freeze({ digit: 2, mult: 100,        tol: 2,    hex: '#d92b2b' }),
    orange: Object.freeze({ digit: 3, mult: 1000,       tol: null, hex: '#f07b1d' }),
    yellow: Object.freeze({ digit: 4, mult: 10000,      tol: null, hex: '#ecc825' }),
    green:  Object.freeze({ digit: 5, mult: 100000,     tol: 0.5,  hex: '#229a48' }),
    blue:   Object.freeze({ digit: 6, mult: 1000000,    tol: 0.25, hex: '#2563eb' }),
    violet: Object.freeze({ digit: 7, mult: 10000000,   tol: 0.1,  hex: '#7c3aed' }),
    grey:   Object.freeze({ digit: 8, mult: 100000000,  tol: 0.05, hex: '#71717a' }),
    white:  Object.freeze({ digit: 9, mult: 1000000000, tol: null, hex: '#f4f4f5' }),
    gold:   Object.freeze({ digit: null, mult: 0.1,     tol: 5,    hex: '#c9a227' }),
    silver: Object.freeze({ digit: null, mult: 0.01,    tol: 10,   hex: '#a8b0bd' })
  });

  function formatOhms(ohms) {
    if (!isNum(ohms)) return '—';
    const abs = Math.abs(ohms);
    const trim = (v) => Number(v.toFixed(3)).toString();
    if (abs >= 1e9) return `${trim(ohms / 1e9)} GΩ`;
    if (abs >= 1e6) return `${trim(ohms / 1e6)} MΩ`;
    if (abs >= 1e3) return `${trim(ohms / 1e3)} kΩ`;
    return `${trim(ohms)} Ω`;
  }

  function calcResistor({
    bands = 4,
    band1 = 'brown',
    band2 = 'black',
    band3 = 'black',
    multiplier = 'red',
    tolerance = 'gold'
  } = {}) {
    const c1 = RESISTOR_COLORS[band1];
    const c2 = RESISTOR_COLORS[band2];
    const c3 = RESISTOR_COLORS[band3];
    const cm = RESISTOR_COLORS[multiplier];
    const ct = RESISTOR_COLORS[tolerance];
    if (!c1 || c1.digit === null || !c2 || c2.digit === null || !cm || !ct || ct.tol === null) {
      return { error: 'invalidInput' };
    }
    let sig;
    if (bands === 5) {
      if (!c3 || c3.digit === null) return { error: 'invalidInput' };
      sig = c1.digit * 100 + c2.digit * 10 + c3.digit;
    } else {
      sig = c1.digit * 10 + c2.digit;
    }
    const ohms = sig * cm.mult;
    const tolPct = ct.tol;
    const minOhms = ohms * (1 - tolPct / 100);
    const maxOhms = ohms * (1 + tolPct / 100);

    return {
      bands: bands === 5 ? 5 : 4,
      ohms,
      formatted: formatOhms(ohms),
      tolerancePct: tolPct,
      minOhms,
      maxOhms,
      minFormatted: formatOhms(minOhms),
      maxFormatted: formatOhms(maxOhms)
    };
  }

  function calcOhmLaw({ solveFor = 'v', v, i, r } = {}) {
    if (solveFor === 'v') {
      if (!isNum(i) || !isPos(r)) return { error: 'invalidInput' };
      const vv = i * r;
      return { solveFor, v: vv, i, r, p: vv * i };
    }
    if (solveFor === 'i') {
      if (!isNum(v) || !isPos(r)) return { error: 'invalidInput' };
      const ii = v / r;
      return { solveFor, v, i: ii, r, p: v * ii };
    }
    if (!isNum(v) || !isNum(i) || i === 0) return { error: 'invalidInput' };
    const rr = v / i;
    if (rr < 0) return { error: 'invalidInput' };
    return { solveFor: 'r', v, i, r: rr, p: v * i };
  }

  function calcVoltageDivider({ vin, r1, r2 } = {}) {
    if (!isNum(vin) || !isNonNeg(r1) || !isNonNeg(r2) || (r1 + r2) <= 0) {
      return { error: 'invalidInput' };
    }
    const totalR = r1 + r2;
    const ratio = r2 / totalR;
    const vout = vin * ratio;
    const currentA = vin / totalR;
    const powerW = (vin * vin) / totalR;
    return {
      vin,
      r1,
      r2,
      vout,
      ratio,
      currentMa: currentA * 1000,
      powerMw: powerW * 1000
    };
  }

  function calcEquation({ mode = 'quadratic', a, b, c, m2, m3 } = {}) {
    if (mode === 'quadratic') {
      if (!isNum(a) || !isNum(b) || !isNum(c) || a === 0) return { error: 'invalidQuadratic' };
      const disc = b * b - 4 * a * c;
      const vx = -b / (2 * a);
      const vy = a * vx * vx + b * vx + c;
      if (disc > 1e-12) {
        const sd = Math.sqrt(disc);
        return {
          mode,
          discriminant: disc,
          rootType: 'twoReal',
          x1: (-b + sd) / (2 * a),
          x2: (-b - sd) / (2 * a),
          vertex: { x: vx, y: vy }
        };
      }
      if (Math.abs(disc) <= 1e-12) {
        return {
          mode,
          discriminant: 0,
          rootType: 'oneReal',
          x1: vx,
          x2: vx,
          vertex: { x: vx, y: vy }
        };
      }
      const imag = Math.sqrt(-disc) / (2 * a);
      return {
        mode,
        discriminant: disc,
        rootType: 'complex',
        realPart: vx,
        imagPart: Math.abs(imag),
        vertex: { x: vx, y: vy }
      };
    }

    if (mode === 'linear2') {
      if (!m2) return { error: 'invalidInput' };
      const { a1, b1, c1, a2, b2, c2 } = m2;
      if (![a1, b1, c1, a2, b2, c2].every(isNum)) return { error: 'invalidInput' };
      const det = a1 * b2 - a2 * b1;
      const detX = c1 * b2 - c2 * b1;
      const detY = a1 * c2 - a2 * c1;
      if (Math.abs(det) < 1e-12) {
        if (Math.abs(detX) < 1e-12 && Math.abs(detY) < 1e-12) {
          return { mode, status: 'infinite' };
        }
        return { mode, status: 'none' };
      }
      return {
        mode,
        status: 'unique',
        det,
        x: detX / det,
        y: detY / det
      };
    }

    if (mode === 'linear3') {
      if (!Array.isArray(m3) || m3.length !== 3) return { error: 'invalidInput' };
      const aug = m3.map((row) => row.map(Number));
      for (let r = 0; r < 3; r += 1) {
        if (!Array.isArray(aug[r]) || aug[r].length !== 4 || !aug[r].every(isNum)) {
          return { error: 'invalidInput' };
        }
      }
      // Gaussian elimination with partial pivoting
      for (let col = 0; col < 3; col += 1) {
        let pivot = col;
        for (let r = col + 1; r < 3; r += 1) {
          if (Math.abs(aug[r][col]) > Math.abs(aug[pivot][col])) pivot = r;
        }
        if (Math.abs(aug[pivot][col]) < 1e-12) {
          return { mode, status: 'singular' };
        }
        if (pivot !== col) {
          const tmp = aug[col];
          aug[col] = aug[pivot];
          aug[pivot] = tmp;
        }
        const div = aug[col][col];
        for (let k = col; k < 4; k += 1) aug[col][k] /= div;
        for (let r = 0; r < 3; r += 1) {
          if (r === col) continue;
          const factor = aug[r][col];
          for (let k = col; k < 4; k += 1) {
            aug[r][k] -= factor * aug[col][k];
          }
        }
      }
      return {
        mode,
        status: 'unique',
        x: aug[0][3],
        y: aug[1][3],
        z: aug[2][3]
      };
    }

    return { error: 'invalidInput' };
  }

  const ToolsEngine = Object.freeze({
    THAI_TAX_BRACKETS,
    UNIT_DEFS,
    GRADE_POINTS,
    RESISTOR_COLORS,
    formatOhms,
    calcLoan,
    calcVatWht,
    calcDCA,
    calcSplitBill,
    calcThaiTax,
    convertUnit,
    calcElectricBill,
    calcFuelEV,
    calcPercent,
    calcDateDiff,
    calcGPA,
    calcResistor,
    calcOhmLaw,
    calcVoltageDivider,
    calcEquation
  });

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = ToolsEngine;
  }
  if (root && typeof root === 'object') {
    root.ToolsEngine = ToolsEngine;
  }
})(typeof window !== 'undefined' ? window : globalThis);
