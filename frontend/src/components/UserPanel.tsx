import {
  Box,
  ListItem,
  ListItemButton,
  Avatar,
  Typography,
  IconButton,
  Popover,
  Button,
} from "@mui/material";
import theme from "../theme";
import { useAuthStore } from "../states/authState";
import SettingsIcon from "@mui/icons-material/Settings";
import React from "react";

function UserPanel() {
  const [anchorEl, setAnchorEl] = React.useState<null | HTMLElement>(null);
  const { user } = useAuthStore();

  const userPanelOpen = Boolean(anchorEl);

  return (
    <>
    <Popover
      open={userPanelOpen}
      anchorEl={anchorEl}
      onClose={() => setAnchorEl(null)}
      anchorOrigin={{ vertical: "top", horizontal: "left" }}
      transformOrigin={{ vertical: "bottom", horizontal: "left" }}
      PaperProps={{
        sx: {
        mt: 1,
        bgcolor: theme.palette.background.paper,
        boxShadow: "0 8px 32px rgba(0, 0, 0, 0.12)",
        border: `1px solid ${theme.palette.divider}`,
        overflow: "hidden",

        userSelect: "none",
        },
      }}
    >
      <Box sx={{ p: 3, minWidth: 306 }}>
        {/* User Info Section */}
        <Box sx={{ display: "flex", alignItems: "center", mb: 3 }}>
        <Avatar
          sx={{
            width: 48,
            height: 48,
            backgroundColor: theme.palette.secondary.main,
            mr: 2,
            fontSize: 20,
            fontWeight: 600,
          }}
        >
          {user?.User.DisplayName?.charAt(0).toUpperCase() || "U"}
        </Avatar>
        <Box>
          <Typography variant="h6" sx={{ fontWeight: 600, mb: 0.5 }}>
            {user?.User.DisplayName || "User"}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            @{user?.User.Username}
          </Typography>
        </Box>
        </Box>

        {/* Action Buttons */}
        <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
        <Button
          variant="text"
          sx={{
            justifyContent: "flex-start",
            py: 1.5,
            px: 2,
            borderRadius: 2,
            textTransform: "none",
            fontWeight: 500,
            "&:hover": {
            backgroundColor: theme.palette.action.hover,
            },
          }}
        >
          Profile
        </Button>
        <Button
          variant="text"
          sx={{
            justifyContent: "flex-start",
            py: 1.5,
            px: 2,
            borderRadius: 2,
            textTransform: "none",
            fontWeight: 500,
            "&:hover": {
            backgroundColor: theme.palette.action.hover,
            },
          }}
        >
          Settings
        </Button>
        <Box sx={{ borderTop: `1px solid ${theme.palette.divider}`, mt: 1, pt: 1 }}>
          <Button
            variant="text"
            color="error"
            sx={{
            justifyContent: "flex-start",
            py: 1.5,
            px: 2,
            borderRadius: 2,
            textTransform: "none",
            fontWeight: 500,
            width: "100%",
            "&:hover": {
              backgroundColor: "rgba(244, 67, 54, 0.08)",
            },
            }}
            onClick={() => {
            localStorage.removeItem("userStore");
            useAuthStore.getState().setUser(null);
            }}
          >
            Logout
          </Button>
        </Box>
        </Box>
      </Box>
    </Popover>
      <Box
        sx={{
          borderTop: `1px solid ${theme.palette.divider}`,
          backgroundColor: theme.palette.background.default,
        }}
      >
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <ListItem disablePadding>
            <ListItemButton onClick={(e) => setAnchorEl(e.currentTarget)}>
              <Box sx={{ display: "flex", alignItems: "center", py: 2 }}>
                <Avatar
                  sx={{
                    width: 32,
                    height: 32,
                    backgroundColor: theme.palette.secondary.main,
                    mr: 2,
                  }}
                >
                  {user?.User.DisplayName?.charAt(0).toUpperCase() || "U"}
                </Avatar>
                <Box>
                  <Typography variant="body2" sx={{ fontWeight: 600 }}>
                    {user?.User.DisplayName || "User"}
                  </Typography>
                </Box>
              </Box>
            </ListItemButton>
          </ListItem>
          <IconButton size="small">
            <SettingsIcon />
          </IconButton>
        </Box>
      </Box>
    </>
  );
}

export default UserPanel;
