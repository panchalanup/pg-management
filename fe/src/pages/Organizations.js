import React, { useEffect, useState } from 'react';
import {
  Box,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Typography,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  CircularProgress,
  Grid,
  Card,
  CardContent,
  Chip,
  IconButton,
  Tooltip,
} from '@mui/material';
import {
  Add,
  Business as BusinessIcon,
  Edit as EditIcon,
  Visibility as VisibilityIcon,
  CheckCircle as ActivateIcon,
  Cancel as DeactivateIcon,
} from '@mui/icons-material';
import Layout from '../components/Layout';
import { organizationsAPI } from '../services/api';

const Organizations = () => {
  const [organizations, setOrganizations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [openCreate, setOpenCreate] = useState(false);
  const [openEdit, setOpenEdit] = useState(false);
  const [selectedOrg, setSelectedOrg] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    address: '',
    contactEmail: '',
    contactPhone: '',
  });
  const [stats, setStats] = useState({
    total: 0,
    active: 0,
    inactive: 0,
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const fetchOrganizations = async () => {
    try {
      const response = await organizationsAPI.getAll();
      setOrganizations(response.data);
      
      // Calculate stats
      const active = response.data.filter(org => org.isActive).length;
      setStats({
        total: response.data.length,
        active: active,
        inactive: response.data.length - active,
      });
    } catch (error) {
      console.error('Error fetching organizations:', error);
      setError('Failed to load organizations');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrganizations();
  }, []);

  const handleCreateSubmit = async () => {
    try {
      setError('');
      await organizationsAPI.create(formData);
      setSuccess('Organization created successfully!');
      setOpenCreate(false);
      setFormData({ name: '', address: '', contactEmail: '', contactPhone: '' });
      fetchOrganizations();
    } catch (error) {
      setError(error.response?.data?.message || 'Failed to create organization');
    }
  };

  const handleOpenEdit = (org) => {
    setSelectedOrg(org);
    setFormData({
      name: org.name,
      address: org.address,
      contactEmail: org.contactEmail,
      contactPhone: org.contactPhone,
    });
    setOpenEdit(true);
  };

  const handleEditSubmit = async () => {
    try {
      setError('');
      await organizationsAPI.update(selectedOrg.id, formData);
      setSuccess('Organization updated successfully!');
      setOpenEdit(false);
      setSelectedOrg(null);
      fetchOrganizations();
    } catch (error) {
      setError(error.response?.data?.message || 'Failed to update organization');
    }
  };

  const handleToggleStatus = async (org) => {
    const action = org.isActive ? 'deactivate' : 'activate';
    const confirmMessage = org.isActive 
      ? `Are you sure you want to deactivate "${org.name}"? All users in this organization will be unable to login.`
      : `Are you sure you want to activate "${org.name}"?`;
    
    if (window.confirm(confirmMessage)) {
      try {
        setError('');
        await organizationsAPI.toggleStatus(org.id);
        setSuccess(`Organization ${action}d successfully!`);
        fetchOrganizations();
      } catch (error) {
        setError(error.response?.data?.message || `Failed to ${action} organization`);
      }
    }
  };

  return (
    <Layout>
      <Typography variant="h4" gutterBottom>
        Organizations Management
      </Typography>
      <Typography variant="body2" color="textSecondary" paragraph>
        Platform-wide organization monitoring and management
      </Typography>

      {error && (
        <Box mb={2}>
          <Typography color="error">{error}</Typography>
        </Box>
      )}

      {success && (
        <Box mb={2}>
          <Typography color="success.main">{success}</Typography>
        </Box>
      )}

      {/* Stats Cards */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid item xs={12} sm={4}>
          <Card>
            <CardContent>
              <Box display="flex" alignItems="center" justifyContent="space-between">
                <Box>
                  <Typography color="textSecondary" gutterBottom variant="body2">
                    Total Organizations
                  </Typography>
                  <Typography variant="h4">{stats.total}</Typography>
                </Box>
                <BusinessIcon sx={{ fontSize: 40, color: 'primary.main', opacity: 0.3 }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} sm={4}>
          <Card>
            <CardContent>
              <Box display="flex" alignItems="center" justifyContent="space-between">
                <Box>
                  <Typography color="textSecondary" gutterBottom variant="body2">
                    Active Organizations
                  </Typography>
                  <Typography variant="h4" color="success.main">{stats.active}</Typography>
                </Box>
                <BusinessIcon sx={{ fontSize: 40, color: 'success.main', opacity: 0.3 }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} sm={4}>
          <Card>
            <CardContent>
              <Box display="flex" alignItems="center" justifyContent="space-between">
                <Box>
                  <Typography color="textSecondary" gutterBottom variant="body2">
                    Inactive Organizations
                  </Typography>
                  <Typography variant="h4" color="error.main">{stats.inactive}</Typography>
                </Box>
                <BusinessIcon sx={{ fontSize: 40, color: 'error.main', opacity: 0.3 }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h6">All Organizations</Typography>
        <Button variant="contained" startIcon={<Add />} onClick={() => setOpenCreate(true)}>
          Add Organization
        </Button>
      </Box>

      {loading ? (
        <Box display="flex" justifyContent="center" py={4}>
          <CircularProgress />
        </Box>
      ) : (
        <TableContainer component={Paper}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Name</TableCell>
                <TableCell>Address</TableCell>
                <TableCell>Contact Email</TableCell>
                <TableCell>Contact Phone</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Created</TableCell>
                <TableCell align="right">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {organizations.map((org) => (
                <TableRow key={org.id}>
                  <TableCell>
                    <Typography variant="body2" fontWeight="medium">
                      {org.name}
                    </Typography>
                  </TableCell>
                  <TableCell>{org.address}</TableCell>
                  <TableCell>{org.contactEmail}</TableCell>
                  <TableCell>{org.contactPhone}</TableCell>
                  <TableCell>
                    <Chip
                      label={org.isActive ? 'Active' : 'Inactive'}
                      color={org.isActive ? 'success' : 'default'}
                      size="small"
                    />
                  </TableCell>
                  <TableCell>
                    {new Date(org.createdAt).toLocaleDateString()}
                  </TableCell>
                  <TableCell align="right">
                    <Tooltip title="Edit Organization">
                      <IconButton size="small" onClick={() => handleOpenEdit(org)}>
                        <EditIcon />
                      </IconButton>
                    </Tooltip>
                    {org.isActive ? (
                      <Tooltip title="Deactivate Organization">
                        <IconButton 
                          size="small" 
                          color="error"
                          onClick={() => handleToggleStatus(org)}
                        >
                          <DeactivateIcon />
                        </IconButton>
                      </Tooltip>
                    ) : (
                      <Tooltip title="Activate Organization">
                        <IconButton 
                          size="small" 
                          color="success"
                          onClick={() => handleToggleStatus(org)}
                        >
                          <ActivateIcon />
                        </IconButton>
                      </Tooltip>
                    )}
                  </TableCell>
                </TableRow>
              ))}
              {organizations.length === 0 && (
                <TableRow>
                  <TableCell colSpan={7} align="center">
                    <Typography variant="body2" color="textSecondary" sx={{ py: 3 }}>
                      No organizations found. Create your first organization to get started.
                    </Typography>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      {/* Create Organization Dialog */}
      <Dialog open={openCreate} onClose={() => setOpenCreate(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Add Organization</DialogTitle>
        <DialogContent>
          <TextField
            fullWidth
            label="Organization Name"
            margin="normal"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            required
          />
          <TextField
            fullWidth
            label="Address"
            margin="normal"
            multiline
            rows={2}
            value={formData.address}
            onChange={(e) => setFormData({ ...formData, address: e.target.value })}
            required
          />
          <TextField
            fullWidth
            label="Contact Email"
            margin="normal"
            type="email"
            value={formData.contactEmail}
            onChange={(e) => setFormData({ ...formData, contactEmail: e.target.value })}
            required
          />
          <TextField
            fullWidth
            label="Contact Phone"
            margin="normal"
            value={formData.contactPhone}
            onChange={(e) => setFormData({ ...formData, contactPhone: e.target.value })}
            required
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenCreate(false)}>Cancel</Button>
          <Button onClick={handleCreateSubmit} variant="contained">
            Create
          </Button>
        </DialogActions>
      </Dialog>

      {/* Edit Organization Dialog */}
      <Dialog open={openEdit} onClose={() => setOpenEdit(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Edit Organization</DialogTitle>
        <DialogContent>
          <TextField
            fullWidth
            label="Organization Name"
            margin="normal"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            required
          />
          <TextField
            fullWidth
            label="Address"
            margin="normal"
            multiline
            rows={2}
            value={formData.address}
            onChange={(e) => setFormData({ ...formData, address: e.target.value })}
            required
          />
          <TextField
            fullWidth
            label="Contact Email"
            margin="normal"
            type="email"
            value={formData.contactEmail}
            onChange={(e) => setFormData({ ...formData, contactEmail: e.target.value })}
            required
          />
          <TextField
            fullWidth
            label="Contact Phone"
            margin="normal"
            value={formData.contactPhone}
            onChange={(e) => setFormData({ ...formData, contactPhone: e.target.value })}
            required
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenEdit(false)}>Cancel</Button>
          <Button onClick={handleEditSubmit} variant="contained">
            Save Changes
          </Button>
        </DialogActions>
      </Dialog>
    </Layout>
  );
};

export default Organizations;
