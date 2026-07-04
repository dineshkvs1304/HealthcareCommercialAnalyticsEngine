from fastapi import APIRouter

from services.forecast_service import generate_forecast

from services.analytics_service import (
    get_dashboard_summary,
    get_monthly_sales,
    get_sales_trend,
    get_top_products,
    get_revenue_by_product,
    get_revenue_by_territory,
    get_top_doctors,
    get_top_territories,
    get_hospital_performance,
    get_product_performance,
    get_campaign_performance,
)


router = APIRouter()


# HOME

@router.get("/")
def home():
    return {
        "project": "Healthcare Commercial Analytics Engine",
        "version": "2.0.0",
        "status": "Running Successfully"
    }

@router.get("/health")
def health_check():
    return {
        "status": "healthy",
        "service": "Healthcare Commercial Analytics Engine API",
        "version": "2.0.0"
    }

# DASHBOARD SUMMARY

@router.get("/dashboard-summary")
def dashboard_summary():
    return get_dashboard_summary()

# MONTHLY SALES

@router.get("/monthly-sales")
def monthly_sales():
    return get_monthly_sales()

# SALES TREND

@router.get("/sales-trend")
def sales_trend():
    return get_sales_trend()

# TOP PRODUCTS

@router.get("/top-products")
def top_products():
    return get_top_products()

# REVENUE BY PRODUCT

@router.get("/revenue-by-product")
def revenue_by_product():
    return get_revenue_by_product()


# REVENUE BY TERRITORY

@router.get("/revenue-by-territory")
def revenue_by_territory():
    return get_revenue_by_territory()


# TOP DOCTORS

@router.get("/top-doctors")
def top_doctors():
    return get_top_doctors()

# TOP TERRITORIES

@router.get("/top-territories")
def top_territories():
    return get_top_territories()

# HOSPITAL PERFORMANCE

@router.get("/hospital-performance")
def hospital_performance():
    return get_hospital_performance()


# PRODUCT PERFORMANCE

@router.get("/product-performance")
def product_performance():
    return get_product_performance()

# CAMPAIGN PERFORMANCE

@router.get("/campaign-performance")
def campaign_performance():
    return get_campaign_performance()

# REVENUE FORECAST

@router.get("/revenue-forecast")
def revenue_forecast(months: int = 6):

    # Minimum forecast period
    if months < 1:
        months = 1

    # Maximum forecast period
    if months > 12:
        months = 12

    result = generate_forecast(
        months_ahead=months
    )

    return result