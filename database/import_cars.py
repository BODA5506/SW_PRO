import os
import re

import pandas as pd
from sqlalchemy import create_engine, text, URL

# ==========================================
# 1. Connect to Neon PostgreSQL
# ==========================================
db_password = os.environ["NEON_DB_PASSWORD"]

connection_url = URL.create(
    drivername="postgresql+psycopg2",
    username="neondb_owner",
    password=db_password,
    host="ep-raspy-pine-bbseftzt-pooler.c-15.us-east-1.aws.neon.tech",
    port=5432,
    database="neondb",
    query={"sslmode": "require"},
)

engine = create_engine(connection_url, pool_pre_ping=True)
with engine.connect():
    print("Successfully connected to Neon!")

# ==========================================
# 2. Read CSV
# ==========================================
df = pd.read_csv("da.csv", encoding="utf-8-sig")
df.columns = df.columns.str.strip().str.lower()
print("Total CSV rows:", len(df))


# ==========================================
# 3. Clean text values
# ==========================================
def clean_text(value):
    if pd.isna(value):
        return None
    value = str(value).strip()
    return None if value == "" or value.upper() == "N/A" else value


for column in ["company", "model", "color", "transmission",
               "location", "features", "detail_link"]:
    df[column] = df[column].apply(clean_text)

df["location"] = df["location"].replace({"6-Oct": "6th of October"})


# ==========================================
# 4. Extract numeric values
# ==========================================
def extract_number(value):
    if pd.isna(value):
        return None
    numbers = re.sub(r"[^\d]", "", str(value))
    return int(numbers) if numbers else None


df["price"] = df["price"].apply(extract_number)
df["mileage"] = df["mileage"].apply(extract_number)


# ==========================================
# 5. Clean manufacturing year
# ==========================================
def fix_year(row):
    y = pd.to_numeric(row["year"], errors="coerce")
    if pd.notna(y) and 1900 <= y <= 2027:
        return int(y)
    found = re.findall(r"\b(?:19|20)\d{2}\b", str(row["title"]))
    return int(found[-1]) if found else None


df["year"] = df.apply(fix_year, axis=1)


# ==========================================
# 6. Extract transmission from features
# ==========================================
def get_transmission(row):
    if row["transmission"]:
        return row["transmission"]
    if not row["features"]:
        return None
    for option in row["features"].split("|"):
        option = option.strip().lower()
        if option in ["automatic", "manual", "cvt", "dct"]:
            return option.title()
    return None


df["transmission"] = df.apply(get_transmission, axis=1)


# ==========================================
# 7. Convert dates
# ==========================================
df["date_posted"] = pd.to_datetime(
    df["date_posted"], errors="coerce", dayfirst=True
).dt.date


# ==========================================
# 8. Bulk import
# ==========================================
# ==========================================
# 8. Bulk import
# ==========================================
def val(x):
    return None if pd.isna(x) else x


valid = df[
    df["company"].notna()
    & df["model"].notna()
    & df["price"].notna()
    & (df["price"] > 0)
    & (df["price"] < 10**10)
]

listings_skipped = len(df) - len(valid)
cars_inserted = 0
listings_inserted = 0

# ---- Step A: insert missing cars (own transaction, commits first) ----
with engine.begin() as connection:
    rows = connection.execute(text("SELECT id, brand, model, year FROM cars")).all()
    car_ids = {(r.brand, r.model, r.year): r.id for r in rows}

    new_cars = {}
    for r in valid.itertuples(index=False):
        year = None if pd.isna(r.year) else int(r.year)
        key = (r.company, r.model, year)
        if key not in car_ids and key not in new_cars:
            new_cars[key] = {
                "brand": r.company,
                "model": r.model,
                "year": year,
                "transmission": val(r.transmission),
                "description": val(r.features),
            }

    if new_cars:
        connection.execute(
            text("""
                INSERT INTO cars (brand, model, year, transmission, description)
                VALUES (:brand, :model, :year, :transmission, :description)
            """),
            list(new_cars.values()),
        )
        cars_inserted = len(new_cars)

    rows = connection.execute(text("SELECT id, brand, model, year FROM cars")).all()
    car_ids = {(r.brand, r.model, r.year): r.id for r in rows}
    seen_links = {
        r[0] for r in connection.execute(
            text("SELECT detail_link FROM showroom_cars WHERE detail_link IS NOT NULL")
        )
    }

print("Cars step done. New cars:", cars_inserted)

# ---- Step B: build listings in memory ----
listings = []
for r in valid.itertuples(index=False):
    link = val(r.detail_link)
    if link:
        if link in seen_links:
            continue
        seen_links.add(link)

    year = None if pd.isna(r.year) else int(r.year)
    mileage = val(r.mileage)

    listings.append({
        "car_id": car_ids[(r.company, r.model, year)],
        "price": int(r.price),
        "mileage": int(mileage) if mileage is not None and mileage < 10**9 else 0,
        "color": val(r.color),
        "location": val(r.location),
        "date_posted": val(r.date_posted),
        "detail_link": link,
    })

print("Prepared", len(listings), "listings, sending to Neon...")

# ---- Step C: send listings in small chunks, one commit per chunk ----
insert_sql = text("""
    INSERT INTO showroom_cars
        (car_id, showroom_id, price, condition, mileage_km,
         color, status, location, date_posted, detail_link)
    VALUES
        (:car_id, NULL, :price, 'used', :mileage,
         :color, 'available', :location, :date_posted, :detail_link)
""")

CHUNK = 500
for i in range(0, len(listings), CHUNK):
    chunk = listings[i:i + CHUNK]
    with engine.begin() as connection:
        connection.execute(insert_sql, chunk)
    listings_inserted += len(chunk)
    print("Sent", listings_inserted, "of", len(listings))


# ==========================================
# 9. Print results
# ==========================================
print("\nImport completed!")
print("New cars inserted:", cars_inserted)
print("New listings inserted:", listings_inserted)
print("Listings skipped:", listings_skipped)

engine.dispose()