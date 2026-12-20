
-- =========================================================
-- CarMatch Seed Data
-- Safe version: does not truncate or delete existing records
-- =========================================================

BEGIN;

-- 1. USERS
INSERT INTO users (name, email, password_hash, role)
SELECT v.name, v.email, v.password_hash, v.role
FROM (VALUES
    ('Ahmed Hassan', 'ahmed.seller@example.com', 'placeholder_hash_1', 'seller'),
    ('Mona Adel', 'mona.seller@example.com', 'placeholder_hash_2', 'seller'),
    ('Karim Samir', 'karim.seller@example.com', 'placeholder_hash_3', 'seller'),
    ('Sara Ali', 'sara@example.com', 'placeholder_hash_4', 'consumer'),
    ('Omar Khaled', 'omar@example.com', 'placeholder_hash_5', 'consumer')
) AS v(name, email, password_hash, role)
WHERE NOT EXISTS (
    SELECT 1 FROM users u WHERE u.email = v.email
);


-- 2. SHOWROOMS
INSERT INTO showrooms
    (owner_id, name, city, address, latitude, longitude, phone)
SELECT NULL, v.name, v.city, v.address, v.lat, v.lng, v.phone
FROM (VALUES
    ('Cairo Motors', 'Cairo', 'Nasr City, Cairo', 30.0561, 31.3301, '01000000001'),
    ('Elite Cars', 'Cairo', 'New Cairo, Cairo', 30.0074, 31.4913, '01000000002'),
    ('Giza Auto Center', 'Giza', 'Dokki, Giza', 30.0382, 31.2113, '01000000003'),
    ('October Motors', 'Giza', '6th of October City, Giza', 29.9285, 30.9188, '01000000004'),
    ('Alex Auto Hub', 'Alexandria', 'Smouha, Alexandria', 31.2156, 29.9553, '01000000005')
) AS v(name, city, address, lat, lng, phone)
WHERE NOT EXISTS (
    SELECT 1 FROM showrooms s WHERE s.name = v.name
);


-- 3. CARS
-- Includes the original 8 cars and the 12 models needed
-- by the 29 showroom advertisements.
-- MG ZS is included only once.

INSERT INTO cars (brand, model, year, transmission, description)
SELECT v.brand, v.model, v.year, v.transmission, v.description
FROM (VALUES
    -- Original cars
    ('Volkswagen', 'Tiguan', 2018, NULL, NULL),
    ('BMW', 'X6', 2019, 'Automatic', 'Automatic | Air Conditioner'),
    ('MG', 'ZS', 2021, 'Automatic', 'Automatic | Air Conditioner | Power Steering | Remote Control'),
    ('Chevrolet', 'Optra', 2005, 'Automatic', 'Automatic | Air Conditioner | Remote Control'),
    ('Peugeot', '3008', 2021, 'Automatic', 'Automatic | Air Conditioner | Power Steering | Remote Control'),
    ('Jeep', 'Liberty', 2003, 'Automatic', 'Automatic | Air Conditioner | Power Steering | Remote Control'),
    ('Hyundai', 'Accent', 2021, 'Automatic', 'Automatic | Air Conditioner | Power Steering | Remote Control'),
    ('Renault', 'Logan', 2021, 'Automatic', 'Automatic | Air Conditioner | Power Steering | Remote Control'),

    -- Additional showroom catalog cars
    ('Toyota', 'Corolla', 2024, 'Automatic', NULL),
    ('Toyota', 'Prius', 2024, 'Automatic', NULL),
    ('Hyundai', 'Tucson', 2024, 'Automatic', NULL),
    ('Hyundai', 'Elantra', 2024, 'Automatic', NULL),
    ('Kia', 'Picanto', 2024, 'Automatic', NULL),
    ('Kia', 'Sportage', 2024, 'Automatic', NULL),
    ('Nissan', 'Sunny', 2024, 'Automatic', NULL),
    ('Chery', 'Tiggo 7 Pro', 2024, 'Automatic', NULL),
    ('BYD', 'Dolphin', 2024, 'Automatic', NULL),
    ('Toyota', 'Hilux', 2024, 'Automatic', NULL),
    ('Jeep', 'Wrangler', 2024, 'Automatic', NULL)
) AS v(brand, model, year, transmission, description)
WHERE NOT EXISTS (
    SELECT 1
    FROM cars c
    WHERE c.brand = v.brand
      AND c.model = v.model
      AND c.year = v.year
);


