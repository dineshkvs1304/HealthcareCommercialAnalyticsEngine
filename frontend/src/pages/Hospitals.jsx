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
  Building2,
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
  if (value === null || value === undefined) {
    return "0";
  }

  return Number(value).toLocaleString("en-IN");
}


function formatCurrency(value) {
  if (value === null || value === undefined) {
    return "₹0";
  }

  const number = Number(value);

  if (number >= 10000000) {
    return `₹${(number / 10000000).toFixed(2)} Cr`;
  }

  if (number >= 100000) {
    return `₹${(number / 100000).toFixed(2)} L`;
  }

  return `₹${number.toLocaleString("en-IN")}`;
}


function Hospitals() {

  const [hospitals, setHospitals] = useState([]);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");

  const [searchTerm, setSearchTerm] = useState("");


  useEffect(() => {

    const fetchHospitalPerformance = async () => {

      try {

        setLoading(true);

        setError("");


        const response = await fetch(
          `${API_BASE_URL}/hospital-performance`
        );


        if (!response.ok) {

          throw new Error(
            "Failed to fetch hospital performance data"
          );

        }


        const data = await response.json();


        setHospitals(
          Array.isArray(data) ? data : []
        );


      } catch (err) {

        console.error(
          "Hospital Analytics Error:",
          err
        );


        setError(
          "Unable to load hospital analytics. Make sure the backend server is running."
        );


      } finally {

        setLoading(false);

      }

    };


    fetchHospitalPerformance();

  }, []);


  const filteredHospitals = useMemo(() => {

    return hospitals.filter((hospital) => {

      const hospitalName =
        hospital.hospital_name || "";


      const city =
        hospital.city || "";


      const state =
        hospital.state || "";


      const search =
        searchTerm.toLowerCase();


      return (

        hospitalName
          .toLowerCase()
          .includes(search)

        ||

        city
          .toLowerCase()
          .includes(search)

        ||

        state
          .toLowerCase()
          .includes(search)

      );

    });

  }, [hospitals, searchTerm]);


  const totalRevenue = useMemo(() => {

    return hospitals.reduce(

      (sum, hospital) =>
        sum +
        Number(
          hospital.total_revenue || 0
        ),

      0

    );

  }, [hospitals]);


  const totalQuantity = useMemo(() => {

    return hospitals.reduce(

      (sum, hospital) =>
        sum +
        Number(
          hospital.total_quantity || 0
        ),

      0

    );

  }, [hospitals]);


  const topHospital =
    hospitals.length > 0
      ? hospitals[0]
      : null;


  const chartData =
    filteredHospitals
      .slice(0, 10)
      .map((hospital) => ({

        name:
          hospital.hospital_name ||
          "Unknown",

        revenue:
          Number(
            hospital.total_revenue || 0
          ),

        quantity:
          Number(
            hospital.total_quantity || 0
          ),

      }));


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

        <Box
          sx={{
            textAlign: "center",
          }}
        >

          <CircularProgress />


          <Typography
            sx={{
              mt: 2,
              color: "text.secondary",
            }}
          >
            Loading hospital analytics...
          </Typography>

        </Box>

      </Box>

    );

  }


  if (error) {

    return (

      <Box>

        <Typography
          variant="h4"
          fontWeight={700}
        >
          Hospital Analytics
        </Typography>


        <Card
          sx={{
            mt: 3,
          }}
        >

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

      <Box
        sx={{
          mb: 3,
        }}
      >

        <Typography
          variant="h4"
          sx={{
            fontWeight: 700,
            mb: 0.5,
          }}
        >
          Hospital Analytics
        </Typography>


        <Typography
          color="text.secondary"
        >
          Hospital performance, revenue contribution and healthcare institution intelligence.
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


        {/* HOSPITAL COUNT */}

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
                  Ranked Hospitals
                </Typography>


                <Typography
                  variant="h4"
                  fontWeight={700}
                  sx={{
                    mt: 1,
                  }}
                >

                  {formatIndianNumber(
                    hospitals.length
                  )}

                </Typography>


                <Typography
                  variant="caption"
                  color="text.secondary"
                >
                  Healthcare institutions ranked
                </Typography>

              </Box>


              <Building2 size={24} />

            </Box>

          </CardContent>

        </Card>


        {/* TOTAL REVENUE */}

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
                  Hospital Revenue
                </Typography>


                <Typography
                  variant="h4"
                  fontWeight={700}
                  sx={{
                    mt: 1,
                  }}
                >

                  {formatCurrency(
                    totalRevenue
                  )}

                </Typography>


                <Typography
                  variant="caption"
                  color="text.secondary"
                >
                  Revenue from ranked hospitals
                </Typography>

              </Box>


              <IndianRupee size={24} />

            </Box>

          </CardContent>

        </Card>


        {/* QUANTITY */}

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
                  sx={{
                    mt: 1,
                  }}
                >

                  {formatIndianNumber(
                    totalQuantity
                  )}

                </Typography>


                <Typography
                  variant="caption"
                  color="text.secondary"
                >
                  Units attributed to ranked hospitals
                </Typography>

              </Box>


              <TrendingUp size={24} />

            </Box>

          </CardContent>

        </Card>


        {/* TOP HOSPITAL */}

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
                  Top Hospital
                </Typography>


                <Typography
                  variant="h6"
                  fontWeight={700}
                  sx={{
                    mt: 1,
                  }}
                >

                  {
                    topHospital?.hospital_name
                    ||
                    "N/A"
                  }

                </Typography>


                <Typography
                  variant="caption"
                  color="text.secondary"
                >

                  {
                    topHospital

                    ?

                    formatCurrency(
                      topHospital.total_revenue
                    )

                    :

                    "No revenue data"
                  }

                </Typography>

              </Box>


              <Award size={24} />

            </Box>

          </CardContent>

        </Card>

      </Box>


      {/* SEARCH */}

      <Card
        sx={{
          mb: 3,
        }}
      >

        <CardContent>

          <TextField

            fullWidth

            label="Search Hospital"

            placeholder="Search hospital, city or state..."

            value={searchTerm}

            onChange={(event) =>
              setSearchTerm(
                event.target.value
              )
            }

            InputProps={{

              startAdornment: (

                <InputAdornment position="start">

                  <Search size={18} />

                </InputAdornment>

              ),

            }}

          />

        </CardContent>

      </Card>


      {/* CHART SECTION */}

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
              Hospital Revenue Performance
            </Typography>


            <Typography
              variant="body2"
              color="text.secondary"
              sx={{
                mb: 3,
              }}
            >
              Revenue contribution of leading hospitals
            </Typography>


            <Box
              sx={{
                width: "100%",
                height: 360,
              }}
            >

              <ResponsiveContainer>

                <BarChart
                  data={chartData}
                >

                  <CartesianGrid
                    strokeDasharray="3 3"
                    opacity={0.15}
                  />


                  <XAxis

                    dataKey="name"

                    tick={{
                      fontSize: 10,
                    }}

                    angle={-20}

                    textAnchor="end"

                    height={80}

                  />


                  <YAxis

                    tickFormatter={(value) =>
                      `${(
                        value /
                        100000
                      ).toFixed(0)}L`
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

                    radius={[
                      5,
                      5,
                      0,
                      0,
                    ]}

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
              sx={{
                mb: 3,
              }}
            >
              Units generated through top hospitals
            </Typography>


            <Box
              sx={{
                width: "100%",
                height: 360,
              }}
            >

              <ResponsiveContainer>

                <BarChart

                  data={chartData}

                  layout="vertical"

                >

                  <CartesianGrid

                    strokeDasharray="3 3"

                    opacity={0.15}

                  />


                  <XAxis
                    type="number"
                  />


                  <YAxis

                    type="category"

                    dataKey="name"

                    width={110}

                    tick={{
                      fontSize: 9,
                    }}

                  />


                  <Tooltip

                    formatter={(value) => [

                      formatIndianNumber(
                        value
                      ),

                      "Quantity",

                    ]}

                  />


                  <Bar

                    dataKey="quantity"

                    fill="#82ca9d"

                    radius={[
                      0,
                      5,
                      5,
                      0,
                    ]}

                  />

                </BarChart>

              </ResponsiveContainer>

            </Box>

          </CardContent>

        </Card>

      </Box>


      {/* HOSPITAL TABLE */}

      <Card>

        <CardContent>

          <Typography
            variant="h6"
            fontWeight={700}
          >
            Hospital Performance Ranking
          </Typography>


          <Typography
            variant="body2"
            color="text.secondary"
            sx={{
              mb: 2,
            }}
          >
            Healthcare institution ranking based on generated commercial revenue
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

                borderCollapse:
                  "collapse",


                "& th": {

                  textAlign: "left",

                  color:
                    "text.secondary",

                  fontWeight: 600,

                  p: 1.5,

                  borderBottom:
                    "1px solid",

                  borderColor:
                    "divider",

                },


                "& td": {

                  p: 1.5,

                  borderBottom:
                    "1px solid",

                  borderColor:
                    "divider",

                },

              }}

            >

              <thead>

                <tr>

                  <th>Rank</th>

                  <th>Hospital</th>

                  <th>City</th>

                  <th>State</th>

                  <th>Total Quantity</th>

                  <th>Total Revenue</th>

                  <th>Revenue Share</th>

                </tr>

              </thead>


              <tbody>

                {
                  filteredHospitals.map(
                    (
                      hospital,
                      index
                    ) => {


                      const revenue =
                        Number(
                          hospital.total_revenue
                          ||
                          0
                        );


                      const share =

                        totalRevenue > 0

                        ?

                        (
                          revenue /
                          totalRevenue
                        )
                        *
                        100

                        :

                        0;


                      return (

                        <tr
                          key={
                            hospital.hospital_id
                            ||
                            hospital.hospital_name
                            ||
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

                            <Typography
                              fontWeight={600}
                            >

                              {
                                hospital.hospital_name
                                ||
                                "Unknown"
                              }

                            </Typography>

                          </td>


                          <td>

                            {
                              hospital.city
                              ||
                              "N/A"
                            }

                          </td>


                          <td>

                            {
                              hospital.state
                              ||
                              "N/A"
                            }

                          </td>


                          <td>

                            {
                              formatIndianNumber(
                                hospital.total_quantity
                              )
                            }

                          </td>


                          <td>

                            <Typography
                              fontWeight={600}
                            >

                              {
                                formatCurrency(
                                  hospital.total_revenue
                                )
                              }

                            </Typography>

                          </td>


                          <td>

                            {
                              share.toFixed(2)
                            }%

                          </td>

                        </tr>

                      );

                    }
                  )
                }

              </tbody>

            </Box>

          </Box>


          {
            filteredHospitals.length === 0
            &&

            (

              <Box
                sx={{
                  textAlign: "center",
                  py: 5,
                }}
              >

                <Typography
                  color="text.secondary"
                >
                  No hospitals match the current search.
                </Typography>

              </Box>

            )
          }

        </CardContent>

      </Card>

    </Box>

  );

}


export default Hospitals;