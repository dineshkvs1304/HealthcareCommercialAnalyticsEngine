import {
  AppBar,
  Avatar,
  Box,
  IconButton,
  Toolbar,
  Typography,
} from "@mui/material";

import NotificationsNoneIcon from "@mui/icons-material/NotificationsNone";
import SearchIcon from "@mui/icons-material/Search";

import { drawerWidth } from "./Sidebar";

function Navbar() {
  return (
    <AppBar
      position="fixed"
      elevation={0}
      sx={{
        width: `calc(100% - ${drawerWidth}px)`,
        ml: `${drawerWidth}px`,
        backgroundColor: "rgba(11,16,32,0.9)",
        backdropFilter: "blur(12px)",
        borderBottom: "1px solid rgba(255,255,255,0.08)",
      }}
    >
      <Toolbar
        sx={{
          minHeight: "80px !important",
          justifyContent: "space-between",
        }}
      >
        <Box>
          <Typography variant="h6">
            Healthcare Commercial Analytics
          </Typography>

          <Typography
            variant="body2"
            color="text.secondary"
          >
            Executive Intelligence Dashboard
          </Typography>
        </Box>

        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            gap: 1,
          }}
        >
          <IconButton color="inherit">
            <SearchIcon />
          </IconButton>

          <IconButton color="inherit">
            <NotificationsNoneIcon />
          </IconButton>

          <Avatar
            sx={{
              width: 36,
              height: 36,
              ml: 1,
              bgcolor: "primary.main",
            }}
          >
            DK
          </Avatar>
        </Box>
      </Toolbar>
    </AppBar>
  );
}

export default Navbar;