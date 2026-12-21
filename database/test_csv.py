# import pandas as pd

# df = pd.read_csv(r"C:\Users\YOUSSEF\Desktop\da (1).csv")

# print(df.head())
# print(df.columns.tolist())
# print(df.shape)


from sqlalchemy import text

try:
    with engine.connect() as connection:
        result = connection.execute(text("SELECT version()"))
        print("Connected to Neon successfully!")
        print(result.fetchone()[0])

except Exception as e:
    print("Connection failed:", e)