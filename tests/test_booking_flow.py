"""Browser test of the 3-step booking flow with a stubbed backend.

The FastAPI server is NOT needed: requests to http://127.0.0.1:8000 are
intercepted and answered by Playwright. Checks that the receipt and the
error messages follow the selected language and that HTML in API data is
escaped.
Run:  pytest tests/test_booking_flow.py
"""
import functools
import http.server
import json
import pathlib
import threading

import pytest

sync_api = pytest.importorskip("playwright.sync_api")
ROOT = pathlib.Path(__file__).resolve().parents[1]
FAKE_JWT = "eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiIxIiwiZW1haWwiOiJndWVzdEBleGFtcGxlLmNvbSJ9.sig"


@pytest.fixture(scope="module")
def base_url():
    handler = functools.partial(http.server.SimpleHTTPRequestHandler, directory=str(ROOT))
    handler.log_message = lambda *a, **k: None
    srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), handler)
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    yield f"http://127.0.0.1:{srv.server_address[1]}"
    srv.shutdown()


def open_booking(browser, base_url, lang, booking_response):
    ctx = browser.new_context()
    ctx.add_init_script(
        "localStorage.setItem('gs_lang','%s'); localStorage.setItem('access_token','%s');" % (lang, FAKE_JWT)
    )
    pg = ctx.new_page()

    def handle(route):
        req = route.request
        if req.method == "POST" and req.url.endswith("/api/bookings"):
            status, body = booking_response
            route.fulfill(status=status, content_type="application/json", body=json.dumps(body))
        elif "/api/room-types" in req.url:
            route.fulfill(status=200, content_type="application/json", body="[]")
        else:
            route.fulfill(status=404, content_type="application/json", body="{}")

    pg.route("http://127.0.0.1:8000/**", handle)
    pg.goto(base_url + "/booking.html")
    pg.wait_for_selector("#city-input")
    return pg


def walk_to_payment(pg):
    pg.evaluate("validateAndNextStep1()")
    pg.fill("#guest-name", "Test Guest")
    pg.fill("#guest-email", "test@example.com")
    pg.evaluate("validateAndNextStep2()")
    pg.wait_for_selector("#step-3:not(.hidden)")


OK = (201, {"booking": {"booking_id": 7, "status": "confirmed", "room_number": 204,
                         "city": "Almaty<img src=x onerror=window.__xss=1>", "total_price": 162}})


@pytest.mark.parametrize("lang,title,label", [
    ("en", "Reservation Confirmed", "Booking ID"),
    ("ru", "Бронирование подтверждено", "Номер брони"),
    ("kz", "", "Брондау нөмірі"),
])
def test_receipt_follows_language_and_escapes_html(base_url, lang, title, label):
    with sync_api.sync_playwright() as pw:
        b = pw.chromium.launch()
        pg = open_booking(b, base_url, lang, OK)
        walk_to_payment(pg)
        pg.evaluate("submitBooking()")
        pg.wait_for_selector("#step-receipt:not(.hidden)")
        text = pg.inner_text("#receipt-details")
        assert label in text
        assert "Booking ID" not in text or lang == "en"
        assert "#204" in text and "$162.00" in text
        # injected markup stays text, never executes
        assert pg.evaluate("window.__xss") is None
        assert pg.locator("#receipt-details img").count() == 0
        b.close()


@pytest.mark.parametrize("lang,expected", [
    ("en", "Booking creation failed"),
    ("ru", "Не удалось создать бронь"),
    ("kz", "Брондау жасалмады"),
])
def test_generic_error_is_translated(base_url, lang, expected):
    with sync_api.sync_playwright() as pw:
        b = pw.chromium.launch()
        pg = open_booking(b, base_url, lang, (500, {}))
        walk_to_payment(pg)
        pg.evaluate("submitBooking()")
        pg.wait_for_function("document.body.innerText.includes(%s)" % json.dumps(expected))
        b.close()


def test_step2_requires_name_and_email_in_current_language(base_url):
    with sync_api.sync_playwright() as pw:
        b = pw.chromium.launch()
        pg = open_booking(b, base_url, "ru", OK)
        pg.evaluate("validateAndNextStep1()")
        pg.evaluate("validateAndNextStep2()")
        pg.wait_for_function("document.body.innerText.includes('Укажите имя и email')")
        b.close()
