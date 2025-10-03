import {
  Alert,
  Box,
  Collapse,
  TextField,
  Typography,
  Paper,
  Stack,
} from "@mui/material";
import { useEffect, useState } from "react";
import ButtonWithLoad from "../components/ButtonWithLoad";
import axios from "axios";
import { SHA256 } from "crypto-js";
import { useAuthStore } from "../states/authState";

function Login() {
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(false);

  const [username, setUsername] = useState<string>("");
  const [password, setPassword] = useState<string>("");

  useEffect(() => {
    setError(null);
  }, [username, password]);

  const handleLogin = () => {
    if (!username || !password) return;

    setLoading(true);

    axios.post(`/api/auth/login`, {
        username,
        password: SHA256(`epoch++${password}++epoch`).toString()
    }).then(res => {
        if(res.status === 200) {
            localStorage.setItem('token', res.data.token);
            useAuthStore.getState().setUser(res.data);
        }
    }).catch(err => {
        if(err.response) {
            setError(err.response.data.error);
        } else {
            setError('An error occurred');
        }
        setLoading(false);
    })
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleLogin();
    }
  };

  return (
    <Box
      sx={{
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        height: "100vh",
        background: "rgba(18, 18, 18, 0.95)",
        padding: 2,
      }}
    >
      <Paper
        elevation={3}
        sx={{
          width: { xs: "90%", sm: "400px" },
          padding: 4,
          background: "rgba(30, 30, 30, 0.95)",
          backdropFilter: "blur(10px)",
          border: "1px solid rgba(255, 255, 255, 0.1)",
        }}
        onKeyPress={handleKeyPress}
        tabIndex={0}
      >
        <Stack spacing={3} alignItems="center">
          {/* Logo */}
          <Box
            component="img"
            src="https://kocity.xyz/img/icon.png"
            alt="KocXyz Logo"
            sx={{
              width: 80,
              height: 80,
              borderRadius: 2,
              objectFit: "cover",
            }}
          />

          {/* Title */}
          <Typography
            variant="h4"
            component="h1"
            sx={{
              color: "text.primary",
              fontWeight: 600,
              textAlign: "center",
              letterSpacing: "-0.02em",
            }}
          >
            KocityXYZ Management
          </Typography>

          {/* Error Alert */}
          <Collapse in={Boolean(error)} sx={{ width: "100%" }}>
            <Alert 
              severity="error" 
              sx={{ 
                borderRadius: 2,
                backgroundColor: "rgba(207, 102, 121, 0.1)",
                border: "1px solid rgba(207, 102, 121, 0.3)",
              }}
            >
              {error}
            </Alert>
          </Collapse>

          {/* Form Fields */}
          <Stack spacing={2.5} sx={{ width: "100%" }}>
            <TextField
              label="Username"
              variant="outlined"
              fullWidth
              value={username}
              disabled={loading}
              onChange={(e) => setUsername(e.target.value)}
              onKeyDown={handleKeyPress}
              sx={{
                "& .MuiOutlinedInput-root": {
                  transition: "all 0.2s ease-in-out",
                  "&:hover": {
                    transform: "translateY(-1px)",
                  },
                  "&.Mui-focused": {
                    transform: "translateY(-1px)",
                  },
                },
              }}
            />

            <TextField
              label="Password"
              type="password"
              variant="outlined"
              fullWidth
              value={password}
              disabled={loading}
              onChange={(e) => setPassword(e.target.value)}
              onKeyDown={handleKeyPress}
              sx={{
                "& .MuiOutlinedInput-root": {
                  transition: "all 0.2s ease-in-out",
                  "&:hover": {
                    transform: "translateY(-1px)",
                  },
                  "&.Mui-focused": {
                    transform: "translateY(-1px)",
                  },
                },
              }}
            />

            <ButtonWithLoad
              loading={loading}
              onClick={handleLogin}
              buttonText="Login"
              loadingText="Logging in..."
              disabled={!username || !password || loading}
              sx={{
                padding: "12px 24px",
                fontSize: "1rem",
                fontWeight: 600,
                textTransform: "none",
                background: "linear-gradient(45deg, #a0a0a0 30%, #c0c0c0 90%)",
                transition: "all 0.2s ease-in-out",
                "&:hover": {
                  transform: "translateY(-2px)",
                  boxShadow: "0 6px 20px rgba(160, 160, 160, 0.25)",
                  background: "linear-gradient(45deg, #b0b0b0 30%, #d0d0d0 90%)",
                },
                "&:active": {
                  transform: "translateY(0px)",
                },
                "&.Mui-disabled": {
                  background: "rgba(160, 160, 160, 0.3)",
                  color: "rgba(255, 255, 255, 0.5)",
                },
              }}
            />
          </Stack>
        </Stack>
      </Paper>
    </Box>
  );
}

export default Login;