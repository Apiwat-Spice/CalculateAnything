/* ==========================================================================
   CalculateAnything Math & Electrical Engineering Engine
   Safe recursive-descent parser (no eval) with COMP, CMPLX, and BASE-N modes
   ========================================================================== */

(function (global) {
  'use strict';

  const EPS = 1e-12;

  class CalcError extends Error {
    constructor(type, detail = '') {
      super(type);
      this.errorType = type; // 'Syntax ERROR' | 'Math ERROR' | 'Stack ERROR'
      this.detail = detail;
    }
  }

  function cleanZero(n) {
    if (!Number.isFinite(n)) return n;
    if (Math.abs(n) < 1e-14) return 0;
    // Eliminate tiny IEEE-754 noise like 0.30000000000000004 or 0.49999999999999994
    const rounded = Number(n.toPrecision(12));
    if (Math.abs(rounded) < 1e-14) return 0;
    return rounded;
  }

  class Complex {
    constructor(re = 0, im = 0) {
      this.re = cleanZero(re);
      this.im = cleanZero(im);
    }

    static fromReal(x) {
      return new Complex(x, 0);
    }

    static fromPolar(r, angleRad) {
      return new Complex(r * Math.cos(angleRad), r * Math.sin(angleRad));
    }

    isReal() {
      return Math.abs(this.im) < 1e-12;
    }

    abs() {
      return cleanZero(Math.hypot(this.re, this.im));
    }

    argRad() {
      return Math.atan2(this.im, this.re);
    }

    conj() {
      return new Complex(this.re, -this.im);
    }

    neg() {
      return new Complex(-this.re, -this.im);
    }

    add(b) {
      return new Complex(this.re + b.re, this.im + b.im);
    }

    sub(b) {
      return new Complex(this.re - b.re, this.im - b.im);
    }

    mul(b) {
      return new Complex(
        this.re * b.re - this.im * b.im,
        this.re * b.im + this.im * b.re
      );
    }

    div(b) {
      const denom = b.re * b.re + b.im * b.im;
      if (denom === 0) throw new CalcError('Math ERROR', 'Division by zero');
      return new Complex(
        (this.re * b.re + this.im * b.im) / denom,
        (this.im * b.re - this.re * b.im) / denom
      );
    }

    parallel(b) {
      // Z1 || Z2 = (Z1 * Z2) / (Z1 + Z2)
      if (this.abs() === 0 || b.abs() === 0) return new Complex(0, 0);
      const sum = this.add(b);
      if (sum.abs() === 0) throw new CalcError('Math ERROR', 'Parallel division by zero');
      return this.mul(b).div(sum);
    }

    pow(b, allowComplex) {
      if (this.isReal() && b.isReal()) {
        const x = this.re;
        const y = b.re;
        if (x === 0 && y === 0) throw new CalcError('Math ERROR');
        if (x === 0 && y < 0) throw new CalcError('Math ERROR');
        if (x < 0 && !Number.isInteger(y)) {
          if (!allowComplex) throw new CalcError('Math ERROR');
          const r = Math.pow(Math.abs(x), y);
          const theta = Math.PI * y;
          return Complex.fromPolar(r, theta);
        }
        const val = Math.pow(x, y);
        if (!Number.isFinite(val)) throw new CalcError('Math ERROR');
        return Complex.fromReal(val);
      }
      if (!allowComplex) throw new CalcError('Math ERROR');
      // Complex power: z^w = exp(w * ln(z))
      if (this.re === 0 && this.im === 0) {
        if (b.re > 0) return new Complex(0, 0);
        throw new CalcError('Math ERROR');
      }
      const r = this.abs();
      const theta = this.argRad();
      const lnz = new Complex(Math.log(r), theta);
      const wlnz = b.mul(lnz);
      const mag = Math.exp(wlnz.re);
      if (!Number.isFinite(mag)) throw new CalcError('Math ERROR');
      return Complex.fromPolar(mag, wlnz.im);
    }

    sqrt(allowComplex) {
      if (this.isReal() && this.re >= 0) {
        return Complex.fromReal(Math.sqrt(this.re));
      }
      if (!allowComplex) throw new CalcError('Math ERROR');
      const r = Math.sqrt(this.abs());
      const theta = this.argRad() / 2;
      return Complex.fromPolar(r, theta);
    }
  }

  /* ================= ANGLE HELPERS ================= */
  function toRad(val, angleUnit) {
    if (angleUnit === 'DEG') return (val * Math.PI) / 180;
    if (angleUnit === 'GRAD') return (val * Math.PI) / 200;
    return val;
  }

  function fromRad(rad, angleUnit) {
    if (angleUnit === 'DEG') return (rad * 180) / Math.PI;
    if (angleUnit === 'GRAD') return (rad * 200) / Math.PI;
    return rad;
  }

  function isHalfPiMultiple(val, angleUnit) {
    if (angleUnit === 'DEG') {
      const rem = Math.abs(((val % 180) + 180) % 180 - 90);
      return rem < 1e-10;
    }
    if (angleUnit === 'GRAD') {
      const rem = Math.abs(((val % 200) + 200) % 200 - 100);
      return rem < 1e-10;
    }
    const k = (val / Math.PI) - 0.5;
    return Math.abs(k - Math.round(k)) < 1e-11;
  }

  /* ================= COMBINATORICS & FACTORIAL ================= */
  function factorial(n) {
    if (!Number.isFinite(n) || n < 0 || !Number.isInteger(n)) {
      throw new CalcError('Math ERROR');
    }
    if (n > 170) throw new CalcError('Math ERROR');
    let res = 1;
    for (let i = 2; i <= n; i++) res *= i;
    return res;
  }

  function nPr(n, r) {
    if (!Number.isInteger(n) || !Number.isInteger(r) || n < 0 || r < 0 || r > n) {
      throw new CalcError('Math ERROR');
    }
    let res = 1;
    for (let i = 0; i < r; i++) {
      res *= (n - i);
      if (!Number.isFinite(res)) throw new CalcError('Math ERROR');
    }
    return res;
  }

  function nCr(n, r) {
    if (!Number.isInteger(n) || !Number.isInteger(r) || n < 0 || r < 0 || r > n) {
      throw new CalcError('Math ERROR');
    }
    r = Math.min(r, n - r);
    let res = 1;
    for (let i = 1; i <= r; i++) {
      res = (res * (n - r + i)) / i;
      if (!Number.isFinite(res)) throw new CalcError('Math ERROR');
    }
    return Math.round(res);
  }

  /* ================= SCIENTIFIC CONSTANTS & CONVERSIONS ================= */
  const CONSTANTS = [
    { id: 'c0', label: 'c₀ (ความเร็วแสง)', value: 299792458, unit: 'm/s' },
    { id: 'e0', label: 'ε₀ (สภาพยอมสุญญากาศ)', value: 8.8541878128e-12, unit: 'F/m' },
    { id: 'u0', label: 'μ₀ (สภาพซึมซาบแม่เหล็ก)', value: 1.25663706212e-6, unit: 'H/m' },
    { id: 'qe', label: 'e (ประจุอิเล็กตรอน)', value: 1.602176634e-19, unit: 'C' },
    { id: 'h', label: 'h (ค่าคงที่พลังค์)', value: 6.62607015e-34, unit: 'J·s' },
    { id: 'kB', label: 'k (ค่าคงที่โบลต์ซมันน์)', value: 1.380649e-23, unit: 'J/K' },
    { id: 'NA', label: 'Nₐ (เลขอาโวกาโดร)', value: 6.02214076e23, unit: 'mol⁻¹' },
    { id: 'g', label: 'g (ความโน้มถ่วงโลก)', value: 9.80665, unit: 'm/s²' },
    { id: 'Z0', label: 'Z₀ (อิมพีแดนซ์สุญญากาศ)', value: 376.730313668, unit: 'Ω' },
    { id: 'me', label: 'mₑ (มวลอิเล็กตรอน)', value: 9.1093837015e-31, unit: 'kg' }
  ];

  const CONVERSIONS = [
    { id: 'C2F', label: '°C ▸ °F', fn: (x) => (x * 9) / 5 + 32, unit: '°F' },
    { id: 'F2C', label: '°F ▸ °C', fn: (x) => ((x - 32) * 5) / 9, unit: '°C' },
    { id: 'C2K', label: '°C ▸ K', fn: (x) => x + 273.15, unit: 'K' },
    { id: 'W2dBm', label: 'W ▸ dBm', fn: (x) => { if (x <= 0) throw new CalcError('Math ERROR'); return 10 * Math.log10(x * 1000); }, unit: 'dBm' },
    { id: 'dBm2W', label: 'dBm ▸ W', fn: (x) => Math.pow(10, (x - 30) / 10), unit: 'W' },
    { id: 'hp2kW', label: 'hp ▸ kW', fn: (x) => x * 0.745699872, unit: 'kW' },
    { id: 'kW2hp', label: 'kW ▸ hp', fn: (x) => x / 0.745699872, unit: 'hp' },
    { id: 'in2cm', label: 'in ▸ cm', fn: (x) => x * 2.54, unit: 'cm' },
    { id: 'deg2rad', label: 'deg ▸ rad', fn: (x) => (x * Math.PI) / 180, unit: 'rad' },
    { id: 'rad2deg', label: 'rad ▸ deg', fn: (x) => (x * 180) / Math.PI, unit: '°' }
  ];

  /* ================= TOKENIZER (COMP & CMPLX) ================= */
  const MULTI_FUNCS = [
    'sinh⁻¹', 'cosh⁻¹', 'tanh⁻¹',
    'sin⁻¹', 'cos⁻¹', 'tan⁻¹',
    'sinh', 'cosh', 'tanh',
    'sin', 'cos', 'tan',
    'logBase', 'Conjg', 'ReP', 'ImP',
    'log', 'ln', 'Abs', 'arg',
    'Pol', 'Rec', 'Rnd',
    'XL', 'XC', 'f0', 'dBp', 'dB',
    '³√', '√'
  ];

  function tokenize(expr) {
    const tokens = [];
    let i = 0;
    const len = expr.length;

    while (i < len) {
      const ch = expr[i];

      if (/\s/.test(ch)) {
        i++;
        continue;
      }

      // Numbers (including scientific E notation if present directly)
      if (/[0-9.]/.test(ch)) {
        let numStr = '';
        let dotCount = 0;
        while (i < len && /[0-9.]/.test(expr[i])) {
          if (expr[i] === '.') {
            dotCount++;
            if (dotCount > 1) throw new CalcError('Syntax ERROR');
          }
          numStr += expr[i++];
        }
        if (numStr === '.') throw new CalcError('Syntax ERROR');
        tokens.push({ type: 'NUM', value: parseFloat(numStr) });
        continue;
      }

      // Scientific ×10^ exponent marker (stored as 'ᴇ' or '×10^')
      if (expr.startsWith('×10^', i)) {
        tokens.push({ type: 'EXP10' });
        i += 4;
        continue;
      }
      if (ch === 'ᴇ') {
        tokens.push({ type: 'EXP10' });
        i++;
        continue;
      }

      // Special multi-char keywords / constants / functions
      if (expr.startsWith('Ans', i)) {
        tokens.push({ type: 'VAR', value: 'Ans' });
        i += 3;
        continue;
      }
      if (expr.startsWith('Ran#', i)) {
        tokens.push({ type: 'RAN' });
        i += 4;
        continue;
      }
      if (expr.startsWith('⁻¹', i)) {
        tokens.push({ type: 'POSTFIX', value: 'inv' });
        i += 2;
        continue;
      }
      if (expr.startsWith('ˣ√', i)) {
        tokens.push({ type: 'OP', value: 'xroot' });
        i += 2;
        continue;
      }

      // Functions (longest match first)
      let matchedFunc = null;
      for (const fn of MULTI_FUNCS) {
        if (expr.startsWith(fn, i)) {
          // Ensure word boundary for alphabetic function names if followed by another lowercase letter
          const after = expr[i + fn.length];
          if (/[a-zA-Z]$/.test(fn) && after && /[a-z]/.test(after) && fn !== 'logBase') {
            continue;
          }
          matchedFunc = fn;
          break;
        }
      }
      if (matchedFunc) {
        tokens.push({ type: 'FUNC', value: matchedFunc });
        i += matchedFunc.length;
        continue;
      }

      // Single-char constants / variables
      if (ch === 'π') {
        tokens.push({ type: 'CONST', value: 'pi' });
        i++;
        continue;
      }
      if (ch === 'e') {
        tokens.push({ type: 'CONST', value: 'e' });
        i++;
        continue;
      }
      if (ch === 'i') {
        tokens.push({ type: 'IMAG' });
        i++;
        continue;
      }

      // Combinatorics operators nPr ('P') and nCr ('C') vs Variables A-F, X, Y, M
      // Note: 'P' is always nPr (not a variable), 'C' is nCr if between two expressions, else variable C!
      if (ch === 'P') {
        tokens.push({ type: 'OP', value: 'P' });
        i++;
        continue;
      }
      if (ch === 'C') {
        const prev = tokens[tokens.length - 1];
        const prevIsVal = prev && (prev.type === 'NUM' || prev.type === 'RPAREN' || prev.type === 'VAR' || prev.type === 'CONST' || prev.type === 'POSTFIX');
        const nextCh = expr[i + 1];
        const nextStartsNum = nextCh && /[0-9.(]/.test(nextCh);
        if (prevIsVal && nextStartsNum) {
          tokens.push({ type: 'OP', value: 'C' });
        } else {
          tokens.push({ type: 'VAR', value: 'C' });
        }
        i++;
        continue;
      }

      if (['A', 'B', 'D', 'E', 'F', 'X', 'Y', 'M'].includes(ch)) {
        tokens.push({ type: 'VAR', value: ch });
        i++;
        continue;
      }

      // Postfix symbols
      if (ch === '!') {
        tokens.push({ type: 'POSTFIX', value: 'fact' });
        i++;
        continue;
      }
      if (ch === '²') {
        tokens.push({ type: 'POSTFIX', value: 'sq' });
        i++;
        continue;
      }
      if (ch === '³') {
        tokens.push({ type: 'POSTFIX', value: 'cube' });
        i++;
        continue;
      }
      if (ch === '%') {
        tokens.push({ type: 'POSTFIX', value: 'pct' });
        i++;
        continue;
      }
      if (ch === '°') {
        tokens.push({ type: 'DMS' });
        i++;
        continue;
      }

      // Operators & punctuation
      if (ch === '+' || ch === '-' || ch === '−' || ch === '×' || ch === '*' || ch === '÷' || ch === '/' || ch === '^' || ch === '∠' || ch === '∥') {
        let norm = ch;
        if (ch === '−') norm = '-';
        if (ch === '*') norm = '×';
        if (ch === '/') norm = '÷';
        tokens.push({ type: 'OP', value: norm });
        i++;
        continue;
      }
      if (ch === '(') {
        tokens.push({ type: 'LPAREN' });
        i++;
        continue;
      }
      if (ch === ')') {
        tokens.push({ type: 'RPAREN' });
        i++;
        continue;
      }
      if (ch === ',') {
        tokens.push({ type: 'COMMA' });
        i++;
        continue;
      }

      throw new CalcError('Syntax ERROR', `Unexpected character: ${ch}`);
    }

    return tokens;
  }

  /* ================= RECURSIVE DESCENT PARSER ================= */
  function evaluateExpression(expr, context) {
    const mode = context.mode || 'COMP'; // 'COMP' | 'CMPLX'
    const allowComplex = mode === 'CMPLX';
    const angleUnit = context.angleUnit || 'DEG';
    const vars = context.vars || {};
    const sideEffects = { polRec: null };

    if (!expr || !expr.trim()) {
      return { value: Complex.fromReal(0), sideEffects };
    }

    const tokens = tokenize(expr);
    let pos = 0;

    function peek(offset = 0) {
      return tokens[pos + offset] || null;
    }

    function consume() {
      return tokens[pos++] || null;
    }

    function ensureReal(c) {
      if (!c.isReal()) throw new CalcError('Math ERROR', 'Expected real value');
      return c.re;
    }

    function startsImplicitFactor(tok) {
      if (!tok) return false;
      return (
        tok.type === 'LPAREN' ||
        tok.type === 'FUNC' ||
        tok.type === 'CONST' ||
        tok.type === 'VAR' ||
        tok.type === 'IMAG' ||
        tok.type === 'RAN'
      );
    }

    // Grammar:
    // expr       -> addSub
    // addSub     -> mulDiv (('+' | '-') mulDiv)*
    // mulDiv     -> comb (('×' | '÷' | '∥' | implicit) comb)*
    // comb       -> polar (('P' | 'C') polar)*
    // polar      -> unary ('∠' unary)?
    // unary      -> ('+' | '-') unary | power
    // power      -> postfix (('^' | 'ˣ√') unary)?
    // postfix    -> primary (postfixOp)*
    // primary    -> sciNum | dmsNum | '(' expr ')' | FUNC ... | CONST | VAR | IMAG | RAN

    function parseAddSub() {
      let left = parseMulDiv();
      while (peek() && peek().type === 'OP' && (peek().value === '+' || peek().value === '-')) {
        const op = consume().value;
        const right = parseMulDiv();
        left = op === '+' ? left.add(right) : left.sub(right);
      }
      return left;
    }

    function parseMulDiv() {
      let left = parseComb();
      while (peek()) {
        const t = peek();
        if (t.type === 'OP' && (t.value === '×' || t.value === '÷' || t.value === '∥')) {
          const op = consume().value;
          const right = parseComb();
          if (op === '×') left = left.mul(right);
          else if (op === '÷') left = left.div(right);
          else if (op === '∥') left = left.parallel(right);
        } else if (startsImplicitFactor(t)) {
          const right = parseComb();
          left = left.mul(right);
        } else {
          break;
        }
      }
      return left;
    }

    function parseComb() {
      let left = parsePolar();
      while (peek() && peek().type === 'OP' && (peek().value === 'P' || peek().value === 'C')) {
        const op = consume().value;
        const right = parsePolar();
        const n = ensureReal(left);
        const r = ensureReal(right);
        left = Complex.fromReal(op === 'P' ? nPr(n, r) : nCr(n, r));
      }
      return left;
    }

    function parsePolar() {
      let left = parseUnary();
      if (peek() && peek().type === 'OP' && peek().value === '∠') {
        if (!allowComplex) throw new CalcError('Math ERROR', 'Switch to CMPLX mode for ∠');
        consume();
        const angleVal = parseUnary();
        const r = ensureReal(left);
        const theta = ensureReal(angleVal);
        return Complex.fromPolar(r, toRad(theta, angleUnit));
      }
      return left;
    }

    function parseUnary() {
      if (peek() && peek().type === 'OP' && (peek().value === '+' || peek().value === '-')) {
        const op = consume().value;
        const val = parseUnary();
        return op === '-' ? val.neg() : val;
      }
      return parsePower();
    }

    function parsePower() {
      let base = parsePostfix();
      if (peek() && peek().type === 'OP' && (peek().value === '^' || peek().value === 'xroot')) {
        const op = consume().value;
        const exp = parseUnary();
        if (op === '^') {
          base = base.pow(exp, allowComplex);
        } else {
          // n ˣ√ x = x^(1/n)
          const n = ensureReal(base);
          if (n === 0) throw new CalcError('Math ERROR');
          if (exp.isReal() && exp.re < 0 && Number.isInteger(n) && Math.abs(n % 2) === 1) {
            base = Complex.fromReal(-Math.pow(-exp.re, 1 / n));
          } else {
            base = exp.pow(Complex.fromReal(1 / n), allowComplex);
          }
        }
      }
      return base;
    }

    function parsePostfix() {
      let val = parsePrimary();
      while (peek() && peek().type === 'POSTFIX') {
        const pf = consume().value;
        if (pf === 'fact') {
          val = Complex.fromReal(factorial(ensureReal(val)));
        } else if (pf === 'sq') {
          val = val.mul(val);
        } else if (pf === 'cube') {
          val = val.mul(val).mul(val);
        } else if (pf === 'inv') {
          val = Complex.fromReal(1).div(val);
        } else if (pf === 'pct') {
          val = val.div(Complex.fromReal(100));
        }
      }
      return val;
    }

    function parseNumberWithExpOrDMS() {
      let num = consume().value;

      // Check DMS: e.g. 30°15°36°
      if (peek() && peek().type === 'DMS') {
        consume();
        let mins = 0;
        let secs = 0;
        if (peek() && peek().type === 'NUM') {
          mins = consume().value;
          if (peek() && peek().type === 'DMS') consume();
          if (peek() && peek().type === 'NUM') {
            secs = consume().value;
            if (peek() && peek().type === 'DMS') consume();
          }
        }
        return Complex.fromReal(num + mins / 60 + secs / 3600);
      }

      // Check ×10^ scientific exponent (tightly bound to number)
      if (peek() && peek().type === 'EXP10') {
        consume();
        let sign = 1;
        if (peek() && peek().type === 'OP' && (peek().value === '+' || peek().value === '-')) {
          if (consume().value === '-') sign = -1;
        }
        if (!peek() || peek().type !== 'NUM') throw new CalcError('Syntax ERROR');
        const expVal = sign * consume().value;
        const result = num * Math.pow(10, expVal);
        if (!Number.isFinite(result)) throw new CalcError('Math ERROR');
        return Complex.fromReal(result);
      }

      return Complex.fromReal(num);
    }

    function parseFunctionArgs(fnName) {
      // Multi-arg functions always expect parentheses: Pol(x,y), Rec(r,θ), logBase(a,b), XL(f,L), XC(f,C), f0(L,C)
      const multiArg = ['Pol', 'Rec', 'logBase', 'XL', 'XC', 'f0'];
      if (peek() && peek().type === 'LPAREN') {
        consume();
        const args = [];
        if (peek() && peek().type !== 'RPAREN') {
          args.push(parseAddSub());
          while (peek() && peek().type === 'COMMA') {
            consume();
            args.push(parseAddSub());
          }
        }
        // Auto-close missing trailing ')' at end of expression
        if (peek() && peek().type === 'RPAREN') {
          consume();
        } else if (peek() !== null) {
          throw new CalcError('Syntax ERROR');
        }
        return args;
      }

      if (multiArg.includes(fnName)) {
        throw new CalcError('Syntax ERROR');
      }

      // Allow sin 30 or √2 without parens (binds at unary/power level)
      return [parseUnary()];
    }

    function applyFunction(fn, args) {
      if (args.length === 0) throw new CalcError('Syntax ERROR');

      const a0 = args[0];
      const real0 = () => ensureReal(a0);

      switch (fn) {
        case '√':
          return a0.sqrt(allowComplex);
        case '³√': {
          const x = real0();
          return Complex.fromReal(Math.cbrt(x));
        }
        case 'Abs':
          return Complex.fromReal(a0.abs());
        case 'arg':
          if (!allowComplex && !a0.isReal()) throw new CalcError('Math ERROR');
          return Complex.fromReal(fromRad(a0.argRad(), angleUnit));
        case 'Conjg':
          return a0.conj();
        case 'ReP':
          return Complex.fromReal(a0.re);
        case 'ImP':
          return Complex.fromReal(a0.im);
        case 'sin': {
          const x = real0();
          return Complex.fromReal(Math.sin(toRad(x, angleUnit)));
        }
        case 'cos': {
          const x = real0();
          return Complex.fromReal(Math.cos(toRad(x, angleUnit)));
        }
        case 'tan': {
          const x = real0();
          if (isHalfPiMultiple(x, angleUnit)) throw new CalcError('Math ERROR');
          return Complex.fromReal(Math.tan(toRad(x, angleUnit)));
        }
        case 'sin⁻¹': {
          const x = real0();
          if (x < -1 || x > 1) throw new CalcError('Math ERROR');
          return Complex.fromReal(fromRad(Math.asin(x), angleUnit));
        }
        case 'cos⁻¹': {
          const x = real0();
          if (x < -1 || x > 1) throw new CalcError('Math ERROR');
          return Complex.fromReal(fromRad(Math.acos(x), angleUnit));
        }
        case 'tan⁻¹': {
          const x = real0();
          return Complex.fromReal(fromRad(Math.atan(x), angleUnit));
        }
        case 'sinh':
          return Complex.fromReal(Math.sinh(real0()));
        case 'cosh':
          return Complex.fromReal(Math.cosh(real0()));
        case 'tanh':
          return Complex.fromReal(Math.tanh(real0()));
        case 'sinh⁻¹':
          return Complex.fromReal(Math.asinh(real0()));
        case 'cosh⁻¹': {
          const x = real0();
          if (x < 1) throw new CalcError('Math ERROR');
          return Complex.fromReal(Math.acosh(x));
        }
        case 'tanh⁻¹': {
          const x = real0();
          if (x <= -1 || x >= 1) throw new CalcError('Math ERROR');
          return Complex.fromReal(Math.atanh(x));
        }
        case 'log': {
          const x = real0();
          if (x <= 0) throw new CalcError('Math ERROR');
          return Complex.fromReal(Math.log10(x));
        }
        case 'ln': {
          if (a0.isReal()) {
            if (a0.re <= 0) {
              if (!allowComplex) throw new CalcError('Math ERROR');
              return new Complex(Math.log(Math.abs(a0.re)), Math.PI);
            }
            return Complex.fromReal(Math.log(a0.re));
          }
          if (!allowComplex) throw new CalcError('Math ERROR');
          return new Complex(Math.log(a0.abs()), a0.argRad());
        }
        case 'logBase': {
          if (args.length !== 2) throw new CalcError('Syntax ERROR');
          const base = ensureReal(args[0]);
          const val = ensureReal(args[1]);
          if (base <= 0 || base === 1 || val <= 0) throw new CalcError('Math ERROR');
          return Complex.fromReal(Math.log(val) / Math.log(base));
        }
        case 'Pol': {
          if (args.length !== 2) throw new CalcError('Syntax ERROR');
          const x = ensureReal(args[0]);
          const y = ensureReal(args[1]);
          const r = cleanZero(Math.hypot(x, y));
          const theta = cleanZero(fromRad(Math.atan2(y, x), angleUnit));
          sideEffects.polRec = { type: 'Pol', X: r, Y: theta };
          return Complex.fromReal(r);
        }
        case 'Rec': {
          if (args.length !== 2) throw new CalcError('Syntax ERROR');
          const r = ensureReal(args[0]);
          const theta = ensureReal(args[1]);
          const rad = toRad(theta, angleUnit);
          const x = cleanZero(r * Math.cos(rad));
          const y = cleanZero(r * Math.sin(rad));
          sideEffects.polRec = { type: 'Rec', X: x, Y: y };
          return Complex.fromReal(x);
        }
        case 'Rnd': {
          const x = real0();
          return Complex.fromReal(Number(x.toPrecision(10)));
        }
        case 'XL': {
          if (args.length !== 2) throw new CalcError('Syntax ERROR');
          const f = ensureReal(args[0]);
          const L = ensureReal(args[1]);
          return Complex.fromReal(2 * Math.PI * f * L);
        }
        case 'XC': {
          if (args.length !== 2) throw new CalcError('Syntax ERROR');
          const f = ensureReal(args[0]);
          const C = ensureReal(args[1]);
          const denom = 2 * Math.PI * f * C;
          if (denom === 0) throw new CalcError('Math ERROR');
          return Complex.fromReal(1 / denom);
        }
        case 'f0': {
          if (args.length !== 2) throw new CalcError('Syntax ERROR');
          const L = ensureReal(args[0]);
          const C = ensureReal(args[1]);
          if (L <= 0 || C <= 0) throw new CalcError('Math ERROR');
          return Complex.fromReal(1 / (2 * Math.PI * Math.sqrt(L * C)));
        }
        case 'dB': {
          const r = real0();
          if (r <= 0) throw new CalcError('Math ERROR');
          return Complex.fromReal(20 * Math.log10(r));
        }
        case 'dBp': {
          const r = real0();
          if (r <= 0) throw new CalcError('Math ERROR');
          return Complex.fromReal(10 * Math.log10(r));
        }
        default:
          throw new CalcError('Syntax ERROR');
      }
    }

    function parsePrimary() {
      const t = peek();
      if (!t) throw new CalcError('Syntax ERROR');

      if (t.type === 'NUM') {
        return parseNumberWithExpOrDMS();
      }

      if (t.type === 'EXP10') {
        // Standalone ×10^x treated as 1×10^x
        consume();
        let sign = 1;
        if (peek() && peek().type === 'OP' && (peek().value === '+' || peek().value === '-')) {
          if (consume().value === '-') sign = -1;
        }
        if (!peek() || peek().type !== 'NUM') throw new CalcError('Syntax ERROR');
        return Complex.fromReal(Math.pow(10, sign * consume().value));
      }

      if (t.type === 'CONST') {
        consume();
        return Complex.fromReal(t.value === 'pi' ? Math.PI : Math.E);
      }

      if (t.type === 'IMAG') {
        consume();
        if (!allowComplex) throw new CalcError('Math ERROR', 'Switch to CMPLX mode for i');
        return new Complex(0, 1);
      }

      if (t.type === 'RAN') {
        consume();
        return Complex.fromReal(Math.floor(Math.random() * 1000) / 1000);
      }

      if (t.type === 'VAR') {
        consume();
        const v = vars[t.value];
        if (v instanceof Complex) {
          if (!allowComplex && !v.isReal()) throw new CalcError('Math ERROR');
          return new Complex(v.re, v.im);
        }
        return Complex.fromReal(typeof v === 'number' ? v : 0);
      }

      if (t.type === 'FUNC') {
        const fnName = consume().value;
        const args = parseFunctionArgs(fnName);
        return applyFunction(fnName, args);
      }

      if (t.type === 'LPAREN') {
        consume();
        const val = parseAddSub();
        if (peek() && peek().type === 'RPAREN') {
          consume();
        } else if (peek() !== null) {
          throw new CalcError('Syntax ERROR');
        }
        return val;
      }

      throw new CalcError('Syntax ERROR');
    }

    const result = parseAddSub();
    if (pos < tokens.length) {
      throw new CalcError('Syntax ERROR');
    }
    if (!Number.isFinite(result.re) || !Number.isFinite(result.im)) {
      throw new CalcError('Math ERROR');
    }
    if (!allowComplex && !result.isReal()) {
      throw new CalcError('Math ERROR');
    }
    return { value: result, sideEffects };
  }

  /* ================= BASE-N EVALUATOR (32-BIT INT) ================= */
  function evaluateBaseN(expr, baseName, ansInt = 0) {
    const radixMap = { DEC: 10, HEX: 16, BIN: 2, OCT: 8 };
    const radix = radixMap[baseName] || 10;

    if (!expr || !expr.trim()) return 0;

    // Tokenize BASE-N expression
    const tokens = [];
    let i = 0;
    const s = expr.trim();
    const validDigit = {
      2: /[01]/,
      8: /[0-7]/,
      10: /[0-9]/,
      16: /[0-9A-Fa-f]/
    }[radix];

    while (i < s.length) {
      const ch = s[i];
      if (/\s/.test(ch)) { i++; continue; }

      if (s.startsWith('Ans', i)) {
        tokens.push({ type: 'NUM', value: ansInt | 0 });
        i += 3;
        continue;
      }
      if (s.startsWith('and', i)) { tokens.push({ type: 'OP', value: 'AND' }); i += 3; continue; }
      if (s.startsWith('xor', i)) { tokens.push({ type: 'OP', value: 'XOR' }); i += 3; continue; }
      if (s.startsWith('or', i)) { tokens.push({ type: 'OP', value: 'OR' }); i += 2; continue; }
      if (s.startsWith('not', i)) { tokens.push({ type: 'UNARY', value: 'NOT' }); i += 3; continue; }
      if (s.startsWith('neg', i)) { tokens.push({ type: 'UNARY', value: 'NEG' }); i += 3; continue; }

      if (validDigit.test(ch)) {
        let numStr = '';
        while (i < s.length && validDigit.test(s[i])) {
          numStr += s[i++];
        }
        const parsed = parseInt(numStr, radix);
        if (!Number.isFinite(parsed)) throw new CalcError('Math ERROR');
        tokens.push({ type: 'NUM', value: parsed | 0 });
        continue;
      }

      if ('+-−×*/÷'.includes(ch)) {
        let op = ch;
        if (op === '−') op = '-';
        if (op === '*') op = '×';
        if (op === '/') op = '÷';
        tokens.push({ type: 'OP', value: op });
        i++;
        continue;
      }
      if (ch === '(') { tokens.push({ type: 'LPAREN' }); i++; continue; }
      if (ch === ')') { tokens.push({ type: 'RPAREN' }); i++; continue; }

      throw new CalcError('Syntax ERROR');
    }

    let pos = 0;
    const peek = () => tokens[pos] || null;
    const consume = () => tokens[pos++] || null;

    function parseOr() {
      let left = parseXor();
      while (peek() && peek().type === 'OP' && peek().value === 'OR') {
        consume();
        left = (left | parseXor()) | 0;
      }
      return left;
    }

    function parseXor() {
      let left = parseAnd();
      while (peek() && peek().type === 'OP' && peek().value === 'XOR') {
        consume();
        left = (left ^ parseAnd()) | 0;
      }
      return left;
    }

    function parseAnd() {
      let left = parseAddSub();
      while (peek() && peek().type === 'OP' && peek().value === 'AND') {
        consume();
        left = (left & parseAddSub()) | 0;
      }
      return left;
    }

    function parseAddSub() {
      let left = parseMulDiv();
      while (peek() && peek().type === 'OP' && (peek().value === '+' || peek().value === '-')) {
        const op = consume().value;
        const right = parseMulDiv();
        left = op === '+' ? (left + right) | 0 : (left - right) | 0;
      }
      return left;
    }

    function parseMulDiv() {
      let left = parseUnary();
      while (peek() && peek().type === 'OP' && (peek().value === '×' || peek().value === '÷')) {
        const op = consume().value;
        const right = parseUnary();
        if (op === '×') left = Math.imul(left, right);
        else {
          if (right === 0) throw new CalcError('Math ERROR');
          left = Math.trunc(left / right) | 0;
        }
      }
      return left;
    }

    function parseUnary() {
      const t = peek();
      if (t && t.type === 'UNARY') {
        consume();
        const v = parseUnary();
        return t.value === 'NOT' ? (~v) | 0 : (-v) | 0;
      }
      if (t && t.type === 'OP' && (t.value === '+' || t.value === '-')) {
        const op = consume().value;
        const v = parseUnary();
        return op === '-' ? (-v) | 0 : v;
      }
      return parsePrimary();
    }

    function parsePrimary() {
      const t = peek();
      if (!t) throw new CalcError('Syntax ERROR');
      if (t.type === 'NUM') return consume().value;
      if (t.type === 'LPAREN') {
        consume();
        const v = parseOr();
        if (peek() && peek().type === 'RPAREN') consume();
        return v;
      }
      throw new CalcError('Syntax ERROR');
    }

    const res = parseOr();
    if (pos < tokens.length) throw new CalcError('Syntax ERROR');
    return res | 0;
  }

  function formatBaseN(intVal, baseName) {
    const val = intVal | 0;
    if (baseName === 'DEC') return String(val);
    const unsigned = val >>> 0;
    if (baseName === 'HEX') return unsigned.toString(16).toUpperCase();
    if (baseName === 'OCT') return unsigned.toString(8);
    if (baseName === 'BIN') {
      const bin = unsigned.toString(2);
      // Group into nibbles for electrical/digital readability
      const padded = bin.length > 4 ? bin.padStart(Math.ceil(bin.length / 4) * 4, '0') : bin;
      return padded.replace(/(.{4})(?=.)/g, '$1 ');
    }
    return String(val);
  }

  /* ================= FRACTION, ENG & NUMBER FORMATTING ================= */
  function toFraction(x, maxDenom = 10000) {
    if (!Number.isFinite(x) || Math.abs(x) > 1e7) return null;
    if (Math.abs(x - Math.round(x)) < 1e-11) return null;

    const sign = x < 0 ? -1 : 1;
    let val = Math.abs(x);
    let h1 = 1, h2 = 0;
    let k1 = 0, k2 = 1;
    let b = val;

    for (let iter = 0; iter < 30; iter++) {
      const a = Math.floor(b);
      const h = a * h1 + h2;
      const k = a * k1 + k2;
      if (k > maxDenom) break;
      h2 = h1; h1 = h;
      k2 = k1; k1 = k;
      const err = Math.abs(val - h1 / k1);
      if (err < 1e-10) {
        return { num: sign * h1, den: k1 };
      }
      const frac = b - a;
      if (frac < 1e-12) break;
      b = 1 / frac;
    }

    if (k1 > 1 && Math.abs(val - h1 / k1) < 1e-9) {
      return { num: sign * h1, den: k1 };
    }
    return null;
  }

  function formatFraction(frac, mixed = false) {
    if (!frac) return null;
    const sign = frac.num < 0 ? '−' : '';
    const n = Math.abs(frac.num);
    const d = frac.den;
    if (mixed && n > d) {
      const whole = Math.floor(n / d);
      const rem = n % d;
      if (rem === 0) return `${sign}${whole}`;
      return `${sign}${whole}⌟${rem}⌟${d}`;
    }
    return `${sign}${n}/${d}`;
  }

  const SI_PREFIXES = {
    '-15': 'f',
    '-12': 'p',
    '-9': 'n',
    '-6': 'µ',
    '-3': 'm',
    '0': '',
    '3': 'k',
    '6': 'M',
    '9': 'G',
    '12': 'T',
    '15': 'P'
  };

  function formatEngineering(x, expOverride = null) {
    if (!Number.isFinite(x)) return { text: 'Math ERROR', exp: 0, prefix: '' };
    if (x === 0) return { text: '0×10^0', exp: 0, prefix: '' };

    const rawExp = Math.floor(Math.log10(Math.abs(x)));
    const baseExp = Math.floor(rawExp / 3) * 3;
    const targetExp = expOverride !== null ? expOverride : baseExp;
    const mantissa = cleanZero(x / Math.pow(10, targetExp));
    const mantStr = formatPlainNumber(mantissa, { formatMode: 'NORM' });
    const prefix = SI_PREFIXES[String(targetExp)] ?? '';
    return {
      text: `${mantStr}×10^${targetExp}`,
      exp: targetExp,
      prefix
    };
  }

  function formatDMS(x) {
    const sign = x < 0 ? '−' : '';
    const abs = Math.abs(x);
    let d = Math.floor(abs);
    const minFloat = (abs - d) * 60;
    let m = Math.floor(minFloat);
    let s = cleanZero((minFloat - m) * 60);
    if (s >= 60) { s -= 60; m += 1; }
    if (m >= 60) { m -= 60; d += 1; }
    const sStr = Number.isInteger(s) ? String(s) : String(Number(s.toFixed(2)));
    return `${sign}${d}°${m}'${sStr}"`;
  }

  function formatPlainNumber(n, opts = {}) {
    const val = cleanZero(n);
    if (!Number.isFinite(val)) return 'Math ERROR';
    const formatMode = opts.formatMode || 'NORM';
    const digits = opts.digits ?? 3;

    if (formatMode === 'FIX') {
      return val.toFixed(digits).replace('-', '−');
    }
    if (formatMode === 'SCI') {
      const sci = val.toExponential(Math.max(0, digits - 1));
      const [m, e] = sci.split('e');
      return `${m}×10^${parseInt(e, 10)}`.replace('-', '−');
    }

    // NORM mode: switch to ×10^ outside [1e-9, 1e10)
    if (val === 0) return '0';
    const abs = Math.abs(val);
    if (abs >= 1e10 || abs < 1e-9) {
      const exp = Math.floor(Math.log10(abs));
      const mant = cleanZero(val / Math.pow(10, exp));
      const mantStr = String(Number(mant.toPrecision(10)));
      return `${mantStr}×10^${exp}`.replace('-', '−');
    }
    return String(Number(val.toPrecision(10))).replace('-', '−');
  }

  function formatComplex(c, opts = {}) {
    const polar = !!opts.polar;
    const angleUnit = opts.angleUnit || 'DEG';

    if (polar) {
      const r = formatPlainNumber(c.abs(), opts);
      const theta = formatPlainNumber(fromRad(c.argRad(), angleUnit), opts);
      return `${r}∠${theta}`;
    }

    if (c.isReal()) {
      return formatPlainNumber(c.re, opts);
    }
    const reStr = Math.abs(c.re) < 1e-12 ? '' : formatPlainNumber(c.re, opts);
    const absIm = Math.abs(c.im);
    const imMagStr = Math.abs(absIm - 1) < 1e-12 ? '' : formatPlainNumber(absIm, opts);
    const sign = c.im < 0 ? '−' : (reStr ? '+' : '');
    return `${reStr}${sign}${imMagStr}i`;
  }

  global.CalcEngine = {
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
    formatComplex,
    toRad,
    fromRad
  };
})(typeof window !== 'undefined' ? window : globalThis);
