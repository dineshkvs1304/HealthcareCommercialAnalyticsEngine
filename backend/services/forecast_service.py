import warnings

import numpy as np
import pandas as pd

from sklearn.ensemble import (
    ExtraTreesRegressor,
    GradientBoostingRegressor,
    RandomForestRegressor,
)

from sklearn.metrics import (
    mean_absolute_error,
    mean_squared_error,
    r2_score,
)

from api.database import engine


warnings.filterwarnings("ignore")

# CONFIGURATION

FEATURE_COLUMNS = [
    "time_index",
    "month_number",
    "quarter",
    "month_sin",
    "month_cos",
    "lag_1",
    "lag_2",
    "lag_3",
    "lag_6",
    "rolling_mean_3",
    "rolling_mean_6",
    "rolling_std_3",
    "momentum_1",
]

# LOAD MONTHLY SALES DATA

def load_monthly_sales():

    query = """
    SELECT
        DATE_TRUNC('month', sale_date) AS month,
        SUM(revenue) AS total_revenue
    FROM sales
    GROUP BY DATE_TRUNC('month', sale_date)
    ORDER BY month;
    """

    df = pd.read_sql(query, engine)

    if df.empty:
        raise ValueError(
            "No sales data is available for forecasting."
        )

    df["month"] = pd.to_datetime(
        df["month"],
        errors="coerce"
    )

    df["total_revenue"] = pd.to_numeric(
        df["total_revenue"],
        errors="coerce"
    )

    df = (
        df
        .dropna(
            subset=[
                "month",
                "total_revenue"
            ]
        )
        .sort_values("month")
        .reset_index(drop=True)
    )

    if df.empty:
        raise ValueError(
            "Monthly sales data is empty after cleaning."
        )

    return df

# CREATE TIME-SERIES FEATURES

def create_features(df):

    data = df.copy()

    data["time_index"] = np.arange(
        len(data)
    )

    data["month_number"] = (
        data["month"].dt.month
    )

    data["quarter"] = (
        data["month"].dt.quarter
    )


    # Cyclical month features

    data["month_sin"] = np.sin(
        2
        * np.pi
        * data["month_number"]
        / 12
    )

    data["month_cos"] = np.cos(
        2
        * np.pi
        * data["month_number"]
        / 12
    )


    # Lag features

    data["lag_1"] = (
        data["total_revenue"]
        .shift(1)
    )

    data["lag_2"] = (
        data["total_revenue"]
        .shift(2)
    )

    data["lag_3"] = (
        data["total_revenue"]
        .shift(3)
    )

    data["lag_6"] = (
        data["total_revenue"]
        .shift(6)
    )


    # Rolling features
    # shift(1) prevents current-target leakage

    shifted_revenue = (
        data["total_revenue"]
        .shift(1)
    )

    data["rolling_mean_3"] = (
        shifted_revenue
        .rolling(window=3)
        .mean()
    )

    data["rolling_mean_6"] = (
        shifted_revenue
        .rolling(window=6)
        .mean()
    )

    data["rolling_std_3"] = (
        shifted_revenue
        .rolling(window=3)
        .std()
    )


    # Revenue momentum

    data["momentum_1"] = (
        data["lag_1"]
        - data["lag_2"]
    )


    data = (
        data
        .dropna()
        .reset_index(drop=True)
    )

    return data

# MODEL CANDIDATES

def get_candidate_models():

    return {

        "Random Forest Time-Series Regression":

            RandomForestRegressor(
                n_estimators=500,
                max_depth=8,
                min_samples_leaf=2,
                max_features=0.8,
                random_state=42,
                n_jobs=-1
            ),


        "Extra Trees Time-Series Regression":

            ExtraTreesRegressor(
                n_estimators=500,
                max_depth=8,
                min_samples_leaf=2,
                max_features=0.8,
                random_state=42,
                n_jobs=-1
            ),


        "Gradient Boosting Time-Series Regression":

            GradientBoostingRegressor(
                n_estimators=300,
                learning_rate=0.03,
                max_depth=3,
                min_samples_leaf=2,
                loss="huber",
                random_state=42
            ),
    }

# CALCULATE MODEL METRICS

def calculate_metrics(
    y_true,
    y_pred
):

    mae = mean_absolute_error(
        y_true,
        y_pred
    )

    rmse = np.sqrt(
        mean_squared_error(
            y_true,
            y_pred
        )
    )

    if len(y_true) > 1:

        r2 = r2_score(
            y_true,
            y_pred
        )

    else:

        r2 = 0.0


    return {
        "mae": float(mae),
        "rmse": float(rmse),
        "r2_score": float(r2)
    }

# TRAIN AND SELECT BEST MODEL

