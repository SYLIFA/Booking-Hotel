
"""
Browser tests for the home-page quick search
(cities, hotels, and room categories).

Requirements:
    pip install pytest playwright
    playwright install chromium

The test serves the static frontend itself. The FastAPI backend
is not required because search.js falls back to the built-in
catalog when the API is offline.

Run:
    pytest tests/test_quick_search.py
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


@pytest.fixture()
def page(base_url):
    with sync_api.sync_playwright() as pw:
        browser = pw.chromium.launch()
        pg = browser.new_page()

        try:
            pg.goto(base_url + "/index.html")
            pg.wait_for_selector("#room-cards .room-card")
            yield pg
        finally:
            browser.close()


def titles(pg, text):
    pg.fill("#gs-input", text)

    pg.wait_for_selector("#gs-list:not([hidden])")

    pg.locator("#gs-list .gsearch__txt b").first.wait_for()

    return pg.locator(
        "#gs-list .gsearch__txt b"
    ).all_inner_texts()


def groups(pg):
    return pg.locator(
        "#gs-list .gsearch__group span:first-child"
    ).all_inner_texts()


def test_query_shows_room_and_hotel_groups(page):
    page.fill("#gs-input", "lux")

    page.wait_for_selector("#gs-list:not([hidden])")

    page.wait_for_function("""
        () => document.querySelectorAll(
            '#gs-list .gsearch__group'
        ).length > 0
    """)

    result_groups = groups(page)

    assert any("ROOM" in g.upper() for g in result_groups)
    assert any("HOTEL" in g.upper() for g in result_groups)


@pytest.mark.parametrize("query,expected", [
    ("alm", "Almaty"),
    ("Алма", "Almaty"),
    ("Ақтау", "Aktau"),
    ("актау", "Aktau"),
    ("Ритц", "Ritz-Carlton"),
    ("ibis", "ibis"),
])
def test_multilingual_matches(page, query, expected):
    results = titles(page, query)

    assert any(
        expected.lower() in title.lower()
        for title in results
    ), f"Expected '{expected}' in search results for '{query}'"


def test_no_results_message(page):
    page.fill("#gs-input", "xyzq")

    page.wait_for_function("""
        () => {
            const list = document.querySelector('#gs-list');

            return list &&
                   !list.hidden &&
                   list.innerText.includes('xyzq') &&
                   list.querySelectorAll('.gsearch__item').length === 0;
        }
    """)

    assert "xyzq" in page.inner_text("#gs-list")
    assert page.locator("#gs-list .gsearch__item").count() == 0


def test_choosing_city_changes_catalog(page):
    page.fill("#gs-input", "Aktau")

    page.wait_for_selector("#gs-list:not([hidden])")
    page.keyboard.press("Enter")

    page.wait_for_function("""
        () => document.querySelector('#s-city')?.value === 'Aktau'
    """)

    assert page.input_value("#s-city") == "Aktau"

    page.wait_for_function("""
        () => document.querySelector('#rooms-heading')
            ?.textContent.includes('Aktau')
    """)


def test_choosing_category_filters_hotels(page):
    before = page.locator(
        "#room-cards .room-card"
    ).count()

    page.fill("#gs-input", "luxury")

    page.wait_for_selector("#gs-list:not([hidden])")

    category = page.locator(
        "#gs-list .gsearch__item"
    ).filter(has_text="Luxury 5")

    category.first.wait_for()

    category.first.click()

    page.wait_for_function(
        """
        (before) => {
            const count = document.querySelectorAll(
                '#room-cards .room-card'
            ).length;

            return count > 0 && count < before;
        }
        """,
        arg=before
    )

    after = page.locator(
        "#room-cards .room-card"
    ).count()

    assert 0 < after < before


def test_choosing_hotel_highlights_card(page):
    page.fill("#gs-input", "Ritz")

    page.wait_for_selector("#gs-list:not([hidden])")
    page.keyboard.press("Enter")

    page.wait_for_function("""
        () => {
            const card = document.querySelector(
                '.room-card.is-flash'
            );

            const heading = card?.querySelector('h3');

            return heading &&
                   heading.textContent.includes('Ritz');
        }
    """)

    assert "Ritz" in page.inner_text(
        ".room-card.is-flash h3"
    )


def test_language_switch_translates_placeholder(page):
    page.click("[data-set-lang=ru]")

    assert "Город" in page.get_attribute(
        "#gs-input",
        "placeholder"
    )

    page.click("[data-set-lang=kz]")

    assert "Қала" in page.get_attribute(
        "#gs-input",
        "placeholder"
    )
