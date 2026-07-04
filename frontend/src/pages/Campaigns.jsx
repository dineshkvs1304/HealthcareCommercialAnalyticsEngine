import { useEffect, useMemo, useState } from "react";

import {
  Box,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  InputAdornment,
  TextField,
  Typography,
} from "@mui/material";

import {
  Search,
  Megaphone,
  IndianRupee,
  CalendarDays,
  Award,
} from "lucide-react";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";


const API_BASE = "http://127.0.0.1:8000";


function formatIndianNumber(value) {
  return Number(value || 0).toLocaleString("en-IN");
}


function formatCurrency(value) {
  const number = Number(value || 0);

  if (number >= 10000000) {
    return `₹${(number / 10000000).toFixed(2)} Cr`;
  }

  if (number >= 100000) {
    return `₹${(number / 100000).toFixed(2)} L`;
  }

  if (number >= 1000) {
    return `₹${(number / 1000).toFixed(2)} K`;
  }

  return `₹${formatIndianNumber(number)}`;
}


function formatDate(value) {
  if (!value) {
    return "N/A";
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return String(value);
  }

  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}


function getCampaignDuration(startDate, endDate) {
  if (!startDate || !endDate) {
    return 0;
  }

  const start = new Date(startDate);
  const end = new Date(endDate);

  if (
    Number.isNaN(start.getTime()) ||
    Number.isNaN(end.getTime())
  ) {
    return 0;
  }

  const difference = end.getTime() - start.getTime();

  return Math.max(
    0,
    Math.ceil(difference / (1000 * 60 * 60 * 24))
  );
}


function StatCard({
  title,
  value,
  subtitle,
  icon,
}) {
  return (
    <Card
      sx={{
        backgroundColor: "#131c2d",
        border: "1px solid #1e293b",
        borderRadius: "10px",
        boxShadow: "none",
        height: "100%",
      }}
    >
      <CardContent
        sx={{
          p: "14px !important",
        }}
      >
        <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-start",
            gap: 1,
          }}
        >
          <Box sx={{ minWidth: 0 }}>
            <Typography
              sx={{
                color: "#cbd5e1",
                fontSize: "12px",
              }}
            >
              {title}
            </Typography>

            <Typography
              sx={{
                color: "#f8fafc",
                fontSize: "24px",
                fontWeight: 700,
                mt: 0.5,
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
              }}
            >
              {value}
            </Typography>

            <Typography
              sx={{
                color: "#94a3b8",
                fontSize: "10px",
                mt: 0.5,
              }}
            >
              {subtitle}
            </Typography>
          </Box>

          <Box
            sx={{
              color: "#e2e8f0",
              flexShrink: 0,
            }}
          >
            {icon}
          </Box>
        </Box>
      </CardContent>
    </Card>
  );
}


function BudgetTooltip({
  active,
  payload,
  label,
}) {
  if (active && payload && payload.length) {
    return (
      <Box
        sx={{
          backgroundColor: "#111827",
          border: "1px solid #334155",
          borderRadius: "8px",
          p: 1.5,
        }}
      >
        <Typography
          sx={{
            color: "#f8fafc",
            fontSize: "12px",
            fontWeight: 700,
          }}
        >
          {label}
        </Typography>

        <Typography
          sx={{
            color: "#93c5fd",
            fontSize: "11px",
            mt: 0.5,
          }}
        >
          Budget: {formatCurrency(payload[0]?.value)}
        </Typography>
      </Box>
    );
  }

  return null;
}


