# Healthcare Commercial Analytics Engine

A full-stack analytics platform for exploring healthcare commercial data across products, doctors, hospitals, territories, sales, and revenue trends.

The application combines a PostgreSQL database, a FastAPI backend, a React frontend, and a machine learning forecasting service. It provides business performance dashboards, detailed analytical views, and future revenue forecasts through a single web application.

## Features

- Executive dashboard with key commercial KPIs
- Monthly revenue and sales trend analysis
- Product performance and category analysis
- Doctor-level commercial performance analysis
- Hospital revenue and quantity contribution analysis
- Territory and regional performance analysis
- Revenue forecasting for 3, 6, and 12 months
- Automatic comparison of multiple forecasting models
- REST APIs for analytics and forecast data
- Interactive API documentation
- API health check endpoint
- Automated API smoke testing
- Responsive analytics dashboard

## Application Modules

### Dashboard

The main dashboard provides an overview of commercial performance, including revenue, quantity sold, sales activity, products, doctors, hospitals, and territories.

It also presents revenue trends and important business performance indicators in a visual format.

### Products

The Products module provides product-level commercial analysis, including:

- portfolio revenue
- quantity sold
- average unit price
- product revenue ranking
- category-wise revenue distribution
- product search and category filtering
- detailed product performance table

### Doctors

The Doctors module analyzes commercial performance associated with healthcare professionals.

It includes doctor rankings, specialty information, hospital association, revenue contribution, and quantity contribution.

### Hospitals

The Hospitals module provides hospital-level analytics based on sales associated with doctors working at each hospital.

It includes:

- hospital revenue contribution
- quantity contribution
- number of associated doctors
- city and state information
- hospital performance ranking

### Territories

The Territories module provides regional commercial performance analysis.

It includes territory revenue, quantity contribution, region information, manager information, and territory rankings.

### Revenue Forecast

The forecasting module uses historical monthly revenue data to predict future commercial revenue.

The user can generate forecasts for:

- 3 months
- 6 months
- 12 months

The forecasting service creates time-series features such as lag values, rolling averages, revenue momentum, and seasonal features.

Multiple regression models are evaluated, and the best-performing model is selected based on validation performance.

Current candidate models include:

- Random Forest Regressor
- Extra Trees Regressor
- Gradient Boosting Regressor

The forecast API also returns MAE, RMSE, and R² evaluation metrics.

## Tech Stack

**Frontend:** React, Vite, Material UI, Recharts

**Backend:** Python, FastAPI, Uvicorn, Pandas, NumPy

**Machine Learning:** Scikit-learn

**Database:** PostgreSQL, SQLAlchemy, Psycopg2

**Testing:** Python Requests-based API smoke testing

## Architecture

The application follows a simple layered structure:

```text
React Frontend
       │
       │ HTTP / JSON
       ▼
FastAPI Backend
       │
       ├── Analytics Service
       │
       └── Forecast Service
       │
       ▼
PostgreSQL Database
```

The frontend is responsible for visualization and interaction.

The FastAPI backend exposes analytics and forecasting endpoints.

The analytics service handles SQL-based business calculations, while the forecasting service handles feature engineering, model evaluation, model selection, and future revenue prediction.

## Project Structure

```text
HealthcareCommercialAnalyticsEngine/
│
├── backend/
│   │
│   ├── api/
│   │   ├── __init__.py
│   │   ├── database.py
│   │   ├── main.py
│   │   └── routes.py
│   │
│   ├── services/
│   │   ├── __init__.py
│   │   ├── analytics_service.py
│   │   └── forecast_service.py
│   │
│   ├── config/
│   │   ├── __init__.py
│   │   └── settings.py
│   │
│   ├── analytics/
│   ├── ml/
│   ├── models/
│   ├── utils/
│   │
│   ├── .env.example
│   ├── requirements.txt
│   └── test_api.py
│
├── frontend/
│   │
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── App.jsx
│   │   └── main.jsx
│   │
│   ├── package.json
│   ├── package-lock.json
│   └── vite.config.js
│
├── docs/
│   └── screenshots/
│
├── .gitignore
└── README.md
```

