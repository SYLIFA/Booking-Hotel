# Role for your friend: Backend and Database

This follows the WBS in Task 07: **2.1 Design the database and booking rules** and **3.2 Set up email confirmations** (owner in the report: Zinullin Nursultan). It is the other half of your frontend: you own the pages, he owns the server.

If your friend is not Nursultan, the roles are the same: just replace the name in your presentation. The third teammate (Akbayev Anzor) has screen design (1.1) and the staff panel (2.2).

## Why this split works
Frontend and backend meet at **one contract: the JSON API**. You can work separately because `js/api.js` already behaves like the finished server. He builds the real one, then you swap `api.js` for `fetch()` calls.

## His responsibilities

| # | Task | Done when |
|---|---|---|
| 1 | **Create the PostgreSQL database** from the ER diagram (SQL below) | 4 tables exist, constraints work |
| 2 | **Booking rule: one room, one guest, one date** (transaction + lock + unique/exclusion constraint) | 50 simultaneous requests for one room -> 1 booking |
| 3 | **API endpoints** (table below) returning the JSON the site expects | The pages work with `fetch` |
| 4 | **Price calculation on the server** (`nights x price_per_night`, DECIMAL) and `status` logic | Client price is ignored |
| 5 | **Payment integration, server side** (call the provider with the token; keep the secret key in an environment variable) | Success, declined and timeout cases handled |
| 6 | **Email confirmation** (after payment succeeds, under 1 minute) | Email arrives |
| 7 | **Tests from Task 07**: 50 parallel requests, 100 bookings, none lost | Script + screenshot as evidence |

## Suggested tools
PostgreSQL, Node.js + Express (or Python + FastAPI), `pg` library, an email service (SMTP/SendGrid), a payment sandbox (for example Stripe test mode). Keep the key in `.env`, never in code.

## Database (from the ER photo)
Not run in this workspace; test it in his own PostgreSQL.

```sql
CREATE EXTENSION IF NOT EXISTS btree_gist;

CREATE TABLE room_types (
  room_type_id    SERIAL PRIMARY KEY,
  type_name       VARCHAR(50) UNIQUE NOT NULL,
  price_per_night DECIMAL(10,2) NOT NULL CHECK (price_per_night > 0)
);

CREATE TABLE rooms (
  room_id      SERIAL PRIMARY KEY,
  room_number  VARCHAR(10) UNIQUE NOT NULL,
  room_type_id INT NOT NULL REFERENCES room_types(room_type_id),
  room_notes   TEXT
);

CREATE TABLE users (
  user_id      SERIAL PRIMARY KEY,
  first_name   VARCHAR(50) NOT NULL,
  last_name    VARCHAR(50) NOT NULL,
  email        VARCHAR(255) UNIQUE NOT NULL,
  phone_number VARCHAR(30),
  preferences  TEXT
);

CREATE TABLE bookings (
  booking_id       SERIAL PRIMARY KEY,
  user_id          INT NOT NULL REFERENCES users(user_id),
  room_id          INT NOT NULL REFERENCES rooms(room_id),
  check_in_date    DATE NOT NULL,
  check_out_date   DATE NOT NULL,
  total_price      DECIMAL(10,2) NOT NULL,
  status           VARCHAR(20) NOT NULL DEFAULT 'PENDING'
                   CHECK (status IN ('PENDING','CONFIRMED','CANCELLED')),
  special_requests TEXT,
  created_at       TIMESTAMPTZ NOT NULL DEFAULT now(),
  CHECK (check_out_date > check_in_date),
  -- the "unique constraint" for date ranges: no overlapping active bookings for one room
  EXCLUDE USING gist (
    room_id WITH =,
    daterange(check_in_date, check_out_date, '[)') WITH &&
  ) WHERE (status <> 'CANCELLED')
);
```

**Simple explanation for the defense:** a plain `UNIQUE (room_id, date)` needs one row per night. An *exclusion constraint* does the same job for a date range: the database itself refuses an overlapping booking, even if the server code has a bug (this is the "second safety layer" from Task 06).

