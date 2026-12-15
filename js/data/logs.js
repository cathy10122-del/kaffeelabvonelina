    // 2. Brewing Log Constants & Sample Data
    const LOG_STORAGE_KEY = 'coffee_lab_logs_v2';

    const FLAVOR_OPTIONS = [
      '茉莉花香', '柑橘', '莓果', '水蜜桃', '熱帶水果', '蜂蜜',
      '焦糖', '烤堅果', '黑巧克力', '烏龍茶感', '草本香料', '乾淨回甘',
    ];

    const SAMPLE_LOGS = [
      {
        id: 'sample-1',
        date: '2026-12-01',
        bean: '台灣 嘉義阿里山 鄒築園 SL34 水洗',
        roast: '淺中焙',
        process: '水洗',
        dripper: 'Hario V60',
        grinder: '1Zpresso K-Ultra 7.0',
        dose: 15,
        water: 240,
        temp: 92,
        time: '02:15',
        rating: 5,
        flavors: ['烏龍茶感', '蜂蜜', '柑橘', '乾淨回甘'],
        notes: '採用標準三段式注水，前段柑橘與高山茶韻非常清晰，放涼後蜂蜜甜感更明顯。下次可嘗試調細 0.2 格觀察醇厚度變化。',
      },
      {
        id: 'sample-2',
        date: '2026-11-28',
        bean: '衣索比亞 耶加雪菲 科契爾 日曬',
        roast: '淺焙',
        process: '日曬',
        dripper: 'Origami 摺紙',
        grinder: 'Comandante C40 24格',
        dose: 15,
        water: 225,
        temp: 91,
        time: '02:45',
        rating: 4,
        flavors: ['莓果', '水蜜桃', '茉莉花香'],
        notes: '粕谷哲 4:6 法，莓果與水蜜桃香氣奔放，但尾段略帶一點點發酵澀感，下次水溫可降到 90°C。',
      },
    ];
