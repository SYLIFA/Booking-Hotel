# Defense guide: Frontend (Khassen Iliyas)

Your WBS packages: **1.2 Build the search and booking pages** and **3.1 Connect the payment API** (Task 07).
Everything below is about the files you own. Open the site first (`index.html`), then read this with the code beside you.

---

## 1. The 60-second pitch (say this first)

> "Our project is a hotel booking system for a small 40-room hotel. The problem was a paper booking book: mistakes, double bookings, no night booking. I was responsible for the guest-facing frontend: the search page, the 3-step booking form, and the payment step. The frontend does three things: it collects the booking data, it protects the guest's card by sending only a token, and it never decides the price. The server decides the price and checks that the room is free. I built it with plain HTML, CSS and JavaScript, and a mock backend that follows the same JSON contract as our real backend, so my teammate can replace it with the real server without changing my pages."

---

## 2. What I used and why

| Tool | Why |
|---|---|
| **HTML5** (semantic tags: `header`, `main`, `nav`, `form`, `label`) | Structure and accessibility; screen readers and the skip link work |
| **CSS3**: custom properties, Flexbox, Grid, media queries | One file controls the look; layout adapts to phone and laptop with no library |
| **Vanilla JavaScript** (no framework) | The project is small (3 pages with logic). No build step, so it opens by double-click, and I can explain every line |
| **`fetch`-style async API** (`HotelApi`, Promises, `async/await`) | Same shape as real HTTP calls, so replacing the mock is easy |
| **JSON** | The data format of the request and response (your Data task screenshot) |
| **localStorage** (only inside the mock backend) | Acts as the "database" in the demo. Real data lives in PostgreSQL |

Why no React/Bootstrap? Budget 15,000 USD and 12 weeks for a 40-room hotel: a framework adds a build chain with no real benefit here. Answer honestly if asked: "For a bigger system I would use a framework; for this scope plain JavaScript is enough and easier to maintain for a small team."

---

## 3. File map (what each file does)

```
index.html      Home: search form + room type cards          -> js/search.js
booking.html    3-step booking form + payment + result        -> js/booking.js
bookings.html   "My bookings": find by email, cancel          -> js/bookings.js
staff.html      Reception view + acceptance tests (D2 demo)   -> js/staff.js
docs.html       Project documentation (all 3 reports)         -> js/docs.js
css/styles.css  All styling, section numbers 1-10 at the top
js/data.js      Seed data that follows the ER diagram (40 rooms, 3 types)
js/api.js       MOCK BACKEND (the server's job: price, lock, payment, status)
js/common.js    Helpers: escape text, money, dates, toast, header/footer
assets/         er-diagram.jpg, system-map.png, json-payload.png
```

**Order scripts load** (bottom of each page): `data.js` -> `api.js` -> `common.js` -> page script. Each depends on the one before.

**Frontend/backend boundary:** pages only call `HotelApi.something()`. They never touch the data directly. That line is the API contract.

---

## 4. How each element works

### 4.1 Home page (`index.html` + `search.js`)
1. **Date inputs** are `type="date"`. `min` blocks past dates. Changing check-in moves check-out to at least +1 day.
2. **Submit** is checked in the browser first (fast feedback), then the server checks again. *Never trust the browser alone.*
3. `HotelApi.getAvailability(in, out)` returns, for each room type: price, free rooms, and the estimated total.
4. `render()` draws one card per type. Sold out disables the button. "Only N left" appears at 3 or fewer.
5. The **Book now** link passes the choice in the URL: `booking.html?type=2&in=...&out=...`, so the next page is pre-filled.
6. Everything shown from data goes through `UI.esc()` (see XSS below).

