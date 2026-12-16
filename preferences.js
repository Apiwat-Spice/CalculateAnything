/* ==========================================================================
   CalculateAnything Preferences: Themes (Dark / Light / Latte) & i18n (TH / EN)
   ========================================================================== */

(function () {
  'use strict';

  const STORAGE_KEY = 'calculate_anything_prefs_v1';

  const THEMES = Object.freeze({
    dark: 'dark',
    light: 'light',
    latte: 'latte'
  });

  const LANGS = Object.freeze({
    th: 'th',
    en: 'en'
  });

  const THEME_META_COLORS = Object.freeze({
    dark: '#151820',
    light: '#e9eef5',
    latte: '#ebe1d4'
  });

  const I18N = Object.freeze({
    th: Object.freeze({
      'doc.title': 'CalculateAnything — เครื่องคิดเลขวิทยาศาสตร์และกราฟ',

      'nav.openMenu': 'เปิดเมนูนำทาง',
      'nav.closeMenu': 'ปิดเมนูนำทาง',
      'nav.dialogLabel': 'เมนูเปลี่ยนหน้าและตั้งค่า',
      'nav.pagesLabel': 'หน้าเครื่องมือ',
      'nav.subtitle': 'สลับหน้า ธีม และภาษา',
      'nav.section.pages': 'เครื่องมือ',
      'nav.section.theme': 'ธีมสี',
      'nav.section.language': 'ภาษา',
      'nav.calc.short': 'เครื่องคิดเลข',
      'nav.calc.label': 'เครื่องคิดเลขวิทยาศาสตร์',
      'nav.calc.desc': 'COMP / CMPLX / BASE-N / ELEC',
      'nav.graph.short': 'เขียนกราฟ',
      'nav.graph.label': 'เขียนกราฟ (Desmos)',
      'nav.graph.desc': '2D / 3D / เรขาคณิต / วิทยาศาสตร์',

      'theme.groupLabel': 'เลือกธีมสี',
      'theme.dark': 'ดำ',
      'theme.light': 'ขาว',
      'theme.latte': 'ลาเต้',
      'theme.aria.dark': 'เปลี่ยนเป็นธีมสีดำ',
      'theme.aria.light': 'เปลี่ยนเป็นธีมสีขาว',
      'theme.aria.latte': 'เปลี่ยนเป็นธีมลาเต้',

      'lang.code': 'TH',
      'lang.toggleTitle': 'สลับภาษา (ไทย / English)',
      'lang.th': 'ไทย',
      'lang.en': 'English',

      'graph.modesLabel': 'เลือกโหมดเครื่องมือกราฟ',
      'graph.mode.2d': '2D กราฟ',
      'graph.mode.3d': '3D กราฟ',
      'graph.mode.geometry': 'เรขาคณิต',
      'graph.mode.scientific': 'วิทยาศาสตร์',
      'graph.reset': 'ล้างกราฟ',
      'graph.resetTitle': 'ล้างข้อมูลในโหมดนี้',
      'graph.loading': 'กำลังโหลดเครื่องมือกราฟ...',
      'graph.error': 'ไม่สามารถโหลด Desmos ได้',
      'graph.errorHint': 'ตรวจสอบการเชื่อมต่ออินเทอร์เน็ตแล้วลองใหม่อีกครั้ง',
      'graph.retry': 'ลองใหม่',

      'calc.historyTitle': 'ประวัติการคำนวณ (History)',
      'calc.backlightTitle': 'สลับแสงหน้าจอ LCD',
      'calc.guideTitle': 'คู่มือการใช้งาน',
      'calc.replayUp': 'ย้อนดูประวัติขึ้น',
      'calc.replayDown': 'ดูประวัติลง',
      'calc.replayLeft': 'เลื่อนเคอร์เซอร์ซ้าย',
      'calc.replayRight': 'เลื่อนเคอร์เซอร์ขวา',

      'history.title': 'ประวัติการคำนวณ',
      'history.clearAll': 'ล้างทั้งหมด',
      'history.empty': 'ยังไม่มีประวัติการคำนวณ',
      'drawer.close': 'ปิด',

      'guide.title': 'คู่มือ CalculateAnything',
      'guide.modes.heading': 'โหมดการทำงาน (MODE)',
      'guide.modes.comp': 'คำนวณวิทยาศาสตร์ทั่วไป, เศษส่วน (S⇔D), สัญกรณ์วิศวกรรม (ENG)',
      'guide.modes.cmplx': 'จำนวนเชิงซ้อนและเฟสเซอร์ไฟฟ้า เช่น 3+4i, 10∠30 กด S⇔D หรือ CMPLX เพื่อสลับ Polar ⇔ Rect',
      'guide.modes.base': 'เลขฐาน DEC / HEX / BIN / OCT พร้อม AND / OR / XOR (ใช้ปุ่ม A–F ในแถวบน)',
      'guide.elec.heading': 'ฟังก์ชันวิศวกรรมไฟฟ้า',
      'guide.elec.parallelTitle': 'ความต้านทานขนาน (∥)',
      'guide.elec.parallelDesc': 'กด SHIFT + hyp เช่น 100∥100 = 50',
      'guide.elec.engTitle': 'สัญกรณ์วิศวกรรม (ENG)',
      'guide.elec.engDesc': 'กด ENG หรือ SHIFT+ENG เลื่อนหน่วย p, n, µ, m, k, M, G, T',
      'guide.elec.constTitle': 'ค่าคงที่ (CONST)',
      'guide.elec.constDesc': 'กด CONST หรือ SHIFT+7 เช่น c, ε₀, μ₀, e, h, k_B',
      'guide.elec.convTitle': 'แปลงหน่วย (CONV)',
      'guide.elec.convDesc': 'กด SHIFT+8 เช่น dB↔ratio, °C↔°F, W↔dBm, rad↔deg',
      'guide.elec.toolsTitle': 'เครื่องมือไฟฟ้า (ELEC)',
      'guide.elec.toolsDesc': 'กด SHIFT+1 ช่วยคำนวณค่าอิมพีแดนซ์ X_L, X_C, f₀, dB',
      'guide.keys.heading': 'การใช้งานปุ่มและคีย์บอร์ด',
      'guide.keys.shiftDesc': 'เรียกฟังก์ชันสีทองด้านบนปุ่ม /',
      'guide.keys.alphaDesc': 'เรียกตัวแปร A–F, X, Y, M, i, e',
      'guide.keys.memory': 'STO (SHIFT+RCL) + ตัวแปร เพื่อบันทึกค่า, RCL + ตัวแปร เพื่อเรียกค่า',
      'guide.keys.replay': 'REPLAY ◀ ▶ เลื่อนเคอร์เซอร์แก้ไขสมการ, ▲ ▼ ย้อนดูประวัติ',
      'guide.keys.keyboard': 'คีย์บอร์ดคอมพิวเตอร์: พิมพ์ตัวเลข, + - * / ^ ( ), Enter (=), Backspace (DEL), Esc (AC)',

      'menu.mode.title': 'MODE (โหมดการคำนวณ)',
      'menu.mode.hint': 'กด 1-4 / AC ออก',
      'menu.mode.comp': '1: COMP (ทั่วไป)',
      'menu.mode.cmplx': '2: CMPLX (เชิงซ้อน)',
      'menu.mode.base': '3: BASE-N (เลขฐาน)',
      'menu.mode.elec': '4: ELEC (สูตรไฟฟ้า)',

      'menu.setup.title': 'SETUP (ตั้งค่า)',
      'menu.setup.hint': 'กด 1-8 / AC ออก',
      'menu.setup.fracSuffix': 'เศษส่วน',
      'menu.setup.soundPrefix': 'เสียงปุ่ม',

      'menu.digits.hint': 'เลือก 0-9',
      'menu.digits.unit': 'ตำแหน่ง',

      'menu.const.title': 'CONST (ค่าคงที่ฟิสิกส์/ไฟฟ้า)',
      'menu.const.hint': 'แตะหรือกดเลข',

      'menu.conv.title': 'CONV (แปลงหน่วยจากผลลัพธ์)',
      'menu.conv.hint': 'แปลง Ans ปัจจุบัน',

      'menu.cmplx.title': 'CMPLX (จำนวนเชิงซ้อน/เฟสเซอร์)',
      'menu.cmplx.hint': 'กด 1-6',
      'menu.cmplx.arg': '1: arg( มุมเฟส',
      'menu.cmplx.conjg': '2: Conjg( สังยุค',
      'menu.cmplx.polar': '3: ▸r∠θ (Polar)',
      'menu.cmplx.rect': '4: ▸a+bi (Rect)',
      'menu.cmplx.rep': '5: ReP( ส่วนจริง',
      'menu.cmplx.imp': '6: ImP( ส่วนจินตภาพ',

      'menu.base.title': 'BASE-N (ลอจิกและเลขฐาน)',
      'menu.base.hint': 'กด 1-6',
      'menu.base.toggle': '6: สลับ DEC/HEX',

      'menu.elec.title': 'ELEC (ฟังก์ชันวิศวกรรมไฟฟ้า)',
      'menu.elec.hint': 'กด 1-6',
      'menu.elec.parallel': '1: R₁∥R₂ (ขนาน)',

      'menu.clr.title': 'CLR (ล้างหน่วยความจำ)',
      'menu.clr.hint': 'กด 1-3',
      'menu.clr.setup': '1: Setup (ตั้งค่า)',
      'menu.clr.memory': '2: Memory (ตัวแปร)',
      'menu.clr.all': '3: All (รีเซ็ตทั้งหมด)'
    }),

    en: Object.freeze({
      'doc.title': 'CalculateAnything — Scientific Calculator & Graphing',

      'nav.openMenu': 'Open navigation menu',
      'nav.closeMenu': 'Close navigation menu',
      'nav.dialogLabel': 'Navigation and settings menu',
      'nav.pagesLabel': 'Tool pages',
      'nav.subtitle': 'Switch pages, themes & language',
      'nav.section.pages': 'Workspace',
      'nav.section.theme': 'Theme',
      'nav.section.language': 'Language',
      'nav.calc.short': 'Calculator',
      'nav.calc.label': 'Scientific Calculator',
      'nav.calc.desc': 'COMP / CMPLX / BASE-N / ELEC',
      'nav.graph.short': 'Graphing',
      'nav.graph.label': 'Graphing Studio (Desmos)',
      'nav.graph.desc': '2D / 3D / Geometry / Scientific',

      'theme.groupLabel': 'Select color theme',
      'theme.dark': 'Dark',
      'theme.light': 'Light',
      'theme.latte': 'Latte',
      'theme.aria.dark': 'Switch to Dark theme',
      'theme.aria.light': 'Switch to Light theme',
      'theme.aria.latte': 'Switch to Latte theme',

      'lang.code': 'EN',
      'lang.toggleTitle': 'Switch language (Thai / English)',
      'lang.th': 'ไทย',
      'lang.en': 'English',

      'graph.modesLabel': 'Select graphing studio mode',
      'graph.mode.2d': '2D Graph',
      'graph.mode.3d': '3D Graph',
      'graph.mode.geometry': 'Geometry',
      'graph.mode.scientific': 'Scientific',
      'graph.reset': 'Reset',
      'graph.resetTitle': 'Reset current graphing mode',
      'graph.loading': 'Loading graphing studio...',
      'graph.error': 'Unable to load Desmos',
      'graph.errorHint': 'Check your internet connection and try again',
      'graph.retry': 'Retry',

      'calc.historyTitle': 'Calculation History',
      'calc.backlightTitle': 'Toggle LCD Backlight',
      'calc.guideTitle': 'Quick Guide',
      'calc.replayUp': 'Previous history entry',
      'calc.replayDown': 'Next history entry',
      'calc.replayLeft': 'Move cursor left',
      'calc.replayRight': 'Move cursor right',

      'history.title': 'History',
      'history.clearAll': 'Clear all',
      'history.empty': 'No calculation history yet',
      'drawer.close': 'Close',

      'guide.title': 'CalculateAnything Guide',
      'guide.modes.heading': 'Calculation Modes (MODE)',
      'guide.modes.comp': 'General scientific math, exact fractions (S⇔D), engineering prefixes (ENG)',
      'guide.modes.cmplx': 'Complex numbers & electrical phasors like 3+4i, 10∠30. Press S⇔D or CMPLX to toggle Polar ⇔ Rect',
      'guide.modes.base': 'Base-N math (DEC / HEX / BIN / OCT) with AND / OR / XOR (use A–F on the upper row)',
      'guide.elec.heading': 'Electrical Engineering Tools',
      'guide.elec.parallelTitle': 'Parallel Impedance (∥)',
      'guide.elec.parallelDesc': 'Press SHIFT + hyp, e.g. 100∥100 = 50',
      'guide.elec.engTitle': 'Engineering Notation (ENG)',
      'guide.elec.engDesc': 'Press ENG or SHIFT+ENG to step SI prefixes p, n, µ, m, k, M, G, T',
      'guide.elec.constTitle': 'Constants (CONST)',
      'guide.elec.constDesc': 'Press CONST or SHIFT+7 for c, ε₀, μ₀, e, h, k_B',
      'guide.elec.convTitle': 'Unit Conversions (CONV)',
      'guide.elec.convDesc': 'Press SHIFT+8 for dB↔ratio, °C↔°F, W↔dBm, rad↔deg',
      'guide.elec.toolsTitle': 'Electrical Formulas (ELEC)',
      'guide.elec.toolsDesc': 'Press SHIFT+1 for X_L, X_C, f₀, and dB helpers',
      'guide.keys.heading': 'Keys & Keyboard Shortcuts',
      'guide.keys.shiftDesc': 'accesses gold upper labels /',
      'guide.keys.alphaDesc': 'accesses variables A–F, X, Y, M, i, e',
      'guide.keys.memory': 'STO (SHIFT+RCL) + variable to store, RCL + variable to recall',
      'guide.keys.replay': 'REPLAY ◀ ▶ moves cursor in expression, ▲ ▼ browses history',
      'guide.keys.keyboard': 'Keyboard: type digits, + - * / ^ ( ), Enter (=), Backspace (DEL), Esc (AC)',

      'menu.mode.title': 'MODE (Calculation Mode)',
      'menu.mode.hint': 'Press 1-4 / AC exit',
      'menu.mode.comp': '1: COMP (General)',
      'menu.mode.cmplx': '2: CMPLX (Complex)',
      'menu.mode.base': '3: BASE-N (Radix)',
      'menu.mode.elec': '4: ELEC (Electrical)',

      'menu.setup.title': 'SETUP (Settings)',
      'menu.setup.hint': 'Press 1-8 / AC exit',
      'menu.setup.fracSuffix': 'Fraction',
      'menu.setup.soundPrefix': 'Key Sound',

      'menu.digits.hint': 'Choose 0-9',
      'menu.digits.unit': 'digits',

      'menu.const.title': 'CONST (Physics / EE)',
      'menu.const.hint': 'Tap or press digit',

      'menu.conv.title': 'CONV (Convert Ans)',
      'menu.conv.hint': 'Converts current Ans',

      'menu.cmplx.title': 'CMPLX (Complex / Phasor)',
      'menu.cmplx.hint': 'Press 1-6',
      'menu.cmplx.arg': '1: arg( Phase angle',
      'menu.cmplx.conjg': '2: Conjg( Conjugate',
      'menu.cmplx.polar': '3: ▸r∠θ (Polar)',
      'menu.cmplx.rect': '4: ▸a+bi (Rect)',
      'menu.cmplx.rep': '5: ReP( Real part',
      'menu.cmplx.imp': '6: ImP( Imag part',

      'menu.base.title': 'BASE-N (Logic & Radix)',
      'menu.base.hint': 'Press 1-6',
      'menu.base.toggle': '6: Toggle DEC/HEX',

      'menu.elec.title': 'ELEC (Electrical Tools)',
      'menu.elec.hint': 'Press 1-6',
      'menu.elec.parallel': '1: R₁∥R₂ (Parallel)',

      'menu.clr.title': 'CLR (Clear Memory)',
      'menu.clr.hint': 'Press 1-3',
      'menu.clr.setup': '1: Setup (Settings)',
      'menu.clr.memory': '2: Memory (Vars)',
      'menu.clr.all': '3: All (Full Reset)'
    })
  });

  const state = {
    theme: THEMES.dark,
    lang: LANGS.th
  };

  function isValidTheme(id) {
    return Object.prototype.hasOwnProperty.call(THEMES, id);
  }

  function isValidLang(id) {
    return Object.prototype.hasOwnProperty.call(LANGS, id);
  }

  function persist() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        theme: state.theme,
        lang: state.lang
      }));
    } catch (_) {
      // Ignore storage quota / private mode failures
    }
  }

  function loadPersisted() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (parsed && isValidTheme(parsed.theme)) {
        state.theme = parsed.theme;
      }
      if (parsed && isValidLang(parsed.lang)) {
        state.lang = parsed.lang;
      }
    } catch (_) {
      // Ignore malformed persisted data
    }
  }

  function t(key, fallback) {
    const dict = I18N[state.lang] || I18N.th;
    if (Object.prototype.hasOwnProperty.call(dict, key)) {
      return dict[key];
    }
    if (Object.prototype.hasOwnProperty.call(I18N.en, key)) {
      return I18N.en[key];
    }
    return fallback !== undefined ? fallback : key;
  }

  function syncThemeUI() {
    document.documentElement.dataset.theme = state.theme;

    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', THEME_META_COLORS[state.theme] || THEME_META_COLORS.dark);
    }

    document.querySelectorAll('[data-theme-choice]').forEach((btn) => {
      const active = btn.dataset.themeChoice === state.theme;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-pressed', String(active));
    });
  }

  function syncLangUI() {
    document.documentElement.lang = state.lang;
    document.documentElement.dataset.lang = state.lang;
    document.title = t('doc.title', document.title);

    document.querySelectorAll('[data-i18n]').forEach((el) => {
      el.textContent = t(el.dataset.i18n, el.textContent);
    });

    document.querySelectorAll('[data-i18n-title]').forEach((el) => {
      el.setAttribute('title', t(el.dataset.i18nTitle, el.getAttribute('title') || ''));
    });

    document.querySelectorAll('[data-i18n-aria]').forEach((el) => {
      el.setAttribute('aria-label', t(el.dataset.i18nAria, el.getAttribute('aria-label') || ''));
    });

    document.querySelectorAll('[data-lang-choice]').forEach((btn) => {
      const active = btn.dataset.langChoice === state.lang;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-pressed', String(active));
    });

    const langBtn = document.getElementById('btn-lang');
    if (langBtn) {
      const codeEl = langBtn.querySelector('.lang-code');
      if (codeEl) {
        codeEl.textContent = t('lang.code', state.lang.toUpperCase());
      } else {
        langBtn.textContent = t('lang.code', state.lang.toUpperCase());
      }
      langBtn.setAttribute('title', t('lang.toggleTitle'));
      langBtn.setAttribute('aria-label', t('lang.toggleTitle'));
    }
  }

  function setTheme(themeId) {
    if (!isValidTheme(themeId)) return false;
    const changed = state.theme !== themeId;
    state.theme = themeId;
    syncThemeUI();
    persist();
    if (changed) {
      window.dispatchEvent(new CustomEvent('app:themechange', { detail: { theme: themeId } }));
    }
    return true;
  }

  function setLang(langId) {
    if (!isValidLang(langId)) return false;
    const changed = state.lang !== langId;
    state.lang = langId;
    syncLangUI();
    persist();
    if (changed) {
      window.dispatchEvent(new CustomEvent('app:langchange', { detail: { lang: langId } }));
    }
    return true;
  }

  function toggleLang() {
    return setLang(state.lang === LANGS.th ? LANGS.en : LANGS.th);
  }

  function bindEvents() {
    document.querySelectorAll('[data-theme-choice]').forEach((btn) => {
      btn.addEventListener('click', () => {
        setTheme(btn.dataset.themeChoice);
      });
    });

    document.querySelectorAll('[data-lang-choice]').forEach((btn) => {
      btn.addEventListener('click', () => {
        setLang(btn.dataset.langChoice);
      });
    });

    const langBtn = document.getElementById('btn-lang');
    if (langBtn) {
      langBtn.addEventListener('click', toggleLang);
    }
  }

  window.AppPrefs = Object.freeze({
    THEMES,
    LANGS,
    getTheme: () => state.theme,
    setTheme,
    getLang: () => state.lang,
    setLang,
    toggleLang,
    t
  });

  loadPersisted();
  syncThemeUI();
  syncLangUI();
  bindEvents();
})();
