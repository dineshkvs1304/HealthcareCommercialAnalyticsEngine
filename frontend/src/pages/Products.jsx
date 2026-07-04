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
  Inventory2Outlined,
  CurrencyRupee,
  ShoppingCartOutlined,
  SellOutlined,
} from "@mui/icons-material";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";


const API_BASE = "http://127.0.0.1:8000";


const formatIndianNumber = (value) => {
  return Number(value || 0).toLocaleString("en-IN");
};


const formatCurrency = (value) => {
  return `₹${Number(value || 0).toLocaleString("en-IN", {
    maximumFractionDigits: 0,
  })}`;
};


const formatCrore = (value) => {
  const crore = Number(value || 0) / 10000000;

  return `₹${crore.toFixed(2)} Cr`;
};


const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <Box
        sx={{
          backgroundColor: "#111827",
          border: "1px solid #334155",
          borderRadius: "8px",
          padding: "10px 14px",
        }}
      >
        <Typography
          sx={{
            fontSize: "12px",
            color: "#f8fafc",
            fontWeight: 600,
            mb: 0.5,
          }}
        >
          {label}
        </Typography>

        {payload.map((item, index) => (
          <Typography
            key={index}
            sx={{
              fontSize: "12px",
              color: "#94a3b8",
            }}
          >
            {item.name}:{" "}
            {item.dataKey === "total_revenue"
              ? formatCrore(item.value)
              : formatIndianNumber(item.value)}
          </Typography>
        ))}
      </Box>
    );
  }

  return null;
};


