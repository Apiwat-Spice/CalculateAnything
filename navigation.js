/* ==========================================================================
   CalculateAnything Navigation Drawer & Page Switcher
   ========================================================================== */

(function () {
  'use strict';

  const PAGES = Object.freeze({
    calculator: { id: 'calculator', panelId: 'page-calculator', label: 'เครื่องคิดเลข' },
    graph:      { id: 'graph',      panelId: 'page-graph',      label: 'เขียนกราฟ (Desmos)' }
  });

  const SWIPE_EDGE_PX = 28;
  const SWIPE_THRESHOLD_PX = 48;

  const state = {
    activePage: 'calculator',
    navOpen: false,
    graphLoaded: false
  };

  let reloadRafId = 0;

  const els = {
    slideTab: document.getElementById('nav-slide-tab'),
    drawer: document.getElementById('nav-drawer'),
    drawerPanel: document.querySelector('#nav-drawer .nav-drawer-panel'),
    drawerBackdrop: document.querySelector('#nav-drawer .nav-drawer-backdrop'),
    btnCloseNav: document.getElementById('btn-close-nav'),
    navButtons: Array.from(document.querySelectorAll('#nav-drawer [data-page]')),
    desmosFrame: document.getElementById('desmos-frame'),
    graphLoading: document.getElementById('graph-loading'),
    btnReloadGraph: document.getElementById('btn-reload-graph')
  };

  const panels = {};
  Object.keys(PAGES).forEach((pageId) => {
    panels[pageId] = document.getElementById(PAGES[pageId].panelId);
  });

  function syncNavUI() {
    if (els.drawer) {
      els.drawer.classList.toggle('open', state.navOpen);
      els.drawer.setAttribute('aria-hidden', String(!state.navOpen));
    }
    if (els.slideTab) {
      els.slideTab.setAttribute('aria-expanded', String(state.navOpen));
    }
  }

  function syncPageUI() {
    Object.keys(PAGES).forEach((pageId) => {
      const panel = panels[pageId];
      if (!panel) return;
      const isActive = pageId === state.activePage;
      panel.hidden = !isActive;
      panel.classList.toggle('active', isActive);
    });

    els.navButtons.forEach((btn) => {
      const isActive = btn.dataset.page === state.activePage;
      btn.classList.toggle('active', isActive);
      if (isActive) {
        btn.setAttribute('aria-current', 'page');
      } else {
        btn.removeAttribute('aria-current');
      }
    });
  }

  function ensureGraphLoaded() {
    if (state.graphLoaded || !els.desmosFrame) return;
    const targetUrl = els.desmosFrame.dataset.src;
    if (!targetUrl) return;
    state.graphLoaded = true;
    if (els.graphLoading) els.graphLoading.hidden = false;
    els.desmosFrame.src = targetUrl;
  }

  function openNav() {
    if (state.navOpen) return;
    state.navOpen = true;
    syncNavUI();
  }

  function closeNav() {
    if (!state.navOpen) return;
    state.navOpen = false;
    syncNavUI();
  }

  function toggleNav() {
    if (state.navOpen) closeNav();
    else openNav();
  }

  function switchPage(pageId) {
    if (!Object.prototype.hasOwnProperty.call(PAGES, pageId)) return false;
    const changed = state.activePage !== pageId;
    state.activePage = pageId;
    syncPageUI();

    if (pageId === 'graph') {
      ensureGraphLoaded();
    }

    closeNav();

    if (changed) {
      window.dispatchEvent(new CustomEvent('app:pagechange', { detail: { page: pageId } }));
    }
    return true;
  }

  function reloadGraph() {
    if (!els.desmosFrame) return;
    const targetUrl = els.desmosFrame.dataset.src;
    if (!targetUrl) return;

    state.graphLoaded = true;
    if (els.graphLoading) els.graphLoading.hidden = false;

    if (reloadRafId) {
      cancelAnimationFrame(reloadRafId);
      reloadRafId = 0;
    }

    els.desmosFrame.src = 'about:blank';
    reloadRafId = requestAnimationFrame(() => {
      reloadRafId = 0;
      els.desmosFrame.src = targetUrl;
    });
  }

  function bindEvents() {
    if (els.slideTab) {
      els.slideTab.addEventListener('click', toggleNav);
    }

    if (els.drawerBackdrop) {
      els.drawerBackdrop.addEventListener('click', closeNav);
    }

    if (els.btnCloseNav) {
      els.btnCloseNav.addEventListener('click', closeNav);
    }

    els.navButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        switchPage(btn.dataset.page);
      });
    });

    if (els.btnReloadGraph) {
      els.btnReloadGraph.addEventListener('click', reloadGraph);
    }

    if (els.desmosFrame) {
      els.desmosFrame.addEventListener('load', () => {
        const currentSrc = els.desmosFrame.getAttribute('src');
        if (!currentSrc || currentSrc === 'about:blank') return;
        if (els.graphLoading) els.graphLoading.hidden = true;
      });
    }

    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && state.navOpen) {
        e.preventDefault();
        closeNav();
      }
    });

    let touchTrack = null;

    window.addEventListener('touchstart', (e) => {
      if (e.touches.length !== 1) {
        touchTrack = null;
        return;
      }
      const touch = e.touches[0];
      const inNavPanel = Boolean(els.drawerPanel && els.drawerPanel.contains(e.target));
      if (!state.navOpen && touch.clientX > SWIPE_EDGE_PX) {
        touchTrack = null;
        return;
      }
      if (state.navOpen && !inNavPanel) {
        touchTrack = null;
        return;
      }
      touchTrack = {
        startX: touch.clientX,
        startY: touch.clientY,
        inNavPanel
      };
    }, { passive: true });

    window.addEventListener('touchend', (e) => {
      if (!touchTrack || e.changedTouches.length === 0) return;
      const touch = e.changedTouches[0];
      const dx = touch.clientX - touchTrack.startX;
      const dy = touch.clientY - touchTrack.startY;
      const track = touchTrack;
      touchTrack = null;

      if (Math.abs(dx) <= Math.abs(dy)) return;

      if (!state.navOpen && track.startX <= SWIPE_EDGE_PX && dx >= SWIPE_THRESHOLD_PX) {
        openNav();
      } else if (state.navOpen && track.inNavPanel && dx <= -SWIPE_THRESHOLD_PX) {
        closeNav();
      }
    }, { passive: true });

    window.addEventListener('touchcancel', () => {
      touchTrack = null;
    }, { passive: true });
  }

  window.AppNav = Object.freeze({
    getActivePage: () => state.activePage,
    isNavOpen: () => state.navOpen,
    openNav,
    closeNav,
    toggleNav,
    switchPage,
    reloadGraph
  });

  syncNavUI();
  syncPageUI();
  bindEvents();
})();
