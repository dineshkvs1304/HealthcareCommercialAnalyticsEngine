import { useEffect, useMemo, useState } from "react";

import {
  Box,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  FormControl,
  InputAdornment,
  MenuItem,
  Select,
  TextField,
  Typography,
} from "@mui/material";

import {
  Search,
  Map,
  IndianRupee,
  TrendingUp,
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
  const number = Number(value || 0);

  return number.toLocaleString("en-IN");
}


function formatRevenue(value) {
  const number = Number(value || 0);

  if (number >= 10000000) {
    return `₹${(number / 10000000).toFixed(2)} Cr`;
  }

  if (number >= 100000) {
    return `₹${(number / 100000).toFixed(2)} L`;
  }

  return `₹${formatIndianNumber(number)}`;
}


function CustomTooltip({ active, payload, label }) {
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
            fontSize: "13px",
            fontWeight: 600,
          }}
        >
          {label}
        </Typography>

        <Typography
          sx={{
            color: "#93c5fd",
            fontSize: "12px",
            mt: 0.5,
          }}
        >
          Revenue: {formatRevenue(payload[0]?.value)}
        </Typography>
      </Box>
    );
  }

  return null;
}


function StatCard({ title, value, subtitle, icon }) {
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
          }}
        >
          <Box>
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
              mt: 0.5,
            }}
          >
            {icon}
          </Box>
        </Box>
      </CardContent>
    </Card>
  );
}


