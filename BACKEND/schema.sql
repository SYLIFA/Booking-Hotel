-- =====================================================================
-- 1. РАСШИРЕНИЕ ДЛЯ ЗАЩИТЫ ОТ ПЕРЕСЕЧЕНИЯ ДАТ (ACID / Integrity)
-- =====================================================================
-- По умолчанию PostgreSQL умеет проверять уникальность только точных значений (UNIQUE).
-- Расширение btree_gist позволяет сравнивать диапазоны дат (daterange)
-- и блокировать пересекающиеся брони на уровне самой базы данных.
CREATE EXTENSION IF NOT EXISTS btree_gist;

-- =====================================================================
-- 2. ТАБЛИЦА КАТЕГОРИЙ НОМЕРОВ (ROOM_TYPES)
-- =====================================================================
-- Соответствует верхней таблице твоей ER-диаграммы.
-- Цена хранится здесь один раз, чтобы не дублировать её в каждом номере.
CREATE TABLE room_types (
    room_type_id SERIAL PRIMARY KEY,
    type_name VARCHAR(50) UNIQUE NOT NULL,
    price_per_night DECIMAL(10, 2) NOT NULL CHECK (price_per_night > 0)
);

-- =====================================================================
-- 3. ТАБЛИЦА НОМЕРОВ ОТЕЛЯ (ROOMS)
-- =====================================================================
-- Связана с room_types через внешний ключ (FK).
-- Добавлено поле room_notes для заметок персонала (например, "рядом с лифтом"),
-- которые отображаются при наведении на плитку номера в staff.html.
CREATE TABLE rooms (
    room_id SERIAL PRIMARY KEY,
    room_number VARCHAR(10) UNIQUE NOT NULL,
    room_type_id INT NOT NULL REFERENCES room_types(room_type_id) ON DELETE RESTRICT,
    room_notes TEXT DEFAULT ''
);

-- =====================================================================
-- 4. ТАБЛИЦА ПОЛЬЗОВАТЕЛЕЙ (USERS)
-- =====================================================================
-- Базовые поля взяты из ER-диаграммы (first_name, last_name, email, phone_number).
-- Добавлены:
--   password_hash — для хранения зашифрованного пароля (никогда не храним в открытом виде)
--   role — разделение прав: 'guest' (обычный клиент) и 'staff' (доступ к staff.html)
CREATE TABLE users (
    user_id SERIAL PRIMARY KEY,
    first_name VARCHAR(50) NOT NULL,
    last_name VARCHAR(50) NOT NULL,
    email VARCHAR(120) UNIQUE NOT NULL,
    phone_number VARCHAR(30) NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(20) NOT NULL DEFAULT 'guest' CHECK (role IN ('guest', 'staff')),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- =====================================================================
-- 5. ТАБЛИЦА БРОНИРОВАНИЙ (BOOKINGS)
-- =====================================================================
-- Связывает пользователей (user_id) и конкретные комнаты (room_id).
-- Добавлены:
--   total_price — фиксированная итоговая цена, рассчитанная сервером при создании
--   special_requests — пожелания гостя ("тихий номер, высокий этаж")
--   idempotency_key — защита от двойного списания при повторном нажатии "Pay"
CREATE TABLE bookings (
    booking_id SERIAL PRIMARY KEY,
    user_id INT NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
    room_id INT NOT NULL REFERENCES rooms(room_id) ON DELETE RESTRICT,
    check_in_date DATE NOT NULL,
    check_out_date DATE NOT NULL,
    total_price DECIMAL(10, 2) NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'CONFIRMED', 'CANCELLED')),
    special_requests TEXT DEFAULT '',
    idempotency_key VARCHAR(100) UNIQUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    -- Проверка корректности дат: выезд должен быть строго позже заезда
    CONSTRAINT valid_dates CHECK (check_out_date > check_in_date),

    -- ГЛАВНАЯ ЗАЩИТА ОТ ДВОЙНОГО БРОНИРОВАНИЯ (CIA -> Integrity):
    -- Запрещает вставлять две активные брони на один room_id, если их даты пересекаются.
    -- '[)' означает: день заезда включен, день выезда свободен (новый гость может заехать в день выезда старого).
    -- WHERE (status != 'CANCELLED') позволяет снова забронировать номер, если прошлую бронь отменили.
    CONSTRAINT no_double_booking EXCLUDE USING gist (
        room_id WITH =,
        daterange(check_in_date, check_out_date, '[)') WITH &&
    ) WHERE (status != 'CANCELLED')
);

-- =====================================================================
-- 6. НАПОЛНЕНИЕ НАЧАЛЬНЫМИ ДАННЫМИ (SEED DATA)
-- =====================================================================
INSERT INTO room_types (type_name, price_per_night) VALUES
('Standard', 90.00),
('Deluxe', 150.00),
('Suite', 250.00);

INSERT INTO rooms (room_number, room_type_id, room_notes) VALUES
('101', 1, 'First floor, near reception'),
('102', 1, 'Standard garden view'),
('103', 1, 'Standard courtyard view'),
('201', 2, 'Quiet room, high floor'),
('202', 2, 'Balcony, city view'),
('204', 2, 'Next to the elevator, noisy at night'),
('301', 3, 'Panoramic mountain view, VIP'),
('302', 3, 'Two-room luxury suite');