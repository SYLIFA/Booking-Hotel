"""Browser test for login.html: no pre-filled credentials, all text follows the language.

Run:  pytest tests/test_login_page.py
"""
import functools
import http.server
import pathlib
import threading

import pytest

sync_api = pytest.importorskip("playwright.sync_api")
ROOT = pathlib.Path(__file__).resolve().parents[1]


@pytest.fixture(scope="module")
def base_url():
    handler = functools.partial(http.server.SimpleHTTPRequestHandler, directory=str(ROOT))
    handler.log_message = lambda *a, **k: None
    srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), handler)
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    yield f"http://127.0.0.1:{srv.server_address[1]}"
    srv.shutdown()


def open_login(pw, base_url, lang):
    browser = pw.chromium.launch()
    ctx = browser.new_context()
    ctx.add_init_script("localStorage.setItem('gs_lang','%s');" % lang)
    page = ctx.new_page()
    page.goto(base_url + "/login.html")
    page.wait_for_selector("#l-email")
    return browser, page


def test_no_credentials_are_prefilled_or_shown(base_url):
    with sync_api.sync_playwright() as pw:
        browser, page = open_login(pw, base_url, "en")
        assert page.input_value("#l-email") == ""
        assert page.input_value("#l-pass") == ""
        text = page.inner_text("body")
        assert "Admin123" not in text and "Guest123" not in text and "@kbtu.kz" not in text
        browser.close()


@pytest.mark.parametrize("lang,heading,button", [
    ("en", "Sign in", "Create account"),
    ("ru", "Вход", "Создать аккаунт"),
    ("kz", "Кіру", "Аккаунт ашу"),
])
def test_login_page_follows_language(base_url, lang, heading, button):
    with sync_api.sync_playwright() as pw:
        browser, page = open_login(pw, base_url, lang)
        assert page.inner_text("h1") == heading
        assert page.inner_text("#reg-form button[type=submit]") == button
        browser.close()
