    // 3. Gear Data (Grinders & Drippers)
    const GRIND_METHODS = [
      { id: 'all', label: '全部方式', left: 0, width: 100, range: '200–1200µm' },
      { id: 'espresso', label: '義式濃縮', left: 0, width: 18, range: '200–350µm' },
      { id: 'aero', label: '愛樂壓 / 摩卡壺', left: 18, width: 20, range: '350–550µm' },
      { id: 'v60', label: '手沖 V60 (淺焙)', left: 38, width: 22, range: '600–800µm' },
      { id: 'flat', label: '平底濾杯 / 中深焙', left: 56, width: 22, range: '750–950µm' },
      { id: 'french', label: '法壓壺 / 冷萃', left: 76, width: 24, range: '1000–1200µm' },
    ];

    const GRINDERS = [
      { name: 'Comandante C40 (MK4)', unit: '退格數 (Clicks)', espresso: '8–12 格', aero: '16–20 格', v60: '22–26 格', flat: '25–29 格', french: '28–35 格' },
      { name: '1Zpresso K-Ultra', unit: '外調數字 (1圈=10)', espresso: '2.5–3.8', aero: '5.0–6.2', v60: '7.0–7.8', flat: '7.5–8.5', french: '8.8–10.0' },
      { name: '1Zpresso ZP6 Special', unit: '外調數字 (手沖專用)', espresso: '不建議', aero: '3.2–4.2', v60: '4.5–5.5', flat: '5.2–6.0', french: '6.0–7.0' },
      { name: '1Zpresso J-Ultra', unit: '圈.數字.格 (例如 1.3.2)', espresso: '1.1.0–1.5.0', aero: '2.0.0–2.4.0', v60: '2.8.0–3.4.0', flat: '3.3.0–3.8.0', french: '4.0.0–4.6.0' },
      { name: '泰摩 Timemore C3', unit: '退格數 (Clicks)｜愛樂壓、平底為推估值', espresso: '7–9 格', aero: '11–13 格', v60: '13–16 格', flat: '15–17 格', french: '17–20 格' },
      { name: 'Fellow Ode Gen 2', unit: '刻度數字 (1–11)', espresso: '不建議', aero: '3–4.2', v60: '4.2–6', flat: '5.2–7', french: '8–10' },
      { name: '小飛馬 600N', unit: '刻度盤 (1–8)｜經驗值，無官方資料', espresso: '1–1.5 (勉強)', aero: '2.5–3', v60: '3.5–4.5', flat: '4–5', french: '6–7.5' },
      { name: 'Niche Zero', unit: '無段刻度 (0–50)', espresso: '12–20', aero: '28–35', v60: '38–46', flat: '44–50', french: '50+ (過圈)' },
    ];

    const DRIPPERS = [
      {
        name: 'Hario V60',
        shape: '錐形 60° · 螺旋肋骨 · 大單孔',
        speed: '快（可控性高）',
        flavor: '花果香氣揚升、酸質明亮立體、層次分明',
        roast: '淺焙 / 淺中焙單品首選',
        tip: '大圓孔讓流速高度受手法與研磨影響，透過調整水流大小即可創造豐富風味變化。',
      },
      {
        name: 'Kalita Wave 蛋糕濾杯',
        shape: '平底梯形 · 波浪濾紙 · 底部三小孔',
        speed: '中（穩定均勻）',
        flavor: '甜感紮實、圓潤厚實、酸甜極為平衡',
        roast: '淺中焙 / 中焙 / 蜜處理',
        tip: '平底設計讓粉層厚度均勻、容錯率極高，非常適合新手或追求穩定甜感的日常出杯。',
      },
      {
        name: 'Origami 摺紙濾杯',
        shape: '錐形 20 道深摺紋 · 大開口',
        speed: '極快（可換平底濾紙）',
        flavor: '高乾淨度、甜美通透、兼具 V60 與蛋糕優點',
        roast: '淺焙花果 / 藝伎 / 日曬',
        tip: '搭配錐形濾紙流速極快適合拉高香氣；換搭蛋糕濾紙則能轉為圓潤甜美，一機雙用！',
      },
      {
        name: 'Kono 名門濾杯',
        shape: '錐形 · 下半部短肋骨 · 密合排氣',
        speed: '慢（半浸泡感）',
        flavor: '醇厚度高、奶油滑順感、焦糖與木質甜韻',
        roast: '中焙 / 中深焙 / 曼特寧',
        tip: '上半部無肋骨讓濾紙貼壁形成微負壓，適合點滴或小水流中心注水，口感飽滿不單薄。',
      },
      {
        name: 'Clever 聰明濾杯',
        shape: '梯形 · 底部止水閥（浸泡＋過濾）',
        speed: '全浸泡後釋放',
        flavor: '穩定度 100%、乾淨飽滿、不怕控水失誤',
        roast: '全焙度皆宜',
        tip: '先倒水再倒粉可大幅減少細粉堵塞止水閥，浸泡約 2 分鐘後放上分享壺即可輕鬆出好咖啡。',
      },
      {
        name: 'Hario Switch 浸漬濾杯',
        shape: 'V60 玻璃錐形 ＋ 底部鋼珠開關',
        speed: '自由切換濾泡 / 浸泡',
        flavor: '可玩性最高，兼顧手沖香氣與浸泡甜感',
        roast: '全焙度（特別適合粕谷哲惡魔配方）',
        tip: '前段開啟閥門用高溫做濾泡帶出花果香，後段關閉閥門用低溫浸泡補齊甜度與醇厚度！',
      },
    ];

    const OTHER_BREW_METHODS = [
      {
        name: '冷萃 / 冰滴咖啡',
        ratio: '粉水比 1 : 8 – 1 : 12',
        time: '12 – 18 小時 (低溫 4°C)',
        grind: '粗研磨（約法壓壺等級）',
        flavor: '低酸度、圓潤順口、可可與堅果甜感突出，不易出現高溫萃取的苦澀。',
        tip: '冷水萃取速度慢，避免過細研磨造成過濾困難或雜味；萃取完可依喜好加冰或牛奶稀釋。',
      },
      {
        name: '愛樂壓 AeroPress',
        ratio: '粉水比 1 : 11 – 1 : 15',
        time: '1:15 – 2:00（含下壓 20–30 秒）',
        grind: '中細～中研磨',
        flavor: '兼具浸泡甜感與輕微壓力醇厚度，操作彈性極大，適合旅行與快速實驗。',
        tip: '下壓時保持穩定均勻力道，聽到「嘶嘶」排氣聲就停手，不要硬壓到底以免擠出苦澀尾水。',
      },
      {
        name: '摩卡壺 Moka Pot',
        ratio: '粉槽裝滿（約 15–20g），下壺水位低於洩壓閥',
        time: '4 – 6 分鐘（中火轉小火）',
        grind: '細～中細研磨（略粗於義式）',
        flavor: '介於義式濃縮與手沖之間，口感濃郁厚實、帶有明顯焦糖與可可調性。',
        tip: '下壺可先放溫熱水縮短加熱時間，出液變白或出現大量氣泡時即可離火冷卻下壺止萃。',
      },
      {
        name: '法壓壺 French Press',
        ratio: '粉水比 1 : 15 – 1 : 16',
        time: '浸泡 4 分鐘後壓下濾網',
        grind: '粗研磨（避免細粉穿過金屬網）',
        flavor: '金屬濾網保留油脂與微細懸浮物，口感最厚重飽滿、圓潤溫暖。',
        tip: '壓下濾網後建議立刻將咖啡液倒入溫熱杯中，避免繼續浸泡導致過度萃取變苦。',
      },
      {
        name: '虹吸壺 Syphon',
        ratio: '粉水比 1 : 14 – 1 : 16',
        time: '加熱上升＋攪拌浸泡約 60–75 秒',
        grind: '中～中細研磨',
        flavor: '利用蒸氣壓力與真空回流萃取，香氣揚升度高、口感乾淨且具戲劇性觀賞感。',
        tip: '下壺水沸騰後再裝上下壺，攪拌時輕柔均勻，移開熱源後讓咖啡液自然回流至下壺。',
      },
    ];
