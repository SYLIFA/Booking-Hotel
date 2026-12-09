/* ==========================================================
   search.js  -  Resilient KZ Map + Synced City Backgrounds + Catalog
   ========================================================== */
(function () {
  'use strict';

  const DATA = window.HOTEL_DATA || {};
  const CITIES = DATA.KZ_CITIES || [];
  const CATALOG = DATA.HOTELS_CATALOG || [];
  const getPhotos = DATA.getUniquePhotosForCityHotel || function () { return ['']; };

  const UI = window.UI || {
    $: function (s) { return document.querySelector(s); },
    $$: function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); },
    esc: function (s) {
      return String(s == null ? '' : s)
        .replace(/&/g, '&amp;').replace(/</g, '&lt;')
        .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    },
    money: function (n) { return '$' + Number(n || 0).toFixed(0); },
    fmtDate: function (iso) { return iso || ''; }
  };

  const API = window.HotelApi || null;
  const U = (API && API.util) || {
    todayISO: function () { return new Date().toISOString().slice(0, 10); },
    addDays: function (iso, n) {
      const d = new Date(iso + 'T00:00:00');
      d.setDate(d.getDate() + n);
      return d.toISOString().slice(0, 10);
    },
    nightsBetween: function (a, b) {
      const ms = new Date(b + 'T00:00:00') - new Date(a + 'T00:00:00');
      return Math.max(1, Math.round(ms / 86400000));
    },
    isISO: function (s) { return /^\d{4}-\d{2}-\d{2}$/.test(String(s || '')); }
  };

  const CITY_LOCALIZED = {
    Almaty: { en: 'Almaty', ru: 'Алматы', kz: 'Алматы' },
    Astana: { en: 'Astana', ru: 'Астана', kz: 'Астана' },
    Shymkent: { en: 'Shymkent', ru: 'Шымкент', kz: 'Шымкент' },
    Aktau: { en: 'Aktau', ru: 'Актау', kz: 'Ақтау' },
    Atyrau: { en: 'Atyrau', ru: 'Атырау', kz: 'Атырау' },
    Karaganda: { en: 'Karaganda', ru: 'Караганда', kz: 'Қарағанды' },
    Turkestan: { en: 'Turkestan', ru: 'Туркестан', kz: 'Түркістан' },
    Aktobe: { en: 'Aktobe', ru: 'Актобе', kz: 'Ақтөбе' },
    Pavlodar: { en: 'Pavlodar', ru: 'Павлодар', kz: 'Павлодар' },
    Oskemen: { en: 'Oskemen', ru: 'Усть-Каменогорск', kz: 'Өскемен' },
    Semey: { en: 'Semey', ru: 'Семей', kz: 'Семей' },
    Kostanay: { en: 'Kostanay', ru: 'Костанай', kz: 'Қостанай' },
    Kyzylorda: { en: 'Kyzylorda', ru: 'Кызылорда', kz: 'Қызылорда' },
    Taraz: { en: 'Taraz', ru: 'Тараз', kz: 'Тараз' },
    Oral: { en: 'Oral', ru: 'Уральск', kz: 'Орал' }
  };

  function getLang() {
    return (window.I18N && window.I18N.getLang) ? window.I18N.getLang() : 'en';
  }
  function tr(key, fallback) {
    return (window.I18N && window.I18N.t) ? window.I18N.t(key, fallback) : fallback;
  }
  function cityLabel(cityName) {
    const lang = getLang();
    return (CITY_LOCALIZED[cityName] && CITY_LOCALIZED[cityName][lang]) || cityName;
  }

  const citySel = UI.$('#s-city'), cin = UI.$('#s-in'), cout = UI.$('#s-out');
  const tierSel = UI.$('#s-tier'), sortSel = UI.$('#s-sort');
  const cards = UI.$('#room-cards'), err = UI.$('#search-error'), heading = UI.$('#rooms-heading');
  const cityEyebrow = UI.$('#city-address-eyebrow'), countEl = UI.$('#results-count');
  const mapPinsGroup = UI.$('#kz-map-pins'), mapActiveLabel = UI.$('#map-active-city');
  const mapRoutesGroup = UI.$('#kz-map-routes');
  const mapPrevButton = UI.$('#map-city-prev'), mapNextButton = UI.$('#map-city-next');
  const heroCityBg = UI.$('#hero-city-bg'), mapCardBg = UI.$('#kz-map-bg');
  const mapRouteChains = [
    ['Oral', 'Aktobe', 'Kostanay', 'Astana', 'Pavlodar', 'Semey', 'Oskemen'],
    ['Oral', 'Atyrau', 'Aktau'],
    ['Atyrau', 'Aktobe'],
    ['Aktau', 'Kyzylorda', 'Turkestan', 'Shymkent', 'Taraz', 'Almaty'],
    ['Astana', 'Karaganda', 'Almaty'],
    ['Astana', 'Kyzylorda']
  ];

  function applyCityPhotoUrl(url) {
    const cssVal = 'url("' + url + '")';
    if (heroCityBg) heroCityBg.style.backgroundImage = cssVal;
    if (mapCardBg) mapCardBg.style.backgroundImage = cssVal;
  }

  function updateHeroCityBackground(cityName) {
    const info = CITIES.find(function (c) { return c.name === cityName; }) || CITIES[0];
    if (!info) return;

    const slug = info.name.toLowerCase();
    const candidates = [
      'assets/cities/' + slug + '.jpg',
      'assets/cities/' + slug + '.png',
      'assets/cities/' + slug + '.jpeg',
      'assets/cities/' + slug + '.webp',
      info.fallbackBg
    ];

    let idx = 0;
    function tryNext() {
      if (idx >= candidates.length) return;
      const src = candidates[idx++];
      const img = new Image();
      img.onload = function () { applyCityPhotoUrl(src); };
      img.onerror = tryNext;
      img.src = src;
    }
    tryNext();
  }

  function populateCityDropdown() {
    if (!citySel) return;
    const prev = citySel.value || 'Almaty';
    citySel.innerHTML = CITIES.map(function (c) {
      return '<option value="' + UI.esc(c.name) + '">' + UI.esc(cityLabel(c.name)) + '</option>';
    }).join('');
    citySel.value = prev;
  }
  populateCityDropdown();

  const selectedTariff = {};
  CATALOG.forEach(function (h) {
    selectedTariff[h.id] = h.tier === 'luxury' ? 'breakfast_spa' : 'room_only';
  });

  const today = U.todayISO();
  if (cin && cout) {
    cin.min = today;
    cin.value = U.addDays(today, 1);
    cout.min = U.addDays(cin.value, 1);
    cout.value = U.addDays(cin.value, 3);
  }

  function renderMapPins() {
    if (!mapPinsGroup) return;
    const activeCity = (citySel && citySel.value) || 'Almaty';
    if (mapActiveLabel) mapActiveLabel.textContent = cityLabel(activeCity);

    const labelOffsets = {
      Oral: [-14, -16],
      Atyrau: [12, 22],
      Aktau: [14, 8],
      Aktobe: [14, -9],
      Kostanay: [14, -10],
      Astana: [14, -12],
      Karaganda: [14, 10],
      Pavlodar: [14, -10],
      Semey: [-48, -15],
      Oskemen: [12, 26],
      Kyzylorda: [-48, -14],
      Turkestan: [-58, -12],
      Shymkent: [-45, 28],
      Taraz: [14, -12],
      Almaty: [14, -16]
    };

    mapPinsGroup.innerHTML = CITIES.map(function (c) {
      const isSelected = c.name === activeCity;
      const r = isSelected ? 11 : 7;
      const fill = isSelected ? '#c89b3c' : '#ffffff';
      const stroke = isSelected ? '#ffffff' : '#c89b3c';
      const off = labelOffsets[c.name] || [14, 5];
      const tx = c.x + off[0];
      const ty = c.y + off[1];
      const displayName = cityLabel(c.name);

      return '<g class="kz-pin' + (isSelected ? ' is-selected' : '') + '" data-map-city="' + UI.esc(c.name) + '" role="button" tabindex="0" aria-label="' + UI.esc(cityLabel(c.name)) + '" aria-pressed="' + isSelected + '">' +
        '<circle class="kz-pin__hit-target" cx="' + c.x + '" cy="' + c.y + '" r="24"/>' +
        (isSelected ? '<circle cx="' + c.x + '" cy="' + c.y + '" r="21" fill="#c89b3c" fill-opacity="0.38" filter="url(#goldGlow)"/>' : '') +
        '<circle cx="' + c.x + '" cy="' + c.y + '" r="' + r + '" fill="' + fill + '" stroke="' + stroke + '" stroke-width="2.5"/>' +
        '<text x="' + tx + '" y="' + ty + '" fill="' + (isSelected ? '#ffe094' : '#ffffff') + '" stroke="#071917" stroke-width="5" paint-order="stroke" font-size="' + (isSelected ? '23' : '19') + '" font-weight="' + (isSelected ? '700' : '600') + '" font-family="Inter, sans-serif">' + UI.esc(displayName) + '</text>' +
      '</g>';
    }).join('');
  }

  function renderMapRoutes() {
    if (!mapRoutesGroup) return;
    const cityByName = {};
    CITIES.forEach(function (city) { cityByName[city.name] = city; });
    mapRoutesGroup.innerHTML = mapRouteChains.map(function (chain) {
      const points = chain.map(function (name) { return cityByName[name]; }).filter(Boolean);
      if (points.length < 2) return '';
      const path = points.map(function (point, index) {
        return (index ? 'L ' : 'M ') + Number(point.x).toFixed(1) + ',' + Number(point.y).toFixed(1);
      }).join(' ');
      return '<path d="' + path + '"/>';
    }).join('');
  }

  function selectCity(cityName) {
    if (!citySel || !CITIES.some(function (city) { return city.name === cityName; })) return;
    citySel.value = cityName;
    updateCityHeader();
    runLiveSearch();
  }

  function moveMapCity(direction) {
    if (!CITIES.length) return;
    const currentIndex = CITIES.findIndex(function (city) { return city.name === citySel.value; });
    const nextIndex = (Math.max(0, currentIndex) + direction + CITIES.length) % CITIES.length;
    selectCity(CITIES[nextIndex].name);
  }

  if (mapPrevButton) mapPrevButton.addEventListener('click', function () { moveMapCity(-1); });
  if (mapNextButton) mapNextButton.addEventListener('click', function () { moveMapCity(1); });

  let mapSwipeStart = null;
  let suppressMapClickUntil = 0;
  const mapSvg = mapPinsGroup && mapPinsGroup.ownerSVGElement;
  if (mapSvg) {
    mapSvg.addEventListener('pointerdown', function (event) {
      if (event.pointerType === 'touch' || event.pointerType === 'pen') {
        mapSwipeStart = { x: event.clientX, y: event.clientY };
      }
    });
    mapSvg.addEventListener('pointerup', function (event) {
      if (!mapSwipeStart) return;
      const deltaX = event.clientX - mapSwipeStart.x;
      const deltaY = event.clientY - mapSwipeStart.y;
      mapSwipeStart = null;
      if (Math.abs(deltaX) < 56 || Math.abs(deltaX) < Math.abs(deltaY) * 1.25) return;
      suppressMapClickUntil = Date.now() + 400;
      moveMapCity(deltaX < 0 ? 1 : -1);
    });
    mapSvg.addEventListener('pointercancel', function () { mapSwipeStart = null; });
    mapSvg.addEventListener('keydown', function (event) {
      const pin = event.target.closest('[data-map-city]');
      if (!pin || (event.key !== 'Enter' && event.key !== ' ')) return;
      event.preventDefault();
      selectCity(pin.getAttribute('data-map-city'));
    });
  }

  if (mapPinsGroup) {
    mapPinsGroup.addEventListener('click', function (e) {
      if (Date.now() < suppressMapClickUntil) return;
      const pin = e.target.closest('[data-map-city]');
      if (!pin) return;
      selectCity(pin.getAttribute('data-map-city'));
    });
  }

  function syncTierUI(tierValue) {
    if (tierSel) tierSel.value = tierValue;
    UI.$$('#tier-pills .tier-pill').forEach(function (btn) {
      btn.classList.toggle('is-active', btn.getAttribute('data-tier') === tierValue);
    });
  }

  UI.$$('#tier-pills .tier-pill').forEach(function (btn) {
    btn.addEventListener('click', function () {
      syncTierUI(btn.getAttribute('data-tier'));
      renderHotels();
    });
  });

  if (tierSel) {
    tierSel.addEventListener('change', function () {
      syncTierUI(tierSel.value);
      renderHotels();
    });
  }
  if (sortSel) sortSel.addEventListener('change', renderHotels);

  function updateCityHeader() {
    const chosen = (citySel && citySel.value) || 'Almaty';
    const info = CITIES.find(function (c) { return c.name === chosen; }) || CITIES[0];
    if (info) {
      if (cityEyebrow) cityEyebrow.textContent = cityLabel(info.name) + ' · ' + info.address;
      updateHeroCityBackground(info.name);
    }
    renderMapPins();
  }

  if (citySel) {
    citySel.addEventListener('change', function () {
      updateCityHeader();
      runLiveSearch();
    });
  }
  if (cin && cout) {
    cin.addEventListener('change', function () {
      if (!cin.value) return;
      cout.min = U.addDays(cin.value, 1);
      if (!cout.value || cout.value <= cin.value) cout.value = U.addDays(cin.value, 1);
      runLiveSearch();
    });
    cout.addEventListener('change', runLiveSearch);
  }

  UI.$$('#quick-dates .quick-pill').forEach(function (btn) {
    btn.addEventListener('click', function () {
      UI.$$('#quick-dates .quick-pill').forEach(function (b) { b.classList.remove('is-active'); });
      btn.classList.add('is-active');
      const offset = Number(btn.getAttribute('data-days-offset'));
      const nights = Number(btn.getAttribute('data-nights'));
      if (cin && cout) {
        cin.value = U.addDays(today, offset);
        cout.min = U.addDays(cin.value, 1);
        cout.value = U.addDays(cin.value, nights);
      }
      runLiveSearch();
    });
  });

  let lastAvail = null;

  function getFilteredHotels() {
    const chosenTier = (tierSel && tierSel.value) || 'all';
    const sortBy = (sortSel && sortSel.value) || 'price-asc';

    let list = CATALOG.map(function (h, idx) {
      return Object.assign({}, h, { _origIdx: idx });
    });

    if (chosenTier !== 'all') {
      list = list.filter(function (h) { return h.tier === chosenTier; });
    }

    list.sort(function (a, b) {
      if (sortBy === 'price-desc') return b.price - a.price;
      if (sortBy === 'rating-desc') return Number(b.rating) - Number(a.rating);
      return a.price - b.price;
    });

    return list;
  }

  function renderHotels() {
    if (!cards) return;
    const list = getFilteredHotels();
    const chosenCity = (citySel && citySel.value) || 'Almaty';
    const localizedCity = cityLabel(chosenCity);
    const cinVal = cin ? cin.value : U.addDays(today, 1);
    const coutVal = cout ? cout.value : U.addDays(today, 4);
    const nightsCount = lastAvail ? lastAvail.nights : Math.max(1, U.nightsBetween(cinVal, coutVal));

    if (heading) {
      heading.textContent = tr('hotels_in', 'Hotels in') + ' ' + localizedCity + ' (' + UI.fmtDate(cinVal) + ' – ' + UI.fmtDate(coutVal) + ')';
    }
    if (countEl) {
      countEl.textContent = list.length + ' ' + tr('showing_props', 'properties in') + ' ' + localizedCity;
    }

    cards.innerHTML = list.map(function (h) {
      const a = lastAvail && lastAvail.types && lastAvail.types.find(function (x) { return x.room_type_id === h.room_type_id; });
      const isSoldOut = a && a.available === 0;
      const tariff = selectedTariff[h.id] || 'room_only';

      const uniquePhotos = getPhotos(chosenCity, h._origIdx);
      const mainPhoto = uniquePhotos[0];

      const baseNightly = h.price;
      const plusNightly = baseNightly + (h.tier === 'budget' ? 12 : 25);
      const activeNightly = tariff === 'breakfast_spa' ? plusNightly : baseNightly;
      const totalStayPrice = Math.round(activeNightly * nightsCount * 100) / 100;

      const statusText = a
        ? (isSoldOut ? tr('btn_soldout', 'Sold out') : '✓ ' + a.available + ' ' + tr('rooms_left', 'rooms left'))
        : tr('instant_conf', '✓ Instant confirmation');

      const starsHtml = '★'.repeat(h.stars);
      const badgeClass = h.tier === 'budget' ? ' is-budget' : (h.tier === 'luxury' ? ' is-luxury' : '');

      const href = 'booking.html?city=' + encodeURIComponent(chosenCity) +
        '&hotel=' + encodeURIComponent(h.name) +
        '&price=' + activeNightly +
        '&type=' + h.room_type_id +
        (U.isISO(cinVal) && U.isISO(coutVal) ? '&in=' + cinVal + '&out=' + coutVal : '') +
        '&tariff=' + tariff;

      const pills = h.amenities.map(function (am) {
        return '<span class="amenity-pill">' + UI.esc(am) + '</span>';
      }).join('');

      return '<article class="card room-card" data-hotel-card="' + UI.esc(h.id) + '">' +
        '<div class="room-card__media" data-preview="' + UI.esc(h.id) + '" data-orig-idx="' + h._origIdx + '">' +
          '<img src="' + mainPhoto + '" alt="' + UI.esc(h.name + ' ' + localizedCity) + '">' +
          '<span class="room-card__badge' + badgeClass + '">' + UI.esc(h.tierLabel) + '</span>' +
          '<button type="button" class="room-card__zoom" data-preview="' + UI.esc(h.id) + '" data-orig-idx="' + h._origIdx + '">' + UI.esc(tr('btn_photos', '3 Photos')) + '</button>' +
          '<span class="room-card__status' + (isSoldOut ? ' is-soldout' : '') + '">' + UI.esc(statusText) + '</span>' +
        '</div>' +
        '<div class="room-card__body">' +
          '<div class="hotel-meta-row">' +
            '<span class="stars" aria-label="' + h.stars + ' stars">' + starsHtml + '</span>' +
            '<span class="rating-badge">' + UI.esc(h.rating) + ' / 10</span>' +
          '</div>' +
          '<h3>' + UI.esc(h.name) + '</h3>' +
          '<div class="district-line">' + UI.esc(localizedCity + ' · ' + h.district) + '</div>' +
          '<p class="muted small" style="margin:0">' + UI.esc(h.desc) + '</p>' +
          '<div class="room-card__amenities">' + pills + '</div>' +

          '<div class="rate-options">' +
            '<button type="button" class="rate-option' + (tariff === 'room_only' ? ' is-selected' : '') + '" data-select-rate="room_only" data-hotel-id="' + UI.esc(h.id) + '">' +
              '<div><b>' + UI.esc(tr('rate_std_title', 'Standard Stay (Room Only)')) + '</b><span>' + UI.esc(tr('rate_std_sub', 'Free cancellation · Instant booking')) + '</span></div>' +
              '<div class="rate-price">' + UI.money(baseNightly) + '</div>' +
            '</button>' +
            '<button type="button" class="rate-option' + (tariff === 'breakfast_spa' ? ' is-selected' : '') + '" data-select-rate="breakfast_spa" data-hotel-id="' + UI.esc(h.id) + '">' +
              '<div><b>' + UI.esc(tr('rate_spa_title', 'Breakfast & Wellness Pass')) + '</b><span>' + UI.esc(tr('rate_spa_sub', 'Morning buffet + sauna/pool access')) + '</span></div>' +
              '<div class="rate-price">' + UI.money(plusNightly) + '</div>' +
            '</button>' +
          '</div>' +

          '<div class="room-card__footer">' +
            '<div><span class="price">' + UI.money(activeNightly) + ' <small>' + UI.esc(tr('per_night', '/ night')) + '</small></span>' +
            '<div class="small muted">' + nightsCount + ' ' + UI.esc(nightsCount === 1 ? tr('night_total', 'night total:') : tr('nights_total', 'nights total:')) + ' <strong>' + UI.money(totalStayPrice) + '</strong></div>' +
            '</div>' +
            (isSoldOut
              ? '<button class="btn btn--sm" disabled>' + UI.esc(tr('btn_soldout', 'Sold out')) + '</button>'
              : '<a class="btn btn--sm btn--teal" href="' + href + '">' + UI.esc(tr('btn_book', 'Book now →')) + '</a>') +
          '</div>' +
        '</div>' +
      '</article>';
    }).join('');
  }

  if (cards) {
    cards.addEventListener('click', function (e) {
      const rateBtn = e.target.closest('[data-select-rate]');
      if (rateBtn) {
        const hid = rateBtn.getAttribute('data-hotel-id');
        selectedTariff[hid] = rateBtn.getAttribute('data-select-rate');
        renderHotels();
        return;
      }

      const previewEl = e.target.closest('[data-preview]');
      if (previewEl) {
        const hid = previewEl.getAttribute('data-preview');
        const origIdx = Number(previewEl.getAttribute('data-orig-idx') || 0);
        const h = CATALOG.find(function (x) { return x.id === hid; });
        if (!h) return;

        const chosenCity = (citySel && citySel.value) || 'Almaty';
        const photos = getPhotos(chosenCity, origIdx);
        const modal = UI.$('#room-modal');
        const mImg = UI.$('#modal-img');
        const thumbsBox = UI.$('#modal-thumbs');

        if (mImg) mImg.src = photos[0];
        if (thumbsBox) {
          thumbsBox.innerHTML = photos.map(function (src, idx) {
            return '<img src="' + src + '" class="' + (idx === 0 ? 'is-active' : '') + '" data-thumb-src="' + src + '" alt="Photo ' + (idx + 1) + '">';
          }).join('');
        }

        if (UI.$('#modal-badge')) UI.$('#modal-badge').textContent = cityLabel(chosenCity) + ' · ' + h.tierLabel + ' (' + h.stars + '★)';
        if (UI.$('#modal-title')) UI.$('#modal-title').textContent = h.name + ' — ' + UI.money(h.price) + ' ' + tr('per_night', '/ night');
        if (UI.$('#modal-desc')) UI.$('#modal-desc').textContent = h.desc + ' (' + cityLabel(chosenCity) + ' · ' + h.district + ').';
        if (UI.$('#modal-amenities')) {
          UI.$('#modal-amenities').innerHTML = h.amenities.map(function (am) {
            return '<span class="amenity-pill">' + UI.esc(am) + '</span>';
          }).join('');
        }
        if (UI.$('#modal-book-btn')) {
          UI.$('#modal-book-btn').href = 'booking.html?city=' + encodeURIComponent(chosenCity) +
            '&hotel=' + encodeURIComponent(h.name) + '&price=' + h.price + '&type=' + h.room_type_id +
            '&in=' + (cin ? cin.value : '') + '&out=' + (cout ? cout.value : '');
        }
        if (modal) modal.hidden = false;
      }
    });
  }

  const modal = UI.$('#room-modal');
  if (modal) {
    if (UI.$('#modal-close')) {
      UI.$('#modal-close').addEventListener('click', function () { modal.hidden = true; });
    }
    modal.addEventListener('click', function (e) {
      if (e.target === modal) modal.hidden = true;
      const thumb = e.target.closest('[data-thumb-src]');
      if (thumb) {
        if (UI.$('#modal-img')) UI.$('#modal-img').src = thumb.getAttribute('data-thumb-src');
        UI.$$('#modal-thumbs img').forEach(function (im) { im.classList.remove('is-active'); });
        thumb.classList.add('is-active');
      }
    });
  }

  async function runLiveSearch() {
    if (err) err.textContent = '';
    const cinVal = cin ? cin.value : U.addDays(today, 1);
    const coutVal = cout ? cout.value : U.addDays(today, 4);

    if (!U.isISO(cinVal) || !U.isISO(coutVal) || U.nightsBetween(cinVal, coutVal) < 1) {
      if (err) err.textContent = tr('err_dates_home', 'Please choose a valid check-in and check-out date.');
      renderHotels();
      return;
    }
    try {
      const chosenCity = (citySel && citySel.value) || 'Almaty';
      if (API && API.getAvailability) {
        lastAvail = await API.getAvailability(cinVal, coutVal, chosenCity);
      }
      renderHotels();
    } catch (e2) {
      renderHotels();
    }
  }

  const searchForm = UI.$('#search-form');
  if (searchForm) {
    searchForm.addEventListener('submit', function (e) {
      e.preventDefault();
      runLiveSearch();
    });
  }

  window.addEventListener('gs:langchange', function () {
    populateCityDropdown();
    updateCityHeader();
    renderHotels();
  });

  // Hooks used by js/global-search.js (the quick search box on the home page).
  window.GSHome = {
    cityNames: function (name) { return CITY_LOCALIZED[name] || { en: name, ru: name, kz: name }; },
    cityLabel: cityLabel,
    selectCity: function (name) {
      selectCity(name);
      const sec = UI.$('#rooms-heading');
      if (sec && sec.scrollIntoView) sec.scrollIntoView({ behavior: 'smooth', block: 'start' });
    },
    showTier: function (tier) {
      syncTierUI(tier);
      renderHotels();
      const sec = UI.$('#rooms-heading');
      if (sec && sec.scrollIntoView) sec.scrollIntoView({ behavior: 'smooth', block: 'start' });
    },
    focusHotel: function (id) {
      syncTierUI('all');
      renderHotels();
      const card = UI.$('[data-hotel-card="' + id + '"]');
      if (!card) return;
      card.scrollIntoView({ behavior: 'smooth', block: 'center' });
      card.classList.add('is-flash');
      setTimeout(function () { card.classList.remove('is-flash'); }, 2200);
    }
  };

  renderMapRoutes();
  updateCityHeader();
  renderHotels();
  runLiveSearch();
})();