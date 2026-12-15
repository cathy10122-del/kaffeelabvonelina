    /* =========================================================================
       APP STATE & HELPERS
    ========================================================================= */
    const state = {
      activeTab: 'pourover',
      // Pour-over
      recipeId: 'tetsu46',
      dose: 15,
      ratio: 15,
      temp: 91,
      soundOn: true,
      poGuideSub: 'sop',
      // Timer
      running: false,
      elapsed: 0,
      intervalId: null,
      lastStepIndex: -1,
      // Logs
      logs: [],
      formOpen: false,
      formRating: 5,
      formFlavors: [],
      pendingDeleteId: null,
      // Gear
      grinderMethod: 'all',
      // Beans
      beansSub: 'origins',
      originRegion: 'all',
      selectedOriginId: 'taiwan',
      // Roasting
      roastIdx: 1,
      milestoneIdx: 4,
      roastTechSub: 'machines',
      // Espresso
      espDose: 18,
      espRatio: 2.0,
      troubleId: 'fast',
      drinkCat: 'all',
    };

    let coffeeMap = null;
    const mapMarkers = {};
    let toastTimer = null;

    function refreshIcons() {
      if (window.lucide && typeof window.lucide.createIcons === 'function') {
        window.lucide.createIcons();
      }
    }

    function showToast(msg, iconName = 'info') {
      const el = document.getElementById('toast');
      document.getElementById('toast-msg').innerHTML = `<i data-lucide="${iconName}" class="w-4 h-4 flex-shrink-0 text-caramel"></i><span>${msg}</span>`;
      refreshIcons();
      el.classList.remove('opacity-0', 'translate-y-2');
      el.classList.add('opacity-100', 'translate-y-0');
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => {
        el.classList.add('opacity-0', 'translate-y-2');
        el.classList.remove('opacity-100', 'translate-y-0');
      }, 2400);
    }

    function formatClock(sec) {
      const m = Math.floor(sec / 60);
      const s = sec % 60;
      return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
    }

    // 以使用者當地時區取得 YYYY-MM-DD（toISOString 是 UTC，台灣早上 8 點前會變成前一天）
    function localDateString(date = new Date()) {
      const y = date.getFullYear();
      const m = String(date.getMonth() + 1).padStart(2, '0');
      const d = String(date.getDate()).padStart(2, '0');
      return `${y}-${m}-${d}`;
    }

    function playBeep(freq = 660, duration = 0.14) {
      if (!state.soundOn) return;
      try {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return;
        const ctx = new AudioCtx();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.value = freq;
        gain.gain.setValueAtTime(0.09, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + duration);
      } catch (err) {
        // Ignore browser audio autoplay restrictions
      }
    }
