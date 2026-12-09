# Final project notes

## Project overview

### Problem and users

Guests need a straightforward way to find accommodation and request a room without relying only on phone calls. Hotel staff need a shared view of reservations and room availability to reduce manual errors and overlapping bookings. This course project demonstrates a hotel-booking workflow for guests and staff; payment and email functions are prototypes, not live third-party services.

### Aim

Build a web-based hotel-booking prototype that lets guests browse accommodation, check room availability, and create bookings while staff manage booking information through a role-protected interface backed by PostgreSQL.

### Measurable objectives

1. Provide browser pages for browsing hotel offers and submitting a booking request.
2. Provide registration, login, and access to a guest's bookings.
3. Store users, room types, rooms, and bookings in PostgreSQL.
4. Validate booking dates and reject overlapping active reservations for the same room.
5. Provide staff operations for viewing bookings, checking room status, and changing booking status.

## Competitor analysis

This comparison describes trade-offs for a small course prototype, not absolute product defects. Verify current competitor pages before submitting the report.

| Competitor | What it does well | Trade-off for this project | Project difference |
|---|---|---|---|
| [Booking.com](https://www.booking.com/) | Broad accommodation search, destination/date filters, property listings, and booking flow | A large third-party marketplace is outside the scope of this course prototype; its internal hotel operations are not the focus | Demonstrates a guest flow connected to this project's own FastAPI, PostgreSQL, and staff booking view |
| [Agoda](https://www.agoda.com/) | Accommodation discovery and online booking with search and filtering | A third-party marketplace does not demonstrate this project's database constraints or staff workflow | Focuses on the course-project flow and role-protected booking operations |
| [Airbnb](https://www.airbnb.com/) | Searchable accommodation listings and guest/host interaction | Its marketplace and host workflow differ from a hotel room inventory and receptionist room board | Focuses on room categories, room availability, hotel bookings, and staff operations |

## SWOT

| Strengths | Weaknesses |
|---|---|
| Frontend, FastAPI, and PostgreSQL are connected in the prototype. | Payment is simulated; there is no live payment provider or email delivery. |
| Server and database validate booking dates and prevent overlapping active reservations. | Translation coverage is not yet consistent across every page. |
| Guest and staff roles use different protected API operations. | Sample inventory and staff functions are limited; full administrative CRUD is not implemented. |

| Opportunities | Threats |
|---|---|
| Complete Kazakh and Russian translation and add UI coverage checks. | Established booking platforms have mature, large-scale products and customer trust. |
| Add real payment/email providers and deploy with production security settings. | Server, database, or network failure can interrupt a live demonstration. |
| Expand staff search to bookings, rooms, and users. | Incorrect room availability or exposed credentials could damage data and trust. |

## Use-case diagram

```mermaid
flowchart LR
    Visitor[Visitor]
    Guest[Registered guest]
    Staff[Staff]
    Browse([Browse cities and hotels])
    Search([Search and filter offers])
    Register([Register or sign in])
    Availability([Check room availability])
    CreateBooking([Create a booking])
    OwnBookings([View or cancel own booking])
    AllBookings([View all bookings])
    RoomBoard([View room board])
    Confirm([Confirm pending booking])

    Visitor --> Browse
    Visitor --> Search
    Visitor --> Register
    Guest --> Search
    Guest --> Availability
    Guest --> CreateBooking
    Guest --> OwnBookings
    Staff --> AllBookings
    Staff --> RoomBoard
    Staff --> Confirm
```

Export or redraw this diagram as an image for the group report. The diagram represents the current guest and staff workflows; do not imply that incomplete features work.

## Current ER diagram

```mermaid
erDiagram
    USERS ||--o{ BOOKINGS : creates
    ROOM_TYPES ||--o{ ROOMS : categorizes
    ROOMS ||--o{ BOOKINGS : assigned_to
    BOOKINGS ||--o{ PAYMENT_ATTEMPTS : has

    USERS {
        int user_id PK
        string email UK
        string role
    }
    ROOM_TYPES {
        int room_type_id PK
        string type_name UK
        decimal price_per_night
    }
    ROOMS {
        int room_id PK
        int room_type_id FK
        string room_number UK
    }
    BOOKINGS {
        int booking_id PK
        int user_id FK
        int room_id FK
        date check_in_date
        date check_out_date
        string status
    }
    PAYMENT_ATTEMPTS {
        int payment_attempt_id PK
        int booking_id FK
        string status
        decimal amount
    }
```

`payment_attempts` stores the amount and successful or pending outcome for bookings created by the simulated payment flow. Declined test payments do not create a booking or a payment row. The table never stores card data or the submitted payment token.

## Architecture

```mermaid
flowchart LR
    Browser[Browser: HTML, CSS, JavaScript]
    API[FastAPI REST API]
    DB[(PostgreSQL)]
    Browser -->|HTTP and JSON; JWT for protected requests| API
    API -->|SQL| DB
```

Payment and email are not connected to live external services in this prototype.
