
"""
Browser tests for the 3-step booking flow with a stubbed backend.

The FastAPI server is NOT required.
Requests to http://127.0.0.1:8000 are intercepted by Playwright.

Tests cover:
- Multilingual booking receipts.
- Translated error messages.
- HTML escaping in API responses.
- Required guest information validation.

Run:
    pytest tests/test_booking_flow.py
"""

import functools
import http.server
import json
import pathlib
import threading

import pytest

sync_api = pytest.importorskip("playwright.sync_api")

ROOT = pathlib.Path(__file__).resolve().parents[1]

FAKE_JWT = (
    "eyJhbGciOiJIUzI1NiJ9."
    "eyJzdWIiOiIxIiwiZW1haWwiOiJndWVzdEBleGFtcGxlLmNvbSJ9."
    "sig"
)


class QuietHandler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, format, *args):
        pass


@pytest.fixture(scope="module")
def base_url():
    handler = functools.partial(
        QuietHandler,
        directory=str(ROOT)
    )

    srv = http.server.ThreadingHTTPServer(
        ("127.0.0.1", 0),
        handler
    )

    thread = threading.Thread(
        target=srv.serve_forever,
        daemon=True
    )
    thread.start()

    yield f"http://127.0.0.1:{srv.server_address[1]}"

    srv.shutdown()
    srv.server_close()
    thread.join(timeout=2)


def open_booking(browser, base_url, lang, booking_response):
    context = browser.new_context()

    context.add_init_script("""
        localStorage.setItem('gs_lang', %s);
        localStorage.setItem('access_token', %s);
    """ % (
        json.dumps(lang),
        json.dumps(FAKE_JWT)
    ))

    page = context.new_page()

    def handle(route):
        request = route.request

        if (
            request.method == "POST"
            and request.url.endswith("/api/bookings")
        ):
            status, body = booking_response

            route.fulfill(
                status=status,
                content_type="application/json",
                body=json.dumps(body)
            )

        elif "/api/room-types" in request.url:
            route.fulfill(
                status=200,
                content_type="application/json",
                body="[]"
            )

        else:
            route.fulfill(
                status=404,
                content_type="application/json",
                body="{}"
            )

    page.route("http://127.0.0.1:8000/**", handle)

    page.goto(base_url + "/booking.html")
    page.wait_for_selector("#city-input")

    return page


def walk_to_payment(page):
    page.evaluate("validateAndNextStep1()")

    page.fill("#guest-name", "Test Guest")
    page.fill("#guest-email", "test@example.com")

    page.evaluate("validateAndNextStep2()")

    page.wait_for_selector("#step-3:not(.hidden)")


OK = (
    201,
    {
        "booking": {
            "booking_id": 7,
            "status": "confirmed",
            "room_number": 204,
            "city": "Almaty<img src=x onerror=window.__xss=1>",
            "total_price": 162
        }
    }
)


@pytest.mark.parametrize("lang,title,label", [
    ("en", "Reservation Confirmed", "Booking ID"),
    ("ru", "Бронирование подтверждено", "Номер брони"),
    ("kz", "", "Брондау нөмірі"),
])
def test_receipt_follows_language_and_escapes_html(
    base_url,
    lang,
    title,
    label
):
    with sync_api.sync_playwright() as pw:
        browser = pw.chromium.launch()

        try:
            page = open_booking(
                browser,
                base_url,
                lang,
                OK
            )

            walk_to_payment(page)

            page.evaluate("submitBooking()")

            page.wait_for_selector(
                "#step-receipt:not(.hidden)"
            )

            text = page.inner_text("#receipt-details")

            assert label in text
            assert "Booking ID" not in text or lang == "en"
            assert "#204" in text
            assert "$162.00" in text

            # API HTML must remain text and never execute.
            assert page.evaluate("window.__xss") is None
            assert page.locator(
                "#receipt-details img"
            ).count() == 0

        finally:
            browser.close()


@pytest.mark.parametrize("lang,expected", [
    ("en", "Booking creation failed"),
    ("ru", "Не удалось создать бронь"),
    ("kz", "Брондау жасалмады"),
])
def test_generic_error_is_translated(
    base_url,
    lang,
    expected
):
    with sync_api.sync_playwright() as pw:
        browser = pw.chromium.launch()

        try:
            page = open_booking(
                browser,
                base_url,
                lang,
                (500, {})
            )

            walk_to_payment(page)

            page.evaluate("submitBooking()")

            page.wait_for_function(
                """
                (expected) => document.body.innerText.includes(expected)
                """,
                arg=expected
            )

        finally:
            browser.close()


def test_step2_requires_name_and_email_in_current_language(
    base_url
):
    with sync_api.sync_playwright() as pw:
        browser = pw.chromium.launch()

        try:
            page = open_booking(
                browser,
                base_url,
                "ru",
                OK
            )

            page.evaluate("validateAndNextStep1()")
            page.evaluate("validateAndNextStep2()")

            page.wait_for_function("""
                document.body.innerText.includes(
                    'Укажите имя и email'
                )
            """)

        finally:
            browser.close()
