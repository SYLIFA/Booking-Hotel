# AI usage disclosure

This project used GitHub Copilot (Copilot app / coding assistant) during implementation and documentation.

| Activity | AI assistance | Human review and verification |
|---|---|---|
| Backend and frontend development | Explained existing code, suggested and edited implementation changes, and helped investigate API/browser issues | Project members must review the final diff, run the relevant API and browser flow, and only claim tests that they personally observed |
| PostgreSQL and booking rules | Explained schema relationships, date validation, and the no-overlap constraint | The SQL schema and database behavior must be checked against the actual PostgreSQL database |
| Setup instructions and project reports | Drafted and revised documentation based on repository files and assignment templates | Team members must confirm personal contributions, identities, project status, and all claims before submission |

AI output was treated as a draft, not as proof that a feature works. Payment processing and email delivery are not live integrations in this prototype. The team should add any other AI tools it actually used and describe each member's own review; do not attribute tools or work to a teammate without their confirmation.

## Claude (Anthropic): guest search and booking interface

Used by Khassen Iliyas (25B150379, GitHub `hassenovv`) for his part of the project.

| Task | What the AI did | What was checked by a person |
|---|---|---|
| Home-page quick search (`js/global-search.js`, hooks in `js/search.js`, styles, dictionary keys) | Wrote the first version of the search over cities, hotels and room categories, including Cyrillic input for Latin hotel names | The page was opened in a real browser; 12 tests in `tests/test_quick_search.py` pass; layout problems found in screenshots (result list clipped by the hero block, double clear button) were fixed |
| Booking receipt and error messages in `booking.html` | Replaced English-only receipt text with EN/RU/KZ dictionary keys, escaped values before they are written to the page, removed the made-up room number `#101` | 7 tests in `tests/test_booking_flow.py` use a fake API answer; they fail on the old code and pass on the new code |
| Tests | Wrote both browser test files | Tests were run and read; they do not replace a run against the real FastAPI and PostgreSQL server |

The real backend (FastAPI, PostgreSQL) was not run while this code was written, so a full run with the live API is still needed before the demo.

## Nursultan Zinullin (25B150365, GitHub `zinullinn`): database and booking rules

| Task | AI tool | What the AI assisted with | Human review or verification |
|---|---|---|---|
| Database design and booking rules | Claude and Gemini | Exploring PostgreSQL table relationships, constraints, and ways to prevent invalid or overlapping bookings | Nursultan selected the project design and is responsible for explaining the final schema and checking that the ER diagram matches the SQL files. |
| Review of database-backed booking flow | OpenAI Codex | Reviewing the SQL/API flow, identifying that an idempotency replay could return another guest's booking, and preparing an ownership check with a regression test | The code change and test result are documented in the matching GitHub commit. The regression test uses a mocked database; it does not prove live PostgreSQL behavior. Nursultan must review and be able to explain the change before submission. |
| Report preparation | OpenAI Codex | Summarizing the schema, relationships, and personal evidence against the individual report template | Nursultan must verify personal claims and sign the report only after reviewing its contents. |

