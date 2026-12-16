/* ==========================================================================
   CalculateAnything Desmos Graphing Studio (Official v1.11 JS API)
   ========================================================================== */

(function () {
  'use strict';

  const DESMOS_SCRIPT_URL =
    'https://www.desmos.com/api/v1.11/calculator.js?apiKey=dcb31709b452b1cf9dc26972add0fda6';

  const GRAPH_MODES = Object.freeze({
    graph2d:    Object.freeze({ id: 'graph2d',    ctor: 'GraphingCalculator',   i18nKey: 'graph.mode.2d' }),
    graph3d:    Object.freeze({ id: 'graph3d',    ctor: 'Calculator3D',         i18nKey: 'graph.mode.3d' }),
    geometry:   Object.freeze({ id: 'geometry',   ctor: 'Geometry',             i18nKey: 'graph.mode.geometry' }),
    scientific: Object.freeze({ id: 'scientific', ctor: 'ScientificCalculator', i18nKey: 'graph.mode.scientific' })
  });

  const state = {
    activeMode: 'graph2d',
    apiState: 'idle', // 'idle' | 'loading' | 'ready' | 'error'
    instance: null,
    savedStates: {}
  };

  const els = {
    mount: document.getElementById('desmos-mount'),
    loading: document.getElementById('graph-loading'),
    error: document.getElementById('graph-error'),
    btnReset: document.getElementById('btn-reset-graph'),
    btnRetry: document.getElementById('btn-retry-graph'),
    modeButtons: Array.from(document.querySelectorAll('[data-graph-mode]'))
  };

  function isValidMode(modeId) {
    return Object.prototype.hasOwnProperty.call(GRAPH_MODES, modeId);
  }

  function getCurrentTheme() {
    return window.AppPrefs ? window.AppPrefs.getTheme() : 'dark';
  }

  function getCurrentLang() {
    return window.AppPrefs ? window.AppPrefs.getLang() : 'th';
  }

  function resolveDesmosLanguage(lang) {
    if (window.Desmos && Array.isArray(window.Desmos.supportedLanguages)) {
      if (window.Desmos.supportedLanguages.includes(lang)) {
        return lang;
      }
      return 'en';
    }
    return lang === 'th' ? 'th' : 'en';
  }

  function buildModeOptions(modeId) {
    const invertedColors = getCurrentTheme() === 'dark';
    const language = resolveDesmosLanguage(getCurrentLang());

    if (modeId === 'graph2d') {
      return {
        border: false,
        expressions: true,
        settingsMenu: true,
        keypad: true,
        zoomButtons: true,
        expressionsTopbar: true,
        invertedColors,
        language
      };
    }

    if (modeId === 'scientific') {
      return {
        border: false,
        keypad: true,
        invertedColors,
        language
      };
    }

    return {
      border: false,
      expressions: true,
      settingsMenu: true,
      keypad: true,
      invertedColors,
      language
    };
  }

  function syncModeButtons() {
    els.modeButtons.forEach((btn) => {
      const active = btn.dataset.graphMode === state.activeMode;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-pressed', String(active));
    });
  }

  function syncStatusUI() {
    if (els.loading) {
      els.loading.hidden = state.apiState !== 'loading';
    }
    if (els.error) {
      els.error.hidden = state.apiState !== 'error';
    }
  }

  function destroyInstance() {
    if (state.instance) {
      try {
        if (typeof state.instance.destroy === 'function') {
          state.instance.destroy();
        }
      } catch (_) {
        // Ignore teardown errors from external widget
      }
      state.instance = null;
    }
    if (els.mount) {
      els.mount.innerHTML = '';
    }
  }

  function mountActiveMode() {
    if (!els.mount || !window.Desmos) return false;

    const modeMeta = GRAPH_MODES[state.activeMode];
    const ctor = modeMeta && window.Desmos[modeMeta.ctor];
    if (typeof ctor !== 'function') {
      state.apiState = 'error';
      syncStatusUI();
      return false;
    }

    destroyInstance();

    try {
      const options = buildModeOptions(state.activeMode);
      const instance = ctor(els.mount, options);
      state.instance = instance;

      const saved = state.savedStates[state.activeMode];
      if (saved && typeof instance.setState === 'function') {
        try {
          instance.setState(saved);
        } catch (_) {
          // Ignore incompatible saved state
        }
      }

      syncStatusUI();
      return true;
    } catch (_) {
      state.instance = null;
      state.apiState = 'error';
      syncStatusUI();
      return false;
    }
  }

  function loadDesmosScript() {
    if (window.Desmos) {
      state.apiState = 'ready';
      syncStatusUI();
      mountActiveMode();
      return;
    }

    state.apiState = 'loading';
    syncStatusUI();

    const prevScript = document.querySelector('script[data-desmos-api="true"]');
    if (prevScript) {
      prevScript.remove();
    }

    const script = document.createElement('script');
    script.src = DESMOS_SCRIPT_URL;
    script.async = true;
    script.dataset.desmosApi = 'true';

    script.onload = () => {
      if (!window.Desmos) {
        state.apiState = 'error';
        syncStatusUI();
        return;
      }
      state.apiState = 'ready';
      syncStatusUI();
      mountActiveMode();
    };

    script.onerror = () => {
      state.apiState = 'error';
      syncStatusUI();
    };

    document.head.appendChild(script);
  }

  function ensureMounted() {
    syncModeButtons();

    if (state.apiState === 'ready') {
      if (!state.instance) {
        mountActiveMode();
      } else if (typeof state.instance.resize === 'function') {
        requestAnimationFrame(() => {
          if (state.instance && typeof state.instance.resize === 'function') {
            try {
              state.instance.resize();
            } catch (_) {}
          }
        });
      }
      return;
    }

    if (state.apiState === 'loading') {
      syncStatusUI();
      return;
    }

    loadDesmosScript();
  }

  function setMode(modeId) {
    if (!isValidMode(modeId)) return false;

    const prevMode = state.activeMode;
    if (prevMode === modeId && state.instance) {
      syncModeButtons();
      return true;
    }

    if (state.instance) {
      try {
        if (typeof state.instance.getState === 'function') {
          state.savedStates[prevMode] = state.instance.getState();
        }
      } catch (_) {}
      destroyInstance();
    }

    state.activeMode = modeId;
    syncModeButtons();

    if (state.apiState === 'ready') {
      mountActiveMode();
    } else if (state.apiState === 'idle') {
      ensureMounted();
    }

    return true;
  }

  function resetMode() {
    delete state.savedStates[state.activeMode];
    if (state.apiState !== 'ready') return;

    if (state.instance && typeof state.instance.setBlank === 'function') {
      try {
        state.instance.setBlank();
        return;
      } catch (_) {}
    }

    mountActiveMode();
  }

  function retry() {
    if (state.apiState === 'loading') return;
    state.apiState = 'idle';
    ensureMounted();
  }

  function applyThemeToInstance(themeId) {
    if (!state.instance || typeof state.instance.updateSettings !== 'function') return;
    try {
      state.instance.updateSettings({ invertedColors: themeId === 'dark' });
    } catch (_) {}
  }

  function applyLangToInstance(langId) {
    if (!state.instance || typeof state.instance.updateSettings !== 'function') return;
    try {
      state.instance.updateSettings({ language: resolveDesmosLanguage(langId) });
    } catch (_) {}
  }

  function bindEvents() {
    els.modeButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        setMode(btn.dataset.graphMode);
      });
    });

    if (els.btnReset) {
      els.btnReset.addEventListener('click', resetMode);
    }

    if (els.btnRetry) {
      els.btnRetry.addEventListener('click', retry);
    }

    window.addEventListener('app:themechange', (e) => {
      const themeId = e.detail && e.detail.theme ? e.detail.theme : getCurrentTheme();
      applyThemeToInstance(themeId);
    });

    window.addEventListener('app:langchange', (e) => {
      const langId = e.detail && e.detail.lang ? e.detail.lang : getCurrentLang();
      applyLangToInstance(langId);
    });

    window.addEventListener('app:pagechange', (e) => {
      if (e.detail && e.detail.page === 'graph' && state.instance && typeof state.instance.resize === 'function') {
        requestAnimationFrame(() => {
          if (state.instance && typeof state.instance.resize === 'function') {
            try {
              state.instance.resize();
            } catch (_) {}
          }
        });
      }
    });
  }

  window.DesmosStudio = Object.freeze({
    GRAPH_MODES,
    getMode: () => state.activeMode,
    getApiState: () => state.apiState,
    ensureMounted,
    setMode,
    resetMode,
    retry
  });

  syncModeButtons();
  syncStatusUI();
  bindEvents();
})();
