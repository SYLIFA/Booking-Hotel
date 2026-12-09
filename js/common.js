/* ==========================================================
   common.js  -  Helpers + Built-in Trilingual Engine (EN/RU/KZ)
   ========================================================== */
(function (g) {
  'use strict';

  const DICT = {
    en: {
      nav_hotels: 'Hotels & Cities',
      nav_book: 'Book a room',
      nav_my: 'My bookings',
      nav_staff: 'Staff panel',
      nav_docs: 'Project docs',
      nav_signin: 'Sign in',
      nav_logout: 'Logout',

      hero_title_1: 'Stay.',
      hero_title_2: 'Explore.',
      hero_title_3: 'Belong.',
      map_hint: 'Tap a city pin, use arrows or swipe to explore',

      r1_title: '15 Cities · One Network',
      r1_desc: 'Direct reservations across Almaty, Astana, Shymkent, Aktau, Turkestan & 10 more cities.',
      r2_title: 'From $35 to $450 / Night',
      r2_desc: 'Smart capsule rooms, 4★ business boutiques, and flagship 5★ mountain & skyline suites.',
      r3_title: 'Zero Overbooking Lock',
      r3_desc: 'Real-time PostgreSQL room locking with instant confirmation and Booking.com iCal sync.',

      qd_1: 'Tomorrow · 3 nights',
      qd_2: 'Quick Stay · 1 night',
      qd_3: 'Weekend · 2 nights',
      qd_4: 'Business · 5 nights',

      lbl_city: 'Destination City',
      lbl_in: 'Check-in',
      lbl_out: 'Check-out',
      lbl_tier: 'Budget Category',
      btn_find: 'Find hotels',
      lg_welcome: 'Welcome back',
      lg_signin: 'Sign in',
      lg_email: 'Email',
      lg_pass: 'Password',
      lg_signin_btn: 'Sign in',
      lg_accounts_note: 'New guests can create an account on the right. Staff accounts are set up by the system administrator.',
      lg_new: 'New guest',
      lg_create: 'Create an account',
      lg_first: 'First name',
      lg_last: 'Last name',
      lg_phone: 'Phone',
      lg_pass_min: 'Password (min 8 chars)',
      lg_club: 'Subscribe to Grand Stay Club (10% member discount & priority check-in across 15 cities)',
      lg_create_btn: 'Create account',
      lg_err_signin: 'Could not sign in. Please try again.',
      lg_err_create: 'Could not create your account. Please try again.',
      err_dates_home: 'Please choose a valid check-in and check-out date.',
      srch_label: 'Quick search',
      srch_placeholder: 'Search a city, hotel or room category…',
      srch_cities: 'Cities',
      srch_hotels: 'Hotels',
      srch_rooms: 'Room categories',
      srch_none: 'Nothing found for',
      srch_try: 'Try',
      srch_clear: 'Clear search',
      srch_city_sub: 'City · Kazakhstan',
      srch_from: 'from',
      srch_cat_sub: 'hotels in this category',

      tier_all_opt: 'All categories ($35 – $450)',
      tier_budget_opt: 'Budget & Value ($35 – $78)',
      tier_bus_opt: 'Business 4★ ($106 – $145)',
      tier_lux_opt: 'Luxury 5★ ($235 – $450)',

      pill_all: 'All Hotels',
      pill_budget: 'Budget ($35–$78)',
      pill_bus: 'Business 4★ ($106–$145)',
      pill_lux: 'Luxury 5★ ($235–$450)',

      sort_lbl: 'Sort by:',
      sort_asc: 'Price: Low to High (Cheapest first)',
      sort_desc: 'Price: High to Low (Luxury first)',
      sort_rating: 'Guest Rating (Highest first)',

      hotels_in: 'Hotels in',
      showing_props: 'properties in',
      btn_photos: '3 Photos',
      btn_book: 'Book now →',
      btn_soldout: 'Sold out',
      rate_std_title: 'Standard Stay (Room Only)',
      rate_std_sub: 'Free cancellation · Instant booking',
      rate_spa_title: 'Breakfast & Wellness Pass',
      rate_spa_sub: 'Morning buffet + sauna/pool access',
      per_night: '/ night',
      nights_total: 'nights total:',
      night_total: 'night total:',
      rooms_left: 'rooms left',
      instant_conf: '✓ Instant confirmation',
      close_preview: 'Close preview',
      book_this: 'Book this hotel →',

      banner_eyebrow: 'National Hospitality Network',
      banner_title: 'One account, 15 cities, every budget',
      banner_desc: 'From a $35 smart capsule stay near the metro to a $450 penthouse overlooking the Tian-Shan peaks — book instantly with zero overbooking.',
      stat_1_val: 'From $35',
      stat_1_lbl: 'Smart Budget Stays',
      stat_2_val: '15 Cities',
      stat_2_lbl: 'Across Kazakhstan',
      stat_3_val: 'Up to $450',
      stat_3_lbl: '5★ Sky & Spa Suites'
    },

    ru: {
      nav_hotels: 'Отели и города',
      nav_book: 'Бронирование',
      nav_my: 'Мои брони',
      nav_staff: 'Панель персонала',
      nav_docs: 'Документация',
      nav_signin: 'Войти',
      nav_logout: 'Выйти',

      hero_title_1: 'Отдых.',
      hero_title_2: 'Комфорт.',
      hero_title_3: 'Статус.',
      map_hint: 'Нажмите на метку, стрелки или проведите по карте',

      r1_title: '15 городов · Единая сеть',
      r1_desc: 'Прямое бронирование в Алматы, Астане, Шымкенте, Актау, Туркестане и ещё 10 городах РК.',
      r2_title: 'От $35 до $450 за ночь',
      r2_desc: 'Смарт-капсулы, бизнес-отели 4★ и флагманские люксы 5★ с панорамным видом.',
      r3_title: 'Гарантия без овербукинга',
      r3_desc: 'Мгновенная блокировка номера в PostgreSQL и двусторонняя синхронизация с Booking.com.',

      qd_1: 'Завтра · 3 ночи',
      qd_2: 'Короткий визит · 1 ночь',
      qd_3: 'Выходные · 2 ночи',
      qd_4: 'Командировка · 5 ночей',

      lbl_city: 'Город назначения',
      lbl_in: 'Заезд',
      lbl_out: 'Выезд',
      lbl_tier: 'Ценовая категория',
      btn_find: 'Найти отели',
      lg_welcome: 'С возвращением',
      lg_signin: 'Вход',
      lg_email: 'Email',
      lg_pass: 'Пароль',
      lg_signin_btn: 'Войти',
      lg_accounts_note: 'Новые гости могут создать аккаунт справа. Аккаунты сотрудников создаёт администратор системы.',
      lg_new: 'Новый гость',
      lg_create: 'Создать аккаунт',
      lg_first: 'Имя',
      lg_last: 'Фамилия',
      lg_phone: 'Телефон',
      lg_pass_min: 'Пароль (минимум 8 символов)',
      lg_club: 'Подписаться на Grand Stay Club (скидка 10% для участников и приоритетное заселение в 15 городах)',
      lg_create_btn: 'Создать аккаунт',
      lg_err_signin: 'Не удалось войти. Попробуйте ещё раз.',
      lg_err_create: 'Не удалось создать аккаунт. Попробуйте ещё раз.',
      err_dates_home: 'Выберите корректные даты заезда и выезда.',
      srch_label: 'Быстрый поиск',
      srch_placeholder: 'Город, отель или категория номера…',
      srch_cities: 'Города',
      srch_hotels: 'Отели',
      srch_rooms: 'Категории номеров',
      srch_none: 'Ничего не найдено по запросу',
      srch_try: 'Попробуйте',
      srch_clear: 'Очистить поиск',
      srch_city_sub: 'Город · Казахстан',
      srch_from: 'от',
      srch_cat_sub: 'отелей в категории',

      tier_all_opt: 'Все категории ($35 – $450)',
      tier_budget_opt: 'Бюджет и комфорт ($35 – $78)',
      tier_bus_opt: 'Бизнес-класс 4★ ($106 – $145)',
      tier_lux_opt: 'Люкс и курорты 5★ ($235 – $450)',

      pill_all: 'Все отели',
      pill_budget: 'Бюджет ($35–$78)',
      pill_bus: 'Бизнес 4★ ($106–$145)',
      pill_lux: 'Люкс 5★ ($235–$450)',

      sort_lbl: 'Сортировка:',
      sort_asc: 'Цена: сначала дешевые',
      sort_desc: 'Цена: сначала дорогие',
      sort_rating: 'По рейтингу гостей',

      hotels_in: 'Отели в г.',
      showing_props: 'вариантов в г.',
      btn_photos: '3 фото',
      btn_book: 'Забронировать →',
      btn_soldout: 'Мест нет',
      rate_std_title: 'Стандартный тариф (Только номер)',
      rate_std_sub: 'Бесплатная отмена · Мгновенное подтверждение',
      rate_spa_title: 'Завтрак и Wellness-СПА',
      rate_spa_sub: 'Шведский стол утром + бассейн и сауна',
      per_night: '/ ночь',
      nights_total: 'ночей итого:',
      night_total: 'ночь итого:',
      rooms_left: 'номеров свободно',
      instant_conf: '✓ Мгновенная бронь',
      close_preview: 'Закрыть',
      book_this: 'Выбрать этот отель →',

      banner_eyebrow: 'Национальная сеть гостеприимства',
      banner_title: 'Один аккаунт, 15 городов, любой бюджет',
      banner_desc: 'От смарт-номера за $35 в центре города до пентхауса 5★ с видом на пики Тянь-Шаня — бронируйте без овербукинга с защитой PostgreSQL.',
      stat_1_val: 'От $35',
      stat_1_lbl: 'Смарт-бюджет отели',
      stat_2_val: '15 городов',
      stat_2_lbl: 'По всему Казахстану',
      stat_3_val: 'До $450',
      stat_3_lbl: 'Люкс 5★ и СПА-курорты'
    },

    kz: {
      nav_hotels: 'Қонақүйлер мен қалалар',
      nav_book: 'Брондау',
      nav_my: 'Менің брондарым',
      nav_staff: 'Қызметкер панелі',
      nav_docs: 'Құжаттама',
      nav_signin: 'Кіру',
      nav_logout: 'Шығу',

      hero_title_1: 'Жайлылық.',
      hero_title_2: 'Демалыс.',
      hero_title_3: 'Мәртебе.',
      map_hint: 'Белгіні басыңыз, көрсеткілерді не сырғытуды қолданыңыз',

      r1_title: '15 қала · Бірыңғай желі',
      r1_desc: 'Алматы, Астана, Шымкент, Ақтау, Түркістан және тағы 10 қалада тікелей брондау.',
      r2_title: 'Түніне $35-тен $450-ге дейін',
      r2_desc: 'Смарт-капсулалар, 4★ бизнес-бутиктер және 5★ панорамалық люкс бөлмелер.',
      r3_title: 'Овербукингсіз кепілдік',
      r3_desc: 'PostgreSQL дерекқорында лезде бекіту және Booking.com жүйесімен синхрондау.',

      qd_1: 'Ертең · 3 түн',
      qd_2: 'Қысқа сапар · 1 түн',
      qd_3: 'Демалыс күндері · 2 түн',
      qd_4: 'Іссапар · 5 түн',

      lbl_city: 'Баратын қала',
      lbl_in: 'Келу күні',
      lbl_out: 'Кету күні',
      lbl_tier: 'Баға санаты',
      btn_find: 'Қонақүй табу',
      lg_welcome: 'Қайта оралуыңызбен',
      lg_signin: 'Кіру',
      lg_email: 'Email',
      lg_pass: 'Құпия сөз',
      lg_signin_btn: 'Кіру',
      lg_accounts_note: 'Жаңа қонақтар оң жақта аккаунт аша алады. Қызметкер аккаунттарын жүйе әкімшісі жасайды.',
      lg_new: 'Жаңа қонақ',
      lg_create: 'Аккаунт ашу',
      lg_first: 'Аты',
      lg_last: 'Тегі',
      lg_phone: 'Телефон',
      lg_pass_min: 'Құпия сөз (кемінде 8 таңба)',
      lg_club: 'Grand Stay Club-қа жазылу (қатысушыларға 10% жеңілдік және 15 қалада басымдықпен орналасу)',
      lg_create_btn: 'Аккаунт ашу',
      lg_err_signin: 'Кіру мүмкін болмады. Қайталап көріңіз.',
      lg_err_create: 'Аккаунт ашу мүмкін болмады. Қайталап көріңіз.',
      err_dates_home: 'Кіру және шығу күндерін дұрыс таңдаңыз.',
      srch_label: 'Жылдам іздеу',
      srch_placeholder: 'Қала, қонақүй немесе бөлме санаты…',
      srch_cities: 'Қалалар',
      srch_hotels: 'Қонақүйлер',
      srch_rooms: 'Бөлме санаттары',
      srch_none: 'Ештеңе табылмады:',
      srch_try: 'Мысалы',
      srch_clear: 'Іздеуді тазалау',
      srch_city_sub: 'Қала · Қазақстан',
      srch_from: 'бастап',
      srch_cat_sub: 'қонақүй осы санатта',

      tier_all_opt: 'Барлық санаттар ($35 – $450)',
      tier_budget_opt: 'Бюджеттік ($35 – $78)',
      tier_bus_opt: 'Бизнес-класс 4★ ($106 – $145)',
      tier_lux_opt: 'Люкс 5★ ($235 – $450)',

      pill_all: 'Барлық қонақүйлер',
      pill_budget: 'Бюджет ($35–$78)',
      pill_bus: 'Бизнес 4★ ($106–$145)',
      pill_lux: 'Люкс 5★ ($235–$450)',

      sort_lbl: 'Сұрыптау:',
      sort_asc: 'Бағасы: арзанынан қымбатына',
      sort_desc: 'Бағасы: қымбатынан арзанына',
      sort_rating: 'Қонақтар рейтингі бойынша',

      hotels_in: 'Қонақүйлер:',
      showing_props: 'нұсқа табылды ·',
      btn_photos: '3 фото',
      btn_book: 'Брондау →',
      btn_soldout: 'Бос орын жоқ',
      rate_std_title: 'Стандартты тариф (Тек бөлме)',
      rate_std_sub: 'Тегін бас тарту · Лезде растау',
      rate_spa_title: 'Таңғы ас және Wellness-СПА',
      rate_spa_sub: 'Таңғы ас + бассейн мен сауна',
      per_night: '/ түн',
      nights_total: 'түн барлығы:',
      night_total: 'түн барлығы:',
      rooms_left: 'бос бөлме бар',
      instant_conf: '✓ Лезде брондау',
      close_preview: 'Жабу',
      book_this: 'Осы қонақүйді таңдау →',

      banner_eyebrow: 'Ұлттық қонақжайлылық желісі',
      banner_title: 'Бір аккаунт, 15 қала, кез келген бюджет',
      banner_desc: '$35 тұратын смарт-бөлмеден бастап Тянь-Шань шыңдарына қарайтын 5★ пентхаусқа дейін — PostgreSQL қорғауымен овербукингсіз брондаңыз.',
      stat_1_val: '$35-тен',
      stat_1_lbl: 'Смарт-бюджет нөмірлер',
      stat_2_val: '15 қала',
      stat_2_lbl: 'Қазақстан бойынша',
      stat_3_val: '$450-ге дейін',
      stat_3_lbl: '5★ Люкс және СПА'
    }
  };

  function getLang() {
    const saved = localStorage.getItem('gs_lang');
    return (saved && DICT[saved]) ? saved : 'en';
  }

  function t(key, fallback) {
    const lang = getLang();
    return (DICT[lang] && DICT[lang][key]) || DICT.en[key] || fallback || key;
  }

  function applyTranslations() {
    document.querySelectorAll('[data-i18n]').forEach(function (el) {
      const key = el.getAttribute('data-i18n');
      el.textContent = t(key, el.textContent);
    });
  }

  function setLang(lang) {
    if (!DICT[lang]) return;
    localStorage.setItem('gs_lang', lang);
    document.documentElement.lang = lang;
    renderLayout();
    applyTranslations();
    window.dispatchEvent(new CustomEvent('gs:langchange', { detail: { lang: lang } }));
  }

  g.I18N = { getLang: getLang, setLang: setLang, t: t, apply: applyTranslations };

  const $ = function (sel, root) { return (root || document).querySelector(sel); };
  const $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  function esc(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function money(n) { return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(n); }
  function fmtDate(iso) {
    const d = new Date(iso + 'T00:00:00');
    return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
  }
  function chip(status) { return '<span class="chip chip--' + esc(status) + '">' + esc(status) + '</span>'; }

  function toast(message, type) {
    let wrap = $('.toast-wrap');
    if (!wrap) { wrap = document.createElement('div'); wrap.className = 'toast-wrap'; wrap.setAttribute('role', 'status'); document.body.appendChild(wrap); }
    const tEl = document.createElement('div');
    tEl.className = 'toast' + (type === 'bad' ? ' toast--bad' : '');
    tEl.textContent = message;
    wrap.appendChild(tEl);
    setTimeout(function () { tEl.remove(); }, 4000);
  }

  function renderLayout() {
    const current = (location.pathname.split('/').pop() || 'index.html');
    const header = $('#site-header');
    const footer = $('#site-footer');
    const user = g.HotelApi && g.HotelApi.getUser ? g.HotelApi.getUser() : null;
    const activeLang = getLang();

    const menu = [
      ['index.html', t('nav_hotels', 'Hotels & Cities')],
      ['booking.html', t('nav_book', 'Book a room')],
      ['bookings.html', t('nav_my', 'My bookings')]
    ];
    if (user && user.role === 'staff') {
      menu.push(['staff.html', t('nav_staff', 'Staff panel')]);
    }
    menu.push(['docs.html', t('nav_docs', 'Project docs')]);

    if (header) {
      header.className = 'site-header';
      header.innerHTML =
        '<div class="container">' +
        '<a class="brand" href="index.html"><span class="brand-monogram">GS</span>Grand <span class="brand-italic">Stay</span> Hotel</a>' +
        '<nav class="nav" aria-label="Main">' +
        menu.map(function (p) {
          return '<a href="' + p[0] + '"' + (p[0] === current ? ' aria-current="page"' : '') + '>' + esc(p[1]) + '</a>';
        }).join('') +
        '<div class="lang-switch" role="group" aria-label="Language">' +
          ['en', 'ru', 'kz'].map(function (code) {
            return '<button type="button" class="lang-btn' + (activeLang === code ? ' is-active' : '') + '" data-set-lang="' + code + '">' + code.toUpperCase() + '</button>';
          }).join('') +
        '</div>' +
        (user
          ? '<a href="#" id="logout-link" class="nav-user">' + esc(t('nav_logout', 'Logout')) + ' · ' + esc(user.first_name) + '</a>'
          : '<a href="login.html"' + (current === 'login.html' ? ' aria-current="page"' : '') + '>' + esc(t('nav_signin', 'Sign in')) + '</a>') +
        '</nav></div>';

      $$('[data-set-lang]', header).forEach(function (btn) {
        btn.addEventListener('click', function () {
          setLang(btn.getAttribute('data-set-lang'));
        });
      });

      const logoutBtn = $('#logout-link');
      if (logoutBtn) {
        logoutBtn.addEventListener('click', function (e) {
          e.preventDefault();
          g.HotelApi.logout();
        });
      }
    }
    if (footer) {
      footer.className = 'site-footer';
      footer.innerHTML =
        '<div class="container"><div><strong>Grand Stay Hotel Kazakhstan</strong> &middot; 15 Cities Network<br>' +
        'Connected to FastAPI + PostgreSQL (JWT Auth, Turnstile CAPTCHA &amp; Booking.com Sync)</div>' +
        '<div>Course project: Hotel Booking System (KBTU)<br><a href="docs.html">' + esc(t('nav_docs', 'Project documentation')) + '</a></div></div>';
    }
  }

  g.UI = { $: $, $$: $$, esc: esc, money: money, fmtDate: fmtDate, chip: chip, toast: toast, renderLayout: renderLayout };
  document.addEventListener('DOMContentLoaded', function () {
    renderLayout();
    applyTranslations();
  });
})(window);