    // 1. Pour-Over Recipes
    const RECIPES = [
      {
        id: 'tetsu46',
        name: '粕谷哲 4:6 法',
        tag: '酸甜平衡',
        desc: '前 40% 決定酸甜，後 60% 決定濃度，容錯率高。',
        defaultRatio: 15,
        defaultTemp: 91,
        grind: '中粗研磨',
        isIced: false,
        buildSteps: (water) => {
          const p1 = Math.round(water * 0.2);
          const p2 = Math.round(water * 0.2);
          const rem = water - p1 - p2;
          const p3 = Math.round(rem / 3);
          const p4 = Math.round(rem / 3);
          const p5 = rem - p3 - p4;
          return [
            { name: '第一段：悶蒸 (酸度基底)', start: 0, end: 45, add: p1, tip: '溫柔繞圈浸濕粉層，等待水位完全下降。' },
            { name: '第二段：甜感調整', start: 45, end: 90, add: p2, tip: '穩定中心繞圈注水，帶出咖啡的甜美風味。' },
            { name: '第三段：濃度建構 (1/3)', start: 90, end: 135, add: p3, tip: '開始後 60% 萃取，保持水流穩定。' },
            { name: '第四段：濃度建構 (2/3)', start: 135, end: 180, add: p4, tip: '水位降至粉床上方時再次注入。' },
            { name: '第五段：收尾滴濾 (3/3)', start: 180, end: 210, add: p5, tip: '最後一段注水，待完全滴濾完畢即可移開濾杯。' },
          ];
        },
      },
      {
        id: 'hoffmann',
        name: 'James Hoffmann V60',
        tag: '高甜度均勻',
        desc: '五段式脈衝注水搭配輕晃濾杯，追求極致均勻萃取。',
        defaultRatio: 16.5,
        defaultTemp: 94,
        grind: '中細研磨',
        isIced: false,
        buildSteps: (water) => {
          const s1 = Math.round(water * 0.2);
          const s2 = Math.round(water * 0.2);
          const s3 = Math.round(water * 0.2);
          const s4 = Math.round(water * 0.2);
          const s5 = water - s1 - s2 - s3 - s4;
          return [
            { name: '悶蒸與輕晃', start: 0, end: 45, add: s1, tip: '注入 20% 熱水後輕輕搖晃濾杯，確保無乾粉結塊。' },
            { name: '第二段注水', start: 45, end: 70, add: s2, tip: '維持高溫，於 15 秒內穩定繞圈注水。' },
            { name: '第三段注水', start: 70, end: 95, add: s3, tip: '保持水位高度一致，溫和擾動粉層。' },
            { name: '第四段注水', start: 95, end: 120, add: s4, tip: '小水流穩定繞圈，避免沖刷濾紙邊緣。' },
            { name: '第五段與最終晃動', start: 120, end: 180, add: s5, tip: '注完後輕晃濾杯讓粉床平整，待滴濾完成。' },
          ];
        },
      },
      {
        id: 'standard3',
        name: '標準三段式',
        tag: '日常經典',
        desc: '悶蒸後分兩次穩健注水，風味乾淨直接、最容易上手。',
        defaultRatio: 16,
        defaultTemp: 92,
        grind: '中研磨',
        isIced: false,
        buildSteps: (water) => {
          const s1 = Math.round(water * 0.2);
          const s2 = Math.round(water * 0.45);
          const s3 = water - s1 - s2;
          return [
            { name: '第一段：悶蒸 Bloom', start: 0, end: 35, add: s1, tip: '輕柔繞圈浸濕所有咖啡粉，觀察粉層膨脹排氣。' },
            { name: '第二段：主力萃取', start: 35, end: 90, add: s2, tip: '由中心向外穩定畫圓注水，建立主要酸甜風味。' },
            { name: '第三段：收尾補水', start: 90, end: 145, add: s3, tip: '小水流中心注水補齊總水量，待滴濾完畢。' },
          ];
        },
      },
      {
        id: 'iced',
        name: '日式急凍冰手沖',
        tag: '清爽果香',
        desc: '下壺先放 40% 冰塊，以 60% 熱水高濃度萃取並瞬間鎖香。',
        defaultRatio: 15,
        defaultTemp: 93,
        grind: '中細研磨',
        isIced: true,
        buildSteps: (hotWater) => {
          const s1 = Math.round(hotWater * 0.25);
          const s2 = Math.round(hotWater * 0.4);
          const s3 = hotWater - s1 - s2;
          return [
            { name: '第一段：高濃悶蒸', start: 0, end: 40, add: s1, tip: '確認下壺已放入冰塊，均勻浸濕較細的咖啡粉層。' },
            { name: '第二段：慢速萃取', start: 40, end: 85, add: s2, tip: '以較慢水流繞圈注入，提升前段萃取率與甜度。' },
            { name: '第三段：尾段注水與搖冰', start: 85, end: 135, add: s3, tip: '滴濾完成後輕搖下壺讓咖啡液充分降溫融冰。' },
          ];
        },
      },
    ];
