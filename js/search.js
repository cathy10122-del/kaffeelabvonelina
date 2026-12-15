    /* =========================================================================
       GLOBAL KEYWORD SEARCH
    ========================================================================= */
    function buildSearchIndex() {
      const items = [];
      ORIGINS.forEach((o) => {
        items.push({
          cat: '生豆產區',
          title: o.name,
          sub: `${o.altitude} · ${o.varieties} · ${o.flavors.join('、')}`,
          action: () => {
            switchTab('beans');
            state.beansSub = 'origins';
            state.selectedOriginId = o.id;
            renderBeans();
            updateMapMarkersAndSpotlight(true);
          },
        });
      });
      VARIETIES.forEach((v) => {
        items.push({
          cat: '咖啡品種',
          title: v.name,
          sub: `${v.badge} · ${v.origin} · ${v.desc}`,
          action: () => {
            switchTab('beans');
            state.beansSub = 'varieties';
            renderBeans();
          },
        });
      });
      PROCESSES.forEach((p) => {
        items.push({
          cat: '處理法',
          title: p.name,
          sub: `${p.badge} · ${p.flavor}`,
          action: () => {
            switchTab('beans');
            state.beansSub = 'process';
            renderBeans();
          },
        });
      });
      GRINDERS.forEach((g) => {
        items.push({
          cat: '磨豆機刻度',
          title: g.name,
          sub: `V60: ${g.v60} · 義式: ${g.espresso} · 法壓: ${g.french}`,
          action: () => {
            switchTab('gear');
            renderGear();
          },
        });
      });
      DRIPPERS.forEach((d) => {
        items.push({
          cat: '濾杯指南',
          title: d.name,
          sub: `${d.flavor} · 適用：${d.roast}`,
          action: () => {
            switchTab('gear');
            renderGear();
          },
        });
      });
      OTHER_BREW_METHODS.forEach((m) => {
        items.push({
          cat: '其他沖煮法',
          title: m.name,
          sub: `${m.ratio} · ${m.time} · ${m.flavor}`,
          action: () => {
            switchTab('gear');
            openFold('gear-other', true);
            renderGear();
          },
        });
      });
      DRINKS.forEach((d) => {
        items.push({
          cat: '義式飲品',
          title: `${d.name} (${d.en})`,
          sub: `${d.ratio} · 建議豆子：${d.bean.roast} (${d.bean.origin})`,
          action: () => {
            switchTab('espresso');
            openDrinkModal(d.id);
          },
        });
      });
      FLAVOR_WHEEL_CATS.forEach((f) => {
        items.push({
          cat: '感官風味',
          title: f.name,
          sub: `${f.notes} · ${f.example}`,
          action: () => {
            switchTab('cupping');
            renderCupping();
          },
        });
      });
      GLOSSARY.forEach((g) => {
        items.push({
          cat: '名詞辭典',
          title: `${g.term} (${g.en})`,
          sub: g.desc,
          action: () => openGlossaryModal(g.id),
        });
      });
      return items;
    }

    const SEARCH_INDEX = buildSearchIndex();

    function openSearchModal() {
      const modal = document.getElementById('search-modal');
      modal.classList.remove('hidden');
      modal.classList.add('flex');
      const input = document.getElementById('global-search-input');
      input.value = '';
      renderSearchResults('');
      setTimeout(() => input.focus(), 40);
      refreshIcons();
    }

    function closeSearchModal() {
      const modal = document.getElementById('search-modal');
      modal.classList.add('hidden');
      modal.classList.remove('flex');
    }

    function renderSearchResults(query) {
      const q = (query || '').trim().toLowerCase();
      const box = document.getElementById('global-search-results');
      const quickHints = ['藝伎', '台灣', '濕刨法', 'C40', 'Dirty', '檸檬氣泡', '茉莉花香', '愛樂壓'];

      if (!q) {
        box.innerHTML = `
          <div class="p-2 space-y-2.5">
            <div class="text-[11px] font-semibold text-mocha">熱門關鍵字快速試試：</div>
            <div class="flex flex-wrap gap-1.5">
              ${quickHints.map((k) => `<button type="button" data-qk="${k}" class="qk-btn px-2.5 py-1 rounded-full bg-linen hover:bg-warmborder text-espresso font-semibold border border-warmborder transition">${k}</button>`).join('')}
            </div>
          </div>`;
        box.querySelectorAll('.qk-btn').forEach((btn) => {
          btn.addEventListener('click', () => {
            const inp = document.getElementById('global-search-input');
            inp.value = btn.dataset.qk;
            renderSearchResults(inp.value);
          });
        });
        return;
      }

      const matches = SEARCH_INDEX.filter((it) => `${it.cat} ${it.title} ${it.sub}`.toLowerCase().includes(q)).slice(0, 18);
      if (!matches.length) {
        box.innerHTML = `<div class="p-6 text-center text-mocha">找不到與「<strong class="text-espresso">${query}</strong>」相關的咖啡知識，試試其他關鍵字吧！</div>`;
        return;
      }

      box.innerHTML = matches.map((m, idx) => `
        <button type="button" data-sidx="${idx}" class="search-hit w-full text-left p-3 rounded-xl bg-oat/70 hover:bg-linen border border-warmborder/80 transition flex items-start justify-between gap-3">
          <div class="min-w-0 space-y-0.5">
            <div class="flex items-center gap-2">
              <span class="text-[10px] font-bold px-2 py-0.5 rounded-full bg-white text-sienna border border-warmborder flex-shrink-0">${m.cat}</span>
              <span class="font-bold text-sm text-espresso truncate">${m.title}</span>
            </div>
            <p class="text-[11px] text-mocha line-clamp-2">${m.sub}</p>
          </div>
          <span class="text-caramel font-semibold flex-shrink-0 mt-1">前往 →</span>
        </button>`).join('');

      box.querySelectorAll('.search-hit').forEach((btn) => {
        btn.addEventListener('click', () => {
          const item = matches[parseInt(btn.dataset.sidx, 10)];
          closeSearchModal();
          if (item && typeof item.action === 'function') item.action();
        });
      });
    }
