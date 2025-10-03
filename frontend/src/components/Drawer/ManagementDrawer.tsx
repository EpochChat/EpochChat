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
  Collapse,
  Paper,
} from "@mui/material";
import {
  Close,
  Save,
  Delete,
  Person,
  Security,
  Visibility,
  VisibilityOff,
  Computer,
  Group as GroupIcon,
  Article,
  AdminPanelSettings,
  ExpandMore,
  ExpandLess,
} from "@mui/icons-material";
import axios from "axios";
import { useManagementDrawerStore } from "../../states/Drawers/managementState";
import { SHA256 } from "crypto-js";

interface ManagementDrawerProps {
  onRefresh: () => void;
}

interface ManagementUserForm {
  id?: number;
  enabled: boolean;
  username: string;
  password: string;
  changePassword: boolean;
  notes: string;
  permissions: {
    servers: boolean;
    users: boolean;
    news: boolean;
    management: boolean;
  };
}

function ManagementDrawer({ onRefresh }: ManagementDrawerProps) {
  const { userID, setUserID } = useManagementDrawerStore();
  const [form, setForm] = useState<ManagementUserForm>({
    enabled: true,
    username: "",
    password: "",
    changePassword: false,
    notes: "",
    permissions: {
      servers: false,
      users: false,
      news: false,
      management: false,
    },
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [showPermissions, setShowPermissions] = useState(true);
  const [showNotes, setShowNotes] = useState(false);

  const isOpen = userID !== null;
  const isCreating = userID === -1;
  const isEditing = userID !== null && userID !== -1;

  const fetchUser = useCallback(async (id: number) => {
    try {
      setLoading(true);
      const token = localStorage.getItem("token");
      const response = await axios.get(`/api/management/${id}`, {
        headers: { Authorization: token },
      });

      const user = response.data;
      setForm({
        id: user.id,
        username: user.username,
        password: "",
        changePassword: false,
        notes: user.notes || "",
        enabled: user.enabled,
        permissions: user.permissions || {
          servers: false,
          users: false,
          news: false,
          management: false,
        },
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
    if (isOpen) {
      if (isCreating) {
        setForm({
          enabled: true,
          username: "",
          password: "",
          changePassword: false,
          notes: "",
          permissions: {
            servers: false,
            users: false,
            news: false,
            management: false,
          },
        });
        setShowPermissions(true);
      } else if (isEditing) {
        fetchUser(userID);
        setShowPermissions(false);
      }
      setError(null);
      setShowPassword(false);
      setShowNotes(false); // Always default to hidden
    }
  }, [userID, isOpen, isCreating, isEditing, fetchUser]);

  const handleClose = () => {
    setUserID(null);
    setError(null);
    setForm({
      enabled: true,
      username: "",
      password: "",
      changePassword: false,
      notes: "",
      permissions: {
        servers: false,
        users: false,
        news: false,
        management: false,
      },
    });
  };

  const handleSubmit = async () => {
    if (!form.username.trim()) {
      setError("Username is required");
      return;
    }

    if (isCreating && !form.password.trim()) {
      setError("Password is required when creating a new user");
      return;
    }

    if (isEditing && form.changePassword && !form.password.trim()) {
      setError("Password is required when changing password");
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const token = localStorage.getItem("token");
      const payload: {
        username: string;
        permissions: ManagementUserForm["permissions"];
        notes: string;
        password?: string;
        enabled: boolean;
      } = {
        username: form.username.trim(),
        permissions: form.permissions,
        notes: form.notes.trim(),
        enabled: form.enabled,
      };

      // Only include password if creating or changing password
      if (isCreating || (isEditing && form.changePassword)) {
        payload.password = SHA256(`kocxyz${form.password}kocxyz`).toString();
      }

      const endpoint = isCreating
        ? "/api/management/create"
        : `/api/management/${form.id}`;
      const method = isCreating ? "post" : "put";

      await axios[method](endpoint, payload, {
        headers: { Authorization: token },
      });

      onRefresh();
      handleClose();
    } catch (err: unknown) {
      const errorMessage =
        (err as { response?: { data?: { error?: string } } })?.response?.data
          ?.error || "Failed to save user";
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (
      !form.id ||
      !window.confirm("Are you sure you want to delete this management user?")
    ) {
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const token = localStorage.getItem("token");
      await axios.delete(`/api/management/${form.id}`, {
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
    (field: keyof ManagementUserForm) =>
    (event: React.ChangeEvent<HTMLInputElement>) => {
      setForm((prev) => ({
        ...prev,
        [field]: event.target.value,
      }));
    };

  const handleSwitchChange =
    (field: keyof ManagementUserForm | string) =>
    (event: React.ChangeEvent<HTMLInputElement>) => {
      if (field.startsWith("permissions.")) {
        const permissionKey = field.split(
          "."
        )[1] as keyof ManagementUserForm["permissions"];
        setForm((prev) => ({
          ...prev,
          permissions: {
            ...prev.permissions,
            [permissionKey]: event.target.checked,
          },
        }));
      } else {
        setForm((prev) => ({
          ...prev,
          [field]: event.target.checked,
        }));
      }
    };

  const getPermissionIcon = (permissionType: string) => {
    switch (permissionType) {
      case "servers":
        return <Computer fontSize="small" />;
      case "users":
        return <GroupIcon fontSize="small" />;
      case "news":
        return <Article fontSize="small" />;
      case "management":
        return <AdminPanelSettings fontSize="small" />;
      default:
        return <Security fontSize="small" />;
    }
  };

  const getPermissionLabel = (permissionType: string) => {
    switch (permissionType) {
      case "servers":
        return "Server Management";
      case "users":
        return "User Management";
      case "news":
        return "News Management";
      case "management":
        return "Admin Management";
      default:
        return permissionType;
    }
  };

  const getPermissionDescription = (permissionType: string) => {
    switch (permissionType) {
      case "servers":
        return "Create, edit, and delete game servers";
      case "users":
        return "Manage user accounts and settings";
      case "news":
        return "Create, edit, and delete news articles";
      case "management":
        return "Manage other admin accounts";
      default:
        return "";
    }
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
            {isCreating ? "Create Admin User" : "Edit Admin User"}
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

              <Stack spacing={3}>
                {/* User Icon and Basic Info */}
                <Box
                  sx={{ textAlign: "center", py: (theme) => theme.spacing(2) }}
                >
                  <Box
                    sx={{
                      width: (theme) => theme.spacing(8),
                      height: (theme) => theme.spacing(8),
                      bgcolor: "primary.main",
                      borderRadius: "50%",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      mx: "auto",
                      mb: 1,
                    }}
                  >
                    <Person sx={{ fontSize: "2rem", color: "white" }} />
                  </Box>
                  <Typography variant="h6">
                    {form.username || "New Admin User"}
                  </Typography>
                  {isEditing && (
                    <Typography variant="caption" color="text.secondary">
                      ID: {form.id}
                    </Typography>
                  )}
                </Box>

                <Divider />

                {/* Basic Information */}
                <Box>
                  <Typography variant="subtitle1" gutterBottom fontWeight={600}>
                    Basic Information
                  </Typography>

                  <Stack spacing={2} style={{ marginTop: 8 }}>
                    {/* Username */}
                    <Box>
                      <TextField
                        label="Username"
                        value={form.username}
                        onChange={handleInputChange("username")}
                        fullWidth
                        required
                        variant="outlined"
                        placeholder="Enter admin username"
                      />
                    </Box>

                    {/* Status Switches */}
                    <Box>
                      <FormControlLabel
                        control={
                          <Switch
                            checked={form.enabled}
                            onChange={handleSwitchChange("enabled")}
                            color="error"
                          />
                        }
                        label="Account Enabled"
                      />
                    </Box>

                    {/* Password Section */}
                    {isEditing && (
                      <Box>
                        <FormControlLabel
                          control={
                            <Switch
                              checked={form.changePassword}
                              onChange={handleSwitchChange("changePassword")}
                              color="primary"
                            />
                          }
                          label="Change Password"
                        />
                      </Box>
                    )}

                    {(isCreating || form.changePassword) && (
                      <TextField
                        type={showPassword ? "text" : "password"}
                        label="Password"
                        value={form.password}
                        onChange={handleInputChange("password")}
                        fullWidth
                        required={isCreating || form.changePassword}
                        variant="outlined"
                        placeholder="Enter secure password"
                        InputProps={{
                          endAdornment: (
                            <IconButton
                              onClick={() => setShowPassword(!showPassword)}
                              edge="end"
                            >
                              {showPassword ? (
                                <VisibilityOff />
                              ) : (
                                <Visibility />
                              )}
                            </IconButton>
                          ),
                        }}
                        helperText="Minimum 6 characters required"
                      />
                    )}
                  </Stack>
                </Box>

                <Divider />

                {/* Notes Section */}
                <Box>
                  <Box
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      cursor: "pointer",
                      mb: 2,
                    }}
                    onClick={() => setShowNotes(!showNotes)}
                  >
                    <Typography
                      variant="subtitle1"
                      fontWeight={600}
                      sx={{ flex: 1 }}
                    >
                      Admin Notes
                    </Typography>
                    <Typography
                      variant="caption"
                      color="text.secondary"
                      sx={{ mr: 1 }}
                    >
                      Custom comments/info
                    </Typography>
                    <IconButton size="small">
                      {showNotes ? <ExpandLess /> : <ExpandMore />}
                    </IconButton>
                  </Box>

                  <Collapse in={showNotes}>
                    <Paper variant="outlined" sx={{ p: 2 }}>
                      <TextField
                        multiline
                        rows={4}
                        label="Notes"
                        value={form.notes}
                        onChange={handleInputChange("notes")}
                        fullWidth
                        variant="outlined"
                        placeholder="Add custom notes or comments about this admin user..."
                        helperText="These notes are only visible when editing and are not shown to the admin user"
                      />
                    </Paper>
                  </Collapse>
                </Box>

                <Divider />

                {/* Permissions Section */}
                <Box>
                  <Box
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      cursor: "pointer",
                      mb: 2,
                    }}
                    onClick={() => setShowPermissions(!showPermissions)}
                  >
                    <Typography
                      variant="subtitle1"
                      fontWeight={600}
                      sx={{ flex: 1 }}
                    >
                      Permissions
                    </Typography>
                    <IconButton size="small">
                      {showPermissions ? <ExpandLess /> : <ExpandMore />}
                    </IconButton>
                  </Box>

                  <Collapse in={showPermissions}>
                    <Paper variant="outlined" sx={{ p: 2 }}>
                      <Stack spacing={2}>
                        {Object.entries(form.permissions).map(
                          ([permission, enabled]) => (
                            <Box key={permission}>
                              <FormControlLabel
                                control={
                                  <Switch
                                    checked={enabled}
                                    onChange={handleSwitchChange(
                                      `permissions.${permission}`
                                    )}
                                    color="primary"
                                  />
                                }
                                label={
                                  <Box
                                    sx={{
                                      display: "flex",
                                      alignItems: "center",
                                      gap: 1,
                                    }}
                                  >
                                    {getPermissionIcon(permission)}
                                    <Box>
                                      <Typography
                                        variant="body2"
                                        fontWeight={500}
                                      >
                                        {getPermissionLabel(permission)}
                                      </Typography>
                                      <Typography
                                        variant="caption"
                                        color="text.secondary"
                                      >
                                        {getPermissionDescription(permission)}
                                      </Typography>
                                    </Box>
                                  </Box>
                                }
                                sx={{ alignItems: "flex-start", ml: 0 }}
                              />
                            </Box>
                          )
                        )}
                      </Stack>
                    </Paper>
                  </Collapse>
                </Box>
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
                  {isEditing && (
                    <Button
                      variant="outlined"
                      color="error"
                      startIcon={<Delete />}
                      onClick={handleDelete}
                      disabled={loading}
                    >
                      Delete
                    </Button>
                  )}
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
                    {isCreating ? "Create" : "Save"}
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

export default ManagementDrawer;
