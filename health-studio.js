/* ==========================================================================
   CalculateAnything Fitness & Health Calculators UI Controller
   Declarative 9-tool workspace powered by window.HealthEngine
   ========================================================================== */

(function () {
  'use strict';

  const HEALTH_TOOLS = Object.freeze({
    bmi:         Object.freeze({ id: 'bmi',         i18nKey: 'health.tool.bmi' }),
    tdee:        Object.freeze({ id: 'tdee',        i18nKey: 'health.tool.tdee' }),
    bmr:         Object.freeze({ id: 'bmr',         i18nKey: 'health.tool.bmr' }),
    bodyfat:     Object.freeze({ id: 'bodyfat',     i18nKey: 'health.tool.bodyfat' }),
    idealweight: Object.freeze({ id: 'idealweight', i18nKey: 'health.tool.idealweight' }),
    pace:        Object.freeze({ id: 'pace',        i18nKey: 'health.tool.pace' }),
    pregnancy:   Object.freeze({ id: 'pregnancy',   i18nKey: 'health.tool.pregnancy' }),
    conception:  Object.freeze({ id: 'conception',  i18nKey: 'health.tool.conception' }),
    duedate:     Object.freeze({ id: 'duedate',     i18nKey: 'health.tool.duedate' })
  });

  const UNIT_TOOLS = new Set(['bmi', 'tdee', 'bmr', 'bodyfat', 'idealweight']);

  const E = window.HealthEngine;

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

  function round1(n) {
    return Math.round(n * 10) / 10;
  }

  function safeNumAttr(n, round = false) {
    if (!Number.isFinite(n)) return '';
    return String(round ? round1(n) : n);
  }

  function zeroIfNaN(n) {
    return Number.isFinite(n) ? n : 0;
  }

  function fmtNum(n, digits = 1) {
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

  function fmtWeight(kg) {
    if (state.unit === 'us') {
      return `${fmtNum(E.kgToLb(kg), 1)} ${t('health.unit.lb')}`;
    }
    return `${fmtNum(kg, 1)} ${t('health.unit.kg')}`;
  }

  function fmtDateDisplay(yyyyMmDd) {
    const d = E.parseUtcDate(yyyyMmDd);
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

  function offsetTodayStr(deltaDays) {
    const today = E.todayUtcDate();
    return E.formatUtcDate(E.addUtcDays(today, deltaDays));
  }

  function createDefaults() {
    return {
      bmi: {
        weightKg: 70,
        heightCm: 175
      },
      tdee: {
        gender: 'male',
        age: 28,
        weightKg: 70,
        heightCm: 175,
        formula: 'mifflin',
        bodyFatPct: 18,
        activityFactor: 1.465
      },
      bmr: {
        gender: 'male',
        age: 28,
        weightKg: 70,
        heightCm: 175,
        formula: 'mifflin',
        bodyFatPct: 18
      },
      bodyfat: {
        gender: 'male',
        age: 28,
        weightKg: 70,
        heightCm: 175,
        neckCm: 38,
        waistCm: 82,
        hipCm: 94
      },
      idealweight: {
        gender: 'male',
        heightCm: 175
      },
      pace: {
        solveFor: 'pace',
        distance: 10,
        distanceUnit: 'km',
        timeH: 0,
        timeM: 50,
        timeS: 0,
        paceM: 5,
        paceS: 0,
        paceUnit: 'km'
      },
      pregnancy: {
        basis: 'lmp',
        dateStr: offsetTodayStr(-84),
        cycleLength: 28,
        ultrasoundWeeks: 8,
        ultrasoundDays: 0
      },
      conception: {
        basis: 'duedate',
        dateStr: offsetTodayStr(196),
        cycleLength: 28,
        ultrasoundWeeks: 8,
        ultrasoundDays: 0
      },
      duedate: {
        basis: 'lmp',
        dateStr: offsetTodayStr(-42),
        cycleLength: 28,
        ivfDay: 5,
        ultrasoundWeeks: 8,
        ultrasoundDays: 0
      }
    };
  }

  const state = {
    activeTool: 'bmi',
    unit: 'metric',
    inputs: createDefaults()
  };

  const els = {
    toolButtons: Array.from(document.querySelectorAll('[data-health-tool]')),
    workspace: document.getElementById('health-workspace')
  };

  function isValidTool(toolId) {
    return Object.prototype.hasOwnProperty.call(HEALTH_TOOLS, toolId);
  }

  function syncToolButtons() {
    els.toolButtons.forEach((btn) => {
      const active = btn.dataset.healthTool === state.activeTool;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-pressed', String(active));
    });
  }

  function renderUnitToggle() {
    if (!UNIT_TOOLS.has(state.activeTool)) return '';
    return `
      <div class="health-seg-group" role="group" aria-label="Units">
        <button type="button" class="health-seg-btn ${state.unit === 'metric' ? 'active' : ''}" data-health-unit="metric" aria-pressed="${state.unit === 'metric'}">${esc(t('health.unit.metric'))}</button>
        <button type="button" class="health-seg-btn ${state.unit === 'us' ? 'active' : ''}" data-health-unit="us" aria-pressed="${state.unit === 'us'}">${esc(t('health.unit.us'))}</button>
      </div>
    `;
  }

  function renderGenderField(val) {
    return `
      <div class="health-field">
        <span class="health-label">${esc(t('health.field.gender'))}</span>
        <div class="health-seg-group health-seg-full" role="group" aria-label="${esc(t('health.field.gender'))}">
          <button type="button" class="health-seg-btn ${val === 'male' ? 'active' : ''}" data-field-btn="gender" data-field-val="male" aria-pressed="${val === 'male'}">${esc(t('health.gender.male'))}</button>
          <button type="button" class="health-seg-btn ${val === 'female' ? 'active' : ''}" data-field-btn="gender" data-field-val="female" aria-pressed="${val === 'female'}">${esc(t('health.gender.female'))}</button>
        </div>
      </div>
    `;
  }

  function renderWeightField(weightKg) {
    if (state.unit === 'us') {
      return `
        <label class="health-field">
          <span class="health-label">${esc(t('health.field.weight'))} (${esc(t('health.unit.lb'))})</span>
          <input class="health-input" type="number" step="0.1" min="1" data-field="weightLb" value="${safeNumAttr(E.kgToLb(weightKg), true)}">
        </label>
      `;
    }
    return `
      <label class="health-field">
        <span class="health-label">${esc(t('health.field.weight'))} (${esc(t('health.unit.kg'))})</span>
        <input class="health-input" type="number" step="0.1" min="1" data-field="weightKg" value="${safeNumAttr(weightKg, true)}">
      </label>
    `;
  }

  function renderHeightField(heightCm) {
    if (state.unit === 'us') {
      const ftIn = Number.isFinite(heightCm) ? E.cmToFtIn(heightCm) : { ft: NaN, inches: NaN };
      return `
        <div class="health-field">
          <span class="health-label">${esc(t('health.field.height'))} (${esc(t('health.unit.ft'))} / ${esc(t('health.unit.in'))})</span>
          <div class="health-split-row">
            <div class="health-input-addon">
              <input class="health-input" type="number" step="1" min="0" data-field="heightFt" value="${safeNumAttr(ftIn.ft)}" aria-label="${esc(t('health.field.heightFt'))}">
              <span class="health-addon">${esc(t('health.unit.ft'))}</span>
            </div>
            <div class="health-input-addon">
              <input class="health-input" type="number" step="0.1" min="0" max="11.9" data-field="heightIn" value="${safeNumAttr(ftIn.inches, true)}" aria-label="${esc(t('health.field.heightIn'))}">
              <span class="health-addon">${esc(t('health.unit.in'))}</span>
            </div>
          </div>
        </div>
      `;
    }
    return `
      <label class="health-field">
        <span class="health-label">${esc(t('health.field.height'))} (${esc(t('health.unit.cm'))})</span>
        <input class="health-input" type="number" step="0.1" min="1" data-field="heightCm" value="${safeNumAttr(heightCm, true)}">
      </label>
    `;
  }

  function renderLengthField(fieldKey, labelKey, cmVal) {
    if (state.unit === 'us') {
      return `
        <label class="health-field">
          <span class="health-label">${esc(t(labelKey))} (${esc(t('health.unit.in'))})</span>
          <input class="health-input" type="number" step="0.1" min="1" data-field="${fieldKey}In" value="${safeNumAttr(E.cmToInches(cmVal), true)}">
        </label>
      `;
    }
    return `
      <label class="health-field">
        <span class="health-label">${esc(t(labelKey))} (${esc(t('health.unit.cm'))})</span>
        <input class="health-input" type="number" step="0.1" min="1" data-field="${fieldKey}Cm" value="${safeNumAttr(cmVal, true)}">
      </label>
    `;
  }

  function renderFormulaFields(inp) {
    return `
      <label class="health-field">
        <span class="health-label">${esc(t('health.field.formula'))}</span>
        <select class="health-select" data-field="formula" data-structural="true">
          <option value="mifflin" ${inp.formula === 'mifflin' ? 'selected' : ''}>${esc(t('health.formula.mifflin'))}</option>
          <option value="harris" ${inp.formula === 'harris' ? 'selected' : ''}>${esc(t('health.formula.harris'))}</option>
          <option value="katch" ${inp.formula === 'katch' ? 'selected' : ''}>${esc(t('health.formula.katch'))}</option>
        </select>
      </label>
      ${inp.formula === 'katch' ? `
        <label class="health-field">
          <span class="health-label">${esc(t('health.field.bodyFatPct'))}</span>
          <input class="health-input" type="number" step="0.5" min="1" max="70" data-field="bodyFatPct" value="${safeNumAttr(inp.bodyFatPct)}">
        </label>
      ` : ''}
    `;
  }

  function renderFormFields(toolId) {
    const inp = state.inputs[toolId];

    if (toolId === 'bmi') {
      return `
        ${renderWeightField(inp.weightKg)}
        ${renderHeightField(inp.heightCm)}
      `;
    }

    if (toolId === 'tdee') {
      return `
        ${renderGenderField(inp.gender)}
        <label class="health-field">
          <span class="health-label">${esc(t('health.field.age'))} (${esc(t('health.unit.years'))})</span>
          <input class="health-input" type="number" step="1" min="1" max="120" data-field="age" value="${safeNumAttr(inp.age)}">
        </label>
        ${renderWeightField(inp.weightKg)}
        ${renderHeightField(inp.heightCm)}
        <label class="health-field">
          <span class="health-label">${esc(t('health.field.activity'))}</span>
          <select class="health-select" data-field="activityFactor">
            ${E.ACTIVITY_LEVELS.map((lvl) => `
              <option value="${lvl.factor}" ${Number(inp.activityFactor) === lvl.factor ? 'selected' : ''}>
                ${esc(t(`health.activity.${lvl.key}`))}
              </option>
            `).join('')}
          </select>
        </label>
        ${renderFormulaFields(inp)}
      `;
    }

    if (toolId === 'bmr') {
      return `
        ${renderGenderField(inp.gender)}
        <label class="health-field">
          <span class="health-label">${esc(t('health.field.age'))} (${esc(t('health.unit.years'))})</span>
          <input class="health-input" type="number" step="1" min="1" max="120" data-field="age" value="${safeNumAttr(inp.age)}">
        </label>
        ${renderWeightField(inp.weightKg)}
        ${renderHeightField(inp.heightCm)}
        ${renderFormulaFields(inp)}
      `;
    }

    if (toolId === 'bodyfat') {
      return `
        ${renderGenderField(inp.gender)}
        <label class="health-field">
          <span class="health-label">${esc(t('health.field.age'))} (${esc(t('health.unit.years'))})</span>
          <input class="health-input" type="number" step="1" min="1" max="120" data-field="age" value="${safeNumAttr(inp.age)}">
        </label>
        ${renderWeightField(inp.weightKg)}
        ${renderHeightField(inp.heightCm)}
        ${renderLengthField('neck', 'health.field.neck', inp.neckCm)}
        ${renderLengthField('waist', 'health.field.waist', inp.waistCm)}
        ${inp.gender === 'female' ? renderLengthField('hip', 'health.field.hip', inp.hipCm) : ''}
      `;
    }

    if (toolId === 'idealweight') {
      return `
        ${renderGenderField(inp.gender)}
        ${renderHeightField(inp.heightCm)}
      `;
    }

    if (toolId === 'pace') {
      const showDist = inp.solveFor !== 'distance';
      const showTime = inp.solveFor !== 'time';
      const showPace = inp.solveFor !== 'pace';
      return `
        <div class="health-field">
          <span class="health-label">${esc(t('health.pace.solveFor'))}</span>
          <div class="health-seg-group health-seg-full" role="group" aria-label="${esc(t('health.pace.solveFor'))}">
            <button type="button" class="health-seg-btn ${inp.solveFor === 'pace' ? 'active' : ''}" data-field-btn="solveFor" data-field-val="pace" aria-pressed="${inp.solveFor === 'pace'}">${esc(t('health.pace.mode.pace'))}</button>
            <button type="button" class="health-seg-btn ${inp.solveFor === 'time' ? 'active' : ''}" data-field-btn="solveFor" data-field-val="time" aria-pressed="${inp.solveFor === 'time'}">${esc(t('health.pace.mode.time'))}</button>
            <button type="button" class="health-seg-btn ${inp.solveFor === 'distance' ? 'active' : ''}" data-field-btn="solveFor" data-field-val="distance" aria-pressed="${inp.solveFor === 'distance'}">${esc(t('health.pace.mode.distance'))}</button>
          </div>
        </div>
        ${showDist ? `
          <div class="health-field">
            <span class="health-label">${esc(t('health.pace.distance'))}</span>
            <div class="health-split-row health-split-dist">
              <input class="health-input" type="number" step="0.01" min="0.01" data-field="distance" value="${safeNumAttr(inp.distance)}">
              <select class="health-select" data-field="distanceUnit">
                <option value="km" ${inp.distanceUnit === 'km' ? 'selected' : ''}>${esc(t('health.unit.km'))}</option>
                <option value="mi" ${inp.distanceUnit === 'mi' ? 'selected' : ''}>${esc(t('health.unit.mi'))}</option>
              </select>
            </div>
            <div class="health-preset-row">
              <button type="button" class="health-preset-btn" data-pace-preset="5">${esc(t('health.pace.preset.5k'))}</button>
              <button type="button" class="health-preset-btn" data-pace-preset="10">${esc(t('health.pace.preset.10k'))}</button>
              <button type="button" class="health-preset-btn" data-pace-preset="21.0975">${esc(t('health.pace.preset.half'))}</button>
              <button type="button" class="health-preset-btn" data-pace-preset="42.195">${esc(t('health.pace.preset.full'))}</button>
            </div>
          </div>
        ` : ''}
        ${showTime ? `
          <div class="health-field">
            <span class="health-label">${esc(t('health.pace.time'))}</span>
            <div class="health-split-row health-split-3">
              <div class="health-input-addon">
                <input class="health-input" type="number" step="1" min="0" data-field="timeH" value="${safeNumAttr(inp.timeH)}">
                <span class="health-addon">${esc(t('health.pace.hours'))}</span>
              </div>
              <div class="health-input-addon">
                <input class="health-input" type="number" step="1" min="0" max="59" data-field="timeM" value="${safeNumAttr(inp.timeM)}">
                <span class="health-addon">${esc(t('health.pace.minutes'))}</span>
              </div>
              <div class="health-input-addon">
                <input class="health-input" type="number" step="1" min="0" max="59" data-field="timeS" value="${safeNumAttr(inp.timeS)}">
                <span class="health-addon">${esc(t('health.pace.seconds'))}</span>
              </div>
            </div>
          </div>
        ` : ''}
        ${showPace ? `
          <div class="health-field">
            <span class="health-label">${esc(t('health.pace.paceInput'))}</span>
            <div class="health-split-row health-split-3">
              <div class="health-input-addon">
                <input class="health-input" type="number" step="1" min="0" data-field="paceM" value="${safeNumAttr(inp.paceM)}">
                <span class="health-addon">${esc(t('health.pace.minutes'))}</span>
              </div>
              <div class="health-input-addon">
                <input class="health-input" type="number" step="1" min="0" max="59" data-field="paceS" value="${safeNumAttr(inp.paceS)}">
                <span class="health-addon">${esc(t('health.pace.seconds'))}</span>
              </div>
              <select class="health-select" data-field="paceUnit">
                <option value="km" ${inp.paceUnit === 'km' ? 'selected' : ''}>${esc(t('health.unit.perKm'))}</option>
                <option value="mi" ${inp.paceUnit === 'mi' ? 'selected' : ''}>${esc(t('health.unit.perMi'))}</option>
              </select>
            </div>
          </div>
        ` : ''}
      `;
    }

    if (toolId === 'pregnancy' || toolId === 'conception' || toolId === 'duedate') {
      const bases = toolId === 'pregnancy'
        ? ['lmp', 'duedate', 'conception', 'ultrasound']
        : toolId === 'conception'
          ? ['duedate', 'lmp', 'ultrasound']
          : ['lmp', 'conception', 'ivf', 'ultrasound'];

      return `
        <label class="health-field">
          <span class="health-label">${esc(t('health.preg.basis'))}</span>
          <select class="health-select" data-field="basis" data-structural="true">
            ${bases.map((b) => `
              <option value="${b}" ${inp.basis === b ? 'selected' : ''}>${esc(t(`health.preg.basis.${b}`))}</option>
            `).join('')}
          </select>
        </label>
        <label class="health-field">
          <span class="health-label">${esc(t('health.preg.date'))}</span>
          <input class="health-input" type="date" data-field="dateStr" value="${esc(inp.dateStr)}">
        </label>
        ${inp.basis === 'lmp' ? `
          <label class="health-field">
            <span class="health-label">${esc(t('health.preg.cycleLength'))}</span>
            <input class="health-input" type="number" step="1" min="20" max="45" data-field="cycleLength" value="${safeNumAttr(inp.cycleLength)}">
          </label>
        ` : ''}
        ${inp.basis === 'ultrasound' ? `
          <div class="health-split-row">
            <label class="health-field">
              <span class="health-label">${esc(t('health.preg.usWeeks'))}</span>
              <input class="health-input" type="number" step="1" min="0" max="42" data-field="ultrasoundWeeks" value="${safeNumAttr(inp.ultrasoundWeeks)}">
            </label>
            <label class="health-field">
              <span class="health-label">${esc(t('health.preg.usDays'))}</span>
              <input class="health-input" type="number" step="1" min="0" max="6" data-field="ultrasoundDays" value="${safeNumAttr(inp.ultrasoundDays)}">
            </label>
          </div>
        ` : ''}
        ${toolId === 'duedate' && inp.basis === 'ivf' ? `
          <div class="health-field">
            <span class="health-label">${esc(t('health.preg.ivfDay'))}</span>
            <div class="health-seg-group health-seg-full" role="group" aria-label="${esc(t('health.preg.ivfDay'))}">
              <button type="button" class="health-seg-btn ${Number(inp.ivfDay) === 3 ? 'active' : ''}" data-field-btn="ivfDay" data-field-val="3" aria-pressed="${Number(inp.ivfDay) === 3}">${esc(t('health.preg.ivfDay3'))}</button>
              <button type="button" class="health-seg-btn ${Number(inp.ivfDay) === 5 ? 'active' : ''}" data-field-btn="ivfDay" data-field-val="5" aria-pressed="${Number(inp.ivfDay) === 5}">${esc(t('health.preg.ivfDay5'))}</button>
            </div>
          </div>
        ` : ''}
      `;
    }

    return '';
  }

  function renderError(code) {
    return `
      <div class="health-error-box" role="alert">
        ${esc(t(`health.error.${code}`, t('health.error.invalidInput')))}
      </div>
    `;
  }

  function bmiTone(categoryKey) {
    if (categoryKey === 'normal') return 'good';
    if (categoryKey === 'mildThin' || categoryKey === 'overweight') return 'warn';
    return 'alert';
  }

  function bmiPointerPct(bmi) {
    const clamped = Math.max(12, Math.min(42, bmi));
    return ((clamped - 12) / (42 - 12)) * 100;
  }

  function aceTone(categoryKey) {
    if (categoryKey === 'athletes' || categoryKey === 'fitness') return 'good';
    if (categoryKey === 'essential' || categoryKey === 'average') return 'warn';
    return 'alert';
  }

  function renderResults(toolId) {
    const inp = state.inputs[toolId];

    if (toolId === 'bmi') {
      const res = E.calcBMI({ weightKg: inp.weightKg, heightCm: inp.heightCm });
      if (res.error) return renderError(res.error);
      const tone = bmiTone(res.categoryKey);
      const ptrPct = bmiPointerPct(res.bmi).toFixed(1);
      return `
        <div class="health-hero">
          <div class="health-hero-top">
            <span class="health-hero-label">${esc(t('health.bmi.label'))}</span>
            <span class="health-badge health-badge-${tone}">${esc(t(`health.bmi.cat.${res.categoryKey}`))}</span>
          </div>
          <div class="health-hero-value">${fmtNum(res.bmi, 1)} <span class="health-hero-unit">kg/m²</span></div>
          <div class="bmi-gauge" aria-hidden="true">
            <div class="bmi-gauge-track">
              <span class="bmi-seg bmi-seg-under" style="width:21.7%"></span>
              <span class="bmi-seg bmi-seg-normal" style="width:21.7%"></span>
              <span class="bmi-seg bmi-seg-over" style="width:16.6%"></span>
              <span class="bmi-seg bmi-seg-obese" style="width:40%"></span>
            </div>
            <span class="bmi-gauge-pointer" style="left:${ptrPct}%"></span>
            <div class="bmi-gauge-ticks">
              <span>12</span>
              <span>18.5</span>
              <span>25</span>
              <span>30</span>
              <span>42</span>
            </div>
          </div>
        </div>
        <div class="health-stat-grid">
          <div class="health-stat-card health-stat-wide">
            <span class="health-stat-label">${esc(t('health.bmi.healthyRange'))}</span>
            <span class="health-stat-val">${esc(fmtWeight(res.healthyMinKg))} – ${esc(fmtWeight(res.healthyMaxKg))}</span>
          </div>
          <div class="health-stat-card">
            <span class="health-stat-label">${esc(t('health.bmi.prime'))}</span>
            <span class="health-stat-val">${fmtNum(res.bmiPrime, 2)}</span>
          </div>
          <div class="health-stat-card">
            <span class="health-stat-label">${esc(t('health.bmi.ponderal'))}</span>
            <span class="health-stat-val">${fmtNum(res.ponderalIndex, 1)} kg/m³</span>
          </div>
        </div>
      `;
    }

    if (toolId === 'tdee') {
      const res = E.calcTDEE({
        gender: inp.gender,
        age: inp.age,
        weightKg: inp.weightKg,
        heightCm: inp.heightCm,
        formula: inp.formula,
        bodyFatPct: inp.bodyFatPct,
        activityFactor: inp.activityFactor
      });
      if (res.error) return renderError(res.error);
      const unitKcal = t('health.unit.kcalDay');
      const renderGoalRow = (labelKey, g) => `
        <div class="health-goal-row">
          <div class="health-goal-copy">
            <span class="health-goal-name">${esc(t(labelKey))}</span>
            ${g.belowRecommended ? `<span class="health-goal-warn">${esc(t('health.tdee.belowMin'))} (&lt;${fmtInt(res.minRecommended)})</span>` : ''}
          </div>
          <span class="health-goal-val">${fmtInt(g.calories)} <small>${esc(unitKcal)}</small></span>
        </div>
      `;
      return `
        <div class="health-hero">
          <div class="health-hero-top">
            <span class="health-hero-label">${esc(t('health.tdee.maintain'))}</span>
            <span class="health-badge health-badge-good">${esc(t('health.tdee.bmrNote'))}: ${fmtInt(res.bmr)}</span>
          </div>
          <div class="health-hero-value">${fmtInt(res.tdee)} <span class="health-hero-unit">${esc(unitKcal)}</span></div>
        </div>
        <div class="health-goal-groups">
          <div class="health-goal-card">
            <h4 class="health-subhead">${esc(t('health.tdee.loseGroup'))}</h4>
            ${renderGoalRow('health.tdee.mildLoss', res.goals.mildLoss)}
            ${renderGoalRow('health.tdee.loss', res.goals.loss)}
            ${renderGoalRow('health.tdee.extremeLoss', res.goals.extremeLoss)}
          </div>
          <div class="health-goal-card">
            <h4 class="health-subhead">${esc(t('health.tdee.gainGroup'))}</h4>
            ${renderGoalRow('health.tdee.mildGain', res.goals.mildGain)}
            ${renderGoalRow('health.tdee.gain', res.goals.gain)}
            ${renderGoalRow('health.tdee.fastGain', res.goals.fastGain)}
          </div>
        </div>
      `;
    }

    if (toolId === 'bmr') {
      const res = E.calcBMR({
        gender: inp.gender,
        age: inp.age,
        weightKg: inp.weightKg,
        heightCm: inp.heightCm,
        formula: inp.formula,
        bodyFatPct: inp.bodyFatPct
      });
      if (res.error) return renderError(res.error);
      const unitKcal = t('health.unit.kcalDay');
      return `
        <div class="health-hero">
          <div class="health-hero-top">
            <span class="health-hero-label">${esc(t('health.tdee.bmrNote'))}</span>
            <span class="health-badge health-badge-good">${esc(t(`health.formula.${res.formula}`))}</span>
          </div>
          <div class="health-hero-value">${fmtInt(res.bmr)} <span class="health-hero-unit">${esc(unitKcal)}</span></div>
        </div>
        <div class="health-table-card">
          <h4 class="health-subhead">${esc(t('health.bmr.tableHeading'))}</h4>
          <table class="health-table">
            <thead>
              <tr>
                <th>${esc(t('health.bmr.colActivity'))}</th>
                <th class="num">${esc(t('health.bmr.colCalories'))}</th>
              </tr>
            </thead>
            <tbody>
              ${res.activityTable.map((row) => `
                <tr>
                  <td>${esc(t(`health.activityShort.${row.key}`))}</td>
                  <td class="num">${fmtInt(row.calories)}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      `;
    }

    if (toolId === 'bodyfat') {
      const res = E.calcBodyFat({
        gender: inp.gender,
        age: inp.age,
        weightKg: inp.weightKg,
        heightCm: inp.heightCm,
        neckCm: inp.neckCm,
        waistCm: inp.waistCm,
        hipCm: inp.hipCm
      });
      if (res.error) return renderError(res.error);
      const fatW = Math.max(0, Math.min(100, res.bodyFatPct)).toFixed(1);
      const leanW = (100 - Number(fatW)).toFixed(1);
      return `
        <div class="health-hero">
          <div class="health-hero-top">
            <span class="health-hero-label">${esc(t('health.bodyfat.navyLabel'))}</span>
            <span class="health-badge health-badge-${aceTone(res.categoryKey)}">${esc(t(`health.bodyfat.cat.${res.categoryKey}`))}</span>
          </div>
          <div class="health-hero-value">${fmtNum(res.bodyFatPct, 1)}<span class="health-hero-unit">%</span></div>
          <div class="comp-bar-wrap">
            <div class="comp-bar">
              <span class="comp-seg-fat" style="width:${fatW}%"></span>
              <span class="comp-seg-lean" style="width:${leanW}%"></span>
            </div>
            <div class="comp-bar-legend">
              <span>${esc(t('health.bodyfat.fatMass'))}: ${fatW}%</span>
              <span>${esc(t('health.bodyfat.leanMass'))}: ${leanW}%</span>
            </div>
          </div>
        </div>
        <div class="health-stat-grid">
          <div class="health-stat-card">
            <span class="health-stat-label">${esc(t('health.bodyfat.fatMass'))}</span>
            <span class="health-stat-val">${esc(fmtWeight(res.fatMassKg))}</span>
          </div>
          <div class="health-stat-card">
            <span class="health-stat-label">${esc(t('health.bodyfat.leanMass'))}</span>
            <span class="health-stat-val">${esc(fmtWeight(res.leanMassKg))}</span>
          </div>
          <div class="health-stat-card health-stat-wide">
            <span class="health-stat-label">${esc(t('health.bodyfat.bmiMethod'))}</span>
            <span class="health-stat-val">${fmtNum(res.bmiBodyFatPct, 1)}%</span>
          </div>
        </div>
      `;
    }

    if (toolId === 'idealweight') {
      const res = E.calcIdealWeight({ gender: inp.gender, heightCm: inp.heightCm });
      if (res.error) return renderError(res.error);
      const rows = [
        { key: 'robinson', kg: res.robinson },
        { key: 'miller',   kg: res.miller },
        { key: 'devine',   kg: res.devine },
        { key: 'hamwi',    kg: res.hamwi }
      ];
      return `
        <div class="health-hero">
          <div class="health-hero-top">
            <span class="health-hero-label">${esc(t('health.ideal.healthyBmi'))}</span>
          </div>
          <div class="health-hero-value health-hero-range">${esc(fmtWeight(res.healthyBmiMinKg))} – ${esc(fmtWeight(res.healthyBmiMaxKg))}</div>
        </div>
        <div class="health-table-card">
          <h4 class="health-subhead">${esc(t('health.ideal.tableHeading'))}</h4>
          <table class="health-table">
            <thead>
              <tr>
                <th>${esc(t('health.ideal.colFormula'))}</th>
                <th class="num">${esc(t('health.ideal.colWeight'))}</th>
              </tr>
            </thead>
            <tbody>
              ${rows.map((r) => `
                <tr>
                  <td>${esc(t(`health.ideal.${r.key}`))}</td>
                  <td class="num">${esc(fmtWeight(r.kg))}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      `;
    }

    if (toolId === 'pace') {
      const timeSec = zeroIfNaN(inp.timeH) * 3600 + zeroIfNaN(inp.timeM) * 60 + zeroIfNaN(inp.timeS);
      const paceSec = zeroIfNaN(inp.paceM) * 60 + zeroIfNaN(inp.paceS);
      const res = E.calcPace({
        solveFor: inp.solveFor,
        distance: inp.distance,
        distanceUnit: inp.distanceUnit,
        timeSec,
        paceSec,
        paceUnit: inp.paceUnit
      });
      if (res.error) return renderError(res.error);

      let heroLabel;
      let heroVal;
      let heroUnit;
      if (inp.solveFor === 'time') {
        heroLabel = t('health.pace.resultTime');
        heroVal = E.formatDuration(res.totalTimeSec);
        heroUnit = '';
      } else if (inp.solveFor === 'distance') {
        heroLabel = t('health.pace.resultDistance');
        heroVal = fmtNum(res.distanceKm, 2);
        heroUnit = `${t('health.unit.km')} (${fmtNum(res.distanceMi, 2)} ${t('health.unit.mi')})`;
      } else {
        heroLabel = t('health.pace.resultPaceKm');
        heroVal = E.formatDuration(res.secPerKm);
        heroUnit = t('health.unit.perKm');
      }

      return `
        <div class="health-hero">
          <div class="health-hero-top">
            <span class="health-hero-label">${esc(heroLabel)}</span>
          </div>
          <div class="health-hero-value">${esc(heroVal)} ${heroUnit ? `<span class="health-hero-unit">${esc(heroUnit)}</span>` : ''}</div>
        </div>
        <div class="health-stat-grid">
          <div class="health-stat-card">
            <span class="health-stat-label">${esc(t('health.pace.resultPaceKm'))}</span>
            <span class="health-stat-val">${esc(E.formatDuration(res.secPerKm))} ${esc(t('health.unit.perKm'))}</span>
          </div>
          <div class="health-stat-card">
            <span class="health-stat-label">${esc(t('health.pace.resultPaceMi'))}</span>
            <span class="health-stat-val">${esc(E.formatDuration(res.secPerMi))} ${esc(t('health.unit.perMi'))}</span>
          </div>
          <div class="health-stat-card health-stat-wide">
            <span class="health-stat-label">${esc(t('health.pace.resultSpeed'))}</span>
            <span class="health-stat-val">${fmtNum(res.speedKmh, 2)} ${esc(t('health.unit.kmh'))} · ${fmtNum(res.speedMph, 2)} ${esc(t('health.unit.mph'))}</span>
          </div>
        </div>
        <div class="health-table-card">
          <h4 class="health-subhead">${esc(t('health.pace.splitsHeading'))}</h4>
          <table class="health-table">
            <tbody>
              ${res.splits.map((s) => `
                <tr>
                  <td>${esc(s.label)}</td>
                  <td class="num">${esc(s.formatted)}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      `;
    }

    if (toolId === 'pregnancy') {
      const res = E.calcPregnancy({
        basis: inp.basis,
        dateStr: inp.dateStr,
        cycleLength: inp.cycleLength,
        ultrasoundWeeks: inp.ultrasoundWeeks,
        ultrasoundDays: inp.ultrasoundDays
      });
      if (res.error) return renderError(res.error);
      const pct = res.progressPct.toFixed(1);
      const remainingCopy = res.daysRemaining >= 0
        ? `${t('health.preg.daysRemaining')} ${fmtInt(res.daysRemaining)} ${t('health.unit.days')}`
        : `${t('health.preg.pastDue')} ${fmtInt(Math.abs(res.daysRemaining))} ${t('health.unit.days')}`;
      return `
        <div class="health-hero">
          <div class="health-hero-top">
            <span class="health-hero-label">${esc(t('health.preg.currentAge'))}</span>
            <span class="health-badge health-badge-good">${esc(t(`health.preg.trimester${res.trimester}`))}</span>
          </div>
          <div class="health-hero-value">
            ${fmtInt(res.weeks)} <span class="health-hero-unit">${esc(t('health.unit.weeks'))}</span>
            ${fmtInt(res.days)} <span class="health-hero-unit">${esc(t('health.unit.days'))}</span>
          </div>
          <div class="preg-progress-wrap">
            <div class="preg-progress-meta">
              <span>${esc(t('health.preg.progress'))}: ${pct}%</span>
              <span>${esc(remainingCopy)}</span>
            </div>
            <div class="preg-progress-track">
              <div class="preg-progress-fill" style="width:${pct}%"></div>
            </div>
            <div class="preg-trimester-ticks">
              <span>T1</span>
              <span>T2 (13w)</span>
              <span>T3 (27w)</span>
              <span>40w</span>
            </div>
          </div>
        </div>
        <div class="health-stat-grid">
          <div class="health-stat-card health-stat-wide">
            <span class="health-stat-label">${esc(t('health.preg.dueDate'))}</span>
            <span class="health-stat-val">${esc(fmtDateDisplay(res.dueDate))}</span>
          </div>
          <div class="health-stat-card">
            <span class="health-stat-label">${esc(t('health.preg.conceptionDate'))}</span>
            <span class="health-stat-val">${esc(fmtDateDisplay(res.conceptionDate))}</span>
          </div>
          <div class="health-stat-card">
            <span class="health-stat-label">${esc(t('health.preg.lmpDate'))}</span>
            <span class="health-stat-val">${esc(fmtDateDisplay(res.lmpDate))}</span>
          </div>
        </div>
      `;
    }

    if (toolId === 'conception') {
      const res = E.calcConception({
        basis: inp.basis,
        dateStr: inp.dateStr,
        cycleLength: inp.cycleLength,
        ultrasoundWeeks: inp.ultrasoundWeeks,
        ultrasoundDays: inp.ultrasoundDays
      });
      if (res.error) return renderError(res.error);
      return `
        <div class="health-hero">
          <div class="health-hero-top">
            <span class="health-hero-label">${esc(t('health.preg.conceptionDate'))}</span>
          </div>
          <div class="health-hero-value health-hero-range">${esc(fmtDateDisplay(res.conceptionDate))}</div>
        </div>
        <div class="health-stat-grid">
          <div class="health-stat-card health-stat-wide">
            <span class="health-stat-label">${esc(t('health.preg.mostProbable'))}</span>
            <span class="health-stat-val">${esc(fmtDateDisplay(res.mostProbableStart))} – ${esc(fmtDateDisplay(res.mostProbableEnd))}</span>
          </div>
          <div class="health-stat-card health-stat-wide">
            <span class="health-stat-label">${esc(t('health.preg.possible'))}</span>
            <span class="health-stat-val">${esc(fmtDateDisplay(res.possibleStart))} – ${esc(fmtDateDisplay(res.possibleEnd))}</span>
          </div>
          <div class="health-stat-card">
            <span class="health-stat-label">${esc(t('health.preg.dueDate'))}</span>
            <span class="health-stat-val">${esc(fmtDateDisplay(res.dueDate))}</span>
          </div>
          <div class="health-stat-card">
            <span class="health-stat-label">${esc(t('health.preg.lmpDate'))}</span>
            <span class="health-stat-val">${esc(fmtDateDisplay(res.lmpDate))}</span>
          </div>
        </div>
      `;
    }

    if (toolId === 'duedate') {
      const res = E.calcDueDate({
        basis: inp.basis,
        dateStr: inp.dateStr,
        cycleLength: inp.cycleLength,
        ivfDay: inp.ivfDay,
        ultrasoundWeeks: inp.ultrasoundWeeks,
        ultrasoundDays: inp.ultrasoundDays
      });
      if (res.error) return renderError(res.error);
      return `
        <div class="health-hero">
          <div class="health-hero-top">
            <span class="health-hero-label">${esc(t('health.preg.dueDate'))}</span>
          </div>
          <div class="health-hero-value health-hero-range">${esc(fmtDateDisplay(res.dueDate))}</div>
        </div>
        <div class="health-stat-grid">
          <div class="health-stat-card">
            <span class="health-stat-label">${esc(t('health.preg.conceptionDate'))}</span>
            <span class="health-stat-val">${esc(fmtDateDisplay(res.conceptionDate))}</span>
          </div>
          <div class="health-stat-card">
            <span class="health-stat-label">${esc(t('health.preg.lmpDate'))}</span>
            <span class="health-stat-val">${esc(fmtDateDisplay(res.lmpDate))}</span>
          </div>
          <div class="health-stat-card">
            <span class="health-stat-label">${esc(t('health.preg.t1End'))}</span>
            <span class="health-stat-val">${esc(fmtDateDisplay(res.trimester1End))}</span>
          </div>
          <div class="health-stat-card">
            <span class="health-stat-label">${esc(t('health.preg.t2End'))}</span>
            <span class="health-stat-val">${esc(fmtDateDisplay(res.trimester2End))}</span>
          </div>
        </div>
      `;
    }

    return '';
  }

  function renderResultsOnly() {
    const out = document.getElementById('health-results');
    if (out) {
      out.innerHTML = renderResults(state.activeTool);
    }
  }

  function renderWorkspace() {
    if (!els.workspace) return;
    const toolId = state.activeTool;
    els.workspace.innerHTML = `
      <div class="health-header">
        <div class="health-header-left">
          <h2 class="health-title">${esc(t(`health.title.${toolId}`))}</h2>
        </div>
        <div class="health-header-actions">
          ${renderUnitToggle()}
          <button type="button" class="health-reset-btn" data-health-reset="true">${esc(t('health.btn.reset'))}</button>
        </div>
      </div>
      <div class="health-grid">
        <form class="health-card health-form-card" id="health-form" novalidate>
          <div class="health-card-head">${esc(t('health.section.inputs'))}</div>
          <div class="health-fields">
            ${renderFormFields(toolId)}
          </div>
          <button type="submit" class="health-submit-btn">${esc(t('health.btn.calculate'))}</button>
        </form>
        <div class="health-card health-result-card">
          <div class="health-card-head">${esc(t('health.section.results'))}</div>
          <div class="health-results" id="health-results" aria-live="polite">
            ${renderResults(toolId)}
          </div>
        </div>
      </div>
    `;
  }

  function readNumericInput(el) {
    const v = parseFloat(el.value);
    return Number.isFinite(v) ? v : NaN;
  }

  function applyFieldChange(field, el) {
    const inp = state.inputs[state.activeTool];
    if (!inp) return;

    if (field === 'weightLb') {
      const lb = readNumericInput(el);
      inp.weightKg = Number.isFinite(lb) ? E.lbToKg(lb) : NaN;
      return;
    }

    if (field === 'heightFt' || field === 'heightIn') {
      const ftEl = els.workspace.querySelector('[data-field="heightFt"]');
      const inEl = els.workspace.querySelector('[data-field="heightIn"]');
      const ft = ftEl ? readNumericInput(ftEl) : 0;
      const inches = inEl ? readNumericInput(inEl) : 0;
      inp.heightCm = (Number.isFinite(ft) && Number.isFinite(inches))
        ? E.ftInToCm(ft, inches)
        : NaN;
      return;
    }

    if (field === 'neckIn' || field === 'waistIn' || field === 'hipIn') {
      const inches = readNumericInput(el);
      const base = field.slice(0, -2) + 'Cm';
      inp[base] = Number.isFinite(inches) ? inches * 2.54 : NaN;
      return;
    }

    if (
      field === 'formula' ||
      field === 'basis' ||
      field === 'dateStr' ||
      field === 'distanceUnit' ||
      field === 'paceUnit'
    ) {
      inp[field] = el.value;
      return;
    }

    inp[field] = readNumericInput(el);
  }

  function setTool(toolId) {
    if (!isValidTool(toolId)) return false;
    state.activeTool = toolId;
    syncToolButtons();
    renderWorkspace();
    return true;
  }

  function setUnit(unit) {
    if (unit !== 'metric' && unit !== 'us') return false;
    if (state.unit === unit) return true;
    state.unit = unit;
    renderWorkspace();
    return true;
  }

  function recalculate() {
    renderResultsOnly();
    return true;
  }

  function bindEvents() {
    els.toolButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        setTool(btn.dataset.healthTool);
      });
    });

    if (els.workspace) {
      els.workspace.addEventListener('click', (e) => {
        const unitBtn = e.target.closest('[data-health-unit]');
        if (unitBtn) {
          setUnit(unitBtn.dataset.healthUnit);
          return;
        }

        const resetBtn = e.target.closest('[data-health-reset]');
        if (resetBtn) {
          state.inputs[state.activeTool] = createDefaults()[state.activeTool];
          renderWorkspace();
          return;
        }

        const fieldBtn = e.target.closest('[data-field-btn]');
        if (fieldBtn) {
          const inp = state.inputs[state.activeTool];
          const key = fieldBtn.dataset.fieldBtn;
          const rawVal = fieldBtn.dataset.fieldVal;
          inp[key] = key === 'ivfDay' ? Number(rawVal) : rawVal;
          renderWorkspace();
          return;
        }

        const presetBtn = e.target.closest('[data-pace-preset]');
        if (presetBtn) {
          const km = parseFloat(presetBtn.dataset.pacePreset);
          const inp = state.inputs.pace;
          inp.distance = inp.distanceUnit === 'mi'
            ? Math.round((km / E.KM_PER_MILE) * 100) / 100
            : km;
          renderWorkspace();
        }
      });

      els.workspace.addEventListener('input', (e) => {
        const target = e.target.closest('[data-field]');
        if (!target) return;
        applyFieldChange(target.dataset.field, target);
        renderResultsOnly();
      });

      els.workspace.addEventListener('change', (e) => {
        const target = e.target.closest('[data-field]');
        if (!target) return;
        applyFieldChange(target.dataset.field, target);
        if (target.dataset.structural === 'true') {
          renderWorkspace();
        } else {
          renderResultsOnly();
        }
      });

      els.workspace.addEventListener('submit', (e) => {
        if (e.target && e.target.id === 'health-form') {
          e.preventDefault();
          renderResultsOnly();
        }
      });
    }

    window.addEventListener('app:langchange', () => {
      renderWorkspace();
    });
  }

  window.HealthStudio = Object.freeze({
    HEALTH_TOOLS,
    getTool: () => state.activeTool,
    setTool,
    getUnit: () => state.unit,
    setUnit,
    recalculate
  });

  syncToolButtons();
  renderWorkspace();
  bindEvents();
})();