-- 4. SHOWROOM CAR ADVERTISEMENTS
-- Every advertisement is connected to an existing car
-- and an existing showroom.

INSERT INTO showroom_cars
    (car_id, showroom_id, price, condition, mileage_km, color, status)
SELECT
    c.id,
    s.id,
    v.price,
    v.cond,
    v.mileage,
    v.color,
    v.status
FROM (VALUES
    -- Corolla
    ('Toyota', 'Corolla', 'Cairo Motors', 1350000, 'new', 0, 'White', 'available'),
    ('Toyota', 'Corolla', 'Giza Auto Center', 1330000, 'new', 0, 'Silver', 'available'),
    ('Toyota', 'Corolla', 'Alex Auto Hub', 980000, 'used', 45000, 'Grey', 'available'),

    -- Prius
    ('Toyota', 'Prius', 'Elite Cars', 1900000, 'new', 0, 'Blue', 'available'),
    ('Toyota', 'Prius', 'Cairo Motors', 1450000, 'used', 32000, 'White', 'available'),

    -- Tucson
    ('Hyundai', 'Tucson', 'Cairo Motors', 1650000, 'new', 0, 'Black', 'available'),
    ('Hyundai', 'Tucson', 'Giza Auto Center', 1640000, 'new', 0, 'White', 'reserved'),
    ('Hyundai', 'Tucson', 'October Motors', 1250000, 'used', 38000, 'Grey', 'available'),

    -- Elantra
    ('Hyundai', 'Elantra', 'Elite Cars', 1100000, 'new', 0, 'Red', 'available'),
    ('Hyundai', 'Elantra', 'Alex Auto Hub', 1090000, 'new', 0, 'White', 'available'),
    ('Hyundai', 'Elantra', 'October Motors', 820000, 'used', 60000, 'Black', 'available'),

    -- Picanto
    ('Kia', 'Picanto', 'Cairo Motors', 750000, 'new', 0, 'Yellow', 'available'),
    ('Kia', 'Picanto', 'Giza Auto Center', 745000, 'new', 0, 'White', 'available'),
    ('Kia', 'Picanto', 'Alex Auto Hub', 520000, 'used', 55000, 'Silver', 'available'),

    -- Sportage
    ('Kia', 'Sportage', 'Elite Cars', 1700000, 'new', 0, 'Grey', 'available'),
    ('Kia', 'Sportage', 'October Motors', 1690000, 'new', 0, 'Black', 'available'),

    -- Sunny
    ('Nissan', 'Sunny', 'Giza Auto Center', 850000, 'new', 0, 'White', 'available'),
    ('Nissan', 'Sunny', 'Alex Auto Hub', 840000, 'new', 0, 'Silver', 'available'),
    ('Nissan', 'Sunny', 'Cairo Motors', 600000, 'used', 70000, 'Grey', 'sold'),

    -- MG ZS
    ('MG', 'ZS', 'Elite Cars', 1050000, 'new', 0, 'Red', 'available'),
    ('MG', 'ZS', 'October Motors', 1040000, 'new', 0, 'White', 'available'),

    -- Tiggo 7 Pro
    ('Chery', 'Tiggo 7 Pro', 'October Motors', 1250000, 'new', 0, 'Blue', 'available'),
    ('Chery', 'Tiggo 7 Pro', 'Alex Auto Hub', 1240000, 'new', 0, 'Black', 'available'),

    -- BYD Dolphin
    ('BYD', 'Dolphin', 'Elite Cars', 1300000, 'new', 0, 'White', 'available'),
    ('BYD', 'Dolphin', 'Alex Auto Hub', 1290000, 'new', 0, 'Grey', 'available'),

    -- Hilux
    ('Toyota', 'Hilux', 'Giza Auto Center', 1800000, 'new', 0, 'White', 'available'),
    ('Toyota', 'Hilux', 'October Motors', 1500000, 'used', 50000, 'Silver', 'available'),

    -- Wrangler
    ('Jeep', 'Wrangler', 'Elite Cars', 4200000, 'new', 0, 'Orange', 'available'),
    ('Jeep', 'Wrangler', 'Cairo Motors', 3600000, 'used', 28000, 'Black', 'available')
) AS v(brand, model, showroom, price, cond, mileage, color, status)
JOIN showrooms s ON s.name = v.showroom
JOIN LATERAL (
    SELECT id
    FROM cars
    WHERE brand = v.brand
      AND model = v.model
    ORDER BY year DESC NULLS LAST, id
    LIMIT 1
) c ON TRUE
WHERE NOT EXISTS (
    SELECT 1
    FROM showroom_cars existing
    WHERE existing.car_id = c.id
      AND existing.showroom_id = s.id
      AND existing.price = v.price
      AND existing.condition = v.cond
      AND existing.mileage_km = v.mileage
      AND existing.color = v.color
      AND existing.status = v.status
);


