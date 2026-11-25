/* ==========================================================
   i18n.js  -  Trilingual Localization (EN / RU / KZ)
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

      hero_kicker: '✦ Kazakhstan Hospitality Collection · 15 Cities',
      hero_title_1: 'Stay.',
      hero_title_2: 'Explore.',
      hero_title_3: 'Belong.',
      hero_sub: 'Click any city on the map or choose below — from $35 smart capsules to $450 5★ skyline suites across Kazakhstan.',
      map_hint: 'Interactive Map · Click a city pin to switch hotels',

      qd_1: 'Tomorrow · 3 nights',
      qd_2: 'Quick Stay · 1 night',
      qd_3: 'Weekend · 2 nights',
      qd_4: 'Business · 5 nights',

      lbl_city: 'Destination City',
      lbl_in: 'Check-in',
      lbl_out: 'Check-out',
      lbl_tier: 'Budget Category',
      btn_find: 'Find hotels',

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
      stat_3_lbl: '5★ Sky & Spa Suites',

      book_eyebrow: 'Kazakhstan Network Reservation',
      book_title: 'Book your room',
      step_1: 'City, hotel & dates',
      step_2: 'Your details',
      step_3: 'Payment',
      step1_h2: '1 · Destination city, hotel & stay',
      lbl_book_city: 'City (Kazakhstan)',
      lbl_book_hotel: 'Hotel Property',
      lbl_book_in: 'Check-in date',
      lbl_book_out: 'Check-out date',
      lbl_book_room: 'Room category',
      lbl_book_rate: 'Rate plan',
      btn_to_details: 'Continue to your details →',
      summary_title: 'Your booking',
      sum_city: 'City',
      sum_hotel: 'Hotel',
      sum_room: 'Room',
      sum_rate: 'Rate',
      sum_in: 'Check-in',
      sum_out: 'Check-out',
      sum_nights: 'Nights',
      sum_price: 'Nightly price',
      sum_total: 'Estimated total'
    },

    ru: {
      nav_hotels: 'Отели и города',
      nav_book: 'Бронирование',
      nav_my: 'Мои брони',
      nav_staff: 'Панель персонала',
      nav_docs: 'Документация',
      nav_signin: 'Войти',
      nav_logout: 'Выйти',

      hero_kicker: '✦ Коллекция отелей Казахстана · 15 городов',
      hero_title_1: 'Отдых.',
      hero_title_2: 'Комфорт.',
      hero_title_3: 'Статус.',
      hero_sub: 'Нажмите на любой город на карте или выберите из списка — от смарт-капсул за $35 до люксовых панорамных апартаментов 5★ за $450.',
      map_hint: 'Интерактивная карта · Нажмите на город, чтобы сменить отели',

      qd_1: 'Завтра · 3 ночи',
      qd_2: 'Короткий визит · 1 ночь',
      qd_3: 'Выходные · 2 ночи',
      qd_4: 'Командировка · 5 ночей',

      lbl_city: 'Город назначения',
      lbl_in: 'Заезд',
      lbl_out: 'Выезд',
      lbl_tier: 'Ценовая категория',
      btn_find: 'Найти отели',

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
      stat_3_lbl: 'Люкс 5★ и СПА-курорты',

      book_eyebrow: 'Единая система бронирования Казахстана',
      book_title: 'Оформление бронирования',
      step_1: 'Город, отель и даты',
      step_2: 'Данные гостя',
      step_3: 'Оплата',
      step1_h2: '1 · Выбор города, отеля и дат проживания',
      lbl_book_city: 'Город (Казахстан)',
      lbl_book_hotel: 'Отель',
      lbl_book_in: 'Дата заезда',
      lbl_book_out: 'Дата выезда',
      lbl_book_room: 'Категория номера',
      lbl_book_rate: 'Тарифный план',
      btn_to_details: 'Перейти к данным гостя →',
      summary_title: 'Ваша бронь',
      sum_city: 'Город',
      sum_hotel: 'Отель',
      sum_room: 'Номер',
      sum_rate: 'Тариф',
      sum_in: 'Заезд',
      sum_out: 'Выезд',
      sum_nights: 'Ночей',
      sum_price: 'Цена за ночь',
      sum_total: 'Итого к оплате'
    },

    kz: {
      nav_hotels: 'Қонақүйлер мен қалалар',
      nav_book: 'Брондау',
      nav_my: 'Менің брондарым',
      nav_staff: 'Қызметкер панелі',
      nav_docs: 'Құжаттама',
      nav_signin: 'Кіру',
      nav_logout: 'Шығу',

      hero_kicker: '✦ Қазақстан қонақүйлер желісі · 15 қала',
      hero_title_1: 'Жайлылық.',
      hero_title_2: 'Демалыс.',
      hero_title_3: 'Мәртебе.',
      hero_sub: 'Картадан кез келген қаланы таңдаңыз — $35 смарт-бөлмелерден бастап $450 тұратын 5★ панорамалық люкстерге дейін.',
      map_hint: 'Интерактивті карта · Қаланы басып қонақүйлерді көріңіз',

      qd_1: 'Ертең · 3 түн',
      qd_2: 'Қысқа сапар · 1 түн',
      qd_3: 'Демалыс күндері · 2 түн',
      qd_4: 'Іссапар · 5 түн',

      lbl_city: 'Баратын қала',
      lbl_in: 'Келу күні',
      lbl_out: 'Кету күні',
      lbl_tier: 'Баға санаты',
      btn_find: 'Қонақүй табу',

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
      stat_3_lbl: '5★ Люкс және СПА',

      book_eyebrow: 'Қазақстан бойынша бірыңғай брондау',
      book_title: 'Бөлмені брондау',
      step_1: 'Қала, қонақүй және күндер',
      step_2: 'Қонақ деректері',
      step_3: 'Төлем',
      step1_h2: '1 · Қаланы, қонақүйді және күндерді таңдау',
      lbl_book_city: 'Қала (Қазақстан)',
      lbl_book_hotel: 'Қонақүй',
      lbl_book_in: 'Келу күні',
      lbl_book_out: 'Кету күні',
      lbl_book_room: 'Бөлме санаты',
      lbl_book_rate: 'Тариф жоспары',
      btn_to_details: 'Қонақ деректеріне өту →',
      summary_title: 'Сіздің броныңыз',
      sum_city: 'Қала',
      sum_hotel: 'Қонақүй',
      sum_room: 'Бөлме',
      sum_rate: 'Тариф',
      sum_in: 'Келу',
      sum_out: 'Кету',
      sum_nights: 'Түн саны',
      sum_price: 'Түнгі баға',
      sum_total: 'Жалпы сома'
    }
  };

  function getLang() {
    const saved = localStorage.getItem('gs_lang');
    return (saved && DICT[saved]) ? saved : 'en';
  }

  function t(key) {
    const lang = getLang();
    return (DICT[lang] && DICT[lang][key]) || DICT.en[key] || key;
  }

  function applyStaticTranslations() {
    document.querySelectorAll('[data-i18n]').forEach(function (el) {
      const key = el.getAttribute('data-i18n');
      el.textContent = t(key);
    });
  }

  function setLang(lang) {
    if (!DICT[lang]) return;
    localStorage.setItem('gs_lang', lang);
    document.documentElement.lang = lang;
    applyStaticTranslations();
    if (g.UI && g.UI.renderLayout) g.UI.renderLayout();
    window.dispatchEvent(new CustomEvent('gs:langchange', { detail: { lang: lang } }));
  }

  g.I18N = { getLang: getLang, setLang: setLang, t: t, apply: applyStaticTranslations };
  document.addEventListener('DOMContentLoaded', applyStaticTranslations);
})(window);