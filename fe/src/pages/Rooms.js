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
import { Home, BarChart3, Bed, Search } from 'lucide-react';
import Layout from '../components/Layout';
import FilterPanel from '../components/FilterPanel';
import DataTable from '../components/DataTable';
import { roomsAPI, propertiesAPI } from '../services/api';

const Rooms = () => {
  const [rooms, setRooms] = useState([]);
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [selectedRoom, setSelectedRoom] = useState(null);
  const [formData, setFormData] = useState({
    roomNumber: '',
    floor: '',
    capacity: '',
    rentAmount: '',
    roomType: 'Double',
    propertyId: '',
  });
  
  // Filter states
  const [filters, setFilters] = useState({
    propertyId: '',
    status: '',
    roomType: '',
    searchQuery: '',
  });

  const fetchData = async () => {
    try {
      const [roomsRes, propsRes] = await Promise.all([
        roomsAPI.getAll(),
        propertiesAPI.getAll(),
      ]);
      setRooms(roomsRes.data);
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
    setSelectedRoom(null);
    setFormData({
      roomNumber: '',
      floor: '',
      capacity: '',
      rentAmount: '',
      roomType: 'Double',
      propertyId: '',
    });
    setOpen(true);
  };

  const handleEdit = (room) => {
    setEditMode(true);
    setSelectedRoom(room);
    setFormData({
      roomNumber: room.roomNumber,
      floor: room.floor.toString(),
      capacity: room.capacity.toString(),
      rentAmount: room.rentAmount.toString(),
      roomType: room.roomType,
      propertyId: room.propertyId.toString(),
    });
    setOpen(true);
  };

  const handleSubmit = async () => {
    try {
      const data = {
        ...formData,
        floor: parseInt(formData.floor),
        capacity: parseInt(formData.capacity),
        rentAmount: parseFloat(formData.rentAmount),
        propertyId: parseInt(formData.propertyId),
      };

      if (editMode) {
        await roomsAPI.update(selectedRoom.id, data);
      } else {
        await roomsAPI.create(data);
      }

      setOpen(false);
      setFormData({
        roomNumber: '',
        floor: '',
        capacity: '',
        rentAmount: '',
        roomType: 'Double',
        propertyId: '',
      });
      fetchData();
    } catch (error) {
      console.error('Error saving room:', error);
    }
  };
  
  const handleClearFilters = () => {
    setFilters({
      propertyId: '',
      status: '',
      roomType: '',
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
    if (filters.status) {
      active.push({ key: 'status', label: 'Status', value: filters.status });
    }
    if (filters.roomType) {
      active.push({ key: 'roomType', label: 'Room Type', value: filters.roomType });
    }
    if (filters.searchQuery) {
      active.push({ key: 'searchQuery', label: 'Search', value: filters.searchQuery });
    }
    return active;
  };
  
  // Filter rooms based on selected filters
  const filteredRooms = rooms.filter((room) => {
    // Property filter
    if (filters.propertyId && room.propertyId !== parseInt(filters.propertyId)) {
      return false;
    }
    
    // Status filter
    if (filters.status && room.status !== filters.status) {
      return false;
    }
    
    // Room type filter
    if (filters.roomType && room.roomType !== filters.roomType) {
      return false;
    }
    
    // Search filter
    if (filters.searchQuery) {
      const query = filters.searchQuery.toLowerCase();
      return room.roomNumber.toLowerCase().includes(query) ||
             room.propertyName.toLowerCase().includes(query);
    }
    
    return true;
  });

  const getStatusColor = (status) => {
    const colors = {
      Available: 'success',
      Occupied: 'error',
      Maintenance: 'warning',
    };
    return colors[status] || 'default';
  };

  // Define columns for DataTable
  const columns = [
    {
      accessorKey: 'roomNumber',
      header: 'Room Number',
      enableSorting: true,
    },
    {
      accessorKey: 'propertyName',
      header: 'Property',
      enableSorting: true,
    },
    {
      accessorKey: 'floor',
      header: 'Floor',
      enableSorting: true,
    },
    {
      accessorKey: 'roomType',
      header: 'Type',
      enableSorting: true,
    },
    {
      accessorKey: 'capacity',
      header: 'Capacity',
      enableSorting: true,
    },
    {
      accessorKey: 'occupiedBeds',
      header: 'Occupied',
      enableSorting: true,
    },
    {
      accessorKey: 'rentAmount',
      header: 'Rent',
      enableSorting: true,
      cell: ({ row }) => `₹${row.original.rentAmount}`,
    },
    {
      accessorKey: 'status',
      header: 'Status',
      enableSorting: true,
      cell: ({ row }) => (
        <Chip 
          label={row.original.status} 
          color={getStatusColor(row.original.status)} 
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
          <Tooltip title="Edit Room">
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
        <Typography variant="h4">Rooms</Typography>
        <Button variant="contained" startIcon={<Add />} onClick={handleOpen}>
          Add Room
        </Button>
      </Box>

      {/* Enhanced Filters Section */}
      <FilterPanel
        title="Room Filters"
        activeFilters={getActiveFilters()}
        onClearFilter={handleClearSingleFilter}
        onClearAll={handleClearFilters}
        resultCount={filteredRooms.length}
        totalCount={rooms.length}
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
              onChange={(e) => setFilters({ ...filters, propertyId: e.target.value })}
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
              <MenuItem value="Available">Available</MenuItem>
              <MenuItem value="Occupied">Occupied</MenuItem>
              <MenuItem value="Maintenance">Maintenance</MenuItem>
            </TextField>
          </Grid>
          
          <Grid item xs={12} sm={6} md={2}>
            <TextField
              select
              fullWidth
              size="small"
              label="Room Type"
              InputProps={{
                startAdornment: <Bed size={16} style={{ marginRight: 8, color: '#64748b' }} />,
              }}
              value={filters.roomType}
              onChange={(e) => setFilters({ ...filters, roomType: e.target.value })}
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
              <MenuItem value="">All Types</MenuItem>
              <MenuItem value="Single">Single</MenuItem>
              <MenuItem value="Double">Double</MenuItem>
              <MenuItem value="Triple">Triple</MenuItem>
            </TextField>
          </Grid>
          
          <Grid item xs={12} sm={6} md={5}>
            <TextField
              fullWidth
              size="small"
              label="Search"
              placeholder="Search room number or property..."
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
          data={filteredRooms} 
          columns={columns}
          onRowClick={(row) => handleEdit(row)}
          emptyMessage="No rooms found matching the filters"
        />
      )}

      <Dialog open={open} onClose={() => setOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>{editMode ? 'Edit Room' : 'Add Room'}</DialogTitle>
        <DialogContent>
          <TextField
            select
            fullWidth
            label="Property"
            margin="normal"
            value={formData.propertyId}
            onChange={(e) => setFormData({ ...formData, propertyId: e.target.value })}
          >
            {properties.map((prop) => (
              <MenuItem key={prop.id} value={prop.id}>
                {prop.name}
              </MenuItem>
            ))}
          </TextField>
          <TextField
            fullWidth
            label="Room Number"
            margin="normal"
            value={formData.roomNumber}
            onChange={(e) => setFormData({ ...formData, roomNumber: e.target.value })}
          />
          <TextField
            fullWidth
            type="number"
            label="Floor"
            margin="normal"
            value={formData.floor}
            onChange={(e) => setFormData({ ...formData, floor: e.target.value })}
          />
          <TextField
            select
            fullWidth
            label="Room Type"
            margin="normal"
            value={formData.roomType}
            onChange={(e) => setFormData({ ...formData, roomType: e.target.value })}
          >
            <MenuItem value="Single">Single</MenuItem>
            <MenuItem value="Double">Double</MenuItem>
            <MenuItem value="Triple">Triple</MenuItem>
          </TextField>
          <TextField
            fullWidth
            type="number"
            label="Capacity"
            margin="normal"
            value={formData.capacity}
            onChange={(e) => setFormData({ ...formData, capacity: e.target.value })}
          />
          <TextField
            fullWidth
            type="number"
            label="Rent Amount"
            margin="normal"
            value={formData.rentAmount}
            onChange={(e) => setFormData({ ...formData, rentAmount: e.target.value })}
          />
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

export default Rooms;
