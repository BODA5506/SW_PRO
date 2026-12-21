# CarMatch quiz questions (for the database)

These are the 9 questions the frontend uses when the backend is off (`js/mock-questions.js`).
Please make the questions in the database match them, so the quiz and the recommendation scoring line up.
Everyone gets the same questions, in this order. Prices are in Egyptian pounds (EGP).

**Columns to add** (see `API_CONTRACT.md`, section 2):
- `Question`: `order`, `type`, `key`, `max_selections`, `hint`
- `QuestionOption`: `value`

`type` is one of: `single` (pick one), `multiple` (pick up to `max_selections`), `range` (slider), `select` (dropdown).
`key` and `value` are what the recommendation algorithm reads. Please keep them exactly as written (lower case, with underscores).

---

### 1. What is your maximum budget?
- id `1` · order `10` · type `range` · key `budget_max`
- min `300000` · max `8000000` · step `50000` · default `1500000`
- hint: *In Egyptian pounds. We only show cars at or under this price.*
- no options (the slider value is saved in `value`)

### 2. What will you mostly use the car for?
- id `2` · order `20` · type `single` · key `usage`

| option id | text | value |
|---|---|---|
| 21 | Getting around the city | `city` |
| 22 | Family trips and school runs | `highway` (also counts as a comfort priority) |
| 23 | Off-road and adventure | `offroad` |
| 24 | Work and carrying things | `work` |
| 25 | Long highway drives | `highway` |

### 3. How many people usually ride in the car?
- id `7` · order `30` · type `single` · key `seats`

| option id | text | value |
|---|---|---|
| 71 | 1 - 2 people | `2` |
| 72 | 3 - 4 people | `4` |
| 73 | 5 people | `5` |
| 74 | 6 or more | `7` |

### 4. Do you have a body type in mind?
- id `8` · order `40` · type `multiple` · max_selections `2` · key `body`
- hint: *Pick up to 2, or choose "No preference".*

| option id | text | value |
|---|---|---|
| 81 | Hatchback | `hatchback` |
| 82 | Sedan | `sedan` |
| 83 | SUV | `suv` |
| 84 | Pickup | `pickup` |
| 85 | Van / MPV | `van` |
| 86 | No preference | `any` (clears the other choices) |

The body `value`s should match the names in the `car_types` table, written in lower case (e.g. "SUV" → `suv`).

### 5. Which fuel do you prefer?
- id `9` · order `50` · type `single` · key `fuel`

| option id | text | value |
|---|---|---|
| 91 | Petrol | `petrol` |
| 92 | Diesel | `diesel` |
| 93 | Hybrid | `hybrid` |
| 94 | Electric | `electric` |
| 95 | No preference | `any` |

### 6. Automatic or manual?
- id `11` · order `60` · type `single` · key `transmission`

| option id | text | value |
|---|---|---|
| 111 | Automatic | `automatic` |
| 112 | Manual | `manual` |
| 113 | No preference | `any` |

### 7. What matters most to you?
- id `12` · order `70` · type `multiple` · max_selections `2` · key `priorities`
- hint: *Pick up to 2.*

| option id | text | value |
|---|---|---|
| 121 | Performance | `performance` |
| 122 | Safety | `safety` |
| 123 | Comfort & technology | `comfort` |
| 124 | Fuel economy | `fuel_economy` |
| 125 | Low maintenance | `low_maintenance` |

### 8. New or used?
- id `14` · order `80` · type `single` · key `condition`

| option id | text | value |
|---|---|---|
| 141 | New | `new` |
| 142 | Used | `used` |
| 143 | No preference | `any` |

### 9. Which city are you in?
- id `15` · order `90` · type `select` · key `city`
- hint: *We use this to show showrooms near you.*

| option id | text | value |
|---|---|---|
| 151 | Cairo | `Cairo` |
| 152 | Giza | `Giza` |
| 153 | Alexandria | `Alexandria` |
| 154 | Mansoura | `Mansoura` |
| 155 | Hurghada | `Hurghada` |
| 156 | Luxor | `Luxor` |

---

**Note on ids:** the ids above are the ones the offline demo uses. The database can use its own ids. The frontend only needs `key` and `value` to stay the same.