### 4.2 Booking form (`booking.html` + `booking.js`), 3 steps
- **Stepper + panels:** `goTo(n)` shows panel *n* with `hidden` and marks the stepper (`is-active`, `is-done`, `aria-current="step"`).
- **Step 1 (stay):** validates dates and room type. Then asks the server whether the type is really free. A note shows "x of 14 rooms free".
- **Step 2 (guest):** fields match the USERS table: `first_name`, `last_name`, `email`, `phone_number`. `special_requests` is the unstructured data from your Data task.
- **Step 3 (payment):**
  - **Card number** is formatted in groups of 4 and checked with the **Luhn algorithm** (catches typing errors).
  - **Expiry** is MM/YY and must not be in the past. **CVC** is a password field.
  - **Tokenisation:** `tokenize()` returns `tok_<last4>_<random>`. The card number, CVC and expiry are **erased from the page** right after. Only the token goes to the server. In a real system the payment provider's script creates the token (this is WBS 3.1).
- **Summary box** shows an *estimate*. The label says the final price is locked by the server.
- **Submit protections:**
  - `submitting` flag + disabled button = a second click does nothing.
  - **Idempotency key** (`crypto.randomUUID()`): same key = same booking, even if the request is sent twice. After a *definite* failure (declined, sold out) I make a new key. After an *unknown* failure (network) I keep the same key so a retry cannot double-charge.
- **Result screen:** CONFIRMED (green) or PENDING (amber, for a payment timeout). Shows booking number, room, dates, the server price, an email preview and the JSON request/response.

### 4.3 My bookings (`bookings.js`)
Lookup by email; shows status chips; Cancel button. One click listener on the list handles all buttons (**event delegation**), including the ones drawn later.

