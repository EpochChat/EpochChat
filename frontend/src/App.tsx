import "./App.css";
import { Route, Routes } from "react-router-dom";
import { useAuthStore } from "./states/authState";
import { useEffect, useState } from "react";
import axios from "axios";
import { Box, CircularProgress } from "@mui/material";
import Login from "./pages/Login";
import Sidebar from "./components/Sidebar";
import { Base64 } from "js-base64";

function App() {
  const { user, setUser } = useAuthStore();

  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    if (!localStorage.getItem("userStore")) return setLoaded(true);

    const userStore = JSON.parse(Base64.decode(localStorage.getItem("userStore") || "e30=")) as EpochChat.Frontend.UserStore;

    if (!userStore.token) return setLoaded(true);

    axios
      .get(`${userStore.origin}/api/auth/me`, {
        headers: {
          Authorization: userStore.token,
        },
      })
      .then((res) => {
        if (res.status === 200) {
          setUser(res.data);
        }
      })
      .finally(() => {
        setLoaded(true);
      });
  }, []);

  if (!loaded)
    return (
      <Box
        sx={{
          width: "100%",
          height: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <CircularProgress />
      </Box>
    );

  if (user) return <AppLoggedIn />;

  return <Login />;
}

function AppLoggedIn() {
  return (
    <Box
      sx={{
        width: "100%",
        height: "100vh",
        display: "flex",
        flexDirection: "row",
        alignItems: "flex-start",
        justifyContent: "flex-start",
      }}
    >
      <Sidebar open={true} />
      <Box
        sx={{
          flexGrow: 1,
          height: "100%",
          background: (theme) => theme.palette.background.default,
          padding: 3,
          overflowY: "auto",
        }}
      >
        <Routes></Routes>
      </Box>
    </Box>
  );
}

export default App;
