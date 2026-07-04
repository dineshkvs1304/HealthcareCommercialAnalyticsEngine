from faker import Faker
import pandas as pd
import random
from datetime import datetime, timedelta
import os

fake = Faker()

# Create output folder
os.makedirs("raw", exist_ok=True)

# -------------------------
# PRODUCTS
# -------------------------

products = []

product_names = [
    "CardioPlus",
    "DiabeCare",
    "NeuroMax",
    "PulmoHeal",
    "OrthoFlex",
    "GastroAid",
    "ImmunoBoost",
    "PainReliefX",
    "HepatoGuard",
    "KidneyCare",
    "OncoLife",
    "RespiraPro",
    "HeartShield",
    "SugarControl",
    "ArthroEase",
    "BrainVital",
    "LiverSafe",
    "LungCare",
    "BoneStrong",
    "HealthPrime"
]

categories = [
    "Cardiology",
    "Diabetes",
    "Neurology",
    "Pulmonology",
    "Orthopedics",
    "Gastroenterology",
    "Immunology",
    "Pain Management"
]

for i in range(20):
    products.append({
        "product_id": i + 1,
        "product_name": product_names[i],
        "category": random.choice(categories),
        "unit_price": round(random.uniform(50, 500), 2)
    })

products_df = pd.DataFrame(products)

# -------------------------
# HOSPITALS
# -------------------------

hospitals = []

for i in range(100):
    hospitals.append({
        "hospital_id": i + 1,
        "hospital_name": fake.company() + " Hospital",
        "city": fake.city(),
        "state": fake.state()
    })

hospitals_df = pd.DataFrame(hospitals)

# -------------------------
# DOCTORS
# -------------------------

specialties = [
    "Cardiologist",
    "Neurologist",
    "Orthopedic",
    "Pulmonologist",
    "Endocrinologist",
    "Gastroenterologist"
]

doctors = []

for i in range(500):
    doctors.append({
        "doctor_id": i + 1,
        "doctor_name": fake.name(),
        "specialty": random.choice(specialties),
        "hospital_id": random.randint(1, 100)
    })

doctors_df = pd.DataFrame(doctors)

# -------------------------
# TERRITORIES
# -------------------------

territories = []

regions = [
    "North",
    "South",
    "East",
    "West",
    "Central"
]

for i in range(15):
    territories.append({
        "territory_id": i + 1,
        "territory_name": f"Territory_{i+1}",
        "region": random.choice(regions),
        "manager_name": fake.name()
    })

territories_df = pd.DataFrame(territories)

# -------------------------
# MARKETING CAMPAIGNS
# -------------------------

campaigns = []

for i in range(50):
    campaigns.append({
        "campaign_id": i + 1,
        "campaign_name": f"Campaign_{i+1}",
        "product_id": random.randint(1, 20),
        "budget": round(random.uniform(5000, 100000), 2),
        "start_date": fake.date_between(
            start_date="-2y",
            end_date="-1y"
        ),
        "end_date": fake.date_between(
            start_date="-1y",
            end_date="today"
        )
    })

campaigns_df = pd.DataFrame(campaigns)

# -------------------------
# SALES
# -------------------------

sales = []

start_date = datetime(2023, 1, 1)

for i in range(100000):

    sale_date = start_date + timedelta(
        days=random.randint(0, 730)
    )

    quantity = random.randint(1, 100)

    product_id = random.randint(1, 20)

    price = products_df.loc[
        products_df["product_id"] == product_id,
        "unit_price"
    ].values[0]

    revenue = round(quantity * price, 2)

    sales.append({
        "sale_id": i + 1,
        "sale_date": sale_date.date(),
        "product_id": product_id,
        "doctor_id": random.randint(1, 500),
        "territory_id": random.randint(1, 15),
        "quantity_sold": quantity,
        "revenue": revenue
    })

sales_df = pd.DataFrame(sales)

# -------------------------
# SAVE CSV FILES
# -------------------------

products_df.to_csv("raw/products.csv", index=False)
hospitals_df.to_csv("raw/hospitals.csv", index=False)
doctors_df.to_csv("raw/doctors.csv", index=False)
territories_df.to_csv("raw/territories.csv", index=False)
campaigns_df.to_csv("raw/marketing_campaigns.csv", index=False)
sales_df.to_csv("raw/sales.csv", index=False)

print("Dataset Generated Successfully!")