export default function Territories() {
  const [territories, setTerritories] = useState([]);
  const [topTerritories, setTopTerritories] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [region, setRegion] = useState("All");


  useEffect(() => {
    async function loadTerritoryData() {
      try {
        setLoading(true);
        setError("");

        const [revenueResponse, topResponse] = await Promise.all([
          fetch(`${API_BASE}/revenue-by-territory`),
          fetch(`${API_BASE}/top-territories`),
        ]);

        if (!revenueResponse.ok || !topResponse.ok) {
          throw new Error("Failed to load territory analytics data");
        }

        const revenueData = await revenueResponse.json();
        const topData = await topResponse.json();

        setTerritories(Array.isArray(revenueData) ? revenueData : []);
        setTopTerritories(Array.isArray(topData) ? topData : []);
      } catch (err) {
        console.error(err);

        setError(
          "Unable to load Territory Analytics. Make sure the backend is running."
        );
      } finally {
        setLoading(false);
      }
    }

    loadTerritoryData();
  }, []);


  const normalizedTerritories = useMemo(() => {
    return territories.map((item, index) => ({
      territory_id:
        item.territory_id ??
        item.id ??
        index + 1,

      territory_name:
        item.territory_name ??
        item.territory ??
        `Territory ${index + 1}`,

      region:
        item.region ??
        "Unknown",

      manager_name:
        item.manager_name ??
        item.manager ??
        "Not Assigned",

      total_revenue: Number(
        item.total_revenue ??
        item.revenue ??
        0
      ),

      total_quantity: Number(
        item.total_quantity ??
        item.quantity ??
        item.quantity_sold ??
        0
      ),
    }));
  }, [territories]);


  const normalizedTopTerritories = useMemo(() => {
    return topTerritories.map((item, index) => ({
      territory_id:
        item.territory_id ??
        item.id ??
        index + 1,

      territory_name:
        item.territory_name ??
        item.territory ??
        `Territory ${index + 1}`,

      region:
        item.region ??
        "Unknown",

      manager_name:
        item.manager_name ??
        item.manager ??
        "Not Assigned",

      total_revenue: Number(
        item.total_revenue ??
        item.revenue ??
        0
      ),

      total_quantity: Number(
        item.total_quantity ??
        item.quantity ??
        item.quantity_sold ??
        0
      ),
    }));
  }, [topTerritories]);


  const sourceData =
    normalizedTopTerritories.length > 0
      ? normalizedTopTerritories
      : normalizedTerritories;


  const regions = useMemo(() => {
    const values = normalizedTerritories
      .map((item) => item.region)
      .filter(Boolean);

    return ["All", ...new Set(values)];
  }, [normalizedTerritories]);


  const filteredTerritories = useMemo(() => {
    return sourceData.filter((item) => {
      const matchesSearch =
        item.territory_name
          .toLowerCase()
          .includes(search.toLowerCase()) ||
        item.manager_name
          .toLowerCase()
          .includes(search.toLowerCase());

      const matchesRegion =
        region === "All" ||
        item.region === region;

      return matchesSearch && matchesRegion;
    });
  }, [sourceData, search, region]);


  const totalRevenue = sourceData.reduce(
    (sum, item) => sum + item.total_revenue,
    0
  );


  const totalQuantity = sourceData.reduce(
    (sum, item) => sum + item.total_quantity,
    0
  );


  const topTerritory =
    sourceData.length > 0
      ? sourceData[0]
      : null;


  const chartData = filteredTerritories.slice(0, 10);


  if (loading) {
    return (
      <Box
        sx={{
          minHeight: "70vh",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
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
      {/* PAGE HEADER */}

      <Box sx={{ mb: 2 }}>
        <Typography
          sx={{
            fontSize: "25px",
            fontWeight: 700,
            color: "#f8fafc",
          }}
        >
          Territory Analytics
        </Typography>

        <Typography
          sx={{
            fontSize: "12px",
            color: "#94a3b8",
            mt: 0.5,
          }}
        >
          Regional sales performance, territory contribution and commercial
          distribution intelligence.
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
          title="Ranked Territories"
          value={sourceData.length}
          subtitle="Sales territories in performance ranking"
          icon={<Map size={20} />}
        />

        <StatCard
          title="Territory Revenue"
          value={formatRevenue(totalRevenue)}
          subtitle="Revenue generated by ranked territories"
          icon={<IndianRupee size={20} />}
        />

        <StatCard
          title="Quantity Contribution"
          value={formatIndianNumber(totalQuantity)}
          subtitle="Units attributed to ranked territories"
          icon={<TrendingUp size={20} />}
        />

        <StatCard
          title="Top Territory"
          value={topTerritory?.territory_name || "N/A"}
          subtitle={
            topTerritory
              ? formatRevenue(topTerritory.total_revenue)
              : "No territory data"
          }
          icon={<Award size={20} />}
        />
      </Box>


      {/* SEARCH AND FILTER */}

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
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: {
                xs: "1fr",
                md: "1fr 180px",
              },
              gap: 1.5,
            }}
          >
            <TextField
              fullWidth
              size="small"
              placeholder="Search Territory or Manager"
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

            <FormControl size="small">
              <Select
                value={region}
                onChange={(event) =>
                  setRegion(event.target.value)
                }
                sx={{
                  color: "#f8fafc",
                  backgroundColor: "#111827",

                  "& .MuiOutlinedInput-notchedOutline": {
                    borderColor: "#334155",
                  },

                  "&:hover .MuiOutlinedInput-notchedOutline": {
                    borderColor: "#475569",
                  },

                  "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
                    borderColor: "#3b82f6",
                  },

                  "& .MuiSvgIcon-root": {
                    color: "#94a3b8",
                  },
                }}
              >
                {regions.map((item) => (
                  <MenuItem
                    key={item}
                    value={item}
                  >
                    {item}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Box>
        </CardContent>
      </Card>


      {/* CHARTS */}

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
        {/* REVENUE CHART */}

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
                fontWeight: 700,
                fontSize: "16px",
                color: "#f8fafc",
              }}
            >
              Territory Revenue Performance
            </Typography>

            <Typography
              sx={{
                color: "#94a3b8",
                fontSize: "11px",
                mb: 2,
              }}
            >
              Revenue contribution of leading sales territories
            </Typography>

            <Box sx={{ height: 280 }}>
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
                    dataKey="territory_name"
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
                      value >= 10000000
                        ? `${(
                            value / 10000000
                          ).toFixed(0)}Cr`
                        : `${(
                            value / 100000
                          ).toFixed(0)}L`
                    }
                  />

                  <Tooltip
                    content={<CustomTooltip />}
                  />

                  <Bar
                    dataKey="total_revenue"
                    fill="#4f8df7"
                    radius={[4, 4, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </Box>
          </CardContent>
        </Card>


        {/* QUANTITY CHART */}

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
                fontWeight: 700,
                fontSize: "16px",
                color: "#f8fafc",
              }}
            >
              Quantity Contribution
            </Typography>

            <Typography
              sx={{
                color: "#94a3b8",
                fontSize: "11px",
                mb: 2,
              }}
            >
              Units generated through top territories
            </Typography>

            <Box sx={{ height: 280 }}>
              <ResponsiveContainer
                width="100%"
                height="100%"
              >
                <BarChart
                  data={chartData}
                  layout="vertical"
                  margin={{
                    left: 15,
                  }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="#243044"
                  />

                  <XAxis
                    type="number"
                    tick={{
                      fill: "#94a3b8",
                      fontSize: 10,
                    }}
                  />

                  <YAxis
                    type="category"
                    dataKey="territory_name"
                    width={85}
                    tick={{
                      fill: "#94a3b8",
                      fontSize: 9,
                    }}
                  />

                  <Tooltip />

                  <Bar
                    dataKey="total_quantity"
                    fill="#86c99a"
                    radius={[0, 4, 4, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </Box>
          </CardContent>
        </Card>
      </Box>


      {/* PERFORMANCE TABLE */}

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
              fontWeight: 700,
              fontSize: "16px",
              color: "#f8fafc",
            }}
          >
            Territory Performance Ranking
          </Typography>

          <Typography
            sx={{
              color: "#94a3b8",
              fontSize: "11px",
              mb: 2,
            }}
          >
            Commercial ranking based on generated territory revenue
          </Typography>


          <Box
            sx={{
              overflowX: "auto",
            }}
          >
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
                  borderBottom: "1px solid #334155",
                },

                "& td": {
                  color: "#e2e8f0",
                  fontSize: "11px",
                  padding: "10px",
                  borderBottom: "1px solid #263244",
                },
              }}
            >
              <thead>
                <tr>
                  <th>Rank</th>
                  <th>Territory</th>
                  <th>Region</th>
                  <th>Manager</th>
                  <th>Total Quantity</th>
                  <th>Total Revenue</th>
                  <th>Revenue Share</th>
                </tr>
              </thead>

              <tbody>
                {filteredTerritories.map(
                  (item, index) => {
                    const revenueShare =
                      totalRevenue > 0
                        ? (
                            (item.total_revenue /
                              totalRevenue) *
                            100
                          ).toFixed(2)
                        : "0.00";

                    return (
                      <tr
                        key={
                          item.territory_id ??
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
                              fontSize: "10px",
                              height: "22px",
                            }}
                          />
                        </td>

                        <td>
                          {item.territory_name}
                        </td>

                        <td>{item.region}</td>

                        <td>
                          {item.manager_name}
                        </td>

                        <td>
                          {formatIndianNumber(
                            item.total_quantity
                          )}
                        </td>

                        <td>
                          {formatRevenue(
                            item.total_revenue
                          )}
                        </td>

                        <td>
                          {revenueShare}%
                        </td>
                      </tr>
                    );
                  }
                )}
              </tbody>
            </Box>
          </Box>


          {filteredTerritories.length === 0 && (
            <Box
              sx={{
                py: 5,
                textAlign: "center",
              }}
            >
              <Typography
                sx={{
                  color: "#94a3b8",
                  fontSize: "13px",
                }}
              >
                No matching territory records found.
              </Typography>
            </Box>
          )}
        </CardContent>
      </Card>
    </Box>
  );
}