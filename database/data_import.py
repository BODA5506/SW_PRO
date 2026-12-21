
import pandas as pd
import os

from pathlib import Path
from dotenv import load_dotenv
from sqlalchemy import create_engine, text
from sqlalchemy.engine import make_url# Load environment variables
BASE_DIR = Path(__file__).resolve().parent
load_dotenv(BASE_DIR / ".env")

# Get database URL
DATABASE_URL = os.getenv("DATABASE_URL")

# Check configuration
print("Database URL loaded:", bool(DATABASE_URL))

if not DATABASE_URL:
    raise ValueError("DATABASE_URL not found in .env")

# Display username safely (without password)
print("Database username:", make_url(DATABASE_URL).username)

# Create database connection
engine = create_engine(DATABASE_URL)

# Test connection
try:
    with engine.connect() as connection:
        connection.execute(text("SELECT 1"))
        print("Connected to Neon successfully!")

except Exception as e:
    print("Connection failed:", e)


if not DATABASE_URL:
    raise ValueError("DATABASE_URL not found in .env file")

# # Connect to Neon PostgreSQL


# CSV file location
CSV_FILE = r"C:\Users\YOUSSEF\Desktop\da (1).csv"


def import_cars():

    try:
        # Read CSV
        df = pd.read_csv(CSV_FILE)

        print("CSV loaded successfully!")
        print("Number of cars:", len(df))

        # Import into a temporary staging table
        df.to_sql(
            name="cars_import",
            con=engine,
            if_exists="replace",
            index=False,
            chunksize=1000,
            method="multi"
        )

        print("Successfully imported cars into Neon!")

        # Verify imported records
        with engine.connect() as connection:
            from sqlalchemy import text

            result = connection.execute(
                text("SELECT COUNT(*) FROM cars_import")
            )

            print("Records in Neon:", result.scalar())

    except Exception as e:
        print("Import failed:", e)

    finally:
        engine.dispose()


if __name__ == "__main__":
    import_cars()
