import {
  Box,
  Drawer,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Toolbar,
  Typography,
} from "@mui/material";

import DashboardIcon from "@mui/icons-material/Dashboard";
import Inventory2Icon from "@mui/icons-material/Inventory2";
import MedicalServicesIcon from "@mui/icons-material/MedicalServices";
import LocalHospitalIcon from "@mui/icons-material/LocalHospital";
import PublicIcon from "@mui/icons-material/Public";
import AutoGraphIcon from "@mui/icons-material/AutoGraph";

import { useNavigate, useLocation } from "react-router-dom";

const drawerWidth = 250;

const menuItems = [
  {
    text: "Dashboard",
    icon: <DashboardIcon />,
    path: "/",
  },
  {
    text: "Products",
    icon: <Inventory2Icon />,
    path: "/products",
  },
  {
    text: "Doctors",
    icon: <MedicalServicesIcon />,
    path: "/doctors",
  },
  {
    text: "Hospitals",
    icon: <LocalHospitalIcon />,
    path: "/hospitals",
  },
  {
    text: "Territories",
    icon: <PublicIcon />,
    path: "/territories",
  },
  {
    text: "Forecast",
    icon: <AutoGraphIcon />,
    path: "/forecast",
  },
];

function Sidebar() {
  const navigate = useNavigate();
  const location = useLocation();

  return (
    <Drawer
      variant="permanent"
      sx={{
        width: drawerWidth,

        "& .MuiDrawer-paper": {
          width: drawerWidth,
          boxSizing: "border-box",
          backgroundColor: "#101728",
          borderRight: "1px solid rgba(255,255,255,0.08)",
        },
      }}
    >
      <Toolbar
        sx={{
          minHeight: "80px !important",
          px: 3,
        }}
      >
        <Box>
          <Typography
            variant="h6"
            sx={{
              fontWeight: 800,
              letterSpacing: 0.3,
            }}
          >
            HC Analytics
          </Typography>

          <Typography
            variant="caption"
            color="text.secondary"
          >
            Commercial Intelligence
          </Typography>
        </Box>
      </Toolbar>

      <List sx={{ px: 1.5 }}>
        {menuItems.map((item) => {
          const selected = location.pathname === item.path;

          return (
            <ListItemButton
              key={item.text}
              selected={selected}
              onClick={() => navigate(item.path)}
              sx={{
                mb: 0.8,
                borderRadius: 2,

                "&.Mui-selected": {
                  backgroundColor: "rgba(91,140,255,0.15)",
                },

                "&.Mui-selected:hover": {
                  backgroundColor: "rgba(91,140,255,0.22)",
                },
              }}
            >
              <ListItemIcon
                sx={{
                  minWidth: 42,
                  color: selected
                    ? "primary.main"
                    : "text.secondary",
                }}
              >
                {item.icon}
              </ListItemIcon>

              <ListItemText primary={item.text} />
            </ListItemButton>
          );
        })}
      </List>
    </Drawer>
  );
}

export default Sidebar;

export { drawerWidth };