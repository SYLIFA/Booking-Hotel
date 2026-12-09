"""Browser test for the home-page quick search (cities, hotels, room categories).

Needs: pip install pytest playwright && playwright install chromium
The test serves the static frontend itself; the FastAPI backend is not required
(search.js falls back to the built-in catalog when the API is offline).
Run:  pytest tests/test_quick_search.py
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


@pytest.fixture()
def page(base_url):
    with sync_api.sync_playwright() as pw:
        browser = pw.chromium.launch()
        pg = browser.new_page()
        pg.goto(base_url + "/index.html")
        pg.wait_for_selector("#room-cards .room-card")
        yield pg
        browser.close()


def titles(pg, text):
    pg.fill("#gs-input", text)
    pg.wait_for_selector("#gs-list:not([hidden])")
    return pg.locator("#gs-list .gsearch__txt b").all_inner_texts()


def groups(pg):
    return pg.locator("#gs-list .gsearch__group span:first-child").all_inner_texts()


def test_three_data_types_in_one_query(page):
    page.fill("#gs-input", "lux")
    page.wait_for_selector("#gs-list:not([hidden])")
    assert any("ROOM" in g.upper() for g in groups(page))
    assert any("HOTEL" in g.upper() for g in groups(page))


@pytest.mark.parametrize("query,expected", [
    ("alm", "Almaty"), ("Алма", "Almaty"), ("Ақтау", "Aktau"), ("актау", "Aktau"),
    ("Ритц", "Ritz-Carlton"), ("ibis", "ibis"),
])
def test_multilingual_matches(page, query, expected):
    assert any(expected.lower() in t.lower() for t in titles(page, query))


def test_no_results_message(page):
    page.fill("#gs-input", "xyzq")
    assert "xyzq" in page.inner_text("#gs-list")
    assert page.locator("#gs-list .gsearch__item").count() == 0


def test_choosing_city_changes_catalog(page):
    page.fill("#gs-input", "Aktau")
    page.keyboard.press("Enter")
    assert page.input_value("#s-city") == "Aktau"
    page.wait_for_function("document.querySelector('#rooms-heading').textContent.includes('Aktau')")


def test_choosing_category_filters_hotels(page):
    before = page.locator("#room-cards .room-card").count()
    page.fill("#gs-input", "luxury")
    page.click("#gs-list .gsearch__item:has-text('Luxury 5')")
    page.wait_for_function("document.querySelectorAll('#room-cards .room-card').length < %d" % before)
    after = page.locator("#room-cards .room-card").count()
    assert 0 < after < before


def test_choosing_hotel_highlights_card(page):
    page.fill("#gs-input", "Ritz")
    page.keyboard.press("Enter")
    page.wait_for_selector(".room-card.is-flash")
    assert "Ritz" in page.inner_text(".room-card.is-flash h3")


def test_language_switch_translates_placeholder(page):
    page.click("[data-set-lang=ru]")
    assert "Город" in page.get_attribute("#gs-input", "placeholder")
    page.click("[data-set-lang=kz]")
    assert "Қала" in page.get_attribute("#gs-input", "placeholder")
