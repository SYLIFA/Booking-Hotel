/* ==========================================================
   data.js  -  Full Database Seed + Calibrated KZ Map + 15 Cities + Photos
   ========================================================== */
(function (g) {
  'use strict';

  // 1. Базовые категории номеров (необходимы для api.js, booking.js и staff.js)
  const ROOM_TYPES = [
    {
      id: 1,
      code: 'STD',
      name: 'Smart Standard / Capsule',
      base_price: 54,
      capacity: 2,
      total_rooms: 18,
      description: 'Modern soundproofed smart room with queen bed, workspace, and gigabit Wi-Fi.'
    },
    {
      id: 2,
      code: 'BUS',
      name: 'Executive Business 4★',
      base_price: 125,
      capacity: 2,
      total_rooms: 14,
      description: 'Spacious 4-star business room with orthopedic king bed, espresso bar, and spa access.'
    },
    {
      id: 3,
      code: 'LUX',
      name: 'Presidential / Luxury 5★',
      base_price: 310,
      capacity: 4,
      total_rooms: 8,
      description: 'Flagship 5-star panoramic suite with Royal Spa hammam, indoor pool, and butler service.'
    }
  ];

  // 2. Фонд из 40 номеров для PostgreSQL / localStorage движка api.js
  const ROOMS = [];
  for (let i = 1; i <= 40; i++) {
    const floor = Math.ceil(i / 8);
    const num = floor * 100 + ((i - 1) % 8) + 1;
    const typeId = i <= 18 ? 1 : (i <= 32 ? 2 : 3);
    ROOMS.push({
      id: i,
      room_number: String(num),
      room_type_id: typeId,
      floor: floor,
      status: 'available'
    });
  }

  // 3. Демо-аккаунты пользователей для api.js и login.html
  const SEED_USERS = [
    {
      id: 1,
      first_name: 'Sultan',
      last_name: 'Abikhanov',
      email: 's_abikhanov@kbtu.kz',
      password: 'Admin123!',
      phone: '+7 705 688 64 77',
      role: 'staff'
    },
    {
      id: 2,
      first_name: 'Guest',
      last_name: 'Traveler',
      email: 'guest@example.com',
      password: 'Guest123!',
      phone: '+7 701 555 12 34',
      role: 'guest'
    }
  ];

  // 4. Начальные бронирования для демонстрации в Staff Panel и My Bookings
  function isoOffset(days) {
    const d = new Date();
    d.setDate(d.getDate() + days);
    return d.toISOString().slice(0, 10);
  }

  const SEED_BOOKINGS = [
    {
      id: 1001,
      reference: 'GS-2026-8412',
      room_id: 21,
      room_type_id: 2,
      room_type: 'Executive Business 4★',
      city: 'Almaty',
      hotel_name: 'Resident Boutique Hotel',
      guest_name: 'Sultan Abikhanov',
      guest_email: 's_abikhanov@kbtu.kz',
      guest_phone: '+7 705 688 64 77',
      check_in: isoOffset(2),
      check_out: isoOffset(5),
      nights: 3,
      total_price: 375,
      status: 'confirmed',
      notes: 'Almaty · Resident Boutique Hotel'
    },
    {
      id: 1002,
      reference: 'GS-2026-8419',
      room_id: 34,
      room_type_id: 3,
      room_type: 'Presidential / Luxury 5★',
      city: 'Astana',
      hotel_name: 'The Ritz-Carlton Sky Tower',
      guest_name: 'Aigerim Kassymova',
      guest_email: 'a.kassymova@mail.kz',
      guest_phone: '+7 777 410 22 11',
      check_in: isoOffset(1),
      check_out: isoOffset(3),
      nights: 2,
      total_price: 900,
      status: 'pending',
      notes: 'Astana · High floor skyline view'
    }
  ];

  // 5. 15 городов Казахстана с откалиброванными координатами строго внутри карты (viewBox 0 0 1000 500)
  // City markers use the Natural Earth outline's equirectangular projection (48°N) in the 1000×500 SVG viewBox.
  const KZ_CITIES = [
    {
      name: 'Almaty',
      label: 'Almaty (Алматы)',
      address: 'Al-Farabi / Dostyk / Golden Square',
      x: 682.4, y: 380,
      localBg: 'assets/cities/almaty.jpg',
      fallbackBg: 'https://images.unsplash.com/photo-1580619305218-8423a7ef79b4?auto=format&fit=crop&w=1800&q=85'
    },
    {
      name: 'Astana',
      label: 'Astana (Астана)',
      address: 'Mangilik El / Yesil Left Bank',
      x: 582.1, y: 164.8,
      localBg: 'assets/cities/astana.jpg',
      fallbackBg: 'https://images.unsplash.com/photo-1596422846543-75c6fc197f07?auto=format&fit=crop&w=1800&q=85'
    },
    {
      name: 'Shymkent',
      label: 'Shymkent (Шымкент)',
      address: 'Tauke Khan Ave / Dendropark',
      x: 548.7, y: 404.4,
      localBg: 'assets/cities/shymkent.jpg',
      fallbackBg: 'https://images.unsplash.com/photo-1564501049412-61c2a3083791?auto=format&fit=crop&w=1800&q=85'
    },
    {
      name: 'Aktau',
      label: 'Aktau (Актау)',
      address: 'Caspian Seafront / Warm Beach',
      x: 213.6, y: 368.7,
      localBg: 'assets/cities/aktau.jpg',
      fallbackBg: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1800&q=85'
    },
    {
      name: 'Atyrau',
      label: 'Atyrau (Атырау)',
      address: 'Satpayev St / Ural River',
      x: 227.5, y: 275.2,
      localBg: 'assets/cities/atyrau.jpg',
      fallbackBg: 'https://images.unsplash.com/photo-1519501025264-65ba15a82390?auto=format&fit=crop&w=1800&q=85'
    },
    {
      name: 'Karaganda',
      label: 'Karaganda (Караганда)',
      address: 'Bukhar-Zhyrau Ave',
      x: 612.5, y: 201.6,
      localBg: 'assets/cities/karaganda.jpg',
      fallbackBg: 'https://images.unsplash.com/photo-1477959858617-67f85cf4f1df?auto=format&fit=crop&w=1800&q=85'
    },
    {
      name: 'Turkestan',
      label: 'Turkestan (Туркестан)',
      address: 'Silk Road Cultural Quarter',
      x: 524.3, y: 378.3,
      localBg: 'assets/cities/turkestan.jpg',
      fallbackBg: 'https://images.unsplash.com/photo-1548013146-72479768bada?auto=format&fit=crop&w=1800&q=85'
    },
    {
      name: 'Aktobe',
      label: 'Aktobe (Актобе)',
      address: 'Abilkayir Khan Ave',
      x: 323.6, y: 188.6,
      localBg: 'assets/cities/aktobe.jpg',
      fallbackBg: 'https://images.unsplash.com/photo-1449824913935-59a10b8d2000?auto=format&fit=crop&w=1800&q=85'
    },
    {
      name: 'Pavlodar',
      label: 'Pavlodar (Павлодар)',
      address: 'Irtysh Promenade',
      x: 682.8, y: 134.2,
      localBg: 'assets/cities/pavlodar.jpg',
      fallbackBg: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1800&q=85'
    },
    {
      name: 'Oskemen',
      label: 'Oskemen (Усть-Каменогорск)',
      address: 'Kazakhstan St / Altai Gateway',
      x: 785.7, y: 197.7,
      localBg: 'assets/cities/oskemen.jpg',
      fallbackBg: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1800&q=85'
    },
    {
      name: 'Semey',
      label: 'Semey (Семей)',
      address: 'Shakarim Ave',
      x: 742, y: 185.1,
      localBg: 'assets/cities/semey.jpg',
      fallbackBg: 'https://images.unsplash.com/photo-1470770841072-f978cf4d019e?auto=format&fit=crop&w=1800&q=85'
    },
    {
      name: 'Kostanay',
      label: 'Kostanay (Костанай)',
      address: 'Al-Farabi Ave',
      x: 440.2, y: 108.8,
      localBg: 'assets/cities/kostanay.jpg',
      fallbackBg: 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1800&q=85'
    },
    {
      name: 'Kyzylorda',
      label: 'Kyzylorda (Кызылорда)',
      address: 'Aiteke Bi St',
      x: 474.5, y: 336.3,
      localBg: 'assets/cities/kyzylorda.jpg',
      fallbackBg: 'https://images.unsplash.com/photo-1509316785289-025f5b846b35?auto=format&fit=crop&w=1800&q=85'
    },
    {
      name: 'Taraz',
      label: 'Taraz (Тараз)',
      address: 'Tole Bi Ave',
      x: 581, y: 389.2,
      localBg: 'assets/cities/taraz.jpg',
      fallbackBg: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=1800&q=85'
    },
    {
      name: 'Oral',
      label: 'Oral (Уральск)',
      address: 'Nazarbayev Ave',
      x: 217.4, y: 162.8,
      localBg: 'assets/cities/oral.jpg',
      fallbackBg: 'https://images.unsplash.com/photo-1472214103451-9374bd1c798e?auto=format&fit=crop&w=1800&q=85'
    }
  ];

  const UNIQUE_HOTEL_PHOTOS = [
    'https://images.unsplash.com/photo-1555854877-bab0e564b8d5?auto=format&fit=crop&w=900&q=85',
    'https://images.unsplash.com/photo-1611892440504-42a792e24d32?auto=format&fit=crop&w=900&q=85',
    'https://images.unsplash.com/photo-1566665797739-1674de7a421a?auto=format&fit=crop&w=900&q=85',
    'https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=900&q=85',
    'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=900&q=85',
    'https://images.unsplash.com/photo-1578683010236-d716f9a3f461?auto=format&fit=crop&w=900&q=85',
    'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?auto=format&fit=crop&w=900&q=85',
    'https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&w=900&q=85',
    'https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?auto=format&fit=crop&w=900&q=85',
    'https://images.unsplash.com/photo-1595576508898-0ad5c879a061?auto=format&fit=crop&w=900&q=85',
    'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=900&q=85',
    'https://images.unsplash.com/photo-1591088398332-8a7791972843?auto=format&fit=crop&w=900&q=85',
    'https://images.unsplash.com/photo-1571896349842-33c89424de2d?auto=format&fit=crop&w=900&q=85',
    'https://images.unsplash.com/photo-1540541338287-41700207dee6?auto=format&fit=crop&w=900&q=85',
    'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=900&q=85',
    'https://images.unsplash.com/photo-1560185007-cde436f6a4d0?auto=format&fit=crop&w=900&q=85',
    'https://images.unsplash.com/photo-1596394516093-501ba68a0ba6?auto=format&fit=crop&w=900&q=85',
    'https://images.unsplash.com/photo-1564501049412-61c2a3083791?auto=format&fit=crop&w=900&q=85',
    'https://images.unsplash.com/photo-1584132967334-10e028bd69f7?auto=format&fit=crop&w=900&q=85',
    'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=900&q=85',
    'https://images.unsplash.com/photo-1552321554-5fefe8c9ef14?auto=format&fit=crop&w=900&q=85',
    'https://images.unsplash.com/photo-1544161515-4ab6ce6db874?auto=format&fit=crop&w=900&q=85',
    'https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=900&q=85',
    'https://images.unsplash.com/photo-1512918728675-ed5a9ecdebfd?auto=format&fit=crop&w=900&q=85',
    'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=900&q=85',
    'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?auto=format&fit=crop&w=900&q=85',
    'https://images.unsplash.com/photo-1445019980597-93fa8acb246c?auto=format&fit=crop&w=900&q=85',
    'https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?auto=format&fit=crop&w=900&q=85',
    'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=900&q=85',
    'https://images.unsplash.com/photo-1571003123894-1f0594d2b5d9?auto=format&fit=crop&w=900&q=85',
    'https://images.unsplash.com/photo-1568495248636-6432b97bd949?auto=format&fit=crop&w=900&q=85',
    'https://images.unsplash.com/photo-1598928506311-c55ded91a20c?auto=format&fit=crop&w=900&q=85',
    'https://images.unsplash.com/photo-1616594039964-ae9021a400a0?auto=format&fit=crop&w=900&q=85',
    'https://images.unsplash.com/photo-1615874959474-d609969a20ed?auto=format&fit=crop&w=900&q=85',
    'https://images.unsplash.com/photo-1629140727571-9b5c6f6267b4?auto=format&fit=crop&w=900&q=85',
    'https://images.unsplash.com/photo-1631049552057-403cdb8f0658?auto=format&fit=crop&w=900&q=85'
  ];

  function getUniquePhotosForCityHotel(cityName, hotelIndex) {
    const cityIdx = Math.max(0, KZ_CITIES.findIndex(function (c) { return c.name === cityName; }));
    const total = UNIQUE_HOTEL_PHOTOS.length;
    const base = (cityIdx * 7 + hotelIndex * 3) % total;
    return [
      UNIQUE_HOTEL_PHOTOS[base % total],
      UNIQUE_HOTEL_PHOTOS[(base + 1) % total],
      UNIQUE_HOTEL_PHOTOS[(base + 2) % total]
    ];
  }

  const HOTELS_CATALOG = [
    {
      id: 'aq-minisuites',
      name: 'AQ miniSUITES & Capsule Spa',
      stars: 3,
      tier: 'budget',
      tierLabel: 'Budget · Smart Stay',
      price: 35,
      rating: '8.7',
      room_type_id: 1,
      district: 'City Center · Metro Access',
      desc: 'Ultra-clean modern smart pods & compact private rooms with Finnish sauna, lounge kitchen, and gigabit Wi-Fi.',
      amenities: ['Smart Room', 'Sauna Access', 'Fast Wi-Fi', '24/7 Desk']
    },
    {
      id: 'ibis-city',
      name: 'ibis City Center Express',
      stars: 3,
      tier: 'budget',
      tierLabel: 'Budget · International 3★',
      price: 54,
      rating: '8.5',
      room_type_id: 1,
      district: 'Central District · Park View',
      desc: 'Soundproofed SweetBed rooms, vibrant 24/7 lobby bar, and great transport links at an honest budget price.',
      amenities: ['Queen Bed', 'Soundproofed', '24/7 Snacks', 'Free Parking']
    },
    {
      id: 'kazakhstan-heritage',
      name: 'Hotel Kazakhstan Landmark',
      stars: 4,
      tier: 'budget',
      tierLabel: 'Value · Iconic Landmark',
      price: 78,
      rating: '8.6',
      room_type_id: 1,
      district: 'Central Avenue · Panoramic View',
      desc: 'Legendary architectural landmark with panoramic balconies, classic interiors, and walkable access to city squares.',
      amenities: ['Panoramic Balcony', 'City Skyline', 'Lounge Bar', 'Central Location']
    },
    {
      id: 'resident-abay',
      name: 'Resident Boutique Hotel',
      stars: 4,
      tier: 'business',
      tierLabel: 'Mid-Range · Boutique 4★',
      price: 106,
      rating: '9.1',
      room_type_id: 2,
      district: 'Golden Square · Cultural Quarter',
      desc: 'Newly renovated boutique rooms with designer lighting, orthopedic King beds, espresso machines, and rich buffet breakfast.',
      amenities: ['King Bed', 'Espresso Bar', 'Fitness Studio', 'City View']
    },
    {
      id: 'novotel-center',
      name: 'Novotel City Center & Spa',
      stars: 4,
      tier: 'business',
      tierLabel: 'Business · Upper Midscale 4★',
      price: 145,
      rating: '9.0',
      room_type_id: 2,
      district: 'Financial & Diplomatic District',
      desc: 'Contemporary rooms with terrace restaurant, indoor heated lap pool, cedar sauna, and panoramic skyline views.',
      amenities: ['Indoor Pool', 'Cedar Sauna', 'Terrace Dining', 'Executive Desk']
    },
    {
      id: 'swissotel-wellness',
      name: 'Swissôtel Wellness Resort Alatau',
      stars: 5,
      tier: 'luxury',
      tierLabel: 'Luxury · Wellness Resort 5★',
      price: 235,
      rating: '9.4',
      room_type_id: 3,
      district: 'Parkland Sanctuary · Thermal Springs',
      desc: 'Secluded sanctuary surrounded by nature with Pürovel Spa, thermal mineral pools, and private terraces.',
      amenities: ['Thermal Pools', 'Pürovel Spa', 'Park Sanctuary', 'King Suite']
    },
    {
      id: 'rixos-palace',
      name: 'Rixos Grand Palace & Spa',
      stars: 5,
      tier: 'luxury',
      tierLabel: 'Luxury · Classic 5★',
      price: 310,
      rating: '9.5',
      room_type_id: 3,
      district: 'Diplomatic Boulevard',
      desc: 'Opulent 5-star palace featuring French balconies, 2,200 m² Royal Spa with Turkish hammam, indoor pool, and fine dining.',
      amenities: ['Royal Hammam', 'French Balcony', '24/7 Butler', 'Fine Dining']
    },
    {
      id: 'ritz-carlton-sky',
      name: 'The Ritz-Carlton Sky Tower',
      stars: 5,
      tier: 'luxury',
      tierLabel: 'Ultra-Luxury · Skyscraper 5★',
      price: 450,
      rating: '9.7',
      room_type_id: 3,
      district: 'Financial Tower · Top Floors',
      desc: 'Occupying the highest floors above the city with floor-to-ceiling panoramas, Six Senses Spa, and Club Lounge.',
      amenities: ['Floor-to-Ceiling', 'Six Senses Spa', 'Club Lounge', 'Chauffeur Transfer']
    }
  ];

  const RATE_PLANS = {
    room_only: {
      name: 'Flexible Room Only (Standard rate)',
      note: 'Includes free cancellation until 24h before check-in.',
      delta: 0
    },
    breakfast_spa: {
      name: 'Breakfast Buffet & Wellness Spa Pass',
      note: 'Includes daily gourmet breakfast + indoor pool & sauna access.',
      delta: 20
    }
  };

  g.HOTEL_DATA = {
    ROOM_TYPES: ROOM_TYPES,
    ROOMS: ROOMS,
    SEED_USERS: SEED_USERS,
    USERS: SEED_USERS,
    SEED_BOOKINGS: SEED_BOOKINGS,
    BOOKINGS: SEED_BOOKINGS,
    CITIES: KZ_CITIES.map(function (c) { return c.name; }),
    KZ_CITIES: KZ_CITIES,
    HOTELS_CATALOG: HOTELS_CATALOG,
    RATE_PLANS: RATE_PLANS,
    getUniquePhotosForCityHotel: getUniquePhotosForCityHotel
  };
})(typeof globalThis !== 'undefined' ? globalThis : window);