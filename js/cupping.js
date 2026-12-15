    /* =========================================================================
       TAB 7: SENSORY & CUPPING GUIDE
    ========================================================================= */
    function renderCupping() {
      document.getElementById('flavor-wheel-grid').innerHTML = FLAVOR_WHEEL_CATS.map((f) => `
        <div class="rounded-2xl bg-oat/70 p-4 border border-warmborder space-y-2">
          <div class="flex items-center justify-between gap-2">
            <h3 class="font-bold text-sm text-espresso">${f.name}</h3>
            <span class="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-white text-sienna border border-warmborder">${f.badge}</span>
          </div>
          <div class="text-xs font-semibold text-caramel">${f.notes}</div>
          <p class="text-xs text-mocha leading-relaxed">${f.example}</p>
        </div>`).join('');

      document.getElementById('acids-grid').innerHTML = COFFEE_ACIDS.map((a) => `
        <div class="rounded-xl bg-linen/70 p-4 border border-warmborder space-y-1.5 text-xs">
          <div class="font-bold text-sm text-espresso">${a.name}</div>
          <div class="font-semibold text-sienna">${a.taste}</div>
          <p class="text-mocha leading-relaxed">${a.feel}</p>
        </div>`).join('');

      document.getElementById('cupping-steps-grid').innerHTML = CUPPING_STEPS.map((c) => `
        <div class="rounded-xl bg-oat/70 p-4 border border-warmborder space-y-1.5 text-xs">
          <div class="font-bold text-sm text-sienna">${c.step}</div>
          <p class="text-mocha leading-relaxed">${c.desc}</p>
        </div>`).join('');
      refreshIcons();
    }
