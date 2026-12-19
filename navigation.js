/* ==========================================================================
   CalculateAnything Navigation Drawer & Unified Page Switcher
   ========================================================================== */

(function () {
  'use strict';

  const PAGES = Object.freeze({
    calculator: Object.freeze({ id: 'calculator', panelId: 'page-calculator' }),
    graph:      Object.freeze({ id: 'graph',      panelId: 'page-graph' }),
    health:     Object.freeze({ id: 'health',     panelId: 'page-health' }),
    pregnancy:  Object.freeze({ id: 'pregnancy',  panelId: 'page-pregnancy' }),
    finance:    Object.freeze({ id: 'finance',    panelId: 'page-finance' }),
    everyday:   Object.freeze({ id: 'everyday',   panelId: 'page-everyday' }),
    study:      Object.freeze({ id: 'study',      panelId: 'page-study' })
  });

  const SWIPE_EDGE_PX = 28;
  const SWIPE_THRESHOLD_PX = 48;

  const state = {
    activePage: 'calculator',
    navOpen: false
  };

  const els = {
    slideTab: document.getElementById('nav-slide-tab'),
    drawer: document.getElementById('nav-drawer'),
    drawerPanel: document.querySelector('#nav-drawer .nav-drawer-panel'),
    drawerBackdrop: document.querySelector('#nav-drawer .nav-drawer-backdrop'),
    btnCloseNav: document.getElementById('btn-close-nav'),
    drawerButtons: Array.from(document.querySelectorAll('#nav-drawer [data-page]')),
    navbarButtons: Array.from(document.querySelectorAll('[data-nav-page]'))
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

  function syncButtonGroup(buttons, dataKey) {
    buttons.forEach((btn) => {
      const isActive = btn.dataset[dataKey] === state.activePage;
      btn.classList.toggle('active', isActive);
      if (isActive) {
        btn.setAttribute('aria-current', 'page');
      } else {
        btn.removeAttribute('aria-current');
      }
    });
  }

  function syncPageUI() {
    Object.keys(PAGES).forEach((pageId) => {
      const panel = panels[pageId];
      if (!panel) return;
      const isActive = pageId === state.activePage;
      panel.hidden = !isActive;
      panel.classList.toggle('active', isActive);
    });

    syncButtonGroup(els.drawerButtons, 'page');
    syncButtonGroup(els.navbarButtons, 'navPage');
    const activeTab = els.navbarButtons.find((btn) => btn.dataset.navPage === state.activePage);
    if (activeTab && typeof activeTab.scrollIntoView === 'function') {
      activeTab.scrollIntoView({ behavior: 'smooth', inline: 'nearest', block: 'nearest' });
    }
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

    if (pageId === 'graph' && window.DesmosStudio) {
      window.DesmosStudio.ensureMounted();
    }

    closeNav();

    if (changed) {
      window.dispatchEvent(new CustomEvent('app:pagechange', { detail: { page: pageId } }));
    }
    return true;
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

    els.drawerButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        switchPage(btn.dataset.page);
      });
    });

    els.navbarButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        switchPage(btn.dataset.navPage);
      });
    });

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
    switchPage
  });

  syncNavUI();
  syncPageUI();
  bindEvents();
})();
