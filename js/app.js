    /* =========================================================================
       EVENT LISTENERS & INITIALIZATION
    ========================================================================= */
    function initEvents() {
      // Global Search Modal
      document.getElementById('btn-open-search').addEventListener('click', openSearchModal);
      document.getElementById('search-close').addEventListener('click', closeSearchModal);
      document.getElementById('global-search-input').addEventListener('input', (e) => {
        renderSearchResults(e.target.value);
      });
      document.getElementById('search-modal').addEventListener('click', (e) => {
        if (e.target.id === 'search-modal') closeSearchModal();
      });

      // Main Tabs
      document.querySelectorAll('.tab-btn').forEach((btn) => {
        btn.addEventListener('click', () => switchTab(btn.dataset.tab));
      });

      // Pour-over controls
      document.getElementById('dose-minus').addEventListener('click', () => {
        if (state.dose > 10) {
          state.dose -= 1;
          renderPourOver();
        }
      });
      document.getElementById('dose-plus').addEventListener('click', () => {
        if (state.dose < 30) {
          state.dose += 1;
          renderPourOver();
        }
      });
      document.getElementById('dose-slider').addEventListener('input', (e) => {
        state.dose = parseInt(e.target.value, 10);
        renderPourOver();
      });
      document.getElementById('ratio-slider').addEventListener('input', (e) => {
        state.ratio = parseFloat(e.target.value);
        renderPourOver();
      });
      document.getElementById('temp-slider').addEventListener('input', (e) => {
        state.temp = parseInt(e.target.value, 10);
        renderPourOver();
      });

      document.getElementById('sound-toggle').addEventListener('click', () => {
        state.soundOn = !state.soundOn;
        document.getElementById('sound-icon').innerHTML = state.soundOn
          ? '<i data-lucide="volume-2" class="w-3.5 h-3.5"></i>'
          : '<i data-lucide="volume-x" class="w-3.5 h-3.5"></i>';
        document.getElementById('sound-label').textContent = state.soundOn ? '提示音：開' : '提示音：關';
        refreshIcons();
      });
      document.getElementById('btn-start-pause').addEventListener('click', startPauseTimer);
      document.getElementById('btn-reset').addEventListener('click', resetTimer);
      document.getElementById('btn-next').addEventListener('click', jumpNextStep);

      // Pour-over guide sub-tabs
      document.querySelectorAll('.po-guide-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          state.poGuideSub = btn.dataset.poGuide;
          renderPoGuide();
        });
      });

      // Send current pour-over params to Log
      document.getElementById('btn-send-to-log').addEventListener('click', () => {
        const { recipe, totalWater, totalDuration } = computePourData();
        resetLogForm();
        document.getElementById('f-dose').value = state.dose;
        document.getElementById('f-water').value = totalWater;
        document.getElementById('f-temp').value = state.temp;
        document.getElementById('f-time').value = formatClock(state.elapsed > 0 ? state.elapsed : totalDuration);
        document.getElementById('f-notes').value = `使用「${recipe.name}」配方沖煮（建議研磨：${recipe.grind}）。\n`;
        switchTab('logs');
        toggleLogForm(true);
        showToast('已將手沖參數帶入沖煮日誌！', 'notebook-pen');
      });

      // Log Form Controls
      document.getElementById('btn-toggle-log-form').addEventListener('click', () => {
        if (!state.formOpen && !document.getElementById('log-edit-id').value) {
          resetLogForm();
        }
        toggleLogForm();
      });
      document.getElementById('btn-cancel-log').addEventListener('click', () => toggleLogForm(false));
      document.getElementById('btn-reset-log-form').addEventListener('click', resetLogForm);

      document.getElementById('log-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const editId = document.getElementById('log-edit-id').value;
        const entry = {
          id: editId || `log-${Date.now()}`,
          date: document.getElementById('f-date').value,
          bean: document.getElementById('f-bean').value.trim(),
          roast: document.getElementById('f-roast').value,
          process: document.getElementById('f-process').value,
          dripper: document.getElementById('f-dripper').value,
          grinder: document.getElementById('f-grinder').value.trim(),
          dose: parseFloat(document.getElementById('f-dose').value) || 15,
          water: parseFloat(document.getElementById('f-water').value) || 225,
          temp: parseFloat(document.getElementById('f-temp').value) || 91,
          time: document.getElementById('f-time').value.trim(),
          rating: state.formRating,
          flavors: [...state.formFlavors],
          notes: document.getElementById('f-notes').value.trim(),
        };
        if (editId) {
          state.logs = state.logs.map((x) => (x.id === editId ? entry : x));
          showToast('已更新沖煮紀錄', 'check-circle-2');
        } else {
          state.logs.unshift(entry);
          showToast('已新增一筆沖煮紀錄', 'check-circle-2');
        }
        saveLogs();
        resetLogForm();
        toggleLogForm(false);
        renderLogs();
      });

      // Log search & filters
      document.getElementById('log-search').addEventListener('input', renderLogs);
      document.getElementById('log-filter-roast').addEventListener('change', renderLogs);
      document.getElementById('log-filter-rating').addEventListener('change', renderLogs);

      // Export JSON
      document.getElementById('btn-export-json').addEventListener('click', () => {
        const blob = new Blob([JSON.stringify(state.logs, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `coffee-lab-logs-${localDateString()}.json`;
        a.click();
        URL.revokeObjectURL(url);
        showToast('已下載沖煮日誌 JSON 備份檔', 'download');
      });

      // Import JSON
      document.getElementById('input-import-json').addEventListener('change', (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = (ev) => {
          try {
            openImportModal(normalizeImport(JSON.parse(ev.target.result)));
          } catch (err) {
            showToast('匯入失敗，請確認為正確的 JSON 備份檔', 'alert-triangle');
          }
          e.target.value = '';
        };
        reader.readAsText(file);
      });

      document.getElementById('im-merge').addEventListener('click', () => applyImport('merge'));
      document.getElementById('im-overwrite').addEventListener('click', () => applyImport('overwrite'));
      document.getElementById('im-cancel').addEventListener('click', closeImportModal);
      document.getElementById('import-modal').addEventListener('click', (e) => {
        if (e.target.id === 'import-modal') closeImportModal();
      });

      document.getElementById('btn-sources').addEventListener('click', openSourcesModal);
      document.getElementById('sm-close').addEventListener('click', closeSourcesModal);
      document.getElementById('sources-modal').addEventListener('click', (e) => {
        if (e.target.id === 'sources-modal') closeSourcesModal();
      });

      // Beans sub-tabs & Reset Map View
      document.querySelectorAll('.beans-sub-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          state.beansSub = btn.dataset.beansSub;
          renderBeans();
        });
      });
      document.getElementById('btn-reset-map').addEventListener('click', () => {
        if (coffeeMap) {
          coffeeMap.closePopup();
          coffeeMap.flyTo([12, 30], 2, { duration: 0.8 });
        }
      });

      // Roasting tech sub-tabs
      document.querySelectorAll('.roast-tech-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          state.roastTechSub = btn.dataset.roastTech;
          renderRoasting();
        });
      });

      // Espresso sliders & presets
      document.getElementById('esp-dose-slider').addEventListener('input', (e) => {
        state.espDose = parseFloat(e.target.value);
        renderEspresso();
      });
      document.getElementById('esp-ratio-slider').addEventListener('input', (e) => {
        state.espRatio = parseFloat(e.target.value);
        renderEspresso();
      });
      document.querySelectorAll('.esp-preset-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          state.espRatio = parseFloat(btn.dataset.espRatio);
          renderEspresso();
        });
      });

      // Drink Modal close events
      document.getElementById('dm-close').addEventListener('click', closeDrinkModal);
      document.getElementById('drink-modal').addEventListener('click', (e) => {
        if (e.target.id === 'drink-modal') closeDrinkModal();
      });
      document.addEventListener('keydown', (e) => {
        if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
          e.preventDefault();
          const isOpen = !document.getElementById('search-modal').classList.contains('hidden');
          if (isOpen) closeSearchModal();
          else openSearchModal();
          return;
        }
        if (e.key === 'Escape') {
          closeDrinkModal();
          closeSearchModal();
          closeImportModal();
          closeSourcesModal();
          closeGlossaryModal();
          hideGlossPop();
        }
      });
    }

    // Boot Application
    window.addEventListener('DOMContentLoaded', () => {
      loadLogs();
      resetLogForm();
      initEvents();
      switchTab('pourover');
      renderPourOver();
      renderPoGuide();
      renderLogs();
      renderGear();
      renderBeans();
      renderRoasting();
      renderEspresso();
      renderCupping();
      initNovice();
      initGlossary();
      refreshIcons();
    });

    // Extra safety pass once all external CDN scripts finish loading
    window.addEventListener('load', refreshIcons);
