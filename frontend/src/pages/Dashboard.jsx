import { useEffect, useState } from "react";

import {
  Alert,
  Box,
  CircularProgress,
  Grid,
  Paper,
  Typography,
} from "@mui/material";

import CurrencyRupeeIcon from "@mui/icons-material/CurrencyRupee";
import MedicalServicesIcon from "@mui/icons-material/MedicalServices";
import LocalHospitalIcon from "@mui/icons-material/LocalHospital";
import Inventory2Icon from "@mui/icons-material/Inventory2";

import KPICard from "../components/KPI/KPICard";
import RevenueChart from "../components/Charts/RevenueChart";
import TopProductsTable from "../components/Tables/TopProductsTable";

import {
  getDashboardSummary,
  getMonthlySales,
  getTopProducts,
} from "../services/api";

// DASHBOARD COMPONENT

function Dashboard() {

  // STATE

  const [summary, setSummary] = useState(null);

  const [monthlySales, setMonthlySales] = useState([]);

  const [topProducts, setTopProducts] = useState([]);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");


  // LOAD DASHBOARD DATA

  useEffect(() => {
    loadDashboardData();
  }, []);


  const loadDashboardData = async () => {

    try {

      setLoading(true);

      setError("");


      const [
        summaryResponse,
        monthlySalesResponse,
        productsResponse,
      ] = await Promise.all([
        getDashboardSummary(),
        getMonthlySales(),
        getTopProducts(),
      ]);


      // Dashboard summary API returns:
      // [
      //   {
      //      total_doctors: 500,
      //      total_hospitals: 100,
      //      ...
      //   }
      // ]

      const summaryData = Array.isArray(summaryResponse.data)
        ? summaryResponse.data[0]
        : summaryResponse.data;


      setSummary(summaryData);


      // Monthly sales data

      setMonthlySales(
        Array.isArray(monthlySalesResponse.data)
          ? monthlySalesResponse.data
          : []
      );


      // Top products data

      setTopProducts(
        Array.isArray(productsResponse.data)
          ? productsResponse.data
          : []
      );


    } catch (err) {

      console.error(
        "Dashboard loading error:",
        err
      );


      setError(
        "Unable to load dashboard data. Make sure the FastAPI backend is running on port 8000."
      );


    } finally {

      setLoading(false);

    }
  };

  // FORMAT CURRENCY

  const formatCurrency = (value) => {

    const number = Number(value || 0);


    if (number >= 10000000) {

      return `₹${(
        number / 10000000
      ).toFixed(2)} Cr`;

    }


    if (number >= 100000) {

      return `₹${(
        number / 100000
      ).toFixed(2)} L`;

    }


    return new Intl.NumberFormat(
      "en-IN",
      {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 0,
      }
    ).format(number);
  };

  // LOADING SCREEN

  if (loading) {

    return (

      <Box
        sx={{
          minHeight: "65vh",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          flexDirection: "column",
          gap: 2,
        }}
      >

        <CircularProgress />


        <Typography
          color="text.secondary"
        >
          Loading healthcare analytics...
        </Typography>

      </Box>
    );
  }

  // DASHBOARD UI

  return (

    <Box>


      {/* 
          PAGE HEADER
       */}


      <Typography
        variant="h4"
        sx={{
          mb: 1,
          fontWeight: 700,
        }}
      >
        Executive Dashboard
      </Typography>


      <Typography
        color="text.secondary"
        sx={{
          mb: 4,
        }}
      >
        Commercial performance overview and healthcare market intelligence.
      </Typography>


      {/*
          ERROR MESSAGE
       */}


      {error && (

        <Alert
          severity="error"
          sx={{
            mb: 3,
          }}
        >
          {error}
        </Alert>

      )}


      {/*
          KPI CARDS
       */}


      <Grid
        container
        spacing={3}
        sx={{
          mb: 3,
        }}
      >


        {/* TOTAL REVENUE */}


        <Grid
          size={{
            xs: 12,
            sm: 6,
            lg: 3,
          }}
        >

          <KPICard
            title="Total Revenue"
            value={formatCurrency(
              summary?.total_revenue
            )}
            subtitle={`${Number(
              summary?.total_sales || 0
            ).toLocaleString(
              "en-IN"
            )} sales transactions`}
            icon={
              <CurrencyRupeeIcon />
            }
          />

        </Grid>


        {/* DOCTORS */}


        <Grid
          size={{
            xs: 12,
            sm: 6,
            lg: 3,
          }}
        >

          <KPICard
            title="Doctors"
            value={Number(
              summary?.total_doctors || 0
            ).toLocaleString(
              "en-IN"
            )}
            subtitle="Active healthcare professionals"
            icon={
              <MedicalServicesIcon />
            }
          />

        </Grid>


        {/* HOSPITALS */}


        <Grid
          size={{
            xs: 12,
            sm: 6,
            lg: 3,
          }}
        >

          <KPICard
            title="Hospitals"
            value={Number(
              summary?.total_hospitals || 0
            ).toLocaleString(
              "en-IN"
            )}
            subtitle="Healthcare institutions"
            icon={
              <LocalHospitalIcon />
            }
          />

        </Grid>


        {/* PRODUCTS */}


        <Grid
          size={{
            xs: 12,
            sm: 6,
            lg: 3,
          }}
        >

          <KPICard
            title="Products"
            value={Number(
              summary?.total_products || 0
            ).toLocaleString(
              "en-IN"
            )}
            subtitle={`${Number(
              summary?.total_territories || 0
            ).toLocaleString(
              "en-IN"
            )} sales territories`}
            icon={
              <Inventory2Icon />
            }
          />

        </Grid>

      </Grid>


      {/* 
          MAIN ANALYTICS SECTION
     */}


      <Grid
        container
        spacing={3}
      >


        {/* REVENUE TREND */}


        <Grid
          size={{
            xs: 12,
            lg: 8,
          }}
        >

          <Paper
            sx={{
              p: 3,
              minHeight: 420,
            }}
          >

            <Typography
              variant="h6"
              sx={{
                mb: 0.5,
                fontWeight: 600,
              }}
            >
              Revenue Trend
            </Typography>


            <Typography
              variant="body2"
              color="text.secondary"
              sx={{
                mb: 2,
              }}
            >
              Historical monthly commercial revenue performance
            </Typography>


            {monthlySales.length > 0 ? (

              <RevenueChart
                data={monthlySales}
              />

            ) : (

              <Box
                sx={{
                  height: 320,
                  display: "flex",
                  justifyContent: "center",
                  alignItems: "center",
                }}
              >

                <Typography
                  color="text.secondary"
                >
                  No monthly sales data available.
                </Typography>

              </Box>

            )}

          </Paper>

        </Grid>


        {/* TOP PRODUCTS */}


        <Grid
          size={{
            xs: 12,
            lg: 4,
          }}
        >

          <Paper
            sx={{
              p: 3,
              minHeight: 420,
            }}
          >

            <Typography
              variant="h6"
              sx={{
                mb: 0.5,
                fontWeight: 600,
              }}
            >
              Top Products
            </Typography>


            <Typography
              variant="body2"
              color="text.secondary"
              sx={{
                mb: 2,
              }}
            >
              Products ranked by generated revenue
            </Typography>


            {topProducts.length > 0 ? (

              <TopProductsTable
                products={topProducts}
              />

            ) : (

              <Box
                sx={{
                  height: 300,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >

                <Typography
                  color="text.secondary"
                >
                  No product data available.
                </Typography>

              </Box>

            )}

          </Paper>

        </Grid>

      </Grid>


      {/*
          SECONDARY KPI CARDS */}


      <Grid
        container
        spacing={3}
        sx={{
          mt: 0,
        }}
      >


        {/* QUANTITY SOLD */}


        <Grid
          size={{
            xs: 12,
            md: 4,
          }}
        >

          <Paper
            sx={{
              p: 3,
            }}
          >

            <Typography
              color="text.secondary"
            >
              Total Quantity Sold
            </Typography>


            <Typography
              variant="h5"
              sx={{
                mt: 1,
                fontWeight: 700,
              }}
            >

              {Number(
                summary?.total_quantity_sold || 0
              ).toLocaleString(
                "en-IN"
              )}

            </Typography>

          </Paper>

        </Grid>


        {/* SALES TRANSACTIONS */}


        <Grid
          size={{
            xs: 12,
            md: 4,
          }}
        >

          <Paper
            sx={{
              p: 3,
            }}
          >

            <Typography
              color="text.secondary"
            >
              Sales Transactions
            </Typography>


            <Typography
              variant="h5"
              sx={{
                mt: 1,
                fontWeight: 700,
              }}
            >

              {Number(
                summary?.total_sales || 0
              ).toLocaleString(
                "en-IN"
              )}

            </Typography>

          </Paper>

        </Grid>


        {/* SALES TERRITORIES */}


        <Grid
          size={{
            xs: 12,
            md: 4,
          }}
        >

          <Paper
            sx={{
              p: 3,
            }}
          >

            <Typography
              color="text.secondary"
            >
              Sales Territories
            </Typography>


            <Typography
              variant="h5"
              sx={{
                mt: 1,
                fontWeight: 700,
              }}
            >

              {Number(
                summary?.total_territories || 0
              ).toLocaleString(
                "en-IN"
              )}

            </Typography>

          </Paper>

        </Grid>

      </Grid>

    </Box>
  );
}


export default Dashboard;