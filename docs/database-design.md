# Database design and API connection

This note describes the PostgreSQL model in `BACKEND/schema.sql` and how the FastAPI service uses it. The application is a course prototype; payments are simulated and no live payment provider is connected.

## Entities and relationships

- `users` stores guest and staff accounts. `user_id` is the primary key; `email` is unique; `role` is limited to `guest` or `staff`.
- `room_types` stores each room category and its positive nightly price.
- `rooms` stores individual room numbers and links each room to one `room_types` row with `room_type_id`.
- `bookings` links one user to one room for a stay. Its foreign keys are `user_id` and `room_id`; it records the stay dates, price, status, requests, and an idempotency key.
- `payment_attempts` links payment outcomes to bookings. It stores only the test outcome and amount, not card details or the submitted payment token.

The one-to-many relationships are `users` to `bookings`, `rooms` to `bookings`, `room_types` to `rooms`, and `bookings` to `payment_attempts`. The report ER diagram shows these five tables and their key relationships.

## Integrity rules

- `room_types.price_per_night` and `payment_attempts.amount` must be greater than zero.
- `bookings.check_out_date` must be later than `check_in_date`.
- The `no_double_booking` exclusion constraint uses `btree_gist` and a half-open date range `[)`. It rejects overlapping non-cancelled bookings for the same room while allowing a new guest to check in on the prior guest's checkout date.
- `idempotency_key` is unique so a retried booking request does not create a second booking or payment attempt.
- Cancelling a booking removes it from the overlap restriction; the room can then be booked for those dates again.

## PostgreSQL connection and request flow

1. The operator sets `DATABASE_URL` and `JWT_SECRET` as local environment variables, following the placeholders in `.env.example` and the run steps in `README.md`. The application does not load a `.env` file automatically.
2. `BACKEND/main.py` reads `DATABASE_URL`. Its `get_db()` helper opens a PostgreSQL connection with `psycopg2` and a `RealDictCursor`, so query rows can be returned as named fields.
3. The FastAPI route validates request data and access rights, issues parameterized SQL queries, and commits successful writes. Integrity errors are rolled back and returned as an HTTP conflict.
4. The browser sends and receives HTTP/JSON; the API returns database-backed booking data. Protected requests carry a signed JWT.

## Schema and ER diagram note

The API startup routine adds `bookings.city` to an existing database if the column is missing. The checked-in `schema.sql` does not declare that column, while booking queries use it. For a fully self-contained schema and an ER diagram that matches the running database, add `city` to the schema and show it in the ER diagram (or document the migration as the sole source of that column).

## Ownership check for idempotent retries

The booking route looks up an existing booking by its idempotency key. A retry by the same authenticated guest returns that guest's booking without repeating the payment attempt. A key collision from a different guest must not return the existing row. The route now compares the stored `user_id` with the authenticated JWT subject and returns HTTP 409 without disclosing booking data when they differ. A regression test covers this case using a mocked database; a live PostgreSQL check is still separate.
