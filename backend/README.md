# SmartCar Backend — Abdelrahman Gamal

Standalone extraction of the assigned backend features from the supplied SmartCar Backend archive.

## Features
- Authentication: register/signup, login, current user, bcrypt password hashing, JWT middleware.
- Questions: retrieve all questions and choices, or a single question.
- Answers: save the authenticated user's answer set in a transaction, retrieve their answers.
- Cars: list/filter cars and retrieve car details.
- Validation and error handling.

Admin, showroom management and recommendations endpoints have been omitted. The original shared Prisma schema and generated Prisma client are retained for compatibility with the existing database, including the showroom relations used by the Cars API; they do not expose the other features.

## Setup (Windows / macOS / Linux)
Requirements: Node.js 24 LTS (recommended), npm, and access to the existing SmartCar Neon PostgreSQL database.

1. Extract the ZIP and open the project folder in VS Code.
2. Open a terminal in the project folder and run:
   ```bash
   npm ci
   ```
3. Copy `.env.example` to `.env` and replace the placeholders with the team's own database connection string and a secure JWT secret (at least 32 characters). Keep `.env` private. Use the pooled Neon connection string.
4. Run:
   ```bash
   npm run dev
   ```
   Alternatively run `npm start`.

The matching generated Prisma client is included. If you need to regenerate it, run `npm run db:generate` after configuring `.env`. Do not run migrations or `db push` against the shared project database.

Visit http://localhost:3000/health to confirm the server is running (this does not check database connectivity).

## Endpoints

| Method | Path | Authentication |
| --- | --- | --- |
| POST | /api/auth/register (or /api/auth/signup) | No |
| POST | /api/auth/login | No |
| GET | /api/auth/me | Bearer token |
| GET | /api/questions | No |
| GET | /api/questions/:id | No |
| POST | /api/questions/answers | Bearer token |
| GET | /api/questions/my-answers | Bearer token |
| GET | /api/cars | No |
| GET | /api/cars/:id | No |

Example register body: `{"name":"Test User","email":"test@example.com","password":"example-password"}`

Example login body: `{"email":"test@example.com","password":"example-password"}`

Example answers body: `{"answers":[{"question_id":1,"option_ids":[1]}]}` (use actual question and option IDs from your database). The endpoint replaces the user's prior answer set.

Cars filters: `GET /api/cars?brand=Toyota&year=2024`; optional `body_type` filter.

Protected endpoints require `Authorization: Bearer YOUR_TOKEN`.

## Scope and safety
The relevant controllers, models, routes, and environment configuration were copied from the provided source; only server route registration and the shared authentication middleware were narrowed to this scope. Neither team credentials nor `node_modules` are included. Configure your database locally; this package does not include database data.

## Local smoke test

After installing dependencies with Node.js 24, run `npm test`. The included smoke test starts the scoped server using dummy credentials, checks the health route, input validation, token requirements and excluded API routes. It never connects to the real database.

On Node.js 24 you can also start the server directly with `node src/server.js`. The database-backed success paths still require testing with your own configured database.
