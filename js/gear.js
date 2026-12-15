    /* =========================================================================
       TAB 3: GEAR (GRINDER CLICKS & DRIPPERS)
    ========================================================================= */
    function renderGear() {
      const activeMethod = GRIND_METHODS.find((m) => m.id === state.grinderMethod) || GRIND_METHODS[0];

      document.getElementById('grinder-method-filters').innerHTML = GRIND_METHODS.map((m) => {
        const active = m.id === state.grinderMethod;
        return `
          <button type="button" data-gmethod="${m.id}" class="gmethod-btn px-3 py-1.5 rounded-xl text-xs font-semibold border transition ${
            active ? 'bg-espresso text-oat border-espresso shadow-sm' : 'bg-oat text-mocha border-warmborder hover:border-caramel'
          }">${m.label}</button>`;
      }).join('');

      document.querySelectorAll('.gmethod-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          state.grinderMethod = btn.dataset.gmethod;
          renderGear();
        });
      });

      const hl = document.getElementById('coarseness-highlight');
      hl.style.left = `${activeMethod.left}%`;
      hl.style.width = `${activeMethod.width}%`;
      document.getElementById('coarseness-caption').textContent =
        activeMethod.id === 'all'
          ? '顯示全部研磨區間（200µm – 1200µm）'
          : `${activeMethod.label} 建議粒徑：${activeMethod.range}`;

      const cols = activeMethod.id === 'all' ? GRIND_METHODS.slice(1) : [activeMethod];

      document.getElementById('grinder-table-head').innerHTML = `
        <th class="py-2.5 pr-4 font-bold text-espresso">磨豆機型號</th>
        <th class="py-2.5 px-3 font-semibold">刻度單位</th>
        ${cols.map((c) => `<th class="py-2.5 px-3 font-bold text-sienna">${c.label}</th>`).join('')}`;

      document.getElementById('grinder-table-body').innerHTML = GRINDERS.map((g) => `
        <tr class="hover:bg-oat/60 transition">
          <td class="py-3 pr-4 font-bold text-espresso">${g.name}</td>
          <td class="py-3 px-3 text-xs text-mocha">${g.unit}</td>
          ${cols.map((c) => `<td class="py-3 px-3 font-semibold ${g[c.id] === '不建議' ? 'text-mocha/50' : 'text-espresso'}">${g[c.id]}</td>`).join('')}
        </tr>`).join('');

      document.getElementById('grinder-mobile-cards').innerHTML = GRINDERS.map((g) => `
        <div class="rounded-xl bg-oat/70 p-3.5 border border-warmborder space-y-2">
          <div>
            <div class="font-bold text-sm text-espresso">${g.name}</div>
            <div class="text-[11px] text-mocha">${g.unit}</div>
          </div>
          <div class="grid grid-cols-2 gap-2 text-xs">
            ${cols.map((c) => `
              <div class="bg-white rounded-lg px-2.5 py-1.5 border border-warmborder/70">
                <span class="text-[10px] text-mocha block">${c.label}</span>
                <strong class="${g[c.id] === '不建議' ? 'text-mocha/50' : 'text-sienna'}">${g[c.id]}</strong>
              </div>`).join('')}
          </div>
        </div>`).join('');

      document.getElementById('drippers-grid').innerHTML = DRIPPERS.map((d) => `
        <div class="bg-white rounded-2xl p-5 border border-warmborder shadow-sm flex flex-col justify-between space-y-3">
          <div class="space-y-2">
            <div class="flex items-start justify-between gap-2">
              <h3 class="font-bold text-base text-espresso">${d.name}</h3>
              <span class="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-linen text-sienna border border-warmborder flex-shrink-0">流速：${d.speed}</span>
            </div>
            <div class="text-xs text-mocha">${d.shape}</div>
            <div class="rounded-xl bg-oat p-3 border border-warmborder/70 space-y-1 text-xs">
              <div><strong class="text-espresso">風味表現：</strong><span class="text-mocha">${d.flavor}</span></div>
              <div><strong class="text-espresso">推薦焙度：</strong><span class="text-sienna font-medium">${d.roast}</span></div>
            </div>
          </div>
          <p class="text-xs text-mocha leading-relaxed pt-2 border-t border-warmborder/70 flex items-start gap-1.5">
            <i data-lucide="lightbulb" class="w-3.5 h-3.5 text-caramel flex-shrink-0 mt-0.5"></i><span>${d.tip}</span>
          </p>
        </div>`).join('');

      document.getElementById('other-methods-grid').innerHTML = OTHER_BREW_METHODS.map((m) => `
        <div class="rounded-xl bg-oat/70 p-4 border border-warmborder space-y-2 text-xs">
          <div class="font-bold text-sm text-espresso">${m.name}</div>
          <div class="space-y-1 text-mocha">
            <div><strong class="text-espresso">比例：</strong>${m.ratio}</div>
            <div><strong class="text-espresso">時間：</strong>${m.time}</div>
            <div><strong class="text-espresso">研磨：</strong>${m.grind}</div>
          </div>
          <p class="text-mocha leading-relaxed pt-1.5 border-t border-warmborder/70">${m.flavor}</p>
          <p class="text-sienna font-medium leading-relaxed">技巧：${m.tip}</p>
        </div>`).join('');
      refreshIcons();
    }
