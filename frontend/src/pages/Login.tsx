import {
  Alert,
  Box,
  Collapse,
  TextField,
  Typography,
  Paper,
  Stack,
  Button,
  IconButton,
  InputAdornment,
  Autocomplete,
  Container,
  alpha,
  useTheme,
} from "@mui/material";
import { useEffect, useState } from "react";
import ButtonWithLoad from "../components/ButtonWithLoad";
import axios from "axios";
import { SHA256 } from "crypto-js";
import { useAuthStore } from "../states/authState";
import {
  Visibility,
  VisibilityOff,
  ChatBubble,
  Person,
  Lock,
} from "@mui/icons-material";
import { Base64 } from "js-base64";

function Login() {
  const theme = useTheme();
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [isSignup, setIsSignup] = useState<boolean>(false);

  // Login state
  const [username, setUsername] = useState<string>("");
  const [password, setPassword] = useState<string>("");

  // Signup state
  const [signupUsername, setSignupUsername] = useState<string>("");
  const [signupServer, setSignupServer] = useState<string>("");
  const [signupPassword, setSignupPassword] = useState<string>("");
  const [confirmPassword, setConfirmPassword] = useState<string>("");

  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [showConfirmPassword, setShowConfirmPassword] =
    useState<boolean>(false);

  // Popular servers for the dropdown
  const popularServers: string[] = [];

  useEffect(() => {
    setError(null);
  }, [
    username,
    password,
    signupUsername,
    signupServer,
    signupPassword,
    confirmPassword,
  ]);

  const validateUsername = (user: string, server: string) => {
    const usernameRegex = /^[a-zA-Z0-9]{3,32}$/;
    return usernameRegex.test(user) && server.length > 0;
  };

  const handleLogin = async () => {
    if (!username || !password) {
      setError("Please fill in all fields");
      return;
    }

    const parts = username.trim().toLocaleLowerCase().split("@");

    const user: string = parts[0];
    let server: string;

    const usernameRegex = /^[a-zA-Z0-9]{3,32}$/;

    if (!usernameRegex.test(user)) {
      setError("Invalid username");
      return;
    }

    if (parts.length === 1) server = document.location.hostname;
    else {
      const ServerPart = parts[1];

      // test if ServerPart is a valid domain (not ip and no special chars)
      const serverRegex = /^(?!:\/\/)([a-zA-Z0-9-]+\.)+[a-zA-Z]{2,}$/;
      if (!serverRegex.test(ServerPart)) {
        setError("Invalid server");
        return;
      }

      server = ServerPart;
    }

    setLoading(true);

    const hey = await axios.get(`https://${server}/api/hey`).catch(() => {
      setError("Unable to connect to server");
      setLoading(false);
    });

    if (!hey) return;

    if (hey.status !== 200 || !hey.data["Node-Id"]) {
      setError("Server is not running EpochChat");
      setLoading(false);
      return;
    }

    axios
      .post(`https://${server}/api/auth/login`, {
        Username: user,
        Password: SHA256(`epoch++${password}++epoch`).toString(),
        Device: {
          Name: "EpochChat Web",
          Type: "Web",
        },
      })
      .then((res) => {
        if (res.status === 200) {
          const data = res.data as EpochChat.Auth.AuthResult;
          const encodedString = Base64.encode(
            JSON.stringify({
              token: data.Token.Token,
              origin: `https://${server}`,
            })
          );
          localStorage.setItem("userStore", encodedString);
          useAuthStore.getState().setUser(data);
        }
      })
      .catch((err) => {
        if (err.response) {
          setError(err.response.data.error);
        } else {
          setError("An error occurred");
        }
        setLoading(false);
      });
  };

  const handleSignup = async () => {
    if (
      !signupUsername ||
      !signupServer ||
      !signupPassword ||
      !confirmPassword
    ) {
      setError("Please fill in all fields");
      return;
    }

    if (!validateUsername(signupUsername, signupServer)) {
      setError("Username must be 3-32 alphanumeric characters");
      return;
    }

    if (signupPassword !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    setLoading(true);

    const usernameRegex = /^[a-zA-Z0-9]{3,32}$/;

    if (!usernameRegex.test(signupUsername)) {
      setError("Invalid username");
      return;
    }

    // test if ServerPart is a valid domain (not ip and no special chars)
    const serverRegex = /^(?!:\/\/)([a-zA-Z0-9-]+\.)+[a-zA-Z]{2,}$/;
    if (!serverRegex.test(signupServer)) {
      setError("Invalid server");
      return;
    }

    const hey = await axios.get(`https://${signupServer}/api/hey`).catch(() => {
      setError("Unable to connect to server");
      setLoading(false);
    });

    if (!hey) return;

    if (hey.status !== 200 || !hey.data["Node-Id"]) {
      setError("Server is not running EpochChat");
      setLoading(false);
      return;
    }

    if (hey.data["Auth-AllowSignUp"] !== "true") {
      setError("Signups are disabled on this server");
      setLoading(false);
      return;
    }

    axios
      .post(`https://${signupServer}/api/auth/signup`, {
        Username: signupUsername,
        Password: SHA256(`epoch++${signupPassword}++epoch`).toString(),
        Device: {
          Name: "EpochChat Web",
          Type: "Web",
        },
      })
      .then((res) => {
        if (res.status === 200) {
          const data = res.data as EpochChat.Auth.AuthResult;
          const encodedString = Base64.encode(
            JSON.stringify({
              token: data.Token.Token,
              origin: `https://${signupServer}`,
            })
          );
          localStorage.setItem("userStore", encodedString);
          useAuthStore.getState().setUser(data);
        }
      })
      .catch((err) => {
        if (err.response) {
          setError(err.response.data.error);
        } else {
          setError("An error occurred");
        }
        setLoading(false);
      });
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      if (isSignup) {
        handleSignup();
      } else {
        handleLogin();
      }
    }
  };

  const toggleMode = () => {
    setIsSignup(!isSignup);
    setError(null);
    setLoading(false);
  };

  return (
    <Box
      sx={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: theme.palette.background.default,
      }}
    >
      <Container maxWidth={
        isSignup ? "md" : "sm"
      } sx={{
        transition: "all 0.3s ease",
      }}>
        <Paper
          elevation={3}
          sx={{
            p: 4,
            borderRadius: 2,
            backgroundColor: theme.palette.background.paper,
            border: `1px solid ${theme.palette.divider}`,
            transition: "all 0.3s ease",
            "&:hover": {
              elevation: 6,
              boxShadow: theme.shadows[6],
            },
          }}
        >
          <Stack spacing={3} alignItems="center">
            {/* Logo/Icon */}
            <Box
              sx={{
                width: 60,
                height: 60,
                borderRadius: "50%",
                backgroundColor: theme.palette.primary.main,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                mb: 1,
                transition: "transform 0.2s ease",
                "&:hover": {
                  transform: "scale(1.05)",
                },
              }}
            >
              <ChatBubble
                sx={{ fontSize: 30, color: theme.palette.primary.contrastText }}
              />
            </Box>

            {/* Title */}
            <Box textAlign="center">
              <Typography
                variant="h4"
                fontWeight="bold"
                gutterBottom
                color="primary"
                sx={{
                  transition: "color 0.3s ease",
                }}
              >
                EpochChat
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {isSignup ? "Create your account" : "Welcome back"}
              </Typography>
            </Box>

            {/* Error Alert */}
            <Collapse in={!!error} sx={{ width: "100%" }}>
              <Alert severity="error">{error}</Alert>
            </Collapse>

            {/* Forms */}
            <Stack spacing={2.5} sx={{ width: "100%" }}>
              {isSignup ? (
                // Signup Form
                <>
                  <Box sx={{ display: "flex", gap: 1 }}>
                    <TextField
                      fullWidth
                      label="Username"
                      value={signupUsername}
                      onChange={(e) => {
                        const value = e.target.value.replace(
                          /[^a-zA-Z0-9]/g,
                          ""
                        );
                        if (value.length <= 32) {
                          setSignupUsername(value);
                        }
                      }}
                      onKeyPress={handleKeyPress}
                      placeholder="username"
                      InputProps={{
                        startAdornment: (
                          <InputAdornment position="start">
                            <Person color="action" />
                          </InputAdornment>
                        ),
                      }}
                      helperText={`${signupUsername.length}/32 characters`}
                      sx={{
                        flex: 1,
                        "& .MuiOutlinedInput-root": {
                          transition: "border-color 0.2s ease",
                          "&:hover fieldset": {
                            borderColor: theme.palette.primary.main,
                          },
                          "&.Mui-focused fieldset": {
                            borderColor: theme.palette.primary.main,
                          },
                        },
                      }}
                    />
                    <Autocomplete
                      freeSolo
                      options={popularServers}
                      value={signupServer}
                      onInputChange={(_, newValue) => setSignupServer(newValue)}
                      sx={{ flex: 1 }}
                      renderInput={(params) => (
                        <TextField
                          {...params}
                          label="Server"
                          placeholder="epoch.chat"
                          onKeyPress={handleKeyPress}
                          InputProps={{
                            ...params.InputProps,
                            startAdornment: (
                              <InputAdornment position="start">
                                <Typography color="text.secondary">
                                  @
                                </Typography>
                              </InputAdornment>
                            ),
                          }}
                          sx={{
                            "& .MuiOutlinedInput-root": {
                              transition: "border-color 0.2s ease",
                              "&:hover fieldset": {
                                borderColor: theme.palette.primary.main,
                              },
                              "&.Mui-focused fieldset": {
                                borderColor: theme.palette.primary.main,
                              },
                            },
                          }}
                        />
                      )}
                    />
                  </Box>

                  <TextField
                    fullWidth
                    label="Password"
                    placeholder="Minimum 8 characters"
                    type={showPassword ? "text" : "password"}
                    value={signupPassword}
                    onChange={(e) => setSignupPassword(e.target.value)}
                    onKeyPress={handleKeyPress}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <Lock color="action" />
                        </InputAdornment>
                      ),
                      endAdornment: (
                        <InputAdornment position="end">
                          <IconButton
                            onClick={() => setShowPassword(!showPassword)}
                            edge="end"
                            size="small"
                            sx={{
                              transition: "color 0.2s ease",
                              "&:hover": {
                                color: theme.palette.primary.main,
                              },
                            }}
                          >
                            {showPassword ? <VisibilityOff /> : <Visibility />}
                          </IconButton>
                        </InputAdornment>
                      ),
                    }}
                    sx={{
                      "& .MuiOutlinedInput-root": {
                        transition: "border-color 0.2s ease",
                        "&:hover fieldset": {
                          borderColor: theme.palette.primary.main,
                        },
                        "&.Mui-focused fieldset": {
                          borderColor: theme.palette.primary.main,
                        },
                      },
                    }}
                  />

                  <TextField
                    fullWidth
                    label="Confirm Password"
                    placeholder="Minimum 8 characters"
                    type={showConfirmPassword ? "text" : "password"}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    onKeyPress={handleKeyPress}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <Lock color="action" />
                        </InputAdornment>
                      ),
                      endAdornment: (
                        <InputAdornment position="end">
                          <IconButton
                            onClick={() =>
                              setShowConfirmPassword(!showConfirmPassword)
                            }
                            edge="end"
                            size="small"
                            sx={{
                              transition: "color 0.2s ease",
                              "&:hover": {
                                color: theme.palette.primary.main,
                              },
                            }}
                          >
                            {showConfirmPassword ? (
                              <VisibilityOff />
                            ) : (
                              <Visibility />
                            )}
                          </IconButton>
                        </InputAdornment>
                      ),
                    }}
                    sx={{
                      "& .MuiOutlinedInput-root": {
                        transition: "border-color 0.2s ease",
                        "&:hover fieldset": {
                          borderColor: theme.palette.primary.main,
                        },
                        "&.Mui-focused fieldset": {
                          borderColor: theme.palette.primary.main,
                        },
                      },
                    }}
                  />
                </>
              ) : (
                // Login Form
                <>
                  <TextField
                    fullWidth
                    label="Username"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    onKeyPress={handleKeyPress}
                    placeholder="username@server"
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <Person color="action" />
                        </InputAdornment>
                      ),
                    }}
                    sx={{
                      "& .MuiOutlinedInput-root": {
                        transition: "border-color 0.2s ease",
                        "&:hover fieldset": {
                          borderColor: theme.palette.primary.main,
                        },
                        "&.Mui-focused fieldset": {
                          borderColor: theme.palette.primary.main,
                        },
                      },
                    }}
                  />

                  <TextField
                    fullWidth
                    label="Password"
                    placeholder="Password"
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    onKeyPress={handleKeyPress}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <Lock color="action" />
                        </InputAdornment>
                      ),
                      endAdornment: (
                        <InputAdornment position="end">
                          <IconButton
                            onClick={() => setShowPassword(!showPassword)}
                            edge="end"
                            size="small"
                            sx={{
                              transition: "color 0.2s ease",
                              "&:hover": {
                                color: theme.palette.primary.main,
                              },
                            }}
                          >
                            {showPassword ? <VisibilityOff /> : <Visibility />}
                          </IconButton>
                        </InputAdornment>
                      ),
                    }}
                    sx={{
                      "& .MuiOutlinedInput-root": {
                        transition: "border-color 0.2s ease",
                        "&:hover fieldset": {
                          borderColor: theme.palette.primary.main,
                        },
                        "&.Mui-focused fieldset": {
                          borderColor: theme.palette.primary.main,
                        },
                      },
                    }}
                  />
                </>
              )}

              {/* Action Button */}
              <ButtonWithLoad
                fullWidth
                variant="contained"
                size="large"
                onClick={isSignup ? handleSignup : handleLogin}
                loading={loading}
                buttonText={isSignup ? "Sign Up" : "Sign In"}
                loadingText={isSignup ? "Creating account..." : "Signing in..."}
                sx={{
                  py: 1.5,
                  textTransform: "none",
                  fontSize: "1rem",
                  fontWeight: 600,
                  backgroundColor: theme.palette.primary.main,
                  color: theme.palette.primary.contrastText,
                  transition: "all 0.3s ease",
                  "&:hover": {
                    backgroundColor: theme.palette.primary.dark,
                    transform: "translateY(-1px)",
                    boxShadow: theme.shadows[4],
                  },
                  "&:active": {
                    transform: "translateY(0)",
                  },
                }}
              />

              {/* Toggle Mode */}
              <Box sx={{ textAlign: "center", pt: 1 }}>
                <Typography
                  variant="body2"
                  color="text.secondary"
                  display="inline"
                >
                  {isSignup
                    ? "Already have an account?"
                    : "Don't have an account?"}{" "}
                </Typography>
                <Button
                  onClick={toggleMode}
                  sx={{
                    textTransform: "none",
                    fontWeight: 600,
                    color: theme.palette.primary.main,
                    transition: "color 0.2s ease",
                    "&:hover": {
                      backgroundColor: alpha(theme.palette.primary.main, 0.04),
                      color: theme.palette.primary.dark,
                    },
                  }}
                >
                  {isSignup ? "Sign In" : "Sign Up"}
                </Button>
              </Box>
            </Stack>
          </Stack>
        </Paper>
      </Container>
    </Box>
  );
}

export default Login;
