    /* =========================================================================
       NAVIGATION（兩層：常用 = 手沖／日誌；知識庫 = 其餘 5 個分頁）
    ========================================================================= */
    const KB_TABS = ['gear', 'beans', 'roasting', 'espresso', 'cupping'];
    const TAB_BTN_BASE = 'flex-shrink-0 px-3.5 py-2 rounded-xl text-sm font-semibold transition-all flex items-center gap-1.5';
    let lastKbTab = 'gear';

    function switchTab(tabId) {
      state.activeTab = tabId;
      const inKb = KB_TABS.indexOf(tabId) !== -1;
      if (inKb) lastKbTab = tabId;
      document.querySelectorAll('.tab-panel').forEach((panel) => {
        panel.classList.toggle('hidden', panel.id !== `tab-${tabId}`);
      });
      document.querySelectorAll('.tab-btn').forEach((btn) => {
        const active = btn.dataset.tab === tabId;
        const sub = !!btn.closest('#kb-tabs');
        const on = sub ? 'bg-linen text-espresso ring-1 ring-caramel' : 'bg-espresso text-oat shadow-sm';
        btn.className = `tab-btn ${TAB_BTN_BASE} ${
          active ? on : 'bg-transparent text-mocha hover:bg-linen hover:text-espresso'
        }`;
        if (active) btn.setAttribute('aria-current', 'page');
        else btn.removeAttribute('aria-current');
      });
      const groupBtn = document.querySelector('.group-btn[data-group="kb"]');
      if (groupBtn) {
        groupBtn.className = `group-btn ${TAB_BTN_BASE} ${
          inKb ? 'bg-espresso text-oat shadow-sm' : 'bg-transparent text-mocha hover:bg-linen hover:text-espresso'
        }`;
        groupBtn.setAttribute('aria-expanded', inKb ? 'true' : 'false');
      }
      const kbNav = document.getElementById('kb-tabs');
      if (kbNav) {
        kbNav.classList.toggle('hidden', !inKb);
        kbNav.classList.toggle('flex', inKb);
      }
      if (tabId === 'beans' && state.beansSub === 'origins') {
        setTimeout(() => {
          initCoffeeMap();
          if (coffeeMap) coffeeMap.invalidateSize();
        }, 60);
      }
      refreshIcons();
      if (typeof scheduleGlossary === 'function') scheduleGlossary();
    }

    function initTabNav() {
      document.querySelectorAll('.tab-btn').forEach((btn) => {
        btn.addEventListener('click', () => switchTab(btn.dataset.tab));
      });
      const groupBtn = document.querySelector('.group-btn[data-group="kb"]');
      if (groupBtn) groupBtn.addEventListener('click', () => switchTab(lastKbTab));
    }

    /* =========================================================================
       FOLDS（進階內容預設收起；展開狀態記在 localStorage）
    ========================================================================= */
    const FOLD_STORAGE_KEY = 'coffee_lab_folds';

    function readFoldState() {
      try {
        const raw = localStorage.getItem(FOLD_STORAGE_KEY);
        const obj = raw ? JSON.parse(raw) : {};
        return obj && typeof obj === 'object' ? obj : {};
      } catch (e) {
        return {};
      }
    }

    function writeFoldState(id, open) {
      try {
        const obj = readFoldState();
        if (open) obj[id] = true;
        else delete obj[id];
        localStorage.setItem(FOLD_STORAGE_KEY, JSON.stringify(obj));
      } catch (e) { /* 無痕模式等情況下略過 */ }
    }

    function setFold(id, open, remember) {
      const box = document.querySelector(`[data-fold="${id}"]`);
      if (!box) return;
      const body = document.getElementById(`fold-${id}`);
      const head = box.querySelector('.fold-head');
      if (body) {
        body.classList.toggle('hidden', !open);
      }
      box.classList.toggle('fold-open', open);
      if (head) head.setAttribute('aria-expanded', open ? 'true' : 'false');
      const label = box.querySelector('.fold-label');
      if (label) label.textContent = open ? '收起' : '展開';
      if (remember) writeFoldState(id, open);
      if (open && typeof scheduleGlossary === 'function') scheduleGlossary();
    }

    // 從別處（搜尋、新手入門按鈕）跳進收合區塊時使用：展開並捲到該區塊
    function openFold(id, scrollTo) {
      setFold(id, true, false);
      if (scrollTo) {
        const box = document.querySelector(`[data-fold="${id}"]`);
        if (box) setTimeout(() => box.scrollIntoView({ behavior: 'smooth', block: 'start' }), 80);
      }
    }

    function initFolds() {
      const saved = readFoldState();
      document.querySelectorAll('[data-fold]').forEach((box) => {
        const id = box.dataset.fold;
        setFold(id, saved[id] === true, false);
        const head = box.querySelector('.fold-head');
        if (!head) return;
        const toggle = () => setFold(id, !box.classList.contains('fold-open'), true);
        head.addEventListener('click', toggle);
        head.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            toggle();
          }
        });
      });
    }
