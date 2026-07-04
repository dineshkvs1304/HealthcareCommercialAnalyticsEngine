import { useEffect, useMemo, useState } from "react";

import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  MenuItem,
  Select,
} from "@mui/material";

import {
  Area,
  AreaChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

// CONFIGURATION

const API_BASE_URL = "http://127.0.0.1:8000";


// HELPER FUNCTION

const formatCurrency = (value) => {
  const number = Number(value || 0);

  if (Math.abs(number) >= 10000000) {
    return `₹${(number / 10000000).toFixed(2)} Cr`;
  }

  if (Math.abs(number) >= 100000) {
    return `₹${(number / 100000).toFixed(2)} L`;
  }

  if (Math.abs(number) >= 1000) {
    return `₹${(number / 1000).toFixed(2)} K`;
  }

  return `₹${number.toFixed(2)}`;
};


const formatAxisCurrency = (value) => {
  const number = Number(value || 0);

  if (Math.abs(number) >= 10000000) {
    return `₹${(number / 10000000).toFixed(1)}Cr`;
  }

  if (Math.abs(number) >= 100000) {
    return `₹${(number / 100000).toFixed(1)}L`;
  }

  if (Math.abs(number) >= 1000) {
    return `₹${(number / 1000).toFixed(1)}K`;
  }

  return `₹${number.toFixed(0)}`;
};


const formatMonth = (dateValue) => {
  if (!dateValue) return "-";

  const date = new Date(dateValue);

  if (Number.isNaN(date.getTime())) {
    return dateValue;
  }

  return date.toLocaleDateString("en-US", {
    month: "short",
    year: "2-digit",
  });
};


const formatFullMonth = (dateValue) => {
  if (!dateValue) return "-";

  const date = new Date(dateValue);

  if (Number.isNaN(date.getTime())) {
    return dateValue;
  }

  return date.toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });
};


const getForecastValue = (item) => {
  return Number(
    item?.predicted_revenue ??
      item?.forecast_revenue ??
      item?.forecast ??
      item?.revenue ??
      0
  );
};


const getHistoricalValue = (item) => {
  return Number(
    item?.actual_revenue ??
      item?.total_revenue ??
      item?.revenue ??
      0
  );
};


const getMetric = (metrics, keys) => {
  for (const key of keys) {
    if (
      metrics &&
      metrics[key] !== undefined &&
      metrics[key] !== null
    ) {
      return Number(metrics[key]);
    }
  }

  return 0;
};


const metricDisplay = (value) => {
  const number = Number(value);

  if (!Number.isFinite(number)) {
    return "-";
  }

  return number.toFixed(3);
};

// CUSTOM TOOLTIP

function RevenueTooltip({ active, payload, label }) {
  if (!active || !payload || payload.length === 0) {
    return null;
  }

  return (
    <Box
      sx={{
        backgroundColor: "#111827",
        border: "1px solid #334155",
        borderRadius: "8px",
        padding: "10px 14px",
        boxShadow: "0 10px 30px rgba(0,0,0,0.35)",
      }}
    >
      <Box
        sx={{
          fontSize: "12px",
          fontWeight: 700,
          color: "#f8fafc",
          marginBottom: "6px",
        }}
      >
        {label}
      </Box>

      {payload.map((entry, index) => (
        <Box
          key={`${entry.dataKey}-${index}`}
          sx={{
            fontSize: "12px",
            color: "#cbd5e1",
            marginTop: "3px",
          }}
        >
          {entry.name}: {formatCurrency(entry.value)}
        </Box>
      ))}
    </Box>
  );
}

// KPI CARD

function ForecastKpiCard({
  label,
  value,
  subtitle,
  accent = "#4f8cff",
}) {
  return (
    <Card
      sx={{
        backgroundColor: "#121b2d",
        border: "1px solid #1e293b",
        borderRadius: "10px",
        boxShadow: "none",
        height: "100%",
      }}
    >
      <CardContent
        sx={{
          padding: "16px !important",
        }}
      >
        <Box
          sx={{
            fontSize: "11px",
            color: "#cbd5e1",
            marginBottom: "8px",
          }}
        >
          {label}
        </Box>

        <Box
          sx={{
            fontSize: "22px",
            fontWeight: 800,
            color: "#f8fafc",
            lineHeight: 1.2,
            wordBreak: "break-word",
          }}
        >
          {value}
        </Box>

        <Box
          sx={{
            fontSize: "10px",
            color: "#94a3b8",
            marginTop: "8px",
          }}
        >
          {subtitle}
        </Box>

        <Box
          sx={{
            height: "3px",
            width: "42px",
            borderRadius: "999px",
            backgroundColor: accent,
            marginTop: "12px",
          }}
        />
      </CardContent>
    </Card>
  );
}

