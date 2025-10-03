import { useState, useEffect, useCallback } from 'react';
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
  MenuItem
} from '@mui/material';
import { Close, Save, Delete, Computer } from '@mui/icons-material';
import axios from 'axios';
import { useServersDrawerStore } from '../../states/Drawers/serversState';

interface ServersDrawerProps {
  onRefresh: () => void;
}

interface ServerForm {
  id: number;
  status: string;
  name: string;
  ip: string;
  region: string;
  maxplayers: number;
  owner: string;
}

const regionOptions = [
  { value: '', label: 'Not specified' },
  { value: 'NA', label: 'North America' },
  { value: 'SA', label: 'South America' },
  { value: 'EU', label: 'Europe' },
  { value: 'AS', label: 'Asia' },
  { value: 'OC', label: 'Oceania' },
  { value: 'AF', label: 'Africa' },
  { value: 'ME', label: 'Middle East' }
];

function ServersDrawer({ onRefresh }: ServersDrawerProps) {
  const { serverID, setServerID } = useServersDrawerStore();
  const [form, setForm] = useState<ServerForm>({
    id: 0,
    status: 'offline',
    name: '',
    ip: '',
    region: '',
    maxplayers: 0,
    owner: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isOpen = serverID !== null;
  const isCreating = serverID === -1;
  const isEditing = serverID !== null && serverID !== -1;

  const fetchServer = useCallback(async (id: number) => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const response = await axios.get(`/api/servers/${id}`, {
        headers: { Authorization: token }
      });
      
      const server = response.data;
      setForm({
        id: server.id,
        status: server.status || '',
        name: server.name,
        ip: server.ip,
        region: server.region || '',
        maxplayers: server.maxplayers || 0,
        owner: server.owner || ''
      });
    } catch (err: unknown) {
      const errorMessage = (err as { response?: { data?: { error?: string } } })?.response?.data?.error || 'Failed to fetch server';
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isOpen) {
      if (isCreating) {
        setForm({
          id: 1, // Default ID, user can change it
          status: '',
          name: '',
          ip: '',
          region: '',
          maxplayers: 0,
          owner: ''
        });
      } else if (isEditing) {
        fetchServer(serverID);
      }
      setError(null);
    }
  }, [serverID, isOpen, isCreating, isEditing, fetchServer]);

  const handleClose = () => {
    setServerID(null);
    setError(null);
    setForm({
      id: 0,
      status: '',
      name: '',
      ip: '',
      region: '',
      maxplayers: 0,
      owner: ''
    });
  };

  const handleSubmit = async () => {
    if (!form.name.trim() || !form.ip.trim() || !form.id || form.id <= 0) {
      setError('Server ID, name and IP address are required. ID must be a positive number.');
      return;
    }

    try {
      setLoading(true);
      setError(null);
      
      const token = localStorage.getItem('token');
      const payload = {
        id: form.id,
        status: form.status || null,
        name: form.name.trim(),
        ip: form.ip.trim(),
        region: form.region || null,
        maxplayers: form.maxplayers || null,
        owner: form.owner.trim() || null
      };

      await axios.post('/api/servers/upsert', payload, {
        headers: { Authorization: token }
      });

      onRefresh();
      handleClose();
    } catch (err: unknown) {
      const errorMessage = (err as { response?: { data?: { error?: string } } })?.response?.data?.error || 'Failed to save server';
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!form.id || !window.confirm('Are you sure you want to delete this server?')) {
      return;
    }

    try {
      setLoading(true);
      setError(null);
      
      const token = localStorage.getItem('token');
      await axios.delete(`/api/servers/${form.id}`, {
        headers: { Authorization: token }
      });

      onRefresh();
      handleClose();
    } catch (err: unknown) {
      const errorMessage = (err as { response?: { data?: { error?: string } } })?.response?.data?.error || 'Failed to delete server';
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (field: keyof ServerForm) => (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const value = event.target.type === 'number' ? parseInt(event.target.value) || 0 : event.target.value;
    setForm(prev => ({
      ...prev,
      [field]: value
    }));
  };

  return (
    <Drawer
      anchor="right"
      open={isOpen}
      onClose={handleClose}
      PaperProps={{
        sx: {
          width: { xs: '100%', sm: 600 }
        }
      }}
    >
      <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
        {/* Header */}
        <Box sx={{ 
          p: (theme) => theme.spacing(2), 
          borderBottom: 1, 
          borderColor: 'divider',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          bgcolor: 'background.paper'
        }}>
          <Typography variant="h6" fontWeight={600}>
            {isCreating ? 'Create Server' : 'Edit Server'}
          </Typography>
          <IconButton onClick={handleClose} size="small" sx={{ ml: (theme) => theme.spacing(1) }}>
            <Close />
          </IconButton>
        </Box>

        {/* Content */}
        <Box sx={{ flex: 1, overflow: 'auto' }}>
          {loading && (
            <Box display="flex" justifyContent="center" alignItems="center" sx={{ py: (theme) => theme.spacing(4) }}>
              <CircularProgress />
            </Box>
          )}

          {!loading && (
            <Box sx={{ p: (theme) => theme.spacing(2) }}>
              {error && (
                <Alert severity="error" sx={{ mb: (theme) => theme.spacing(2) }}>
                  {error}
                </Alert>
              )}

              <Stack spacing={2}>
                {/* Server Icon and Basic Info */}
                <Box sx={{ textAlign: 'center', py: (theme) => theme.spacing(2) }}>
                  <Box sx={{
                    width: (theme) => theme.spacing(8),
                    height: (theme) => theme.spacing(8),
                    bgcolor: 'primary.main',
                    borderRadius: 2,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    mx: 'auto',
                    mb: 1
                  }}>
                    <Computer sx={{ fontSize: '2rem', color: 'white' }} />
                  </Box>
                  <Typography variant="h6">{form.name || 'New Server'}</Typography>
                  {isEditing && (
                    <Typography variant="caption" color="text.secondary">
                      ID: {form.id}
                    </Typography>
                  )}
                </Box>

                <Divider sx={{ my: (theme) => theme.spacing(2) }} />

                {/* Server ID */}
                <TextField
                  label="Server ID"
                  type="number"
                  value={form.id}
                  onChange={handleInputChange('id')}
                  fullWidth
                  required
                  variant="outlined"
                  inputProps={{ min: 1 }}
                  helperText="Unique identifier for the server"
                />

                {/* Server Name */}
                <TextField
                  label="Server Name"
                  value={form.name}
                  onChange={handleInputChange('name')}
                  fullWidth
                  required
                  variant="outlined"
                  placeholder="Enter server name"
                />

                {/* IP Address */}
                <TextField
                  label="IP Address"
                  value={form.ip}
                  onChange={handleInputChange('ip')}
                  fullWidth
                  required
                  variant="outlined"
                  placeholder="127.0.0.1:23600 or example.com:23600"
                  helperText="Enter the IP address or domain name (includes port)"
                />

                {/* Region */}
                <TextField
                  select
                  label="Region"
                  value={form.region}
                  onChange={handleInputChange('region')}
                  fullWidth
                  variant="outlined"
                >
                  {regionOptions.map((option) => (
                    <MenuItem key={option.value} value={option.value}>
                      {option.label}
                    </MenuItem>
                  ))}
                </TextField>

                {/* Max Players */}
                <TextField
                  label="Max Players"
                  type="number"
                  value={form.maxplayers}
                  onChange={handleInputChange('maxplayers')}
                  fullWidth
                  variant="outlined"
                  inputProps={{ min: 0 }}
                />

                {/* Owner ID */}
                <TextField
                  label="Owner ID"
                  value={form.owner}
                  onChange={handleInputChange('owner')}
                  fullWidth
                  variant="outlined"
                  placeholder="Enter user ID"
                  helperText="User ID of the server owner (optional)"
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
                    {isCreating ? 'Create' : 'Save'}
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

export default ServersDrawer;