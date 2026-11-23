# Grand Stay Hotel

Hotel booking website for Kazakhstan, with an interactive city map, hotel photos, a FastAPI backend, and PostgreSQL availability.

## Run locally

1. Create the `grandstay_db` PostgreSQL database and apply `BACKEND/schema.sql`.
2. Install backend dependencies with `python -m pip install -r BACKEND/requirements.txt`.
3. In PowerShell, set the connection string and a private JWT signing key, then start the API:

   ```powershell
   $env:DATABASE_URL = "postgresql://postgres:<your-password>@localhost:5432/grandstay_db"
   $env:JWT_SECRET = "<a-long-random-secret>"
   python BACKEND/main.py
   ```

   The API listens on port 8000. Keep these values in your environment; do not commit them.
4. In the project root, start the frontend with `python -m http.server 8080`.
5. Open <http://127.0.0.1:8080/>.

The home-page search and city-map markers pass the selected city and dates to `booking.html`. Selecting a hotel also carries it into the booking form. Room-category availability is read from the API.

## Pages

- `index.html`: landing page, destination picker, interactive map, featured hotels, and live room availability.
- `booking.html`: three-step reservation flow.
- `bookings.html`: guest reservations.
- `staff.html`: staff panel.
- `login.html`: sign-in and registration.
- `docs.html`: project documentation.
- `BACKEND/schema.sql`: PostgreSQL schema and initial room inventory.