export default function Campaigns() {
  const [campaigns, setCampaigns] = useState([]);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");

  const [search, setSearch] = useState("");


  useEffect(() => {
    async function loadCampaignData() {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(
          `${API_BASE}/campaign-performance`
        );

        if (!response.ok) {
          throw new Error(
            "Failed to fetch campaign performance"
          );
        }

        const data = await response.json();

        setCampaigns(
          Array.isArray(data) ? data : []
        );
      } catch (err) {
        console.error(err);

        setError(
          "Unable to load Campaign Analytics. Make sure the backend is running."
        );
      } finally {
        setLoading(false);
      }
    }

    loadCampaignData();
  }, []);


  const normalizedCampaigns = useMemo(() => {
    return campaigns.map((item, index) => ({
      campaign_id:
        item.campaign_id ??
        item.id ??
        index + 1,

      campaign_name:
        item.campaign_name ??
        `Campaign ${index + 1}`,

      product_name:
        item.product_name ??
        "Unknown Product",

      budget: Number(
        item.budget ?? 0
      ),

      start_date:
        item.start_date ?? null,

      end_date:
        item.end_date ?? null,
    }));
  }, [campaigns]);


  const sortedCampaigns = useMemo(() => {
    return [...normalizedCampaigns].sort(
      (a, b) => b.budget - a.budget
    );
  }, [normalizedCampaigns]);


  const filteredCampaigns = useMemo(() => {
    const searchValue = search
      .trim()
      .toLowerCase();

    if (!searchValue) {
      return sortedCampaigns;
    }

    return sortedCampaigns.filter((item) => {
      return (
        item.campaign_name
          .toLowerCase()
          .includes(searchValue) ||
        item.product_name
          .toLowerCase()
          .includes(searchValue)
      );
    });
  }, [sortedCampaigns, search]);


  const totalBudget = normalizedCampaigns.reduce(
    (sum, item) => sum + item.budget,
    0
  );


  const averageBudget =
    normalizedCampaigns.length > 0
      ? totalBudget / normalizedCampaigns.length
      : 0;


  const topCampaign =
    sortedCampaigns.length > 0
      ? sortedCampaigns[0]
      : null;


  const totalDuration = normalizedCampaigns.reduce(
    (sum, item) =>
      sum +
      getCampaignDuration(
        item.start_date,
        item.end_date
      ),
    0
  );


  const averageDuration =
    normalizedCampaigns.length > 0
      ? Math.round(
          totalDuration /
            normalizedCampaigns.length
        )
      : 0;


  const chartData =
    filteredCampaigns.slice(0, 10);


  if (loading) {
    return (
      <Box
        sx={{
          minHeight: "70vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <CircularProgress />
      </Box>
    );
  }


  if (error) {
    return (
      <Box sx={{ p: 3 }}>
        <Typography
          sx={{
            color: "#ef4444",
            fontWeight: 600,
          }}
        >
          {error}
        </Typography>
      </Box>
    );
  }


  return (
    <Box
      sx={{
        p: 2.5,
        color: "#f8fafc",
      }}
    >
      {/* HEADER */}

      <Box sx={{ mb: 2 }}>
        <Typography
          sx={{
            fontSize: "25px",
            fontWeight: 700,
            color: "#f8fafc",
          }}
        >
          Campaign Analytics
        </Typography>

        <Typography
          sx={{
            fontSize: "12px",
            color: "#94a3b8",
            mt: 0.5,
          }}
        >
          Marketing campaign investment, product targeting
          and campaign timeline intelligence.
        </Typography>
      </Box>


      {/* KPI CARDS */}

      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: {
            xs: "1fr",
            md: "repeat(2, 1fr)",
            xl: "repeat(4, 1fr)",
          },
          gap: 1.5,
          mb: 2,
        }}
      >
        <StatCard
          title="Total Campaigns"
          value={normalizedCampaigns.length}
          subtitle="Marketing campaigns analyzed"
          icon={<Megaphone size={20} />}
        />

        <StatCard
          title="Total Budget"
          value={formatCurrency(totalBudget)}
          subtitle="Total marketing investment"
          icon={<IndianRupee size={20} />}
        />

        <StatCard
          title="Average Budget"
          value={formatCurrency(averageBudget)}
          subtitle="Average investment per campaign"
          icon={<CalendarDays size={20} />}
        />

        <StatCard
          title="Highest Budget Campaign"
          value={
            topCampaign?.campaign_name ||
            "N/A"
          }
          subtitle={
            topCampaign
              ? formatCurrency(
                  topCampaign.budget
                )
              : "No campaign data"
          }
          icon={<Award size={20} />}
        />
      </Box>


      {/* SEARCH */}

      <Card
        sx={{
          backgroundColor: "#131c2d",
          border: "1px solid #1e293b",
          borderRadius: "10px",
          boxShadow: "none",
          mb: 2,
        }}
      >
        <CardContent
          sx={{
            p: "12px !important",
          }}
        >
          <TextField
            fullWidth
            size="small"
            placeholder="Search Campaign or Product"
            value={search}
            onChange={(event) =>
              setSearch(event.target.value)
            }
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <Search
                    size={17}
                    color="#94a3b8"
                  />
                </InputAdornment>
              ),
            }}
            sx={{
              "& .MuiOutlinedInput-root": {
                color: "#f8fafc",
                backgroundColor: "#111827",

                "& fieldset": {
                  borderColor: "#334155",
                },

                "&:hover fieldset": {
                  borderColor: "#475569",
                },

                "&.Mui-focused fieldset": {
                  borderColor: "#3b82f6",
                },
              },

              "& input::placeholder": {
                color: "#94a3b8",
                opacity: 1,
              },
            }}
          />
        </CardContent>
      </Card>


      {/* CHART AREA */}

      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: {
            xs: "1fr",
            xl: "2fr 1fr",
          },
          gap: 1.5,
          mb: 2,
        }}
      >
        {/* BUDGET CHART */}

        <Card
          sx={{
            backgroundColor: "#131c2d",
            border: "1px solid #1e293b",
            borderRadius: "10px",
            boxShadow: "none",
          }}
        >
          <CardContent>
            <Typography
              sx={{
                color: "#f8fafc",
                fontSize: "16px",
                fontWeight: 700,
              }}
            >
              Campaign Budget Performance
            </Typography>

            <Typography
              sx={{
                color: "#94a3b8",
                fontSize: "11px",
                mb: 2,
              }}
            >
              Marketing investment across leading campaigns
            </Typography>

            <Box sx={{ height: 300 }}>
              <ResponsiveContainer
                width="100%"
                height="100%"
              >
                <BarChart data={chartData}>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="#243044"
                  />

                  <XAxis
                    dataKey="campaign_name"
                    tick={{
                      fill: "#94a3b8",
                      fontSize: 9,
                    }}
                    angle={-20}
                    textAnchor="end"
                    height={70}
                  />

                  <YAxis
                    tick={{
                      fill: "#94a3b8",
                      fontSize: 10,
                    }}
                    tickFormatter={(value) =>
                      value >= 100000
                        ? `${(
                            value / 100000
                          ).toFixed(1)}L`
                        : `${(
                            value / 1000
                          ).toFixed(0)}K`
                    }
                  />

                  <Tooltip
                    content={<BudgetTooltip />}
                  />

                  <Bar
                    dataKey="budget"
                    fill="#4f8df7"
                    radius={[4, 4, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </Box>
          </CardContent>
        </Card>


        {/* CAMPAIGN SUMMARY */}

        <Card
          sx={{
            backgroundColor: "#131c2d",
            border: "1px solid #1e293b",
            borderRadius: "10px",
            boxShadow: "none",
          }}
        >
          <CardContent>
            <Typography
              sx={{
                color: "#f8fafc",
                fontSize: "16px",
                fontWeight: 700,
              }}
            >
              Campaign Intelligence
            </Typography>

            <Typography
              sx={{
                color: "#94a3b8",
                fontSize: "11px",
                mb: 2,
              }}
            >
              Key marketing portfolio observations
            </Typography>


            <Box
              sx={{
                display: "flex",
                flexDirection: "column",
                gap: 1.5,
              }}
            >
              <Box
                sx={{
                  p: 2,
                  backgroundColor: "#111827",
                  border: "1px solid #263244",
                  borderRadius: "8px",
                }}
              >
                <Typography
                  sx={{
                    color: "#94a3b8",
                    fontSize: "11px",
                  }}
                >
                  Campaign Portfolio
                </Typography>

                <Typography
                  sx={{
                    color: "#f8fafc",
                    fontSize: "22px",
                    fontWeight: 700,
                    mt: 0.5,
                  }}
                >
                  {normalizedCampaigns.length}
                </Typography>
              </Box>


              <Box
                sx={{
                  p: 2,
                  backgroundColor: "#111827",
                  border: "1px solid #263244",
                  borderRadius: "8px",
                }}
              >
                <Typography
                  sx={{
                    color: "#94a3b8",
                    fontSize: "11px",
                  }}
                >
                  Average Campaign Duration
                </Typography>

                <Typography
                  sx={{
                    color: "#f8fafc",
                    fontSize: "22px",
                    fontWeight: 700,
                    mt: 0.5,
                  }}
                >
                  {averageDuration} Days
                </Typography>
              </Box>


              <Box
                sx={{
                  p: 2,
                  backgroundColor: "#111827",
                  border: "1px solid #263244",
                  borderRadius: "8px",
                }}
              >
                <Typography
                  sx={{
                    color: "#94a3b8",
                    fontSize: "11px",
                  }}
                >
                  Leading Product
                </Typography>

                <Typography
                  sx={{
                    color: "#f8fafc",
                    fontSize: "17px",
                    fontWeight: 700,
                    mt: 0.5,
                  }}
                >
                  {topCampaign?.product_name ||
                    "N/A"}
                </Typography>
              </Box>
            </Box>
          </CardContent>
        </Card>
      </Box>


      {/* TABLE */}

      <Card
        sx={{
          backgroundColor: "#131c2d",
          border: "1px solid #1e293b",
          borderRadius: "10px",
          boxShadow: "none",
        }}
      >
        <CardContent>
          <Typography
            sx={{
              color: "#f8fafc",
              fontSize: "16px",
              fontWeight: 700,
            }}
          >
            Campaign Performance Ranking
          </Typography>

          <Typography
            sx={{
              color: "#94a3b8",
              fontSize: "11px",
              mb: 2,
            }}
          >
            Campaign portfolio ranked by marketing investment
          </Typography>


          <Box sx={{ overflowX: "auto" }}>
            <Box
              component="table"
              sx={{
                width: "100%",
                borderCollapse: "collapse",

                "& th": {
                  color: "#94a3b8",
                  fontSize: "11px",
                  fontWeight: 500,
                  textAlign: "left",
                  padding: "10px",
                  borderBottom:
                    "1px solid #334155",
                },

                "& td": {
                  color: "#e2e8f0",
                  fontSize: "11px",
                  padding: "10px",
                  borderBottom:
                    "1px solid #263244",
                },
              }}
            >
              <thead>
                <tr>
                  <th>Rank</th>
                  <th>Campaign</th>
                  <th>Product</th>
                  <th>Budget</th>
                  <th>Start Date</th>
                  <th>End Date</th>
                  <th>Duration</th>
                  <th>Budget Share</th>
                </tr>
              </thead>

              <tbody>
                {filteredCampaigns.map(
                  (item, index) => {
                    const duration =
                      getCampaignDuration(
                        item.start_date,
                        item.end_date
                      );

                    const budgetShare =
                      totalBudget > 0
                        ? (
                            (item.budget /
                              totalBudget) *
                            100
                          ).toFixed(2)
                        : "0.00";

                    return (
                      <tr
                        key={
                          item.campaign_id ??
                          index
                        }
                      >
                        <td>
                          <Chip
                            label={`#${index + 1}`}
                            size="small"
                            sx={{
                              backgroundColor:
                                "#334155",
                              color: "#f8fafc",
                              height: "22px",
                              fontSize: "10px",
                            }}
                          />
                        </td>

                        <td>
                          {item.campaign_name}
                        </td>

                        <td>
                          {item.product_name}
                        </td>

                        <td>
                          {formatCurrency(
                            item.budget
                          )}
                        </td>

                        <td>
                          {formatDate(
                            item.start_date
                          )}
                        </td>

                        <td>
                          {formatDate(
                            item.end_date
                          )}
                        </td>

                        <td>
                          {duration} Days
                        </td>

                        <td>
                          {budgetShare}%
                        </td>
                      </tr>
                    );
                  }
                )}
              </tbody>
            </Box>
          </Box>


          {filteredCampaigns.length === 0 && (
            <Box
              sx={{
                textAlign: "center",
                py: 5,
              }}
            >
              <Typography
                sx={{
                  color: "#94a3b8",
                  fontSize: "13px",
                }}
              >
                No matching campaign records found.
              </Typography>
            </Box>
          )}
        </CardContent>
      </Card>
    </Box>
  );
}