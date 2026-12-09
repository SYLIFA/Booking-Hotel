# Grand Stay Kazakhstan — Hotel Booking System

> **Course / lecture:** Introduction to Information Systems, Thursday 13:00
> **Group:** [fill in the group number and name]
> **Team:** 4

## Team contributions

Add Student IDs only in the first column. Do not put student names in this README table.

| Student ID | GitHub username | Contribution |
|---|---|---|
| 24B150067 | SYLIFA | Backend, PostgreSQL, authentication and security |
| 25B150379 | hassenovv | Guest search and booking interface: quick search across cities, hotels and room categories; booking receipt and error translations (EN/RU/KZ); login page; browser tests |
| 25B150365 | zinullinn | Database schema and integrity rules; PostgreSQL-to-FastAPI connection flow and booking validation |
| 25B150353 | [GitHub username] | Guest UI design and staff panel |

## What the system does

Grand Stay Kazakhstan is a course-project prototype for browsing hotel offers, registering and signing in, checking room availability, making and viewing bookings, and using a staff booking panel. The backend uses FastAPI and PostgreSQL. Payment is simulated with test inputs; email confirmation is a preview and is not sent by a live provider.

## Demo component status

These are conservative code-review statuses, not a claim that the current deployment has passed a fresh end-to-end test. Retest each component before the final report and update the status with evidence.

| Component | Current status | Scope / limitation |
|---|---|---|
| Five or more functions | Partly — retest required | Registration/login, hotel browsing and filters, availability, booking, guest booking list/cancellation, staff booking/room-board operations, and recording successful or pending test payment outcomes are present in code. Payment is simulated. |
| Multi-language | Partly | English, Russian and Kazakh work on the home, booking and login pages and in the header and footer. `bookings.html`, `staff.html` and `docs.html` are still mostly English. |
| Search | Works in browser tests | Home-page quick search covers three data types (cities, hotels, room categories) in EN, RU and KZ, plus category filters, sorting and availability dates. Covered by `tests/test_quick_search.py`; retest with the running API before the final demo. |
| Admin panel | Partly | Staff can manage room inventory with staff-only, PostgreSQL-backed create/read/update/delete endpoints. Other staff sections remain demo-only, and the CRUD flow still needs a live-database smoke test. |

## Run on Windows

### Requirements

- Git
- Python 3.10 or later
- PostgreSQL and pgAdmin

### 1. Get the repository

Clone the public repository's default branch:

```powershell
git clone https://github.com/SYLIFA/Booking-Hotel.git
cd Booking-Hotel
```

### 2. Create and seed the database

1. In pgAdmin, connect to your local PostgreSQL server and create a database named `grandstay_db`.
2. Select `grandstay_db`, open Query Tool, and execute `BACKEND/schema.sql`.
3. In the same database, execute `seed/demo_inventory.sql`.
4. If you are reusing a database created before `payment_attempts` was added, execute `BACKEND/migrations/001_payment_attempts.sql` once. For a new database, the table is already created by `BACKEND/schema.sql`.

### 3. Install Python dependencies

Run these commands from the repository root:

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r BACKEND\requirements.txt
```

If PowerShell blocks activation, allow it for the current terminal only and activate again:

```powershell
Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
.\.venv\Scripts\Activate.ps1
```

### 4. Configure and start the API

`.env.example` lists the supported local settings. The application reads environment variables from the current terminal; it does not automatically load a `.env` file. Keep real values local and never commit them.

```powershell
$env:DATABASE_URL = "postgresql://postgres:<YOUR_LOCAL_POSTGRES_PASSWORD>@localhost:5432/grandstay_db"
$env:JWT_SECRET = python -c "import secrets; print(secrets.token_urlsafe(48))"
```

The guest account can be created through the registration page. To seed a local staff demo account, set its email and password in this terminal before starting the API:

```powershell
$env:DEMO_STAFF_EMAIL = "staff@example.local"
$env:DEMO_STAFF_PASSWORD = Read-Host "Enter a local demo password"
python BACKEND\main.py
```

Leave this terminal open. API documentation is at <http://127.0.0.1:8000/docs>; the health endpoint is <http://127.0.0.1:8000/api/health>.

### 5. Start the website

Open a second PowerShell terminal in the repository root:

```powershell
python -m http.server 8080
```

Leave this terminal open and visit <http://127.0.0.1:8080/>. PostgreSQL, the API, and the website server must all be running.

To stop a server, press `Ctrl+C` in its terminal.

## Project files

- `index.html`, `booking.html`, `bookings.html`, `login.html`, `staff.html`: website pages
- `BACKEND/main.py`: FastAPI endpoints and database operations
- `BACKEND/schema.sql`: PostgreSQL tables and integrity constraints
- `BACKEND/migrations/`: upgrades for an existing local database
- `seed/demo_inventory.sql`: sample room categories and room records
- `tests/`: focused API behavior tests
- `css/`, `js/`, `assets/`: website styles, scripts and images
- `docs/`: project notes and report-supporting documentation
- `docs.html`: project overview, data model, plan, and team roles

## Security notes

- Never commit `.env`, passwords, API keys, database URLs with real credentials, or personal account credentials.
- Use only local demo accounts for a presentation. Do not reuse personal passwords.
- Payment tokens are test inputs; this project does not process real card payments.
- Email is displayed as a preview; it is not delivered through an email provider.
