import React, { useState, useEffect } from 'react';
import {
  Container,
  Paper,
  Typography,
  Button,
  IconButton,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  MenuItem,
  Box,
  Alert,
  Snackbar,
  Tooltip,
  FormControlLabel,
  Switch,
  CircularProgress,
} from '@mui/material';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Refresh as RefreshIcon,
  ContentCopy as CopyIcon,
} from '@mui/icons-material';
import Layout from '../components/Layout';
import DataTable from '../components/DataTable';
import api from '../services/api';

const Users = () => {
  const [users, setUsers] = useState([]);
  const [roles, setRoles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  
  // Dialog states
  const [openCreate, setOpenCreate] = useState(false);
  const [openEdit, setOpenEdit] = useState(false);
  const [openDelete, setOpenDelete] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  
  // Form states
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    roleId: '',
  });
  const [autoGeneratePassword, setAutoGeneratePassword] = useState(true);
  const [generatedPassword, setGeneratedPassword] = useState('');
  
  useEffect(() => {
    fetchUsers();
    fetchRoles();
  }, []);
  
  const fetchUsers = async () => {
    try {
      setLoading(true);
      const response = await api.get('/users');
      setUsers(response.data);
    } catch (err) {
      setError('Failed to load users');
    } finally {
      setLoading(false);
    }
  };
  
  const fetchRoles = async () => {
    try {
      const response = await api.get('/users/roles');
      setRoles(response.data);
    } catch (err) {
      console.error('Failed to load roles', err);
    }
  };
  
  const handleOpenCreate = () => {
    setFormData({ name: '', email: '', phone: '', password: '', roleId: '' });
    setAutoGeneratePassword(true);
    setGeneratedPassword('');
    setOpenCreate(true);
  };
  
  const handleOpenEdit = (user) => {
    setSelectedUser(user);
    setFormData({
      name: user.name,
      email: user.email,
      phone: user.phone,
      roleId: user.roleId,
    });
    setOpenEdit(true);
  };
  
  const handleOpenDelete = (user) => {
    setSelectedUser(user);
    setOpenDelete(true);
  };
  
  const handleCreateUser = async () => {
    try {
      setError('');
      const payload = {
        name: formData.name,
        email: formData.email,
        phone: formData.phone,
        roleId: formData.roleId,
        password: autoGeneratePassword ? null : formData.password,
      };
      
      const response = await api.post('/users', payload);
      
      if (response.data.generatedPassword) {
        setGeneratedPassword(response.data.generatedPassword);
        setSuccess(`User created! Generated password: ${response.data.generatedPassword}`);
      } else {
        setSuccess('User created successfully!');
        setOpenCreate(false);
      }
      
      fetchUsers();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create user');
    }
  };
  
  const handleUpdateUser = async () => {
    try {
      setError('');
      await api.put(`/users/${selectedUser.id}`, {
        name: formData.name,
        email: formData.email,
        phone: formData.phone,
      });
      
      setSuccess('User updated successfully!');
      setOpenEdit(false);
      fetchUsers();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update user');
    }
  };
  
  const handleUpdateRole = async (userId, newRoleId) => {
    try {
      await api.put(`/users/${userId}/role`, { roleId: newRoleId });
      setSuccess('User role updated successfully!');
      fetchUsers();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update role');
    }
  };
  
  const handleDeleteUser = async () => {
    try {
      setError('');
      await api.delete(`/users/${selectedUser.id}`);
      setSuccess('User deactivated successfully!');
      setOpenDelete(false);
      fetchUsers();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to deactivate user');
    }
  };
  
  const handleActivateUser = async (userId) => {
    try {
      await api.put(`/users/${userId}/activate`);
      setSuccess('User activated successfully!');
      fetchUsers();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to activate user');
    }
  };
  
  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    setSuccess('Copied to clipboard!');
  };
  
  const getRoleColor = (roleName) => {
    switch (roleName) {
      case 'SuperAdmin': return 'error';
      case 'PGOwner': return 'primary';
      case 'Staff': return 'secondary';
      case 'Tenant': return 'success';
      default: return 'default';
    }
  };

  // Define columns for DataTable
  const columns = [
    {
      accessorKey: 'name',
      header: 'Name',
      enableSorting: true,
    },
    {
      accessorKey: 'email',
      header: 'Email',
      enableSorting: true,
    },
    {
      accessorKey: 'phone',
      header: 'Phone',
      enableSorting: true,
    },
    {
      accessorKey: 'roleName',
      header: 'Role',
      enableSorting: true,
      cell: ({ row }) => (
        <Chip 
          label={row.original.roleName} 
          color={getRoleColor(row.original.roleName)} 
          size="small" 
        />
      ),
    },
    {
      accessorKey: 'isActive',
      header: 'Status',
      enableSorting: true,
      cell: ({ row }) => (
        <Chip 
          label={row.original.isActive ? 'Active' : 'Inactive'} 
          color={row.original.isActive ? 'success' : 'default'} 
          size="small" 
        />
      ),
    },
    {
      accessorKey: 'createdAt',
      header: 'Created',
      enableSorting: true,
      cell: ({ row }) => new Date(row.original.createdAt).toLocaleDateString(),
    },
    {
      id: 'actions',
      header: 'Actions',
      enableSorting: false,
      cell: ({ row }) => (
        <Box display="flex" justifyContent="flex-end" gap={1}>
          <Tooltip title="Edit User">
            <IconButton 
              size="small" 
              onClick={(e) => {
                e.stopPropagation();
                handleOpenEdit(row.original);
              }}
            >
              <EditIcon />
            </IconButton>
          </Tooltip>
          {row.original.isActive ? (
            <Tooltip title="Deactivate User">
              <IconButton 
                size="small" 
                onClick={(e) => {
                  e.stopPropagation();
                  handleOpenDelete(row.original);
                }}
              >
                <DeleteIcon />
              </IconButton>
            </Tooltip>
          ) : (
            <Button 
              size="small" 
              onClick={(e) => {
                e.stopPropagation();
                handleActivateUser(row.original.id);
              }}
            >
              Activate
            </Button>
          )}
        </Box>
      ),
    },
  ];
  
  return (
    <Layout>
      <Container maxWidth="xl">
      <Paper sx={{ p: 3 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
          <Typography variant="h4">User Management</Typography>
          <Box>
            <IconButton onClick={fetchUsers} sx={{ mr: 1 }}>
              <RefreshIcon />
            </IconButton>
            <Button variant="contained" startIcon={<AddIcon />} onClick={handleOpenCreate}>
              Add User
            </Button>
          </Box>
        </Box>
        
        {error && (
          <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError('')}>
            {error}
          </Alert>
        )}
        
        {loading ? (
          <Box display="flex" justifyContent="center" py={4}>
            <CircularProgress />
          </Box>
        ) : (
          <DataTable 
            data={users} 
            columns={columns}
            onRowClick={(row) => handleOpenEdit(row)}
            emptyMessage="No users found"
          />
        )}
      </Paper>
      
      {/* Create User Dialog */}
      <Dialog open={openCreate} onClose={() => !generatedPassword && setOpenCreate(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Add New User</DialogTitle>
        <DialogContent>
          {generatedPassword ? (
            <Box sx={{ textAlign: 'center', py: 3 }}>
              <Alert severity="success" sx={{ mb: 2 }}>
                User created successfully!
              </Alert>
              <Typography variant="h6" gutterBottom>
                Generated Password
              </Typography>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 1, mb: 2 }}>
                <Typography variant="h5" sx={{ fontFamily: 'monospace', fontWeight: 'bold' }}>
                  {generatedPassword}
                </Typography>
                <IconButton onClick={() => copyToClipboard(generatedPassword)}>
                  <CopyIcon />
                </IconButton>
              </Box>
              <Typography variant="body2" color="textSecondary">
                Please copy this password and share it with the user. It will not be shown again.
              </Typography>
            </Box>
          ) : (
            <Box sx={{ pt: 2 }}>
              <TextField
                fullWidth
                label="Full Name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                margin="normal"
                required
              />
              <TextField
                fullWidth
                label="Email"
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                margin="normal"
                required
              />
              <TextField
                fullWidth
                label="Phone"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                margin="normal"
                required
              />
              <TextField
                fullWidth
                select
                label="Role"
                value={formData.roleId}
                onChange={(e) => setFormData({ ...formData, roleId: e.target.value })}
                margin="normal"
                required
              >
                {roles.map((role) => (
                  <MenuItem key={role.id} value={role.id}>
                    {role.name}
                  </MenuItem>
                ))}
              </TextField>
              
              <FormControlLabel
                control={
                  <Switch
                    checked={autoGeneratePassword}
                    onChange={(e) => setAutoGeneratePassword(e.target.checked)}
                  />
                }
                label="Auto-generate secure password"
                sx={{ mt: 2 }}
              />
              
              {!autoGeneratePassword && (
                <TextField
                  fullWidth
                  label="Password"
                  type="password"
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  margin="normal"
                  required
                  helperText="Min 8 chars, 1 uppercase, 1 number, 1 special char"
                />
              )}
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          {generatedPassword ? (
            <Button onClick={() => { setOpenCreate(false); setGeneratedPassword(''); }} variant="contained">
              Done
            </Button>
          ) : (
            <>
              <Button onClick={() => setOpenCreate(false)}>Cancel</Button>
              <Button onClick={handleCreateUser} variant="contained">Create</Button>
            </>
          )}
        </DialogActions>
      </Dialog>
      
      {/* Edit User Dialog */}
      <Dialog open={openEdit} onClose={() => setOpenEdit(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Edit User</DialogTitle>
        <DialogContent>
          <Box sx={{ pt: 2 }}>
            <TextField
              fullWidth
              label="Full Name"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              margin="normal"
            />
            <TextField
              fullWidth
              label="Email"
              type="email"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              margin="normal"
            />
            <TextField
              fullWidth
              label="Phone"
              value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              margin="normal"
            />
            <TextField
              fullWidth
              select
              label="Role"
              value={formData.roleId}
              onChange={(e) => handleUpdateRole(selectedUser?.id, e.target.value)}
              margin="normal"
            >
              {roles.map((role) => (
                <MenuItem key={role.id} value={role.id}>
                  {role.name}
                </MenuItem>
              ))}
            </TextField>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenEdit(false)}>Cancel</Button>
          <Button onClick={handleUpdateUser} variant="contained">Save</Button>
        </DialogActions>
      </Dialog>
      
      {/* Delete User Dialog */}
      <Dialog open={openDelete} onClose={() => setOpenDelete(false)}>
        <DialogTitle>Deactivate User</DialogTitle>
        <DialogContent>
          <Typography>
            Are you sure you want to deactivate user "{selectedUser?.name}"? 
            They will no longer be able to access the system.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenDelete(false)}>Cancel</Button>
          <Button onClick={handleDeleteUser} color="error" variant="contained">Deactivate</Button>
        </DialogActions>
      </Dialog>
      
        <Snackbar
          open={!!success}
          autoHideDuration={4000}
          onClose={() => setSuccess('')}
          message={success}
        />
      </Container>
    </Layout>
  );
};

export default Users;
