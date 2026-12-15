    /* =========================================================================
       TAB 2: PERSONAL BREWING LOGS (CRUD + LOCALSTORAGE + JSON BACKUP)
    ========================================================================= */
    function loadLogs() {
      try {
        const raw = localStorage.getItem(LOG_STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed)) {
            state.logs = parsed;
            return;
          }
        }
      } catch (err) {
        // Fallback to sample logs
      }
      state.logs = [...SAMPLE_LOGS];
      saveLogs();
    }

    function saveLogs() {
      try {
        localStorage.setItem(LOG_STORAGE_KEY, JSON.stringify(state.logs));
      } catch (err) {
        showToast('無法寫入本機儲存空間', 'alert-triangle');
      }
    }

    /* ---------- 匯入備份：合併 / 覆蓋 / 取消 ---------- */
    let pendingImport = null;
    let overwriteArmed = false;

    // 只保留看起來像沖煮紀錄的項目；缺 id 的補上，同一個 id 只留一筆
    function normalizeImport(data) {
      if (!Array.isArray(data)) throw new Error('Invalid format');
      const byId = new Map();
      data.forEach((x, i) => {
        if (!x || typeof x !== 'object' || typeof x.bean !== 'string') return;
        const id = String(x.id || `log-${Date.now()}-${i}`);
        byId.set(id, { ...x, id, flavors: Array.isArray(x.flavors) ? x.flavors : [] });
      });
      if (!byId.size) throw new Error('No logs');
      return [...byId.values()];
    }

    // 同一筆以備份版本為準，其餘保留；依日期新到舊排列
    function mergeLogs(current, incoming) {
      const byId = new Map(current.map((x) => [x.id, x]));
      incoming.forEach((x) => byId.set(x.id, x));
      return [...byId.values()].sort((a, b) => String(b.date || '').localeCompare(String(a.date || '')));
    }

    function openImportModal(entries) {
      pendingImport = entries;
      overwriteArmed = false;
      const ids = new Set(state.logs.map((x) => x.id));
      const same = entries.filter((x) => ids.has(x.id)).length;
      document.getElementById('im-summary').textContent =
        `備份檔有 ${entries.length} 筆：${entries.length - same} 筆是新的，${same} 筆和現有紀錄相同。目前共 ${state.logs.length} 筆。合併時，相同的紀錄會以備份版本為準。`;
      document.getElementById('im-overwrite').textContent = '覆蓋全部紀錄';
      const modal = document.getElementById('import-modal');
      modal.classList.remove('hidden');
      modal.classList.add('flex');
      document.getElementById('im-merge').focus();
    }

    function closeImportModal() {
      pendingImport = null;
      overwriteArmed = false;
      const modal = document.getElementById('import-modal');
      modal.classList.add('hidden');
      modal.classList.remove('flex');
    }

    function applyImport(mode) {
      if (!pendingImport) return;
      if (mode === 'overwrite' && !overwriteArmed) {
        overwriteArmed = true;
        document.getElementById('im-overwrite').textContent =
          `再按一次確認：目前 ${state.logs.length} 筆換成備份的 ${pendingImport.length} 筆`;
        return;
      }
      const count = pendingImport.length;
      state.logs = mode === 'merge' ? mergeLogs(state.logs, pendingImport) : pendingImport;
      state.pendingDeleteId = null;
      closeImportModal();
      saveLogs();
      renderLogs();
      showToast(mode === 'merge' ? `合併完成，目前共 ${state.logs.length} 筆` : `已覆蓋為備份的 ${count} 筆`, 'upload');
    }

    function toggleLogForm(forceOpen) {
      state.formOpen = typeof forceOpen === 'boolean' ? forceOpen : !state.formOpen;
      const form = document.getElementById('log-form');
      form.classList.toggle('hidden', !state.formOpen);
      document.getElementById('toggle-form-icon').innerHTML = state.formOpen
        ? '<i data-lucide="chevron-up" class="w-4 h-4"></i>'
        : '<i data-lucide="plus" class="w-4 h-4"></i>';
      document.getElementById('toggle-form-text').textContent = state.formOpen ? '收合紀錄表單' : '新增沖煮紀錄';
      refreshIcons();
    }

    function renderLogFormControls() {
      document.getElementById('f-stars').innerHTML = [1, 2, 3, 4, 5]
        .map((n) => `
          <button type="button" data-star="${n}" class="star-btn p-1 transition hover:scale-110 ${
            n <= state.formRating ? 'text-amber-500' : 'text-warmborder'
          }" aria-label="${n} 星">
            <i data-lucide="star" class="w-6 h-6 ${n <= state.formRating ? 'fill-amber-400 text-amber-500' : ''}"></i>
          </button>`)
        .join('');

      document.querySelectorAll('.star-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          state.formRating = parseInt(btn.dataset.star, 10);
          renderLogFormControls();
        });
      });

      document.getElementById('f-flavors').innerHTML = FLAVOR_OPTIONS.map((fl) => {
        const selected = state.formFlavors.includes(fl);
        return `
          <button type="button" data-flavor="${fl}" class="flavor-pill px-3 py-1 rounded-full text-xs font-semibold border transition ${
            selected
              ? 'bg-espresso text-oat border-espresso'
              : 'bg-oat text-mocha border-warmborder hover:border-caramel'
          }">${fl}</button>`;
      }).join('');

      document.querySelectorAll('.flavor-pill').forEach((btn) => {
        btn.addEventListener('click', () => {
          const fl = btn.dataset.flavor;
          if (state.formFlavors.includes(fl)) {
            state.formFlavors = state.formFlavors.filter((x) => x !== fl);
          } else {
            state.formFlavors.push(fl);
          }
          renderLogFormControls();
        });
      });
      refreshIcons();
    }

    function resetLogForm() {
      document.getElementById('log-edit-id').value = '';
      document.getElementById('log-form-title').textContent = '新增沖煮紀錄';
      document.getElementById('f-date').value = localDateString();
      document.getElementById('f-bean').value = '';
      document.getElementById('f-roast').value = '淺中焙';
      document.getElementById('f-process').value = '水洗';
      document.getElementById('f-dripper').value = 'Hario V60';
      document.getElementById('f-grinder').value = '';
      document.getElementById('f-dose').value = state.dose;
      document.getElementById('f-water').value = Math.round(state.dose * state.ratio);
      document.getElementById('f-temp').value = state.temp;
      document.getElementById('f-time').value = '02:15';
      document.getElementById('f-notes').value = '';
      state.formRating = 5;
      state.formFlavors = [];
      renderLogFormControls();
    }

    function editLog(id) {
      const log = state.logs.find((x) => x.id === id);
      if (!log) return;
      document.getElementById('log-edit-id').value = log.id;
      document.getElementById('log-form-title').textContent = '編輯沖煮紀錄';
      document.getElementById('f-date').value = log.date || '';
      document.getElementById('f-bean').value = log.bean || '';
      document.getElementById('f-roast').value = log.roast || '淺中焙';
      document.getElementById('f-process').value = log.process || '水洗';
      document.getElementById('f-dripper').value = log.dripper || 'Hario V60';
      document.getElementById('f-grinder').value = log.grinder || '';
      document.getElementById('f-dose').value = log.dose || 15;
      document.getElementById('f-water').value = log.water || 225;
      document.getElementById('f-temp').value = log.temp || 91;
      document.getElementById('f-time').value = log.time || '';
      document.getElementById('f-notes').value = log.notes || '';
      state.formRating = log.rating || 5;
      state.formFlavors = Array.isArray(log.flavors) ? [...log.flavors] : [];
      renderLogFormControls();
      toggleLogForm(true);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    function renderLogs() {
      const count = state.logs.length;
      const avg = count ? (state.logs.reduce((s, x) => s + (x.rating || 0), 0) / count).toFixed(1) : '0.0';
      const dripperCounts = {};
      state.logs.forEach((x) => {
        if (x.dripper) dripperCounts[x.dripper] = (dripperCounts[x.dripper] || 0) + 1;
      });
      const topDripper = Object.entries(dripperCounts).sort((a, b) => b[1] - a[1])[0]?.[0] || '—';

      document.getElementById('stat-count').textContent = count;
      document.getElementById('stat-avg').innerHTML = `${avg} <i data-lucide="star" class="w-5 h-5 fill-amber-400 text-amber-500"></i>`;
      document.getElementById('stat-dripper').textContent = topDripper;

      const keyword = (document.getElementById('log-search').value || '').trim().toLowerCase();
      const roastFilter = document.getElementById('log-filter-roast').value;
      const ratingFilter = parseInt(document.getElementById('log-filter-rating').value || '0', 10);

      const filtered = state.logs.filter((x) => {
        if (roastFilter && x.roast !== roastFilter) return false;
        if (ratingFilter && (x.rating || 0) < ratingFilter) return false;
        if (keyword) {
          const hay = `${x.bean} ${x.grinder} ${x.dripper} ${x.notes} ${(x.flavors || []).join(' ')}`.toLowerCase();
          if (!hay.includes(keyword)) return false;
        }
        return true;
      });

      const listEl = document.getElementById('logs-list');
      if (!filtered.length) {
        listEl.innerHTML = `
          <div class="bg-white rounded-2xl p-10 border border-warmborder text-center space-y-2">
            <div class="w-12 h-12 rounded-2xl bg-linen text-caramel flex items-center justify-center mx-auto"><i data-lucide="coffee" class="w-6 h-6"></i></div>
            <div class="font-bold text-espresso">找不到符合條件的沖煮紀錄</div>
            <p class="text-xs text-mocha">試著清空搜尋條件，或點擊上方「新增沖煮紀錄」開始記錄你的每一杯咖啡！</p>
          </div>`;
        refreshIcons();
        return;
      }

      listEl.innerHTML = filtered.map((x) => {
        const ratio = x.dose > 0 ? (x.water / x.dose).toFixed(1) : '—';
        const isConfirming = state.pendingDeleteId === x.id;
        const starsHtml = [1, 2, 3, 4, 5]
          .map((n) => `<i data-lucide="star" class="w-3.5 h-3.5 ${n <= (x.rating || 0) ? 'fill-amber-400 text-amber-500' : 'text-warmborder'}"></i>`)
          .join('');
        return `
          <article class="bg-white rounded-2xl p-5 border border-warmborder shadow-sm space-y-3">
            <div class="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
              <div class="space-y-1">
                <div class="flex flex-wrap items-center gap-2">
                  <span class="text-xs font-medium text-mocha tabular-nums">${x.date || ''}</span>
                  <span class="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-linen text-sienna border border-warmborder">${x.roast}</span>
                  <span class="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-oat text-mocha border border-warmborder">${x.process}</span>
                </div>
                <h3 class="font-bold text-base text-espresso">${x.bean}</h3>
              </div>
              <div class="flex items-center gap-1">${starsHtml}</div>
            </div>

            <div class="grid grid-cols-2 sm:grid-cols-5 gap-2 text-xs">
              <div class="rounded-xl bg-oat px-3 py-2 border border-warmborder/70">
                <span class="text-mocha block text-[10px]">濾杯</span>
                <strong class="text-espresso truncate block">${x.dripper || '—'}</strong>
              </div>
              <div class="rounded-xl bg-oat px-3 py-2 border border-warmborder/70">
                <span class="text-mocha block text-[10px]">磨豆機與刻度</span>
                <strong class="text-espresso truncate block">${x.grinder || '—'}</strong>
              </div>
              <div class="rounded-xl bg-oat px-3 py-2 border border-warmborder/70">
                <span class="text-mocha block text-[10px]">粉量 / 水量</span>
                <strong class="text-espresso">${x.dose}g / ${x.water}ml (1:${ratio})</strong>
              </div>
              <div class="rounded-xl bg-oat px-3 py-2 border border-warmborder/70">
                <span class="text-mocha block text-[10px]">水溫</span>
                <strong class="text-espresso">${x.temp}°C</strong>
              </div>
              <div class="rounded-xl bg-oat px-3 py-2 border border-warmborder/70">
                <span class="text-mocha block text-[10px]">總時間</span>
                <strong class="text-espresso tabular-nums">${x.time || '—'}</strong>
              </div>
            </div>

            ${(x.flavors && x.flavors.length) ? `
              <div class="flex flex-wrap gap-1.5">
                ${x.flavors.map((fl) => `<span class="text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-linen text-sienna border border-warmborder">${fl}</span>`).join('')}
              </div>` : ''}

            ${x.notes ? `<p class="text-xs sm:text-sm text-mocha leading-relaxed bg-oat/50 p-3 rounded-xl border border-warmborder/60 whitespace-pre-line">${x.notes}</p>` : ''}

            <div class="flex items-center justify-end gap-2 pt-2 border-t border-warmborder/70">
              <button type="button" data-edit-log="${x.id}" class="btn-edit-log px-3 py-1.5 rounded-lg bg-linen hover:bg-warmborder text-espresso text-xs font-semibold transition inline-flex items-center gap-1">
                <i data-lucide="pencil" class="w-3.5 h-3.5"></i><span>編輯</span>
              </button>
              ${isConfirming ? `
                <button type="button" data-confirm-del="${x.id}" class="btn-confirm-del px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold transition">確認刪除？</button>
                <button type="button" class="btn-cancel-del px-3 py-1.5 rounded-lg bg-linen text-mocha text-xs font-semibold transition">取消</button>
              ` : `
                <button type="button" data-del-log="${x.id}" class="btn-del-log px-3 py-1.5 rounded-lg bg-white hover:bg-rose-50 text-rose-700 border border-warmborder text-xs font-semibold transition inline-flex items-center gap-1">
                  <i data-lucide="trash-2" class="w-3.5 h-3.5"></i><span>刪除</span>
                </button>
              `}
            </div>
          </article>`;
      }).join('');

      document.querySelectorAll('.btn-edit-log').forEach((b) => b.addEventListener('click', () => editLog(b.dataset.editLog)));
      document.querySelectorAll('.btn-del-log').forEach((b) => b.addEventListener('click', () => {
        state.pendingDeleteId = b.dataset.delLog;
        renderLogs();
      }));
      document.querySelectorAll('.btn-cancel-del').forEach((b) => b.addEventListener('click', () => {
        state.pendingDeleteId = null;
        renderLogs();
      }));
      document.querySelectorAll('.btn-confirm-del').forEach((b) => b.addEventListener('click', () => {
        const id = b.dataset.confirmDel;
        state.logs = state.logs.filter((x) => x.id !== id);
        state.pendingDeleteId = null;
        saveLogs();
        renderLogs();
        showToast('已刪除該筆沖煮紀錄', 'trash-2');
      }));
      refreshIcons();
    }
