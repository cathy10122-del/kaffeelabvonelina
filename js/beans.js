    /* =========================================================================
       TAB 4: GREEN BEANS (FREE OPENSTREETMAP LEAFLET MAP, 8 PROCESSES, 15 VARIETIES)
    ========================================================================= */
    function initCoffeeMap() {
      if (coffeeMap || typeof L === 'undefined') return;
      const mapEl = document.getElementById('coffee-belt-map');
      if (!mapEl) return;

      coffeeMap = L.map('coffee-belt-map', {
        center: [12, 30],
        zoom: 2,
        minZoom: 2,
        maxBounds: [[-75, -180], [85, 180]],
        worldCopyJump: true,
      });

      // Free Esri World Topographic Map (Default - no API key, works in preview & GitHub Pages)
      const esriTopo = L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/{z}/{y}/{x}', {
        attribution: 'Tiles &copy; Esri &mdash; Sources: Esri, HERE, Garmin, Intermap, increment P Corp., GEBCO, USGS, FAO, NPS, NRCAN, GeoBase, IGN, Kadaster NL, Ordnance Survey, Esri Japan, METI, Esri China (Hong Kong), &copy; OpenStreetMap contributors, and the GIS User Community',
        maxZoom: 18,
      });

      // Free Esri World Street Map
      const esriStreet = L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}', {
        attribution: 'Tiles &copy; Esri &mdash; Sources: Esri, HERE, Garmin, USGS, Intermap, INCREMENT P, NRCan, Esri Japan, METI, Esri China (Hong Kong), Esri Korea, Esri (Thailand), NGCC, &copy; OpenStreetMap contributors, and the GIS User Community',
        maxZoom: 18,
      });

      // Free Esri World Satellite Imagery
      const esriSat = L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', {
        attribution: 'Tiles &copy; Esri &mdash; Source: Esri, Vantor, Earthstar Geographics, and the GIS User Community',
        maxZoom: 18,
      });

      esriTopo.addTo(coffeeMap);

      L.control.layers(
        { '地形地貌圖': esriTopo, '標準街道圖': esriStreet, '衛星實景圖': esriSat },
        null,
        { position: 'topright' }
      ).addTo(coffeeMap);

      // Draw Coffee Belt (23.5°N to 23.5°S)
      L.rectangle([[-23.5, -180], [23.5, 180]], {
        color: '#C67D43',
        weight: 1,
        dashArray: '5 5',
        fillColor: '#C67D43',
        fillOpacity: 0.12,
        interactive: false,
      }).addTo(coffeeMap);

      // Draw Equator Line
      L.polyline([[0, -180], [0, 180]], {
        color: '#8C4A27',
        weight: 1,
        dashArray: '3 5',
        opacity: 0.45,
        interactive: false,
      }).addTo(coffeeMap);

      // Add Origin Markers
      ORIGINS.forEach((o) => {
        const marker = L.circleMarker([o.lat, o.lng], {
          radius: 7,
          fillColor: o.id === state.selectedOriginId ? '#2C1E1A' : '#C67D43',
          color: '#FFFFFF',
          weight: 2,
          opacity: 1,
          fillOpacity: 0.95,
        }).addTo(coffeeMap);

        marker.bindPopup(`
          <div style="min-width:150px">
            <div style="font-weight:700;font-size:13px;color:#2C1E1A;margin-bottom:2px;">${o.name}</div>
            <div style="font-size:11px;color:#8C4A27;margin-bottom:4px;">海拔 ${o.altitude}</div>
            <div style="font-size:11px;color:#6E5A4F;margin-bottom:6px;">${o.flavors.slice(0, 3).join(' · ')}</div>
            <a href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(o.mapQuery)}" target="_blank" rel="noopener noreferrer"
               style="display:inline-block;font-size:11px;font-weight:600;color:#C67D43;text-decoration:underline;">開啟 Google 地圖 →</a>
          </div>
        `);

        marker.on('click', () => {
          state.selectedOriginId = o.id;
          updateMapMarkersAndSpotlight(false);
        });

        mapMarkers[o.id] = marker;
      });
    }

    function updateMapMarkersAndSpotlight(shouldFly = true) {
      const sel = ORIGINS.find((o) => o.id === state.selectedOriginId) || ORIGINS[0];

      ORIGINS.forEach((o) => {
        const m = mapMarkers[o.id];
        if (m) {
          const active = o.id === sel.id;
          m.setStyle({
            radius: active ? 9.5 : 7,
            fillColor: active ? '#2C1E1A' : '#C67D43',
            weight: active ? 2.5 : 2,
          });
          if (active) m.bringToFront();
        }
      });

      // 第一次從搜尋跳過來時地圖還沒建立，先建好並更新尺寸再移動
      if (shouldFly && state.activeTab === 'beans' && state.beansSub === 'origins') {
        initCoffeeMap();
        if (coffeeMap) coffeeMap.invalidateSize();
      }

      if (coffeeMap && shouldFly) {
        coffeeMap.flyTo([sel.lat, sel.lng], 5, { duration: 0.85 });
        if (mapMarkers[sel.id]) {
          mapMarkers[sel.id].openPopup();
        }
      }

      document.getElementById('map-spotlight').innerHTML = `
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div class="space-y-1.5">
            <div class="flex flex-wrap items-center gap-2">
              <span class="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-espresso text-oat">目前定位</span>
              <h3 class="font-bold text-base text-espresso">${sel.name}</h3>
              <span class="text-xs font-semibold text-sienna inline-flex items-center gap-1"><i data-lucide="mountain" class="w-3.5 h-3.5"></i><span>${sel.altitude}</span></span>
            </div>
            <div class="text-xs text-mocha">
              <strong>代表產區：</strong>${sel.subRegions} ｜ <strong>代表品種：</strong>${sel.varieties}
            </div>
            <p class="text-xs text-mocha leading-relaxed">${sel.desc}</p>
          </div>
          <a href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(sel.mapQuery)}" target="_blank" rel="noopener noreferrer"
             class="flex-shrink-0 px-3.5 py-2 rounded-xl bg-white hover:bg-oat text-espresso text-xs font-semibold border border-warmborder shadow-sm transition inline-flex items-center justify-center gap-1.5">
            <i data-lucide="map-pin" class="w-3.5 h-3.5 text-caramel"></i><span>開啟 Google 地圖</span>
          </a>
        </div>`;
      refreshIcons();
    }

    function renderBeans() {
      document.querySelectorAll('.beans-sub-btn').forEach((btn) => {
        const active = btn.dataset.beansSub === state.beansSub;
        btn.className = `beans-sub-btn flex-1 sm:flex-none px-4 py-2 rounded-xl text-sm font-semibold transition inline-flex items-center justify-center gap-1.5 ${
          active ? 'bg-espresso text-oat shadow-sm' : 'text-mocha hover:text-espresso'
        }`;
      });
      document.querySelectorAll('.beans-sub-panel').forEach((p) => {
        p.classList.toggle('hidden', p.id !== `beans-${state.beansSub}`);
      });

      // Region filter pills
      document.getElementById('origin-region-filters').innerHTML = ORIGIN_REGIONS.map((r) => {
        const active = r.id === state.originRegion;
        return `
          <button type="button" data-oregion="${r.id}" class="oregion-btn px-2.5 py-1 rounded-lg text-xs font-semibold border transition ${
            active ? 'bg-espresso text-oat border-espresso' : 'bg-oat text-mocha border-warmborder hover:border-caramel'
          }">${r.label}</button>`;
      }).join('');

      document.querySelectorAll('.oregion-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          state.originRegion = btn.dataset.oregion;
          const inRegion = state.originRegion === 'all' ? ORIGINS : ORIGINS.filter((o) => o.region === state.originRegion);
          // 目前選取的產區不在這個分類時，改選該分類的第一個，讓圓點與資訊卡跟著換
          if (!inRegion.some((o) => o.id === state.selectedOriginId)) {
            state.selectedOriginId = inRegion[0].id;
          }
          renderBeans();
          if (coffeeMap) {
            coffeeMap.closePopup();
            if (state.originRegion === 'all') {
              coffeeMap.flyTo([12, 30], 2, { duration: 0.8 });
            } else {
              coffeeMap.flyToBounds(L.latLngBounds(inRegion.map((o) => [o.lat, o.lng])), { padding: [40, 40], maxZoom: 5, duration: 0.8 });
            }
          }
        });
      });

      // Origin cards
      const shownOrigins = state.originRegion === 'all' ? ORIGINS : ORIGINS.filter((o) => o.region === state.originRegion);
      document.getElementById('beans-origins-grid').innerHTML = shownOrigins.map((o) => {
        const active = o.id === state.selectedOriginId;
        return `
          <div data-origin-card="${o.id}" class="origin-card cursor-pointer bg-white rounded-2xl p-5 border transition-all flex flex-col justify-between space-y-3 ${
            active ? 'border-caramel ring-2 ring-caramel/20 shadow-md' : 'border-warmborder hover:border-caramel/60 shadow-sm'
          }">
            <div class="space-y-2">
              <div class="flex items-start justify-between gap-2">
                <div>
                  <h3 class="font-bold text-base text-espresso">${o.name}</h3>
                  <div class="text-[11px] text-mocha mt-0.5">${o.subRegions}</div>
                </div>
                <span class="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-linen text-sienna border border-warmborder flex-shrink-0">${o.altitude}</span>
              </div>
              <div class="text-[11px] text-sienna font-medium flex items-center gap-1"><i data-lucide="sprout" class="w-3.5 h-3.5 flex-shrink-0"></i><span>代表品種：${o.varieties}</span></div>
              <div class="flex flex-wrap gap-1.5 pt-0.5">
                ${o.flavors.map((fl) => `<span class="text-[11px] font-medium px-2 py-0.5 rounded-full bg-oat text-espresso border border-warmborder/80">${fl}</span>`).join('')}
              </div>
              <p class="text-xs text-mocha leading-relaxed pt-1">${o.desc}</p>
            </div>
            <div class="flex items-center justify-between pt-2.5 border-t border-warmborder/70 text-xs">
              <span class="text-caramel font-semibold inline-flex items-center gap-1"><i data-lucide="crosshair" class="w-3.5 h-3.5"></i><span>地圖定位</span></span>
              <a href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(o.mapQuery)}" target="_blank" rel="noopener noreferrer" onclick="event.stopPropagation()"
                 class="text-mocha hover:text-espresso font-medium inline-flex items-center gap-1">
                <span>Google 地圖</span><i data-lucide="external-link" class="w-3 h-3"></i>
              </a>
            </div>
          </div>`;
      }).join('');

      document.querySelectorAll('.origin-card').forEach((card) => {
        card.addEventListener('click', () => {
          state.selectedOriginId = card.dataset.originCard;
          renderBeans();
          updateMapMarkersAndSpotlight(true);
          document.getElementById('coffee-belt-map').scrollIntoView({ behavior: 'smooth', block: 'center' });
        });
      });

      // Processing Methods (8)
      document.getElementById('beans-process-grid').innerHTML = PROCESSES.map((p) => {
        const barRow = (label, val) => `
          <div class="flex items-center gap-2 text-[11px]">
            <span class="w-12 text-mocha flex-shrink-0">${label}</span>
            <div class="flex-1 h-2 rounded-full bg-linen overflow-hidden">
              <div class="h-full rounded-full bg-caramel" style="width:${val}%"></div>
            </div>
            <span class="w-7 text-right font-semibold text-espresso tabular-nums">${val}</span>
          </div>`;
        return `
          <div class="bg-white rounded-2xl p-5 border border-warmborder shadow-sm space-y-3">
            <div class="flex items-center justify-between gap-2">
              <h3 class="font-bold text-base text-espresso">${p.name}</h3>
              <span class="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-linen text-sienna border border-warmborder flex-shrink-0">${p.badge}</span>
            </div>
            <div class="text-xs text-mocha space-y-1.5 leading-relaxed">
              <p><strong class="text-espresso">製程：</strong>${p.steps}</p>
              <p><strong class="text-espresso">風味：</strong>${p.flavor}</p>
              <p class="text-sienna/90"><strong>注意 / 風險：</strong>${p.risk}</p>
            </div>
            <div class="space-y-1.5 pt-2 border-t border-warmborder/70">
              ${barRow('明亮酸質', p.bars.acid)}
              ${barRow('熟果甜感', p.bars.sweet)}
              ${barRow('醇厚度', p.bars.body)}
              ${barRow('乾淨度', p.bars.clean)}
            </div>
          </div>`;
      }).join('');

      // Varieties (15)
      document.getElementById('varieties-grid').innerHTML = VARIETIES.map((v) => `
        <div class="bg-white rounded-2xl p-4 border border-warmborder shadow-sm space-y-2">
          <div class="flex items-start justify-between gap-2">
            <h4 class="font-bold text-sm text-espresso">${v.name}</h4>
            <span class="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-linen text-sienna border border-warmborder flex-shrink-0">${v.badge}</span>
          </div>
          <div class="text-[11px] font-medium text-caramel">${v.origin}</div>
          <p class="text-xs text-mocha leading-relaxed">${v.desc}</p>
        </div>`).join('');

      if (state.activeTab === 'beans' && state.beansSub === 'origins') {
        setTimeout(() => {
          initCoffeeMap();
          if (coffeeMap) coffeeMap.invalidateSize();
          updateMapMarkersAndSpotlight(false);
        }, 40);
      } else {
        updateMapMarkersAndSpotlight(false);
      }
      refreshIcons();
    }
