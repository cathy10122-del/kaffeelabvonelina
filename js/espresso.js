    /* =========================================================================
       TAB 6: ESPRESSO (CALCULATOR, DIAGNOSIS, 19 DRINKS + DETAIL MODAL)
    ========================================================================= */
    function getDrinkCupType(drinkId) {
      if (['espresso', 'ristretto', 'lungo', 'romano', 'macchiato'].includes(drinkId)) return 'demitasse';
      if (['piccolo', 'cortado', 'dirty', 'bombon'].includes(drinkId)) return 'glass';
      if (['sicilian', 'lemon-sparkling'].includes(drinkId)) return 'iced';
      if (drinkId === 'affogato') return 'dessert';
      return 'mug';
    }

    function renderDrinkCupSVG(d, suffix = 'card') {
      const type = getDrinkCupType(d.id);
      const clipId = `cup-clip-${d.id}-${suffix}`;
      const isDarkBg = (hex) => ['#3E2417', '#2C160C', '#5C3723', '#78350F'].includes(hex);

      // Define cup geometry & liquid inner bounds per vessel type
      const specs = {
        mug: {
          bodyPath: 'M 23 26 L 89 26 L 84 74 Q 82 89 56 89 Q 30 89 28 74 Z',
          topY: 28,
          bottomY: 89,
          centerX: 56,
          fillScale: 1,
          hasSteam: true,
        },
        demitasse: {
          bodyPath: 'M 30 38 L 82 38 L 78 74 Q 76 87 56 87 Q 36 87 34 74 Z',
          topY: 40,
          bottomY: 87,
          centerX: 56,
          fillScale: 1.75,
          hasSteam: true,
        },
        glass: {
          bodyPath: 'M 28 22 L 92 22 L 84 84 Q 83 92 60 92 Q 37 92 36 84 Z',
          topY: 24,
          bottomY: 88,
          centerX: 60,
          fillScale: 1.05,
          hasSteam: false,
        },
        iced: {
          bodyPath: 'M 33 20 L 87 20 L 82 90 Q 81 96 60 96 Q 39 96 38 90 Z',
          topY: 22,
          bottomY: 92,
          centerX: 60,
          fillScale: 1.02,
          hasSteam: false,
        },
        dessert: {
          bodyPath: 'M 22 25 L 98 25 Q 95 68 60 72 Q 25 68 22 25 Z',
          topY: 27,
          bottomY: 72,
          centerX: 60,
          fillScale: 1.05,
          hasSteam: false,
        },
      };

      const sp = specs[type];
      const innerH = sp.bottomY - sp.topY;

      // Stack drink layers bottom-up inside the cup clipPath
      let curY = sp.bottomY;
      const reversedLayers = [...d.layers].reverse();
      const rawTotal = reversedLayers.reduce((sum, l) => sum + l.h, 0);
      const effectiveScale = rawTotal * sp.fillScale > 94 ? 94 / rawTotal : sp.fillScale;

      const layersSvg = reversedLayers
        .map((l) => {
          const hPx = (l.h * effectiveScale / 100) * innerH;
          const yTop = curY - hPx;
          const textY = yTop + hPx / 2 + 3;
          const showLabel = suffix === 'card' && hPx >= 11;
          const textColor = isDarkBg(l.bg) ? '#FAF7F2' : '#2C1E1A';
          curY = yTop;
          return `
            <rect x="16" y="${yTop.toFixed(1)}" width="88" height="${(hPx + 0.6).toFixed(1)}" fill="${l.bg}" />
            <line x1="18" y1="${yTop.toFixed(1)}" x2="102" y2="${yTop.toFixed(1)}" stroke="rgba(44,30,26,0.08)" stroke-width="0.7" />
            ${showLabel ? `<text x="${sp.centerX}" y="${textY.toFixed(1)}" text-anchor="middle" font-size="7.5" font-weight="700" fill="${textColor}">${l.label}</text>` : ''}
          `;
        })
        .join('');

      // Vessel-specific details (handles, saucers, ice cubes, straw, stem, steam)
      let backDecor = '';
      let frontDecor = '';

      if (sp.hasSteam) {
        const sy = type === 'demitasse' ? 12 : 0;
        backDecor += `
          <g stroke="#C67D43" stroke-width="1.6" stroke-linecap="round" fill="none" opacity="0.45">
            <path d="M 46 ${18 + sy} Q 43 ${13 + sy} 46 ${8 + sy}" />
            <path d="M 56 ${16 + sy} Q 59 ${11 + sy} 56 ${6 + sy}" />
            <path d="M 66 ${18 + sy} Q 63 ${13 + sy} 66 ${8 + sy}" />
          </g>`;
      }

      if (type === 'mug') {
        backDecor += `
          <path d="M 88 35 C 107 35, 107 69, 85 69" fill="none" stroke="#2C1E1A" stroke-width="5.5" stroke-linecap="round" />
          <path d="M 88 35 C 107 35, 107 69, 85 69" fill="none" stroke="#FAF7F2" stroke-width="2" stroke-linecap="round" />
          <ellipse cx="56" cy="94" rx="42" ry="6" fill="#EAE0D5" stroke="#2C1E1A" stroke-width="1.6" />
          <ellipse cx="56" cy="92.5" rx="28" ry="3" fill="#FAF7F2" opacity="0.8" />`;
        frontDecor += `
          <path d="M 31 32 Q 32 62 38 78" fill="none" stroke="#FFFFFF" stroke-width="2.4" stroke-linecap="round" opacity="0.45" />`;
      } else if (type === 'demitasse') {
        backDecor += `
          <path d="M 81 46 C 98 46, 98 71, 79 71" fill="none" stroke="#2C1E1A" stroke-width="5" stroke-linecap="round" />
          <path d="M 81 46 C 98 46, 98 71, 79 71" fill="none" stroke="#FAF7F2" stroke-width="1.8" stroke-linecap="round" />
          <ellipse cx="56" cy="92" rx="35" ry="5.5" fill="#EAE0D5" stroke="#2C1E1A" stroke-width="1.6" />
          <ellipse cx="56" cy="90.8" rx="22" ry="2.6" fill="#FAF7F2" opacity="0.8" />`;
        frontDecor += `
          <path d="M 37 44 Q 38 64 42 77" fill="none" stroke="#FFFFFF" stroke-width="2.2" stroke-linecap="round" opacity="0.45" />`;
      } else if (type === 'glass') {
        backDecor += `<ellipse cx="60" cy="97" rx="30" ry="4" fill="#EAE0D5" opacity="0.85" />`;
        frontDecor += `
          <path d="M 36 86 Q 60 93 84 86 L 83 90 Q 60 96 37 90 Z" fill="#FFFFFF" opacity="0.55" />
          <line x1="36" y1="28" x2="41" y2="82" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round" opacity="0.5" />
          <line x1="43" y1="28" x2="46" y2="76" stroke="#FFFFFF" stroke-width="1.2" stroke-linecap="round" opacity="0.35" />`;
      } else if (type === 'iced') {
        backDecor += `
          <line x1="74" y1="5" x2="64" y2="48" stroke="#C67D43" stroke-width="3.2" stroke-linecap="round" />
          <ellipse cx="60" cy="100" rx="28" ry="4" fill="#EAE0D5" opacity="0.85" />`;
        frontDecor += `
          <rect x="43" y="34" width="11" height="11" rx="2.5" transform="rotate(-10 48 39)" fill="#FFFFFF" fill-opacity="0.42" stroke="#FFFFFF" stroke-width="1" />
          <rect x="61" y="39" width="11" height="11" rx="2.5" transform="rotate(14 66 44)" fill="#FFFFFF" fill-opacity="0.42" stroke="#FFFFFF" stroke-width="1" />
          <line x1="40" y1="26" x2="43" y2="86" stroke="#FFFFFF" stroke-width="2.6" stroke-linecap="round" opacity="0.45" />`;
      } else if (type === 'dessert') {
        backDecor += `
          <ellipse cx="60" cy="98" rx="28" ry="4" fill="#EAE0D5" opacity="0.85" />
          <path d="M 55 71 L 65 71 L 67 90 L 82 95 L 38 95 L 53 90 Z" fill="#FAF7F2" stroke="#2C1E1A" stroke-width="1.8" stroke-linejoin="round" />`;
        frontDecor += `
          <path d="M 30 32 Q 33 54 46 64" fill="none" stroke="#FFFFFF" stroke-width="2.5" stroke-linecap="round" opacity="0.5" />`;
      }

      const sizeClass = suffix === 'modal' ? 'w-20 h-20' : 'w-28 h-28';
      return `
        <svg viewBox="0 0 120 106" class="${sizeClass} drop-shadow-sm flex-shrink-0 select-none" aria-hidden="true">
          <defs>
            <clipPath id="${clipId}">
              <path d="${sp.bodyPath}" />
            </clipPath>
          </defs>
          ${backDecor}
          <path d="${sp.bodyPath}" fill="#FFFFFF" />
          <g clip-path="url(#${clipId})">
            ${layersSvg}
            ${frontDecor}
          </g>
          <path d="${sp.bodyPath}" fill="none" stroke="#2C1E1A" stroke-width="2" stroke-linejoin="round" />
        </svg>`;
    }

    function renderEspresso() {
      const yieldVal = Math.round(state.espDose * state.espRatio);
      document.getElementById('esp-dose-val').textContent = `${state.espDose}g`;
      document.getElementById('esp-dose-slider').value = state.espDose;
      document.getElementById('esp-ratio-val').textContent = `1 : ${state.espRatio.toFixed(1)}`;
      document.getElementById('esp-ratio-slider').value = state.espRatio;
      document.getElementById('esp-yield-val').textContent = `${yieldVal}g`;

      let styleTag = '標準義式 Normale';
      let timeText = '25–30 秒';
      let noteText = '最均衡的黃金萃取比例，酸甜苦醇協調，單喝或加奶都適合。';
      if (state.espRatio < 1.75) {
        styleTag = '短萃 Ristretto';
        timeText = '24–28 秒';
        noteText = '僅取前段精華，口感如糖漿般濃稠甜美、苦味極低，是澳白與 Dirty 的首選基底。';
      } else if (state.espRatio > 2.45) {
        styleTag = '長萃 Lungo';
        timeText = '28–35 秒';
        noteText = '口感輕盈清爽、香氣延展佳，特別適合淺焙單品豆（SOE）展現花果層次。';
      }
      document.getElementById('esp-style-tag').textContent = styleTag;
      document.getElementById('esp-time-val').textContent = timeText;
      document.getElementById('esp-flavor-note').textContent = noteText;

      document.querySelectorAll('.esp-preset-btn').forEach((btn) => {
        const val = parseFloat(btn.dataset.espRatio);
        const active = Math.abs(val - state.espRatio) < 0.05;
        btn.className = `esp-preset-btn px-3 py-1.5 rounded-xl text-xs font-semibold border transition ${
          active ? 'bg-espresso text-oat border-espresso' : 'bg-oat text-mocha border-warmborder hover:border-caramel'
        }`;
      });

      // Troubleshooter
      document.getElementById('troubleshooter-btns').innerHTML = TROUBLESHOOT_DATA.map((t) => {
        const active = t.id === state.troubleId;
        return `
          <button type="button" data-trouble="${t.id}" class="trouble-btn text-left p-3 rounded-xl border text-xs font-semibold transition ${
            active ? 'bg-espresso text-oat border-espresso shadow-sm' : 'bg-oat/70 text-espresso border-warmborder hover:bg-linen'
          }">${t.label}</button>`;
      }).join('');

      document.querySelectorAll('.trouble-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          state.troubleId = btn.dataset.trouble;
          renderEspresso();
        });
      });

      const tr = TROUBLESHOOT_DATA.find((t) => t.id === state.troubleId) || TROUBLESHOOT_DATA[0];
      document.getElementById('troubleshooter-result').innerHTML = `
        <div class="space-y-3">
          <div class="flex flex-wrap items-center gap-2">
            <span class="text-xs font-bold px-2.5 py-0.5 rounded-full bg-espresso text-oat">${tr.badge}</span>
            <h3 class="font-bold text-base text-espresso">${tr.label}</h3>
          </div>
          <p class="text-xs sm:text-sm text-mocha"><strong>常見現象：</strong>${tr.symptom}</p>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
            <div class="bg-white rounded-xl p-3.5 border border-warmborder space-y-1.5">
              <div class="font-bold text-sienna flex items-center gap-1.5"><i data-lucide="search" class="w-3.5 h-3.5"></i><span>可能原因</span></div>
              <ul class="text-mocha space-y-1 list-disc list-inside">${tr.causes.map((c) => `<li>${c}</li>`).join('')}</ul>
            </div>
            <div class="bg-white rounded-xl p-3.5 border border-warmborder space-y-1.5">
              <div class="font-bold text-emerald-700 flex items-center gap-1.5"><i data-lucide="wrench" class="w-3.5 h-3.5"></i><span>逐步調整建議</span></div>
              <ul class="text-mocha space-y-1 list-disc list-inside">${tr.fixes.map((f) => `<li>${f}</li>`).join('')}</ul>
            </div>
          </div>
        </div>`;

      // Drink Category Filters
      document.getElementById('drink-cat-filters').innerHTML = DRINK_CATEGORIES.map((c) => {
        const active = c.id === state.drinkCat;
        return `
          <button type="button" data-dcat="${c.id}" class="dcat-btn px-3 py-1 rounded-lg text-xs font-semibold border transition ${
            active ? 'bg-espresso text-oat border-espresso' : 'bg-oat text-mocha border-warmborder hover:border-caramel'
          }">${c.label}</button>`;
      }).join('');

      document.querySelectorAll('.dcat-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          state.drinkCat = btn.dataset.dcat;
          renderEspresso();
        });
      });

      // Drinks Gallery
      const shownDrinks = state.drinkCat === 'all' ? DRINKS : DRINKS.filter((d) => d.cat === state.drinkCat);
      document.getElementById('drinks-grid').innerHTML = shownDrinks.map((d) => `
        <button type="button" data-drink-id="${d.id}" class="drink-card text-left bg-oat/70 hover:bg-linen rounded-2xl p-4 border border-warmborder hover:border-caramel transition-all flex flex-col justify-between space-y-2.5 group">
          <div class="w-full flex flex-col items-center pt-1 group-hover:-translate-y-0.5 transition-transform duration-200">
            ${renderDrinkCupSVG(d, 'card')}
          </div>
          <div class="space-y-1">
            <div class="flex items-center justify-between gap-1">
              <div class="font-bold text-sm text-espresso group-hover:text-sienna transition truncate">${d.name}</div>
              <span class="text-[10px] text-caramel font-semibold flex-shrink-0">看作法 →</span>
            </div>
            <div class="text-[11px] text-mocha truncate">${d.en}</div>
            <div class="text-[10px] text-sienna font-medium pt-0.5 truncate">${d.ratio}</div>
          </div>
        </button>`).join('');

      document.querySelectorAll('.drink-card').forEach((card) => {
        card.addEventListener('click', () => openDrinkModal(card.dataset.drinkId));
      });
      refreshIcons();
    }

    function openDrinkModal(drinkId) {
      const d = DRINKS.find((x) => x.id === drinkId);
      if (!d) return;
      document.getElementById('dm-title').textContent = d.name;
      document.getElementById('dm-en').textContent = d.en;
      document.getElementById('dm-ratio').textContent = `常見比例：${d.ratio}`;

      document.getElementById('dm-body').innerHTML = `
        <div class="flex items-center gap-4 bg-oat p-4 rounded-2xl border border-warmborder">
          ${renderDrinkCupSVG(d, 'modal')}
          <div class="space-y-1 text-xs">
            <div class="font-bold text-sienna flex items-center gap-1.5"><i data-lucide="cup-soda" class="w-3.5 h-3.5"></i><span>建議杯量與溫度</span></div>
            <div class="text-sm font-bold text-espresso">${d.sizeTemp}</div>
            <div class="text-mocha">比例參考：${d.ratio}</div>
          </div>
        </div>

        <div class="space-y-2">
          <h4 class="font-bold text-sm text-espresso flex items-center gap-1.5"><i data-lucide="clipboard-list" class="w-4 h-4 text-caramel"></i><span>咖啡師實戰作法步驟</span></h4>
          <ol class="space-y-2 text-xs sm:text-sm text-mocha">
            ${d.steps
              .map(
                (st, i) => `
              <li class="flex items-start gap-2.5 bg-linen/50 p-3 rounded-xl border border-warmborder/70">
                <span class="w-5 h-5 rounded-full bg-espresso text-oat text-[11px] font-bold flex items-center justify-center flex-shrink-0 mt-0.5">${i + 1}</span>
                <span class="leading-relaxed">${st}</span>
              </li>`
              )
              .join('')}
          </ol>
        </div>

        <div class="rounded-2xl bg-linen p-4 border border-warmborder space-y-2 text-xs sm:text-sm">
          <h4 class="font-bold text-espresso flex items-center gap-1.5"><i data-lucide="sprout" class="w-4 h-4 text-caramel"></i><span>建議搭配豆子類別</span></h4>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
            <div class="bg-white p-2.5 rounded-xl border border-warmborder/80">
              <span class="text-mocha block">推薦焙度</span>
              <strong class="text-sienna">${d.bean.roast}</strong>
            </div>
            <div class="bg-white p-2.5 rounded-xl border border-warmborder/80">
              <span class="text-mocha block">推薦產區 / 配方方向</span>
              <strong class="text-espresso">${d.bean.origin}</strong>
            </div>
          </div>
          <p class="text-xs text-mocha leading-relaxed pt-1"><strong>選豆理由：</strong>${d.bean.reason}</p>
        </div>

        <div class="rounded-xl bg-amber-50/80 p-3.5 border border-amber-200 text-xs text-amber-950 leading-relaxed flex items-start gap-2">
          <i data-lucide="lightbulb" class="w-4 h-4 text-amber-700 flex-shrink-0 mt-0.5"></i><span><strong>咖啡師小秘訣：</strong>${d.tip}</span>
        </div>
        <p class="text-[11px] text-mocha/80 leading-relaxed">比例、杯量與步驟是常見做法，各咖啡店的定義不一，請當成參考值；推薦焙度與產區是經驗建議。詳見頁尾「資料來源與使用說明」。</p>`;

      refreshIcons();
      const modal = document.getElementById('drink-modal');
      modal.classList.remove('hidden');
      modal.classList.add('flex');
    }

    function closeDrinkModal() {
      const modal = document.getElementById('drink-modal');
      modal.classList.add('hidden');
      modal.classList.remove('flex');
    }
