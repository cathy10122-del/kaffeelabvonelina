    /* =========================================================================
       NOVICE GUIDE (新手入門)
    ========================================================================= */
    let noviceApplied = false;

    function noviceIsCollapsed() {
      try { return localStorage.getItem(NOVICE_STORAGE_KEY) === '1'; } catch (e) { return false; }
    }
    function noviceSetCollapsed(v) {
      try { localStorage.setItem(NOVICE_STORAGE_KEY, v ? '1' : '0'); } catch (e) { /* ignore */ }
    }

    function renderNovice() {
      const el = document.getElementById('novice-card');
      if (!el) return;
      const r = RECIPES.find((x) => x.id === NOVICE_RECIPE_ID) || RECIPES[0];
      const water = NOVICE_DOSE * r.defaultRatio;

      if (noviceIsCollapsed()) {
        el.innerHTML = `
          <div class="bg-white rounded-2xl px-4 py-3 border border-warmborder shadow-sm flex items-center justify-between gap-3">
            <div class="flex items-center gap-2 min-w-0">
              <i data-lucide="coffee" class="w-4 h-4 text-caramel flex-shrink-0"></i>
              <span class="text-sm font-bold text-espresso truncate">新手入門｜5 步沖出你的第一杯</span>
            </div>
            <button type="button" data-nv="toggle" class="flex-shrink-0 px-3 py-1.5 rounded-lg bg-linen hover:bg-warmborder text-espresso text-xs font-semibold transition">展開</button>
          </div>`;
        refreshIcons();
        return;
      }

      const num = (n) => `<span class="w-7 h-7 rounded-full bg-espresso text-oat text-xs font-bold flex items-center justify-center flex-shrink-0">${n}</span>`;
      const btn = 'px-3 py-1.5 rounded-lg text-xs font-semibold transition';
      el.innerHTML = `
        <div class="bg-white rounded-2xl p-4 sm:p-5 border border-warmborder shadow-sm space-y-4">
          <div class="flex items-start justify-between gap-3">
            <div class="min-w-0">
              <h2 class="text-base font-bold text-espresso flex items-start gap-2"><i data-lucide="coffee" class="w-4 h-4 text-caramel flex-shrink-0 mt-1"></i><span>新手入門｜5 步沖出你的第一杯</span></h2>
              <p class="text-xs text-mocha mt-1 leading-relaxed">第一次手沖不用懂太多，照著做就好。看到有點狀底線的字，點一下就有白話解釋。</p>
            </div>
            <div class="flex items-center gap-1.5 flex-shrink-0">
              <button type="button" data-nv="gloss" class="${btn} bg-linen hover:bg-warmborder text-espresso">名詞辭典</button>
              <button type="button" data-nv="toggle" class="${btn} bg-linen hover:bg-warmborder text-espresso">收起</button>
            </div>
          </div>
          <ol class="grid grid-cols-1 lg:grid-cols-5 gap-3 text-xs">
            <li class="rounded-xl bg-oat p-3.5 border border-warmborder space-y-1.5">
              <div class="flex items-center gap-2">${num(1)}<span class="font-bold text-sm text-espresso">準備器材</span></div>
              <p class="text-mocha leading-relaxed">濾杯＋濾紙、電子秤、細口手沖壺（比較好控制水流）、熱水，以及約 ${NOVICE_DOSE}g 的咖啡豆。</p>
            </li>
            <li class="rounded-xl bg-oat p-3.5 border border-warmborder space-y-1.5">
              <div class="flex items-center gap-2">${num(2)}<span class="font-bold text-sm text-espresso">磨豆</span></div>
              <p class="text-mocha leading-relaxed">磨成「${r.grind}」，粗細大約像食鹽。不確定磨豆機要轉到哪，可以到「器具刻度」查起始值（只是起始範圍，要依口味微調）。</p>
              <button type="button" data-nv="gear" class="${btn} bg-white hover:bg-linen text-sienna border border-warmborder">查磨豆機刻度</button>
            </li>
            <li class="rounded-xl bg-oat p-3.5 border border-warmborder space-y-1.5">
              <div class="flex items-center gap-2">${num(3)}<span class="font-bold text-sm text-espresso">套用新手設定</span></div>
              <p class="text-mocha leading-relaxed">用「${r.name}」：粉 ${NOVICE_DOSE}g、水 ${water}g（粉水比 1:${r.defaultRatio}）、水溫 ${r.defaultTemp}°C。</p>
              <button type="button" data-nv="apply" class="${btn} bg-caramel hover:bg-sienna text-white">${noviceApplied ? '已套用 ✓' : '一鍵套用'}</button>
            </li>
            <li class="rounded-xl bg-oat p-3.5 border border-warmborder space-y-1.5">
              <div class="flex items-center gap-2">${num(4)}<span class="font-bold text-sm text-espresso">跟著計時器沖</span></div>
              <p class="text-mocha leading-relaxed">先用熱水沖濕濾紙並溫壺（倒掉這些水），再把粉倒進濾杯並把秤歸零。按下「開始沖煮」，照每一段的提示注水就好。</p>
            </li>
            <li class="rounded-xl bg-oat p-3.5 border border-warmborder space-y-1.5">
              <div class="flex items-center gap-2">${num(5)}<span class="font-bold text-sm text-espresso">喝一口，再微調</span></div>
              <p class="text-mocha leading-relaxed">覺得太酸、太苦或太淡？到「風味校正表」查怎麼調整。順手把這杯記進日誌，下次就知道怎麼改。</p>
              <div class="flex flex-wrap gap-1.5">
                <button type="button" data-nv="fix" class="${btn} bg-white hover:bg-linen text-sienna border border-warmborder">風味校正表</button>
                <button type="button" data-nv="logs" class="${btn} bg-white hover:bg-linen text-sienna border border-warmborder">去寫日誌</button>
              </div>
            </li>
          </ol>
        </div>`;
      refreshIcons();
    }

    function noviceAction(act) {
      if (act === 'toggle') {
        noviceSetCollapsed(!noviceIsCollapsed());
        renderNovice();
      } else if (act === 'gloss') {
        openGlossaryModal();
      } else if (act === 'gear') {
        switchTab('gear');
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else if (act === 'logs') {
        switchTab('logs');
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else if (act === 'fix') {
        state.poGuideSub = 'fix';
        openFold('po-guide', false);
        renderPoGuide();
        const target = document.getElementById('po-guide-content');
        if (target) target.scrollIntoView({ behavior: 'smooth', block: 'center' });
      } else if (act === 'apply') {
        state.recipeId = NOVICE_RECIPE_ID;
        const rec = getActiveRecipe();
        state.dose = NOVICE_DOSE;
        state.ratio = rec.defaultRatio;
        state.temp = rec.defaultTemp;
        resetTimer();
        renderPourOver();
        noviceApplied = true;
        renderNovice();
        setTimeout(() => { noviceApplied = false; renderNovice(); }, 2500);
        const timer = document.getElementById('btn-start-pause');
        if (timer) timer.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }

    function initNovice() {
      const el = document.getElementById('novice-card');
      if (!el) return;
      el.addEventListener('click', (e) => {
        const b = e.target.closest('[data-nv]');
        if (b) noviceAction(b.dataset.nv);
      });
      renderNovice();
    }
