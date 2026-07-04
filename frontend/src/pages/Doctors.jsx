import { useEffect, useMemo, useState } from "react";
import {
  Box,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  FormControl,
  InputAdornment,
  InputLabel,
  MenuItem,
  Select,
  TextField,
  Typography,
} from "@mui/material";

import {
  Search,
  Stethoscope,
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

const API_BASE_URL = "http://127.0.0.1:8000";

function formatIndianNumber(value) {
  if (value === null || value === undefined) return "0";

  return Number(value).toLocaleString("en-IN");
}

function formatCurrency(value) {
  if (value === null || value === undefined) return "₹0";

  const number = Number(value);

  if (number >= 10000000) {
    return `₹${(number / 10000000).toFixed(2)} Cr`;
  }

  if (number >= 100000) {
    return `₹${(number / 100000).toFixed(2)} L`;
  }

  return `₹${number.toLocaleString("en-IN")}`;
}

function Doctors() {
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [searchTerm, setSearchTerm] = useState("");
  const [specialtyFilter, setSpecialtyFilter] = useState("All");

  useEffect(() => {
    const fetchDoctors = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(`${API_BASE_URL}/top-doctors`);

        if (!response.ok) {
          throw new Error("Failed to fetch doctor analytics");
        }

        const data = await response.json();

        setDoctors(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error(err);
        setError(
          "Unable to load doctor analytics. Make sure the backend server is running."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchDoctors();
  }, []);

  const specialties = useMemo(() => {
    const values = doctors
      .map((doctor) => doctor.specialty)
      .filter(Boolean);

    return ["All", ...new Set(values)];
  }, [doctors]);

  const filteredDoctors = useMemo(() => {
    return doctors.filter((doctor) => {
      const name = doctor.doctor_name || "";
      const specialty = doctor.specialty || "";

      const matchesSearch = name
        .toLowerCase()
        .includes(searchTerm.toLowerCase());

      const matchesSpecialty =
        specialtyFilter === "All" ||
        specialty === specialtyFilter;

      return matchesSearch && matchesSpecialty;
    });
  }, [doctors, searchTerm, specialtyFilter]);

  const totalRevenue = useMemo(() => {
    return doctors.reduce(
      (sum, doctor) => sum + Number(doctor.total_revenue || 0),
      0
    );
  }, [doctors]);

  const totalQuantity = useMemo(() => {
    return doctors.reduce(
      (sum, doctor) => sum + Number(doctor.total_quantity || 0),
      0
    );
  }, [doctors]);

  const topDoctor = doctors.length > 0 ? doctors[0] : null;

  const chartData = filteredDoctors.slice(0, 10).map((doctor) => ({
    name: doctor.doctor_name,
    revenue: Number(doctor.total_revenue || 0),
    quantity: Number(doctor.total_quantity || 0),
  }));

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
        <Box sx={{ textAlign: "center" }}>
          <CircularProgress />

          <Typography
            sx={{
              mt: 2,
              color: "text.secondary",
            }}
          >
            Loading doctor analytics...
          </Typography>
        </Box>
      </Box>
    );
  }

  if (error) {
    return (
      <Box>
        <Typography variant="h4" fontWeight={700}>
          Doctor Analytics
        </Typography>

        <Card sx={{ mt: 3 }}>
          <CardContent>
            <Typography color="error">
              {error}
            </Typography>
          </CardContent>
        </Card>
      </Box>
    );
  }

  return (
    <Box>
      {/* PAGE HEADER */}

      <Box sx={{ mb: 3 }}>
        <Typography
          variant="h4"
          sx={{
            fontWeight: 700,
            mb: 0.5,
          }}
        >
          Doctor Analytics
        </Typography>

        <Typography color="text.secondary">
          Doctor performance, prescription contribution and commercial revenue
          intelligence.
        </Typography>
      </Box>

      {/* KPI CARDS */}

      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: {
            xs: "1fr",
            sm: "repeat(2, 1fr)",
            lg: "repeat(4, 1fr)",
          },
          gap: 2,
          mb: 3,
        }}
      >
        <Card>
          <CardContent>
            <Box
              sx={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "flex-start",
              }}
            >
              <Box>
                <Typography
                  variant="body2"
                  color="text.secondary"
                >
                  Ranked Doctors
                </Typography>

                <Typography
                  variant="h4"
                  fontWeight={700}
                  sx={{ mt: 1 }}
                >
                  {formatIndianNumber(doctors.length)}
                </Typography>

                <Typography
                  variant="caption"
                  color="text.secondary"
                >
                  Doctors in performance ranking
                </Typography>
              </Box>

              <Stethoscope size={24} />
            </Box>
          </CardContent>
        </Card>

        <Card>
          <CardContent>
            <Box
              sx={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "flex-start",
              }}
            >
              <Box>
                <Typography
                  variant="body2"
                  color="text.secondary"
                >
                  Ranked Revenue
                </Typography>

                <Typography
                  variant="h4"
                  fontWeight={700}
                  sx={{ mt: 1 }}
                >
                  {formatCurrency(totalRevenue)}
                </Typography>

                <Typography
                  variant="caption"
                  color="text.secondary"
                >
                  Revenue generated by ranked doctors
                </Typography>
              </Box>

              <IndianRupee size={24} />
            </Box>
          </CardContent>
        </Card>

        <Card>
          <CardContent>
            <Box
              sx={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "flex-start",
              }}
            >
              <Box>
                <Typography
                  variant="body2"
                  color="text.secondary"
                >
                  Quantity Contribution
                </Typography>

                <Typography
                  variant="h4"
                  fontWeight={700}
                  sx={{ mt: 1 }}
                >
                  {formatIndianNumber(totalQuantity)}
                </Typography>

                <Typography
                  variant="caption"
                  color="text.secondary"
                >
                  Units attributed to ranked doctors
                </Typography>
              </Box>

              <TrendingUp size={24} />
            </Box>
          </CardContent>
        </Card>

        <Card>
          <CardContent>
            <Box
              sx={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "flex-start",
              }}
            >
              <Box>
                <Typography
                  variant="body2"
                  color="text.secondary"
                >
                  Top Doctor
                </Typography>

                <Typography
                  variant="h6"
                  fontWeight={700}
                  sx={{ mt: 1 }}
                >
                  {topDoctor?.doctor_name || "N/A"}
                </Typography>

                <Typography
                  variant="caption"
                  color="text.secondary"
                >
                  {topDoctor
                    ? formatCurrency(topDoctor.total_revenue)
                    : "No revenue data"}
                </Typography>
              </Box>

              <Award size={24} />
            </Box>
          </CardContent>
        </Card>
      </Box>

      {/* FILTER SECTION */}

      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Box
            sx={{
              display: "flex",
              gap: 2,
              flexDirection: {
                xs: "column",
                md: "row",
              },
            }}
          >
            <TextField
              fullWidth
              label="Search Doctor"
              placeholder="Search by doctor name..."
              value={searchTerm}
              onChange={(event) =>
                setSearchTerm(event.target.value)
              }
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Search size={18} />
                  </InputAdornment>
                ),
              }}
            />

            <FormControl
              sx={{
                minWidth: {
                  xs: "100%",
                  md: 240,
                },
              }}
            >
              <InputLabel>
                Specialty
              </InputLabel>

              <Select
                value={specialtyFilter}
                label="Specialty"
                onChange={(event) =>
                  setSpecialtyFilter(event.target.value)
                }
              >
                {specialties.map((specialty) => (
                  <MenuItem
                    key={specialty}
                    value={specialty}
                  >
                    {specialty}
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
          gap: 2,
          mb: 3,
        }}
      >
        {/* REVENUE CHART */}

        <Card>
          <CardContent>
            <Typography
              variant="h6"
              fontWeight={700}
            >
              Top Doctor Revenue Performance
            </Typography>

            <Typography
              variant="body2"
              color="text.secondary"
              sx={{ mb: 3 }}
            >
              Revenue contribution of the leading doctors
            </Typography>

            <Box sx={{ width: "100%", height: 360 }}>
              <ResponsiveContainer>
                <BarChart data={chartData}>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    opacity={0.15}
                  />

                  <XAxis
                    dataKey="name"
                    tick={{ fontSize: 11 }}
                    angle={-20}
                    textAnchor="end"
                    height={70}
                  />

                  <YAxis
                    tickFormatter={(value) =>
                      `${(value / 100000).toFixed(0)}L`
                    }
                  />

                  <Tooltip
                    formatter={(value) => [
                      formatCurrency(value),
                      "Revenue",
                    ]}
                  />

                  <Bar
                    dataKey="revenue"
                    fill="#4f8cff"
                    radius={[5, 5, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </Box>
          </CardContent>
        </Card>

        {/* QUANTITY CHART */}

        <Card>
          <CardContent>
            <Typography
              variant="h6"
              fontWeight={700}
            >
              Quantity Contribution
            </Typography>

            <Typography
              variant="body2"
              color="text.secondary"
              sx={{ mb: 3 }}
            >
              Units generated by top doctors
            </Typography>

            <Box sx={{ width: "100%", height: 360 }}>
              <ResponsiveContainer>
                <BarChart
                  data={chartData}
                  layout="vertical"
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    opacity={0.15}
                  />

                  <XAxis type="number" />

                  <YAxis
                    type="category"
                    dataKey="name"
                    width={90}
                    tick={{ fontSize: 10 }}
                  />

                  <Tooltip
                    formatter={(value) => [
                      formatIndianNumber(value),
                      "Quantity",
                    ]}
                  />

                  <Bar
                    dataKey="quantity"
                    fill="#82ca9d"
                    radius={[0, 5, 5, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </Box>
          </CardContent>
        </Card>
      </Box>

      {/* DOCTOR RANKING TABLE */}

      <Card>
        <CardContent>
          <Typography
            variant="h6"
            fontWeight={700}
          >
            Doctor Performance Ranking
          </Typography>

          <Typography
            variant="body2"
            color="text.secondary"
            sx={{ mb: 2 }}
          >
            Commercial ranking based on total generated revenue
          </Typography>

          <Box sx={{ overflowX: "auto" }}>
            <Box
              component="table"
              sx={{
                width: "100%",
                borderCollapse: "collapse",

                "& th": {
                  textAlign: "left",
                  color: "text.secondary",
                  fontWeight: 600,
                  p: 1.5,
                  borderBottom: "1px solid",
                  borderColor: "divider",
                },

                "& td": {
                  p: 1.5,
                  borderBottom: "1px solid",
                  borderColor: "divider",
                },
              }}
            >
              <thead>
                <tr>
                  <th>Rank</th>
                  <th>Doctor</th>
                  <th>Specialty</th>
                  <th>Total Quantity</th>
                  <th>Total Revenue</th>
                  <th>Revenue Share</th>
                </tr>
              </thead>

              <tbody>
                {filteredDoctors.map((doctor, index) => {
                  const revenue = Number(
                    doctor.total_revenue || 0
                  );

                  const share =
                    totalRevenue > 0
                      ? (revenue / totalRevenue) * 100
                      : 0;

                  return (
                    <tr
                      key={
                        doctor.doctor_id ||
                        doctor.doctor_name ||
                        index
                      }
                    >
                      <td>
                        <Chip
                          size="small"
                          label={`#${index + 1}`}
                        />
                      </td>

                      <td>
                        <Typography fontWeight={600}>
                          {doctor.doctor_name || "Unknown"}
                        </Typography>
                      </td>

                      <td>
                        {doctor.specialty || "N/A"}
                      </td>

                      <td>
                        {formatIndianNumber(
                          doctor.total_quantity
                        )}
                      </td>

                      <td>
                        <Typography fontWeight={600}>
                          {formatCurrency(
                            doctor.total_revenue
                          )}
                        </Typography>
                      </td>

                      <td>
                        {share.toFixed(2)}%
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </Box>
          </Box>

          {filteredDoctors.length === 0 && (
            <Box
              sx={{
                textAlign: "center",
                py: 5,
              }}
            >
              <Typography color="text.secondary">
                No doctors match the current filters.
              </Typography>
            </Box>
          )}
        </CardContent>
      </Card>
    </Box>
  );
}

export default Doctors;