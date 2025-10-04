import React, { useState } from "react";
import {
  Box,
  Typography,
  List,
  ListItem,
  ListItemButton,
  ListItemAvatar,
  ListItemText,
  Avatar,
  TextField,
  InputAdornment,
  IconButton,
  Badge,
} from "@mui/material";
import { useTheme } from "@mui/material/styles";
import SearchIcon from "@mui/icons-material/Search";
import PersonAddIcon from "@mui/icons-material/PersonAdd";
import UserPanel from "./UserPanel";

const PrivateSection: React.FC = () => {
  const theme = useTheme();
  const [searchQuery, setSearchQuery] = useState("");

  // Mock DM data - replace with actual data from your store
  const directMessages = [
    {
      id: 1,
      name: "Alice Johnson",
      avatar: "AJ",
      unread: 2,
    },
    {
      id: 2,
      name: "Bob Smith",
      avatar: "BS",
      unread: 0,
    },
    {
      id: 3,
      name: "Carol Williams",
      avatar: "CW",
      unread: 1,
    },
  ];

  const filteredDMs = directMessages.filter((dm) =>
    dm.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <Box sx={{ height: "100%", display: "flex", flexDirection: "column" }}>
      {/* Header */}
      <Box
        sx={{
          p: 2,
          borderBottom: `1px solid ${theme.palette.divider}`,
          backgroundColor: theme.palette.background.paper,
        }}
      >
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            mb: 2,
          }}
        >
          <Typography variant="h6" sx={{ fontWeight: 600 }}>
            Direct Messages
          </Typography>
          <IconButton size="small">
            <PersonAddIcon />
          </IconButton>
        </Box>

        {/* Search Bar */}
        <TextField
          fullWidth
          size="small"
          placeholder="Find or start a conversation"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon sx={{ color: theme.palette.text.secondary }} />
              </InputAdornment>
            ),
          }}
          sx={{
            "& .MuiOutlinedInput-root": {
              backgroundColor: theme.palette.action.hover,
              "& fieldset": {
                border: "none",
              },
            },
          }}
        />
      </Box>

      {/* DM List */}
      <Box sx={{ flex: 1, overflow: "auto" }}>
        <List sx={{ py: 0 }}>
          {filteredDMs.map((dm) => (
            <ListItem key={dm.id} disablePadding>
              <ListItemButton
                sx={{
                  px: 2,
                  py: 2,
                  "&:hover": {
                    backgroundColor: theme.palette.action.hover,
                  },
                }}
              >
                <ListItemAvatar sx={{ minWidth: "56px" }}>
                  <Avatar
                    sx={{
                      width: 40,
                      height: 40,
                      backgroundColor: theme.palette.primary.main,
                    }}
                  >
                    {dm.avatar}
                  </Avatar>
                </ListItemAvatar>
                <ListItemText
                  primary={
                    <Box
                      sx={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                      }}
                    >
                      <Typography
                        variant="body1"
                        sx={{
                          fontWeight: dm.unread > 0 ? 600 : 400,
                          color: theme.palette.text.primary,
                        }}
                      >
                        {dm.name}
                      </Typography>
                      {dm.unread > 0 && (
                        <Badge
                          badgeContent={dm.unread}
                          color="error"
                          sx={{
                            "& .MuiBadge-badge": {
                              fontSize: "0.75rem",
                              height: "18px",
                              minWidth: "18px",
                            },
                          }}
                        />
                      )}
                    </Box>
                  }
                />
              </ListItemButton>
            </ListItem>
          ))}
        </List>
      </Box>

      {/* User Panel */}
      <UserPanel />
    </Box>
  );
};

export default PrivateSection;
