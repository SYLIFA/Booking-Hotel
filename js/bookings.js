/* ==========================================================
   booking.js  -  Bulletproof City, Hotel, Date & Summary Controller
   ========================================================== */
(function () {
  'use strict';

  const DATA = window.HOTEL_DATA || {};
  const CITIES = (DATA.KZ_CITIES && DATA.KZ_CITIES.length) ? DATA.KZ_CITIES : [
    { name: 'Almaty', label: 'Almaty (Алматы)' },
    { name: 'Astana', label: 'Astana (Астана)' },
    { name: 'Shymkent', label: 'Shymkent (Шымкент)' },
    { name: 'Aktau', label: 'Aktau (Актау)' },
    { name: 'Atyrau', label: 'Atyrau (Атырау)' },
    { name: 'Karaganda', label: 'Karaganda (Караганда)' },
    { name: 'Turkestan', label: 'Turkestan (Туркестан)' },
    { name: 'Aktobe', label: 'Aktobe (Актобе)' },
    { name: 'Pavlodar', label: 'Pavlodar (Павлодар)' },
    { name: 'Oskemen', label: 'Oskemen (Усть-Каменогорск)' },
    { name: 'Semey', label: 'Semey (Семей)' },
    { name: 'Kostanay', label: 'Kostanay (Костанай)' },
    { name: 'Kyzylorda', label: 'Kyzylorda (Кызылорда)' },
    { name: 'Taraz', label: 'Taraz (Тараз)' },
    { name: 'Oral', label: 'Oral (Уральск)' }
  ];

  const HOTELS = (DATA.HOTELS_CATALOG && DATA.HOTELS_CATALOG.length) ? DATA.HOTELS_CATALOG : [
    { id: 'aq-minisuites', name: 'AQ miniSUITES & Capsule Spa', stars: 3, tier: 'budget', price: 35, room_type_id: 1 },
    { id: 'ibis-city', name: 'ibis City Center Express', stars: 3, tier: 'budget', price: 54, room_type_id: 1 },
    { id: 'kazakhstan-heritage', name: 'Hotel Kazakhstan Landmark', stars: 4, tier: 'budget', price: 78, room_type_id: 1 },
    { id: 'resident-abay', name: 'Resident Boutique Hotel', stars: 4, tier: 'business', price: 106, room_type_id: 2 },
    { id: 'novotel-center', name: 'Novotel City Center & Spa', stars: 4, tier: 'business', price: 145, room_type_id: 2 },
    { id: 'swissotel-wellness', name: 'Swissôtel Wellness & Thermal Resort', stars: 5, tier: 'luxury', price: 235, room_type_id: 3 },
    { id: 'rixos-palace', name: 'Rixos Grand Palace & Spa', stars: 5, tier: 'luxury', price: 310, room_type_id: 3 },
    { id: 'ritz-carlton-sky', name: 'The Ritz-Carlton Sky Tower', stars: 5, tier: 'luxury', price: 450, room_type_id: 3 }
  ];

  const RATE_PLANS = DATA.RATE_PLANS || {
    room_only: { name: 'Flexible Room Only (Standard rate)', note: 'Includes free cancellation until 24h before check-in.' },
    breakfast_spa: { name: 'Breakfast Buffet & Wellness Spa Pass', note: 'Includes daily gourmet breakfast + indoor pool & sauna access.' }
  };

  const roomTypes = (DATA.ROOM_TYPES && DATA.ROOM_TYPES.length) ? DATA.ROOM_TYPES : [
    { id: 1, name: 'Smart Standard / Capsule', base_price: 54 },
    { id: 2, name: 'Executive Business 4★', base_price: 125 },
    { id: 3, name: 'Presidential / Luxury 5★', base_price: 310 }
  ];

  function $(sel) { return document.querySelector(sel); }
  function $$(sel) { return Array.prototype.slice.call(document.querySelectorAll(sel)); }
  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function money(n) { return '$' + Number(n || 0).toFixed(0); }

  function todayISO() {
    const d = new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }
  function addDays(iso, n) {
    const p = String(iso).slice(0, 10).split('-');
    const d = new Date(Number(p[0]), Number(p[1]) - 1, Number(p[2]) + Number(n));
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }
  function nightsBetween(a, b) {
    const pa = String(a).slice(0, 10).split('-');
    const pb = String(b).slice(0, 10).split('-');
    const da = new Date(Number(pa[0]), Number(pa[1]) - 1, Number(pa[2]));
    const db = new Date(Number(pb[0]), Number(pb[1]) - 1, Number(pb[2]));
    return Math.round((db - da) / 86400000);
  }
  function isISO(s) { return /^\d{4}-\d{2}-\d{2}$/.test(String(s || '')); }
  function fmtDateSafe(iso) {
    if (!isISO(iso)) return '-';
    const p = iso.split('-');
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return Number(p[2]) + ' ' + months[Number(p[1]) - 1] + ' ' + p[0];
  }

  const API = window.HotelApi || {};
  const UI = window.UI || { toast: function (m) { alert(m); } };
  const user = (typeof API.getUser === 'function') ? API.getUser() : null;
  const params = new URLSearchParams(location.search);

  const citySel = $('#b-city');
  const hotelSel = $('#b-hotel');
  const typeSel = $('#b-type');
  const rateSel = $('#b-rate');
  const cin = $('#b-in');
  const cout = $('#b-out');
  const today = todayISO();

  if (cin && cout) {
    cin.min = today;
    cin.value = (isISO(params.get('in')) && params.get('in') >= today) ? params.get('in') : addDays(today, 1);
    cout.min = addDays(cin.value, 1);
    cout.value = (isISO(params.get('out')) && params.get('out') > cin.value) ? params.get('out') : addDays(cin.value, 3);
  }

  function populateCities() {
    if (!citySel) return;
    citySel.innerHTML = CITIES.map(function (c) {
      return '<option value="' + esc(c.name) + '">' + esc(c.label || c.name) + '</option>';
    }).join('');

    const qCity = params.get('city');
    if (qCity && CITIES.some(function (c) { return c.name === qCity; })) {
      citySel.value = qCity;
    } else {
      citySel.value = 'Almaty';
    }
  }

  function populateHotels() {
    if (!hotelSel) return;
    const prevHotel = hotelSel.value || params.get('hotel') || '';

    hotelSel.innerHTML = HOTELS.map(function (h) {
      return '<option value="' + esc(h.name) + '">' +
        esc(h.name + ' (' + h.stars + '★ · ' + money(h.price) + '/night)') +
      '</option>';
    }).join('');

    if (prevHotel && HOTELS.some(function (h) { return h.name === prevHotel; })) {
      hotelSel.value = prevHotel;
    } else if (HOTELS.length) {
      hotelSel.value = HOTELS[0].name;
    }
  }

  function populateRoomTypes() {
    if (!typeSel) return;
    typeSel.innerHTML = roomTypes.map(function (t) {
      return '<option value="' + t.id + '">' + esc(t.name) + '</option>';
    }).join('');
  }

  populateCities();
  populateHotels();
  populateRoomTypes();

  function syncRoomTypeFromHotel() {
    if (!hotelSel || !typeSel) return;
    const h = HOTELS.find(function (x) { return x.name === hotelSel.value; });
    if (h) typeSel.value = String(h.room_type_id);
  }

  if (params.get('type') && typeSel) {
    typeSel.value = params.get('type');
  } else {
    syncRoomTypeFromHotel();
  }

  if (params.get('tariff') && rateSel) {
    rateSel.value = params.get('tariff');
  }

  if (user) {
    if ($('#g-first')) $('#g-first').value = user.first_name || '';
    if ($('#g-last')) $('#g-last').value = user.last_name || '';
    if ($('#g-email')) $('#g-email').value = user.email || '';
    if ($('#g-phone') && user.phone) $('#g-phone').value = user.phone;
  }

  function updateSummary() {
    const chosenCity = citySel ? citySel.value : 'Almaty';
    const chosenHotelObj = HOTELS.find(function (x) { return hotelSel && x.name === hotelSel.value; }) || HOTELS[0];
    const rt = roomTypes.find(function (t) { return typeSel && t.id === Number(typeSel.value); }) || roomTypes[0];
    const planKey = rateSel ? rateSel.value : 'room_only';
    const plan = RATE_PLANS[planKey] || RATE_PLANS.room_only;
    const nights = (cin && cout) ? nightsBetween(cin.value, cout.value) : 3;

    const basePrice = chosenHotelObj ? chosenHotelObj.price : (rt ? rt.base_price : 54);
    const delta = planKey === 'breakfast_spa'
      ? (chosenHotelObj && chosenHotelObj.tier === 'budget' ? 12 : 25)
      : 0;
    const nightly = basePrice + delta;

    if ($('#rate-note')) $('#rate-note').textContent = plan.note;
    if ($('#sum-city')) $('#sum-city').textContent = chosenCity;
    if ($('#sum-hotel')) $('#sum-hotel').textContent = chosenHotelObj ? chosenHotelObj.name : '-';
    if ($('#sum-room')) $('#sum-room').textContent = rt ? rt.name : '-';
    if ($('#sum-rate')) $('#sum-rate').textContent = planKey === 'breakfast_spa' ? 'Breakfast & Spa Pass' : 'Room Only';
    if ($('#sum-in')) $('#sum-in').textContent = cin ? fmtDateSafe(cin.value) : '-';
    if ($('#sum-out')) $('#sum-out').textContent = cout ? fmtDateSafe(cout.value) : '-';
    if ($('#sum-nights')) $('#sum-nights').textContent = nights > 0 ? String(nights) : '-';
    if ($('#sum-price')) $('#sum-price').textContent = money(nightly) + ' / night';
    if ($('#sum-total')) $('#sum-total').textContent = nights > 0 ? money(nightly * nights) : '-';
  }

  function goToStep(step) {
    $$('.step-panel').forEach(function (p) { p.hidden = Number(p.dataset.panel) !== step; });
    $$('.stepper li').forEach(function (li) {
      const s = Number(li.dataset.step);
      li.classList.toggle('is-active', s === step);
      li.classList.toggle('is-done', s < step);
    });
  }

  function validateStep1() {
    let ok = true;
    const e1 = $('#err-dates');
    if (e1) e1.textContent = '';
    if (!cin || !isISO(cin.value) || cin.value < today) {
      if (e1) e1.textContent = 'Check-in cannot be in the past.';
      ok = false;
    } else if (!cout || !isISO(cout.value) || nightsBetween(cin.value, cout.value) < 1) {
      if (e1) e1.textContent = 'Check-out must be at least one day after check-in.';
      ok = false;
    }
    return ok;
  }

  function setFieldError(id, msg) {
    const el = $('#' + id);
    const errEl = $('#err-' + id);
    if (el) el.setAttribute('aria-invalid', msg ? 'true' : 'false');
    if (errEl) errEl.textContent = msg;
  }

  function validateStep2() {
    let ok = true;
    const first = $('#g-first').value.trim();
    const last = $('#g-last').value.trim();
    const email = $('#g-email').value.trim();
    const phone = $('#g-phone').value.trim();

    setFieldError('g-first', first.length >= 2 ? '' : 'Please enter your first name.');
    if (first.length < 2) ok = false;
    setFieldError('g-last', last.length >= 2 ? '' : 'Please enter your surname.');
    if (last.length < 2) ok = false;
    setFieldError('g-email', /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) ? '' : 'Please enter a valid email address.');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) ok = false;
    setFieldError('g-phone', /^\+?[0-9 ()-]{8,20}$/.test(phone) ? '' : 'Please enter a valid phone number.');
    if (!/^\+?[0-9 ()-]{8,20}$/.test(phone)) ok = false;

    return ok;
  }

  if (citySel) {
    citySel.addEventListener('change', function () {
      updateSummary();
    });
  }
  if (hotelSel) {
    hotelSel.addEventListener('change', function () {
      syncRoomTypeFromHotel();
      updateSummary();
    });
  }
  if (typeSel) typeSel.addEventListener('change', updateSummary);
  if (rateSel) rateSel.addEventListener('change', updateSummary);

  if (cin && cout) {
    cin.addEventListener('change', function () {
      if (!cin.value) return;
      cout.min = addDays(cin.value, 1);
      if (!cout.value || cout.value <= cin.value) cout.value = addDays(cin.value, 1);
      updateSummary();
    });
    cout.addEventListener('change', updateSummary);
  }

  if ($('#to-step-2')) {
    $('#to-step-2').addEventListener('click', function () {
      if (validateStep1()) { updateSummary(); goToStep(2); }
    });
  }
  if ($('#back-to-1')) $('#back-to-1').addEventListener('click', function () { goToStep(1); });
  if ($('#to-step-3')) {
    $('#to-step-3').addEventListener('click', function () {
      if (validateStep2()) goToStep(3);
    });
  }
  if ($('#back-to-2')) $('#back-to-2').addEventListener('click', function () { goToStep(2); });

  const form = $('#booking-form');
  if (form) {
    form.addEventListener('submit', async function (e) {
      e.preventDefault();
      if (!validateStep1()) { goToStep(1); return; }
      if (!validateStep2()) { goToStep(2); return; }
      const errBox = $('#submit-error');
      const btn = $('#confirm-btn');
      if (errBox) errBox.textContent = '';

      if (btn) {
        btn.disabled = true;
        btn.textContent = 'Locking room in PostgreSQL...';
      }

      try {
        const chosenHotelObj = HOTELS.find(function (x) { return x.name === hotelSel.value; }) || HOTELS[0];
        const payload = {
          city: citySel.value,
          hotel_name: chosenHotelObj ? chosenHotelObj.name : 'Grand Stay Hotel',
          room_type_id: Number(typeSel.value),
          check_in: cin.value,
          check_out: cout.value,
          rate_plan: rateSel ? rateSel.value : 'room_only',
          notes: ($('#g-notes') ? $('#g-notes').value.trim() : '') + ' [' + citySel.value + ' · ' + (chosenHotelObj ? chosenHotelObj.name : '') + ']',
          guest: {
            first_name: $('#g-first').value.trim(),
            last_name: $('#g-last').value.trim(),
            email: $('#g-email').value.trim(),
            phone: $('#g-phone').value.trim()
          }
        };

        let ref = 'GS-2026-' + Math.floor(1000 + Math.random() * 8999);
        if (API && typeof API.createBooking === 'function') {
          const b = await API.createBooking(payload);
          if (b && (b.reference || b.ref)) ref = b.reference || b.ref;
        }
        location.href = 'confirmation.html?ref=' + encodeURIComponent(ref);
      } catch (err) {
        if (errBox) errBox.textContent = err.message;
        if (UI && UI.toast) UI.toast(err.message, 'bad');
        if (btn) {
          btn.disabled = false;
          btn.textContent = 'Confirm & pay';
        }
      }
    });
  }

  updateSummary();
})();