// MAIN COMPONENT

export default function Forecast() {
  const [months, setMonths] = useState(6);

  const [forecastData, setForecastData] = useState(null);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");

  // FETCH FORECAST DATA

  const fetchForecast = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(
        `${API_BASE_URL}/revenue-forecast?months=${months}`
      );

      if (!response.ok) {
        throw new Error(
          `Forecast API returned status ${response.status}`
        );
      }

      const data = await response.json();

      setForecastData(data);
    } catch (err) {
      console.error("Forecast API Error:", err);

      setError(
        "Unable to load revenue forecast. Make sure the FastAPI backend is running on port 8000."
      );
    } finally {
      setLoading(false);
    }
  };


  useEffect(() => {
    fetchForecast();
  }, [months]);


  // EXTRACT API DATA

  const historical = forecastData?.historical || [];

  const forecast = forecastData?.forecast || [];

  const metrics = forecastData?.metrics || {};


  const mae = getMetric(metrics, [
    "mae",
    "MAE",
    "mean_absolute_error",
  ]);

  const rmse = getMetric(metrics, [
    "rmse",
    "RMSE",
    "root_mean_squared_error",
  ]);

  const r2 = getMetric(metrics, [
    "r2_score",
    "r2",
    "R2",
  ]);

  // PREPARE CHART DATA

  const combinedChartData = useMemo(() => {
    const historicalRows = historical.map((item) => ({
      month: formatMonth(item.month),
      fullMonth: formatFullMonth(item.month),
      actualRevenue: getHistoricalValue(item),
      forecastRevenue: null,
      type: "Historical",
    }));


    const forecastRows = forecast.map((item) => ({
      month: formatMonth(item.month),
      fullMonth: formatFullMonth(item.month),
      actualRevenue: null,
      forecastRevenue: getForecastValue(item),
      type: "Forecast",
    }));


    if (
      historicalRows.length > 0 &&
      forecastRows.length > 0
    ) {
      const lastHistorical =
        historicalRows[historicalRows.length - 1];

      forecastRows.unshift({
        month: lastHistorical.month,
        fullMonth: lastHistorical.fullMonth,
        actualRevenue: null,
        forecastRevenue: lastHistorical.actualRevenue,
        type: "Transition",
      });
    }


    return [...historicalRows, ...forecastRows];
  }, [historical, forecast]);

  // FORECAST SUMMARY CALCULATIONS

  const forecastValues = forecast.map(getForecastValue);


  const totalForecastRevenue = forecastValues.reduce(
    (sum, value) => sum + value,
    0
  );


  const averageForecastRevenue =
    forecastValues.length > 0
      ? totalForecastRevenue / forecastValues.length
      : 0;


  const firstForecastValue =
    forecastValues.length > 0 ? forecastValues[0] : 0;


  const lastForecastValue =
    forecastValues.length > 0
      ? forecastValues[forecastValues.length - 1]
      : 0;


  const forecastGrowth =
    firstForecastValue !== 0
      ? ((lastForecastValue - firstForecastValue) /
          Math.abs(firstForecastValue)) *
        100
      : 0;


  const highestForecast =
    forecastValues.length > 0
      ? Math.max(...forecastValues)
      : 0;


  const highestForecastIndex =
    forecastValues.length > 0
      ? forecastValues.indexOf(highestForecast)
      : -1;


  const highestForecastMonth =
    highestForecastIndex >= 0
      ? formatFullMonth(
          forecast[highestForecastIndex]?.month
        )
      : "-";

  // MODEL STATUS

  const modelStatus =
    r2 >= 0.7
      ? "Strong"
      : r2 >= 0.3
      ? "Moderate"
      : r2 >= 0
      ? "Weak"
      : "Needs Improvement";

  // LOADING SCREEN

  if (loading) {
    return (
      <Box
        sx={{
          minHeight: "70vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          flexDirection: "column",
          gap: 2,
        }}
      >
        <CircularProgress />

        <Box
          sx={{
            color: "#cbd5e1",
            fontSize: "13px",
          }}
        >
          Generating AI revenue forecast...
        </Box>
      </Box>
    );
  }

  // ERROR SCREEN

  if (error) {
    return (
      <Box sx={{ padding: "20px" }}>
        <Alert severity="error">
          {error}
        </Alert>

        <Button
          variant="contained"
          onClick={fetchForecast}
          sx={{
            marginTop: "16px",
            textTransform: "none",
          }}
        >
          Retry Forecast
        </Button>
      </Box>
    );
  }

  // PAGE UI

  return (
    <Box
      sx={{
        width: "100%",
        color: "#f8fafc",
      }}
    >
      {/* 
          PAGE HEADER
     */}

      <Box
        sx={{
          display: "flex",
          alignItems: {
            xs: "flex-start",
            md: "center",
          },
          justifyContent: "space-between",
          flexDirection: {
            xs: "column",
            md: "row",
          },
          gap: 2,
          marginBottom: "20px",
        }}
      >
        <Box>
          <Box
            component="h1"
            sx={{
              fontSize: "26px",
              fontWeight: 800,
              margin: 0,
              color: "#f8fafc",
            }}
          >
            AI Revenue Forecast
          </Box>

          <Box
            sx={{
              fontSize: "12px",
              color: "#94a3b8",
              marginTop: "5px",
            }}
          >
            Machine-learning powered commercial revenue prediction
            and forward-looking business intelligence.
          </Box>
        </Box>


        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            gap: "10px",
          }}
        >
          <Box
            sx={{
              fontSize: "11px",
              color: "#94a3b8",
            }}
          >
            Forecast Horizon
          </Box>

          <Select
            value={months}
            onChange={(event) =>
              setMonths(Number(event.target.value))
            }
            size="small"
            sx={{
              minWidth: "130px",
              color: "#f8fafc",
              backgroundColor: "#121b2d",
              fontSize: "12px",

              "& .MuiOutlinedInput-notchedOutline": {
                borderColor: "#334155",
              },

              "&:hover .MuiOutlinedInput-notchedOutline": {
                borderColor: "#4f8cff",
              },

              "& .MuiSvgIcon-root": {
                color: "#cbd5e1",
              },
            }}
          >
            <MenuItem value={3}>3 Months</MenuItem>
            <MenuItem value={6}>6 Months</MenuItem>
            <MenuItem value={12}>12 Months</MenuItem>
          </Select>
        </Box>
      </Box>


      {/* 
          KPI CARDS
       */}

      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: {
            xs: "1fr",
            sm: "repeat(2, 1fr)",
            xl: "repeat(4, 1fr)",
          },
          gap: "14px",
          marginBottom: "16px",
        }}
      >
        <ForecastKpiCard
          label="Forecast Model"
          value={
            forecastData?.model ||
            "Random Forest Regression"
          }
          subtitle={`${months}-month prediction horizon`}
        />

        <ForecastKpiCard
          label="Mean Absolute Error"
          value={formatCurrency(mae)}
          subtitle="Average absolute prediction error"
          accent="#22c55e"
        />

        <ForecastKpiCard
          label="Root Mean Squared Error"
          value={formatCurrency(rmse)}
          subtitle="Prediction error with large-error penalty"
          accent="#f59e0b"
        />

        <ForecastKpiCard
          label="R² Score"
          value={metricDisplay(r2)}
          subtitle={`Model status: ${modelStatus}`}
          accent="#a855f7"
        />
      </Box>


      {/* 
          MAIN FORECAST CHART
     */}

      <Card
        sx={{
          backgroundColor: "#121b2d",
          border: "1px solid #1e293b",
          borderRadius: "10px",
          boxShadow: "none",
          marginBottom: "16px",
        }}
      >
        <CardContent
          sx={{
            padding: "16px !important",
          }}
        >
          <Box
            sx={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "flex-start",
              gap: 2,
              marginBottom: "16px",
            }}
          >
            <Box>
              <Box
                sx={{
                  fontSize: "15px",
                  fontWeight: 700,
                  color: "#f8fafc",
                }}
              >
                Historical Revenue & AI Forecast
              </Box>

              <Box
                sx={{
                  fontSize: "10px",
                  color: "#94a3b8",
                  marginTop: "3px",
                }}
              >
                Actual monthly revenue compared with projected
                commercial performance
              </Box>
            </Box>

            <Chip
              label={`${months} Month Forecast`}
              size="small"
              sx={{
                backgroundColor: "rgba(79, 140, 255, 0.15)",
                color: "#7aa7ff",
                fontSize: "10px",
                fontWeight: 700,
              }}
            />
          </Box>


          <Box
            sx={{
              width: "100%",
              height: "380px",
            }}
          >
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                data={combinedChartData}
                margin={{
                  top: 10,
                  right: 20,
                  left: 15,
                  bottom: 10,
                }}
              >
                <CartesianGrid
                  stroke="#253044"
                  strokeDasharray="3 3"
                />

                <XAxis
                  dataKey="month"
                  stroke="#64748b"
                  tick={{
                    fill: "#94a3b8",
                    fontSize: 10,
                  }}
                  axisLine={{
                    stroke: "#334155",
                  }}
                />

                <YAxis
                  stroke="#64748b"
                  tick={{
                    fill: "#94a3b8",
                    fontSize: 10,
                  }}
                  tickFormatter={formatAxisCurrency}
                  axisLine={{
                    stroke: "#334155",
                  }}
                />

                <Tooltip content={<RevenueTooltip />} />

                <Legend
                  wrapperStyle={{
                    fontSize: "11px",
                  }}
                />

                <Line
                  type="monotone"
                  dataKey="actualRevenue"
                  name="Actual Revenue"
                  stroke="#4f8cff"
                  strokeWidth={3}
                  dot={{
                    r: 3,
                    fill: "#4f8cff",
                  }}
                  activeDot={{
                    r: 5,
                  }}
                  connectNulls={false}
                />

                <Line
                  type="monotone"
                  dataKey="forecastRevenue"
                  name="Forecast Revenue"
                  stroke="#82ca9d"
                  strokeWidth={3}
                  strokeDasharray="7 5"
                  dot={{
                    r: 4,
                    fill: "#82ca9d",
                  }}
                  activeDot={{
                    r: 6,
                  }}
                  connectNulls={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </Box>
        </CardContent>
      </Card>


      {/* 
          FORECAST SUMMARY + FORECAST TREND
       */}

      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: {
            xs: "1fr",
            xl: "1.8fr 1fr",
          },
          gap: "16px",
          marginBottom: "16px",
        }}
      >
        {/* FORECAST TREND */}

        <Card
          sx={{
            backgroundColor: "#121b2d",
            border: "1px solid #1e293b",
            borderRadius: "10px",
            boxShadow: "none",
          }}
        >
          <CardContent
            sx={{
              padding: "16px !important",
            }}
          >
            <Box
              sx={{
                fontSize: "15px",
                fontWeight: 700,
                color: "#f8fafc",
              }}
            >
              Forecast Revenue Trend
            </Box>

            <Box
              sx={{
                fontSize: "10px",
                color: "#94a3b8",
                marginTop: "3px",
                marginBottom: "15px",
              }}
            >
              Predicted monthly commercial revenue trajectory
            </Box>


            <Box
              sx={{
                width: "100%",
                height: "280px",
              }}
            >
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={forecast.map((item) => ({
                    month: formatMonth(item.month),
                    forecastRevenue: getForecastValue(item),
                  }))}
                  margin={{
                    top: 10,
                    right: 20,
                    left: 10,
                    bottom: 5,
                  }}
                >
                  <CartesianGrid
                    stroke="#253044"
                    strokeDasharray="3 3"
                  />

                  <XAxis
                    dataKey="month"
                    tick={{
                      fill: "#94a3b8",
                      fontSize: 10,
                    }}
                    axisLine={{
                      stroke: "#334155",
                    }}
                  />

                  <YAxis
                    tick={{
                      fill: "#94a3b8",
                      fontSize: 10,
                    }}
                    tickFormatter={formatAxisCurrency}
                    axisLine={{
                      stroke: "#334155",
                    }}
                  />

                  <Tooltip content={<RevenueTooltip />} />

                  <Area
                    type="monotone"
                    dataKey="forecastRevenue"
                    name="Forecast Revenue"
                    stroke="#4f8cff"
                    fill="#4f8cff"
                    fillOpacity={0.15}
                    strokeWidth={3}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </Box>
          </CardContent>
        </Card>


        {/* BUSINESS INTELLIGENCE */}

        <Card
          sx={{
            backgroundColor: "#121b2d",
            border: "1px solid #1e293b",
            borderRadius: "10px",
            boxShadow: "none",
          }}
        >
          <CardContent
            sx={{
              padding: "16px !important",
            }}
          >
            <Box
              sx={{
                fontSize: "15px",
                fontWeight: 700,
                color: "#f8fafc",
                marginBottom: "4px",
              }}
            >
              Forecast Intelligence
            </Box>

            <Box
              sx={{
                fontSize: "10px",
                color: "#94a3b8",
                marginBottom: "18px",
              }}
            >
              Forward-looking commercial indicators
            </Box>


            <Box
              sx={{
                display: "flex",
                flexDirection: "column",
                gap: "12px",
              }}
            >
              <Box
                sx={{
                  padding: "14px",
                  backgroundColor: "#0d1525",
                  border: "1px solid #253044",
                  borderRadius: "8px",
                }}
              >
                <Box
                  sx={{
                    fontSize: "10px",
                    color: "#94a3b8",
                  }}
                >
                  Total Forecast Revenue
                </Box>

                <Box
                  sx={{
                    fontSize: "20px",
                    fontWeight: 800,
                    marginTop: "5px",
                  }}
                >
                  {formatCurrency(totalForecastRevenue)}
                </Box>
              </Box>


              <Box
                sx={{
                  padding: "14px",
                  backgroundColor: "#0d1525",
                  border: "1px solid #253044",
                  borderRadius: "8px",
                }}
              >
                <Box
                  sx={{
                    fontSize: "10px",
                    color: "#94a3b8",
                  }}
                >
                  Average Monthly Forecast
                </Box>

                <Box
                  sx={{
                    fontSize: "20px",
                    fontWeight: 800,
                    marginTop: "5px",
                  }}
                >
                  {formatCurrency(averageForecastRevenue)}
                </Box>
              </Box>


              <Box
                sx={{
                  padding: "14px",
                  backgroundColor: "#0d1525",
                  border: "1px solid #253044",
                  borderRadius: "8px",
                }}
              >
                <Box
                  sx={{
                    fontSize: "10px",
                    color: "#94a3b8",
                  }}
                >
                  Forecast Growth
                </Box>

                <Box
                  sx={{
                    fontSize: "20px",
                    fontWeight: 800,
                    marginTop: "5px",
                  }}
                >
                  {forecastGrowth >= 0 ? "+" : ""}
                  {forecastGrowth.toFixed(2)}%
                </Box>
              </Box>


              <Box
                sx={{
                  padding: "14px",
                  backgroundColor: "#0d1525",
                  border: "1px solid #253044",
                  borderRadius: "8px",
                }}
              >
                <Box
                  sx={{
                    fontSize: "10px",
                    color: "#94a3b8",
                  }}
                >
                  Highest Forecast Month
                </Box>

                <Box
                  sx={{
                    fontSize: "16px",
                    fontWeight: 800,
                    marginTop: "5px",
                  }}
                >
                  {highestForecastMonth}
                </Box>

                <Box
                  sx={{
                    fontSize: "11px",
                    color: "#82ca9d",
                    marginTop: "4px",
                  }}
                >
                  {formatCurrency(highestForecast)}
                </Box>
              </Box>
            </Box>
          </CardContent>
        </Card>
      </Box>


      {/*
          FORECAST TABLE
     */}

      <Card
        sx={{
          backgroundColor: "#121b2d",
          border: "1px solid #1e293b",
          borderRadius: "10px",
          boxShadow: "none",
          marginBottom: "20px",
        }}
      >
        <CardContent
          sx={{
            padding: "16px !important",
          }}
        >
          <Box
            sx={{
              fontSize: "15px",
              fontWeight: 700,
              color: "#f8fafc",
            }}
          >
            Revenue Forecast Schedule
          </Box>

          <Box
            sx={{
              fontSize: "10px",
              color: "#94a3b8",
              marginTop: "3px",
              marginBottom: "15px",
            }}
          >
            Month-by-month machine learning revenue projections
          </Box>


          <Box
            sx={{
              width: "100%",
              overflowX: "auto",
            }}
          >
            <Box
              component="table"
              sx={{
                width: "100%",
                borderCollapse: "collapse",
                minWidth: "700px",

                "& th": {
                  color: "#94a3b8",
                  fontSize: "11px",
                  fontWeight: 600,
                  textAlign: "left",
                  padding: "12px",
                  borderBottom: "1px solid #334155",
                },

                "& td": {
                  color: "#e2e8f0",
                  fontSize: "12px",
                  padding: "13px 12px",
                  borderBottom: "1px solid #253044",
                },

                "& tbody tr:hover": {
                  backgroundColor: "rgba(79, 140, 255, 0.05)",
                },
              }}
            >
              <thead>
                <tr>
                  <th>Period</th>
                  <th>Forecast Month</th>
                  <th>Predicted Revenue</th>
                  <th>Forecast Type</th>
                </tr>
              </thead>

              <tbody>
                {forecast.map((item, index) => (
                  <tr key={`${item.month}-${index}`}>
                    <td>Month {index + 1}</td>

                    <td>
                      {formatFullMonth(item.month)}
                    </td>

                    <td>
                      {formatCurrency(
                        getForecastValue(item)
                      )}
                    </td>

                    <td>
                      <Chip
                        label="AI Forecast"
                        size="small"
                        sx={{
                          height: "22px",
                          fontSize: "9px",
                          fontWeight: 700,
                          color: "#82ca9d",
                          backgroundColor:
                            "rgba(130, 202, 157, 0.12)",
                        }}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </Box>
          </Box>
        </CardContent>
      </Card>
    </Box>
  );
}