# CarMatch / SmartCar – API contract (Phase 2)

This is what the **frontend sends and expects back**. Backend (Abdelrahman, Abdelrahman Gamal) and Database (Youssef): please match these shapes, or tell Deja what you changed.

- Base URL: `http://localhost:3000/api` (set in `js/api.js` → `API_URL`)
- All route names are in one place: `js/api.js` → `ENDPOINTS`. If you rename a route, change it there only.
- Logged-in requests send `Authorization: Bearer <token>`.
- **Prices and budgets are in Egyptian pounds (EGP)**, as whole numbers (e.g. `1950000`).
- Errors: any non-2xx status with `{ "message": "..." }`. The message is shown to the user.
- If the backend is not running, every page falls back to sample data (`js/mock-*.js`), so the frontend can be demoed alone.

Roles: `customer`, `showroom_owner`, `admin`.

---

## 1. Auth

### `POST /api/auth/register`
```json
{ "name": "Sara Ahmed", "first_name": "Sara", "last_name": "Ahmed",
  "email": "sara@example.com", "password": "********", "role": "customer" }
```
`role` is `customer` or `showroom_owner` (never let the client create `admin`).

### `POST /api/auth/login`
```json
{ "email": "sara@example.com", "password": "********" }
```

**Both return:**
```json
{ "token": "<jwt>", "user": { "id": 1, "name": "Sara Ahmed", "email": "sara@example.com", "role": "customer" } }
```

### `POST /api/auth/logout` – called on log out (can just return `{ "message": "ok" }`).
### `PUT /api/auth/me` – `{ "name": "New Name" }` from the dashboard profile.

---

## 2. Questions (the same for everyone)

### `GET /api/questions`
Returns **all** questions with their options. Every user gets the same questions, in the order of `order`.

```json
{
  "questions": [
    {
      "id": 1, "order": 10, "text": "What is your maximum budget?",
      "type": "range", "key": "budget_max", "min": 300000, "max": 8000000, "step": 50000, "default": 1500000,
      "question_options": []
    },
    {
      "id": 2, "order": 20, "text": "What will you mostly use the car for?",
      "type": "single", "key": "usage",
      "question_options": [
        { "id": 21, "text": "Getting around the city", "value": "city" },
        { "id": 23, "text": "Off-road and adventure", "value": "offroad" }
      ]
    },
    {
      "id": 12, "order": 70, "text": "What matters most to you?",
      "type": "multiple", "max_selections": 2, "key": "priorities",
      "question_options": [ { "id": 121, "text": "Performance", "value": "performance" } ]
    }
  ]
}
```

| Field | Needed? | Meaning |
|---|---|---|
| `id`, `text`, `question_options[].id/text` | yes | as in Phase 1 |
| `order` | recommended | position in the quiz |
| `type` | recommended | `single` (default), `multiple`, `range` (slider), `select` (dropdown) |
| `max_selections` | for `multiple` | e.g. 2 |
| `key`, `value` | optional | what the answer means (`budget_max`, `seats`, `usage`, `body`, `fuel`, `transmission`, `priorities`, `condition`, `city`). Used by the backend algorithm and the offline demo |
| `hint` | optional | small help text under the question |

**Prisma idea (Youssef):** add to the `Question` model
```prisma
order           Int      @default(0)
type            String   @default("single")
maxSelections   Int?     @map("max_selections")
key             String?
```
and `value String?` to `QuestionOption`.
The full sample question set the frontend uses offline is in `js/mock-questions.js` (9 questions). It's a good starting point for the seed data.

---

## 3. Answers → database

### `POST /api/answers`
Sent from the results page, **once per quiz**. The results page is only shown to **logged-in users** (a login pop-up appears otherwise), so this request always has a `Bearer` token and the answers can be linked to the user. One answer per question.
```json
{
  "answers": [
    { "question_id": 1, "option_ids": [], "value": 1500000 },
    { "question_id": 2, "option_ids": [23], "value": null },
    { "question_id": 12, "option_ids": [121, 122], "value": null }
  ]
}
```
`value` is only used for `range` questions (the budget).
**Returns** the id of the saved answer set:
```json
{ "message": "Answers saved", "session_id": 17 }
```
(`answer_set_id` or `id` also work.) Return `401` if a login is required; the page then asks the user to log in and keeps the answers.

---

## 4. Recommendations (computed from the saved answers)

### `POST /api/recommendations`
```json
{ "session_id": 17 }
```
(If there is no `session_id`, the frontend sends `{ "answers": [...] }` instead.)

