from fastapi import FastAPI, HTTPException, Depends, Header
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import PlainTextResponse
from pydantic import BaseModel, ConfigDict
from datetime import date, datetime, timedelta, timezone
import psycopg2
from psycopg2.extras import RealDictCursor
import hashlib
import hmac
import base64
import json
import os
import urllib.request
import urllib.parse

app = FastAPI(title="Grand Stay Hotel Kazakhstan API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

DB_URL = os.environ.get("DATABASE_URL")
JWT_SECRET = os.environ.get("JWT_SECRET")
if not DB_URL:
    raise RuntimeError("Set the DATABASE_URL environment variable before starting the API.")
if not JWT_SECRET:
    raise RuntimeError("Set the JWT_SECRET environment variable before starting the API.")

TURNSTILE_SECRET_KEY = "1x0000000000000000000000000000000AA"

KAZAKHSTAN_CITIES = [
    "Almaty", "Astana", "Shymkent", "Karaganda", "Aktobe",
    "Atyrau", "Aktau", "Pavlodar", "Oskemen", "Semey",
    "Kostanay", "Kyzylorda", "Taraz", "Oral", "Turkestan"
]

HOTEL_RATES = {
    "AQ miniSUITES & Capsule Spa": 35.0,
    "ibis City Center Express": 54.0,
    "Hotel Kazakhstan Landmark": 78.0,
    "Resident Boutique Hotel": 106.0,
    "Novotel City Center & Spa": 145.0,
    "Swissôtel Wellness Resort Alatau": 235.0,
    "Rixos Grand Palace & Spa": 310.0,
    "The Ritz-Carlton Sky Tower": 450.0,
}


def hash_password(password: str) -> str:
    return "sha256$" + hashlib.sha256(password.encode("utf-8")).hexdigest()


def verify_password(plain_password: str, stored_hash: str) -> bool:
    if not stored_hash:
        return False
    if stored_hash.startswith("sha256$"):
        return hmac.compare_digest(stored_hash, hash_password(plain_password))
    try:
        from passlib.context import CryptContext
        pwd_ctx = CryptContext(schemes=["bcrypt"], deprecated="auto")
        return pwd_ctx.verify(plain_password, stored_hash)
    except Exception:
        return plain_password == stored_hash


def _b64url_encode(data: bytes) -> str:
    return base64.urlsafe_b64encode(data).rstrip(b"=").decode("ascii")


def _b64url_decode(data: str) -> bytes:
    padding = "=" * (-len(data) % 4)
    return base64.urlsafe_b64decode(data + padding)


def create_access_token(user: dict) -> str:
    header = _b64url_encode(json.dumps({"alg": "HS256", "typ": "JWT"}).encode("utf-8"))
    payload_data = {
        "sub": str(user["user_id"]),
        "email": user["email"],
        "role": user["role"],
        "name": f"{user['first_name']} {user['last_name']}",
        "exp": int((datetime.now(timezone.utc) + timedelta(hours=12)).timestamp())
    }
    payload = _b64url_encode(json.dumps(payload_data).encode("utf-8"))
    signing_input = f"{header}.{payload}".encode("ascii")
    signature = _b64url_encode(hmac.new(JWT_SECRET.encode("utf-8"), signing_input, hashlib.sha256).digest())
    return f"{header}.{payload}.{signature}"


def decode_access_token(token: str) -> dict:
    try:
        parts = token.split(".")
        if len(parts) != 3:
            raise ValueError("Invalid token format")
        header_b64, payload_b64, sig_b64 = parts
        signing_input = f"{header_b64}.{payload_b64}".encode("ascii")
        expected_sig = _b64url_encode(hmac.new(JWT_SECRET.encode("utf-8"), signing_input, hashlib.sha256).digest())
        if not hmac.compare_digest(sig_b64, expected_sig):
            raise ValueError("Invalid signature")
        payload = json.loads(_b64url_decode(payload_b64).decode("utf-8"))
        if payload.get("exp", 0) < int(datetime.now(timezone.utc).timestamp()):
            raise HTTPException(status_code=401, detail="Срок действия сессии истек. Войдите снова.")
        return payload
    except HTTPException:
        raise
    except Exception:
        raise HTTPException(status_code=401, detail="Недействительный токен авторизации.")


def get_db():
    return psycopg2.connect(DB_URL, cursor_factory=RealDictCursor)


def seed_demo_account(cur, account_type: str) -> bool:
    prefix = f"DEMO_{account_type.upper()}"
    email = os.environ.get(f"{prefix}_EMAIL", "").strip().lower()
    password = os.environ.get(f"{prefix}_PASSWORD", "")

    if not email and not password:
        return False
    if not email or not password:
        raise RuntimeError(f"Set both {prefix}_EMAIL and {prefix}_PASSWORD to seed this demo account.")

    role = "staff" if account_type == "staff" else "guest"
    first_name = os.environ.get(f"{prefix}_FIRST_NAME", "Demo")
    last_name = os.environ.get(f"{prefix}_LAST_NAME", account_type.title())
    phone_number = os.environ.get(f"{prefix}_PHONE", "")
    cur.execute("""
        INSERT INTO users (first_name, last_name, email, phone_number, password_hash, role)
        VALUES (%s, %s, %s, %s, %s, %s)
        ON CONFLICT (email) DO UPDATE
        SET first_name = EXCLUDED.first_name,
            last_name = EXCLUDED.last_name,
            phone_number = EXCLUDED.phone_number,
            password_hash = EXCLUDED.password_hash,
            role = EXCLUDED.role;
    """, (first_name, last_name, email, phone_number, hash_password(password), role))
    return True


@app.on_event("startup")
def startup_init():
    try:
        conn = get_db()
        cur = conn.cursor()
        cur.execute("ALTER TABLE bookings ADD COLUMN IF NOT EXISTS city VARCHAR(60) DEFAULT 'Almaty';")

        seeded_accounts = [
            seed_demo_account(cur, account_type)
            for account_type in ("staff", "guest")
        ]

        conn.commit()
        cur.close()
        conn.close()
        print(f"PostgreSQL connected; configured demo accounts: {sum(seeded_accounts)}.")
    except Exception as e:
        print("DB startup warning:", e)


def verify_captcha(token: str = ""):
    if not token or token in ("local-dev", "bypass"):
        return
    try:
        data = urllib.parse.urlencode({"secret": TURNSTILE_SECRET_KEY, "response": token}).encode("utf-8")
        req = urllib.request.Request("https://challenges.cloudflare.com/turnstile/v0/siteverify", data=data)
        with urllib.request.urlopen(req, timeout=4) as resp:
            result = json.loads(resp.read().decode("utf-8"))
            if not result.get("success"):
                raise HTTPException(status_code=400, detail="Ошибка проверки капчи.")
    except HTTPException:
        raise
    except Exception:
        return


def get_current_user(authorization: str | None = Header(default=None)) -> dict:
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Требуется авторизация (войдите в аккаунт).")
    token = authorization.split(" ", 1)[1]
    return decode_access_token(token)


def require_staff(user: dict = Depends(get_current_user)) -> dict:
    if user.get("role") != "staff":
        raise HTTPException(status_code=403, detail="Доступ запрещен: нужны права персонала (staff).")
    return user


class UserRegister(BaseModel):
    model_config = ConfigDict(extra="ignore")
    first_name: str = "Guest"
    last_name: str = "User"
    email: str
    phone_number: str = ""
    phone: str = ""
    password: str
    captcha_token: str = ""


class UserLogin(BaseModel):
    model_config = ConfigDict(extra="ignore")
    email: str
    password: str
    captcha_token: str = ""


class BookingCreate(BaseModel):
    city: str = "Almaty"
    room_type_id: int
    check_in_date: date
    check_out_date: date
    special_requests: str = ""
    payment_token: str
    idempotency_key: str


class ICalImportRequest(BaseModel):
    city: str = "Almaty"
    room_number: str
    ical_url: str = ""
    sim_guest_name: str = ""
    sim_check_in: date | None = None
    sim_check_out: date | None = None


class RoomCreate(BaseModel):
    room_number: str
    room_type_id: int
    room_notes: str = ""


class RoomUpdate(BaseModel):
    room_number: str | None = None
    room_type_id: int | None = None
    room_notes: str | None = None


@app.get("/")
def root():
    return {"message": "Grand Stay Hotel Kazakhstan API is running!", "cities": len(KAZAKHSTAN_CITIES)}


@app.get("/api/health")
def health_check():
    conn = get_db()
    cur = conn.cursor()
    cur.execute("SELECT COUNT(*) AS rooms_count FROM rooms;")
    res = cur.fetchone()
    cur.close()
    conn.close()
    return {"status": "online", "database": "connected", "cities": KAZAKHSTAN_CITIES, "rooms_per_branch": res["rooms_count"]}


@app.post("/api/auth/register")
def register(data: UserRegister):
    verify_captcha(data.captcha_token)
    if len(data.password) < 6:
        raise HTTPException(status_code=400, detail="Пароль должен быть не менее 6 символов.")

    actual_phone = (data.phone_number or data.phone or "+7 700 000 00 00").strip()
    first_name = (data.first_name or "Guest").strip()
    last_name = (data.last_name or "User").strip()

    conn = get_db()
    cur = conn.cursor()
    try:
        hashed_pw = hash_password(data.password)
        cur.execute("""
            INSERT INTO users (first_name, last_name, email, phone_number, password_hash, role)
            VALUES (%s, %s, %s, %s, %s, 'guest')
            RETURNING user_id, first_name, last_name, email, phone_number, role;
        """, (first_name, last_name, data.email.lower().strip(), actual_phone, hashed_pw))
        user = cur.fetchone()
        conn.commit()
        return {"access_token": create_access_token(user), "user": user}
    except psycopg2.IntegrityError:
        conn.rollback()
        raise HTTPException(status_code=400, detail="Пользователь с таким email уже зарегистрирован.")
    finally:
        cur.close()
        conn.close()


@app.post("/api/auth/login")
def login(data: UserLogin):
    verify_captcha(data.captcha_token)
    conn = get_db()
    cur = conn.cursor()
    cur.execute("SELECT * FROM users WHERE email = %s;", (data.email.lower().strip(),))
    user = cur.fetchone()
    cur.close()
    conn.close()

    if not user or not verify_password(data.password, user["password_hash"]):
        raise HTTPException(status_code=401, detail="Неверный email или пароль.")

    return {
        "access_token": create_access_token(user),
        "user": {
            "user_id": user["user_id"],
            "first_name": user["first_name"],
            "last_name": user["last_name"],
            "email": user["email"],
            "role": user["role"]
        }
    }


@app.get("/api/room-types")
def get_room_types(city: str = "Almaty", check_in: date | None = None, check_out: date | None = None):
    conn = get_db()
    cur = conn.cursor()
    if check_in and check_out:
        cur.execute("""
            SELECT rt.room_type_id, rt.type_name, rt.price_per_night,
                   COUNT(r.room_id) FILTER (
                       WHERE r.room_id NOT IN (
                           SELECT b.room_id FROM bookings b
                           WHERE b.status != 'CANCELLED'
                             AND COALESCE(b.city, 'Almaty') = %s
                             AND daterange(b.check_in_date, b.check_out_date, '[)') && daterange(%s, %s, '[)')
                       )
                   ) AS available_rooms
            FROM room_types rt
            LEFT JOIN rooms r ON rt.room_type_id = r.room_type_id
            GROUP BY rt.room_type_id
            ORDER BY rt.room_type_id;
        """, (city, check_in, check_out))
    else:
        cur.execute("""
            SELECT rt.room_type_id, rt.type_name, rt.price_per_night,
                   COUNT(r.room_id) AS available_rooms
            FROM room_types rt
            LEFT JOIN rooms r ON rt.room_type_id = r.room_type_id
            GROUP BY rt.room_type_id
            ORDER BY rt.room_type_id;
        """)
    rows = cur.fetchall()
    cur.close()
    conn.close()
    return rows


@app.post("/api/bookings")
def create_booking(data: BookingCreate, user: dict = Depends(get_current_user)):
    if data.check_out_date <= data.check_in_date:
        raise HTTPException(status_code=400, detail="Дата выезда должна быть позже даты заезда.")

    city = data.city.strip() or "Almaty"
    conn = get_db()
    cur = conn.cursor()
    try:
        cur.execute("SELECT * FROM bookings WHERE idempotency_key = %s;", (data.idempotency_key,))
        existing = cur.fetchone()
        if existing:
            if str(existing["user_id"]) != str(user.get("sub")):
                raise HTTPException(status_code=409, detail="Ключ запроса уже использован.")
            return {"message": "Повторный запрос распознан (идемпотентность)", "booking": existing}

        order_clause = "ASC" if "quiet" in data.special_requests.lower() else "DESC"
        cur.execute(f"""
            SELECT r.room_id, r.room_number, rt.price_per_night
            FROM rooms r
            JOIN room_types rt ON r.room_type_id = rt.room_type_id
            WHERE r.room_type_id = %s
              AND r.room_id NOT IN (
                  SELECT b.room_id FROM bookings b
                  WHERE b.status != 'CANCELLED'
                    AND COALESCE(b.city, 'Almaty') = %s
                    AND daterange(b.check_in_date, b.check_out_date, '[)') && daterange(%s, %s, '[)')
              )
            ORDER BY r.room_id {order_clause}
            LIMIT 1
            FOR UPDATE OF r;
        """, (data.room_type_id, city, data.check_in_date, data.check_out_date))
        room = cur.fetchone()

        if not room:
            raise HTTPException(status_code=409, detail=f"В городе {city} свободных номеров этой категории на выбранные даты не осталось.")

        nightly = float(room["price_per_night"])
        for hotel_name, rate in HOTEL_RATES.items():
            if f"[{hotel_name}]" in data.special_requests:
                nightly = rate
                break

        if "[Breakfast & Spa]" in data.special_requests:
            nightly += 12.0 if nightly <= 80.0 else 25.0

        nights = (data.check_out_date - data.check_in_date).days
        total_price = nightly * nights

        status = "CONFIRMED"
        if "0002" in data.payment_token:
            raise HTTPException(status_code=402, detail="Карта отклонена банком. Номер освобожден.")
        elif "9995" in data.payment_token:
            status = "PENDING"

        cur.execute("""
            INSERT INTO bookings (user_id, room_id, city, check_in_date, check_out_date, total_price, status, special_requests, idempotency_key)
            VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s)
            RETURNING booking_id, user_id, room_id, city, check_in_date, check_out_date, total_price, status, created_at;
        """, (int(user["sub"]), room["room_id"], city, data.check_in_date, data.check_out_date, total_price, status, data.special_requests, data.idempotency_key))
        booking = cur.fetchone()
        cur.execute("""
            INSERT INTO payment_attempts (booking_id, status, amount)
            VALUES (%s, %s, %s);
        """, (booking["booking_id"], "PENDING" if status == "PENDING" else "SUCCEEDED", total_price))
        conn.commit()
        booking["room_number"] = room["room_number"]
        return booking

    except psycopg2.IntegrityError:
        conn.rollback()
        raise HTTPException(status_code=409, detail="Конфликт бронирования: номер только что заняли.")
    finally:
        cur.close()
        conn.close()


@app.get("/api/staff/payment-attempts")
def get_payment_attempts_staff(staff: dict = Depends(require_staff)):
    conn = get_db()
    cur = conn.cursor()
    cur.execute("""
        SELECT payment_attempt_id, booking_id, status, amount, created_at
        FROM payment_attempts
        ORDER BY payment_attempt_id DESC;
    """)
    rows = cur.fetchall()
    cur.close()
    conn.close()
    return rows


@app.get("/api/bookings/my")
def get_my_bookings(user: dict = Depends(get_current_user)):
    conn = get_db()
    cur = conn.cursor()
    cur.execute("""
        SELECT b.booking_id, COALESCE(b.city, 'Almaty') AS city, b.check_in_date, b.check_out_date,
               b.total_price, b.status, b.special_requests, r.room_number, rt.type_name
        FROM bookings b
        JOIN rooms r ON b.room_id = r.room_id
        JOIN room_types rt ON r.room_type_id = rt.room_type_id
        WHERE b.user_id = %s
        ORDER BY b.booking_id DESC;
    """, (int(user["sub"]),))
    rows = cur.fetchall()
    cur.close()
    conn.close()
    return rows


@app.get("/api/staff/bookings")
def get_all_bookings_staff(staff: dict = Depends(require_staff)):
    conn = get_db()
    cur = conn.cursor()
    cur.execute("""
        SELECT b.booking_id, COALESCE(b.city, 'Almaty') AS city, b.check_in_date, b.check_out_date,
               b.total_price, b.status, b.special_requests, r.room_number, rt.type_name,
               u.first_name, u.last_name, u.email, u.phone_number
        FROM bookings b
        JOIN rooms r ON b.room_id = r.room_id
        JOIN room_types rt ON r.room_type_id = rt.room_type_id
        JOIN users u ON b.user_id = u.user_id
        ORDER BY b.booking_id DESC;
    """)
    rows = cur.fetchall()
    cur.close()
    conn.close()
    return rows


@app.get("/api/staff/rooms-board")
def get_rooms_board(target_date: date, city: str = "Almaty", staff: dict = Depends(require_staff)):
    conn = get_db()
    cur = conn.cursor()
    cur.execute("""
        SELECT r.room_id, r.room_number, rt.type_name AS room_type, r.room_notes,
               b.booking_id, b.status, b.special_requests
        FROM rooms r
        JOIN room_types rt ON r.room_type_id = rt.room_type_id
        LEFT JOIN bookings b ON r.room_id = b.room_id
             AND b.status != 'CANCELLED'
             AND COALESCE(b.city, 'Almaty') = %s
             AND b.check_in_date <= %s AND %s < b.check_out_date
        ORDER BY r.room_number;
    """, (city, target_date, target_date))
    rows = cur.fetchall()
    cur.close()
    conn.close()
    return [
        {
            "room_id": r["room_id"],
            "room_number": r["room_number"],
            "room_type": r["room_type"],
            "room_notes": r["room_notes"],
            "state": r["status"] if r["status"] else "FREE",
            "booking_id": r["booking_id"],
            "source": "Booking.com" if (r["special_requests"] and "[Booking.com]" in r["special_requests"]) else "Direct"
        }
        for r in rows
    ]


@app.get("/api/staff/rooms")
def list_staff_rooms(staff: dict = Depends(require_staff)):
    conn = get_db()
    cur = conn.cursor()
    try:
        cur.execute("""
            SELECT r.room_id, r.room_number, r.room_type_id, rt.type_name,
                   rt.price_per_night, r.room_notes
            FROM rooms r
            JOIN room_types rt ON rt.room_type_id = r.room_type_id
            ORDER BY r.room_number;
        """)
        return cur.fetchall()
    finally:
        cur.close()
        conn.close()


@app.post("/api/staff/rooms", status_code=201)
def create_staff_room(data: RoomCreate, staff: dict = Depends(require_staff)):
    room_number = data.room_number.strip()
    if not room_number or len(room_number) > 10:
        raise HTTPException(status_code=400, detail="Room number must contain 1 to 10 characters.")

    conn = get_db()
    cur = conn.cursor()
    try:
        cur.execute("SELECT 1 FROM room_types WHERE room_type_id = %s;", (data.room_type_id,))
        if not cur.fetchone():
            raise HTTPException(status_code=400, detail="Selected room type does not exist.")
        cur.execute("""
            INSERT INTO rooms (room_number, room_type_id, room_notes)
            VALUES (%s, %s, %s)
            RETURNING room_id, room_number, room_type_id, room_notes;
        """, (room_number, data.room_type_id, data.room_notes.strip()))
        room = cur.fetchone()
        conn.commit()
        return room
    except psycopg2.IntegrityError:
        conn.rollback()
        raise HTTPException(status_code=409, detail="A room with this number already exists.")
    finally:
        cur.close()
        conn.close()


@app.patch("/api/staff/rooms/{room_id}")
def update_staff_room(room_id: int, data: RoomUpdate, staff: dict = Depends(require_staff)):
    fields = data.model_fields_set
    if not fields:
        raise HTTPException(status_code=400, detail="Provide at least one room field to update.")

    updates = {}
    if "room_number" in fields:
        if data.room_number is None:
            raise HTTPException(status_code=400, detail="Room number cannot be empty.")
        room_number = data.room_number.strip()
        if not room_number or len(room_number) > 10:
            raise HTTPException(status_code=400, detail="Room number must contain 1 to 10 characters.")
        updates["room_number"] = room_number
    if "room_type_id" in fields:
        if data.room_type_id is None:
            raise HTTPException(status_code=400, detail="Room type is required.")
        updates["room_type_id"] = data.room_type_id
    if "room_notes" in fields:
        if data.room_notes is None:
            raise HTTPException(status_code=400, detail="Room notes cannot be null.")
        updates["room_notes"] = data.room_notes.strip()

    conn = get_db()
    cur = conn.cursor()
    try:
        if "room_type_id" in updates:
            cur.execute("SELECT 1 FROM room_types WHERE room_type_id = %s;", (updates["room_type_id"],))
            if not cur.fetchone():
                raise HTTPException(status_code=400, detail="Selected room type does not exist.")
        assignments = ", ".join(f"{column} = %s" for column in updates)
        values = list(updates.values()) + [room_id]
        cur.execute(
            f"UPDATE rooms SET {assignments} WHERE room_id = %s "
            "RETURNING room_id, room_number, room_type_id, room_notes;",
            values,
        )
        room = cur.fetchone()
        if not room:
            raise HTTPException(status_code=404, detail="Room not found.")
        conn.commit()
        return room
    except psycopg2.IntegrityError:
        conn.rollback()
        raise HTTPException(status_code=409, detail="A room with this number already exists.")
    finally:
        cur.close()
        conn.close()


@app.delete("/api/staff/rooms/{room_id}")
def delete_staff_room(room_id: int, staff: dict = Depends(require_staff)):
    conn = get_db()
    cur = conn.cursor()
    try:
        cur.execute("DELETE FROM rooms WHERE room_id = %s RETURNING room_id;", (room_id,))
        deleted = cur.fetchone()
        if not deleted:
            raise HTTPException(status_code=404, detail="Room not found.")
        conn.commit()
        return {"deleted": True, "room_id": room_id}
    except psycopg2.IntegrityError:
        conn.rollback()
        raise HTTPException(
            status_code=409,
            detail="This room has booking history and cannot be deleted.",
        )
    finally:
        cur.close()
        conn.close()


@app.patch("/api/bookings/{booking_id}/cancel")
def cancel_booking(booking_id: int, user: dict = Depends(get_current_user)):
    conn = get_db()
    cur = conn.cursor()
    cur.execute("SELECT user_id, status FROM bookings WHERE booking_id = %s;", (booking_id,))
    b = cur.fetchone()
    if not b:
        cur.close()
        conn.close()
        raise HTTPException(status_code=404, detail="Бронь не найдена.")
    if user.get("role") != "staff" and str(b["user_id"]) != str(user.get("sub")):
        cur.close()
        conn.close()
        raise HTTPException(status_code=403, detail="Нельзя отменить чужую бронь.")
    cur.execute("UPDATE bookings SET status = 'CANCELLED' WHERE booking_id = %s RETURNING *;", (booking_id,))
    updated = cur.fetchone()
    conn.commit()
    cur.close()
    conn.close()
    return updated


@app.patch("/api/staff/bookings/{booking_id}/confirm")
def confirm_at_desk(booking_id: int, staff: dict = Depends(require_staff)):
    conn = get_db()
    cur = conn.cursor()
    cur.execute("UPDATE bookings SET status = 'CONFIRMED' WHERE booking_id = %s AND status = 'PENDING' RETURNING *;", (booking_id,))
    updated = cur.fetchone()
    conn.commit()
    cur.close()
    conn.close()
    if not updated:
        raise HTTPException(status_code=400, detail="Можно подтвердить только бронь со статусом PENDING.")
    return updated


@app.get("/api/ical/export/{room_number}.ics", response_class=PlainTextResponse)
def export_room_ical(room_number: str, city: str = "Almaty"):
    conn = get_db()
    cur = conn.cursor()
    cur.execute("""
        SELECT b.booking_id, COALESCE(b.city, 'Almaty') AS city, b.check_in_date, b.check_out_date, b.status
        FROM bookings b
        JOIN rooms r ON b.room_id = r.room_id
        WHERE r.room_number = %s AND COALESCE(b.city, 'Almaty') = %s AND b.status != 'CANCELLED'
        ORDER BY b.check_in_date;
    """, (room_number, city))
    rows = cur.fetchall()
    cur.close()
    conn.close()

    lines = [
        "BEGIN:VCALENDAR",
        "VERSION:2.0",
        f"PRODID:-//Grand Stay Hotel {city}//Booking Sync//EN",
        "CALSCALE:GREGORIAN"
    ]
    for r in rows:
        dt_start = r["check_in_date"].strftime("%Y%m%d")
        dt_end = r["check_out_date"].strftime("%Y%m%d")
        lines.extend([
            "BEGIN:VEVENT",
            f"UID:grandstay-{city.lower()}-{r['booking_id']}@grandstay.kz",
            f"DTSTART;VALUE=DATE:{dt_start}",
            f"DTEND;VALUE=DATE:{dt_end}",
            f"SUMMARY:CLOSED - Grand Stay {city} #{r['booking_id']} ({r['status']})",
            "END:VEVENT"
        ])
    lines.append("END:VCALENDAR")
    return "\r\n".join(lines)


@app.post("/api/staff/ical/import")
def import_booking_com_ical(data: ICalImportRequest, staff: dict = Depends(require_staff)):
    city = data.city.strip() or "Almaty"
    if not (data.sim_check_in and data.sim_check_out):
        raise HTTPException(status_code=400, detail="Укажите даты заезда и выезда.")
    if data.sim_check_out <= data.sim_check_in:
        raise HTTPException(status_code=400, detail="Дата выезда должна быть позже даты заезда.")

    guest = data.sim_guest_name.strip() or "Booking.com Guest"
    conn = get_db()
    cur = conn.cursor()
    cur.execute("""
        SELECT r.room_id, rt.price_per_night
        FROM rooms r
        JOIN room_types rt ON r.room_type_id = rt.room_type_id
        WHERE r.room_number = %s;
    """, (data.room_number.strip(),))
    room = cur.fetchone()
    if not room:
        cur.close()
        conn.close()
        raise HTTPException(status_code=404, detail=f"Номер {data.room_number} не найден.")

    cur.execute("""
        SELECT 1 FROM bookings
        WHERE room_id = %s AND COALESCE(city, 'Almaty') = %s AND status != 'CANCELLED'
          AND daterange(check_in_date, check_out_date, '[)') && daterange(%s, %s, '[)');
    """, (room["room_id"], city, data.sim_check_in, data.sim_check_out))
    if cur.fetchone():
        cur.close()
        conn.close()
        raise HTTPException(status_code=409, detail=f"Номер {data.room_number} в городе {city} уже занят на эти даты!")

    nights = (data.sim_check_out - data.sim_check_in).days
    total_price = float(room["price_per_night"]) * nights
    uid_rand = int(datetime.now().timestamp())

    cur.execute("""
        INSERT INTO bookings (user_id, room_id, city, check_in_date, check_out_date, total_price, status, special_requests, idempotency_key)
        VALUES (%s, %s, %s, %s, %s, %s, 'CONFIRMED', %s, %s);
    """, (int(staff["sub"]), room["room_id"], city, data.sim_check_in, data.sim_check_out, total_price, f"[Booking.com] {guest}", f"ical-{city}-{uid_rand}"))
    conn.commit()
    cur.close()
    conn.close()
    return {
        "message": f"Синхронизировано! Номер {data.room_number} в г. {city} заблокирован на {data.sim_check_in} → {data.sim_check_out}."
    }


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
