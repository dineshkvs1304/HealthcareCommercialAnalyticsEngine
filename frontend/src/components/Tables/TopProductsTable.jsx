import {
  Box,
  Divider,
  Typography,
} from "@mui/material";

function TopProductsTable({ products = [] }) {
  const formatRevenue = (value) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(value);
  };

  return (
    <Box>
      {products.slice(0, 7).map((product, index) => (
        <Box key={product.product_name}>
          <Box
            sx={{
              py: 1.5,
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                gap: 2,
              }}
            >
              <Typography
                sx={{
                  color:
                    index < 3
                      ? "primary.main"
                      : "text.secondary",
                  fontWeight: 700,
                  minWidth: 20,
                }}
              >
                {index + 1}
              </Typography>

              <Typography>
                {product.product_name}
              </Typography>
            </Box>

            <Typography
              variant="body2"
              color="text.secondary"
            >
              {formatRevenue(product.total_revenue)}
            </Typography>
          </Box>

          {index < products.slice(0, 7).length - 1 && (
            <Divider />
          )}
        </Box>
      ))}
    </Box>
  );
}

export default TopProductsTable;