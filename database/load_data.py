import pandas as pd
from sqlalchemy import create_engine

engine = create_engine(
    "postgresql://postgres:postgres@localhost:5432/healthcare_analytics"
)

products = pd.read_csv("../data/raw/products.csv")
hospitals = pd.read_csv("../data/raw/hospitals.csv")
doctors = pd.read_csv("../data/raw/doctors.csv")
territories = pd.read_csv("../data/raw/territories.csv")
campaigns = pd.read_csv("../data/raw/marketing_campaigns.csv")
sales = pd.read_csv("../data/raw/sales.csv")

products.to_sql(
    "products",
    engine,
    if_exists="append",
    index=False
)

hospitals.to_sql(
    "hospitals",
    engine,
    if_exists="append",
    index=False
)

doctors.to_sql(
    "doctors",
    engine,
    if_exists="append",
    index=False
)

territories.to_sql(
    "territories",
    engine,
    if_exists="append",
    index=False
)

campaigns.to_sql(
    "marketing_campaigns",
    engine,
    if_exists="append",
    index=False
)

sales.to_sql(
    "sales",
    engine,
    if_exists="append",
    index=False,
    chunksize=5000
)

print("Data Loaded Successfully!")