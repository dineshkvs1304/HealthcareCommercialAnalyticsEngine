import pandas as pd
from sqlalchemy import create_engine

engine = create_engine(
    "postgresql://postgres:postgres@localhost:5432/healthcare_analytics"
)

query = """
SELECT
    t.territory_name,
    SUM(s.revenue) AS total_revenue
FROM sales s
JOIN territories t
ON s.territory_id = t.territory_id
GROUP BY t.territory_name
ORDER BY total_revenue DESC;
"""

df = pd.read_sql(query, engine)

print(df)

df.to_csv(
    "territory_revenue_report.csv",
    index=False
)

print("Territory Analysis Complete")