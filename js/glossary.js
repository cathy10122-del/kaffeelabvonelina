    /* =========================================================================
       GLOSSARY (名詞辭典)：內文點狀底線 + 點擊說明 + 辭典視窗
    ========================================================================= */
    const GLOSSARY_MAP = {};
    const GLOSS_ALIAS_TO_ID = {};
    GLOSSARY.forEach((g) => {
      GLOSSARY_MAP[g.id] = g;
      g.match.forEach((m) => { GLOSS_ALIAS_TO_ID[m] = g.id; });
    });
    const GLOSS_SKIP = 'button,a,input,select,textarea,option,script,style,svg,label,.gloss-term,[data-no-gloss],.leaflet-container,.fold-head,.fold-body.hidden';
    const GLOSS_RE = (() => {
      const esc = (x) => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const aliases = Object.keys(GLOSS_ALIAS_TO_ID).sort((a, b) => b.length - a.length).map(esc);
      return new RegExp('(^|[^A-Za-z])(' + aliases.join('|') + ')(?![A-Za-z])', 'g');
    })();
    let glossTimer = null;
    let glossObserver = null;
    let glossPopFor = null;

    function annotateGlossary(root) {
      if (!root) return;
      const done = new Set([...root.querySelectorAll('.gloss-term')].map((e) => e.dataset.gloss));
      if (done.size >= GLOSSARY.length) return;
      const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
        acceptNode(n) {
          if (!n.nodeValue || !n.nodeValue.trim()) return NodeFilter.FILTER_REJECT;
          const p = n.parentElement;
          if (!p || p.closest(GLOSS_SKIP)) return NodeFilter.FILTER_REJECT;
          return NodeFilter.FILTER_ACCEPT;
        },
      });
      const nodes = [];
      while (walker.nextNode()) nodes.push(walker.currentNode);
      nodes.forEach((node) => {
        const text = node.nodeValue;
        GLOSS_RE.lastIndex = 0;
        let m;
        let last = 0;
        let frag = null;
        while ((m = GLOSS_RE.exec(text))) {
          const alias = m[2];
          const id = GLOSS_ALIAS_TO_ID[alias];
          if (!id || done.has(id)) continue;
          const start = m.index + m[1].length;
          if (!frag) frag = document.createDocumentFragment();
          frag.appendChild(document.createTextNode(text.slice(last, start)));
          const b = document.createElement('button');
          b.type = 'button';
          b.className = 'gloss-term';
          b.dataset.gloss = id;
          b.title = '點一下看白話說明';
          b.textContent = alias;
          frag.appendChild(b);
          done.add(id);
          last = start + alias.length;
        }
        if (frag) {
          frag.appendChild(document.createTextNode(text.slice(last)));
          node.replaceWith(frag);
        }
      });
    }

    function scheduleGlossary() {
      clearTimeout(glossTimer);
      glossTimer = setTimeout(() => {
        annotateGlossary(document.getElementById('tab-' + state.activeTab));
      }, 120);
    }

    /* ---- Popover ---- */
    function hideGlossPop() {
      const pop = document.getElementById('gloss-pop');
      if (pop) pop.classList.add('hidden');
      glossPopFor = null;
    }

    function showGlossPop(btn) {
      const g = GLOSSARY_MAP[btn.dataset.gloss];
      const pop = document.getElementById('gloss-pop');
      if (!g || !pop) return;
      if (glossPopFor === btn && !pop.classList.contains('hidden')) {
        hideGlossPop();
        return;
      }
      glossPopFor = btn;
      pop.innerHTML = `
        <div class="flex items-center justify-between gap-2 mb-1.5">
          <div class="min-w-0"><span class="font-bold text-espresso">${g.term}</span> <span class="text-[11px] text-mocha">${g.en}</span></div>
          <span class="text-[10px] font-bold px-2 py-0.5 rounded-full bg-linen text-sienna border border-warmborder flex-shrink-0">${g.cat}</span>
        </div>
        <p class="text-mocha leading-relaxed">${g.desc}</p>
        <button type="button" data-gp-all="${g.id}" class="mt-2 text-[11px] font-semibold text-sienna hover:text-espresso underline">看全部名詞</button>`;
      pop.style.visibility = 'hidden';
      pop.classList.remove('hidden');
      const r = btn.getBoundingClientRect();
      const w = pop.offsetWidth;
      const h = pop.offsetHeight;
      let left = Math.min(Math.max(12, r.left), window.innerWidth - w - 12);
      let top = r.bottom + 8;
      if (top + h > window.innerHeight - 12) top = Math.max(12, r.top - h - 8);
      pop.style.left = `${left}px`;
      pop.style.top = `${top}px`;
      pop.style.visibility = 'visible';
    }

    /* ---- Glossary modal ---- */
    function renderGlossaryList(query, focusId) {
      const q = (query || '').trim().toLowerCase();
      const box = document.getElementById('gl-list');
      const items = GLOSSARY.filter((g) => !q || `${g.term} ${g.en} ${g.cat} ${g.desc} ${g.match.join(' ')}`.toLowerCase().includes(q));
      if (!items.length) {
        box.innerHTML = '<div class="p-6 text-center text-mocha text-sm">找不到相關名詞，試試其他關鍵字。</div>';
        return;
      }
      box.innerHTML = GLOSSARY_CATS.map((cat) => {
        const list = items.filter((g) => g.cat === cat);
        if (!list.length) return '';
        return `
          <section class="space-y-2">
            <h4 class="text-xs font-bold text-mocha uppercase tracking-wider">${cat}</h4>
            ${list.map((g) => `
              <div id="gl-${g.id}" class="rounded-xl p-3 border ${g.id === focusId ? 'bg-linen border-caramel' : 'bg-oat border-warmborder'}">
                <div class="font-bold text-sm text-espresso">${g.term} <span class="text-[11px] font-medium text-mocha">${g.en}</span></div>
                <p class="text-xs text-mocha leading-relaxed mt-1">${g.desc}</p>
              </div>`).join('')}
          </section>`;
      }).join('');
      if (focusId) {
        const t = document.getElementById('gl-' + focusId);
        if (t) t.scrollIntoView({ block: 'center' });
      }
    }

    function openGlossaryModal(focusId) {
      hideGlossPop();
      const modal = document.getElementById('glossary-modal');
      modal.classList.remove('hidden');
      modal.classList.add('flex');
      const input = document.getElementById('gl-search');
      input.value = '';
      renderGlossaryList('', focusId);
      if (!focusId) input.focus();
    }

    function closeGlossaryModal() {
      const modal = document.getElementById('glossary-modal');
      modal.classList.add('hidden');
      modal.classList.remove('flex');
    }

    function initGlossary() {
      document.addEventListener('click', (e) => {
        const term = e.target.closest('.gloss-term');
        if (term) {
          e.preventDefault();
          showGlossPop(term);
          return;
        }
        const all = e.target.closest('[data-gp-all]');
        if (all) {
          openGlossaryModal(all.dataset.gpAll);
          return;
        }
        if (!e.target.closest('#gloss-pop')) hideGlossPop();
      });
      window.addEventListener('scroll', hideGlossPop, true);
      window.addEventListener('resize', hideGlossPop);
      const footBtn = document.getElementById('btn-glossary');
      if (footBtn) footBtn.addEventListener('click', () => openGlossaryModal());
      document.getElementById('gl-close').addEventListener('click', closeGlossaryModal);
      document.getElementById('glossary-modal').addEventListener('click', (e) => {
        if (e.target.id === 'glossary-modal') closeGlossaryModal();
      });
      document.getElementById('gl-search').addEventListener('input', (e) => renderGlossaryList(e.target.value));
      const main = document.querySelector('main');
      if (main && 'MutationObserver' in window) {
        glossObserver = new MutationObserver(scheduleGlossary);
        glossObserver.observe(main, { childList: true, subtree: true });
      }
      scheduleGlossary();
    }
