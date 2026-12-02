# EventHive API

A simple REST API for creating events and booking tickets. Users can sign up as an **attendee** or **organizer**, browse and search events, book tickets with real-time seat tracking (using PostgreSQL transactions), and cancel bookings.

## Links

- **Live API:** https://eventhive-api-sandy.vercel.app
- **GitHub Repo:** https://github.com/alaminflow/eventhive-api
- **Technical Interview Video**: https://drive.google.com/drive/folders/1XYaxVeHHJP9glnk0XJJZVH8D1i_UhWle?usp=sharing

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