**Returns** the cars sorted best first (send 6: the page shows the top 3 big and 3 more small):
```json
{
  "results": [
    {
      "id": 7, "brand": "Kia", "model": "Sportage", "name": "Kia Sportage", "year": 2023,
      "condition": "new", "price": 1950000, "seats": 5, "fuel": "petrol",
      "transmission": "automatic", "body": "suv",
      "image_url": "https://.../sportage.jpg",
      "score": 88,
      "reasons": ["Fits your budget: EGP 1,950,000 of your EGP 2,000,000.", "It is a SUV, the type you wanted.", "Strong safety record."],
      "breakdown": [
        { "category": "Budget", "weight": 0.25, "match": 0.97 },
        { "category": "Body type", "weight": 0.15, "match": 1 }
      ],
      "showrooms": [ { "id": 3, "name": "New Cairo Cars", "city": "Cairo" } ]
    }
  ]
}
```
- `score`: 0–100 (0–1 is also accepted).
- `reasons`, `breakdown`, `showrooms`, `image_url` are optional but make the page much better (explainable recommendations).

**Weighted algorithm (from the Phase 2 plan, also coded in `js/mock-cars.js` → `mockRecommend`):**

| Category | Weight |
|---|---|
| Budget | 25% |
| Body type | 15% |
| Fuel type | 10% |
| Transmission | 10% |
| Performance | 10% |
| Safety | 10% |
| Comfort & technology | 10% |
| Maintenance & usage | 10% |

`Score = Σ weight × match`, where match is 0–1. Hard rules: price over budget or too few seats → car removed. “No preference” = match 1. A priority the user picked counts as 1 if the car is strong in it and 0.3 if not; a priority they didn't pick counts as 0.8.

---

## 5. Cars, brands and body types (all from the database)

The frontend takes **every car, brand, body type and fuel type from the database**. The brand, body type and fuel filters, the home search box, the price slider range and the dashboard's "Add a car" suggestions are all built from these routes. The sample cars in `js/mock-cars.js` are only used when the backend is off.

- `GET /api/cars` → `{ "cars": [ car, ... ] }` (a plain array also works)
- `GET /api/cars/:id` → `car` (or `{ "car": car }`)
- `GET /api/brands` → `{ "brands": [ { "id": 1, "name": "Toyota" } ] }` *(optional – if missing, brands are taken from the cars)*
- `GET /api/car-types` → `{ "car_types": [ { "id": 1, "name": "SUV" } ] }` *(optional – if missing, types are taken from the cars)*

Brand, type and fuel can be **plain text or the joined row** (Prisma `include`), both work:
```json
{
  "id": 7,
  "brand": { "id": 3, "name": "Kia" },
  "model": "Sportage",
  "car_type": { "id": 2, "name": "SUV" },
  "fuel_type": "Petrol",
  "transmission": "Automatic",
  "year": 2023, "condition": "new", "price": 1950000, "seats": 5,
  "mileage": 0, "engine": "1.6L Turbo", "horsepower": 177, "consumption": 7.4,
  "image_url": "https://.../sportage.jpg",
  "description": "A stylish family SUV...",
  "usage": ["highway", "offroad"], "strengths": ["comfort", "safety"],
  "featured": true
}
```
- Type and fuel names are shown exactly as the database writes them ("SUV", "Pick-up"...). For filtering they're turned into lower case, so keep the same spelling in `cars` and `car_types`.
- `featured: true` puts a car on the home page (otherwise the newest 4 are shown).
- `usage` and `strengths` power the "Best for" / "Strengths" lists and the offline scoring. They're optional.
- snake_case or camelCase both work (`body_type`, `carType`, `fuelType`, `image_url`, `imageUrl`).

---

### Compare 2 cars (the Compare pop-up)
Opened with the **Compare** button on a car's details page. From the quiz results you can compare with your other matches; from browsing, with any car. **No new backend work is required.** The pop-up calls `GET /api/cars/:id` for each car.
Optional, slightly faster: `GET /api/cars/compare?ids=7,12` → `{ "cars": [ car, car ] }`.
(If you add it, define it **before** `/api/cars/:id` in Express, or "compare" will be read as an id.)
The more detail fields a car has (`engine`, `horsepower`, `consumption`, `mileage`, `usage`, `strengths`), the more rows the comparison shows.

---

## 6. Showrooms

- `GET /api/showrooms?car_id=7` → `{ "showrooms": [ showroom, ... ] }` (only those with that car when `car_id` is given)
- `GET /api/showrooms/nearby?lat=30.04&lng=31.23&car_id=7` → same, sorted by distance, with `distance_km`
- `POST /api/showrooms` (admin / owner) → create a showroom

Showroom fields: `id, name, city, area, address, phone, latitude, longitude, cars: [car ids]` (or `showroom_cars: [{ car_id }]`).

## 7. Showroom listings (dashboard, role `showroom_owner`)

- `POST /api/showroom-cars` – add a car to the owner's showroom
- `PUT /api/showroom-cars/:id` – edit price, status (`active | draft | sold`), etc.
- `DELETE /api/showroom-cars/:id`

Body = the car fields above plus `status`, `city`, `color`, `description`, and **`car_id`**: the id of the car in the `cars` table when the owner picked a model from the database (it is `null` when they typed a car that is not in the database). Only the owner of the showroom (or an admin) may change it.
