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
  Chip,
  MenuItem,
  CircularProgress,
  IconButton,
  Tooltip,
  Grid,
} from '@mui/material';
import { Add, Edit as EditIcon } from '@mui/icons-material';
import { Home, DoorOpen, BarChart3, Search } from 'lucide-react';
import Layout from '../components/Layout';
import FilterPanel from '../components/FilterPanel';
import DataTable from '../components/DataTable';
import { tenantsAPI, roomsAPI, propertiesAPI } from '../services/api';

const Tenants = () => {
  const [tenants, setTenants] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [selectedTenant, setSelectedTenant] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    emergencyContact: '',
    idProof: '',
    joiningDate: new Date().toISOString().split('T')[0],
    roomId: '',
  });
  
  // Filter states
  const [filters, setFilters] = useState({
    propertyId: '',
    roomId: '',
    status: '',
    searchQuery: '',
  });

  const fetchData = async () => {
    try {
      const [tenantsRes, roomsRes, propsRes] = await Promise.all([
        tenantsAPI.getAll(),
        roomsAPI.getAll(),
        propertiesAPI.getAll(),
      ]);
      setTenants(tenantsRes.data);
      setRooms(roomsRes.data.filter((r) => r.status === 'Available' || r.occupiedBeds < r.capacity));
      setProperties(propsRes.data);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleOpen = () => {
    setEditMode(false);
    setSelectedTenant(null);
    setFormData({
      name: '',
      phone: '',
      email: '',
      emergencyContact: '',
      idProof: '',
      joiningDate: new Date().toISOString().split('T')[0],
      roomId: '',
    });
    setOpen(true);
  };

  const handleEdit = (tenant) => {
    setEditMode(true);
    setSelectedTenant(tenant);
    setFormData({
      name: tenant.name,
      phone: tenant.phone,
      email: tenant.email,
      emergencyContact: tenant.emergencyContact,
      idProof: tenant.idProof,
      joiningDate: new Date(tenant.joiningDate).toISOString().split('T')[0],
      roomId: tenant.roomId ? tenant.roomId.toString() : '',
    });
    setOpen(true);
  };

  const handleSubmit = async () => {
    try {
      const data = {
        ...formData,
        roomId: formData.roomId ? parseInt(formData.roomId) : null,
      };

      // Only include joiningDate for create
      if (!editMode) {
        data.joiningDate = new Date(formData.joiningDate).toISOString();
      }

      if (editMode) {
        await tenantsAPI.update(selectedTenant.id, data);
      } else {
        await tenantsAPI.create(data);
      }

      setOpen(false);
      setFormData({
        name: '',
        phone: '',
        email: '',
        emergencyContact: '',
        idProof: '',
        joiningDate: new Date().toISOString().split('T')[0],
        roomId: '',
      });
      fetchData();
    } catch (error) {
      console.error('Error saving tenant:', error);
    }
  };
  
  const handleClearFilters = () => {
    setFilters({
      propertyId: '',
      roomId: '',
      status: '',
      searchQuery: '',
    });
  };
  
  const handleClearSingleFilter = (filterKey) => {
    setFilters({ ...filters, [filterKey]: '' });
  };
  
  // Build active filters array for FilterPanel
  const getActiveFilters = () => {
    const active = [];
    if (filters.propertyId) {
      const prop = properties.find(p => p.id === parseInt(filters.propertyId));
      active.push({ key: 'propertyId', label: 'Property', value: prop?.name || 'Unknown' });
    }
    if (filters.roomId) {
      if (filters.roomId === 'unassigned') {
        active.push({ key: 'roomId', label: 'Room', value: 'Unassigned' });
      } else {
        const room = rooms.find(r => r.id === parseInt(filters.roomId));
        active.push({ key: 'roomId', label: 'Room', value: room?.roomNumber || 'Unknown' });
      }
    }
    if (filters.status) {
      active.push({ key: 'status', label: 'Status', value: filters.status === 'active' ? 'Active' : 'Inactive' });
    }
    if (filters.searchQuery) {
      active.push({ key: 'searchQuery', label: 'Search', value: filters.searchQuery });
    }
    return active;
  };
  
  // Get rooms for selected property (for room filter)
  const filteredRoomsForProperty = filters.propertyId
    ? rooms.filter(r => r.propertyId === parseInt(filters.propertyId))
    : rooms;
  
  // Filter tenants based on selected filters
  const filteredTenants = tenants.filter((tenant) => {
    // Property filter (via room's property)
    if (filters.propertyId && tenant.roomId) {
      const tenantRoom = rooms.find(r => r.id === tenant.roomId);
      if (!tenantRoom || tenantRoom.propertyId !== parseInt(filters.propertyId)) {
        return false;
      }
    } else if (filters.propertyId && !tenant.roomId) {
      // If property filter is set and tenant has no room, exclude them
      return false;
    }
    
    // Room filter
    if (filters.roomId) {
      if (filters.roomId === 'unassigned') {
        if (tenant.roomId !== null) {
          return false;
        }
      } else if (!tenant.roomId || tenant.roomId !== parseInt(filters.roomId)) {
        return false;
      }
    }
    
    // Status filter
    if (filters.status) {
      const isActive = filters.status === 'active';
      if (tenant.isActive !== isActive) {
        return false;
      }
    }
    
    // Search filter
    if (filters.searchQuery) {
      const query = filters.searchQuery.toLowerCase();
      return tenant.name.toLowerCase().includes(query) ||
             tenant.phone.toLowerCase().includes(query) ||
             tenant.email.toLowerCase().includes(query);
    }
    
    return true;
  });

  // Define columns for DataTable
  const columns = [
    {
      accessorKey: 'name',
      header: 'Name',
      enableSorting: true,
    },
    {
      accessorKey: 'phone',
      header: 'Phone',
      enableSorting: true,
    },
    {
      accessorKey: 'email',
      header: 'Email',
      enableSorting: true,
    },
    {
      accessorKey: 'roomNumber',
      header: 'Room',
      enableSorting: true,
      cell: ({ row }) => row.original.roomNumber || 'Not Assigned',
    },
    {
      accessorKey: 'joiningDate',
      header: 'Joining Date',
      enableSorting: true,
      cell: ({ row }) => new Date(row.original.joiningDate).toLocaleDateString(),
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
      id: 'actions',
      header: 'Actions',
      enableSorting: false,
      cell: ({ row }) => (
        <Box display="flex" justifyContent="flex-end">
          <Tooltip title="Edit Tenant">
            <IconButton 
              size="small" 
              color="primary" 
              onClick={(e) => {
                e.stopPropagation();
                handleEdit(row.original);
              }}
            >
              <EditIcon />
            </IconButton>
          </Tooltip>
        </Box>
      ),
    },
  ];

  return (
    <Layout>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h4">Tenants</Typography>
        <Button variant="contained" startIcon={<Add />} onClick={handleOpen}>
          Add Tenant
        </Button>
      </Box>

      {/* Enhanced Filters Section */}
      <FilterPanel
        title="Tenant Filters"
        activeFilters={getActiveFilters()}
        onClearFilter={handleClearSingleFilter}
        onClearAll={handleClearFilters}
        resultCount={filteredTenants.length}
        totalCount={tenants.length}
      >
        <Grid container spacing={2}>
          <Grid item xs={12} sm={6} md={3}>
            <TextField
              select
              fullWidth
              size="small"
              label="Property"
              InputProps={{
                startAdornment: <Home size={16} style={{ marginRight: 8, color: '#64748b' }} />,
              }}
              value={filters.propertyId}
              onChange={(e) => setFilters({ ...filters, propertyId: e.target.value, roomId: '' })}
              sx={{
                '& .MuiOutlinedInput-root': {
                  borderRadius: 2,
                  '&.Mui-focused fieldset': {
                    borderColor: 'primary.main',
                    borderWidth: 2,
                  },
                },
              }}
            >
              <MenuItem value="">All Properties</MenuItem>
              {properties.map((prop) => (
                <MenuItem key={prop.id} value={prop.id}>
                  {prop.name}
                </MenuItem>
              ))}
            </TextField>
          </Grid>
          
          <Grid item xs={12} sm={6} md={3}>
            <TextField
              select
              fullWidth
              size="small"
              label="Room"
              InputProps={{
                startAdornment: <DoorOpen size={16} style={{ marginRight: 8, color: '#64748b' }} />,
              }}
              value={filters.roomId}
              onChange={(e) => setFilters({ ...filters, roomId: e.target.value })}
              disabled={!filters.propertyId}
              sx={{
                '& .MuiOutlinedInput-root': {
                  borderRadius: 2,
                  '&.Mui-focused fieldset': {
                    borderColor: 'primary.main',
                    borderWidth: 2,
                  },
                },
              }}
            >
              <MenuItem value="">All Rooms</MenuItem>
              <MenuItem value="unassigned">Unassigned</MenuItem>
              {filteredRoomsForProperty.map((room) => (
                <MenuItem key={room.id} value={room.id}>
                  {room.roomNumber} - {room.propertyName}
                </MenuItem>
              ))}
            </TextField>
          </Grid>
          
          <Grid item xs={12} sm={6} md={2}>
            <TextField
              select
              fullWidth
              size="small"
              label="Status"
              InputProps={{
                startAdornment: <BarChart3 size={16} style={{ marginRight: 8, color: '#64748b' }} />,
              }}
              value={filters.status}
              onChange={(e) => setFilters({ ...filters, status: e.target.value })}
              sx={{
                '& .MuiOutlinedInput-root': {
                  borderRadius: 2,
                  '&.Mui-focused fieldset': {
                    borderColor: 'primary.main',
                    borderWidth: 2,
                  },
                },
              }}
            >
              <MenuItem value="">All Statuses</MenuItem>
              <MenuItem value="active">Active</MenuItem>
              <MenuItem value="inactive">Inactive</MenuItem>
            </TextField>
          </Grid>
          
          <Grid item xs={12} sm={6} md={4}>
            <TextField
              fullWidth
              size="small"
              label="Search"
              placeholder="Name, phone, or email..."
              InputProps={{
                startAdornment: <Search size={16} style={{ marginRight: 8, color: '#64748b' }} />,
              }}
              value={filters.searchQuery}
              onChange={(e) => setFilters({ ...filters, searchQuery: e.target.value })}
              sx={{
                '& .MuiOutlinedInput-root': {
                  borderRadius: 2,
                  '&.Mui-focused fieldset': {
                    borderColor: 'primary.main',
                    borderWidth: 2,
                  },
                },
              }}
            />
          </Grid>
        </Grid>
      </FilterPanel>

      {loading ? (
        <Box display="flex" justifyContent="center" py={4}>
          <CircularProgress />
        </Box>
      ) : (
        <DataTable 
          data={filteredTenants} 
          columns={columns}
          onRowClick={(row) => handleEdit(row)}
          emptyMessage="No tenants found matching the filters"
        />
      )}

      <Dialog open={open} onClose={() => setOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>{editMode ? 'Edit Tenant' : 'Add Tenant'}</DialogTitle>
        <DialogContent>
          <TextField
            fullWidth
            label="Name"
            margin="normal"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          />
          <TextField
            fullWidth
            label="Phone"
            margin="normal"
            value={formData.phone}
            onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
          />
          <TextField
            fullWidth
            label="Email"
            margin="normal"
            value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
          />
          <TextField
            fullWidth
            label="Emergency Contact"
            margin="normal"
            value={formData.emergencyContact}
            onChange={(e) => setFormData({ ...formData, emergencyContact: e.target.value })}
          />
          <TextField
            fullWidth
            label="ID Proof"
            margin="normal"
            value={formData.idProof}
            onChange={(e) => setFormData({ ...formData, idProof: e.target.value })}
          />
          {!editMode && (
            <TextField
              fullWidth
              type="date"
              label="Joining Date"
              margin="normal"
              InputLabelProps={{ shrink: true }}
              value={formData.joiningDate}
              onChange={(e) => setFormData({ ...formData, joiningDate: e.target.value })}
            />
          )}
          <TextField
            select
            fullWidth
            label="Assign Room (Optional)"
            margin="normal"
            value={formData.roomId}
            onChange={(e) => setFormData({ ...formData, roomId: e.target.value })}
          >
            <MenuItem value="">None</MenuItem>
            {rooms.map((room) => (
              <MenuItem key={room.id} value={room.id}>
                {room.roomNumber} - {room.propertyName} (Available: {room.capacity - room.occupiedBeds})
              </MenuItem>
            ))}
          </TextField>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpen(false)}>Cancel</Button>
          <Button onClick={handleSubmit} variant="contained">
            {editMode ? 'Update' : 'Create'}
          </Button>
        </DialogActions>
      </Dialog>
    </Layout>
  );
};

export default Tenants;
