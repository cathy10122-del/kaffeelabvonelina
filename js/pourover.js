    /* =========================================================================
       TAB 1: POUR-OVER TIMER & TECHNIQUE GUIDE
    ========================================================================= */
    function getActiveRecipe() {
      return RECIPES.find((r) => r.id === state.recipeId) || RECIPES[0];
    }

    function computePourData() {
      const recipe = getActiveRecipe();
      const totalWater = Math.round(state.dose * state.ratio);
      const iceWeight = recipe.isIced ? Math.round(totalWater * 0.4) : 0;
      const hotWater = totalWater - iceWeight;
      const rawSteps = recipe.buildSteps(hotWater);
      let acc = 0;
      const steps = rawSteps.map((s) => {
        acc += s.add;
        return { ...s, target: acc };
      });
      const totalDuration = steps[steps.length - 1].end;
      return { recipe, totalWater, iceWeight, hotWater, steps, totalDuration };
    }

    function renderPourOver() {
      const { recipe, totalWater, iceWeight, hotWater, totalDuration } = computePourData();

      document.getElementById('recipe-badge').textContent = recipe.tag;
      document.getElementById('recipe-presets').innerHTML = RECIPES.map((r) => {
        const active = r.id === state.recipeId;
        return `
          <button type="button" data-recipe="${r.id}" class="recipe-card text-left p-3 rounded-xl border transition-all ${
            active
              ? 'bg-espresso text-oat border-espresso shadow-sm'
              : 'bg-oat/60 hover:bg-linen text-espresso border-warmborder'
          }">
            <div class="font-bold text-sm leading-snug">${r.name}</div>
            <div class="text-[11px] mt-1 ${active ? 'text-oat/80' : 'text-mocha'} line-clamp-2">${r.desc}</div>
          </button>`;
      }).join('');

      document.querySelectorAll('.recipe-card').forEach((btn) => {
        btn.addEventListener('click', () => {
          state.recipeId = btn.dataset.recipe;
          const nextRec = getActiveRecipe();
          state.ratio = nextRec.defaultRatio;
          state.temp = nextRec.defaultTemp;
          resetTimer();
          renderPourOver();
        });
      });

      document.getElementById('dose-display').textContent = `${state.dose}g`;
      document.getElementById('dose-slider').value = state.dose;
      document.getElementById('ratio-display').textContent = `1 : ${state.ratio}`;
      document.getElementById('ratio-slider').value = state.ratio;
      document.getElementById('temp-display').textContent = `${state.temp}°C`;
      document.getElementById('temp-slider').value = state.temp;
      document.getElementById('rec-grind').textContent = recipe.grind;
      document.getElementById('total-duration-label').textContent = `總時間約 ${formatClock(totalDuration)}`;

      document.getElementById('water-summary').innerHTML = recipe.isIced
        ? `
          <div class="flex items-center justify-between">
            <span class="text-xs font-semibold text-mocha">總液重 (熱水 + 冰塊)</span>
            <span class="text-xl font-bold text-espresso">${totalWater}g</span>
          </div>
          <div class="grid grid-cols-2 gap-2 pt-2 border-t border-warmborder text-xs">
            <div class="bg-white/80 rounded-lg p-2 border border-warmborder/70">
              <span class="text-mocha block">下壺先放冰塊 (40%)</span>
              <strong class="text-sienna text-sm">${iceWeight}g</strong>
            </div>
            <div class="bg-white/80 rounded-lg p-2 border border-warmborder/70">
              <span class="text-mocha block">熱水注水總量 (60%)</span>
              <strong class="text-espresso text-sm">${hotWater}g</strong>
            </div>
          </div>`
        : `
          <div class="flex items-center justify-between">
            <span class="text-xs font-semibold text-mocha">目標總注水量</span>
            <span class="text-2xl font-bold text-espresso">${totalWater}ml</span>
          </div>
          <p class="text-[11px] text-mocha">預計最終出杯咖啡液約 ${Math.round(totalWater - state.dose * 2)}ml（咖啡粉約吸附 2 倍重量水分）</p>`;

      updateTimerUI();
    }

    function updateTimerUI() {
      const { steps, totalDuration } = computePourData();
      const clamped = Math.min(state.elapsed, totalDuration);
      let currentIdx = steps.findIndex((s) => clamped >= s.start && clamped < s.end);
      const isFinished = state.elapsed >= totalDuration;
      if (isFinished) currentIdx = steps.length - 1;
      if (currentIdx === -1) currentIdx = 0;

      const cur = steps[currentIdx];
      const progress = totalDuration > 0 ? Math.min(1, state.elapsed / totalDuration) : 0;
      const circumference = 603.19;
      document.getElementById('timer-ring').style.strokeDashoffset = (circumference * (1 - progress)).toFixed(2);
      document.getElementById('timer-clock').textContent = formatClock(state.elapsed);
      document.getElementById('timer-phase').innerHTML = isFinished
        ? '<span class="inline-flex items-center gap-1"><i data-lucide="sparkles" class="w-3.5 h-3.5"></i><span>沖煮完成</span></span>'
        : cur.name;
      document.getElementById('timer-target').textContent = isFinished
        ? `完成總注水 ${cur.target}g`
        : `本段 +${cur.add}g → 累計 ${cur.target}g`;
      document.getElementById('timer-instruction').textContent = isFinished
        ? '移開濾杯、輕搖分享壺均勻風味，享受你的精品手沖！'
        : cur.tip;

      const pill = document.getElementById('timer-status-pill');
      const startBtn = document.getElementById('btn-start-pause');
      if (isFinished) {
        pill.textContent = '沖煮完成';
        pill.className = 'text-xs font-semibold px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200';
        startBtn.innerHTML = '<i data-lucide="rotate-ccw" class="w-4 h-4"></i><span>重新開始</span>';
      } else if (state.running) {
        pill.textContent = '沖煮進行中';
        pill.className = 'text-xs font-semibold px-3 py-1 rounded-full bg-caramel/15 text-sienna border border-caramel/40';
        startBtn.innerHTML = '<i data-lucide="pause" class="w-4 h-4"></i><span>暫停</span>';
      } else if (state.elapsed > 0) {
        pill.textContent = '已暫停';
        pill.className = 'text-xs font-semibold px-3 py-1 rounded-full bg-amber-100 text-amber-800 border border-amber-200';
        startBtn.innerHTML = '<i data-lucide="play" class="w-4 h-4"></i><span>繼續沖煮</span>';
      } else {
        pill.textContent = '準備就緒';
        pill.className = 'text-xs font-semibold px-3 py-1 rounded-full bg-linen text-mocha border border-warmborder';
        startBtn.innerHTML = '<i data-lucide="play" class="w-4 h-4"></i><span>開始沖煮</span>';
      }

      document.getElementById('steps-timeline').innerHTML = steps.map((s, idx) => {
        const done = state.elapsed >= s.end;
        const active = !isFinished && idx === currentIdx && (state.running || state.elapsed > 0);
        return `
          <div class="rounded-xl p-3.5 border transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-2 ${
            active
              ? 'bg-linen border-caramel shadow-sm'
              : done
              ? 'bg-oat/60 border-warmborder opacity-75'
              : 'bg-white border-warmborder'
          }">
            <div class="flex items-start gap-3">
              <span class="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 mt-0.5 ${
                done ? 'bg-emerald-600 text-white' : active ? 'bg-caramel text-white' : 'bg-linen text-mocha'
              }">${done ? '<i data-lucide="check" class="w-3.5 h-3.5"></i>' : idx + 1}</span>
              <div>
                <div class="font-bold text-sm text-espresso">${s.name}</div>
                <div class="text-xs text-mocha mt-0.5">${s.tip}</div>
              </div>
            </div>
            <div class="flex items-center gap-2 sm:flex-col sm:items-end flex-shrink-0 pl-9 sm:pl-0">
              <span class="text-xs font-bold text-sienna bg-white px-2.5 py-0.5 rounded-full border border-warmborder">+${s.add}g（至 ${s.target}g）</span>
              <span class="text-[11px] text-mocha tabular-nums">${formatClock(s.start)} – ${formatClock(s.end)}</span>
            </div>
          </div>`;
      }).join('');
      refreshIcons();
    }

    // 計時以時鐘時間推算，不靠 setInterval 累加：手機鎖屏或切到別的 App 時，瀏覽器會放慢或暫停計時器
    let timerStartedAt = 0; // 進行中：起算時間（毫秒）
    let timerElapsedMs = 0; // 暫停時保留的累計時間（毫秒）

    function setTimerPosition(ms) {
      timerElapsedMs = ms;
      timerStartedAt = Date.now() - ms;
    }

    function tickTimer() {
      if (!state.running) return;
      const { steps, totalDuration } = computePourData();
      const sec = Math.min(totalDuration, Math.floor((Date.now() - timerStartedAt) / 1000));
      if (sec === state.elapsed) return;
      state.elapsed = sec;
      const idx = steps.findIndex((s) => sec >= s.start && sec < s.end);
      if (idx !== -1 && idx !== state.lastStepIndex) {
        state.lastStepIndex = idx;
        playBeep(740, 0.16);
      }
      if (sec >= totalDuration) {
        clearInterval(state.intervalId);
        state.running = false;
        playBeep(880, 0.25);
      }
      updateTimerUI();
    }

    // 回到畫面時立刻更新，不等下一次 tick
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) tickTimer();
    });

    function startPauseTimer() {
      const { totalDuration } = computePourData();
      if (state.elapsed >= totalDuration) {
        resetTimer();
      }
      if (state.running) {
        tickTimer();
        clearInterval(state.intervalId);
        timerElapsedMs = Date.now() - timerStartedAt;
        state.running = false;
        updateTimerUI();
      } else {
        state.running = true;
        if (state.elapsed === 0) {
          state.lastStepIndex = 0;
          playBeep(660, 0.14);
        }
        setTimerPosition(timerElapsedMs);
        state.intervalId = setInterval(tickTimer, 200);
        updateTimerUI();
      }
    }

    function resetTimer() {
      clearInterval(state.intervalId);
      state.running = false;
      state.elapsed = 0;
      state.lastStepIndex = -1;
      timerElapsedMs = 0;
      updateTimerUI();
    }

    function jumpNextStep() {
      tickTimer();
      const { steps, totalDuration } = computePourData();
      const next = steps.find((s) => s.start > state.elapsed);
      if (next) {
        state.elapsed = next.start;
        state.lastStepIndex = steps.indexOf(next);
        playBeep(740, 0.12);
      } else {
        state.elapsed = totalDuration;
        clearInterval(state.intervalId);
        state.running = false;
        playBeep(880, 0.2);
      }
      setTimerPosition(state.elapsed * 1000);
      updateTimerUI();
    }

    function renderPoGuide() {
      document.querySelectorAll('.po-guide-btn').forEach((btn) => {
        const active = btn.dataset.poGuide === state.poGuideSub;
        btn.className = `po-guide-btn flex-1 sm:flex-none px-3 py-1.5 rounded-lg text-xs font-semibold transition inline-flex items-center justify-center gap-1.5 ${
          active ? 'bg-espresso text-oat shadow-sm' : 'text-mocha hover:text-espresso'
        }`;
      });

      const el = document.getElementById('po-guide-content');
      if (state.poGuideSub === 'sop') {
        el.innerHTML = `
          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3.5 text-xs">
            <div class="rounded-xl bg-oat p-4 border border-warmborder space-y-1.5">
              <div class="font-bold text-sienna">01 · 洗濾紙與溫壺</div>
              <div class="font-bold text-sm text-espresso">去除紙味＋維持萃取熱能</div>
              <p class="text-mocha leading-relaxed">將濾紙沿壓線折好貼合濾杯，用熱水均勻打濕濾紙並溫熱下壺（記得倒掉溫壺水），可消除紙漿味並防止失溫。</p>
            </div>
            <div class="rounded-xl bg-oat p-4 border border-warmborder space-y-1.5">
              <div class="font-bold text-sienna">02 · 水質與電子秤</div>
              <div class="font-bold text-sm text-espresso">98% 以上都是水！</div>
              <p class="text-mocha leading-relaxed">建議使用軟水（TDS 50–100 ppm，過濾水或市售泰山／悅氏礦泉水）。倒入咖啡粉後輕拍濾杯整平粉床並歸零。</p>
            </div>
            <div class="rounded-xl bg-oat p-4 border border-warmborder space-y-1.5">
              <div class="font-bold text-sienna">03 · 悶蒸排氣 (Bloom)</div>
              <div class="font-bold text-sm text-espresso">粉量 × 2 倍水 · 30–45 秒</div>
              <p class="text-mocha leading-relaxed">新鮮熟豆含大量二氧化碳會阻擋萃取，先以約 2 倍粉重熱水均勻浸濕粉層，待粉層膨脹「漢堡」回落後再正式注水。</p>
            </div>
            <div class="rounded-xl bg-oat p-4 border border-warmborder space-y-1.5">
              <div class="font-bold text-sienna">04 · 繞圈與收尾</div>
              <div class="font-bold text-sm text-espresso">由內向外畫圓 · 避開濾紙邊</div>
              <p class="text-mocha leading-relaxed">水流盡量垂直穩定，繞圈範圍控制在 10 元至 50 元硬幣大小，避免直接沖刷濾紙邊緣造成水流旁路（Bypass）。</p>
            </div>
          </div>`;
      } else if (state.poGuideSub === 'control') {
        el.innerHTML = `
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div class="rounded-xl bg-oat p-4 border border-warmborder space-y-2">
              <div class="font-bold text-sm text-espresso flex items-center gap-1.5"><i data-lucide="droplets" class="w-4 h-4 text-caramel"></i><span>水流大小與高度的差別</span></div>
              <ul class="space-y-1.5 text-mocha leading-relaxed">
                <li>• <strong class="text-espresso">低水位細水流（4–5g/秒）：</strong>擾動小、萃取溫和乾淨，適合中深焙豆避免萃出苦澀雜味。</li>
                <li>• <strong class="text-espresso">高衝擊大水流（7–9g/秒）：</strong>翻滾攪動強、萃取率高，適合淺焙豆拉高花果香氣與甜感。</li>
                <li>• <strong class="text-espresso">斷水次數：</strong>一段流乾淨爽口；三段／五段流（如 4:6 法）能延長萃取時間、提升甜度與層次。</li>
              </ul>
            </div>
            <div class="rounded-xl bg-oat p-4 border border-warmborder space-y-2">
              <div class="font-bold text-sm text-espresso flex items-center gap-1.5"><i data-lucide="sliders" class="w-4 h-4 text-caramel"></i><span>影響風味的五大核心變因（優先度由高至低）</span></div>
              <ol class="space-y-1.5 text-mocha leading-relaxed list-decimal list-inside">
                <li><strong class="text-espresso">研磨度：</strong>影響最大！越細萃取率越高（易苦），越粗越低（易酸）。</li>
                <li><strong class="text-espresso">水溫：</strong>淺焙 91–95°C、中焙 88–91°C、深焙 82–86°C。</li>
                <li><strong class="text-espresso">粉水比：</strong>1:15 濃郁甜美，1:16 標準平衡，1:17–18 清爽茶感。</li>
                <li><strong class="text-espresso">萃取時間：</strong>單杯 15g 粉通常落在 2:00 – 2:45 之間最均衡。</li>
                <li><strong class="text-espresso">注水攪動與濾杯：</strong>微調流速與乾淨度。</li>
              </ol>
            </div>
          </div>`;
      } else {
        el.innerHTML = `
          <div class="grid grid-cols-1 md:grid-cols-3 gap-3.5 text-xs">
            <div class="rounded-xl bg-amber-50/70 p-4 border border-amber-200 space-y-2">
              <div class="font-bold text-sm text-amber-900 flex items-center gap-1.5"><i data-lucide="citrus" class="w-4 h-4"></i><span>喝起來「尖酸、水感薄、沒甜味」</span></div>
              <div class="text-[11px] font-semibold text-amber-800">診斷：萃取不足 (Under-extracted)</div>
              <ul class="space-y-1 text-mocha">
                <li>1. 磨豆機調細 1–2 格（最優先）</li>
                <li>2. 提高水溫 2–3°C（如 90°C → 93°C）</li>
                <li>3. 增加注水段數或略微縮短粉水比</li>
              </ul>
            </div>
            <div class="rounded-xl bg-rose-50/70 p-4 border border-rose-200 space-y-2">
              <div class="font-bold text-sm text-rose-900 flex items-center gap-1.5"><i data-lucide="flame" class="w-4 h-4"></i><span>喝起來「苦澀、鎖喉、尾韻雜」</span></div>
              <div class="text-[11px] font-semibold text-rose-800">診斷：過度萃取 (Over-extracted)</div>
              <ul class="space-y-1 text-mocha">
                <li>1. 磨豆機調粗 1–2 格（最優先）</li>
                <li>2. 降低水溫 2–4°C，減少尾段高溫溶出</li>
                <li>3. 減少擾動，提早移開濾杯捨棄尾水</li>
              </ul>
            </div>
            <div class="rounded-xl bg-sky-50/70 p-4 border border-sky-200 space-y-2">
              <div class="font-bold text-sm text-sky-900 flex items-center gap-1.5"><i data-lucide="hourglass" class="w-4 h-4"></i><span>「流速堵水超過 3:30」</span></div>
              <div class="text-[11px] font-semibold text-sky-800">診斷：細粉堵塞濾紙（衣索比亞豆常見）</div>
              <ul class="space-y-1 text-mocha">
                <li>1. 調粗刻度並減少搖晃濾杯次數</li>
                <li>2. 降低水流高度，改用溫和中心小水流</li>
                <li>3. 改用流速較快的 V60 或 Origami 濾杯</li>
              </ul>
            </div>
          </div>`;
      }
      refreshIcons();
    }
