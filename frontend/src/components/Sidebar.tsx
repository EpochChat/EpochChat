import React, { useState } from "react";
import {
  Drawer,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Box,
  Typography,
  Divider,
  Button,
  Avatar,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Alert,
} from "@mui/material";
import {
  Article as NewsIcon,
  People as UsersIcon,
  Storage as ServersIcon,
  Settings as ManagementIcon,
  Logout as LogoutIcon,
  History,
  Lock as LockIcon,
} from "@mui/icons-material";
import { useTheme } from "@mui/material/styles";
import { useNavigate } from "react-router-dom";
import { useAuthStore } from "../states/authState";
import { SHA256 } from "crypto-js";
import axios from "axios";

interface SidebarProps {
  open: boolean;
  width?: number;
}

const Sidebar: React.FC<SidebarProps> = ({ open, width = 280 }) => {
  const theme = useTheme();
  const navigate = useNavigate();
  const { user } = useAuthStore();
  
  // Change password dialog state
  const [passwordDialogOpen, setPasswordDialogOpen] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [passwordLoading, setPasswordLoading] = useState(false);

  const navigationItems = [
    ...(user?.permissions?.news
      ? [{ text: "News", icon: <NewsIcon />, path: "/news" }]
      : []),
    ...(user?.permissions?.users
      ? [{ text: "Users", icon: <UsersIcon />, path: "/users" }]
      : []),
    ...(user?.permissions?.servers
      ? [{ text: "Servers", icon: <ServersIcon />, path: "/servers" }]
      : []),
  ];

  const handleNavigation = (path: string) => {
    // Navigation logic here
    navigate(path);
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    useAuthStore.getState().setUser(null);
  };

  const handleChangePassword = async () => {
    if (!currentPassword || !newPassword || !confirmPassword) {
      setPasswordError("All fields are required");
      return;
    }

    if (newPassword !== confirmPassword) {
      setPasswordError("New passwords do not match");
      return;
    }

    if (newPassword.length < 6) {
      setPasswordError("New password must be at least 6 characters long");
      return;
    }

    setPasswordLoading(true);
    setPasswordError(null);

    try {
      const token = localStorage.getItem("token");
      await axios.post(
        "/api/auth/change-password",
        {
          currentPassword: SHA256(`kocxyz${currentPassword}kocxyz`).toString(),
          newPassword: SHA256(`kocxyz${newPassword}kocxyz`).toString(),
        },
        {
          headers: {
            Authorization: token,
          },
        }
      );

      // Success - close dialog and reset fields
      setPasswordDialogOpen(false);
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      alert("Password changed successfully!");
    } catch (error: unknown) {
      if (axios.isAxiosError(error) && error.response?.data?.error) {
        setPasswordError(error.response.data.error);
      } else {
        setPasswordError("An error occurred while changing password");
      }
    } finally {
      setPasswordLoading(false);
    }
  };

  const handleClosePasswordDialog = () => {
    setPasswordDialogOpen(false);
    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");
    setPasswordError(null);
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
      {/* Header */}
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          padding: theme.spacing(3, 2),
          gap: theme.spacing(2),
          borderBottom: `1px solid ${theme.palette.divider}`,
          minHeight: 80,
        }}
      >
        <Avatar
          src="https://kocity.xyz/img/icon.png"
          sx={{
            width: 40,
            height: 40,
            borderRadius: 1,
          }}
        />
        <Typography
          variant="h5"
          sx={{
            fontWeight: 600,
            color: theme.palette.text.primary,
            letterSpacing: "-0.01em",
          }}
        >
          KocityXYZ
        </Typography>
      </Box>

      {/* Navigation Items */}
      <Box sx={{ flex: 1, py: 2 }}>
        <List sx={{ px: 1 }}>
          {navigationItems.map((item) => (
            <ListItem key={item.text} disablePadding sx={{ mb: 0.5 }}>
              <ListItemButton
                onClick={() => handleNavigation(item.path)}
                sx={{
                  borderRadius: 1,
                  px: 2,
                  py: 1.5,
                  transition: "all 0.2s ease",
                  "&:hover": {
                    backgroundColor: "rgba(160, 160, 160, 0.08)",
                    transform: "translateX(2px)",
                  },
                  "&.Mui-selected": {
                    backgroundColor: "rgba(160, 160, 160, 0.12)",
                    "&:hover": {
                      backgroundColor: "rgba(160, 160, 160, 0.16)",
                    },
                  },
                }}
              >
                <ListItemIcon
                  sx={{
                    color: theme.palette.text.secondary,
                    minWidth: 40,
                    "& .MuiSvgIcon-root": {
                      fontSize: "1.25rem",
                    },
                  }}
                >
                  {item.icon}
                </ListItemIcon>
                <ListItemText
                  primary={item.text}
                  sx={{
                    "& .MuiListItemText-primary": {
                      fontSize: "0.95rem",
                      fontWeight: 500,
                      color: theme.palette.text.primary,
                    },
                  }}
                />
              </ListItemButton>
            </ListItem>
          ))}
        </List>
      </Box>

      {/* Management Section */}
      <Box sx={{ pb: 2 }}>
        <Divider sx={{ mx: 2, mb: 2, opacity: 0.3 }} />

        {user?.permissions?.management && (
          <List sx={{ px: 1 }}>
            <ListItem disablePadding sx={{ mb: 1 }}>
              <ListItemButton
                sx={{
                  borderRadius: 1,
                  px: 2,
                  py: 1.5,
                  transition: "all 0.2s ease",
                  "&:hover": {
                    backgroundColor: "rgba(160, 160, 160, 0.08)",
                    transform: "translateX(2px)",
                  },
                }}
                onClick={() => handleNavigation("/audit")}
              >
                <ListItemIcon
                  sx={{
                    color: theme.palette.text.secondary,
                    minWidth: 40,
                    "& .MuiSvgIcon-root": {
                      fontSize: "1.25rem",
                    },
                  }}
                >
                  <History />
                </ListItemIcon>
                <ListItemText
                  primary="Audit"
                  sx={{
                    "& .MuiListItemText-primary": {
                      fontSize: "0.95rem",
                      fontWeight: 500,
                      color: theme.palette.text.primary,
                    },
                  }}
                />
              </ListItemButton>
            </ListItem>

            <ListItem disablePadding sx={{ mb: 1 }}>
              <ListItemButton
                sx={{
                  borderRadius: 1,
                  px: 2,
                  py: 1.5,
                  transition: "all 0.2s ease",
                  "&:hover": {
                    backgroundColor: "rgba(160, 160, 160, 0.08)",
                    transform: "translateX(2px)",
                  },
                }}
                onClick={() => handleNavigation("/management")}
              >
                <ListItemIcon
                  sx={{
                    color: theme.palette.text.secondary,
                    minWidth: 40,
                    "& .MuiSvgIcon-root": {
                      fontSize: "1.25rem",
                    },
                  }}
                >
                  <ManagementIcon />
                </ListItemIcon>
                <ListItemText
                  primary="Management"
                  sx={{
                    "& .MuiListItemText-primary": {
                      fontSize: "0.95rem",
                      fontWeight: 500,
                      color: theme.palette.text.primary,
                    },
                  }}
                />
              </ListItemButton>
            </ListItem>
          </List>
        )}

        {/* Logout Button */}
        <Box sx={{ px: 2, pt: 1 }}>
          <Button
            fullWidth
            variant="outlined"
            startIcon={<LockIcon />}
            onClick={() => setPasswordDialogOpen(true)}
            sx={{
              justifyContent: "flex-start",
              py: 1.5,
              px: 2,
              borderRadius: 1,
              color: theme.palette.text.secondary,
              borderColor: "rgba(255, 255, 255, 0.1)",
              transition: "all 0.2s ease",
              mb: 1,
              "&:hover": {
                borderColor: theme.palette.primary.main,
                backgroundColor: "rgba(144, 202, 249, 0.08)",
                color: theme.palette.primary.light,
                transform: "translateX(2px)",
              },
            }}
          >
            Change Password
          </Button>
          
          <Button
            fullWidth
            variant="outlined"
            startIcon={<LogoutIcon />}
            onClick={handleLogout}
            sx={{
              justifyContent: "flex-start",
              py: 1.5,
              px: 2,
              borderRadius: 1,
              color: theme.palette.text.secondary,
              borderColor: "rgba(255, 255, 255, 0.1)",
              transition: "all 0.2s ease",
              "&:hover": {
                borderColor: theme.palette.error.main,
                backgroundColor: "rgba(207, 102, 121, 0.08)",
                color: theme.palette.error.light,
                transform: "translateX(2px)",
              },
            }}
          >
            Logout
          </Button>
        </Box>
      </Box>

      {/* Change Password Dialog */}
      <Dialog
        open={passwordDialogOpen}
        onClose={handleClosePasswordDialog}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>Change Password</DialogTitle>
        <DialogContent>
          <Box sx={{ pt: 1 }}>
            {passwordError && (
              <Alert severity="error" sx={{ mb: 2 }}>
                {passwordError}
              </Alert>
            )}
            
            <TextField
              fullWidth
              label="Current Password"
              type="password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              sx={{ mb: 2 }}
              disabled={passwordLoading}
            />
            
            <TextField
              fullWidth
              label="New Password"
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              sx={{ mb: 2 }}
              disabled={passwordLoading}
              helperText="Password must be at least 6 characters long"
            />
            
            <TextField
              fullWidth
              label="Confirm New Password"
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              disabled={passwordLoading}
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button
            onClick={handleClosePasswordDialog}
            disabled={passwordLoading}
          >
            Cancel
          </Button>
          <Button
            onClick={handleChangePassword}
            variant="contained"
            disabled={passwordLoading || !currentPassword || !newPassword || !confirmPassword}
          >
            {passwordLoading ? "Changing..." : "Change Password"}
          </Button>
        </DialogActions>
      </Dialog>
    </Drawer>
  );
};

export default Sidebar;