function Products() {
  const [products, setProducts] = useState([]);
  const [topProducts, setTopProducts] = useState([]);
  const [revenueByProduct, setRevenueByProduct] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");


  useEffect(() => {
    loadProductData();
  }, []);


  const loadProductData = async () => {
    try {
      setLoading(true);
      setError("");

      const [
        performanceResponse,
        topProductsResponse,
        revenueResponse,
      ] = await Promise.all([
        fetch(`${API_BASE}/product-performance`),
        fetch(`${API_BASE}/top-products`),
        fetch(`${API_BASE}/revenue-by-product`),
      ]);


      if (
        !performanceResponse.ok ||
        !topProductsResponse.ok ||
        !revenueResponse.ok
      ) {
        throw new Error("Unable to load product analytics data.");
      }


      const performanceData = await performanceResponse.json();
      const topProductsData = await topProductsResponse.json();
      const revenueData = await revenueResponse.json();


      setProducts(
        Array.isArray(performanceData)
          ? performanceData
          : []
      );

      setTopProducts(
        Array.isArray(topProductsData)
          ? topProductsData
          : []
      );

      setRevenueByProduct(
        Array.isArray(revenueData)
          ? revenueData
          : []
      );
    } catch (err) {
      console.error(err);

      setError(
        "Unable to connect to the Healthcare Commercial Analytics API."
      );
    } finally {
      setLoading(false);
    }
  };


  const categories = useMemo(() => {
    const uniqueCategories = [
      ...new Set(
        products
          .map((product) => product.category)
          .filter(Boolean)
      ),
    ];

    return ["All", ...uniqueCategories];
  }, [products]);


  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      const productName = String(
        product.product_name || ""
      ).toLowerCase();

      const productCategory = String(
        product.category || ""
      ).toLowerCase();

      const searchValue = search.toLowerCase();


      const matchesSearch =
        productName.includes(searchValue) ||
        productCategory.includes(searchValue);


      const matchesCategory =
        category === "All" ||
        product.category === category;


      return matchesSearch && matchesCategory;
    });
  }, [products, search, category]);


  const sortedProducts = useMemo(() => {
    return [...filteredProducts].sort(
      (a, b) =>
        Number(b.total_revenue || 0) -
        Number(a.total_revenue || 0)
    );
  }, [filteredProducts]);


  const categoryRevenue = useMemo(() => {
    const grouped = {};


    products.forEach((product) => {
      const categoryName =
        product.category || "Unknown";

      if (!grouped[categoryName]) {
        grouped[categoryName] = 0;
      }

      grouped[categoryName] += Number(
        product.total_revenue || 0
      );
    });


    return Object.entries(grouped)
      .map(([name, value]) => ({
        name,
        value,
      }))
      .sort((a, b) => b.value - a.value);
  }, [products]);


  const totalRevenue = useMemo(() => {
    return products.reduce(
      (sum, product) =>
        sum + Number(product.total_revenue || 0),
      0
    );
  }, [products]);


  const totalQuantity = useMemo(() => {
    return products.reduce(
      (sum, product) =>
        sum + Number(product.total_quantity || 0),
      0
    );
  }, [products]);


  const averageUnitPrice = useMemo(() => {
    if (!products.length) return 0;

    const total = products.reduce(
      (sum, product) =>
        sum + Number(product.unit_price || 0),
      0
    );

    return total / products.length;
  }, [products]);


  const chartProducts = useMemo(() => {
    const source =
      topProducts.length > 0
        ? topProducts
        : revenueByProduct.length > 0
        ? revenueByProduct
        : products;


    return [...source]
      .sort(
        (a, b) =>
          Number(b.total_revenue || 0) -
          Number(a.total_revenue || 0)
      )
      .slice(0, 10);
  }, [
    topProducts,
    revenueByProduct,
    products,
  ]);


  const pieColors = [
    "#4f8df7",
    "#82ca9d",
    "#f59e0b",
    "#a855f7",
    "#ec4899",
    "#14b8a6",
    "#f97316",
  ];


  const cardStyle = {
    backgroundColor: "#111827",
    border: "1px solid #1f2937",
    borderRadius: "10px",
    boxShadow: "none",
  };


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


  return (
    <Box
      sx={{
        width: "100%",
        pb: 5,
      }}
    >
      {/* PAGE HEADER */}

      <Box sx={{ mb: 3 }}>
        <Typography
          variant="h4"
          sx={{
            fontWeight: 700,
            color: "#f8fafc",
            mb: 0.5,
          }}
        >
          Product Analytics
        </Typography>

        <Typography
          sx={{
            color: "#94a3b8",
            fontSize: "14px",
          }}
        >
          Portfolio performance, category intelligence and product revenue analysis.
        </Typography>
      </Box>


      {error && (
        <Card
          sx={{
            ...cardStyle,
            mb: 2,
            borderColor: "#ef4444",
          }}
        >
          <CardContent>
            <Typography color="error">
              {error}
            </Typography>
          </CardContent>
        </Card>
      )}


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
          mb: 2,
        }}
      >
        <Card sx={cardStyle}>
          <CardContent>
            <Box
              sx={{
                display: "flex",
                justifyContent: "space-between",
              }}
            >
              <Box>
                <Typography
                  sx={{
                    color: "#94a3b8",
                    fontSize: "12px",
                  }}
                >
                  Portfolio Revenue
                </Typography>

                <Typography
                  sx={{
                    color: "#f8fafc",
                    fontWeight: 700,
                    fontSize: "24px",
                    mt: 0.5,
                  }}
                >
                  {formatCrore(totalRevenue)}
                </Typography>

                <Typography
                  sx={{
                    color: "#64748b",
                    fontSize: "11px",
                    mt: 0.5,
                  }}
                >
                  Total revenue across all products
                </Typography>
              </Box>

              <CurrencyRupee
                sx={{
                  color: "#4f8df7",
                }}
              />
            </Box>
          </CardContent>
        </Card>


        <Card sx={cardStyle}>
          <CardContent>
            <Box
              sx={{
                display: "flex",
                justifyContent: "space-between",
              }}
            >
              <Box>
                <Typography
                  sx={{
                    color: "#94a3b8",
                    fontSize: "12px",
                  }}
                >
                  Products
                </Typography>

                <Typography
                  sx={{
                    color: "#f8fafc",
                    fontWeight: 700,
                    fontSize: "24px",
                    mt: 0.5,
                  }}
                >
                  {products.length}
                </Typography>

                <Typography
                  sx={{
                    color: "#64748b",
                    fontSize: "11px",
                    mt: 0.5,
                  }}
                >
                  Active commercial products
                </Typography>
              </Box>

              <Inventory2Outlined
                sx={{
                  color: "#4f8df7",
                }}
              />
            </Box>
          </CardContent>
        </Card>


        <Card sx={cardStyle}>
          <CardContent>
            <Box
              sx={{
                display: "flex",
                justifyContent: "space-between",
              }}
            >
              <Box>
                <Typography
                  sx={{
                    color: "#94a3b8",
                    fontSize: "12px",
                  }}
                >
                  Quantity Sold
                </Typography>

                <Typography
                  sx={{
                    color: "#f8fafc",
                    fontWeight: 700,
                    fontSize: "24px",
                    mt: 0.5,
                  }}
                >
                  {formatIndianNumber(totalQuantity)}
                </Typography>

                <Typography
                  sx={{
                    color: "#64748b",
                    fontSize: "11px",
                    mt: 0.5,
                  }}
                >
                  Total portfolio units sold
                </Typography>
              </Box>

              <ShoppingCartOutlined
                sx={{
                  color: "#82ca9d",
                }}
              />
            </Box>
          </CardContent>
        </Card>


        <Card sx={cardStyle}>
          <CardContent>
            <Box
              sx={{
                display: "flex",
                justifyContent: "space-between",
              }}
            >
              <Box>
                <Typography
                  sx={{
                    color: "#94a3b8",
                    fontSize: "12px",
                  }}
                >
                  Average Unit Price
                </Typography>

                <Typography
                  sx={{
                    color: "#f8fafc",
                    fontWeight: 700,
                    fontSize: "24px",
                    mt: 0.5,
                  }}
                >
                  {formatCurrency(averageUnitPrice)}
                </Typography>

                <Typography
                  sx={{
                    color: "#64748b",
                    fontSize: "11px",
                    mt: 0.5,
                  }}
                >
                  Average listed unit price
                </Typography>
              </Box>

              <SellOutlined
                sx={{
                  color: "#f59e0b",
                }}
              />
            </Box>
          </CardContent>
        </Card>
      </Box>


      {/* SEARCH AND FILTER */}

      <Card
        sx={{
          ...cardStyle,
          mb: 2,
        }}
      >
        <CardContent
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
            size="small"
            placeholder="Search Product or Category"
            value={search}
            onChange={(event) =>
              setSearch(event.target.value)
            }
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <Search
                    sx={{
                      color: "#64748b",
                    }}
                  />
                </InputAdornment>
              ),
            }}
            sx={{
              "& .MuiOutlinedInput-root": {
                color: "#f8fafc",

                "& fieldset": {
                  borderColor: "#334155",
                },

                "&:hover fieldset": {
                  borderColor: "#4f8df7",
                },
              },
            }}
          />


          <FormControl
            size="small"
            sx={{
              minWidth: 220,
            }}
          >
            <InputLabel
              sx={{
                color: "#94a3b8",
              }}
            >
              Category
            </InputLabel>

            <Select
              value={category}
              label="Category"
              onChange={(event) =>
                setCategory(event.target.value)
              }
              sx={{
                color: "#f8fafc",

                "& .MuiOutlinedInput-notchedOutline": {
                  borderColor: "#334155",
                },
              }}
            >
              {categories.map((item) => (
                <MenuItem
                  key={item}
                  value={item}
                >
                  {item}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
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
          mb: 2,
        }}
      >
        {/* PRODUCT REVENUE CHART */}

        <Card sx={cardStyle}>
          <CardContent>
            <Typography
              sx={{
                color: "#f8fafc",
                fontWeight: 700,
                fontSize: "16px",
              }}
            >
              Product Revenue Ranking
            </Typography>

            <Typography
              sx={{
                color: "#94a3b8",
                fontSize: "12px",
                mb: 2,
              }}
            >
              Top products ranked by generated commercial revenue
            </Typography>


            <Box
              sx={{
                width: "100%",
                height: 330,
              }}
            >
              <ResponsiveContainer
                width="100%"
                height="100%"
              >
                <BarChart data={chartProducts}>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="#1f2937"
                  />

                  <XAxis
                    dataKey="product_name"
                    stroke="#94a3b8"
                    tick={{
                      fill: "#94a3b8",
                      fontSize: 10,
                    }}
                    angle={-25}
                    textAnchor="end"
                    height={80}
                  />

                  <YAxis
                    stroke="#94a3b8"
                    tick={{
                      fill: "#94a3b8",
                      fontSize: 10,
                    }}
                    tickFormatter={(value) =>
                      `${(
                        value / 10000000
                      ).toFixed(0)}Cr`
                    }
                  />

                  <Tooltip
                    content={<CustomTooltip />}
                  />

                  <Bar
                    dataKey="total_revenue"
                    name="Revenue"
                    fill="#4f8df7"
                    radius={[4, 4, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </Box>
          </CardContent>
        </Card>


        {/* CATEGORY REVENUE */}

        <Card sx={cardStyle}>
          <CardContent>
            <Typography
              sx={{
                color: "#f8fafc",
                fontWeight: 700,
                fontSize: "16px",
              }}
            >
              Revenue by Category
            </Typography>

            <Typography
              sx={{
                color: "#94a3b8",
                fontSize: "12px",
                mb: 1,
              }}
            >
              Commercial portfolio revenue distribution
            </Typography>


            <Box
              sx={{
                width: "100%",
                height: 330,
              }}
            >
              <ResponsiveContainer
                width="100%"
                height="100%"
              >
                <PieChart>
                  <Pie
                    data={categoryRevenue}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="45%"
                    outerRadius={95}
                    labelLine={false}
                  >
                    {categoryRevenue.map(
                      (entry, index) => (
                        <Cell
                          key={`cell-${index}`}
                          fill={
                            pieColors[
                              index %
                                pieColors.length
                            ]
                          }
                        />
                      )
                    )}
                  </Pie>

                  <Tooltip
                    formatter={(value) =>
                      formatCrore(value)
                    }
                  />

                  <Legend
                    wrapperStyle={{
                      fontSize: "11px",
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </Box>
          </CardContent>
        </Card>
      </Box>


      {/* PERFORMANCE TABLE */}

      <Card sx={cardStyle}>
        <CardContent>
          <Typography
            sx={{
              color: "#f8fafc",
              fontWeight: 700,
              fontSize: "16px",
            }}
          >
            Product Performance Intelligence
          </Typography>

          <Typography
            sx={{
              color: "#94a3b8",
              fontSize: "12px",
              mb: 2,
            }}
          >
            Complete commercial portfolio performance and sales ranking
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
                minWidth: "900px",
              }}
            >
              <Box component="thead">
                <Box component="tr">
                  {[
                    "Rank",
                    "Product",
                    "Category",
                    "Unit Price",
                    "Quantity Sold",
                    "Total Revenue",
                    "Revenue Share",
                  ].map((heading) => (
                    <Box
                      component="th"
                      key={heading}
                      sx={{
                        textAlign: "left",
                        color: "#94a3b8",
                        fontSize: "12px",
                        fontWeight: 600,
                        padding: "12px 10px",
                        borderBottom:
                          "1px solid #334155",
                      }}
                    >
                      {heading}
                    </Box>
                  ))}
                </Box>
              </Box>


              <Box component="tbody">
                {sortedProducts.map(
                  (product, index) => {
                    const revenueShare =
                      totalRevenue > 0
                        ? (
                            (Number(
                              product.total_revenue ||
                                0
                            ) /
                              totalRevenue) *
                            100
                          ).toFixed(2)
                        : "0.00";


                    return (
                      <Box
                        component="tr"
                        key={
                          product.product_name ||
                          index
                        }
                        sx={{
                          "&:hover": {
                            backgroundColor:
                              "#172033",
                          },
                        }}
                      >
                        <Box
                          component="td"
                          sx={tableCellStyle}
                        >
                          <Chip
                            label={`#${index + 1}`}
                            size="small"
                            sx={{
                              backgroundColor:
                                index < 3
                                  ? "#1d4ed8"
                                  : "#334155",
                              color: "#f8fafc",
                              fontSize: "10px",
                              height: "22px",
                            }}
                          />
                        </Box>


                        <Box
                          component="td"
                          sx={{
                            ...tableCellStyle,
                            fontWeight: 600,
                            color: "#f8fafc",
                          }}
                        >
                          {product.product_name}
                        </Box>


                        <Box
                          component="td"
                          sx={tableCellStyle}
                        >
                          {product.category}
                        </Box>


                        <Box
                          component="td"
                          sx={tableCellStyle}
                        >
                          {formatCurrency(
                            product.unit_price
                          )}
                        </Box>


                        <Box
                          component="td"
                          sx={tableCellStyle}
                        >
                          {formatIndianNumber(
                            product.total_quantity
                          )}
                        </Box>


                        <Box
                          component="td"
                          sx={{
                            ...tableCellStyle,
                            color: "#82ca9d",
                            fontWeight: 600,
                          }}
                        >
                          {formatCrore(
                            product.total_revenue
                          )}
                        </Box>


                        <Box
                          component="td"
                          sx={tableCellStyle}
                        >
                          {revenueShare}%
                        </Box>
                      </Box>
                    );
                  }
                )}
              </Box>
            </Box>
          </Box>


          {sortedProducts.length === 0 && (
            <Box
              sx={{
                py: 5,
                textAlign: "center",
              }}
            >
              <Typography
                sx={{
                  color: "#64748b",
                }}
              >
                No products match the current filters.
              </Typography>
            </Box>
          )}
        </CardContent>
      </Card>
    </Box>
  );
}


const tableCellStyle = {
  color: "#cbd5e1",
  fontSize: "12px",
  padding: "12px 10px",
  borderBottom: "1px solid #1f2937",
  whiteSpace: "nowrap",
};


export default Products;