**Booking transaction (idea):**
```sql
BEGIN;
SELECT room_id FROM rooms WHERE room_type_id = $1
  AND room_id NOT IN (SELECT room_id FROM bookings
       WHERE status <> 'CANCELLED' AND daterange(check_in_date, check_out_date,'[)') && daterange($2,$3,'[)'))
  ORDER BY room_id LIMIT 1 FOR UPDATE SKIP LOCKED;
INSERT INTO bookings (...status...) VALUES (... 'PENDING');   -- the exclusion constraint is the final guard
COMMIT;
-- then call the payment API; on success: UPDATE bookings SET status='CONFIRMED'; on failure: DELETE/CANCEL the row.
```

## API contract (what my pages expect)
Each method in `js/api.js` becomes one endpoint:

| `HotelApi` method | Endpoint | Returns |
|---|---|---|
| `getRoomTypes()` | `GET /api/room-types` | `[{room_type_id, type_name, price_per_night, total_rooms}]` |
| `getAvailability(in, out)` | `GET /api/availability?in=...&out=...` | `{nights, types:[{room_type_id, type_name, price_per_night, total_rooms, available, total_price}]}` |
| `createBooking(request)` | `POST /api/bookings` | `201` CONFIRMED, `202` PENDING (payment timeout), `409` no room, `402` card declined, `422` validation `{code, message, fields}` |
| `getBookingsByEmail(email)` | `GET /api/bookings?email=...` | `{user, bookings:[...]}` |
| `cancelBooking(id)` | `POST /api/bookings/:id/cancel` | updated booking |
| `confirmAtDesk(id)` | `POST /api/bookings/:id/confirm` (staff) | updated booking |
| `listBookings()` / `listRoomsForDate(d)` | `GET /api/staff/bookings`, `GET /api/staff/rooms?date=` | arrays |

**`POST /api/bookings` request** (note: no price, no card number):
```json
{
  "guest": { "first_name": "Khassen", "last_name": "Iliyas", "email": "a@b.kz", "phone_number": "+7 701 123 45 67" },
  "room_type_id": 2,
  "check_in_date": "2026-11-20",
  "check_out_date": "2026-11-23",
  "special_requests": "Quiet room, high floor",
  "payment_token": "tok_...",
  "idempotency_key": "uuid"
}
```
**Response:**
```json
{
  "booking_id": 5041, "user_id": 102, "room_id": 15, "room_number": "205", "room_type": "Deluxe",
  "check_in_date": "2026-11-20", "check_out_date": "2026-11-23", "nights": 3,
  "total_price": 450.00, "status": "CONFIRMED",
  "created_at": "2026-10-01T13:45:00Z", "message": "Booking confirmed."
}
```
Error shape: `{ "code": "ROOM_TAKEN", "message": "...", "fields": { "email": "..." } }`. The frontend reads `code`, `message` and `fields`.

## How we connect them (30 minutes of work)
1. He runs the server on `http://localhost:3000`.
2. I replace each method body in `js/api.js` with `fetch('/api/...')` and throw an `ApiError(code, message, status, fields)` when `response.ok` is false.
3. The pages do not change.

## What he says in the defense (short script)
> "I own the database and the booking rules. The data model has four tables: room types, rooms, users and bookings. The most important rule is one room, one guest, one date. I enforce it in two layers: a transaction with a row lock, and an exclusion constraint in the database, so even a bug in the code cannot create a double booking. The server calculates the price, stores it as DECIMAL, and talks to the payment provider with a secret key kept in an environment variable. After a successful payment it sends the confirmation email. I tested it with 50 simultaneous requests for one room: only one booking was saved."

## His likely questions
- **Why a transaction and a lock?** Two requests can both read "free" before either saves (Isolation/Consistency in ACID). The lock makes the second wait.
- **Why also a constraint?** A second safety layer in the database.
- **Why DECIMAL, not FLOAT?** Exact money; floats give rounding errors.
- **What if payment succeeds but the server crashes?** The booking stays PENDING; a daily check of bookings against payments (Task 07 pilot) finds it.
- **What are the three statuses?** PENDING, CONFIRMED, CANCELLED.
