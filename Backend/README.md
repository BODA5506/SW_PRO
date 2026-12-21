# SmartCar Backend

Node.js + Express REST API for the SmartCar car recommendation and showroom platform.

## Technology

- Node.js (ES Modules)
- Express
- PostgreSQL hosted on Neon
- Prisma ORM (Prisma 7)
- JWT authentication and bcrypt password hashing
- Zod request validation
- `tsx` runtime loader for the TypeScript Prisma 7 client generated in this project
- Node.js built-in test runner

## Requirements

- Node.js 20 or later (use the same major version as the team development environment where possible)
- npm
- A Neon PostgreSQL database containing the existing SmartCar tables

## Local setup

1. Install dependencies:

   ```bash
   npm install
   ```

2. Generate Prisma Client from the existing schema:

   ```bash
   npx prisma generate
   ```

3. Copy `.env.example` to `.env` and fill in your own values:

   ```env
   DATABASE_URL="your-Neon-connection-string"
   JWT_SECRET="a-random-secret-at-least-32-characters"
   PORT=3000
   NODE_ENV=development
   CORS_ORIGIN=http://localhost:5500
   ```

   Do not commit `.env`. Use the pooled Neon connection string for the application. Keep credentials private.

4. Start the development server:

   ```bash
   npm run dev
   ```

5. Check the server:

   - `GET http://localhost:3000/`
   - `GET http://localhost:3000/health`

## Important database note

This implementation keeps the existing seven-table schema unchanged. It does not run `prisma db push` or migrations. If the database already exists, do not change its structure as part of this feature work.

The current schema has no separate showroom-owner application/request status. Therefore, the Admin Approval flow in this version works by allowing an administrator to review customer accounts and promote a selected customer. A persistent "request owner account" workflow would require an agreed schema change (for example, an owner application table or status field) and an ERD update.

## Creating the first administrator

Public signup always creates a `customer`. No public endpoint accepts `admin` or `showroom_owner`.

After creating the account that should be the first administrator, run this one-time statement in the Neon SQL Editor, replacing the email with that account's email:

```sql
UPDATE users
SET role = 'admin'
WHERE email = 'your-admin-email@example.com';
```

Do not expose an endpoint that allows users to make themselves administrators.

## Admin approval endpoints

All endpoints below require `Authorization: Bearer <token>` and the caller must have role `admin`.

- `GET /api/admin/users` — lists customer accounts for review.
- `PATCH /api/admin/users/:id/role` — changes a customer's role.

Example request body:

```json
{
  "role": "showroom_owner"
}
```

To revoke showroom-owner access, set the role back to `customer`.

## API overview

### Authentication

- `POST /api/auth/signup` (also available as `/register`)
- `POST /api/auth/login`
- `GET /api/auth/me` (authenticated)

Signup body:

```json
{
  "name": "Customer Name",
  "email": "customer@example.com",
  "password": "at-least-8-characters"
}
```

### Questions and answers

- `GET /api/questions`
- `GET /api/questions/:id`
- `POST /api/questions/answers` (authenticated)
- `GET /api/questions/my-answers` (authenticated)

The answer endpoint replaces the current user's previous answer set in one transaction. It validates that every selected option belongs to the submitted question.

### Cars

- `GET /api/cars`
- `GET /api/cars/:id`

Optional query filters: `brand`, `body_type`, `year`.

### Showrooms

- `GET /api/showrooms`
- `GET /api/showrooms?city=Cairo`
- `GET /api/showrooms/:id`
- `GET /api/showrooms/:id/cars`
- `GET /api/showrooms/my` (showroom owner/admin)
- `POST /api/showrooms` (showroom owner)
- `PATCH /api/showrooms/:id` (owner/admin)

### Showroom car listings

All write operations require showroom-owner/admin authentication. The authenticated owner may only modify listings belonging to their own showroom.

- `POST /api/showroom-cars`
- `PATCH /api/showroom-cars/:id`
- `DELETE /api/showroom-cars/:id`

Create listing body:

```json
{
  "showroom_id": 1,
  "car_id": 1,
  "price": 650000,
  "condition": "new",
  "mileage_km": 0,
  "color": "White",
  "status": "available"
}
```

### Recommendations

- `POST /api/recommendations` (authenticated; user must have saved answers)

Optional body:

```json
{
  "limit": 10
}
```

The initial weighted matching implementation maps question categories to existing car attributes (`body_type`, `fuel_type`, `transmission`, `seats`, `fuel_economy`, `safety`, `comfort`, `performance`, `low_maintenance`, `brand_origin`) and uses `showroom_cars.price` for budget questions.

**Important:** the exact values in the `questions.category` and `question_options.value` records determine matching quality. Verify these against the real seeded question data before presenting recommendation scores as final business logic. If a category is not mapped, the API returns a clear 422 response rather than silently pretending to score it.

## Tests

Run:

```bash
npm test
```

The included tests cover the pure recommendation scoring helpers. API/database integration tests still need to be added using a dedicated test database before production deployment.

## Security notes

- Never commit `.env`, Neon credentials, or JWT secrets.
- Public signup always assigns `customer`.
- The current role is loaded from the database for each authenticated request, so an admin role change takes effect immediately.
- Showroom listing ownership is checked on create, update, and delete.
- Do not expose stack traces or raw database errors to API clients.
