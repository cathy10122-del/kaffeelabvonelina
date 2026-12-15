    /* =========================================================================
       NAVIGATION
    ========================================================================= */
    function switchTab(tabId) {
      state.activeTab = tabId;
      document.querySelectorAll('.tab-panel').forEach((panel) => {
        panel.classList.toggle('hidden', panel.id !== `tab-${tabId}`);
      });
      document.querySelectorAll('.tab-btn').forEach((btn) => {
        const active = btn.dataset.tab === tabId;
        btn.className = `tab-btn flex-shrink-0 px-3.5 py-2 rounded-xl text-sm font-semibold transition-all flex items-center gap-1.5 ${
          active
            ? 'bg-espresso text-oat shadow-sm'
            : 'bg-transparent text-mocha hover:bg-linen hover:text-espresso'
        }`;
      });
      if (tabId === 'beans' && state.beansSub === 'origins') {
        setTimeout(() => {
          initCoffeeMap();
          if (coffeeMap) coffeeMap.invalidateSize();
        }, 60);
      }
      refreshIcons();
      if (typeof scheduleGlossary === 'function') scheduleGlossary();
    }
