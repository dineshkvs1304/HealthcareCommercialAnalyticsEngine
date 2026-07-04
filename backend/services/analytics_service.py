import pandas as pd

from api.database import engine

# DASHBOARD SUMMARY

def get_dashboard_summary():

    query = """
    SELECT
        (SELECT COUNT(*) FROM doctors) AS total_doctors,
        (SELECT COUNT(*) FROM hospitals) AS total_hospitals,
        (SELECT COUNT(*) FROM products) AS total_products,
        (SELECT COUNT(*) FROM territories) AS total_territories,
        (SELECT COALESCE(SUM(revenue), 0) FROM sales) AS total_revenue,
        (SELECT COALESCE(SUM(quantity_sold), 0) FROM sales)
            AS total_quantity_sold,
        (SELECT COUNT(*) FROM sales) AS total_sales;
    """

    df = pd.read_sql(query, engine)

    return df.to_dict(orient="records")

# MONTHLY SALES

def get_monthly_sales():

    query = """
    SELECT
        DATE_TRUNC('month', sale_date) AS month,
        COALESCE(SUM(revenue), 0) AS total_revenue
    FROM sales
    GROUP BY DATE_TRUNC('month', sale_date)
    ORDER BY month;
    """

    df = pd.read_sql(query, engine)

    df["month"] = df["month"].astype(str)

    return df.to_dict(orient="records")

# SALES TREND

def get_sales_trend():

    query = """
    SELECT
        sale_date,
        COALESCE(SUM(revenue), 0) AS revenue,
        COALESCE(SUM(quantity_sold), 0) AS quantity
    FROM sales
    GROUP BY sale_date
    ORDER BY sale_date;
    """

    df = pd.read_sql(query, engine)

    df["sale_date"] = df["sale_date"].astype(str)

    return df.to_dict(orient="records")

# TOP PRODUCTS

def get_top_products():

    query = """
    SELECT
        p.product_name,
        COALESCE(SUM(s.revenue), 0) AS total_revenue,
        COALESCE(SUM(s.quantity_sold), 0) AS total_quantity
    FROM sales s
    JOIN products p
        ON s.product_id = p.product_id
    GROUP BY
        p.product_id,
        p.product_name
    ORDER BY total_revenue DESC
    LIMIT 10;
    """

    df = pd.read_sql(query, engine)

    return df.to_dict(orient="records")

# REVENUE BY PRODUCT

def get_revenue_by_product():

    query = """
    SELECT
        p.product_name,
        COALESCE(SUM(s.revenue), 0) AS total_revenue
    FROM sales s
    JOIN products p
        ON s.product_id = p.product_id
    GROUP BY
        p.product_id,
        p.product_name
    ORDER BY total_revenue DESC;
    """

    df = pd.read_sql(query, engine)

    return df.to_dict(orient="records")

# REVENUE BY TERRITORY

def get_revenue_by_territory():

    query = """
    SELECT
        t.territory_name,
        COALESCE(SUM(s.revenue), 0) AS total_revenue
    FROM sales s
    JOIN territories t
        ON s.territory_id = t.territory_id
    GROUP BY
        t.territory_id,
        t.territory_name
    ORDER BY total_revenue DESC;
    """

    df = pd.read_sql(query, engine)

    return df.to_dict(orient="records")

# TOP DOCTORS

def get_top_doctors():

    query = """
    SELECT
        d.doctor_name,
        d.specialty,
        h.hospital_name,
        COALESCE(SUM(s.revenue), 0) AS total_revenue,
        COALESCE(SUM(s.quantity_sold), 0) AS total_quantity
    FROM sales s
    JOIN doctors d
        ON s.doctor_id = d.doctor_id
    JOIN hospitals h
        ON d.hospital_id = h.hospital_id
    GROUP BY
        d.doctor_id,
        d.doctor_name,
        d.specialty,
        h.hospital_id,
        h.hospital_name
    ORDER BY total_revenue DESC
    LIMIT 10;
    """

    df = pd.read_sql(query, engine)

    return df.to_dict(orient="records")

# TOP TERRITORIES

def get_top_territories():

    query = """
    SELECT
        t.territory_name,
        t.region,
        t.manager_name,
        COALESCE(SUM(s.revenue), 0) AS total_revenue,
        COALESCE(SUM(s.quantity_sold), 0) AS total_quantity
    FROM sales s
    JOIN territories t
        ON s.territory_id = t.territory_id
    GROUP BY
        t.territory_id,
        t.territory_name,
        t.region,
        t.manager_name
    ORDER BY total_revenue DESC;
    """

    df = pd.read_sql(query, engine)

    return df.to_dict(orient="records")

# HOSPITAL PERFORMANCE

def get_hospital_performance():

    query = """
    SELECT
        h.hospital_name,
        h.city,
        h.state,
        COUNT(DISTINCT d.doctor_id) AS total_doctors,
        COALESCE(SUM(s.quantity_sold), 0) AS total_quantity,
        COALESCE(SUM(s.revenue), 0) AS total_revenue
    FROM hospitals h
    JOIN doctors d
        ON h.hospital_id = d.hospital_id
    JOIN sales s
        ON d.doctor_id = s.doctor_id
    GROUP BY
        h.hospital_id,
        h.hospital_name,
        h.city,
        h.state
    ORDER BY total_revenue DESC;
    """

    df = pd.read_sql(query, engine)

    return df.to_dict(orient="records")

# PRODUCT PERFORMANCE

def get_product_performance():

    query = """
    SELECT
        p.product_name,
        p.category,
        p.unit_price,
        COALESCE(SUM(s.quantity_sold), 0) AS total_quantity,
        COALESCE(SUM(s.revenue), 0) AS total_revenue
    FROM products p
    JOIN sales s
        ON p.product_id = s.product_id
    GROUP BY
        p.product_id,
        p.product_name,
        p.category,
        p.unit_price
    ORDER BY total_revenue DESC;
    """

    df = pd.read_sql(query, engine)

    return df.to_dict(orient="records")

# CAMPAIGN PERFORMANCE

def get_campaign_performance():

    query = """
    SELECT
        mc.campaign_name,
        p.product_name,
        mc.budget,
        mc.start_date,
        mc.end_date
    FROM marketing_campaigns mc
    JOIN products p
        ON mc.product_id = p.product_id
    ORDER BY mc.start_date DESC;
    """

    df = pd.read_sql(query, engine)

    df["start_date"] = df["start_date"].astype(str)
    df["end_date"] = df["end_date"].astype(str)

    return df.to_dict(orient="records")