def train_forecast_model():

    monthly_df = load_monthly_sales()

    feature_df = create_features(
        monthly_df
    )


    if len(feature_df) < 8:

        raise ValueError(
            "Not enough monthly sales history. "
            "At least 14 months of monthly data "
            "is recommended for this forecast model."
        )


    X = feature_df[
        FEATURE_COLUMNS
    ]

    y = feature_df[
        "total_revenue"
    ]

    # CHRONOLOGICAL TRAIN / TEST SPLIT

    test_size = max(
        2,
        int(
            np.ceil(
                len(feature_df) * 0.20
            )
        )
    )


    if test_size >= len(feature_df):

        test_size = 2


    split_index = (
        len(feature_df)
        - test_size
    )


    X_train = X.iloc[
        :split_index
    ]

    X_test = X.iloc[
        split_index:
    ]


    y_train = y.iloc[
        :split_index
    ]

    y_test = y.iloc[
        split_index:
    ]


    if len(X_train) < 4:

        raise ValueError(
            "Not enough training observations "
            "after chronological split."
        )

    # COMPARE MODELS

    candidate_models = (
        get_candidate_models()
    )


    best_model = None

    best_model_name = None

    best_metrics = None

    best_rmse = float("inf")


    for model_name, model in (
        candidate_models.items()
    ):

        model.fit(
            X_train,
            y_train
        )


        predictions = model.predict(
            X_test
        )


        metrics = calculate_metrics(
            y_test,
            predictions
        )


        current_rmse = metrics[
            "rmse"
        ]


        if current_rmse < best_rmse:

            best_rmse = current_rmse

            best_model = model

            best_model_name = (
                model_name
            )

            best_metrics = metrics

    # RETRAIN SELECTED MODEL ON ALL AVAILABLE FEATURE DATA

    final_models = (
        get_candidate_models()
    )

    final_model = final_models[
        best_model_name
    ]


    final_model.fit(
        X,
        y
    )


    return (
        final_model,
        best_model_name,
        monthly_df,
        best_metrics
    )

# CREATE ONE FUTURE FEATURE ROW

def create_future_feature_row(
    future_date,
    revenue_history,
    time_index
):

    if len(revenue_history) < 6:

        raise ValueError(
            "At least 6 historical revenue values "
            "are required for forecasting."
        )


    month_number = (
        future_date.month
    )


    lag_1 = revenue_history[-1]

    lag_2 = revenue_history[-2]

    lag_3 = revenue_history[-3]

    lag_6 = revenue_history[-6]


    rolling_mean_3 = float(
        np.mean(
            revenue_history[-3:]
        )
    )


    rolling_mean_6 = float(
        np.mean(
            revenue_history[-6:]
        )
    )


    rolling_std_3 = float(
        np.std(
            revenue_history[-3:],
            ddof=1
        )
    )


    momentum_1 = (
        lag_1
        - lag_2
    )


    future_features = pd.DataFrame(
        [
            {
                "time_index":
                    time_index,

                "month_number":
                    month_number,

                "quarter":
                    future_date.quarter,

                "month_sin":
                    np.sin(
                        2
                        * np.pi
                        * month_number
                        / 12
                    ),

                "month_cos":
                    np.cos(
                        2
                        * np.pi
                        * month_number
                        / 12
                    ),

                "lag_1":
                    lag_1,

                "lag_2":
                    lag_2,

                "lag_3":
                    lag_3,

                "lag_6":
                    lag_6,

                "rolling_mean_3":
                    rolling_mean_3,

                "rolling_mean_6":
                    rolling_mean_6,

                "rolling_std_3":
                    rolling_std_3,

                "momentum_1":
                    momentum_1,
            }
        ]
    )


    return future_features[
        FEATURE_COLUMNS
    ]

# GENERATE REVENUE FORECAST

def generate_forecast(
    months_ahead=6
):

    # Safety validation

    months_ahead = int(
        months_ahead
    )


    if months_ahead < 1:

        months_ahead = 1


    if months_ahead > 12:

        months_ahead = 12


    (
        model,
        model_name,
        historical_df,
        metrics

    ) = train_forecast_model()


    revenue_history = (
        historical_df[
            "total_revenue"
        ]
        .astype(float)
        .tolist()
    )


    last_date = (
        historical_df[
            "month"
        ]
        .max()
    )


    forecasts = []

    # RECURSIVE MULTI-STEP FORECAST
    for step in range(
        1,
        months_ahead + 1
    ):

        future_date = (
            last_date
            + pd.DateOffset(
                months=step
            )
        )


        future_features = (
            create_future_feature_row(
                future_date=
                    future_date,

                revenue_history=
                    revenue_history,

                time_index=
                    len(revenue_history)
            )
        )


        prediction = float(
            model.predict(
                future_features
            )[0]
        )


        # Revenue should not be negative

        prediction = max(
            prediction,
            0.0
        )


        revenue_history.append(
            prediction
        )


        forecasts.append(
            {
                "month":
                    future_date.strftime(
                        "%Y-%m-%d"
                    ),

                "predicted_revenue":
                    round(
                        prediction,
                        2
                    )
            }
        )

    # HISTORICAL RESPONSE

    historical = []


    for _, row in (
        historical_df.iterrows()
    ):

        historical.append(
            {
                "month":
                    row[
                        "month"
                    ].strftime(
                        "%Y-%m-%d"
                    ),

                "actual_revenue":
                    round(
                        float(
                            row[
                                "total_revenue"
                            ]
                        ),
                        2
                    )
            }
        )

    # FINAL API RESPONSE

    return {

        "model":
            model_name,

        "forecast_horizon":
            months_ahead,

        "metrics": {
            "mae":
                round(
                    metrics["mae"],
                    2
                ),

            "rmse":
                round(
                    metrics["rmse"],
                    2
                ),

            "r2_score":
                round(
                    metrics["r2_score"],
                    4
                )
        },

        "historical":
            historical,

        "forecast":
            forecasts
    }