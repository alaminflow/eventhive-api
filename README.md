# EventHive API

A simple REST API for creating events and booking tickets. Users can sign up as an **attendee** or **organizer**, browse and search events, book tickets with real-time seat tracking (using PostgreSQL transactions), and cancel bookings.

## Links

- **Live API:** https://eventhive-api-sandy.vercel.app
- **GitHub Repo:** https://github.com/alaminflow/eventhive-api
- **Interview Video:** *(add your Google Drive or YouTube link here)*

## Tech Stack

- **Runtime:** Node.js (22.x)
- **Language:** TypeScript
- **Framework:** Express 5
- **Database:** PostgreSQL (Neon) with `pg` (raw SQL, no ORM)
- **Auth & Security:** JWT (`jsonwebtoken`), `bcryptjs`
- **Validation:** Zod
- **Deployment:** Vercel

## File Structure

```text
eventhive-api/
├── .env.example
├── .gitignore
├── package.json
├── README.md
├── schema.sql
├── tsconfig.json
└── src/
    ├── app.ts
    ├── server.ts
    ├── config/
    │   └── index.ts
    ├── db/
    │   ├── index.ts
    │   └── init.ts
    ├── middleware/
    │   ├── auth.ts
    │   ├── globalErrorHandler.ts
    │   ├── index.d.ts
    │   ├── logger.ts
    │   └── validateRequest.ts
    ├── modules/
    │   ├── auth/
    │   │   ├── auth.controller.ts
    │   │   ├── auth.interface.ts
    │   │   ├── auth.repository.ts
    │   │   ├── auth.route.ts
    │   │   ├── auth.service.ts
    │   │   └── auth.validation.ts
    │   ├── booking/
    │   │   ├── booking.controller.ts
    │   │   ├── booking.interface.ts
    │   │   ├── booking.repository.ts
    │   │   ├── booking.route.ts
    │   │   ├── booking.service.ts
    │   │   └── booking.validation.ts
    │   └── event/
    │       ├── event.controller.ts
    │       ├── event.interface.ts
    │       ├── event.repository.ts
    │       ├── event.route.ts
    │       ├── event.service.ts
    │       └── event.validation.ts
    ├── types/
    │   └── index.ts
    └── utils/
        ├── AppError.ts
        └── sendResponse.ts
```

## Environment Variables Example

Create a `.env` file in the root directory based on `.env.example`:

```env
PORT=5000
DATABASE_URL=postgresql://USER:PASSWORD@HOST/DBNAME?sslmode=require
JWT_SECRET=change_this_to_a_long_random_string
JWT_EXPIRES_IN=7d
```

### Run Locally

```bash
npm install
npm run db:init
npm run dev
```

## API Endpoints & Test Commands

Set your base URL first:

```bash
BASE="https://eventhive-api-sandy.vercel.app"
```

### 1. Health Check

```bash
curl "$BASE/"
```

### 2. Auth (Signup & Login)

**Signup Organizer:**
```bash
curl -X POST "$BASE/api/v1/auth/signup" \
  -H "Content-Type: application/json" \
  -d '{"name":"Demo Organizer","email":"org1@example.com","password":"password123","role":"organizer"}'
```

**Signup Attendee (default role):**
```bash
curl -X POST "$BASE/api/v1/auth/signup" \
  -H "Content-Type: application/json" \
  -d '{"name":"Demo Attendee","email":"att1@example.com","password":"password123"}'
```

**Login:**
```bash
curl -X POST "$BASE/api/v1/auth/login" \
  -H "Content-Type: application/json" \
  -d '{"email":"org1@example.com","password":"password123"}'
```

Save the returned token:
```bash
ORG_TOKEN="paste_organizer_token_here"
ATT_TOKEN="paste_attendee_token_here"
```

### 3. Events

**Create Event (Organizer only):**
```bash
curl -X POST "$BASE/api/v1/events" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $ORG_TOKEN" \
  -d '{
    "title": "TypeScript Workshop",
    "description": "Hands-on backend workshop",
    "category": "Tech",
    "date": "2027-08-15T10:00:00.000Z",
    "location": "Dhaka",
    "total_seats": 50,
    "price": 1500
  }'
```

**Get All Events / Search / Single Event (Public):**
```bash
curl "$BASE/api/v1/events"
curl "$BASE/api/v1/events?search=typescript"
curl "$BASE/api/v1/events/1"
```

**Update Event (Owner Organizer only):**
```bash
curl -X PATCH "$BASE/api/v1/events/1" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $ORG_TOKEN" \
  -d '{"title":"TypeScript Workshop v2","total_seats":60}'
```

**Delete Event (Owner Organizer only, no confirmed bookings):**
```bash
curl -X DELETE "$BASE/api/v1/events/1" \
  -H "Authorization: Bearer $ORG_TOKEN"
```

### 4. Bookings

**Book Tickets:**
```bash
curl -X POST "$BASE/api/v1/bookings" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $ATT_TOKEN" \
  -d '{"event_id":1,"tickets_booked":2}'
```

**Get My Bookings:**
```bash
curl "$BASE/api/v1/bookings" \
  -H "Authorization: Bearer $ATT_TOKEN"
```

**Cancel Booking:**
```bash
curl -X PATCH "$BASE/api/v1/bookings/1/cancel" \
  -H "Authorization: Bearer $ATT_TOKEN"
```
