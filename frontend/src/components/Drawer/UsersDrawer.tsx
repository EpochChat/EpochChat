import { useState, useEffect, useCallback } from "react";
import {
  Drawer,
  Box,
  Typography,
  TextField,
  Button,
  IconButton,
  Divider,
  Alert,
  CircularProgress,
  Stack,
  FormControlLabel,
  Switch,
  MenuItem,
  Avatar,
} from "@mui/material";
import { Close, Save, Delete, ColorLens } from "@mui/icons-material";
import axios from "axios";
import { useUsersDrawerStore } from "../../states/Drawers/usersState";
import moment from "moment";

interface UsersDrawerProps {
  onRefresh: () => void;
}

interface UserForm {
  id?: string;
  username: string;
  banned: boolean;
  premium: number;
  color: string | null;
  playtime: number;
  registeredat?: string | null;
  lastlogin?: string | null;
}

const premiumOptions = [
  { value: 0, label: "Free" },
  { value: 1, label: "Tier 1" },
  { value: 2, label: "Tier 2" },
  { value: 3, label: "Tier 3" },
];

const colorPresets = [
  null,
  "#B80000",
  "#DB3E00",
  "#FCCB00",
  "#008B02",
  "#006B76",
  "#1273DE",
  "#004DCF",
  "#5300EB",
  "#E638bb",

  "#49313e",
  "#2e7b15",
  "#33eebd",
  "#55fed4",
  "#81a7f6",
  "#f7a9e7",
  "#860ae9",
];

