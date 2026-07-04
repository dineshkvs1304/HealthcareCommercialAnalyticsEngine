import pandas as pd
from sqlalchemy import create_engine

engine = create_engine(
    "postgresql://postgres:postgres@localhost:5432/healthcare_analytics"
)

query = """
SELECT
    p.product_name,
    SUM(s.revenue) AS total_revenue
FROM sales s
JOIN products p
ON s.product_id = p.product_id
GROUP BY p.product_name
ORDER BY total_revenue DESC;
"""

df = pd.read_sql(query, engine)

print(df)

df.to_csv(
    "product_revenue_report.csv",
    index=False
)

print("Revenue Analysis Complete")