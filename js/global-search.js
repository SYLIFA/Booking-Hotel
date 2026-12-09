/* ==========================================================
   global-search.js - Quick search on the home page.
   One input searches THREE kinds of data at once:
     1) cities           (HOTEL_DATA.KZ_CITIES, names in EN / RU / KZ)
     2) hotels           (HOTEL_DATA.HOTELS_CATALOG)
     3) room categories  (HOTEL_DATA.ROOM_TYPES + hotel tiers)
   Matching ignores case, accents and Cyrillic "ё/е", "ә/а" style variants,
   and works in whichever language the guest types.
   Depends on js/search.js (window.GSHome hooks).
   ========================================================== */
(function (g) {
  'use strict';

  const DATA = g.HOTEL_DATA || {};
  const CITIES = DATA.KZ_CITIES || [];
  const HOTELS = DATA.HOTELS_CATALOG || [];
  const ROOM_TYPES = DATA.ROOM_TYPES || [];

  const input = document.getElementById('gs-input');
  const panel = document.getElementById('gs-list');
  const clearBtn = document.getElementById('gs-clear');
  if (!input || !panel) return;

  // Room categories: names in 3 languages + search keywords.
  const CATEGORIES = [
    { id: 'budget', tier: 'budget', typeId: 1,
      names: { en: 'Budget & Smart Stay', ru: 'Бюджетный / смарт-номер', kz: 'Үнемді / смарт бөлме' },
      words: 'budget cheap capsule smart standard std бюджет дешевый дешёвый капсула смарт стандарт үнемді арзан' },
    { id: 'business', tier: 'business', typeId: 2,
      names: { en: 'Business 4★', ru: 'Бизнес 4★', kz: 'Бизнес 4★' },
      words: 'business executive 4 star бизнес делов іскерлік' },
    { id: 'luxury', tier: 'luxury', typeId: 3,
      names: { en: 'Luxury 5★', ru: 'Люкс 5★', kz: 'Люкс 5★' },
      words: 'luxury presidential suite lux 5 star люкс президентский сьют' }
  ];

  function lang() { return (g.I18N && g.I18N.getLang) ? g.I18N.getLang() : 'en'; }
  function tr(k, d) { return (g.I18N && g.I18N.t) ? g.I18N.t(k, d) : d; }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  // Normalise: lower case, remove accents, fold Kazakh/Russian look-alike letters.
  const FOLD = { 'ё': 'е', 'ә': 'а', 'ғ': 'г', 'қ': 'к', 'ң': 'н', 'ө': 'о', 'ұ': 'у', 'ү': 'у', 'һ': 'х', 'і': 'и', 'й': 'и' };
  function norm(s) {
    return String(s == null ? '' : s).toLowerCase()
      .normalize('NFD').replace(/[̀-ͯ]/g, '')
      .replace(/[ёәғқңөұүһій]/g, function (c) { return FOLD[c] || c; })
      .replace(/\s+/g, ' ').trim();
  }
  // Every query word must appear in the text (order does not matter).
  function matches(text, q) {
    const t = norm(text);
    return q.split(' ').every(function (w) { return t.indexOf(w) !== -1; });
  }
  function score(text, q) {
    const t = norm(text);
    if (t === q) return 0;
    if (t.indexOf(q) === 0) return 1;
    if (t.split(' ').some(function (w) { return w.indexOf(q) === 0; })) return 2;
    return 3;
  }

  // Hotel names are Latin; let guests find them by typing in Cyrillic (Ритц -> ritz).
  const TRANSLIT = { 'а':'a','б':'b','в':'v','г':'g','д':'d','е':'e','ё':'e','ж':'zh','з':'z','и':'i','й':'i','к':'k','л':'l','м':'m','н':'n','о':'o','п':'p','р':'r','с':'s','т':'t','у':'u','ф':'f','х':'h','ц':'ts','ч':'ch','ш':'sh','щ':'sh','ы':'y','э':'e','ю':'yu','я':'ya','ь':'','ъ':'' };
  function translit(q) { return q.replace(/[а-яё]/g, function (c) { return TRANSLIT[c] != null ? TRANSLIT[c] : c; }); }
  function hotelMatches(hay, q) {
    if (matches(hay, q)) return true;
    if (!/[а-яё]/.test(q)) return false;
    const t = translit(q);
    return matches(hay, t) || matches(hay, t.replace(/ts/g, 'z'));
  }

  function cityNames(name) {
    return (g.GSHome && g.GSHome.cityNames) ? g.GSHome.cityNames(name) : { en: name, ru: name, kz: name };
  }

  function search(rawQuery) {
    const q = norm(rawQuery);
    const L = lang();
    if (!q) return null;

    const cities = [];
    CITIES.forEach(function (c) {
      const n = cityNames(c.name);
      const hay = [n.en, n.ru, n.kz, c.address || ''].join(' ');
      if (matches(hay, q)) {
        cities.push({ kind: 'city', key: c.name, title: n[L] || c.name, sub: tr('srch_city_sub', 'City · Kazakhstan'),
          rank: Math.min(score(n.en, q), score(n.ru, q), score(n.kz, q)) });
      }
    });

    const hotels = [];
    HOTELS.forEach(function (h) {
      const hay = [h.name, h.district, h.tierLabel, (h.amenities || []).join(' ')].join(' ');
      if (hotelMatches(hay, q)) {
        hotels.push({ kind: 'hotel', key: h.id, title: h.name,
          sub: h.stars + '★ · ' + h.district + ' · ' + tr('srch_from', 'from') + ' $' + h.price,
          rank: Math.min(score(h.name, q), score(h.name, translit(q)), score(h.name, translit(q).replace(/ts/g, 'z'))) });
      }
    });

    const rooms = [];
    CATEGORIES.forEach(function (c) {
      const rt = ROOM_TYPES.find(function (r) { return r.id === c.typeId; }) || {};
      const hay = [c.names.en, c.names.ru, c.names.kz, c.words, rt.name || '', rt.description || ''].join(' ');
      if (matches(hay, q)) {
        const count = HOTELS.filter(function (h) { return h.tier === c.tier; }).length;
        rooms.push({ kind: 'room', key: c.tier, title: c.names[L] || c.names.en,
          sub: count + ' ' + tr('srch_cat_sub', 'hotels in this category'),
          rank: Math.min(score(c.names.en, q), score(c.names.ru, q), score(c.names.kz, q)) });
      }
    });

    [cities, hotels, rooms].forEach(function (a) { a.sort(function (x, y) { return x.rank - y.rank; }); });
    return { cities: cities.slice(0, 5), hotels: hotels.slice(0, 6), rooms: rooms };
  }

  function mark(text, rawQuery) {
    const words = norm(rawQuery).split(' ').filter(Boolean);
    let out = esc(text);
    // Highlight only when the visible text itself contains the (case-insensitive) word.
    words.forEach(function (w) {
      const re = new RegExp('(' + w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')', 'i');
      out = out.replace(re, '<mark>$1</mark>');
    });
    return out;
  }

  const ICON = { city: '&#9873;', hotel: '&#127976;', room: '&#9733;' };
  let flat = [];
  let active = -1;

  function section(title, items, rawQuery) {
    if (!items.length) return '';
    return '<div class="gsearch__group"><span>' + esc(title) + '</span><span>' + items.length + '</span></div>' +
      items.map(function (it) {
        flat.push(it);
        const idx = flat.length - 1;
        return '<div class="gsearch__item" role="option" id="gs-opt-' + idx + '" data-idx="' + idx + '">' +
          '<span class="gsearch__ico" aria-hidden="true">' + ICON[it.kind] + '</span>' +
          '<span class="gsearch__txt"><b>' + mark(it.title, rawQuery) + '</b><small>' + esc(it.sub) + '</small></span></div>';
      }).join('');
  }

  function render() {
    const raw = input.value;
    clearBtn.hidden = !raw;
    flat = []; active = -1;
    input.removeAttribute('aria-activedescendant');
    const res = search(raw);
    if (!res) { close(); return; }
    let html = section(tr('srch_cities', 'Cities'), res.cities, raw) +
               section(tr('srch_hotels', 'Hotels'), res.hotels, raw) +
               section(tr('srch_rooms', 'Room categories'), res.rooms, raw);
    if (!flat.length) {
      html = '<div class="gsearch__empty">' + esc(tr('srch_none', 'Nothing found for')) + ' <b>&ldquo;' + esc(raw.trim()) + '&rdquo;</b></div>' +
        '<div class="gsearch__hint">' + esc(tr('srch_try', 'Try')) + ':</div><div class="gsearch__chips">' +
        ['Almaty', 'Luxury', 'Ritz'].map(function (s) { return '<button type="button" class="gsearch__chip" data-suggest="' + s + '">' + s + '</button>'; }).join('') + '</div>';
    }
    panel.innerHTML = html;
    open();
  }

  function open() { panel.hidden = false; input.setAttribute('aria-expanded', 'true'); }
  function close() { panel.hidden = true; input.setAttribute('aria-expanded', 'false'); }

  function setActive(i) {
    if (!flat.length) return;
    active = (i + flat.length) % flat.length;
    panel.querySelectorAll('.gsearch__item').forEach(function (el) { el.classList.toggle('is-active', Number(el.dataset.idx) === active); });
    const el = document.getElementById('gs-opt-' + active);
    input.setAttribute('aria-activedescendant', 'gs-opt-' + active);
    if (el && el.scrollIntoView) el.scrollIntoView({ block: 'nearest' });
  }

  function choose(it) {
    if (!it || !g.GSHome) return;
    close();
    if (it.kind === 'city') { g.GSHome.selectCity(it.key); input.value = it.title; }
    else if (it.kind === 'room') { g.GSHome.showTier(it.key); input.value = it.title; }
    else if (it.kind === 'hotel') { g.GSHome.focusHotel(it.key); input.value = it.title; }
    clearBtn.hidden = !input.value;
  }

  input.addEventListener('input', render);
  input.addEventListener('focus', function () { if (input.value) render(); });
  input.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowDown') { e.preventDefault(); if (panel.hidden) render(); setActive(active + 1); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setActive(active - 1); }
    else if (e.key === 'Enter') {
      if (!panel.hidden && flat.length) { e.preventDefault(); choose(flat[active >= 0 ? active : 0]); }
    } else if (e.key === 'Escape') { close(); }
  });
  panel.addEventListener('mousedown', function (e) { e.preventDefault(); });
  panel.addEventListener('click', function (e) {
    const chip = e.target.closest('[data-suggest]');
    if (chip) { input.value = chip.getAttribute('data-suggest'); render(); input.focus(); return; }
    const item = e.target.closest('.gsearch__item');
    if (item) choose(flat[Number(item.dataset.idx)]);
  });
  clearBtn.addEventListener('click', function () { input.value = ''; render(); input.focus(); });
  document.addEventListener('click', function (e) { if (!e.target.closest('#gsearch')) close(); });

  function applyStatic() {
    input.placeholder = tr('srch_placeholder', input.placeholder);
    clearBtn.setAttribute('aria-label', tr('srch_clear', 'Clear search'));
  }
  g.addEventListener('gs:langchange', function () { applyStatic(); if (input.value) render(); });
  applyStatic();

  // Small testable surface.
  g.GSSearch = { search: search, norm: norm };
})(window);
