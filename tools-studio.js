/* ==========================================================================
   CalculateAnything Tools Studio UI Controller
   Powers Finance (5), Everyday (6), and Study & Engineering (3) categories
   ========================================================================== */

(function () {
  'use strict';

  const T = window.ToolsEngine;
  const H = window.HealthEngine;

  const CATEGORIES = Object.freeze({
    finance:  Object.freeze({ workspaceId: 'finance-workspace',  tools: ['loan', 'vat', 'dca', 'splitbill', 'thaitax'] }),
    everyday: Object.freeze({ workspaceId: 'everyday-workspace', tools: ['unit', 'electric', 'fuel', 'percent', 'datediff', 'age'] }),
    study:    Object.freeze({ workspaceId: 'study-workspace',    tools: ['gpa', 'resistor', 'equation'] })
  });

  const TITLE_KEYS = Object.freeze({
    loan:      'finance.title.loan',
    vat:       'finance.title.vat',
    dca:       'finance.title.dca',
    splitbill: 'finance.title.splitbill',
    thaitax:   'finance.title.thaitax',
    unit:      'everyday.title.unit',
    electric:  'everyday.title.electric',
    fuel:      'everyday.title.fuel',
    percent:   'everyday.title.percent',
    datediff:  'everyday.title.datediff',
    age:       'health.title.age',
    gpa:       'study.title.gpa',
    resistor:  'study.title.resistor',
    equation:  'study.title.equation'
  });

  const STRING_FIELDS = new Set([
    'rateType', 'mode', 'expenseMode', 'category', 'fromUnit', 'toUnit',
    'evUnit', 'startDateStr', 'endDateStr', 'birthDateStr', 'asOfDateStr',
    'subMode', 'band1', 'band2', 'band3', 'multiplier', 'tolerance', 'solveFor'
  ]);

  const BOOL_FIELDS = new Set(['roundTrip', 'includeEndDate']);

  function t(key, fallback) {
    return window.AppPrefs ? window.AppPrefs.t(key, fallback) : (fallback || key);
  }

  function getLang() {
    return window.AppPrefs ? window.AppPrefs.getLang() : 'th';
  }

  function esc(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function safeAttr(n) {
    return Number.isFinite(n) ? String(n) : '';
  }

  function fmt(n, digits = 2) {
    if (!Number.isFinite(n)) return '—';
    return n.toLocaleString(getLang() === 'th' ? 'th-TH' : 'en-US', {
      minimumFractionDigits: digits,
      maximumFractionDigits: digits
    });
  }

  function fmtInt(n) {
    if (!Number.isFinite(n)) return '—';
    return Math.round(n).toLocaleString(getLang() === 'th' ? 'th-TH' : 'en-US');
  }

  function fmtSmart(n) {
    if (!Number.isFinite(n)) return '—';
    const abs = Math.abs(n);
    if (abs === 0) return '0';
    if (abs >= 1e9 || abs < 1e-4) return n.toExponential(4);
    const digits = abs >= 100 ? 2 : (abs >= 1 ? 4 : 6);
    return Number(n.toFixed(digits)).toLocaleString(getLang() === 'th' ? 'th-TH' : 'en-US', {
      maximumFractionDigits: digits
    });
  }

  function fmtDateDisplay(yyyyMmDd) {
    const d = H.parseUtcDate(yyyyMmDd);
    if (!d) return yyyyMmDd || '—';
    try {
      const locale = getLang() === 'th' ? 'th-TH' : 'en-US';
      return new Intl.DateTimeFormat(locale, {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        timeZone: 'UTC'
      }).format(d);
    } catch (_) {
      return yyyyMmDd;
    }
  }

  function todayOffsetStr(days) {
    return H.formatUtcDate(H.addUtcDays(H.todayUtcDate(), days));
  }

  function createDefaults() {
    return {
      loan: {
        rateType: 'effective',
        principal: 2500000,
        downPayment: 250000,
        annualRatePct: 3.5,
        termMonths: 240
      },
      vat: {
        mode: 'excludeVat',
        amount: 10000,
        vatRate: 7,
        whtRate: 3
      },
      dca: {
        initialAmount: 50000,
        monthlyContribution: 5000,
        annualReturnPct: 7,
        years: 10
      },
      splitbill: {
        subtotal: 1200,
        serviceChargePct: 10,
        vatPct: 7,
        tipAmount: 0,
        people: 4
      },
      thaitax: {
        annualIncome: 600000,
        expenseMode: 'standard50',
        customExpense: 100000,
        personalAllowance: 60000,
        socialSecurity: 9000,
        extraDeductions: 30000
      },
      unit: {
        category: 'area',
        value: 1,
        fromUnit: 'rai',
        toUnit: 'sqm'
      },
      electric: {
        watts: 1200,
        quantity: 1,
        hoursPerDay: 8,
        daysPerMonth: 30,
        ratePerKwh: 4.18
      },
      fuel: {
        mode: 'fuel',
        distanceKm: 120,
        roundTrip: true,
        efficiency: 15,
        fuelPrice: 36.5,
        evEfficiency: 6.5,
        evUnit: 'kmPerKwh',
        electricityPrice: 4.18,
        passengers: 2
      },
      percent: {
        mode: 'discount',
        price: 1500,
        discount1: 20,
        discount2: 10,
        cost: 500,
        sellingPrice: 790,
        markupPct: 40,
        x: 25,
        y: 400
      },
      datediff: {
        startDateStr: todayOffsetStr(0),
        endDateStr: todayOffsetStr(30),
        includeEndDate: false
      },
      age: {
        birthDateStr: '2000-01-01',
        asOfDateStr: todayOffsetStr(0)
      },
      gpa: {
        courses: [
          { name: 'Math', credits: 3, grade: 'A' },
          { name: 'Physics', credits: 3, grade: 'B+' },
          { name: 'Circuits', credits: 3, grade: 'A' },
          { name: 'English', credits: 3, grade: 'B' }
        ],
        prevGpax: 3.25,
        prevCredits: 30,
        targetGpax: 3.5,
        nextCredits: 18
      },
      resistor: {
        subMode: 'color',
        bands: 4,
        band1: 'brown',
        band2: 'black',
        band3: 'black',
        multiplier: 'red',
        tolerance: 'gold',
        solveFor: 'v',
        v: 12,
        i: 0.02,
        r: 600,
        vin: 12,
        r1: 1000,
        r2: 2000
      },
      equation: {
        mode: 'quadratic',
        a: 1,
        b: -5,
        c: 6,
        a1: 2, b1: 1, c1: 5,
        a2: 1, b2: -1, c2: 1,
        m3: [
          [1, 1, 1, 6],
          [2, -1, 1, 3],
          [1, 2, -1, 2]
        ]
      }
    };
  }

  const state = {
    active: {
      finance: 'loan',
      everyday: 'unit',
      study: 'gpa'
    },
    inputs: createDefaults()
  };

  const pillButtons = Array.from(document.querySelectorAll('[data-tools-cat]'));
  const workspaces = {};
  Object.keys(CATEGORIES).forEach((cat) => {
    workspaces[cat] = document.getElementById(CATEGORIES[cat].workspaceId);
  });

  function renderError(code) {
    return `
      <div class="health-error-box" role="alert">
        ${esc(t(`health.error.${code}`, t('health.error.invalidInput')))}
      </div>
    `;
  }

  /* ===================== FORM RENDERERS ===================== */

  function renderFormFields(toolId) {
    const inp = state.inputs[toolId];

    if (toolId === 'loan') {
      return `
        <div class="health-field">
          <span class="health-label">${esc(t('finance.loan.rateType'))}</span>
          <div class="health-seg-group health-seg-full">
            <button type="button" class="health-seg-btn ${inp.rateType === 'effective' ? 'active' : ''}" data-field-btn="rateType" data-field-val="effective">${esc(t('finance.loan.effective'))}</button>
            <button type="button" class="health-seg-btn ${inp.rateType === 'flat' ? 'active' : ''}" data-field-btn="rateType" data-field-val="flat">${esc(t('finance.loan.flat'))}</button>
          </div>
        </div>
        <label class="health-field">
          <span class="health-label">${esc(t('finance.loan.principal'))}</span>
          <input class="health-input" type="number" step="10000" min="1" data-field="principal" value="${safeAttr(inp.principal)}">
        </label>
        <label class="health-field">
          <span class="health-label">${esc(t('finance.loan.downPayment'))}</span>
          <input class="health-input" type="number" step="10000" min="0" data-field="downPayment" value="${safeAttr(inp.downPayment)}">
        </label>
        <div class="health-split-row">
          <label class="health-field">
            <span class="health-label">${esc(t('finance.loan.rate'))}</span>
            <input class="health-input" type="number" step="0.05" min="0" max="50" data-field="annualRatePct" value="${safeAttr(inp.annualRatePct)}">
          </label>
          <label class="health-field">
            <span class="health-label">${esc(t('finance.loan.termMonths'))}</span>
            <input class="health-input" type="number" step="12" min="1" max="600" data-field="termMonths" value="${safeAttr(inp.termMonths)}">
          </label>
        </div>
      `;
    }

    if (toolId === 'vat') {
      return `
        <div class="health-field">
          <span class="health-label">${esc(t('finance.vat.mode'))}</span>
          <div class="health-seg-group health-seg-full">
            <button type="button" class="health-seg-btn ${inp.mode === 'excludeVat' ? 'active' : ''}" data-field-btn="mode" data-field-val="excludeVat">${esc(t('finance.vat.exclude'))}</button>
            <button type="button" class="health-seg-btn ${inp.mode === 'includeVat' ? 'active' : ''}" data-field-btn="mode" data-field-val="includeVat">${esc(t('finance.vat.include'))}</button>
          </div>
        </div>
        <label class="health-field">
          <span class="health-label">${esc(t('finance.vat.amount'))}</span>
          <input class="health-input" type="number" step="100" min="0" data-field="amount" value="${safeAttr(inp.amount)}">
        </label>
        <div class="health-split-row">
          <label class="health-field">
            <span class="health-label">${esc(t('finance.vat.vatRate'))}</span>
            <input class="health-input" type="number" step="0.5" min="0" max="30" data-field="vatRate" value="${safeAttr(inp.vatRate)}">
          </label>
          <label class="health-field">
            <span class="health-label">${esc(t('finance.vat.whtRate'))}</span>
            <select class="health-select" data-field="whtRate">
              ${[0, 1, 2, 3, 5, 10, 15].map((r) => `<option value="${r}" ${Number(inp.whtRate) === r ? 'selected' : ''}>${r}%</option>`).join('')}
            </select>
          </label>
        </div>
      `;
    }

    if (toolId === 'dca') {
      return `
        <label class="health-field">
          <span class="health-label">${esc(t('finance.dca.initial'))}</span>
          <input class="health-input" type="number" step="1000" min="0" data-field="initialAmount" value="${safeAttr(inp.initialAmount)}">
        </label>
        <label class="health-field">
          <span class="health-label">${esc(t('finance.dca.monthly'))}</span>
          <input class="health-input" type="number" step="500" min="0" data-field="monthlyContribution" value="${safeAttr(inp.monthlyContribution)}">
        </label>
        <div class="health-split-row">
          <label class="health-field">
            <span class="health-label">${esc(t('finance.dca.return'))}</span>
            <input class="health-input" type="number" step="0.5" min="-20" max="50" data-field="annualReturnPct" value="${safeAttr(inp.annualReturnPct)}">
          </label>
          <label class="health-field">
            <span class="health-label">${esc(t('finance.dca.years'))}</span>
            <input class="health-input" type="number" step="1" min="1" max="80" data-field="years" value="${safeAttr(inp.years)}">
          </label>
        </div>
      `;
    }

    if (toolId === 'splitbill') {
      return `
        <label class="health-field">
          <span class="health-label">${esc(t('finance.split.subtotal'))}</span>
          <input class="health-input" type="number" step="10" min="0" data-field="subtotal" value="${safeAttr(inp.subtotal)}">
        </label>
        <div class="health-split-row">
          <label class="health-field">
            <span class="health-label">${esc(t('finance.split.sc'))}</span>
            <input class="health-input" type="number" step="1" min="0" max="30" data-field="serviceChargePct" value="${safeAttr(inp.serviceChargePct)}">
          </label>
          <label class="health-field">
            <span class="health-label">${esc(t('finance.split.vat'))}</span>
            <input class="health-input" type="number" step="1" min="0" max="30" data-field="vatPct" value="${safeAttr(inp.vatPct)}">
          </label>
        </div>
        <div class="health-split-row">
          <label class="health-field">
            <span class="health-label">${esc(t('finance.split.tip'))}</span>
            <input class="health-input" type="number" step="10" min="0" data-field="tipAmount" value="${safeAttr(inp.tipAmount)}">
          </label>
          <label class="health-field">
            <span class="health-label">${esc(t('finance.split.people'))}</span>
            <input class="health-input" type="number" step="1" min="1" max="100" data-field="people" value="${safeAttr(inp.people)}">
          </label>
        </div>
      `;
    }

    if (toolId === 'thaitax') {
      return `
        <label class="health-field">
          <span class="health-label">${esc(t('finance.tax.annualIncome'))}</span>
          <input class="health-input" type="number" step="10000" min="0" data-field="annualIncome" value="${safeAttr(inp.annualIncome)}">
        </label>
        <label class="health-field">
          <span class="health-label">${esc(t('finance.tax.expenseMode'))}</span>
          <select class="health-select" data-field="expenseMode" data-structural="true">
            <option value="standard50" ${inp.expenseMode === 'standard50' ? 'selected' : ''}>${esc(t('finance.tax.expenseStd'))}</option>
            <option value="custom" ${inp.expenseMode === 'custom' ? 'selected' : ''}>${esc(t('finance.tax.expenseCustom'))}</option>
          </select>
        </label>
        ${inp.expenseMode === 'custom' ? `
          <label class="health-field">
            <span class="health-label">${esc(t('finance.tax.customExpense'))}</span>
            <input class="health-input" type="number" step="5000" min="0" data-field="customExpense" value="${safeAttr(inp.customExpense)}">
          </label>
        ` : ''}
        <div class="health-split-row">
          <label class="health-field">
            <span class="health-label">${esc(t('finance.tax.personal'))}</span>
            <input class="health-input" type="number" step="1000" min="0" data-field="personalAllowance" value="${safeAttr(inp.personalAllowance)}">
          </label>
          <label class="health-field">
            <span class="health-label">${esc(t('finance.tax.sso'))}</span>
            <input class="health-input" type="number" step="500" min="0" data-field="socialSecurity" value="${safeAttr(inp.socialSecurity)}">
          </label>
        </div>
        <label class="health-field">
          <span class="health-label">${esc(t('finance.tax.extra'))}</span>
          <input class="health-input" type="number" step="5000" min="0" data-field="extraDeductions" value="${safeAttr(inp.extraDeductions)}">
        </label>
      `;
    }

    if (toolId === 'unit') {
      const cats = ['area', 'length', 'weight', 'volume', 'temperature', 'speed', 'data'];
      const defs = T.UNIT_DEFS[inp.category] || T.UNIT_DEFS.area;
      return `
        <label class="health-field">
          <span class="health-label">${esc(t('everyday.unit.category'))}</span>
          <select class="health-select" data-field="category" data-structural="true">
            ${cats.map((c) => `<option value="${c}" ${inp.category === c ? 'selected' : ''}>${esc(t(`everyday.unit.cat.${c}`))}</option>`).join('')}
          </select>
        </label>
        <label class="health-field">
          <span class="health-label">${esc(t('everyday.unit.value'))}</span>
          <input class="health-input" type="number" step="any" data-field="value" value="${safeAttr(inp.value)}">
        </label>
        <div class="unit-swap-row">
          <label class="health-field">
            <span class="health-label">${esc(t('everyday.unit.from'))}</span>
            <select class="health-select" data-field="fromUnit">
              ${defs.map((u) => `<option value="${u.id}" ${inp.fromUnit === u.id ? 'selected' : ''}>${esc(t(`everyday.u.${u.id}`))}</option>`).join('')}
            </select>
          </label>
          <button type="button" class="unit-swap-btn" data-unit-swap="true" title="${esc(t('everyday.unit.swap'))}" aria-label="${esc(t('everyday.unit.swap'))}">⇄</button>
          <label class="health-field">
            <span class="health-label">${esc(t('everyday.unit.to'))}</span>
            <select class="health-select" data-field="toUnit">
              ${defs.map((u) => `<option value="${u.id}" ${inp.toUnit === u.id ? 'selected' : ''}>${esc(t(`everyday.u.${u.id}`))}</option>`).join('')}
            </select>
          </label>
        </div>
      `;
    }

    if (toolId === 'electric') {
      return `
        <div class="health-field">
          <span class="health-label">${esc(t('everyday.elec.presets'))}</span>
          <div class="health-preset-row">
            <button type="button" class="health-preset-btn" data-elec-preset="1200,8">${esc(t('everyday.elec.p.ac'))}</button>
            <button type="button" class="health-preset-btn" data-elec-preset="50,10">${esc(t('everyday.elec.p.fan'))}</button>
            <button type="button" class="health-preset-btn" data-elec-preset="150,24">${esc(t('everyday.elec.p.fridge'))}</button>
            <button type="button" class="health-preset-btn" data-elec-preset="300,6">${esc(t('everyday.elec.p.pc'))}</button>
            <button type="button" class="health-preset-btn" data-elec-preset="3500,0.5">${esc(t('everyday.elec.p.heater'))}</button>
          </div>
        </div>
        <div class="health-split-row">
          <label class="health-field">
            <span class="health-label">${esc(t('everyday.elec.watts'))}</span>
            <input class="health-input" type="number" step="10" min="1" data-field="watts" value="${safeAttr(inp.watts)}">
          </label>
          <label class="health-field">
            <span class="health-label">${esc(t('everyday.elec.qty'))}</span>
            <input class="health-input" type="number" step="1" min="1" data-field="quantity" value="${safeAttr(inp.quantity)}">
          </label>
        </div>
        <div class="health-split-row">
          <label class="health-field">
            <span class="health-label">${esc(t('everyday.elec.hours'))}</span>
            <input class="health-input" type="number" step="0.5" min="0" max="24" data-field="hoursPerDay" value="${safeAttr(inp.hoursPerDay)}">
          </label>
          <label class="health-field">
            <span class="health-label">${esc(t('everyday.elec.days'))}</span>
            <input class="health-input" type="number" step="1" min="1" max="31" data-field="daysPerMonth" value="${safeAttr(inp.daysPerMonth)}">
          </label>
        </div>
        <label class="health-field">
          <span class="health-label">${esc(t('everyday.elec.rate'))}</span>
          <input class="health-input" type="number" step="0.01" min="0" data-field="ratePerKwh" value="${safeAttr(inp.ratePerKwh)}">
        </label>
      `;
    }

    if (toolId === 'fuel') {
      return `
        <div class="health-field">
          <span class="health-label">${esc(t('everyday.fuel.mode'))}</span>
          <div class="health-seg-group health-seg-full">
            <button type="button" class="health-seg-btn ${inp.mode === 'fuel' ? 'active' : ''}" data-field-btn="mode" data-field-val="fuel">${esc(t('everyday.fuel.modeFuel'))}</button>
            <button type="button" class="health-seg-btn ${inp.mode === 'ev' ? 'active' : ''}" data-field-btn="mode" data-field-val="ev">${esc(t('everyday.fuel.modeEv'))}</button>
          </div>
        </div>
        <div class="health-split-row">
          <label class="health-field">
            <span class="health-label">${esc(t('everyday.fuel.distance'))}</span>
            <input class="health-input" type="number" step="1" min="1" data-field="distanceKm" value="${safeAttr(inp.distanceKm)}">
          </label>
          <div class="health-field">
            <span class="health-label">${esc(t('everyday.fuel.tripType'))}</span>
            <div class="health-seg-group health-seg-full">
              <button type="button" class="health-seg-btn ${!inp.roundTrip ? 'active' : ''}" data-field-btn="roundTrip" data-field-val="false">${esc(t('everyday.fuel.oneWay'))}</button>
              <button type="button" class="health-seg-btn ${inp.roundTrip ? 'active' : ''}" data-field-btn="roundTrip" data-field-val="true">${esc(t('everyday.fuel.roundTrip'))}</button>
            </div>
          </div>
        </div>
        ${inp.mode === 'fuel' ? `
          <div class="health-split-row">
            <label class="health-field">
              <span class="health-label">${esc(t('everyday.fuel.efficiency'))}</span>
              <input class="health-input" type="number" step="0.5" min="1" data-field="efficiency" value="${safeAttr(inp.efficiency)}">
            </label>
            <label class="health-field">
              <span class="health-label">${esc(t('everyday.fuel.fuelPrice'))}</span>
              <input class="health-input" type="number" step="0.1" min="0" data-field="fuelPrice" value="${safeAttr(inp.fuelPrice)}">
            </label>
          </div>
        ` : `
          <label class="health-field">
            <span class="health-label">${esc(t('everyday.fuel.evUnit'))}</span>
            <select class="health-select" data-field="evUnit">
              <option value="kmPerKwh" ${inp.evUnit === 'kmPerKwh' ? 'selected' : ''}>${esc(t('everyday.fuel.kmPerKwh'))}</option>
              <option value="kwhPer100km" ${inp.evUnit === 'kwhPer100km' ? 'selected' : ''}>${esc(t('everyday.fuel.kwhPer100km'))}</option>
            </select>
          </label>
          <div class="health-split-row">
            <label class="health-field">
              <span class="health-label">${esc(t('everyday.fuel.evEfficiency'))}</span>
              <input class="health-input" type="number" step="0.1" min="0.5" data-field="evEfficiency" value="${safeAttr(inp.evEfficiency)}">
            </label>
            <label class="health-field">
              <span class="health-label">${esc(t('everyday.fuel.elecPrice'))}</span>
              <input class="health-input" type="number" step="0.1" min="0" data-field="electricityPrice" value="${safeAttr(inp.electricityPrice)}">
            </label>
          </div>
        `}
        <label class="health-field">
          <span class="health-label">${esc(t('everyday.fuel.passengers'))}</span>
          <input class="health-input" type="number" step="1" min="1" max="50" data-field="passengers" value="${safeAttr(inp.passengers)}">
        </label>
      `;
    }

    if (toolId === 'percent') {
      return `
        <label class="health-field">
          <span class="health-label">${esc(t('everyday.pct.mode'))}</span>
          <select class="health-select" data-field="mode" data-structural="true">
            <option value="discount" ${inp.mode === 'discount' ? 'selected' : ''}>${esc(t('everyday.pct.mode.discount'))}</option>
            <option value="margin" ${inp.mode === 'margin' ? 'selected' : ''}>${esc(t('everyday.pct.mode.margin'))}</option>
            <option value="markup" ${inp.mode === 'markup' ? 'selected' : ''}>${esc(t('everyday.pct.mode.markup'))}</option>
            <option value="basic" ${inp.mode === 'basic' ? 'selected' : ''}>${esc(t('everyday.pct.mode.basic'))}</option>
          </select>
        </label>
        ${inp.mode === 'discount' ? `
          <label class="health-field">
            <span class="health-label">${esc(t('everyday.pct.price'))}</span>
            <input class="health-input" type="number" step="10" min="0" data-field="price" value="${safeAttr(inp.price)}">
          </label>
          <div class="health-split-row">
            <label class="health-field">
              <span class="health-label">${esc(t('everyday.pct.disc1'))}</span>
              <input class="health-input" type="number" step="1" min="0" max="100" data-field="discount1" value="${safeAttr(inp.discount1)}">
            </label>
            <label class="health-field">
              <span class="health-label">${esc(t('everyday.pct.disc2'))}</span>
              <input class="health-input" type="number" step="1" min="0" max="100" data-field="discount2" value="${safeAttr(inp.discount2)}">
            </label>
          </div>
        ` : inp.mode === 'margin' ? `
          <div class="health-split-row">
            <label class="health-field">
              <span class="health-label">${esc(t('everyday.pct.cost'))}</span>
              <input class="health-input" type="number" step="10" min="0" data-field="cost" value="${safeAttr(inp.cost)}">
            </label>
            <label class="health-field">
              <span class="health-label">${esc(t('everyday.pct.sell'))}</span>
              <input class="health-input" type="number" step="10" min="0.01" data-field="sellingPrice" value="${safeAttr(inp.sellingPrice)}">
            </label>
          </div>
        ` : inp.mode === 'markup' ? `
          <div class="health-split-row">
            <label class="health-field">
              <span class="health-label">${esc(t('everyday.pct.cost'))}</span>
              <input class="health-input" type="number" step="10" min="0" data-field="cost" value="${safeAttr(inp.cost)}">
            </label>
            <label class="health-field">
              <span class="health-label">${esc(t('everyday.pct.markupInput'))}</span>
              <input class="health-input" type="number" step="1" data-field="markupPct" value="${safeAttr(inp.markupPct)}">
            </label>
          </div>
        ` : `
          <div class="health-split-row">
            <label class="health-field">
              <span class="health-label">${esc(t('everyday.pct.x'))}</span>
              <input class="health-input" type="number" step="any" data-field="x" value="${safeAttr(inp.x)}">
            </label>
            <label class="health-field">
              <span class="health-label">${esc(t('everyday.pct.y'))}</span>
              <input class="health-input" type="number" step="any" data-field="y" value="${safeAttr(inp.y)}">
            </label>
          </div>
        `}
      `;
    }

    if (toolId === 'datediff') {
      return `
        <label class="health-field">
          <span class="health-label">${esc(t('everyday.date.start'))}</span>
          <input class="health-input" type="date" data-field="startDateStr" value="${esc(inp.startDateStr)}">
        </label>
        <label class="health-field">
          <span class="health-label">${esc(t('everyday.date.end'))}</span>
          <input class="health-input" type="date" data-field="endDateStr" value="${esc(inp.endDateStr)}">
        </label>
        <div class="health-field">
          <span class="health-label">${esc(t('everyday.date.includeEnd'))}</span>
          <div class="health-seg-group health-seg-full">
            <button type="button" class="health-seg-btn ${!inp.includeEndDate ? 'active' : ''}" data-field-btn="includeEndDate" data-field-val="false">${esc(t('everyday.date.no'))}</button>
            <button type="button" class="health-seg-btn ${inp.includeEndDate ? 'active' : ''}" data-field-btn="includeEndDate" data-field-val="true">${esc(t('everyday.date.yes'))}</button>
          </div>
        </div>
      `;
    }

    if (toolId === 'age') {
      return `
        <label class="health-field">
          <span class="health-label">${esc(t('health.age.birthDate'))}</span>
          <input class="health-input" type="date" data-field="birthDateStr" value="${esc(inp.birthDateStr)}">
        </label>
        <div class="health-field">
          <span class="health-label">${esc(t('health.age.asOfDate'))}</span>
          <input class="health-input" type="date" data-field="asOfDateStr" value="${esc(inp.asOfDateStr)}">
          <div class="health-preset-row">
            <button type="button" class="health-preset-btn" data-age-today="true">${esc(t('health.age.setToday'))}</button>
          </div>
        </div>
      `;
    }

    if (toolId === 'gpa') {
      const grades = Object.keys(T.GRADE_POINTS);
      return `
        <div class="health-field">
          <span class="health-label">${esc(t('study.gpa.courses'))}</span>
          <div class="gpa-course-list">
            ${inp.courses.map((c, idx) => `
              <div class="gpa-course-row">
                <input class="health-input" type="text" data-gpa-idx="${idx}" data-gpa-key="name" value="${esc(c.name)}" aria-label="${esc(t('study.gpa.subject'))}">
                <input class="health-input" type="number" step="0.5" min="0.5" max="12" data-gpa-idx="${idx}" data-gpa-key="credits" value="${safeAttr(c.credits)}" aria-label="${esc(t('study.gpa.credits'))}">
                <select class="health-select" data-gpa-idx="${idx}" data-gpa-key="grade" aria-label="${esc(t('study.gpa.grade'))}">
                  ${grades.map((g) => `<option value="${g}" ${c.grade === g ? 'selected' : ''}>${g}</option>`).join('')}
                </select>
                <button type="button" class="gpa-remove-btn" data-gpa-remove="${idx}" aria-label="Remove">✕</button>
              </div>
            `).join('')}
          </div>
          <div class="health-preset-row">
            <button type="button" class="health-preset-btn" data-gpa-add="true">${esc(t('study.gpa.addCourse'))}</button>
          </div>
        </div>
        <div class="health-split-row">
          <label class="health-field">
            <span class="health-label">${esc(t('study.gpa.prevGpax'))}</span>
            <input class="health-input" type="number" step="0.01" min="0" max="4" data-field="prevGpax" value="${safeAttr(inp.prevGpax)}">
          </label>
          <label class="health-field">
            <span class="health-label">${esc(t('study.gpa.prevCredits'))}</span>
            <input class="health-input" type="number" step="1" min="0" data-field="prevCredits" value="${safeAttr(inp.prevCredits)}">
          </label>
        </div>
        <div class="health-split-row">
          <label class="health-field">
            <span class="health-label">${esc(t('study.gpa.targetGpax'))}</span>
            <input class="health-input" type="number" step="0.01" min="0" max="4" data-field="targetGpax" value="${safeAttr(inp.targetGpax)}">
          </label>
          <label class="health-field">
            <span class="health-label">${esc(t('study.gpa.nextCredits'))}</span>
            <input class="health-input" type="number" step="1" min="1" data-field="nextCredits" value="${safeAttr(inp.nextCredits)}">
          </label>
        </div>
      `;
    }

    if (toolId === 'resistor') {
      const digitColors = ['black', 'brown', 'red', 'orange', 'yellow', 'green', 'blue', 'violet', 'grey', 'white'];
      const multColors = ['black', 'brown', 'red', 'orange', 'yellow', 'green', 'blue', 'violet', 'gold', 'silver'];
      const tolColors = ['brown', 'red', 'green', 'blue', 'violet', 'grey', 'gold', 'silver'];
      return `
        <div class="health-field">
          <span class="health-label">${esc(t('study.res.subMode'))}</span>
          <div class="health-seg-group health-seg-full">
            <button type="button" class="health-seg-btn ${inp.subMode === 'color' ? 'active' : ''}" data-field-btn="subMode" data-field-val="color">${esc(t('study.res.mode.color'))}</button>
            <button type="button" class="health-seg-btn ${inp.subMode === 'ohm' ? 'active' : ''}" data-field-btn="subMode" data-field-val="ohm">${esc(t('study.res.mode.ohm'))}</button>
            <button type="button" class="health-seg-btn ${inp.subMode === 'divider' ? 'active' : ''}" data-field-btn="subMode" data-field-val="divider">${esc(t('study.res.mode.divider'))}</button>
          </div>
        </div>
        ${inp.subMode === 'color' ? `
          <div class="health-field">
            <span class="health-label">${esc(t('study.res.bands'))}</span>
            <div class="health-seg-group health-seg-full">
              <button type="button" class="health-seg-btn ${Number(inp.bands) === 4 ? 'active' : ''}" data-field-btn="bands" data-field-val="4">${esc(t('study.res.band4'))}</button>
              <button type="button" class="health-seg-btn ${Number(inp.bands) === 5 ? 'active' : ''}" data-field-btn="bands" data-field-val="5">${esc(t('study.res.band5'))}</button>
            </div>
          </div>
          <div class="health-split-row">
            <label class="health-field">
              <span class="health-label">${esc(t('study.res.b1'))}</span>
              <select class="health-select" data-field="band1">
                ${digitColors.slice(1).map((c) => `<option value="${c}" ${inp.band1 === c ? 'selected' : ''}>${esc(t(`study.res.c.${c}`))}</option>`).join('')}
              </select>
            </label>
            <label class="health-field">
              <span class="health-label">${esc(t('study.res.b2'))}</span>
              <select class="health-select" data-field="band2">
                ${digitColors.map((c) => `<option value="${c}" ${inp.band2 === c ? 'selected' : ''}>${esc(t(`study.res.c.${c}`))}</option>`).join('')}
              </select>
            </label>
          </div>
          ${Number(inp.bands) === 5 ? `
            <label class="health-field">
              <span class="health-label">${esc(t('study.res.b3'))}</span>
              <select class="health-select" data-field="band3">
                ${digitColors.map((c) => `<option value="${c}" ${inp.band3 === c ? 'selected' : ''}>${esc(t(`study.res.c.${c}`))}</option>`).join('')}
              </select>
            </label>
          ` : ''}
          <div class="health-split-row">
            <label class="health-field">
              <span class="health-label">${esc(t('study.res.mult'))}</span>
              <select class="health-select" data-field="multiplier">
                ${multColors.map((c) => `<option value="${c}" ${inp.multiplier === c ? 'selected' : ''}>${esc(t(`study.res.c.${c}`))} (×${T.RESISTOR_COLORS[c].mult})</option>`).join('')}
              </select>
            </label>
            <label class="health-field">
              <span class="health-label">${esc(t('study.res.tol'))}</span>
              <select class="health-select" data-field="tolerance">
                ${tolColors.map((c) => `<option value="${c}" ${inp.tolerance === c ? 'selected' : ''}>${esc(t(`study.res.c.${c}`))} (±${T.RESISTOR_COLORS[c].tol}%)</option>`).join('')}
              </select>
            </label>
          </div>
        ` : inp.subMode === 'ohm' ? `
          <div class="health-field">
            <span class="health-label">${esc(t('study.ohm.solveFor'))}</span>
            <div class="health-seg-group health-seg-full">
              <button type="button" class="health-seg-btn ${inp.solveFor === 'v' ? 'active' : ''}" data-field-btn="solveFor" data-field-val="v">V</button>
              <button type="button" class="health-seg-btn ${inp.solveFor === 'i' ? 'active' : ''}" data-field-btn="solveFor" data-field-val="i">I</button>
              <button type="button" class="health-seg-btn ${inp.solveFor === 'r' ? 'active' : ''}" data-field-btn="solveFor" data-field-val="r">R</button>
            </div>
          </div>
          ${inp.solveFor !== 'v' ? `
            <label class="health-field">
              <span class="health-label">${esc(t('study.ohm.v'))}</span>
              <input class="health-input" type="number" step="any" data-field="v" value="${safeAttr(inp.v)}">
            </label>
          ` : ''}
          ${inp.solveFor !== 'i' ? `
            <label class="health-field">
              <span class="health-label">${esc(t('study.ohm.i'))}</span>
              <input class="health-input" type="number" step="any" data-field="i" value="${safeAttr(inp.i)}">
            </label>
          ` : ''}
          ${inp.solveFor !== 'r' ? `
            <label class="health-field">
              <span class="health-label">${esc(t('study.ohm.r'))}</span>
              <input class="health-input" type="number" step="any" min="0.0001" data-field="r" value="${safeAttr(inp.r)}">
            </label>
          ` : ''}
        ` : `
          <label class="health-field">
            <span class="health-label">${esc(t('study.div.vin'))}</span>
            <input class="health-input" type="number" step="any" data-field="vin" value="${safeAttr(inp.vin)}">
          </label>
          <div class="health-split-row">
            <label class="health-field">
              <span class="health-label">${esc(t('study.div.r1'))}</span>
              <input class="health-input" type="number" step="any" min="0" data-field="r1" value="${safeAttr(inp.r1)}">
            </label>
            <label class="health-field">
              <span class="health-label">${esc(t('study.div.r2'))}</span>
              <input class="health-input" type="number" step="any" min="0" data-field="r2" value="${safeAttr(inp.r2)}">
            </label>
          </div>
        `}
      `;
    }

    if (toolId === 'equation') {
      return `
        <div class="health-field">
          <span class="health-label">${esc(t('study.eq.mode'))}</span>
          <select class="health-select" data-field="mode" data-structural="true">
            <option value="quadratic" ${inp.mode === 'quadratic' ? 'selected' : ''}>${esc(t('study.eq.quad'))}</option>
            <option value="linear2" ${inp.mode === 'linear2' ? 'selected' : ''}>${esc(t('study.eq.lin2'))}</option>
            <option value="linear3" ${inp.mode === 'linear3' ? 'selected' : ''}>${esc(t('study.eq.lin3'))}</option>
          </select>
        </div>
        ${inp.mode === 'quadratic' ? `
          <div class="health-split-row health-split-3">
            <label class="health-field">
              <span class="health-label">a (x²)</span>
              <input class="health-input" type="number" step="any" data-field="a" value="${safeAttr(inp.a)}">
            </label>
            <label class="health-field">
              <span class="health-label">b (x)</span>
              <input class="health-input" type="number" step="any" data-field="b" value="${safeAttr(inp.b)}">
            </label>
            <label class="health-field">
              <span class="health-label">c</span>
              <input class="health-input" type="number" step="any" data-field="c" value="${safeAttr(inp.c)}">
            </label>
          </div>
        ` : inp.mode === 'linear2' ? `
          <div class="health-field">
            <span class="health-label">a₁x + b₁y = c₁</span>
            <div class="eq-row-2">
              <input class="health-input" type="number" step="any" data-field="a1" value="${safeAttr(inp.a1)}" aria-label="a1">
              <input class="health-input" type="number" step="any" data-field="b1" value="${safeAttr(inp.b1)}" aria-label="b1">
              <input class="health-input" type="number" step="any" data-field="c1" value="${safeAttr(inp.c1)}" aria-label="c1">
            </div>
          </div>
          <div class="health-field">
            <span class="health-label">a₂x + b₂y = c₂</span>
            <div class="eq-row-2">
              <input class="health-input" type="number" step="any" data-field="a2" value="${safeAttr(inp.a2)}" aria-label="a2">
              <input class="health-input" type="number" step="any" data-field="b2" value="${safeAttr(inp.b2)}" aria-label="b2">
              <input class="health-input" type="number" step="any" data-field="c2" value="${safeAttr(inp.c2)}" aria-label="c2">
            </div>
          </div>
        ` : `
          <span class="health-label">a·x + b·y + c·z = d</span>
          ${inp.m3.map((row, rIdx) => `
            <div class="eq-row-3">
              ${row.map((val, cIdx) => `
                <input class="health-input" type="number" step="any" data-m3-r="${rIdx}" data-m3-c="${cIdx}" value="${safeAttr(val)}" aria-label="r${rIdx + 1}c${cIdx + 1}">
              `).join('')}
            </div>
          `).join('')}
        `}
      `;
    }

    return '';
  }

  /* ===================== RESULT RENDERERS ===================== */

  function renderResults(toolId) {
    const inp = state.inputs[toolId];
    const baht = t('tools.unit.baht');

    if (toolId === 'loan') {
      const res = T.calcLoan(inp);
      if (res.error) return renderError(res.error);
      const previewRows = res.schedule.length <= 10
        ? res.schedule
        : res.schedule.filter((_, idx) => idx < 5 || idx === res.schedule.length - 1 || (idx + 1) % 5 === 0);
      return `
        <div class="health-hero">
          <div class="health-hero-top">
            <span class="health-hero-label">${esc(t('finance.loan.monthly'))}</span>
            <span class="health-badge health-badge-good">${res.termMonths} ${esc(t('tools.unit.months'))}</span>
          </div>
          <div class="health-hero-value">${fmt(res.monthlyPayment, 2)} <span class="health-hero-unit">${esc(t('tools.unit.bahtMonth'))}</span></div>
        </div>
        <div class="health-stat-grid">
          <div class="health-stat-card">
            <span class="health-stat-label">${esc(t('finance.loan.loanAmount'))}</span>
            <span class="health-stat-val">${fmtInt(res.loanAmount)} ${esc(baht)}</span>
          </div>
          <div class="health-stat-card">
            <span class="health-stat-label">${esc(t('finance.loan.totalInterest'))}</span>
            <span class="health-stat-val">${fmtInt(res.totalInterest)} ${esc(baht)}</span>
          </div>
          <div class="health-stat-card health-stat-wide">
            <span class="health-stat-label">${esc(t('finance.loan.totalPayment'))}</span>
            <span class="health-stat-val">${fmtInt(res.totalPayment)} ${esc(baht)}</span>
          </div>
        </div>
        <div class="health-table-card">
          <h4 class="health-subhead">${esc(t('finance.loan.scheduleHeading'))}</h4>
          <table class="health-table">
            <thead>
              <tr>
                <th>${esc(t('finance.loan.colYear'))}</th>
                <th class="num">${esc(t('finance.loan.colPrincipal'))}</th>
                <th class="num">${esc(t('finance.loan.colInterest'))}</th>
                <th class="num">${esc(t('finance.loan.colBalance'))}</th>
              </tr>
            </thead>
            <tbody>
              ${previewRows.map((row) => `
                <tr>
                  <td>${row.year}</td>
                  <td class="num">${fmtInt(row.principalPaid)}</td>
                  <td class="num">${fmtInt(row.interestPaid)}</td>
                  <td class="num">${fmtInt(row.balance)}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      `;
    }

    if (toolId === 'vat') {
      const res = T.calcVatWht(inp);
      if (res.error) return renderError(res.error);
      return `
        <div class="health-hero">
          <div class="health-hero-top">
            <span class="health-hero-label">${esc(t('finance.vat.netPayable'))}</span>
            <span class="health-badge health-badge-good">VAT ${res.vatRate}% · WHT ${res.whtRate}%</span>
          </div>
          <div class="health-hero-value">${fmt(res.netPayable, 2)} <span class="health-hero-unit">${esc(baht)}</span></div>
        </div>
        <div class="health-stat-grid">
          <div class="health-stat-card">
            <span class="health-stat-label">${esc(t('finance.vat.base'))}</span>
            <span class="health-stat-val">${fmt(res.baseAmount, 2)} ${esc(baht)}</span>
          </div>
          <div class="health-stat-card">
            <span class="health-stat-label">${esc(t('finance.vat.vatAmt'))} (${res.vatRate}%)</span>
            <span class="health-stat-val">+${fmt(res.vatAmount, 2)} ${esc(baht)}</span>
          </div>
          <div class="health-stat-card">
            <span class="health-stat-label">${esc(t('finance.vat.gross'))}</span>
            <span class="health-stat-val">${fmt(res.grossAmount, 2)} ${esc(baht)}</span>
          </div>
          <div class="health-stat-card">
            <span class="health-stat-label">${esc(t('finance.vat.whtAmt'))} (${res.whtRate}%)</span>
            <span class="health-stat-val">−${fmt(res.whtAmount, 2)} ${esc(baht)}</span>
          </div>
        </div>
      `;
    }

    if (toolId === 'dca') {
      const res = T.calcDCA(inp);
      if (res.error) return renderError(res.error);
      const rows = res.yearly.length <= 10
        ? res.yearly
        : res.yearly.filter((_, i) => i === 0 || i === res.yearly.length - 1 || (i + 1) % 5 === 0);
      return `
        <div class="health-hero">
          <div class="health-hero-top">
            <span class="health-hero-label">${esc(t('finance.dca.futureValue'))}</span>
            <span class="health-badge health-badge-good">+${fmt(res.profitPct, 1)}%</span>
          </div>
          <div class="health-hero-value">${fmtInt(res.futureValue)} <span class="health-hero-unit">${esc(baht)}</span></div>
        </div>
        <div class="health-stat-grid">
          <div class="health-stat-card">
            <span class="health-stat-label">${esc(t('finance.dca.contributed'))}</span>
            <span class="health-stat-val">${fmtInt(res.totalContributed)} ${esc(baht)}</span>
          </div>
          <div class="health-stat-card">
            <span class="health-stat-label">${esc(t('finance.dca.profit'))}</span>
            <span class="health-stat-val">+${fmtInt(res.totalProfit)} ${esc(baht)}</span>
          </div>
        </div>
        <div class="health-table-card">
          <h4 class="health-subhead">${esc(t('finance.dca.tableHeading'))}</h4>
          <table class="health-table">
            <thead>
              <tr>
                <th>${esc(t('finance.loan.colYear'))}</th>
                <th class="num">${esc(t('finance.loan.colPrincipal'))}</th>
                <th class="num">${esc(t('finance.dca.colBalance'))}</th>
              </tr>
            </thead>
            <tbody>
              ${rows.map((r) => `
                <tr>
                  <td>${r.year}</td>
                  <td class="num">${fmtInt(r.contributed)}</td>
                  <td class="num">${fmtInt(r.balance)}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      `;
    }

    if (toolId === 'splitbill') {
      const res = T.calcSplitBill(inp);
      if (res.error) return renderError(res.error);
      return `
        <div class="health-hero">
          <div class="health-hero-top">
            <span class="health-hero-label">${esc(t('finance.split.perPerson'))}</span>
            <span class="health-badge health-badge-good">× ${res.people}</span>
          </div>
          <div class="health-hero-value">${fmt(res.perPerson, 2)} <span class="health-hero-unit">${esc(t('tools.unit.bahtPerson'))}</span></div>
        </div>
        <div class="health-stat-grid">
          <div class="health-stat-card health-stat-wide">
            <span class="health-stat-label">${esc(t('finance.split.grandTotal'))}</span>
            <span class="health-stat-val">${fmt(res.grandTotal, 2)} ${esc(baht)}</span>
          </div>
          <div class="health-stat-card">
            <span class="health-stat-label">${esc(t('finance.split.scAmt'))}</span>
            <span class="health-stat-val">${fmt(res.serviceCharge, 2)} ${esc(baht)}</span>
          </div>
          <div class="health-stat-card">
            <span class="health-stat-label">${esc(t('finance.split.vatAmt'))}</span>
            <span class="health-stat-val">${fmt(res.vatAmount, 2)} ${esc(baht)}</span>
          </div>
        </div>
      `;
    }

    if (toolId === 'thaitax') {
      const res = T.calcThaiTax(inp);
      if (res.error) return renderError(res.error);
      const activeBrackets = res.brackets.filter((b) => b.taxable > 0 || b.rate === 0);
      return `
        <div class="health-hero">
          <div class="health-hero-top">
            <span class="health-hero-label">${esc(t('finance.tax.payable'))}</span>
            <span class="health-badge health-badge-good">${esc(t('finance.tax.marginalRate'))}: ${res.marginalRatePct}%</span>
          </div>
          <div class="health-hero-value">${fmtInt(res.taxPayable)} <span class="health-hero-unit">${esc(t('tools.unit.bahtYear'))}</span></div>
        </div>
        <div class="health-stat-grid">
          <div class="health-stat-card">
            <span class="health-stat-label">${esc(t('finance.tax.monthly'))}</span>
            <span class="health-stat-val">${fmt(res.monthlyTax, 0)} ${esc(t('tools.unit.bahtMonth'))}</span>
          </div>
          <div class="health-stat-card">
            <span class="health-stat-label">${esc(t('finance.tax.effectiveRate'))}</span>
            <span class="health-stat-val">${fmt(res.effectiveRatePct, 2)}%</span>
          </div>
          <div class="health-stat-card health-stat-wide">
            <span class="health-stat-label">${esc(t('finance.tax.netIncome'))}</span>
            <span class="health-stat-val">${fmtInt(res.netIncome)} ${esc(baht)}</span>
          </div>
        </div>
        <div class="health-table-card">
          <h4 class="health-subhead">${esc(t('finance.tax.tableHeading'))}</h4>
          <table class="health-table">
            <thead>
              <tr>
                <th>${esc(t('finance.tax.colBracket'))}</th>
                <th class="num">${esc(t('finance.tax.colRate'))}</th>
                <th class="num">${esc(t('finance.tax.colTax'))}</th>
              </tr>
            </thead>
            <tbody>
              ${activeBrackets.map((b) => `
                <tr>
                  <td>${fmtInt(b.min)} – ${Number.isFinite(b.max) ? fmtInt(b.max) : '∞'}</td>
                  <td class="num">${b.rate}%</td>
                  <td class="num">${fmtInt(b.tax)}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      `;
    }

    if (toolId === 'unit') {
      const res = T.convertUnit(inp);
      if (res.error) return renderError(res.error);
      return `
        <div class="health-hero">
          <div class="health-hero-top">
            <span class="health-hero-label">${esc(t('everyday.unit.result'))}</span>
            <span class="health-badge health-badge-good">${esc(t(`everyday.u.${res.toUnit}`))}</span>
          </div>
          <div class="health-hero-value">${esc(fmtSmart(res.result))}</div>
        </div>
        ${res.thaiArea ? `
          <div class="health-stat-grid">
            <div class="health-stat-card health-stat-wide">
              <span class="health-stat-label">${esc(t('everyday.unit.thaiArea'))}</span>
              <span class="health-stat-val">${fmtInt(res.thaiArea.rai)} ${esc(t('everyday.u.rai'))} · ${fmtInt(res.thaiArea.ngan)} ${esc(t('everyday.u.ngan'))} · ${fmt(res.thaiArea.sqWa, 2)} ${esc(t('everyday.u.sqWa'))}</span>
            </div>
          </div>
        ` : ''}
        <div class="health-table-card">
          <h4 class="health-subhead">${esc(t('everyday.unit.allTable'))}</h4>
          <table class="health-table">
            <thead>
              <tr>
                <th>${esc(t('everyday.unit.colUnit'))}</th>
                <th class="num">${esc(t('everyday.unit.colVal'))}</th>
              </tr>
            </thead>
            <tbody>
              ${res.allConversions.map((row) => `
                <tr>
                  <td>${esc(t(`everyday.u.${row.id}`))}</td>
                  <td class="num">${esc(fmtSmart(row.value))}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      `;
    }

    if (toolId === 'electric') {
      const res = T.calcElectricBill(inp);
      if (res.error) return renderError(res.error);
      return `
        <div class="health-hero">
          <div class="health-hero-top">
            <span class="health-hero-label">${esc(t('everyday.elec.monthlyCost'))}</span>
            <span class="health-badge health-badge-good">${fmt(res.kwhPerMonth, 1)} ${esc(t('tools.unit.kwh'))}</span>
          </div>
          <div class="health-hero-value">${fmt(res.costPerMonth, 2)} <span class="health-hero-unit">${esc(t('tools.unit.bahtMonth'))}</span></div>
        </div>
        <div class="health-stat-grid">
          <div class="health-stat-card">
            <span class="health-stat-label">${esc(t('everyday.elec.dailyCost'))}</span>
            <span class="health-stat-val">${fmt(res.costPerDay, 2)} ${esc(baht)}</span>
          </div>
          <div class="health-stat-card">
            <span class="health-stat-label">${esc(t('everyday.elec.yearlyCost'))}</span>
            <span class="health-stat-val">${fmtInt(res.costPerYear)} ${esc(baht)}</span>
          </div>
          <div class="health-stat-card">
            <span class="health-stat-label">${esc(t('everyday.elec.dailyKwh'))}</span>
            <span class="health-stat-val">${fmt(res.kwhPerDay, 2)} ${esc(t('tools.unit.kwh'))}</span>
          </div>
          <div class="health-stat-card">
            <span class="health-stat-label">${esc(t('everyday.elec.monthlyKwh'))}</span>
            <span class="health-stat-val">${fmt(res.kwhPerMonth, 1)} ${esc(t('tools.unit.kwh'))}</span>
          </div>
        </div>
      `;
    }

    if (toolId === 'fuel') {
      const res = T.calcFuelEV(inp);
      if (res.error) return renderError(res.error);
      const energyUnit = res.mode === 'ev' ? t('tools.unit.kwh') : t('tools.unit.liters');
      return `
        <div class="health-hero">
          <div class="health-hero-top">
            <span class="health-hero-label">${esc(t('everyday.fuel.totalCost'))}</span>
            <span class="health-badge health-badge-good">${fmt(res.totalDistanceKm, 1)} ${esc(t('health.unit.km'))}</span>
          </div>
          <div class="health-hero-value">${fmt(res.totalCost, 2)} <span class="health-hero-unit">${esc(baht)}</span></div>
        </div>
        <div class="health-stat-grid">
          <div class="health-stat-card">
            <span class="health-stat-label">${esc(t('everyday.fuel.perPerson'))} (${res.passengers})</span>
            <span class="health-stat-val">${fmt(res.costPerPerson, 2)} ${esc(baht)}</span>
          </div>
          <div class="health-stat-card">
            <span class="health-stat-label">${esc(t('everyday.fuel.costPerKm'))}</span>
            <span class="health-stat-val">${fmt(res.costPerKm, 2)} ${esc(t('tools.unit.bahtKm'))}</span>
          </div>
          <div class="health-stat-card health-stat-wide">
            <span class="health-stat-label">${esc(t('everyday.fuel.energyUsed'))}</span>
            <span class="health-stat-val">${fmt(res.energyUsed, 2)} ${esc(energyUnit)}</span>
          </div>
        </div>
      `;
    }

    if (toolId === 'percent') {
      const res = T.calcPercent(inp);
      if (res.error) return renderError(res.error);
      if (res.mode === 'discount') {
        return `
          <div class="health-hero">
            <div class="health-hero-top">
              <span class="health-hero-label">${esc(t('everyday.pct.finalPrice'))}</span>
              <span class="health-badge health-badge-good">−${fmt(res.effectiveDiscountPct, 2)}%</span>
            </div>
            <div class="health-hero-value">${fmt(res.finalPrice, 2)} <span class="health-hero-unit">${esc(baht)}</span></div>
          </div>
          <div class="health-stat-grid">
            <div class="health-stat-card">
              <span class="health-stat-label">${esc(t('everyday.pct.saved'))}</span>
              <span class="health-stat-val">${fmt(res.savedAmount, 2)} ${esc(baht)}</span>
            </div>
            <div class="health-stat-card">
              <span class="health-stat-label">${esc(t('everyday.pct.effDisc'))}</span>
              <span class="health-stat-val">${fmt(res.effectiveDiscountPct, 2)}%</span>
            </div>
          </div>
        `;
      }
      if (res.mode === 'margin' || res.mode === 'markup') {
        return `
          <div class="health-hero">
            <div class="health-hero-top">
              <span class="health-hero-label">${esc(res.mode === 'margin' ? t('everyday.pct.marginVal') : t('everyday.pct.sell'))}</span>
              <span class="health-badge health-badge-${res.profit >= 0 ? 'good' : 'alert'}">${esc(t('everyday.pct.profit'))}: ${fmt(res.profit, 2)}</span>
            </div>
            <div class="health-hero-value">${res.mode === 'margin' ? `${fmt(res.marginPct, 2)}%` : `${fmt(res.sellingPrice, 2)} <span class="health-hero-unit">${esc(baht)}</span>`}</div>
          </div>
          <div class="health-stat-grid">
            <div class="health-stat-card">
              <span class="health-stat-label">${esc(t('everyday.pct.marginVal'))}</span>
              <span class="health-stat-val">${fmt(res.marginPct, 2)}%</span>
            </div>
            <div class="health-stat-card">
              <span class="health-stat-label">${esc(t('everyday.pct.markupVal'))}</span>
              <span class="health-stat-val">${Number.isFinite(res.markupPct) ? `${fmt(res.markupPct, 2)}%` : '∞'}</span>
            </div>
          </div>
        `;
      }
      return `
        <div class="health-stat-grid">
          <div class="health-stat-card health-stat-wide">
            <span class="health-stat-label">${esc(t('everyday.pct.xPctOfY'))} (${res.x}% / ${res.y})</span>
            <span class="health-stat-val">${esc(fmtSmart(res.xPctOfY))}</span>
          </div>
          <div class="health-stat-card">
            <span class="health-stat-label">${esc(t('everyday.pct.xOfY'))}</span>
            <span class="health-stat-val">${Number.isFinite(res.xIsWhatPctOfY) ? `${fmt(res.xIsWhatPctOfY, 2)}%` : '—'}</span>
          </div>
          <div class="health-stat-card">
            <span class="health-stat-label">${esc(t('everyday.pct.change'))}</span>
            <span class="health-stat-val">${Number.isFinite(res.pctChange) ? `${res.pctChange >= 0 ? '+' : ''}${fmt(res.pctChange, 2)}%` : '—'}</span>
          </div>
        </div>
      `;
    }

    if (toolId === 'datediff') {
      const res = T.calcDateDiff(inp);
      if (res.error) return renderError(res.error);
      return `
        <div class="health-hero">
          <div class="health-hero-top">
            <span class="health-hero-label">${esc(t('everyday.date.totalDays'))}</span>
          </div>
          <div class="health-hero-value">${fmtInt(res.totalDays)} <span class="health-hero-unit">${esc(t('health.unit.days'))}</span></div>
        </div>
        <div class="health-stat-grid">
          <div class="health-stat-card health-stat-wide">
            <span class="health-stat-label">${esc(t('everyday.date.breakdown'))}</span>
            <span class="health-stat-val">${fmtInt(res.years)} ${esc(t('health.unit.years'))} ${fmtInt(res.months)} ${esc(t('health.unit.months'))} ${fmtInt(res.days)} ${esc(t('health.unit.days'))}</span>
          </div>
          <div class="health-stat-card">
            <span class="health-stat-label">${esc(t('everyday.date.workdays'))}</span>
            <span class="health-stat-val">${fmtInt(res.workingDays)} ${esc(t('health.unit.days'))}</span>
          </div>
          <div class="health-stat-card">
            <span class="health-stat-label">${esc(t('everyday.date.weekends'))}</span>
            <span class="health-stat-val">${fmtInt(res.weekendDays)} ${esc(t('health.unit.days'))}</span>
          </div>
          <div class="health-stat-card health-stat-wide">
            <span class="health-stat-label">${esc(t('everyday.date.weeks'))}</span>
            <span class="health-stat-val">${fmtInt(res.weeks)} ${esc(t('health.unit.weeks'))} ${fmtInt(res.remainingDays)} ${esc(t('health.unit.days'))}</span>
          </div>
        </div>
      `;
    }

    if (toolId === 'age') {
      const res = H.calcAge({
        birthDateStr: inp.birthDateStr,
        asOfDateStr: inp.asOfDateStr
      });
      if (res.error) return renderError(res.error);
      const badgeCopy = res.isBirthdayToday
        ? t('health.age.birthdayToday')
        : `${t('health.age.nextBirthday')}: ${t('health.age.inDays')} ${fmtInt(res.daysUntilNextBirthday)} ${t('health.unit.days')}`;
      return `
        <div class="health-hero">
          <div class="health-hero-top">
            <span class="health-hero-label">${esc(t('health.age.label'))}</span>
            <span class="health-badge health-badge-good">${esc(badgeCopy)}</span>
          </div>
          <div class="health-hero-value">
            ${fmtInt(res.years)} <span class="health-hero-unit">${esc(t('health.unit.years'))}</span>
            ${fmtInt(res.months)} <span class="health-hero-unit">${esc(t('health.unit.months'))}</span>
            ${fmtInt(res.days)} <span class="health-hero-unit">${esc(t('health.unit.days'))}</span>
          </div>
        </div>
        <div class="health-stat-grid">
          <div class="health-stat-card">
            <span class="health-stat-label">${esc(t('health.age.totalMonths'))}</span>
            <span class="health-stat-val">${fmtInt(res.totalMonths)} ${esc(t('health.unit.months'))} ${fmtInt(res.days)} ${esc(t('health.unit.days'))}</span>
          </div>
          <div class="health-stat-card">
            <span class="health-stat-label">${esc(t('health.age.totalWeeks'))}</span>
            <span class="health-stat-val">${fmtInt(res.totalWeeks)} ${esc(t('health.unit.weeks'))} ${fmtInt(res.remainingDaysAfterWeeks)} ${esc(t('health.unit.days'))}</span>
          </div>
          <div class="health-stat-card">
            <span class="health-stat-label">${esc(t('health.age.totalDays'))}</span>
            <span class="health-stat-val">${fmtInt(res.totalDays)} ${esc(t('health.unit.days'))}</span>
          </div>
          <div class="health-stat-card">
            <span class="health-stat-label">${esc(t('health.age.totalHours'))}</span>
            <span class="health-stat-val">${fmtInt(res.totalHours)} ${esc(t('health.unit.hours'))}</span>
          </div>
          <div class="health-stat-card health-stat-wide">
            <span class="health-stat-label">${esc(t('health.age.nextBirthday'))}</span>
            <span class="health-stat-val">${esc(fmtDateDisplay(res.nextBirthdayDate))}${res.isBirthdayToday ? ` · ${esc(t('health.age.birthdayToday'))}` : ` (${esc(t('health.age.inDays'))} ${fmtInt(res.daysUntilNextBirthday)} ${esc(t('health.unit.days'))})`}</span>
          </div>
        </div>
      `;
    }

    if (toolId === 'gpa') {
      const res = T.calcGPA(inp);
      if (res.error) return renderError(res.error);
      let reqCopy = '—';
      if (res.requiredGpa !== null) {
        if (res.requiredGpa <= 0) reqCopy = t('study.gpa.alreadyMet');
        else if (!res.isAchievable) reqCopy = `${fmt(res.requiredGpa, 2)} (${t('study.gpa.impossible')})`;
        else reqCopy = fmt(res.requiredGpa, 2);
      }
      return `
        <div class="health-hero">
          <div class="health-hero-top">
            <span class="health-hero-label">${esc(t('study.gpa.newGpax'))}</span>
            <span class="health-badge health-badge-good">${esc(t('study.gpa.termGpa'))}: ${fmt(res.termGpa, 2)}</span>
          </div>
          <div class="health-hero-value">${fmt(res.newGpax, 2)} <span class="health-hero-unit">/ 4.00</span></div>
        </div>
        <div class="health-stat-grid">
          <div class="health-stat-card">
            <span class="health-stat-label">${esc(t('study.gpa.termCredits'))}</span>
            <span class="health-stat-val">${fmt(res.termCredits, 1)}</span>
          </div>
          <div class="health-stat-card">
            <span class="health-stat-label">${esc(t('study.gpa.totalCredits'))}</span>
            <span class="health-stat-val">${fmt(res.totalCredits, 1)}</span>
          </div>
          <div class="health-stat-card health-stat-wide">
            <span class="health-stat-label">${esc(t('study.gpa.reqGpa'))}</span>
            <span class="health-stat-val">${esc(reqCopy)}</span>
          </div>
        </div>
      `;
    }

    if (toolId === 'resistor') {
      if (inp.subMode === 'color') {
        const res = T.calcResistor({
          bands: Number(inp.bands),
          band1: inp.band1,
          band2: inp.band2,
          band3: inp.band3,
          multiplier: inp.multiplier,
          tolerance: inp.tolerance
        });
        if (res.error) return renderError(res.error);
        const bandHexes = res.bands === 5
          ? [inp.band1, inp.band2, inp.band3, inp.multiplier, inp.tolerance]
          : [inp.band1, inp.band2, inp.multiplier, inp.tolerance];
        return `
          <div class="health-hero">
            <div class="health-hero-top">
              <span class="health-hero-label">${esc(t('study.res.value'))}</span>
              <span class="health-badge health-badge-good">±${res.tolerancePct}%</span>
            </div>
            <div class="health-hero-value">${esc(res.formatted)} <span class="health-hero-unit">±${res.tolerancePct}%</span></div>
            <div class="resistor-visual" aria-hidden="true">
              <span class="resistor-lead"></span>
              <div class="resistor-body">
                ${bandHexes.map((c, idx) => `
                  <span class="resistor-band ${idx === bandHexes.length - 1 ? 'resistor-band-tol' : ''}" style="background:${T.RESISTOR_COLORS[c].hex}"></span>
                `).join('')}
              </div>
              <span class="resistor-lead"></span>
            </div>
          </div>
          <div class="health-stat-grid">
            <div class="health-stat-card health-stat-wide">
              <span class="health-stat-label">${esc(t('study.res.range'))}</span>
              <span class="health-stat-val">${esc(res.minFormatted)} – ${esc(res.maxFormatted)}</span>
            </div>
          </div>
        `;
      }

      if (inp.subMode === 'ohm') {
        const res = T.calcOhmLaw({ solveFor: inp.solveFor, v: inp.v, i: inp.i, r: inp.r });
        if (res.error) return renderError(res.error);
        const heroVal = res.solveFor === 'v' ? `${fmtSmart(res.v)} V`
          : res.solveFor === 'i' ? `${fmtSmart(res.i)} A`
            : T.formatOhms(res.r);
        return `
          <div class="health-hero">
            <div class="health-hero-top">
              <span class="health-hero-label">${esc(t(`study.ohm.${res.solveFor}`))}</span>
              <span class="health-badge health-badge-good">P = ${esc(fmtSmart(res.p))} W</span>
            </div>
            <div class="health-hero-value">${esc(heroVal)}</div>
          </div>
          <div class="health-stat-grid">
            <div class="health-stat-card">
              <span class="health-stat-label">${esc(t('study.ohm.v'))}</span>
              <span class="health-stat-val">${esc(fmtSmart(res.v))} V</span>
            </div>
            <div class="health-stat-card">
              <span class="health-stat-label">${esc(t('study.ohm.i'))}</span>
              <span class="health-stat-val">${esc(fmtSmart(res.i))} A</span>
            </div>
            <div class="health-stat-card">
              <span class="health-stat-label">${esc(t('study.ohm.r'))}</span>
              <span class="health-stat-val">${esc(T.formatOhms(res.r))}</span>
            </div>
            <div class="health-stat-card">
              <span class="health-stat-label">${esc(t('study.ohm.p'))}</span>
              <span class="health-stat-val">${esc(fmtSmart(res.p))} W</span>
            </div>
          </div>
        `;
      }

      const res = T.calcVoltageDivider({ vin: inp.vin, r1: inp.r1, r2: inp.r2 });
      if (res.error) return renderError(res.error);
      return `
        <div class="health-hero">
          <div class="health-hero-top">
            <span class="health-hero-label">${esc(t('study.div.vout'))}</span>
            <span class="health-badge health-badge-good">${fmt(res.ratio * 100, 1)}% Vin</span>
          </div>
          <div class="health-hero-value">${esc(fmtSmart(res.vout))} <span class="health-hero-unit">V</span></div>
        </div>
        <div class="health-stat-grid">
          <div class="health-stat-card">
            <span class="health-stat-label">${esc(t('study.div.current'))}</span>
            <span class="health-stat-val">${esc(fmtSmart(res.currentMa))} mA</span>
          </div>
          <div class="health-stat-card">
            <span class="health-stat-label">${esc(t('study.div.power'))}</span>
            <span class="health-stat-val">${esc(fmtSmart(res.powerMw))} mW</span>
          </div>
        </div>
      `;
    }

    if (toolId === 'equation') {
      const payload = inp.mode === 'quadratic'
        ? { mode: 'quadratic', a: inp.a, b: inp.b, c: inp.c }
        : inp.mode === 'linear2'
          ? { mode: 'linear2', m2: { a1: inp.a1, b1: inp.b1, c1: inp.c1, a2: inp.a2, b2: inp.b2, c2: inp.c2 } }
          : { mode: 'linear3', m3: inp.m3 };
      const res = T.calcEquation(payload);
      if (res.error) return renderError(res.error);

      if (res.mode === 'quadratic') {
        const heroText = res.rootType === 'complex'
          ? `x = ${fmtSmart(res.realPart)} ± ${fmtSmart(res.imagPart)}i`
          : res.rootType === 'oneReal'
            ? `x = ${fmtSmart(res.x1)}`
            : `x₁ = ${fmtSmart(res.x1)},  x₂ = ${fmtSmart(res.x2)}`;
        return `
          <div class="health-hero">
            <div class="health-hero-top">
              <span class="health-hero-label">${esc(t('study.eq.roots'))}</span>
              <span class="health-badge health-badge-good">${esc(t(`study.eq.${res.rootType}`))}</span>
            </div>
            <div class="health-hero-value health-hero-range">${esc(heroText)}</div>
          </div>
          <div class="health-stat-grid">
            <div class="health-stat-card">
              <span class="health-stat-label">${esc(t('study.eq.disc'))}</span>
              <span class="health-stat-val">${esc(fmtSmart(res.discriminant))}</span>
            </div>
            <div class="health-stat-card">
              <span class="health-stat-label">${esc(t('study.eq.vertex'))}</span>
              <span class="health-stat-val">(${esc(fmtSmart(res.vertex.x))}, ${esc(fmtSmart(res.vertex.y))})</span>
            </div>
          </div>
        `;
      }

      if (res.status !== 'unique') {
        return `
          <div class="health-hero">
            <div class="health-hero-top">
              <span class="health-hero-label">${esc(t('study.eq.roots'))}</span>
            </div>
            <div class="health-hero-value health-hero-range">${esc(t(`study.eq.${res.status}`))}</div>
          </div>
        `;
      }

      return `
        <div class="health-hero">
          <div class="health-hero-top">
            <span class="health-hero-label">${esc(t('study.eq.roots'))}</span>
            <span class="health-badge health-badge-good">${esc(t('study.eq.unique'))}</span>
          </div>
          <div class="health-hero-value health-hero-range">
            x = ${esc(fmtSmart(res.x))}, y = ${esc(fmtSmart(res.y))}${res.mode === 'linear3' ? `, z = ${esc(fmtSmart(res.z))}` : ''}
          </div>
        </div>
      `;
    }

    return '';
  }

  /* ===================== WORKSPACE LIFECYCLE ===================== */

  function syncPills() {
    pillButtons.forEach((btn) => {
      const cat = btn.dataset.toolsCat;
      const active = btn.dataset.toolsId === state.active[cat];
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-pressed', String(active));
    });
  }

  function renderResultsOnly(cat) {
    const ws = workspaces[cat];
    if (!ws) return;
    const out = ws.querySelector('[data-results-box]');
    if (out) out.innerHTML = renderResults(state.active[cat]);
  }

  function renderCategory(cat) {
    const ws = workspaces[cat];
    if (!ws) return;
    const toolId = state.active[cat];
    ws.innerHTML = `
      <div class="health-header">
        <div class="health-header-left">
          <h2 class="health-title">${esc(t(TITLE_KEYS[toolId]))}</h2>
        </div>
        <div class="health-header-actions">
          <button type="button" class="health-reset-btn" data-tools-reset="true">${esc(t('health.btn.reset'))}</button>
        </div>
      </div>
      <div class="health-grid">
        <form class="health-card health-form-card" data-studio-form="true" novalidate>
          <div class="health-card-head">${esc(t('health.section.inputs'))}</div>
          <div class="health-fields">
            ${renderFormFields(toolId)}
          </div>
          <button type="submit" class="health-submit-btn">${esc(t('health.btn.calculate'))}</button>
        </form>
        <div class="health-card health-result-card">
          <div class="health-card-head">${esc(t('health.section.results'))}</div>
          <div class="health-results" data-results-box="true" aria-live="polite">
            ${renderResults(toolId)}
          </div>
        </div>
      </div>
    `;
  }

  function renderAll() {
    Object.keys(CATEGORIES).forEach(renderCategory);
  }

  function setTool(cat, toolId) {
    const def = CATEGORIES[cat];
    if (!def || !def.tools.includes(toolId)) return false;
    state.active[cat] = toolId;
    syncPills();
    renderCategory(cat);
    return true;
  }

  function applyField(cat, target) {
    const toolId = state.active[cat];
    const inp = state.inputs[toolId];
    if (!inp) return;

    if (target.dataset.gpaIdx !== undefined) {
      const idx = Number(target.dataset.gpaIdx);
      const key = target.dataset.gpaKey;
      if (inp.courses[idx]) {
        inp.courses[idx][key] = key === 'credits' ? parseFloat(target.value) : target.value;
      }
      return;
    }

    if (target.dataset.m3R !== undefined) {
      const r = Number(target.dataset.m3R);
      const c = Number(target.dataset.m3C);
      if (inp.m3[r]) inp.m3[r][c] = parseFloat(target.value);
      return;
    }

    const field = target.dataset.field;
    if (!field) return;

    if (field === 'category' && toolId === 'unit') {
      inp.category = target.value;
      const defs = T.UNIT_DEFS[inp.category] || T.UNIT_DEFS.area;
      inp.fromUnit = defs[0].id;
      inp.toUnit = (defs[1] || defs[0]).id;
      return;
    }

    if (STRING_FIELDS.has(field)) {
      inp[field] = target.value;
    } else if (BOOL_FIELDS.has(field)) {
      inp[field] = target.value === 'true';
    } else {
      const v = parseFloat(target.value);
      inp[field] = Number.isFinite(v) ? v : NaN;
    }
  }

  function bindCategoryWorkspace(cat) {
    const ws = workspaces[cat];
    if (!ws) return;

    ws.addEventListener('click', (e) => {
      const toolId = state.active[cat];

      if (e.target.closest('[data-tools-reset]')) {
        state.inputs[toolId] = createDefaults()[toolId];
        renderCategory(cat);
        return;
      }

      const fieldBtn = e.target.closest('[data-field-btn]');
      if (fieldBtn) {
        const key = fieldBtn.dataset.fieldBtn;
        const val = fieldBtn.dataset.fieldVal;
        if (BOOL_FIELDS.has(key)) state.inputs[toolId][key] = val === 'true';
        else if (key === 'bands') state.inputs[toolId][key] = Number(val);
        else state.inputs[toolId][key] = val;
        renderCategory(cat);
        return;
      }

      if (e.target.closest('[data-unit-swap]')) {
        const u = state.inputs.unit;
        const tmp = u.fromUnit;
        u.fromUnit = u.toUnit;
        u.toUnit = tmp;
        renderCategory(cat);
        return;
      }

      const elecPreset = e.target.closest('[data-elec-preset]');
      if (elecPreset) {
        const [w, hrs] = elecPreset.dataset.elecPreset.split(',').map(Number);
        state.inputs.electric.watts = w;
        state.inputs.electric.hoursPerDay = hrs;
        renderCategory(cat);
        return;
      }

      if (e.target.closest('[data-age-today]')) {
        state.inputs.age.asOfDateStr = todayOffsetStr(0);
        renderCategory(cat);
        return;
      }

      if (e.target.closest('[data-gpa-add]')) {
        state.inputs.gpa.courses.push({
          name: `${t('study.gpa.subject')} ${state.inputs.gpa.courses.length + 1}`,
          credits: 3,
          grade: 'B+'
        });
        renderCategory(cat);
        return;
      }

      const rmBtn = e.target.closest('[data-gpa-remove]');
      if (rmBtn && state.inputs.gpa.courses.length > 1) {
        state.inputs.gpa.courses.splice(Number(rmBtn.dataset.gpaRemove), 1);
        renderCategory(cat);
      }
    });

    ws.addEventListener('input', (e) => {
      const target = e.target.closest('[data-field], [data-gpa-idx], [data-m3-r]');
      if (!target) return;
      applyField(cat, target);
      renderResultsOnly(cat);
    });

    ws.addEventListener('change', (e) => {
      const target = e.target.closest('[data-field], [data-gpa-idx], [data-m3-r]');
      if (!target) return;
      applyField(cat, target);
      if (target.dataset.structural === 'true') {
        renderCategory(cat);
      } else {
        renderResultsOnly(cat);
      }
    });

    ws.addEventListener('submit', (e) => {
      if (e.target && e.target.dataset && e.target.dataset.studioForm === 'true') {
        e.preventDefault();
        renderResultsOnly(cat);
      }
    });
  }

  function bindEvents() {
    pillButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        setTool(btn.dataset.toolsCat, btn.dataset.toolsId);
      });
    });

    Object.keys(CATEGORIES).forEach(bindCategoryWorkspace);

    window.addEventListener('app:langchange', () => {
      renderAll();
    });
  }

  window.ToolsStudio = Object.freeze({
    CATEGORIES,
    getTool: (cat) => state.active[cat],
    setTool
  });

  syncPills();
  renderAll();
  bindEvents();
})();
