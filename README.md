# EventHive API

EventHive is a backend REST API for community events and ticket booking. Users can register as `attendee` or `organizer`, browse and search events, book tickets with real seat-count inventory (enforced inside database transactions with row-level locks), view their bookings and cancel them. Organizers can create, update and delete their own events, and seat counts on events stay consistent when bookings and cancellations happen. Built with Express 5, TypeScript (strict), raw parameterized SQL on PostgreSQL (Neon) — no ORM — and deployed on Vercel.

**Live URL:** https://YOUR-PROJECT.vercel.app *(placeholder — replace after deploy)*

**Interview Video:** https://drive.google.com/... or https://youtu.be/... *(placeholder — replace with your own video link)*

## Tech stack

| Tool | Purpose |
|---|---|
| Node.js 22.x | Runtime |
| TypeScript (strict) | Language |
| Express 5.x | HTTP framework |
| PostgreSQL (Neon) | Database |
| `pg` | Native Postgres driver, raw SQL only |
| `bcryptjs` | Password hashing (10 salt rounds) |
| `jsonwebtoken` | JWT auth |
| `zod` | Request validation |
| Vercel | Hosting |

## Features

- **Two roles:** `attendee` (register, browse, book, view/cancel own bookings) and `organizer` (same plus create/update/delete own events). Organizers cannot book tickets for their own events (403).
- **JWT auth:** token in the `Authorization` header (`Bearer <token>` or raw `<token>`), payload `{ id, role }`, wrong role gets 403.
- **Seat inventory:** `available_seats` starts equal to `total_seats`, decreases on booking, is restored on cancel. Updates that change `total_seats` recompute it from tickets already sold.
- **Transactions:** booking and cancelling run inside one DB transaction with `SELECT ... FOR UPDATE` row locks, so parallel bookings can never oversell.
- **Search:** `GET /api/v1/events?search=...` — case-insensitive partial match on title or description.
- **Business rules:** bookings cannot be made or cancelled after the event date has passed; events with confirmed bookings cannot be deleted.

## Folder structure

```
eventhive-api/
├── README.md
├── schema.sql
├── package.json
├── tsconfig.json
├── .env.example
├── .gitignore
└── src/
    ├── app.ts
    ├── server.ts
    ├── config/
    │   └── index.ts
    ├── db/
    │   ├── index.ts          # Pool + withTransaction
    │   └── init.ts           # runs schema.sql (npm run db:init)
    ├── middleware/
    │   ├── auth.ts
    │   ├── globalErrorHandler.ts
    │   ├── logger.ts
    │   ├── validateRequest.ts
    │   └── index.d.ts
    ├── types/
    │   └── index.ts
    ├── utils/
    │   ├── AppError.ts
    │   └── sendResponse.ts
    └── modules/
        ├── auth/
        │   ├── auth.route.ts
        │   ├── auth.controller.ts
        │   ├── auth.service.ts
        │   ├── auth.repository.ts
        │   ├── auth.interface.ts
        │   └── auth.validation.ts
        ├── event/
        │   └── (same 6 files: event.*)
        └── booking/
            └── (same 6 files: booking.*)
```

## Setup instructions

```bash
# 1. clone and install
git clone <your-repo-url>
cd eventhive-api
npm install

# 2. environment
cp .env.example .env
#    then fill in DATABASE_URL, JWT_SECRET, JWT_EXPIRES_IN, PORT

# 3. create the tables in your Neon database
npm run db:init
#    (or paste schema.sql into the Neon SQL editor)

# 4. run in dev mode
npm run dev
```

## Environment variables

```
PORT=5000
DATABASE_URL=postgresql://USER:PASSWORD@HOST/DBNAME?sslmode=require
JWT_SECRET=change_this_to_a_long_random_string
JWT_EXPIRES_IN=7d
```

## Database schema

Three tables (see `schema.sql` for the full DDL):

- **users** — `id`, `name`, `email` (unique), `password` (bcrypt hash), `role` (`attendee` | `organizer`), timestamps.
- **events** — `id`, `title`, `description`, `category`, `date`, `location`, `total_seats`, `available_seats`, `price`, `organizer_id` → users(id), timestamps. CHECK constraints keep seats positive and `available_seats <= total_seats`.
- **bookings** — `id`, `event_id` → events(id) `ON DELETE CASCADE`, `attendee_id` → users(id), `tickets_booked`, `total_price`, `status` (`confirmed` | `cancelled`), timestamps.