-- 5. QUESTIONS
INSERT INTO questions (text, category, type, weight, order_num)
SELECT v.text, v.category, v.type, v.weight, v.order_num
FROM (VALUES
    ('What is your budget?', 'budget', 'single_choice', 5, 1),
    ('How many seats do you need?', 'seats', 'single_choice', 4, 2),
    ('How will you mainly use the car?', 'usage', 'single_choice', 3, 3),
    ('Which fuel type do you prefer?', 'fuel_type', 'single_choice', 3, 4),
    ('Which transmission do you prefer?', 'transmission', 'single_choice', 2, 5),
    ('What matters most to you?', 'priority', 'single_choice', 4, 6),
    ('Do you want a new or a used car?', 'condition', 'single_choice', 3, 7),
    ('Which city are you in?', 'city', 'dropdown', 1, 8)
) AS v(text, category, type, weight, order_num)
WHERE NOT EXISTS (
    SELECT 1 FROM questions q WHERE q.order_num = v.order_num
);


-- 6. QUESTION OPTIONS
INSERT INTO question_options (question_id, text, value)
SELECT q.id, v.text, v.value
FROM (VALUES
    -- Budget
    (1, 'Under 900,000 EGP', '0-900000'),
    (1, '900,000 to 1,400,000 EGP', '900000-1400000'),
    (1, '1,400,000 to 2,000,000 EGP', '1400000-2000000'),
    (1, 'Over 2,000,000 EGP', '2000000-99999999'),

    -- Seats
    (2, '1 to 2 people', '2'),
    (2, '3 to 4 people', '4'),
    (2, '5 people', '5'),
    (2, '6 or more', '7'),

    -- Usage
    (3, 'City driving', 'city'),
    (3, 'Highway', 'highway'),
    (3, 'Off-road', 'off_road'),
    (3, 'Work', 'work'),

    -- Fuel type
    (4, 'Petrol', 'petrol'),
    (4, 'Diesel', 'diesel'),
    (4, 'Hybrid', 'hybrid'),
    (4, 'Electric', 'electric'),
    (4, 'No preference', 'any'),

    -- Transmission
    (5, 'Automatic', 'automatic'),
    (5, 'Manual', 'manual'),
    (5, 'No preference', 'any'),

    -- Priority
    (6, 'Fuel economy', 'fuel_economy'),
    (6, 'Safety', 'safety'),
    (6, 'Comfort', 'comfort'),
    (6, 'Performance', 'performance'),
    (6, 'Low maintenance', 'low_maintenance'),

    -- Condition
    (7, 'New', 'new'),
    (7, 'Used', 'used'),
    (7, 'No preference', 'any'),

    -- City
    (8, 'Cairo', 'Cairo'),
    (8, 'Giza', 'Giza'),
    (8, 'Alexandria', 'Alexandria')
) AS v(n, text, value)
JOIN questions q ON q.order_num = v.n
WHERE NOT EXISTS (
    SELECT 1
    FROM question_options existing
    WHERE existing.question_id = q.id
      AND existing.value = v.value
);


-- 7. USER ANSWERS
-- Look up users by email instead of assuming their IDs are 4 and 5.

INSERT INTO user_answers (user_id, question_id, option_id)
SELECT u.id, q.id, o.id
FROM (VALUES
    ('sara@example.com', 1, '0-900000'),
    ('sara@example.com', 2, '4'),
    ('sara@example.com', 3, 'city'),
    ('sara@example.com', 4, 'petrol'),
    ('sara@example.com', 5, 'manual'),
    ('sara@example.com', 6, 'fuel_economy'),
    ('sara@example.com', 7, 'used'),
    ('sara@example.com', 8, 'Giza'),

    ('omar@example.com', 1, '1400000-2000000'),
    ('omar@example.com', 2, '7'),
    ('omar@example.com', 3, 'highway'),
    ('omar@example.com', 4, 'any'),
    ('omar@example.com', 5, 'automatic'),
    ('omar@example.com', 6, 'comfort'),
    ('omar@example.com', 7, 'new'),
    ('omar@example.com', 8, 'Cairo')
) AS v(email, order_num, option_value)
JOIN users u ON u.email = v.email
JOIN questions q ON q.order_num = v.order_num
JOIN question_options o
    ON o.question_id = q.id
   AND o.value = v.option_value
