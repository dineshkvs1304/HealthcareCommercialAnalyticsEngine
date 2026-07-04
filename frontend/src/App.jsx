import { BrowserRouter, Routes, Route } from "react-router-dom";
import { Box } from "@mui/material";

import Sidebar from "./components/Layout/Sidebar";
import Navbar from "./components/Layout/Navbar";

import Dashboard from "./pages/Dashboard";
import Products from "./pages/Products";
import Doctors from "./pages/Doctors";
import Hospitals from "./pages/Hospitals";
import Territories from "./pages/Territories";
import Forecast from "./pages/Forecast";

const drawerWidth = 240;

function App() {
  return (
    <BrowserRouter>
      <Box
        sx={{
          display: "flex",
          minHeight: "100vh",
          backgroundColor: "background.default",
        }}
      >
        {/* LEFT SIDEBAR */}
        <Sidebar />

        {/* RIGHT SIDE APPLICATION AREA */}
        <Box
          sx={{
            width: `calc(100% - ${drawerWidth}px)`,
            marginLeft: `${drawerWidth}px`,
            minHeight: "100vh",
            backgroundColor: "background.default",
          }}
        >
          {/* TOP NAVBAR */}
          <Navbar />

          {/* PAGE CONTENT */}
          <Box
            component="main"
            sx={{
              minHeight: "calc(100vh - 64px)",
              backgroundColor: "background.default",
              p: 3,
            }}
          >
            <Routes>
              <Route path="/" element={<Dashboard />} />

              <Route
                path="/products"
                element={<Products />}
              />

              <Route
                path="/doctors"
                element={<Doctors />}
              />

              <Route
                path="/hospitals"
                element={<Hospitals />}
              />

              <Route
                path="/territories"
                element={<Territories />}
              />

              <Route
                path="/forecast"
                element={<Forecast />}
              />

              {/* FALLBACK ROUTE */}
              <Route path="*" element={<Dashboard />} />
            </Routes>
          </Box>
        </Box>
      </Box>
    </BrowserRouter>
  );
}

export default App;