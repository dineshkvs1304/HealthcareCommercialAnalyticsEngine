import {
  Box,
  Paper,
  Typography,
} from "@mui/material";

function KPICard({
  title,
  value,
  icon,
  subtitle,
}) {
  return (
    <Paper
      sx={{
        p: 3,
        height: "100%",
        border: "1px solid rgba(255,255,255,0.05)",
        transition: "transform 0.2s ease",

        "&:hover": {
          transform: "translateY(-3px)",
        },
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
            variant="body2"
            color="text.secondary"
          >
            {title}
          </Typography>

          <Typography
            variant="h4"
            sx={{
              mt: 1,
              fontWeight: 700,
            }}
          >
            {value}
          </Typography>

          {subtitle && (
            <Typography
              variant="caption"
              color="text.secondary"
            >
              {subtitle}
            </Typography>
          )}
        </Box>

        {icon && (
          <Box
            sx={{
              p: 1.2,
              borderRadius: 2,
              bgcolor: "rgba(91,140,255,0.12)",
              color: "primary.main",
              display: "flex",
            }}
          >
            {icon}
          </Box>
        )}
      </Box>
    </Paper>
  );
}

export default KPICard;