/* ==========================================================================
   CalculateAnything Web Calculator Controller
   ========================================================================== */

(function () {
  'use strict';

  const {
    CalcError,
    Complex,
    CONSTANTS,
    CONVERSIONS,
    evaluateExpression,
    evaluateBaseN,
    formatBaseN,
    toFraction,
    formatFraction,
    formatEngineering,
    formatDMS,
    formatPlainNumber,
    formatComplex
  } = window.CalcEngine;

  const t = (key, fb) => (window.AppPrefs ? window.AppPrefs.t(key, fb) : fb);

  /* ================= STATE ================= */
  const STORAGE_KEY = 'calculate_anything_state_v1';

  const state = {
    expr: '',
    cursor: 0,
    justEvaluated: false,
    errorState: false,
    poweredOff: false,
    insertMode: true, // true = insert, false = overwrite

    // Modifiers
    shift: false,
    alpha: false,
    hyp: false,
    stoMode: false,
    rclMode: false,

    // Calculator modes & settings
    mode: 'COMP',        // 'COMP' | 'CMPLX' | 'BASE'
    base: 'DEC',         // 'DEC' | 'HEX' | 'BIN' | 'OCT'
    angleUnit: 'DEG',    // 'DEG' | 'RAD' | 'GRAD'
    formatMode: 'NORM',  // 'NORM' | 'FIX' | 'SCI'
    formatDigits: 3,
    mixedFrac: false,    // false = d/c, true = a b/c
    cmplxPolar: false,   // false = a+bi, true = r∠θ
    soundOn: false,
    lcdBacklit: false,

    // Result display state
    lastValue: Complex.fromReal(0),
    lastIntValue: 0,
    lastResultText: '0',
    lastResultPrefix: '',
    displayFormat: 'DECIMAL', // 'DECIMAL' | 'FRAC' | 'ENG' | 'DMS' | 'POLAR' | 'RECT' | 'POLREC'
    engExp: null,
    engPrefix: '',
    polRecInfo: null,

    // Memory variables
    vars: {
      A: Complex.fromReal(0),
      B: Complex.fromReal(0),
      C: Complex.fromReal(0),
      D: Complex.fromReal(0),
      E: Complex.fromReal(0),
      F: Complex.fromReal(0),
      X: Complex.fromReal(0),
      Y: Complex.fromReal(0),
      M: Complex.fromReal(0),
      Ans: Complex.fromReal(0)
    },

    // History
    history: [],
    historyIndex: -1,

    // Active LCD menu
    activeMenu: null // { id, title, hint, items: [{ key, label, action }] }
  };

  /* ================= DOM REFERENCES ================= */
  const els = {
    calc: document.getElementById('calculator'),
    lcdScreen: document.getElementById('lcd-screen'),
    lcdExprWrap: document.getElementById('lcd-expr-wrap'),
    lcdExpr: document.getElementById('lcd-expr'),
    lcdResult: document.getElementById('lcd-result'),
    lcdResultPrefix: document.getElementById('lcd-result-prefix'),
    lcdMenu: document.getElementById('lcd-menu'),
    lcdMenuTitle: document.getElementById('lcd-menu-title'),
    lcdMenuHint: document.getElementById('lcd-menu-hint'),
    lcdMenuGrid: document.getElementById('lcd-menu-grid'),

    indShift: document.getElementById('ind-shift'),
    indAlpha: document.getElementById('ind-alpha'),
    indM: document.getElementById('ind-m'),
    indSto: document.getElementById('ind-sto'),
    indHyp: document.getElementById('ind-hyp'),
    indAngle: document.getElementById('ind-angle'),
    indFormat: document.getElementById('ind-format'),
    indMode: document.getElementById('ind-mode'),
    indBase: document.getElementById('ind-base'),
    indEng: document.getElementById('ind-eng'),
    indHistory: document.getElementById('ind-history'),

    shiftBtn: document.querySelector('[data-action="shift"]'),
    alphaBtn: document.querySelector('[data-action="alpha"]'),

    btnHistory: document.getElementById('btn-history'),
    btnLcdLight: document.getElementById('btn-lcd-light'),
    btnHelp: document.getElementById('btn-help'),
    historyDrawer: document.getElementById('history-drawer'),
    helpDrawer: document.getElementById('help-drawer'),
    historyList: document.getElementById('history-list'),
    btnClearHistory: document.getElementById('btn-clear-history')
  };

  /* ================= AUDIO & HAPTIC FEEDBACK ================= */
  let audioCtx = null;

  function playClickSound(pitch = 620) {
    if (!state.soundOn) return;
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      if (!audioCtx) audioCtx = new Ctx();
      if (audioCtx.state === 'suspended') audioCtx.resume();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(pitch, audioCtx.currentTime);
      gain.gain.setValueAtTime(0.05, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.03);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.032);
    } catch (_) {
      // Ignore audio errors
    }
  }

  function triggerHaptic() {
    if (navigator.vibrate) {
      try { navigator.vibrate(8); } catch (_) {}
    }
  }

  /* ================= PERSISTENCE ================= */
  function saveSettings() {
    try {
      const payload = {
        angleUnit: state.angleUnit,
        formatMode: state.formatMode,
        formatDigits: state.formatDigits,
        mixedFrac: state.mixedFrac,
        soundOn: state.soundOn,
        lcdBacklit: state.lcdBacklit,
        history: state.history.slice(0, 40)
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch (_) {}
  }

  function loadSettings() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const data = JSON.parse(raw);
      if (['DEG', 'RAD', 'GRAD'].includes(data.angleUnit)) state.angleUnit = data.angleUnit;
      if (['NORM', 'FIX', 'SCI'].includes(data.formatMode)) state.formatMode = data.formatMode;
      if (typeof data.formatDigits === 'number') state.formatDigits = data.formatDigits;
      if (typeof data.mixedFrac === 'boolean') state.mixedFrac = data.mixedFrac;
      if (typeof data.soundOn === 'boolean') state.soundOn = data.soundOn;
      if (typeof data.lcdBacklit === 'boolean') state.lcdBacklit = data.lcdBacklit;
      if (Array.isArray(data.history)) state.history = data.history.slice(0, 40);
    } catch (_) {}
  }

  /* ================= EXPRESSION EDITING HELPERS ================= */
  // Atomic tokens so backspace / cursor left-right moves cleanly over multi-char tokens like 'sin(', 'Ans', '×10^'
  const ATOMIC_TOKENS = [
    'sinh⁻¹(', 'cosh⁻¹(', 'tanh⁻¹(',
    'sin⁻¹(', 'cos⁻¹(', 'tan⁻¹(',
    'sinh(', 'cosh(', 'tanh(',
    'sin(', 'cos(', 'tan(',
    'logBase(', 'Conjg(', 'ReP(', 'ImP(',
    'log(', 'ln(', 'Abs(', 'arg(',
    'Pol(', 'Rec(', 'Rnd(',
    'XL(', 'XC(', 'f0(', 'dBp(', 'dB(',
    '³√(', '√(', '×10^', 'Ans', 'Ran#',
    '⁻¹', 'ˣ√', 'and', 'xor', 'not', 'neg', 'or'
  ];

  function getPrevTokenBoundary(str, pos) {
    if (pos <= 0) return 0;
    for (const tok of ATOMIC_TOKENS) {
      if (pos >= tok.length && str.slice(pos - tok.length, pos) === tok) {
        return pos - tok.length;
      }
    }
    return pos - 1;
  }

  function getNextTokenBoundary(str, pos) {
    if (pos >= str.length) return str.length;
    for (const tok of ATOMIC_TOKENS) {
      if (str.slice(pos, pos + tok.length) === tok) {
        return pos + tok.length;
      }
    }
    return pos + 1;
  }

  function insertText(text, isContinuationOp = false) {
    if (state.poweredOff) return;
    if (state.errorState) {
      state.expr = '';
      state.cursor = 0;
      state.errorState = false;
    }

    if (state.justEvaluated) {
      state.justEvaluated = false;
      state.engExp = null;
      state.engPrefix = '';
      state.polRecInfo = null;
      if (isContinuationOp) {
        state.expr = 'Ans';
        state.cursor = 3;
      } else {
        state.expr = '';
        state.cursor = 0;
      }
    }

    const before = state.expr.slice(0, state.cursor);
    let after = state.expr.slice(state.cursor);

    if (!state.insertMode && after.length > 0) {
      const nextPos = getNextTokenBoundary(state.expr, state.cursor);
      after = state.expr.slice(nextPos);
    }

    state.expr = before + text + after;
    state.cursor = before.length + text.length;
    state.historyIndex = -1;
    render();
  }

  function deleteBeforeCursor() {
    if (state.poweredOff) return;
    if (state.errorState) {
      clearAll();
      return;
    }
    if (state.justEvaluated) {
      // Allow editing previous expression on DEL
      state.justEvaluated = false;
      state.cursor = state.expr.length;
    }
    if (state.cursor <= 0) return;
    const prev = getPrevTokenBoundary(state.expr, state.cursor);
    state.expr = state.expr.slice(0, prev) + state.expr.slice(state.cursor);
    state.cursor = prev;
    render();
  }

  function clearAll() {
    state.poweredOff = false;
    state.expr = '';
    state.cursor = 0;
    state.justEvaluated = false;
    state.errorState = false;
    state.engExp = null;
    state.engPrefix = '';
    state.polRecInfo = null;
    state.lastResultPrefix = '';
    state.lastResultText = state.mode === 'BASE' ? formatBaseN(0, state.base) : '0';
    state.historyIndex = -1;
    closeMenu();
    clearModifiers();
    render();
  }

  function clearModifiers() {
    state.shift = false;
    state.alpha = false;
    state.hyp = false;
    state.stoMode = false;
    state.rclMode = false;
  }

  function resetCalculator() {
    state.mode = 'COMP';
    state.base = 'DEC';
    state.angleUnit = 'DEG';
    state.formatMode = 'NORM';
    state.formatDigits = 3;
    state.mixedFrac = false;
    state.cmplxPolar = false;
    Object.keys(state.vars).forEach((k) => {
      state.vars[k] = Complex.fromReal(0);
    });
    state.lastValue = Complex.fromReal(0);
    state.lastIntValue = 0;
    clearAll();
    state.lastResultPrefix = 'RESET OK';
    saveSettings();
    render();
  }

  /* ================= EVALUATION & RESULT FORMATTING ================= */
  function formatCurrentValue() {
    if (state.mode === 'BASE') {
      state.lastResultText = formatBaseN(state.lastIntValue, state.base);
      state.lastResultPrefix = state.base;
      state.engPrefix = '';
      return;
    }

    if (state.displayFormat === 'POLREC' && state.polRecInfo) {
      const info = state.polRecInfo;
      const opts = { formatMode: state.formatMode, digits: state.formatDigits };
      if (info.type === 'Pol') {
        state.lastResultText = `r=${formatPlainNumber(info.X, opts)}, θ=${formatPlainNumber(info.Y, opts)}`;
      } else {
        state.lastResultText = `X=${formatPlainNumber(info.X, opts)}, Y=${formatPlainNumber(info.Y, opts)}`;
      }
      state.lastResultPrefix = info.type;
      return;
    }

    const val = state.lastValue;
    const opts = {
      formatMode: state.formatMode,
      digits: state.formatDigits,
      angleUnit: state.angleUnit,
      polar: state.displayFormat === 'POLAR'
    };

    if (state.mode === 'CMPLX' && (!val.isReal() || state.displayFormat === 'POLAR')) {
      state.lastResultText = formatComplex(val, opts);
      state.lastResultPrefix = state.displayFormat === 'POLAR' ? 'r∠θ' : 'a+bi';
      state.engPrefix = '';
      return;
    }

    // Real value formatting
    const real = val.re;
    if (state.displayFormat === 'FRAC') {
      const frac = toFraction(real);
      if (frac) {
        state.lastResultText = formatFraction(frac, state.mixedFrac);
        state.lastResultPrefix = state.mixedFrac ? 'a b/c' : 'd/c';
        state.engPrefix = '';
        return;
      }
    }

    if (state.displayFormat === 'ENG') {
      const eng = formatEngineering(real, state.engExp);
      state.engExp = eng.exp;
      state.engPrefix = eng.prefix;
      state.lastResultText = eng.text;
      state.lastResultPrefix = eng.prefix ? `ENG (${eng.prefix})` : 'ENG';
      return;
    }

    if (state.displayFormat === 'DMS') {
      state.lastResultText = formatDMS(real);
      state.lastResultPrefix = 'DMS';
      state.engPrefix = '';
      return;
    }

    state.lastResultText = formatPlainNumber(real, opts);
    state.lastResultPrefix = '';
    state.engPrefix = '';
  }

  function evaluate(forceApprox = false) {
    if (state.poweredOff) return;
    if (!state.expr.trim()) {
      render();
      return;
    }

    closeMenu();
    clearModifiers();

    try {
      if (state.mode === 'BASE') {
        const resInt = evaluateBaseN(state.expr, state.base, state.lastIntValue);
        state.lastIntValue = resInt;
        state.lastValue = Complex.fromReal(resInt);
        state.vars.Ans = Complex.fromReal(resInt);
        state.errorState = false;
        state.justEvaluated = true;
        state.displayFormat = 'DECIMAL';
        formatCurrentValue();
        pushHistory(state.expr, `${state.lastResultText} (${state.base})`);
      } else {
        const { value, sideEffects } = evaluateExpression(state.expr, {
          mode: state.mode,
          angleUnit: state.angleUnit,
          vars: state.vars
        });

        state.lastValue = value;
        state.vars.Ans = value;
        state.errorState = false;
        state.justEvaluated = true;
        state.engExp = null;
        state.engPrefix = '';
        state.polRecInfo = sideEffects.polRec;

        if (sideEffects.polRec) {
          state.vars.X = Complex.fromReal(sideEffects.polRec.X);
          state.vars.Y = Complex.fromReal(sideEffects.polRec.Y);
          state.displayFormat = 'POLREC';
        } else if (state.mode === 'CMPLX' && !value.isReal()) {
          state.displayFormat = state.cmplxPolar ? 'POLAR' : 'RECT';
        } else if (!forceApprox && state.formatMode === 'NORM' && value.isReal() && toFraction(value.re)) {
          // Show exact fraction when expression uses division/fraction and resolves cleanly
          if (state.expr.includes('÷') || state.expr.includes('/') || state.expr.includes('⁻¹')) {
            state.displayFormat = 'FRAC';
          } else {
            state.displayFormat = 'DECIMAL';
          }
        } else {
          state.displayFormat = 'DECIMAL';
        }

        formatCurrentValue();
        pushHistory(state.expr, state.lastResultText);
      }
    } catch (err) {
      state.errorState = true;
      state.justEvaluated = false;
      state.lastResultPrefix = '';
      state.lastResultText = err instanceof CalcError ? err.errorType : 'Syntax ERROR';
    }

    render();
  }

  function pushHistory(expr, result) {
    if (!expr) return;
    if (state.history.length > 0 && state.history[0].expr === expr && state.history[0].result === result) {
      return;
    }
    state.history.unshift({ expr, result, mode: state.mode, base: state.base });
    if (state.history.length > 50) state.history.pop();
    state.historyIndex = -1;
    saveSettings();
    renderHistoryDrawer();
  }

  /* ================= FORMAT TOGGLES (S⇔D, ENG, DMS, MEMORY) ================= */
  function toggleSD() {
    if (state.errorState || state.mode === 'BASE') return;
    if (!state.justEvaluated && state.expr.trim()) {
      evaluate(false);
    }
    if (state.mode === 'CMPLX' && !state.lastValue.isReal()) {
      state.displayFormat = state.displayFormat === 'POLAR' ? 'RECT' : 'POLAR';
      formatCurrentValue();
      render();
      return;
    }
    if (state.displayFormat === 'FRAC') {
      state.displayFormat = 'DECIMAL';
    } else if (toFraction(state.lastValue.re)) {
      state.displayFormat = 'FRAC';
    } else {
      state.displayFormat = 'DECIMAL';
    }
    formatCurrentValue();
    render();
  }

  function toggleMixedFraction() {
    if (state.errorState || state.mode === 'BASE') return;
    state.mixedFrac = !state.mixedFrac;
    if (toFraction(state.lastValue.re)) {
      state.displayFormat = 'FRAC';
      formatCurrentValue();
    }
    saveSettings();
    render();
  }

  function shiftEngineering(direction) {
    if (state.errorState || state.mode === 'BASE') return;
    if (!state.justEvaluated && state.expr.trim()) {
      evaluate(true);
    }
    if (!state.lastValue.isReal()) return;

    if (state.displayFormat !== 'ENG') {
      state.displayFormat = 'ENG';
      state.engExp = null;
      formatCurrentValue();
    } else {
      // ENG shifts exponent down by 3 (e.g. 10^3 -> 10^0 -> 10^-3), SHIFT+ENG shifts up by 3
      const nextExp = (state.engExp ?? 0) + (direction === 'back' ? 3 : -3);
      if (nextExp >= -15 && nextExp <= 15) {
        state.engExp = nextExp;
        formatCurrentValue();
      }
    }
    render();
  }

  function toggleDMSResult() {
    if (state.errorState || state.mode === 'BASE') return;
    if (!state.justEvaluated && state.expr.trim()) {
      evaluate(true);
    }
    if (!state.lastValue.isReal()) return;
    state.displayFormat = state.displayFormat === 'DMS' ? 'DECIMAL' : 'DMS';
    formatCurrentValue();
    render();
  }

  function handleMemoryAdd(sign) {
    if (state.mode === 'BASE') return;
    if (!state.justEvaluated && state.expr.trim()) {
      evaluate(true);
    }
    if (state.errorState) return;
    state.vars.M = sign > 0 ? state.vars.M.add(state.lastValue) : state.vars.M.sub(state.lastValue);
    state.lastResultPrefix = sign > 0 ? 'M+' : 'M−';
    render();
  }

  function handleVarKey(varName) {
    if (state.stoMode) {
      if (!state.justEvaluated && state.expr.trim()) {
        evaluate(true);
      }
      if (!state.errorState) {
        state.vars[varName] = new Complex(state.lastValue.re, state.lastValue.im);
        state.lastResultPrefix = `Ans→${varName}`;
      }
      clearModifiers();
      render();
      return;
    }

    if (state.rclMode) {
      const v = state.vars[varName] || Complex.fromReal(0);
      state.lastValue = new Complex(v.re, v.im);
      state.justEvaluated = true;
      state.displayFormat = state.mode === 'CMPLX' && !v.isReal() ? (state.cmplxPolar ? 'POLAR' : 'RECT') : 'DECIMAL';
      formatCurrentValue();
      state.lastResultPrefix = `${varName}=`;
      clearModifiers();
      render();
      return;
    }

    insertText(varName, false);
    clearModifiers();
  }

  /* ================= INTERACTIVE LCD MENUS ================= */
  function openMenu(menuConfig) {
    state.activeMenu = menuConfig;
    clearModifiers();
    render();
  }

  function closeMenu() {
    state.activeMenu = null;
    render();
  }

  function openModeMenu() {
    openMenu({
      id: 'MODE',
      rebuild: openModeMenu,
      title: t('menu.mode.title', 'MODE (โหมดการคำนวณ)'),
      hint: t('menu.mode.hint', 'กด 1-4 / AC ออก'),
      items: [
        { key: '1', label: t('menu.mode.comp', '1: COMP (ทั่วไป)'), action: () => setMode('COMP') },
        { key: '2', label: t('menu.mode.cmplx', '2: CMPLX (เชิงซ้อน)'), action: () => setMode('CMPLX') },
        { key: '3', label: t('menu.mode.base', '3: BASE-N (เลขฐาน)'), action: () => setMode('BASE') },
        { key: '4', label: t('menu.mode.elec', '4: ELEC (สูตรไฟฟ้า)'), action: () => openElecMenu() }
      ]
    });
  }

  function openSetupMenu() {
    openMenu({
      id: 'SETUP',
      rebuild: openSetupMenu,
      title: t('menu.setup.title', 'SETUP (ตั้งค่า)'),
      hint: t('menu.setup.hint', 'กด 1-8 / AC ออก'),
      items: [
        { key: '1', label: `1: Deg ${state.angleUnit === 'DEG' ? '✓' : ''}`, action: () => setAngleUnit('DEG') },
        { key: '2', label: `2: Rad ${state.angleUnit === 'RAD' ? '✓' : ''}`, action: () => setAngleUnit('RAD') },
        { key: '3', label: `3: Gra ${state.angleUnit === 'GRAD' ? '✓' : ''}`, action: () => setAngleUnit('GRAD') },
        { key: '4', label: `4: Fix ${state.formatMode === 'FIX' ? `(${state.formatDigits})` : ''}`, action: () => openDigitsMenu('FIX') },
        { key: '5', label: `5: Sci ${state.formatMode === 'SCI' ? `(${state.formatDigits})` : ''}`, action: () => openDigitsMenu('SCI') },
        { key: '6', label: `6: Norm ${state.formatMode === 'NORM' ? '✓' : ''}`, action: () => setNumberFormat('NORM', 3) },
        { key: '7', label: `7: ${state.mixedFrac ? 'a b/c' : 'd/c'} ${t('menu.setup.fracSuffix', 'เศษส่วน')}`, action: () => { state.mixedFrac = !state.mixedFrac; saveSettings(); closeMenu(); } },
        { key: '8', label: `8: ${t('menu.setup.soundPrefix', 'เสียงปุ่ม')} ${state.soundOn ? 'ON' : 'OFF'}`, action: () => { state.soundOn = !state.soundOn; saveSettings(); closeMenu(); } }
      ]
    });
  }

  function openDigitsMenu(fmtMode) {
    const unit = t('menu.digits.unit', 'ตำแหน่ง');
    const items = [];
    for (let d = 0; d <= 9; d++) {
      items.push({
        key: String(d),
        label: `${d}: ${d} ${unit}`,
        action: () => setNumberFormat(fmtMode, d)
      });
    }
    openMenu({
      id: 'DIGITS',
      rebuild: () => openDigitsMenu(fmtMode),
      title: `${fmtMode} 0~9?`,
      hint: t('menu.digits.hint', 'เลือก 0-9'),
      items
    });
  }

  function openConstMenu() {
    openMenu({
      id: 'CONST',
      rebuild: openConstMenu,
      title: t('menu.const.title', 'CONST (ค่าคงที่ฟิสิกส์/ไฟฟ้า)'),
      hint: t('menu.const.hint', 'แตะหรือกดเลข'),
      items: CONSTANTS.map((c, idx) => ({
        key: String((idx + 1) % 10),
        label: `${(idx + 1) % 10}:${c.id} ${c.unit}`,
        title: `${c.label} = ${c.value} ${c.unit}`,
        action: () => {
          closeMenu();
          insertText(String(c.value).replace('e+', '×10^').replace('e', '×10^'), false);
        }
      }))
    });
  }

  function openConvMenu() {
    openMenu({
      id: 'CONV',
      rebuild: openConvMenu,
      title: t('menu.conv.title', 'CONV (แปลงหน่วยจากผลลัพธ์)'),
      hint: t('menu.conv.hint', 'แปลง Ans ปัจจุบัน'),
      items: CONVERSIONS.map((cv, idx) => ({
        key: String((idx + 1) % 10),
        label: `${(idx + 1) % 10}:${cv.label}`,
        action: () => {
          closeMenu();
          applyConversion(cv);
        }
      }))
    });
  }

  function applyConversion(cv) {
    if (state.mode === 'BASE') return;
    if (!state.justEvaluated && state.expr.trim()) {
      evaluate(true);
    }
    if (state.errorState || !state.lastValue.isReal()) return;
    try {
      const converted = cv.fn(state.lastValue.re);
      const srcStr = formatPlainNumber(state.lastValue.re);
      state.lastValue = Complex.fromReal(converted);
      state.vars.Ans = state.lastValue;
      state.justEvaluated = true;
      state.displayFormat = 'DECIMAL';
      formatCurrentValue();
      state.lastResultPrefix = cv.label;
      pushHistory(`${srcStr} (${cv.label})`, `${state.lastResultText} ${cv.unit}`);
      render();
    } catch (err) {
      state.errorState = true;
      state.lastResultText = 'Math ERROR';
      render();
    }
  }

  function openCmplxMenu() {
    openMenu({
      id: 'CMPLX',
      rebuild: openCmplxMenu,
      title: t('menu.cmplx.title', 'CMPLX (จำนวนเชิงซ้อน/เฟสเซอร์)'),
      hint: t('menu.cmplx.hint', 'กด 1-6'),
      items: [
        { key: '1', label: t('menu.cmplx.arg', '1: arg( มุมเฟส'), action: () => { ensureCmplxMode(); closeMenu(); insertText('arg(', false); } },
        { key: '2', label: t('menu.cmplx.conjg', '2: Conjg( สังยุค'), action: () => { ensureCmplxMode(); closeMenu(); insertText('Conjg(', false); } },
        { key: '3', label: t('menu.cmplx.polar', '3: ▸r∠θ (Polar)'), action: () => { ensureCmplxMode(); state.cmplxPolar = true; state.displayFormat = 'POLAR'; closeMenu(); formatCurrentValue(); render(); } },
        { key: '4', label: t('menu.cmplx.rect', '4: ▸a+bi (Rect)'), action: () => { ensureCmplxMode(); state.cmplxPolar = false; state.displayFormat = 'RECT'; closeMenu(); formatCurrentValue(); render(); } },
        { key: '5', label: t('menu.cmplx.rep', '5: ReP( ส่วนจริง'), action: () => { ensureCmplxMode(); closeMenu(); insertText('ReP(', false); } },
        { key: '6', label: t('menu.cmplx.imp', '6: ImP( ส่วนจินตภาพ'), action: () => { ensureCmplxMode(); closeMenu(); insertText('ImP(', false); } }
      ]
    });
  }

  function openBaseMenu() {
    openMenu({
      id: 'BASE',
      rebuild: openBaseMenu,
      title: t('menu.base.title', 'BASE-N (ลอจิกและเลขฐาน)'),
      hint: t('menu.base.hint', 'กด 1-6'),
      items: [
        { key: '1', label: '1: and', action: () => { setMode('BASE', true); closeMenu(); insertText(' and ', true); } },
        { key: '2', label: '2: or', action: () => { setMode('BASE', true); closeMenu(); insertText(' or ', true); } },
        { key: '3', label: '3: xor', action: () => { setMode('BASE', true); closeMenu(); insertText(' xor ', true); } },
        { key: '4', label: '4: not(', action: () => { setMode('BASE', true); closeMenu(); insertText('not(', false); } },
        { key: '5', label: '5: neg(', action: () => { setMode('BASE', true); closeMenu(); insertText('neg(', false); } },
        { key: '6', label: t('menu.base.toggle', '6: สลับ DEC/HEX'), action: () => { setMode('BASE', true); switchBase(state.base === 'HEX' ? 'DEC' : 'HEX'); closeMenu(); } }
      ]
    });
  }

  function openElecMenu() {
    openMenu({
      id: 'ELEC',
      rebuild: openElecMenu,
      title: t('menu.elec.title', 'ELEC (ฟังก์ชันวิศวกรรมไฟฟ้า)'),
      hint: t('menu.elec.hint', 'กด 1-6'),
      items: [
        { key: '1', label: t('menu.elec.parallel', '1: R₁∥R₂ (ขนาน)'), action: () => { closeMenu(); insertText('∥', true); } },
        { key: '2', label: '2: XL(f,L) (Ω)', action: () => { closeMenu(); insertText('XL(', false); } },
        { key: '3', label: '3: XC(f,C) (Ω)', action: () => { closeMenu(); insertText('XC(', false); } },
        { key: '4', label: '4: f0(L,C) (Hz)', action: () => { closeMenu(); insertText('f0(', false); } },
        { key: '5', label: '5: dB(V₂/V₁) 20log', action: () => { closeMenu(); insertText('dB(', false); } },
        { key: '6', label: '6: dBp(P₂/P₁) 10log', action: () => { closeMenu(); insertText('dBp(', false); } }
      ]
    });
  }

  function openClrMenu() {
    openMenu({
      id: 'CLR',
      rebuild: openClrMenu,
      title: t('menu.clr.title', 'CLR (ล้างหน่วยความจำ)'),
      hint: t('menu.clr.hint', 'กด 1-3'),
      items: [
        {
          key: '1',
          label: t('menu.clr.setup', '1: Setup (ตั้งค่า)'),
          action: () => {
            state.angleUnit = 'DEG';
            state.formatMode = 'NORM';
            state.mixedFrac = false;
            saveSettings();
            closeMenu();
            state.lastResultPrefix = 'CLR SETUP';
            render();
          }
        },
        {
          key: '2',
          label: t('menu.clr.memory', '2: Memory (ตัวแปร)'),
          action: () => {
            Object.keys(state.vars).forEach((k) => { state.vars[k] = Complex.fromReal(0); });
            closeMenu();
            state.lastResultPrefix = 'CLR MEM';
            render();
          }
        },
        {
          key: '3',
          label: t('menu.clr.all', '3: All (รีเซ็ตทั้งหมด)'),
          action: () => resetCalculator()
        }
      ]
    });
  }

  function ensureCmplxMode() {
    if (state.mode !== 'CMPLX') {
      state.mode = 'CMPLX';
    }
  }

  function setMode(newMode, keepExpr = false) {
    state.mode = newMode;
    closeMenu();
    if (!keepExpr) {
      state.expr = '';
      state.cursor = 0;
      state.justEvaluated = false;
      state.errorState = false;
      if (newMode === 'BASE') {
        state.lastIntValue = Math.trunc(state.lastValue.re) | 0;
        formatCurrentValue();
      } else {
        state.lastResultPrefix = '';
        state.lastResultText = '0';
      }
    }
    render();
  }

  function switchBase(newBase) {
    state.base = newBase;
    if (state.justEvaluated || !state.expr.trim()) {
      formatCurrentValue();
    }
    render();
  }

  function setAngleUnit(unit) {
    state.angleUnit = unit;
    saveSettings();
    closeMenu();
    if (state.justEvaluated && !state.errorState) {
      formatCurrentValue();
    }
    render();
  }

  function setNumberFormat(fmt, digits) {
    state.formatMode = fmt;
    state.formatDigits = digits;
    saveSettings();
    closeMenu();
    if (state.justEvaluated && !state.errorState) {
      state.displayFormat = 'DECIMAL';
      formatCurrentValue();
    }
    render();
  }

  function cycleDRG() {
    const order = ['DEG', 'RAD', 'GRAD'];
    const idx = order.indexOf(state.angleUnit);
    setAngleUnit(order[(idx + 1) % order.length]);
  }

  /* ================= REPLAY NAVIGATION ================= */
  function handleNav(dir) {
    if (state.poweredOff) return;
    if (state.activeMenu) {
      if (dir === 'left' || dir === 'right') closeMenu();
      return;
    }

    if (dir === 'left') {
      if (state.justEvaluated) {
        state.justEvaluated = false;
        state.cursor = state.expr.length;
      } else if (state.cursor > 0) {
        state.cursor = getPrevTokenBoundary(state.expr, state.cursor);
      } else {
        state.cursor = state.expr.length;
      }
      render();
      return;
    }

    if (dir === 'right') {
      if (state.justEvaluated) {
        state.justEvaluated = false;
        state.cursor = 0;
      } else if (state.cursor < state.expr.length) {
        state.cursor = getNextTokenBoundary(state.expr, state.cursor);
      } else {
        state.cursor = 0;
      }
      render();
      return;
    }

    // History navigation (UP / DOWN)
    if (state.history.length === 0) return;
    if (dir === 'up') {
      state.historyIndex = Math.min(state.history.length - 1, state.historyIndex + 1);
    } else if (dir === 'down') {
      state.historyIndex = Math.max(-1, state.historyIndex - 1);
    }

    if (state.historyIndex >= 0) {
      const item = state.history[state.historyIndex];
      state.expr = item.expr;
      state.cursor = state.expr.length;
      state.lastResultText = item.result;
      state.lastResultPrefix = `HIST ${state.historyIndex + 1}/${state.history.length}`;
      state.justEvaluated = true;
      state.errorState = false;
    } else {
      state.expr = '';
      state.cursor = 0;
      state.lastResultText = '0';
      state.lastResultPrefix = '';
      state.justEvaluated = false;
    }
    render();
  }

  /* ================= KEY DISPATCHER ================= */
  function dispatchCommand(cmd, btnEl) {
    triggerHaptic();
    playClickSound(cmd === 'equals' ? 760 : cmd === 'ac' ? 500 : 620);

    if (state.poweredOff && cmd !== 'on') return;

    // If an LCD menu is open and user presses a digit key 0-9, select that menu item!
    if (state.activeMenu && /^[0-9]$/.test(cmd)) {
      const match = state.activeMenu.items.find((it) => it.key === cmd);
      if (match) {
        match.action();
        return;
      }
    }

    // In BASE-N mode, direct base switching on DEC/HEX/BIN/OCT keys (when not shifted/alpha)
    if (state.mode === 'BASE' && btnEl && btnEl.dataset.base && !state.shift && !state.alpha && !state.stoMode && !state.rclMode) {
      switchBase(btnEl.dataset.base);
      return;
    }

    // In BASE-N HEX mode, direct A-F entry on the (-), °'", hyp, sin, cos, tan row
    if (state.mode === 'BASE' && state.base === 'HEX' && btnEl && btnEl.dataset.alpha && /^var-[A-F]$/.test(btnEl.dataset.alpha) && !state.shift && !state.stoMode && !state.rclMode) {
      insertText(btnEl.dataset.alpha.slice(4), false);
      return;
    }

    // Handle STO / RCL target variable press even without pressing ALPHA first
    if ((state.stoMode || state.rclMode) && btnEl && btnEl.dataset.alpha && btnEl.dataset.alpha.startsWith('var-')) {
      handleVarKey(btnEl.dataset.alpha.slice(4));
      return;
    }

    switch (cmd) {
      // Modifiers & Actions
      case 'shift':
        state.shift = !state.shift;
        if (state.shift) state.alpha = false;
        render();
        return;
      case 'alpha':
        state.alpha = !state.alpha;
        if (state.alpha) state.shift = false;
        render();
        return;
      case 'mode':
        if (state.activeMenu && state.activeMenu.id === 'MODE') closeMenu();
        else openModeMenu();
        return;
      case 'setup':
        openSetupMenu();
        return;
      case 'on':
        state.poweredOff = false;
        clearAll();
        return;
      case 'off':
        state.poweredOff = true;
        closeMenu();
        clearModifiers();
        render();
        return;
      case 'reset':
        resetCalculator();
        return;
      case 'ac':
        if (state.activeMenu) closeMenu();
        else clearAll();
        return;
      case 'del':
        deleteBeforeCursor();
        return;
      case 'ins':
        state.insertMode = !state.insertMode;
        clearModifiers();
        render();
        return;
      case 'equals':
        evaluate(false);
        return;
      case 'approx':
        evaluate(true);
        return;
      case 'nav-up': handleNav('up'); return;
      case 'nav-down': handleNav('down'); return;
      case 'nav-left': handleNav('left'); return;
      case 'nav-right': handleNav('right'); return;

      // Menus
      case 'const-menu': openConstMenu(); return;
      case 'conv-menu': openConvMenu(); return;
      case 'clr-menu': openClrMenu(); return;
      case 'cmplx-menu': openCmplxMenu(); return;
      case 'base-menu': openBaseMenu(); return;
      case 'elec-menu': openElecMenu(); return;

      // Digits & Basic Operators
      case '0': case '1': case '2': case '3': case '4':
      case '5': case '6': case '7': case '8': case '9':
        insertText(cmd, false);
        clearModifiers();
        return;
      case 'dot':
        insertText('.', false);
        clearModifiers();
        return;
      case 'add': insertText('+', true); clearModifiers(); return;
      case 'sub': insertText('−', true); clearModifiers(); return;
      case 'mul': insertText('×', true); clearModifiers(); return;
      case 'div': insertText('÷', true); clearModifiers(); return;
      case 'neg': insertText('−', false); clearModifiers(); return;
      case 'lparen': insertText('(', false); clearModifiers(); return;
      case 'rparen': insertText(')', false); clearModifiers(); return;
      case 'comma': insertText(',', false); clearModifiers(); return;
      case 'exp10': insertText('×10^', false); clearModifiers(); return;
      case 'ans': insertText('Ans', false); clearModifiers(); return;
      case 'pi': insertText('π', false); clearModifiers(); return;
      case 'const-e': insertText('e', false); clearModifiers(); return;
      case 'imag':
        if (state.mode !== 'CMPLX') state.mode = 'CMPLX';
        insertText('i', false);
        clearModifiers();
        return;
      case 'angle':
        if (state.mode !== 'CMPLX') state.mode = 'CMPLX';
        insertText('∠', true);
        clearModifiers();
        return;

      // Scientific Functions
      case 'frac': insertText('÷', true); clearModifiers(); return;
      case 'sqrt': insertText('√(', false); clearModifiers(); return;
      case 'cbrt': insertText('³√(', false); clearModifiers(); return;
      case 'sq': insertText('²', true); clearModifiers(); return;
      case 'cube': insertText('³', true); clearModifiers(); return;
      case 'pow': insertText('^', true); clearModifiers(); return;
      case 'xroot': insertText('ˣ√', true); clearModifiers(); return;
      case 'inv': insertText('⁻¹', true); clearModifiers(); return;
      case 'fact': insertText('!', true); clearModifiers(); return;
      case 'log': insertText('log(', false); clearModifiers(); return;
      case 'pow10': insertText('10^(', false); clearModifiers(); return;
      case 'ln': insertText('ln(', false); clearModifiers(); return;
      case 'exp': insertText('e^(', false); clearModifiers(); return;
      case 'logbase': insertText('logBase(', false); clearModifiers(); return;
      case 'abs': insertText('Abs(', false); clearModifiers(); return;
      case 'percent': insertText('%', true); clearModifiers(); return;
      case 'parallel': insertText('∥', true); clearModifiers(); return;
      case 'npr': insertText('P', true); clearModifiers(); return;
      case 'ncr': insertText('C', true); clearModifiers(); return;
      case 'pol': insertText('Pol(', false); clearModifiers(); return;
      case 'rec': insertText('Rec(', false); clearModifiers(); return;
      case 'rnd': insertText('Rnd(', false); clearModifiers(); return;
      case 'ran': insertText('Ran#', false); clearModifiers(); return;

      // Trig & Hyperbolic
      case 'hyp':
        state.hyp = !state.hyp;
        state.shift = false;
        state.alpha = false;
        render();
        return;
      case 'sin':
        insertText(state.hyp ? 'sinh(' : 'sin(', false);
        clearModifiers();
        return;
      case 'cos':
        insertText(state.hyp ? 'cosh(' : 'cos(', false);
        clearModifiers();
        return;
      case 'tan':
        insertText(state.hyp ? 'tanh(' : 'tan(', false);
        clearModifiers();
        return;
      case 'asin':
        insertText(state.hyp ? 'sinh⁻¹(' : 'sin⁻¹(', false);
        clearModifiers();
        return;
      case 'acos':
        insertText(state.hyp ? 'cosh⁻¹(' : 'cos⁻¹(', false);
        clearModifiers();
        return;
      case 'atan':
        insertText(state.hyp ? 'tanh⁻¹(' : 'tan⁻¹(', false);
        clearModifiers();
        return;

      // DMS, ENG, S⇔D, DRG
      case 'dms':
        if (state.justEvaluated && !state.errorState) {
          toggleDMSResult();
        } else {
          insertText('°', false);
        }
        clearModifiers();
        return;
      case 'dms-toggle':
        toggleDMSResult();
        clearModifiers();
        return;
      case 'sd':
        toggleSD();
        clearModifiers();
        return;
      case 'mixed-toggle':
        toggleMixedFraction();
        clearModifiers();
        return;
      case 'eng':
        shiftEngineering('forward');
        clearModifiers();
        return;
      case 'eng-back':
        shiftEngineering('back');
        clearModifiers();
        return;
      case 'drg':
        cycleDRG();
        clearModifiers();
        return;

      // Memory & Variables
      case 'sto':
        state.stoMode = !state.stoMode;
        state.rclMode = false;
        state.shift = false;
        state.alpha = false;
        render();
        return;
      case 'rcl':
        state.rclMode = !state.rclMode;
        state.stoMode = false;
        state.shift = false;
        state.alpha = false;
        render();
        return;
      case 'mplus':
        handleMemoryAdd(1);
        clearModifiers();
        return;
      case 'mminus':
        handleMemoryAdd(-1);
        clearModifiers();
        return;

      // Bitwise shortcuts
      case 'bit-and':
        if (state.mode !== 'BASE') state.mode = 'BASE';
        insertText(' and ', true);
        clearModifiers();
        return;
      case 'bit-or':
        if (state.mode !== 'BASE') state.mode = 'BASE';
        insertText(' or ', true);
        clearModifiers();
        return;
      case 'bit-xor':
        if (state.mode !== 'BASE') state.mode = 'BASE';
        insertText(' xor ', true);
        clearModifiers();
        return;

      default:
        if (cmd && cmd.startsWith('var-')) {
          handleVarKey(cmd.slice(4));
        }
    }
  }

  function handleButtonActivation(btn) {
    const action = btn.dataset.action;
    const key = btn.dataset.key;
    const shiftCmd = btn.dataset.shift;
    const alphaCmd = btn.dataset.alpha;

    // SHIFT & ALPHA buttons toggle themselves
    if (action === 'shift' || action === 'alpha') {
      dispatchCommand(action, btn);
      return;
    }

    if (state.shift && shiftCmd) {
      dispatchCommand(shiftCmd, btn);
      return;
    }

    if (state.alpha && alphaCmd) {
      dispatchCommand(alphaCmd, btn);
      return;
    }

    if (action) {
      dispatchCommand(action, btn);
      return;
    }

    if (key) {
      dispatchCommand(key, btn);
    }
  }

  /* ================= RENDERING ================= */
  function escapeHTML(str) {
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }

  function renderExpression() {
    if (state.justEvaluated || state.errorState) {
      els.lcdExpr.innerHTML = escapeHTML(state.expr);
    } else {
      const before = escapeHTML(state.expr.slice(0, state.cursor));
      const after = escapeHTML(state.expr.slice(state.cursor));
      const cursorClass = state.insertMode ? 'lcd-cursor' : 'lcd-cursor overwrite';
      els.lcdExpr.innerHTML = `${before}<span class="${cursorClass}"></span>${after}`;
    }

    // Keep cursor visible inside horizontal scroll
    const cursorEl = els.lcdExpr.querySelector('.lcd-cursor');
    if (cursorEl) {
      const wrap = els.lcdExprWrap;
      const offset = cursorEl.offsetLeft;
      if (offset > wrap.scrollLeft + wrap.clientWidth - 20) {
        wrap.scrollLeft = offset - wrap.clientWidth + 24;
      } else if (offset < wrap.scrollLeft + 10) {
        wrap.scrollLeft = Math.max(0, offset - 12);
      }
    } else {
      els.lcdExprWrap.scrollLeft = els.lcdExprWrap.scrollWidth;
    }
  }

  function renderIndicators() {
    els.indShift.classList.toggle('active', state.shift);
    els.indShift.classList.toggle('badge', state.shift);

    els.indAlpha.classList.toggle('active', state.alpha);
    els.indAlpha.classList.toggle('badge', state.alpha);

    const hasMem = state.vars.M && state.vars.M.abs() > 1e-12;
    els.indM.classList.toggle('active', hasMem);

    els.indSto.textContent = state.rclMode ? 'RCL' : 'STO';
    els.indSto.classList.toggle('active', state.stoMode || state.rclMode);
    els.indSto.classList.toggle('badge', state.stoMode || state.rclMode);

    els.indHyp.classList.toggle('active', state.hyp);
    els.indHyp.classList.toggle('badge', state.hyp);

    els.indAngle.textContent = state.angleUnit[0]; // D / R / G
    els.indAngle.classList.toggle('active', state.mode !== 'BASE');
    els.indAngle.classList.add('badge');

    els.indFormat.textContent = state.formatMode === 'NORM' ? '' : `${state.formatMode}${state.formatDigits}`;
    els.indFormat.classList.toggle('active', state.formatMode !== 'NORM' && state.mode !== 'BASE');

    els.indMode.textContent = state.mode === 'BASE' ? 'BASE-N' : state.mode;
    els.indMode.classList.add('active');

    els.indBase.textContent = state.mode === 'BASE' ? state.base : '';
    els.indBase.classList.toggle('active', state.mode === 'BASE');
    els.indBase.classList.toggle('badge', state.mode === 'BASE');

    els.indEng.textContent = state.engPrefix ? `SI:${state.engPrefix}` : '';
    els.indEng.classList.toggle('active', Boolean(state.engPrefix));

    els.indHistory.classList.toggle('active', state.history.length > 0);
  }

  function renderMenu() {
    if (!state.activeMenu) {
      els.lcdMenu.classList.add('hidden');
      return;
    }
    els.lcdMenu.classList.remove('hidden');
    els.lcdMenuTitle.textContent = state.activeMenu.title;
    els.lcdMenuHint.textContent = state.activeMenu.hint || '';
    els.lcdMenuGrid.innerHTML = '';

    state.activeMenu.items.forEach((item) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'lcd-menu-item';
      btn.textContent = item.label;
      if (item.title) btn.title = item.title;
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        triggerHaptic();
        playClickSound(680);
        item.action();
      });
      els.lcdMenuGrid.appendChild(btn);
    });
  }

  function renderHistoryDrawer() {
    els.historyList.innerHTML = '';
    if (state.history.length === 0) {
      const empty = document.createElement('p');
      empty.className = 'drawer-empty';
      empty.textContent = t('history.empty', 'ยังไม่มีประวัติการคำนวณ');
      els.historyList.appendChild(empty);
      return;
    }
    state.history.forEach((item) => {
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'history-item';
      card.innerHTML = `
        <div class="history-expr">${escapeHTML(item.expr)}</div>
        <div class="history-res">= ${escapeHTML(item.result)}</div>
      `;
      card.addEventListener('click', () => {
        if (item.mode && item.mode !== state.mode) {
          state.mode = item.mode;
          if (item.base) state.base = item.base;
        }
        state.expr = item.expr;
        state.cursor = state.expr.length;
        state.justEvaluated = false;
        state.errorState = false;
        closeDrawers();
        render();
      });
      els.historyList.appendChild(card);
    });
  }

  function render() {
    els.lcdScreen.classList.toggle('lcd-backlit', state.lcdBacklit);
    els.lcdScreen.classList.toggle('lcd-off', state.poweredOff);
    els.btnLcdLight.classList.toggle('active', state.lcdBacklit);

    els.calc.classList.toggle('shift-active', state.shift);
    els.calc.classList.toggle('alpha-active', state.alpha);
    els.calc.classList.toggle('base-mode', state.mode === 'BASE');

    els.shiftBtn.classList.toggle('active-modifier', state.shift);
    els.alphaBtn.classList.toggle('active-modifier', state.alpha);

    renderIndicators();
    renderExpression();

    els.lcdResultPrefix.textContent = state.lastResultPrefix;
    els.lcdResult.textContent = state.lastResultText;
    els.lcdResult.classList.toggle('error-text', state.errorState);
    els.lcdResult.classList.toggle('small-text', !state.errorState && state.lastResultText.length > 15);

    renderMenu();
  }

  /* ================= DRAWERS ================= */
  function openDrawer(drawerEl) {
    closeDrawers();
    drawerEl.classList.remove('hidden');
  }

  function closeDrawers() {
    els.historyDrawer.classList.add('hidden');
    els.helpDrawer.classList.add('hidden');
  }

  /* ================= EVENT BINDINGS ================= */
  function bindEvents() {
    // Calculator keypad & replay delegation
    els.calc.addEventListener('click', (e) => {
      const btn = e.target.closest('button.key, button.replay-btn');
      if (!btn) return;
      handleButtonActivation(btn);
    });

    // Utility buttons
    els.btnHistory.addEventListener('click', () => {
      renderHistoryDrawer();
      openDrawer(els.historyDrawer);
    });

    els.btnHelp.addEventListener('click', () => {
      openDrawer(els.helpDrawer);
    });

    els.btnLcdLight.addEventListener('click', () => {
      state.lcdBacklit = !state.lcdBacklit;
      saveSettings();
      render();
    });

    els.btnClearHistory.addEventListener('click', () => {
      state.history = [];
      state.historyIndex = -1;
      saveSettings();
      renderHistoryDrawer();
      render();
    });

    document.querySelectorAll('[data-close]').forEach((el) => {
      el.addEventListener('click', closeDrawers);
    });

    window.addEventListener('app:langchange', () => {
      renderHistoryDrawer();
      if (state.activeMenu && typeof state.activeMenu.rebuild === 'function') {
        state.activeMenu.rebuild();
      }
    });

    // Physical keyboard support (Desktop)
    window.addEventListener('keydown', (e) => {
      if (window.AppNav && (window.AppNav.getActivePage() !== 'calculator' || window.AppNav.isNavOpen())) return;
      if (e.ctrlKey || e.metaKey || e.altKey) return;

      // Close drawer on Escape
      if (e.key === 'Escape' && (!els.historyDrawer.classList.contains('hidden') || !els.helpDrawer.classList.contains('hidden'))) {
        closeDrawers();
        return;
      }

      const keyMap = {
        'Enter': 'equals',
        '=': 'equals',
        'Backspace': 'del',
        'Delete': 'del',
        'Escape': 'ac',
        'ArrowLeft': 'nav-left',
        'ArrowRight': 'nav-right',
        'ArrowUp': 'nav-up',
        'ArrowDown': 'nav-down',
        '+': 'add',
        '-': 'sub',
        '*': 'mul',
        '/': 'div',
        '^': 'pow',
        '(': 'lparen',
        ')': 'rparen',
        '.': 'dot',
        ',': 'comma',
        '!': 'fact',
        '%': 'percent',
        'p': 'pi',
        'e': 'exp10',
        'i': 'imag',
        's': 'sin',
        'c': 'cos',
        't': 'tan',
        'l': 'log',
        'r': 'sqrt'
      };

      if (/^[0-9]$/.test(e.key)) {
        e.preventDefault();
        dispatchCommand(e.key, null);
        return;
      }

      if (state.mode === 'BASE' && state.base === 'HEX' && /^[a-fA-F]$/.test(e.key)) {
        e.preventDefault();
        insertText(e.key.toUpperCase(), false);
        return;
      }

      const mapped = keyMap[e.key];
      if (mapped) {
        e.preventDefault();
        dispatchCommand(mapped, null);
      }
    });
  }

  /* ================= INIT ================= */
  loadSettings();
  bindEvents();
  renderHistoryDrawer();
  render();
})();
