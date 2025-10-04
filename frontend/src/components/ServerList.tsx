import React from "react";
import {
  Box,
  Avatar,
  Tooltip,
  IconButton,
  Divider,
} from "@mui/material";
import { useTheme } from "@mui/material/styles";
import HomeIcon from "@mui/icons-material/Home";
import AddIcon from "@mui/icons-material/Add";
import ExploreIcon from "@mui/icons-material/Explore";

const ServerList: React.FC = () => {
  const theme = useTheme();

  // Mock server data - replace with actual data from your store
  const servers = [
    { id: 1, name: "Server 1", avatar: "S1", color: theme.palette.primary.main },
    { id: 2, name: "Server 2", avatar: "S2", color: theme.palette.secondary.main },
    { id: 3, name: "Gaming Server", avatar: "GS", color: theme.palette.error.main },
  ];

  return (
    <Box sx={{ width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
      {/* Home/Direct Messages Button */}
      <Tooltip title="Direct Messages" placement="right">
        <IconButton
          sx={{
            mb: 2,
            width: 48,
            height: 48,
            backgroundColor: theme.palette.primary.main,
            '&:hover': {
              backgroundColor: theme.palette.primary.dark,
              borderRadius: '16px',
            },
            borderRadius: '50%',
            transition: theme.transitions.create(['border-radius', 'background-color'], {
              duration: theme.transitions.duration.shorter,
            }),
          }}
        >
          <HomeIcon sx={{ color: theme.palette.primary.contrastText }} />
        </IconButton>
      </Tooltip>

      <Divider sx={{ width: '32px', mb: 2, backgroundColor: theme.palette.divider }} />

      {/* Server List */}
      {servers.map((server) => (
        <Tooltip key={server.id} title={server.name} placement="right">
          <Avatar
            sx={{
              mb: 2,
              width: 48,
              height: 48,
              backgroundColor: server.color,
              cursor: 'pointer',
              '&:hover': {
                borderRadius: '16px',
              },
              borderRadius: '50%',
              transition: theme.transitions.create('border-radius', {
                duration: theme.transitions.duration.shorter,
              }),
            }}
          >
            {server.avatar}
          </Avatar>
        </Tooltip>
      ))}

      {/* Add Server Button */}
      <Tooltip title="Add a Server" placement="right">
        <IconButton
          sx={{
            mb: 2,
            width: 48,
            height: 48,
            backgroundColor: theme.palette.background.paper,
            border: `2px dashed ${theme.palette.divider}`,
            '&:hover': {
              backgroundColor: theme.palette.action.hover,
              borderRadius: '16px',
              borderColor: theme.palette.primary.main,
            },
            borderRadius: '50%',
            transition: theme.transitions.create(['border-radius', 'background-color', 'border-color'], {
              duration: theme.transitions.duration.shorter,
            }),
          }}
        >
          <AddIcon sx={{ color: theme.palette.text.secondary }} />
        </IconButton>
      </Tooltip>

      {/* Discover Server Button */}
      <Tooltip title="Explore Public Servers" placement="right">
        <IconButton
          sx={{
            width: 48,
            height: 48,
            backgroundColor: theme.palette.success.main,
            '&:hover': {
              backgroundColor: theme.palette.success.dark,
              borderRadius: '16px',
            },
            borderRadius: '50%',
            transition: theme.transitions.create(['border-radius', 'background-color'], {
              duration: theme.transitions.duration.shorter,
            }),
          }}
        >
          <ExploreIcon sx={{ color: theme.palette.success.contrastText }} />
        </IconButton>
      </Tooltip>
    </Box>
  );
};

export default ServerList;