## API Endpoints

The backend provides the following main endpoints:

| Method | Endpoint | Description |
|---|---|---|
| GET | `/` | API information |
| GET | `/health` | API health status |
| GET | `/dashboard-summary` | Main business KPIs |
| GET | `/monthly-sales` | Monthly revenue data |
| GET | `/sales-trend` | Sales and quantity trends |
| GET | `/top-products` | Top-performing products |
| GET | `/revenue-by-product` | Revenue grouped by product |
| GET | `/revenue-by-territory` | Revenue grouped by territory |
| GET | `/top-doctors` | Doctor performance data |
| GET | `/top-territories` | Territory performance data |
| GET | `/hospital-performance` | Hospital analytics |
| GET | `/product-performance` | Product analytics |
| GET | `/campaign-performance` | Campaign information |
| GET | `/revenue-forecast?months=3` | 3-month forecast |
| GET | `/revenue-forecast?months=6` | 6-month forecast |
| GET | `/revenue-forecast?months=12` | 12-month forecast |

FastAPI interactive documentation is available after starting the backend:

```text
http://127.0.0.1:8000/docs
```

## Database

The application uses PostgreSQL as its primary database.

The main data entities are:

- Sales
- Products
- Doctors
- Hospitals
- Territories
- Marketing Campaigns

The sales table acts as the main transactional source and connects commercial activity with products, doctors, and territories.

Doctor records are connected to hospitals, allowing hospital-level commercial performance to be calculated from related sales activity.

## Setup and Installation

### 1. Clone the repository

```bash
git clone <YOUR_REPOSITORY_URL>
cd HealthcareCommercialAnalyticsEngine
```

### 2. Create the PostgreSQL database

Create a PostgreSQL database named:

```text
healthcare_analytics
```

The required tables and project data must be available before starting the backend.

### 3. Set up the backend

Move to the backend directory:

```bash
cd backend
```

Create a virtual environment:

```bash
python -m venv venv
```

Activate it on Windows:

```powershell
venv\Scripts\activate
```

Install the required packages:

```bash
pip install -r requirements.txt
```

### 4. Configure the environment

Create a `.env` file inside the `backend` folder.

Use `.env.example` as the reference:

```env
DATABASE_URL=postgresql+psycopg2://postgres:YOUR_PASSWORD@localhost:5432/healthcare_analytics
```

Replace `YOUR_PASSWORD` with the local PostgreSQL password.

The `.env` file is ignored by Git and should not be committed.

### 5. Start the backend

From the backend directory:

```bash
python -m uvicorn api.main:app --reload
```

The backend will run at:

```text
http://127.0.0.1:8000
```

API documentation:

```text
http://127.0.0.1:8000/docs
```

### 6. Set up the frontend

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Open the local URL shown by Vite in the terminal.

The default development URL is usually:

```text
http://localhost:5173
```

## Testing

The backend contains an API smoke-test script that checks the major analytics and forecasting endpoints.

Make sure the backend server is running, then execute:

```bash
cd backend
python test_api.py
```

The script tests the main API routes and reports passed or failed requests.

## Production Build

To create the frontend production build:

```bash
cd frontend
npm run build
```

To preview the production build locally:

```bash
npm run preview
```

## Screenshots

Application screenshots are available in:

```text
docs/screenshots/
```

## Future Improvements

Possible future improvements include:

- user authentication and role-based access
- global date-range filters
- campaign ROI analytics
- CSV and PDF report exports
- forecast confidence intervals
- additional time-series forecasting models
- caching for frequently requested analytics
- Docker support
- CI/CD pipeline
- cloud deployment
- automated frontend testing

## Author

**Kandyana Venkata Sai Dinesh**