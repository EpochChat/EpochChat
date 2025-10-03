import { useState, useEffect, useCallback } from "react";
import {
  Drawer,
  Box,
  Typography,
  Button,
  IconButton,
  Divider,
  Alert,
  CircularProgress,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Checkbox,
  Chip,
  Paper,

} from "@mui/material";
import { Close, Delete, Group } from "@mui/icons-material";
import axios from "axios";
import { useUsersDrawerStore } from "../../states/Drawers/usersState";

interface ServerMembersDrawerProps {
  onRefresh: () => void;
}

interface ServerMember {
  serverID: number;
  userID: string;
  velanID: string;
  server: {
    id: number;
    name: string;
    ip: string;
    status: string | null;
    region: string | null;
  };
}

function ServerMembersDrawer({ onRefresh }: ServerMembersDrawerProps) {
  const { serverMembersUserID, setServerMembersUserID } = useUsersDrawerStore();
  const [serverMembers, setServerMembers] = useState<ServerMember[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedMembers, setSelectedMembers] = useState<Set<string>>(new Set());
  const [selectAll, setSelectAll] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const isOpen = serverMembersUserID !== null;

  const fetchServerMembers = useCallback(async (userID: string) => {
    try {
      setLoading(true);
      const token = localStorage.getItem("token");
      const response = await axios.get(`/api/users/${userID}/server-members`, {
        headers: { Authorization: token },
      });

      setServerMembers(response.data);
      setSelectedMembers(new Set());
      setSelectAll(false);
    } catch (err: unknown) {
      const errorMessage =
        (err as { response?: { data?: { error?: string } } })?.response?.data
          ?.error || "Failed to fetch server members";
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isOpen && serverMembersUserID) {
      fetchServerMembers(serverMembersUserID);
      setError(null);
    }
  }, [serverMembersUserID, isOpen, fetchServerMembers]);

  const handleClose = () => {
    setServerMembersUserID(null);
    setError(null);
    setServerMembers([]);
    setSelectedMembers(new Set());
    setSelectAll(false);
  };

  const getMemberKey = (member: ServerMember) => {
    return `${member.serverID}-${member.velanID}`;
  };

  const handleSelectMember = (member: ServerMember) => {
    const key = getMemberKey(member);
    const newSelected = new Set(selectedMembers);
    
    if (newSelected.has(key)) {
      newSelected.delete(key);
    } else {
      newSelected.add(key);
    }
    
    setSelectedMembers(newSelected);
    setSelectAll(newSelected.size === serverMembers.length);
  };

  const handleSelectAll = () => {
    if (selectAll) {
      setSelectedMembers(new Set());
      setSelectAll(false);
    } else {
      const allKeys = serverMembers.map(getMemberKey);
      setSelectedMembers(new Set(allKeys));
      setSelectAll(true);
    }
  };

  const handleDeleteSelected = async () => {
    if (selectedMembers.size === 0 || !serverMembersUserID) {
      return;
    }

    const confirmMessage = selectedMembers.size === 1 
      ? 'Are you sure you want to delete this server member connection?'
      : `Are you sure you want to delete ${selectedMembers.size} server member connections?`;

    if (!window.confirm(confirmMessage)) {
      return;
    }

    try {
      setDeleting(true);
      setError(null);

      const token = localStorage.getItem("token");
      
      // Group selected members by server and prepare for deletion
      const selectedMembersData = Array.from(selectedMembers).map(key => {
        const member = serverMembers.find(m => getMemberKey(m) === key);
        return member;
      }).filter(Boolean) as ServerMember[];

      const serverIDs = selectedMembersData.map(m => m.serverID.toString());
      const velanIDs = selectedMembersData.map(m => m.velanID);

      await axios.delete(`/api/users/${serverMembersUserID}/server-members`, {
        headers: { Authorization: token },
        data: { serverIDs, velanIDs }
      });

      // Refresh the server members list
      await fetchServerMembers(serverMembersUserID);
      onRefresh(); // Refresh the main users list to update counts
    } catch (err: unknown) {
      const errorMessage =
        (err as { response?: { data?: { error?: string } } })?.response?.data
          ?.error || "Failed to delete server members";
      setError(errorMessage);
    } finally {
      setDeleting(false);
    }
  };

  const getStatusColor = (status: string | null) => {
    switch (status?.toLowerCase()) {
      case 'online': return 'success';
      case 'offline': return 'error';
      case 'starting': return 'warning';
      default: return 'default';
    }
  };

  return (
    <Drawer
      anchor="right"
      open={isOpen}
      onClose={handleClose}
      PaperProps={{
        sx: {
          width: { xs: "100%", sm: 800 },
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
          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            <Group />
            <Typography variant="h6" fontWeight={600}>
              Server Member Connections
            </Typography>
          </Box>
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

              {serverMembers.length === 0 ? (
                <Box
                  sx={{
                    textAlign: "center",
                    py: (theme) => theme.spacing(4),
                  }}
                >
                  <Typography color="text.secondary">
                    No server member connections found
                  </Typography>
                </Box>
              ) : (
                <>
                  {/* Selection Controls */}
                  <Box
                    sx={{
                      mb: (theme) => theme.spacing(2),
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "flex-end",
                      minHeight: (theme) => theme.spacing(5), // Maintain consistent height
                    }}
                  >
                    <Button
                      variant="outlined"
                      color="error"
                      startIcon={<Delete />}
                      onClick={handleDeleteSelected}
                      disabled={deleting || selectedMembers.size === 0}
                      size="small"
                      sx={{
                        opacity: selectedMembers.size > 0 ? 1 : 0,
                        transition: 'opacity 0.3s ease-in-out, transform 0.2s ease-in-out',
                        transform: selectedMembers.size > 0 ? 'translateY(0)' : 'translateY(-2px)',
                        pointerEvents: selectedMembers.size > 0 ? 'auto' : 'none',
                      }}
                    >
                      Delete Selected ({selectedMembers.size})
                    </Button>
                  </Box>

                  {/* Table */}
                  <Paper sx={{ overflow: "hidden" }}>
                    <TableContainer>
                      <Table>
                        <TableHead>
                          <TableRow>
                            <TableCell padding="checkbox">
                              <Checkbox
                                checked={selectAll}
                                indeterminate={selectedMembers.size > 0 && !selectAll}
                                onChange={handleSelectAll}
                              />
                            </TableCell>
                            <TableCell sx={{ fontWeight: 'fontWeightBold' }}>Server</TableCell>
                            <TableCell sx={{ fontWeight: 'fontWeightBold' }}>Status</TableCell>
                            <TableCell sx={{ fontWeight: 'fontWeightBold' }}>Region</TableCell>
                            <TableCell sx={{ fontWeight: 'fontWeightBold' }}>IP Address</TableCell>
                            <TableCell sx={{ fontWeight: 'fontWeightBold' }}>Velan ID</TableCell>
                          </TableRow>
                        </TableHead>
                        <TableBody>
                          {serverMembers.map((member) => {
                            const memberKey = getMemberKey(member);
                            const isSelected = selectedMembers.has(memberKey);
                            
                            return (
                              <TableRow
                                key={memberKey}
                                hover
                                selected={isSelected}
                                sx={{ cursor: "pointer" }}
                                onClick={() => handleSelectMember(member)}
                              >
                                <TableCell padding="checkbox">
                                  <Checkbox checked={isSelected} />
                                </TableCell>
                                <TableCell>
                                  <Typography variant="subtitle2" fontWeight="fontWeightMedium">
                                    {member.server.name}
                                  </Typography>
                                  <Typography variant="caption" color="text.secondary">
                                    ID: {member.server.id}
                                  </Typography>
                                </TableCell>
                                <TableCell>
                                  <Chip
                                    label={member.server.status || 'Unknown'}
                                    size="small"
                                    color={getStatusColor(member.server.status) as 'default' | 'success' | 'error' | 'warning'}
                                    variant="outlined"
                                  />
                                </TableCell>
                                <TableCell>
                                  <Typography variant="body2">
                                    {member.server.region || 'N/A'}
                                  </Typography>
                                </TableCell>
                                <TableCell>
                                  <Typography variant="body2" fontFamily="monospace">
                                    {member.server.ip}
                                  </Typography>
                                </TableCell>
                                <TableCell>
                                  <Chip
                                    label={member.velanID}
                                    size="small"
                                    variant="outlined"
                                  />
                                </TableCell>
                              </TableRow>
                            );
                          })}
                        </TableBody>
                      </Table>
                    </TableContainer>
                  </Paper>
                </>
              )}
            </Box>
          )}
        </Box>

        {/* Footer */}
        {!loading && serverMembers.length > 0 && (
          <>
            <Divider />
            <Box sx={{ p: (theme) => theme.spacing(2) }}>
              <Stack direction="row" spacing={2} justifyContent="space-between" alignItems="center">
                <Typography variant="body2" color="text.secondary">
                  {serverMembers.length} server connection{serverMembers.length !== 1 ? 's' : ''} found
                </Typography>
                
                <Button
                  variant="outlined"
                  onClick={handleClose}
                  disabled={deleting}
                >
                  Close
                </Button>
              </Stack>
            </Box>
          </>
        )}
      </Box>
    </Drawer>
  );
}

export default ServerMembersDrawer;