WHERE NOT EXISTS (
    SELECT 1
    FROM user_answers existing
    WHERE existing.user_id = u.id
      AND existing.question_id = q.id
);


-- 8. FINAL COUNTS
SELECT
    (SELECT COUNT(*) FROM users) AS users,
    (SELECT COUNT(*) FROM showrooms) AS showrooms,
    (SELECT COUNT(*) FROM cars) AS cars,
    (SELECT COUNT(*) FROM showroom_cars) AS listings,
    (SELECT COUNT(*) FROM questions) AS questions,
    (SELECT COUNT(*) FROM question_options) AS options,
    (SELECT COUNT(*) FROM user_answers) AS answers;

COMMIT;



BEGIN;

-- NEW CARS (full details)
INSERT INTO cars
    (brand, brand_origin, model, year, body_type, fuel_type, transmission,
     seats, fuel_economy, safety, comfort, performance, low_maintenance, description)
SELECT v.*
FROM (VALUES
    ('Toyota',        'Japan',          'Yaris',     2023, 'Hatchback', 'Petrol',   'Automatic', 5, 4, 4, 3, 3, 5, 'Compact, reliable city car'),
    ('Toyota',        'Japan',          'Fortuner',  2024, 'SUV',       'Diesel',   'Automatic', 7, 2, 4, 4, 4, 4, 'Large 7-seat SUV'),
    ('Toyota',        'Japan',          'Camry',     2023, 'Sedan',     'Hybrid',   'Automatic', 5, 4, 5, 5, 4, 4, 'Comfortable hybrid sedan'),
    ('Honda',         'Japan',          'Civic',     2022, 'Sedan',     'Petrol',   'Automatic', 5, 3, 4, 4, 4, 4, 'Sporty compact sedan'),
    ('Honda',         'Japan',          'CR-V',      2023, 'SUV',       'Petrol',   'Automatic', 5, 3, 5, 4, 3, 4, 'Family SUV'),
    ('Nissan',        'Japan',          'Qashqai',   2023, 'SUV',       'Petrol',   'Automatic', 5, 3, 4, 4, 3, 3, 'Crossover SUV'),
    ('Nissan',        'Japan',          'Sunny',     2012, 'Sedan',     'Petrol',   'Manual',    5, 4, 2, 3, 2, 5, 'Affordable used sedan'),
    ('Hyundai',       'South Korea',    'Accent',    2015, 'Sedan',     'Petrol',   'Manual',    5, 4, 3, 3, 3, 4, 'Popular budget sedan'),
    ('Hyundai',       'South Korea',    'Creta',     2024, 'SUV',       'Petrol',   'Automatic', 5, 3, 4, 4, 3, 4, 'Compact SUV'),
    ('Kia',           'South Korea',    'Cerato',    2023, 'Sedan',     'Petrol',   'Automatic', 5, 3, 4, 4, 4, 3, 'Mid-size sedan'),
    ('Kia',           'South Korea',    'Sorento',   2024, 'SUV',       'Diesel',   'Automatic', 7, 3, 5, 5, 4, 3, '7-seat family SUV'),
    ('Chevrolet',     'USA',            'Lanos',     2008, 'Sedan',     'Petrol',   'Manual',    5, 3, 2, 2, 2, 4, 'Very cheap used sedan'),
    ('Fiat',          'Italy',          'Tipo',      2022, 'Sedan',     'Petrol',   'Manual',    5, 4, 3, 3, 3, 4, 'Economical sedan'),
    ('Skoda',         'Czech Republic', 'Octavia',   2022, 'Sedan',     'Petrol',   'Automatic', 5, 4, 5, 4, 4, 3, 'Spacious European sedan'),
    ('Renault',       'France',         'Duster',    2022, 'SUV',       'Petrol',   'Manual',    5, 3, 3, 3, 3, 4, 'Budget SUV'),
    ('BYD',           'China',          'Atto 3',    2024, 'SUV',       'Electric', 'Automatic', 5, 5, 5, 4, 4, 4, 'Electric crossover'),
    ('MG',            'China',          '5',         2023, 'Sedan',     'Petrol',   'Automatic', 5, 4, 3, 3, 3, 4, 'Value sedan'),
    ('Geely',         'China',          'Coolray',   2024, 'SUV',       'Petrol',   'Automatic', 5, 4, 4, 4, 4, 3, 'Sporty compact SUV'),
    ('Mercedes-Benz', 'Germany',        'C200',      2020, 'Sedan',     'Petrol',   'Automatic', 5, 3, 5, 5, 5, 2, 'Luxury sedan'),
    ('Suzuki',        'Japan',          'Ertiga',    2023, 'MPV',       'Petrol',   'Manual',    7, 4, 3, 3, 2, 5, 'Affordable 7-seat family car')
) AS v(brand, brand_origin, model, year, body_type, fuel_type, transmission,
       seats, fuel_economy, safety, comfort, performance, low_maintenance, description)