### 4.4 Staff panel (`staff.js`)
Table of all bookings (replaces the paper book), "Paid at desk" for PENDING bookings (the backup from Risk 2), room board (hover room 204 to see the receptionist's note), and the two **acceptance tests**.

### 4.5 Mock backend (`api.js`), explain it even though it is "the server's job"
| Rule | Where | Report link |
|---|---|---|
| Price = nights x price per night, calculated on the server in cents | `priceFor()` | Data task: backend locks `total_price` |
| Check free + save inside one lock | `withLock()` + `reserve()` | Task 06 CIA solution |
| Refuse overlapping bookings for the same room | `insertBooking(..., enforce)` | Unique constraint |
| Reserve as PENDING -> pay -> CONFIRMED | `runCreate()` | Task 06 flow |
| Declined card -> remove the held booking | `PAYMENT_DECLINED` branch | "If payment fails, rollback" |
| Timeout -> stay PENDING, no second charge | `status: 'timeout'` | Task 07 Risk 2 |
| Same idempotency key -> same answer | `db.idem` + `inflight` | Task 06 network failure |
| Quiet room request -> quiet high floor; noisy rooms last | `chooseRoom()` | Data task: knowledge in an employee's head |

---

## 5. Live demo script (about 4 minutes)

1. **Home:** show room cards and free room counts. Change dates, press *Check availability*.
2. **Book Deluxe.** Point at the **Estimated total** and say "estimate only".
3. **Step 2:** type a wrong email -> error message. Fix it. Write "Quiet room, high floor".
4. **Step 3:** use demo card `4000 0000 0000 0002` -> **declined, room released**. (CIA / rollback)
5. Use `4242 4242 4242 4242` and **double-click Pay** -> only one booking. (network failure)
6. On the result screen open **Show the JSON**: no card number, no price in the request. (security)
7. Optionally book with `4000 0000 0000 9995` -> **PENDING**. Then open **Staff panel -> Paid at desk**. (Risk 2)
8. **Staff panel -> Concurrency test:** 50 guests, 1 room. Left box: 50 bookings (the bug). Right box: 1 booking (our design). (Integrity / acceptance criterion)
9. **Project docs:** show the ER photo and the system map and say where each table/step appears in the site.

Before the defense press **Reset all data**, then **Load sample bookings** so the staff panel is not empty.

---

## 6. Likely questions and answers

**Q: What is your part of the project?**
WBS 1.2 (search and booking pages) and 3.1 (connect the payment API), i.e. the frontend and the payment step. In Task 06 I drew the system map and wrote the Server and Payment API descriptions.

**Q: Why is the price not calculated in the frontend?**
The browser can be changed by the user (DevTools). If the server trusted a price from the client, an attacker could pay 1 dollar. So the server calculates and locks `total_price` (this is your Data task decision). The frontend only shows an estimate for the user's comfort.

**Q: How do you protect card data?**
The page makes a token and deletes the card from the form. Only the token is sent. The real provider's secret key stays on the server, never in JavaScript. This covers the "API / security" failure from Task 06.

**Q: What happens if the guest presses Pay twice?**
Two protections: the button is disabled while waiting, and each attempt has an idempotency key. If the request reaches the server twice, the server returns the first result. No second booking, no second charge.

**Q: What if the payment service is slow or down?**
The booking stays PENDING, the room stays held, and the guest sees a clear message. Receptionists can use "Paid at desk" as a backup. (Task 07, Risk 2.)

**Q: Who prevents double booking, the frontend or the backend?**
The backend and database. The frontend only shows availability and handles the error message nicely ("room was just booked, you were not charged"). The real protection is the lock and the unique constraint, because two browsers can click at the same moment.

**Q: What is Luhn? Is it secure?**
A checksum on the card number that finds typing mistakes. It is not security. It only avoids sending an obviously wrong number.

**Q: What is XSS and how do you avoid it?**
Injection of a script through user text (for example a name like `<script>...`). Every text from the user is escaped by `UI.esc()` before it is put in HTML, in the staff table, "My bookings" and the result screen.

**Q: Why are booking numbers sometimes skipped (5041 missing)?**
The number is taken when the PENDING booking is created. If the payment is declined and the booking is rolled back, the number is not reused. A database `SERIAL` behaves the same way, so gaps are normal.

**Q: This is a mock. What is real?**
The pages, validation, tokenisation, flows and JSON contract are real frontend work. The "server" and "database" are simulated in `api.js` and the payment and email are fake. To go live, my teammate implements the endpoints in `docs/FRIEND_ROLE.md`, and only `api.js` changes.

**Q: Why does the ER diagram differ from the first draft in the Data task?**
The ER diagram moves room type and price into a `ROOM_TYPES` table (no repeated data, one place to change a price) and splits the name into first/last. I kept `total_price` in bookings because the server locks the price at booking time. (See the note in section 8 of this file.)

**Q: Accessibility and mobile?**
Labels linked to inputs, error text with `role="alert"`, keyboard focus styles, skip link, `aria-current`, and a responsive layout that was tested at 390 px wide.

**Q: How would you test it?**
Manually with the demo cards (success, declined, timeout), and with the built-in acceptance tests from Task 07 (50 simultaneous requests -> 1 saved; 100 bookings -> 0 lost).

**Q: What would you improve?**
Real payment provider widget (hosted fields), staff login, email in the user's language, availability calendar, and server-side rate limiting.

---

## 7. Connection to your reports (one-line cheat sheet)

- **Task 06 system map** = booking flow in `booking.js` -> `api.js`.
- **Task 06 three failures** = network (idempotency key), ACID (lock + unique rule), security (token, server price).
- **Task 06 CIA / Integrity** = "one room = one guest = one date".
- **Data task** = ER photo -> form fields; JSON screenshot -> response shape; room_notes -> quiet room rule.
- **Task 07** = WBS 1.2 / 3.1 are your files; acceptance tests are in the staff panel; pilot strategy is on the docs page.

---

## 8. Be honest about these limits (better said by you than found by the teacher)

1. The backend is a **simulation** in the browser. Data is stored in `localStorage` and is not secure or shared between users.
2. The **ER photo has no `total_price` column**, but the Data task and JSON screenshot do. Either add `total_price DECIMAL` to BOOKINGS in the ER diagram, or say that the price is stored in the booking as the server-locked value. Pick one and be consistent.
3. The doc "Student 2: Software & Backend Specialist" in the Data task mentions backend work (JSON mapping, status logic). In this site that logic exists in `api.js`, so you can explain it, but **the real server belongs to the backend teammate**.
4. The staff panel has no login. In a real system staff pages need authentication.
5. Payment and email are fake; the demo cards only work in this prototype.
6. The lock in `api.js` is global for simplicity. A real database locks only the affected room rows.

## 9. How to run
Double-click `index.html`. Or in the folder run `python3 -m http.server 8000` and open `http://localhost:8000`. To start clean: Staff panel -> *Reset all data*.