Create `eventhive` project on [Neon](https://neon.tech), copy the pooled connection string into `.env`, run `npm run db:init`.

## Deployment (Neon + Vercel)

1. Create the project on [Neon](https://neon.tech) and copy the **pooled** connection string (ends with `?sslmode=require`).
2. Put it in `.env` and run `npm run db:init` (or paste `schema.sql` into Neon's SQL editor). Confirm the 3 tables exist.
3. Push the code to a public GitHub repo.
4. On [Vercel](https://vercel.com): Add New → Project → import the repo. Framework auto-detects **Express** (the app is default-exported from `src/app.ts`).
5. Add the environment variables: `DATABASE_URL`, `JWT_SECRET` (long random string), `JWT_EXPIRES_IN=7d`. Do not set `PORT`.
6. Deploy, then open `https://<project>.vercel.app/` — it should return the root JSON.

## API documentation

Base URL: `http://localhost:5000/api/v1` (or your Vercel URL).

All responses have the shape `{ "success": boolean, "message": string, "data": ... }` on success and `{ "success": false, "message": string, "errors"?: [{ "field", "message" }] }` on error.

---

### 1. User Registration

`POST /api/v1/auth/signup` — **Public**

```json
{ "name": "Sarah Connor", "email": "sarah@eventhive.com", "password": "securePassword123", "role": "organizer" }
```

`role` is optional (defaults to `attendee`); only `attendee` and `organizer` are accepted.

**201:**

```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "id": 1, "name": "Sarah Connor", "email": "sarah@eventhive.com", "role": "organizer",
    "created_at": "2026-11-15T09:00:00.000Z", "updated_at": "2026-11-15T09:00:00.000Z"
  }
}
```

Errors: **400** validation failure · **409** email already registered. The password is never returned.

---

### 2. User Login

`POST /api/v1/auth/login` — **Public**

```json
{ "email": "sarah@eventhive.com", "password": "securePassword123" }
```

**200:**

```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": { "id": 1, "name": "Sarah Connor", "email": "sarah@eventhive.com", "role": "organizer" }
  }
}
```

Errors: **400** validation failure · **401** invalid email or password (same message for both wrong password and unknown email).

---

### 3. Create Event

`POST /api/v1/events` — **Protected, organizer only**

Headers: `Authorization: Bearer <token>`

```json
{
  "title": "TypeScript Advanced Architecture",
  "description": "Deep dive into enterprise TS patterns and modular design.",
  "category": "tech", "date": "2026-12-10T10:00:00.000Z",
  "location": "Dhaka Tech Hub", "total_seats": 50, "price": 1500.00
}
```

**201** — `data` is the event row with `available_seats` equal to `total_seats`, `price` as a string (`"1500.00"`) and `organizer_id` taken from the token:

```json
{
  "success": true,
  "message": "Event created successfully",
  "data": {
    "id": 1, "title": "TypeScript Advanced Architecture",
    "description": "Deep dive into enterprise TS patterns and modular design.",
    "category": "tech", "date": "2026-12-10T10:00:00.000Z", "location": "Dhaka Tech Hub",
    "total_seats": 50, "available_seats": 50, "price": "1500.00", "organizer_id": 1,
    "created_at": "2026-11-15T10:30:00.000Z", "updated_at": "2026-11-15T10:30:00.000Z"
  }
}
```

Errors: **400** validation · **401** missing/invalid token · **403** not an organizer.

---

### 4. Get All Events (with optional search)

`GET /api/v1/events` or `GET /api/v1/events?search=TypeScript` — **Public**

`search` matches case-insensitively on `title` OR `description`. Empty search returns all events, newest first.

**200:** `data` is an array of event rows (no match → `[]`).

```json
{
  "success": true,
  "message": "Events retrieved successfully",
  "data": [ { "id": 1, "title": "TypeScript Advanced Architecture", "...": "..." } ]
}
```

---

### 5. Get Single Event

`GET /api/v1/events/:id` — **Public**

**200** — `data` is the event row plus the organizer:

```json
{
  "success": true,
  "message": "Event retrieved successfully",
  "data": {
    "id": 1, "title": "TypeScript Advanced Architecture",
    "total_seats": 50, "available_seats": 50, "price": "1500.00",
    "organizer": { "id": 1, "name": "Sarah Connor", "email": "sarah@eventhive.com" }
  }
}
```

Errors: **400** invalid id · **404** event not found.

---

### 6. Update Event

`PATCH /api/v1/events/:id` — **Protected, the event's organizer**

Headers: `Authorization: Bearer <token>`

```json
{ "title": "TypeScript Masterclass", "total_seats": 60 }
```

Updatable fields: `title`, `description`, `category`, `date`, `location`, `total_seats`, `price` (at least one required). Only the fields present are changed. When `total_seats` changes, `available_seats` is recomputed as the new total minus the tickets already sold; if that would be negative the request fails.

**200:** `data` = updated event row, `message: "Event updated successfully"`.

Errors: **400** validation / empty body / `total_seats` below tickets sold · **401** · **403** not the owner (or attendee) · **404**.

---

### 7. Delete Event

`DELETE /api/v1/events/:id` — **Protected, the event's organizer**

Headers: `Authorization: Bearer <token>`

**200:**

```json
{ "success": true, "message": "Event deleted successfully", "data": null }
```

Errors: **400** the event has confirmed bookings (or invalid id) · **401** · **403** not the owner · **404**. Cancelled bookings are removed automatically (`ON DELETE CASCADE`).

---

### 8. Book Event Tickets

`POST /api/v1/bookings` — **Protected, any logged-in user** (organizers cannot book their own events)

Headers: `Authorization: Bearer <token>`

```json
{ "event_id": 1, "tickets_booked": 2 }
```

**201:**

```json
{
  "success": true,
  "message": "Tickets booked successfully",
  "data": {
    "id": 1, "event_id": 1, "attendee_id": 2, "tickets_booked": 2,
    "total_price": "3000.00", "status": "confirmed",
    "created_at": "2026-11-15T11:15:00.000Z", "updated_at": "2026-11-15T11:15:00.000Z"
  }
}
```

Errors: **400** validation / insufficient seats / event date already passed · **401** · **403** organizer booking own event · **404** event not found.

---

### 9. Get My Bookings

`GET /api/v1/bookings` — **Protected, any logged-in user**

Headers: `Authorization: Bearer <token>`

Returns only the current user's bookings, newest first. **200:**

```json
{
  "success": true,
  "message": "Bookings retrieved successfully",
  "data": [
    {
      "id": 1,
      "event": { "id": 1, "title": "TypeScript Masterclass", "date": "2026-12-10T10:00:00.000Z", "location": "Dhaka Tech Hub" },
      "tickets_booked": 2, "total_price": "3000.00", "status": "confirmed",
      "created_at": "2026-11-15T11:15:00.000Z"
    }
  ]
}
```

No bookings → `data: []`. Errors: **401**.

---

### 10. Cancel Booking

`PATCH /api/v1/bookings/:id/cancel` — **Protected, the booking's owner**

Headers: `Authorization: Bearer <token>`

**200** — `data` is the booking row with `status: "cancelled"` and a refreshed `updated_at`; the seats go back to the event:

```json
{
  "success": true,
  "message": "Booking cancelled successfully",
  "data": { "id": 1, "event_id": 1, "attendee_id": 2, "tickets_booked": 2, "total_price": "3000.00", "status": "cancelled", "created_at": "...", "updated_at": "..." }
}
```

Errors: **400** invalid id / event date already passed · **401** · **403** not your booking · **404** booking not found · **409** already cancelled.

---

## Status codes

| Code | Use |
|---|---|
| 200 | Successful GET / PATCH / DELETE |
| 201 | Successful POST that creates (signup, create event, book) |
| 400 | Validation failure, invalid id, sold out / insufficient seats, event already passed, `total_seats` below tickets sold, delete blocked by confirmed bookings, empty PATCH body |
| 401 | Missing, malformed, expired or invalid token; wrong login credentials |
| 403 | Valid token but wrong role; organizer booking own event; touching another user's event/booking |
| 404 | Event / booking not found |
| 409 | Duplicate email; cancelling an already cancelled booking |
| 500 | Unexpected failure (generic message only) |
