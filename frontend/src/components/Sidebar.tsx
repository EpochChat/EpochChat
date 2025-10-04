import React, { useState } from "react";
import {
  Drawer,
  Box,
} from "@mui/material";
import { useTheme } from "@mui/material/styles";
import { useNavigate } from "react-router-dom";
import { useAuthStore } from "../states/authState";
import ServerList from "./ServerList";
import PrivateSection from "./PrivateSection";

interface SidebarProps {
  open: boolean;
  width?: number;
}

const Sidebar: React.FC<SidebarProps> = ({ open, width = 380 }) => {
  const theme = useTheme();
  const navigate = useNavigate();

  const handleNavigation = (path: string) => {
    // Navigation logic here
    navigate(path);
  };

  const handleLogout = () => {
    localStorage.removeItem("userStore");
    useAuthStore.getState().setUser(null);
  };

  return (
    <Drawer
      variant="permanent"
      open={open}
      sx={{
        width: open ? width : 0,
        flexShrink: 0,
        "& .MuiDrawer-paper": {
          width: open ? width : 0,
          boxSizing: "border-box",
          transition: theme.transitions.create("width", {
            easing: theme.transitions.easing.sharp,
            duration: theme.transitions.duration.enteringScreen,
          }),
          overflow: "hidden",
        },
      }}
    >
      <Box sx={{ display: 'flex', height: '100vh' }}>
        {/* Server List Section - Left side */}
        <Box
          sx={{
            width: 72,
            backgroundColor: theme.palette.grey[900],
            borderRight: `1px solid ${theme.palette.divider}`,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            py: 2,
          }}
        >
          <ServerList />
        </Box>

        {/* Private Section - Right side */}
        <Box
          sx={{
            flex: 1,
            backgroundColor: theme.palette.background.paper,
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          <PrivateSection />
        </Box>
      </Box>
    </Drawer>
  );
};

export default Sidebar;