WHERE NOT EXISTS (
    SELECT 1 FROM cars c
    WHERE c.brand = v.brand AND c.model = v.model AND c.year = v.year
);


-- LISTINGS FOR THE NEW CARS (matched by brand + model + year)
INSERT INTO showroom_cars
    (car_id, showroom_id, price, condition, mileage_km, color, status)
SELECT c.id, s.id, v.price, v.cond, v.mileage, v.color, v.status
FROM (VALUES
    ('Toyota',        'Yaris',   2023, 'Cairo Motors',     880000,  'used', 18000,  'White',  'available'),
    ('Toyota',        'Fortuner',2024, 'Elite Cars',       3100000, 'new',  0,      'Black',  'available'),
    ('Toyota',        'Camry',   2023, 'Elite Cars',       2400000, 'new',  0,      'Silver', 'available'),
    ('Honda',         'Civic',   2022, 'Elite Cars',       1450000, 'used', 25000,  'Grey',   'available'),
    ('Honda',         'CR-V',    2023, 'Cairo Motors',     2300000, 'new',  0,      'White',  'available'),
    ('Nissan',        'Qashqai', 2023, 'Giza Auto Center', 1500000, 'new',  0,      'Blue',   'available'),
    ('Nissan',        'Sunny',   2012, 'Giza Auto Center', 380000,  'used', 165000, 'Silver', 'available'),
    ('Hyundai',       'Accent',  2015, 'October Motors',   450000,  'used', 140000, 'White',  'available'),
    ('Hyundai',       'Creta',   2024, 'Alex Auto Hub',    1400000, 'new',  0,      'Grey',   'available'),
    ('Kia',           'Cerato',  2023, 'Cairo Motors',     1250000, 'new',  0,      'Black',  'available'),
    ('Kia',           'Sorento', 2024, 'Elite Cars',       2600000, 'new',  0,      'White',  'available'),
    ('Chevrolet',     'Lanos',   2008, 'October Motors',   210000,  'used', 230000, 'Red',    'available'),
    ('Fiat',          'Tipo',    2022, 'Alex Auto Hub',    780000,  'used', 48000,  'White',  'available'),
    ('Skoda',         'Octavia', 2022, 'Giza Auto Center', 1350000, 'used', 30000,  'Grey',   'reserved'),
    ('Renault',       'Duster',  2022, 'October Motors',   790000,  'used', 52000,  'Brown',  'available'),
    ('BYD',           'Atto 3',  2024, 'Cairo Motors',     1750000, 'new',  0,      'Blue',   'available'),
    ('MG',            '5',       2023, 'Alex Auto Hub',    840000,  'new',  0,      'Red',    'available'),
    ('Geely',         'Coolray', 2024, 'Giza Auto Center', 1200000, 'new',  0,      'White',  'available'),
    ('Mercedes-Benz', 'C200',    2020, 'Cairo Motors',     2100000, 'used', 60000,  'Black',  'available'),
    ('Suzuki',        'Ertiga',  2023, 'Alex Auto Hub',    1050000, 'new',  0,      'White',  'available')
) AS v(brand, model, year, showroom, price, cond, mileage, color, status)
JOIN showrooms s ON s.name = v.showroom
JOIN cars c ON c.brand = v.brand AND c.model = v.model AND c.year = v.year
WHERE NOT EXISTS (
    SELECT 1 FROM showroom_cars e
    WHERE e.car_id = c.id
      AND e.showroom_id = s.id
      AND e.price = v.price
      AND e.condition = v.cond
      AND e.mileage_km = v.mileage
      AND e.color = v.color
      AND e.status = v.status
);

SELECT
    (SELECT COUNT(*) FROM cars)          AS cars,       -- expect 39
    (SELECT COUNT(*) FROM showroom_cars) AS listings;   -- expect 49

COMMIT;