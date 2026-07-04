import pandas as pd
from sqlalchemy import create_engine
from sklearn.model_selection import train_test_split
from sklearn.metrics import mean_absolute_error
from xgboost import XGBRegressor
import joblib

# Database Connection
engine = create_engine(
    "postgresql+psycopg2://postgres:postgres@localhost:5432/healthcare_analytics"
)

# Load Sales Data
query = """
SELECT
    sale_date,
    product_id,
    quantity_sold,
    revenue
FROM sales
"""

df = pd.read_sql(query, engine)

# Convert Date
df["sale_date"] = pd.to_datetime(df["sale_date"])

# Create Features
df["year"] = df["sale_date"].dt.year
df["month"] = df["sale_date"].dt.month
df["day"] = df["sale_date"].dt.day

# Features
X = df[
    [
        "product_id",
        "quantity_sold",
        "year",
        "month",
        "day"
    ]
]

# Target
y = df["revenue"]

# Split
X_train, X_test, y_train, y_test = train_test_split(
    X,
    y,
    test_size=0.2,
    random_state=42
)

# Model
model = XGBRegressor(
    n_estimators=100,
    max_depth=6,
    learning_rate=0.1
)

model.fit(X_train, y_train)

# Prediction
predictions = model.predict(X_test)

# Evaluation
mae = mean_absolute_error(
    y_test,
    predictions
)

print(f"Mean Absolute Error: {mae}")

# Save Model
joblib.dump(
    model,
    "sales_forecast_model.pkl"
)

print("Forecasting Model Saved Successfully")