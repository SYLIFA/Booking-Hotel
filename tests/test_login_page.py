
"""
Browser tests for login.html:
- No pre-filled credentials.
- All interface text follows the selected language.

Run:
    pytest tests/test_login_page.py
"""

import functools
import http.server
import pathlib
import threading

import pytest

sync_api = pytest.importorskip("playwright.sync_api")

ROOT = pathlib.Path(__file__).resolve().parents[1]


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


def open_login(pw, base_url, lang):
    browser = pw.chromium.launch()
    context = browser.new_context()

    context.add_init_script(
        "localStorage.setItem('gs_lang', %r);" % lang
    )

    page = context.new_page()
    page.goto(base_url + "/login.html")
    page.wait_for_selector("#l-email")

    return browser, page


def test_no_credentials_are_prefilled_or_shown(base_url):
    with sync_api.sync_playwright() as pw:
        browser, page = open_login(pw, base_url, "en")

        try:
            assert page.input_value("#l-email") == ""
            assert page.input_value("#l-pass") == ""

            text = page.inner_text("body")

            forbidden = [
                "Admin123",
                "Guest123",
                "@kbtu.kz"
            ]

            for value in forbidden:
                assert value not in text

        finally:
            browser.close()


@pytest.mark.parametrize("lang,heading,button", [
    ("en", "Sign in", "Create account"),
    ("ru", "Вход", "Создать аккаунт"),
    ("kz", "Кіру", "Аккаунт ашу"),
])
def test_login_page_follows_language(
    base_url,
    lang,
    heading,
    button
):
    with sync_api.sync_playwright() as pw:
        browser, page = open_login(pw, base_url, lang)

        try:
            assert page.inner_text("h1") == heading

            assert page.inner_text(
                "#reg-form button[type=submit]"
            ) == button

        finally:
            browser.close()