function UsersDrawer({ onRefresh }: UsersDrawerProps) {
  const { userID, setUserID } = useUsersDrawerStore();
  const [form, setForm] = useState<UserForm>({
    username: "",
    banned: false,
    premium: 0,
    color: "#2196f3",
    playtime: 0,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [resetAuthToken, setResetAuthToken] = useState(false);

  const isOpen = userID !== null;

  const fetchUser = useCallback(async (id: string) => {
    try {
      setLoading(true);
      const token = localStorage.getItem("token");
      const response = await axios.get(`/api/users/${id}`, {
        headers: { Authorization: token },
      });

      const user = response.data;
      setForm({
        id: user.id,
        username: user.username,
        banned: user.banned,
        premium: user.premium,
        color: user.color,
        playtime: user.playtime,
        registeredat: user.registeredat,
        lastlogin: user.lastlogin,
      });
    } catch (err: unknown) {
      const errorMessage =
        (err as { response?: { data?: { error?: string } } })?.response?.data
          ?.error || "Failed to fetch user";
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isOpen && userID) {
      fetchUser(userID);
      setError(null);
    }
    setResetAuthToken(false);
  }, [userID, isOpen, fetchUser]);

  const handleClose = () => {
    setUserID(null);
    setError(null);
    setForm({
      username: "",
      banned: false,
      premium: 0,
      color: null,
      playtime: 0,
    });
  };

  const handleSubmit = async () => {
    if (!form.username.trim()) {
      setError("Username is required");
      return;
    }

    if (!form.id) {
      setError("Cannot save: User ID not found");
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const token = localStorage.getItem("token");
      const payload = {
        username: form.username.trim(),
        banned: form.banned,
        premium: form.premium,
        color: form.color,
        playtime: form.playtime,
      };

      await axios.put(`/api/users/${form.id}`, payload, {
        headers: { Authorization: token },
      });

      if (resetAuthToken) {
        await axios.post(
          `/api/users/token-reset/${form.id}`,
          {},
          {
            headers: { Authorization: token },
          }
        );
      }

      onRefresh();
      handleClose();
    } catch (err: unknown) {
      const errorMessage =
        (err as { response?: { data?: { error?: string } } })?.response?.data
          ?.error || "Failed to update user";
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (
      !form.id ||
      !window.confirm("Are you sure you want to delete this user?")
    ) {
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const token = localStorage.getItem("token");
      await axios.delete(`/api/users/${form.id}`, {
        headers: { Authorization: token },
      });

      onRefresh();
      handleClose();
    } catch (err: unknown) {
      const errorMessage =
        (err as { response?: { data?: { error?: string } } })?.response?.data
          ?.error || "Failed to delete user";
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange =
    (field: keyof UserForm) => (event: React.ChangeEvent<HTMLInputElement>) => {
      const value =
        event.target.type === "number"
          ? parseInt(event.target.value) || 0
          : event.target.value;
      setForm((prev) => ({
        ...prev,
        [field]: value,
      }));
    };

  const handleSwitchChange =
    (field: keyof UserForm) => (event: React.ChangeEvent<HTMLInputElement>) => {
      setForm((prev) => ({
        ...prev,
        [field]: event.target.checked,
      }));
    };

  const formatDate = (dateString: string | null | undefined) => {
    if (!dateString) return "Never";
    return moment(dateString).format("DD. MMM YYYY, HH:mm") + ` (${moment(dateString).fromNow()})`;
  };

  const formatPlaytime = (minutes: number) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return `${hours}h ${mins}m`;
  };

  return (
    <Drawer
      anchor="right"
      open={isOpen}
      onClose={handleClose}
      PaperProps={{
        sx: {
          width: { xs: "100%", sm: 600 },
        },
      }}
    >
      <Box sx={{ height: "100%", display: "flex", flexDirection: "column" }}>
        {/* Header */}
        <Box
          sx={{
            p: (theme) => theme.spacing(2),
            borderBottom: 1,
            borderColor: "divider",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            bgcolor: "background.paper",
          }}
        >
          <Typography variant="h6" fontWeight={600}>
            Edit User
          </Typography>
          <IconButton
            onClick={handleClose}
            size="small"
            sx={{ ml: (theme) => theme.spacing(1) }}
          >
            <Close />
          </IconButton>
        </Box>

        {/* Content */}
        <Box sx={{ flex: 1, overflow: "auto" }}>
          {loading && (
            <Box
              display="flex"
              justifyContent="center"
              alignItems="center"
              sx={{ py: (theme) => theme.spacing(4) }}
            >
              <CircularProgress />
            </Box>
          )}

          {!loading && (
            <Box sx={{ p: (theme) => theme.spacing(2) }}>
              {error && (
                <Alert
                  severity="error"
                  sx={{ mb: (theme) => theme.spacing(2) }}
                >
                  {error}
                </Alert>
              )}

              <Stack spacing={2}>
                {/* User Avatar and Basic Info */}
                <Box
                  sx={{ textAlign: "center", py: (theme) => theme.spacing(2) }}
                >
                  <Avatar
                    sx={{
                      width: (theme) => theme.spacing(8),
                      height: (theme) => theme.spacing(8),
                      bgcolor: form.color,
                      fontSize: "1.5rem",
                      mx: "auto",
                      mb: 1,
                    }}
                  >
                    {form.username.charAt(0).toUpperCase()}
                  </Avatar>
                  <Typography variant="h6">{form.username}</Typography>
                  <Typography variant="caption" color="text.secondary">
                    ID: {form.id}
                  </Typography>
                </Box>

                {/* Timestamps */}
                {(form.registeredat || form.lastlogin) && (
                  <Box
                    sx={{
                      p: (theme) => theme.spacing(2),
                      bgcolor: (theme) => theme.palette.background.paper,
                      borderRadius: 1,
                      border: 1,
                      borderColor: "divider",
                    }}
                  >
                    <Typography variant="subtitle2" gutterBottom>
                      Account Information
                    </Typography>
                    {form.registeredat && (
                      <Typography variant="body2" color="text.secondary">
                        Registered: {formatDate(form.registeredat)}
                      </Typography>
                    )}
                    {form.lastlogin && (
                      <Typography variant="body2" color="text.secondary">
                        Last Login: {formatDate(form.lastlogin)}
                      </Typography>
                    )}
                  </Box>
                )}

                <Divider sx={{ my: (theme) => theme.spacing(2) }} />

                {/* Username Field */}
                <TextField
                  label="Username"
                  value={form.username}
                  onChange={handleInputChange("username")}
                  fullWidth
                  required
                  variant="outlined"
                  placeholder="Enter username"
                />

                {/* Status Switches */}
                <Box>
                  <FormControlLabel
                    control={
                      <Switch
                        checked={form.banned}
                        onChange={handleSwitchChange("banned")}
                        color="error"
                      />
                    }
                    label="Banned"
                  />
                </Box>

                {/* Reset Token Button */}
                <Box>
                  <FormControlLabel
                    control={
                      <Switch
                        checked={resetAuthToken}
                        onChange={(e) => setResetAuthToken(e.target.checked)}
                        color="error"
                      />
                    }
                    label="Reset Auth Token (On save)"
                  />
                </Box>

                {/* Premium Level */}
                <TextField
                  select
                  label="Premium Level"
                  value={form.premium}
                  onChange={handleInputChange("premium")}
                  fullWidth
                  variant="outlined"
                >
                  {premiumOptions.map((option) => (
                    <MenuItem key={option.value} value={option.value}>
                      {option.label}
                    </MenuItem>
                  ))}
                </TextField>

                {/* Color Picker */}
                <Box>
                  <Typography
                    variant="subtitle2"
                    gutterBottom
                    sx={{ display: "flex", alignItems: "center", gap: 1 }}
                  >
                    <ColorLens fontSize="small" />
                    User Color
                  </Typography>
                  <TextField
                    type="color"
                    value={form.color}
                    onChange={handleInputChange("color")}
                    fullWidth
                    variant="outlined"
                  />
                  <Box
                    sx={{ display: "flex", flexWrap: "wrap", gap: 1, mt: 1 }}
                  >
                    {colorPresets.map((color) => (
                      <Box
                        key={color}
                        sx={{
                          width: (theme) => theme.spacing(3),
                          height: (theme) => theme.spacing(3),
                          bgcolor: color || "#fff",
                          borderRadius: 1,
                          cursor: "pointer",
                          border:
                            form.color === color ? "2px solid" : "1px solid",
                          borderColor:
                            form.color === color ? "primary.main" : "divider",
                        }}
                        onClick={() => setForm((prev) => ({ ...prev, color }))}
                      />
                    ))}
                  </Box>
                </Box>

                {/* Playtime */}
                <TextField
                  label="Playtime (minutes)"
                  type="number"
                  value={form.playtime}
                  onChange={handleInputChange("playtime")}
                  fullWidth
                  variant="outlined"
                  helperText={`Current: ${formatPlaytime(form.playtime)}`}
                />
              </Stack>
            </Box>
          )}
        </Box>

        {/* Footer */}
        {!loading && (
          <>
            <Divider />
            <Box sx={{ p: (theme) => theme.spacing(2) }}>
              <Stack direction="row" spacing={2} justifyContent="space-between">
                <Box>
                  <Button
                    variant="outlined"
                    color="error"
                    startIcon={<Delete />}
                    onClick={handleDelete}
                    disabled={loading}
                  >
                    Delete
                  </Button>
                </Box>

                <Stack direction="row" spacing={2}>
                  <Button
                    variant="outlined"
                    onClick={handleClose}
                    disabled={loading}
                  >
                    Cancel
                  </Button>
                  <Button
                    variant="contained"
                    startIcon={<Save />}
                    onClick={handleSubmit}
                    disabled={loading}
                  >
                    Save
                  </Button>
                </Stack>
              </Stack>
            </Box>
          </>
        )}
      </Box>
    </Drawer>
  );
}

export default UsersDrawer;
