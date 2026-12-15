    /* =========================================================================
       TAB 5: ROASTING SCIENCE
    ========================================================================= */
    function renderRoasting() {
      const r = ROAST_LEVELS[state.roastIdx] || ROAST_LEVELS[1];

      document.getElementById('roast-buttons').innerHTML = ROAST_LEVELS.map((lv, idx) => {
        const active = idx === state.roastIdx;
        return `
          <button type="button" data-roast-idx="${idx}" class="roast-lv-btn p-2.5 rounded-xl border transition-all flex flex-col items-center gap-1.5 ${
            active ? 'bg-espresso text-oat border-espresso shadow-sm' : 'bg-oat text-espresso border-warmborder hover:bg-linen'
          }">
            <span class="w-6 h-6 rounded-full border-2 border-white shadow-sm" style="background:${lv.color}"></span>
            <span class="text-[11px] sm:text-xs font-bold leading-tight text-center">${lv.name}</span>
          </button>`;
      }).join('');

      document.querySelectorAll('.roast-lv-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          state.roastIdx = parseInt(btn.dataset.roastIdx, 10);
          renderRoasting();
        });
      });

      const barRow = (label, val) => `
        <div class="flex items-center gap-2 text-xs">
          <span class="w-12 text-mocha">${label}</span>
          <div class="flex-1 h-2.5 rounded-full bg-linen overflow-hidden">
            <div class="h-full rounded-full transition-all duration-300" style="width:${val}%;background:${r.color}"></div>
          </div>
          <span class="w-8 text-right font-bold text-espresso tabular-nums">${val}</span>
        </div>`;

      document.getElementById('roast-detail').innerHTML = `
        <div class="md:col-span-6 space-y-3">
          <div class="flex items-center gap-3">
            <div class="w-12 h-12 rounded-2xl border-2 border-warmborder shadow-inner flex-shrink-0" style="background:${r.color}"></div>
            <div>
              <h3 class="font-bold text-lg text-espresso">${r.name} <span class="text-xs font-normal text-mocha">(${r.en})</span></h3>
              <div class="text-xs font-semibold text-sienna">${r.crack}</div>
            </div>
          </div>
          <p class="text-xs sm:text-sm text-mocha leading-relaxed">${r.desc}</p>
          <div class="grid grid-cols-2 gap-2.5 text-xs">
            <div class="rounded-xl bg-oat p-3 border border-warmborder">
              <span class="text-mocha block">下豆豆溫（參考範圍）</span>
              <strong class="text-espresso text-sm">${r.temp}</strong>
            </div>
            <div class="rounded-xl bg-oat p-3 border border-warmborder">
              <span class="text-mocha block">手沖水溫（經驗建議）</span>
              <strong class="text-sienna text-sm">${r.waterTemp}</strong>
            </div>
          </div>
          <p class="text-[11px] text-mocha leading-relaxed">豆溫會因烘豆機與探針位置相差約 20°C，各家對烘焙度的分級也不一致。水溫是常見的經驗建議，不是 SCA 標準。右側長條圖是相對的示意分數，不是實驗室數據。</p>
        </div>
        <div class="md:col-span-6 flex flex-col justify-center space-y-2.5 bg-oat/50 p-4 rounded-2xl border border-warmborder/80">
          ${barRow('酸度', r.bars.acid)}
          ${barRow('甜感', r.bars.sweet)}
          ${barRow('醇厚度', r.bars.body)}
          ${barRow('苦韻', r.bars.bitter)}
        </div>`;

      document.getElementById('roast-spectrum-strip').innerHTML = `
        <div class="text-[11px] font-semibold text-mocha mb-2">五段焙度對照光譜（淺焙 → 深焙：水溫遞減、酸度轉甜感與醇厚）</div>
        <div class="grid grid-cols-5 gap-1.5 text-[10px] sm:text-xs">
          ${ROAST_LEVELS.map((lv, i) => `
            <div class="rounded-xl p-2.5 border ${i === state.roastIdx ? 'border-espresso bg-linen shadow-sm' : 'border-warmborder/80 bg-oat/50'}">
              <div class="font-bold text-espresso truncate">${lv.name}</div>
              <div class="text-sienna font-semibold mt-0.5">${lv.waterTemp}</div>
            </div>`).join('')}
        </div>`;

      // SVG Milestones
      document.getElementById('roast-milestones-layer').innerHTML = ROAST_MILESTONES.map((m) => {
        const active = m.id === state.milestoneIdx;
        return `
          <g class="roast-dot cursor-pointer" data-mid="${m.id}">
            <circle cx="${m.x}" cy="${m.y}" r="${active ? 12 : 8}" fill="${active ? '#2C1E1A' : '#FFFFFF'}" stroke="#C67D43" stroke-width="${active ? 3.5 : 2.5}" />
            <text x="${m.x}" y="${m.y + 4}" text-anchor="middle" font-size="10" font-weight="700" fill="${active ? '#FAF7F2' : '#2C1E1A'}">${m.id + 1}</text>
          </g>`;
      }).join('');

      document.querySelectorAll('.roast-dot').forEach((g) => {
        g.addEventListener('click', () => {
          state.milestoneIdx = parseInt(g.dataset.mid, 10);
          renderRoasting();
        });
      });

      const ms = ROAST_MILESTONES[state.milestoneIdx] || ROAST_MILESTONES[4];
      document.getElementById('milestone-card').innerHTML = `
        <div class="flex flex-wrap items-center justify-between gap-2 mb-1.5">
          <div class="flex items-center gap-2">
            <span class="text-xs font-bold px-2.5 py-0.5 rounded-full bg-espresso text-oat">${ms.phase}</span>
            <h3 class="font-bold text-base text-espresso">${ms.name}</h3>
          </div>
          <span class="text-xs font-semibold text-sienna tabular-nums">約 ${ms.time} · ${ms.temp}</span>
        </div>
        <p class="text-xs sm:text-sm text-mocha leading-relaxed">${ms.desc}</p>`;

      // Roasting Techniques Sub-tabs
      document.querySelectorAll('.roast-tech-btn').forEach((btn) => {
        const active = btn.dataset.roastTech === state.roastTechSub;
        btn.className = `roast-tech-btn flex-1 sm:flex-none px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
          active ? 'bg-espresso text-oat shadow-sm' : 'text-mocha hover:text-espresso'
        }`;
      });

      const techEl = document.getElementById('roast-tech-content');
      if (state.roastTechSub === 'machines') {
        techEl.innerHTML = `
          <div class="space-y-4 text-xs">
            <div class="rounded-xl bg-linen p-4 border border-warmborder">
              <strong class="text-espresso block mb-1.5">烘豆三大熱傳遞原理：</strong>
              <div class="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-mocha">
                <div><strong class="text-sienna">傳導熱 (Conduction)：</strong>生豆直接接觸高溫滾筒金屬壁，賦予焦糖化與醇厚度。</div>
                <div><strong class="text-sienna">對流熱 (Convection)：</strong>高溫熱風穿透豆層，加熱最均勻、能保留明亮花果與乾淨度。</div>
                <div><strong class="text-sienna">輻射熱 (Radiation)：</strong>熱源與高溫滾筒釋放紅外線穿透豆芯，幫助內外熟度一致。</div>
              </div>
            </div>
            <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3.5">
              <div class="rounded-xl bg-oat p-4 border border-warmborder space-y-1.5">
                <div class="font-bold text-sm text-espresso">直火式 (Direct Fire)</div>
                <p class="text-mocha leading-relaxed">滾筒打滿透氣孔，火焰直接接觸生豆。香氣奔放、口感厚實有張力，但控火難度高、容易豆表局部焦黑。</p>
              </div>
              <div class="rounded-xl bg-oat p-4 border border-warmborder space-y-1.5">
                <div class="font-bold text-sm text-espresso">半熱風式 (Half Hot-Air)</div>
                <p class="text-mocha leading-relaxed">目前精品咖啡界最主流！密閉滾筒加熱搭配後方抽風熱對流，兼顧乾淨度、甜感與醇厚度，穩定度最高。</p>
              </div>
              <div class="rounded-xl bg-oat p-4 border border-warmborder space-y-1.5">
                <div class="font-bold text-sm text-espresso">全熱風式 (Fluid Bed)</div>
                <p class="text-mocha leading-relaxed">以強勁熱氣流讓咖啡豆懸浮翻滾，加熱極度均勻、脫銀皮徹底，風味最乾淨通透，適合展現淺焙花果香。</p>
              </div>
              <div class="rounded-xl bg-oat p-4 border border-warmborder space-y-1.5">
                <div class="font-bold text-sm text-espresso">遠紅外線 (Infrared)</div>
                <p class="text-mocha leading-relaxed">利用陶瓷板發射遠紅外線深入豆芯加熱，能大幅縮短烘焙時間並降低表面灼傷風險，甜感表現極佳。</p>
              </div>
            </div>
          </div>`;
      } else if (state.roastTechSub === 'metrics') {
        techEl.innerHTML = `
          <div class="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            <div class="rounded-xl bg-oat p-4 border border-warmborder space-y-2">
              <div class="font-bold text-sm text-espresso">RoR 升溫率 (Rate of Rise)</div>
              <p class="text-mocha leading-relaxed">指「每分鐘豆溫上升的度數（°C/min）」。理想精品曲線應呈現<strong>平穩遞減（Declining RoR）</strong>，避免一爆前突然停滯（Crash）或暴衝（Flick），才能確保甜感乾淨不雜亂。</p>
            </div>
            <div class="rounded-xl bg-oat p-4 border border-warmborder space-y-2">
              <div class="font-bold text-sm text-espresso">DTR 發展時間比 (Development Time Ratio)</div>
              <p class="text-mocha leading-relaxed">公式：<code>一爆到下豆時間 ÷ 總烘焙時間</code>。Scott Rao 常被引用的建議是 <strong>20%–25%</strong>，但也有不少烘豆師做得更低（部分淺焙低於 15%），沒有單一標準。另外，各家對「發展期」從哪裡開始算的定義不同，比較數字前要先確認。</p>
            </div>
            <div class="rounded-xl bg-oat p-4 border border-warmborder space-y-2">
              <div class="font-bold text-sm text-espresso">火力與風門的黃金協作</div>
              <p class="text-mocha leading-relaxed"><strong>火力</strong>決定熱能供給，<strong>風門</strong>決定排煙與對流強度。脫水期維持適中風門保溫；進入梅納與一爆後逐步加大風門排除銀皮與焦煙，避免產生煙燻雜味。</p>
            </div>
          </div>`;
      } else {
        techEl.innerHTML = `
          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 text-xs">
            <div class="rounded-xl bg-amber-50/70 p-4 border border-amber-200 space-y-1.5">
              <div class="font-bold text-sm text-amber-900 flex items-center gap-1.5"><i data-lucide="sprout" class="w-4 h-4"></i><span>夾生 / 發展不足 (Under)</span></div>
              <p class="text-mocha leading-relaxed">豆芯未熟透、表面顏色偏淺，喝起來有明顯青草、生花生、紙板與刺激尖酸感。</p>
            </div>
            <div class="rounded-xl bg-orange-50/70 p-4 border border-orange-200 space-y-1.5">
              <div class="font-bold text-sm text-orange-900 flex items-center gap-1.5"><i data-lucide="package" class="w-4 h-4"></i><span>烘烤味 / 悶熟 (Baked)</span></div>
              <p class="text-mocha leading-relaxed">中後段火力不足導致升溫率停滯過久，香氣喪失，喝起來平淡無趣像乾吐司或厚紙板。</p>
            </div>
            <div class="rounded-xl bg-rose-50/70 p-4 border border-rose-200 space-y-1.5">
              <div class="font-bold text-sm text-rose-900 flex items-center gap-1.5"><i data-lucide="flame" class="w-4 h-4"></i><span>豆表灼傷 (Scorching)</span></div>
              <p class="text-mocha leading-relaxed">入豆爐溫過高或轉速太慢，豆子平面貼著高溫滾筒烤焦出現黑斑，產生明顯煙燻焦苦味。</p>
            </div>
            <div class="rounded-xl bg-stone-100 p-4 border border-stone-300 space-y-1.5">
              <div class="font-bold text-sm text-espresso flex items-center gap-1.5"><i data-lucide="circle-dot" class="w-4 h-4"></i><span>豆尖焦黑 (Tipping)</span></div>
              <p class="text-mocha leading-relaxed">中後段火力過猛，熱量集中於豆子胚芽尖端造成局部碳化黑點，尾韻會出現尖銳苦澀感。</p>
            </div>
          </div>`;
      }
      refreshIcons();
    }
