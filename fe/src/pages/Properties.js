import React, { useEffect, useState } from 'react';
import {
  Box,
  Button,
  Card,
  CardContent,
  CardActions,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Typography,
  Grid,
  CircularProgress,
  IconButton,
  Tooltip,
  Chip,
  LinearProgress,
} from '@mui/material';
import { Add, Edit as EditIcon } from '@mui/icons-material';
import { Home, Building2, DoorClosed, MapPin, Sparkles } from 'lucide-react';
import { motion } from 'framer-motion';
import Layout from '../components/Layout';
import EmptyState from '../components/EmptyState';
import { propertiesAPI } from '../services/api';

const Properties = () => {
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [selectedProperty, setSelectedProperty] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    address: '',
    totalFloors: '',
    totalRooms: '',
    amenities: '',
  });

  const fetchProperties = async () => {
    try {
      const response = await propertiesAPI.getAll();
      setProperties(response.data);
    } catch (error) {
      console.error('Error fetching properties:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProperties();
  }, []);

  const handleOpen = () => {
    setEditMode(false);
    setSelectedProperty(null);
    setFormData({ name: '', address: '', totalFloors: '', totalRooms: '', amenities: '' });
    setOpen(true);
  };

  const handleEdit = (property) => {
    setEditMode(true);
    setSelectedProperty(property);
    setFormData({
      name: property.name,
      address: property.address,
      totalFloors: property.totalFloors.toString(),
      totalRooms: property.totalRooms.toString(),
      amenities: property.amenities,
    });
    setOpen(true);
  };

  const handleSubmit = async () => {
    try {
      const data = {
        ...formData,
        totalFloors: parseInt(formData.totalFloors),
        totalRooms: parseInt(formData.totalRooms),
      };

      if (editMode) {
        await propertiesAPI.update(selectedProperty.id, data);
      } else {
        await propertiesAPI.create(data);
      }

      setOpen(false);
      setFormData({ name: '', address: '', totalFloors: '', totalRooms: '', amenities: '' });
      fetchProperties();
    } catch (error) {
      console.error('Error saving property:', error);
    }
  };

  return (
    <Layout>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h4">Properties</Typography>
        <Button variant="contained" startIcon={<Add />} onClick={handleOpen}>
          Add Property
        </Button>
      </Box>

      {loading ? (
        <Box display="flex" justifyContent="center" py={4}>
          <CircularProgress />
        </Box>
      ) : properties.length === 0 ? (
        <EmptyState
          icon={<Home />}
          title="No Properties Yet"
          description="Start by creating your first property to manage rooms and tenants"
          actionLabel="Create Your First Property"
          onAction={handleOpen}
        />
      ) : (
        <Grid container spacing={3}>
          {properties.map((property, index) => (
            <Grid item xs={12} sm={6} md={4} key={property.id}>
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: index * 0.1 }}
                whileHover={{ y: -8 }}
              >
                <Card
                  sx={{
                    height: '100%',
                    display: 'flex',
                    flexDirection: 'column',
                    position: 'relative',
                    overflow: 'hidden',
                    cursor: 'pointer',
                    transition: 'all 0.3s ease',
                    '&:hover': {
                      boxShadow: '0 12px 24px rgba(8,145,178,0.2)',
                    },
                    '&::before': {
                      content: '""',
                      position: 'absolute',
                      top: 0,
                      left: 0,
                      right: 0,
                      height: '6px',
                      background: 'linear-gradient(135deg, #0891b2 0%, #06b6d4 100%)',
                    },
                  }}
                >
                  {/* Header with Gradient */}
                  <Box
                    sx={{
                      background: 'linear-gradient(135deg, rgba(8,145,178,0.1) 0%, rgba(6,182,212,0.15) 100%)',
                      p: 2,
                      pb: 1,
                    }}
                  >
                    <Box display="flex" alignItems="flex-start" justifyContent="space-between">
                      <Box display="flex" alignItems="center" gap={1} flex={1}>
                        <Box
                          sx={{
                            background: 'linear-gradient(135deg, #0891b2 0%, #06b6d4 100%)',
                            borderRadius: 2,
                            p: 1,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                          }}
                        >
                          <Home size={24} color="white" strokeWidth={2.5} />
                        </Box>
                        <Typography variant="h6" fontWeight={700} color="primary.main">
                          {property.name}
                        </Typography>
                      </Box>
                      <Tooltip title="Edit Property">
                        <IconButton
                          size="small"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleEdit(property);
                          }}
                          sx={{
                            bgcolor: 'white',
                            boxShadow: 1,
                            '&:hover': {
                              bgcolor: 'primary.main',
                              color: 'white',
                            },
                          }}
                        >
                          <EditIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    </Box>
                  </Box>

                  <CardContent sx={{ flexGrow: 1, pt: 2 }}>
                    {/* Address */}
                    <Box sx={{ mb: 2, display: 'flex', alignItems: 'center', gap: 1 }}>
                      <MapPin size={16} color="#64748b" strokeWidth={2} />
                      <Typography variant="body2" color="text.secondary">
                        {property.address}
                      </Typography>
                    </Box>

                    {/* Stats Grid */}
                    <Grid container spacing={1} sx={{ mb: 2 }}>
                      <Grid item xs={6}>
                        <Box
                          sx={{
                            p: 1.5,
                            borderRadius: 2,
                            background: 'linear-gradient(135deg, rgba(16,185,129,0.1) 0%, rgba(16,185,129,0.15) 100%)',
                            border: '1px solid',
                            borderColor: 'success.light',
                          }}
                        >
                          <Box display="flex" alignItems="center" gap={0.5} mb={0.5}>
                            <Building2 size={16} color="#10b981" strokeWidth={2} />
                            <Typography variant="caption" color="text.secondary" fontWeight={600}>
                              Floors
                            </Typography>
                          </Box>
                          <Typography variant="h6" fontWeight={700} color="success.main">
                            {property.totalFloors}
                          </Typography>
                        </Box>
                      </Grid>
                      <Grid item xs={6}>
                        <Box
                          sx={{
                            p: 1.5,
                            borderRadius: 2,
                            background: 'linear-gradient(135deg, rgba(249,115,22,0.1) 0%, rgba(249,115,22,0.15) 100%)',
                            border: '1px solid',
                            borderColor: 'secondary.light',
                          }}
                        >
                          <Box display="flex" alignItems="center" gap={0.5} mb={0.5}>
                            <DoorClosed size={16} color="#f97316" strokeWidth={2} />
                            <Typography variant="caption" color="text.secondary" fontWeight={600}>
                              Rooms
                            </Typography>
                          </Box>
                          <Typography variant="h6" fontWeight={700} color="secondary.main">
                            {property.totalRooms}
                          </Typography>
                        </Box>
                      </Grid>
                    </Grid>

                    {/* Amenities */}
                    <Box>
                      <Box display="flex" alignItems="center" gap={0.5} mb={1}>
                        <Sparkles size={14} color="#64748b" strokeWidth={2} />
                        <Typography variant="caption" color="text.secondary" fontWeight={600}>
                          Amenities
                        </Typography>
                      </Box>
                      <Box display="flex" flexWrap="wrap" gap={0.5}>
                        {property.amenities?.split(',').slice(0, 3).map((amenity, i) => (
                          <Chip
                            key={i}
                            label={amenity.trim()}
                            size="small"
                            sx={{
                              bgcolor: 'rgba(8,145,178,0.1)',
                              color: 'primary.main',
                              fontWeight: 500,
                              fontSize: '0.75rem',
                            }}
                          />
                        ))}
                        {property.amenities?.split(',').length > 3 && (
                          <Chip
                            label={`+${property.amenities.split(',').length - 3}`}
                            size="small"
                            sx={{
                              bgcolor: 'grey.200',
                              fontWeight: 600,
                              fontSize: '0.75rem',
                            }}
                          />
                        )}
                      </Box>
                    </Box>
                  </CardContent>
                </Card>
              </motion.div>
            </Grid>
          ))}
        </Grid>
      )}

      <Dialog open={open} onClose={() => setOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>{editMode ? 'Edit Property' : 'Add Property'}</DialogTitle>
        <DialogContent>
          <TextField
            fullWidth
            label="Property Name"
            margin="normal"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          />
          <TextField
            fullWidth
            label="Address"
            margin="normal"
            value={formData.address}
            onChange={(e) => setFormData({ ...formData, address: e.target.value })}
          />
          <TextField
            fullWidth
            type="number"
            label="Total Floors"
            margin="normal"
            value={formData.totalFloors}
            onChange={(e) => setFormData({ ...formData, totalFloors: e.target.value })}
          />
          <TextField
            fullWidth
            type="number"
            label="Total Rooms"
            margin="normal"
            value={formData.totalRooms}
            onChange={(e) => setFormData({ ...formData, totalRooms: e.target.value })}
          />
          <TextField
            fullWidth
            label="Amenities"
            margin="normal"
            multiline
            rows={2}
            value={formData.amenities}
            onChange={(e) => setFormData({ ...formData, amenities: e.target.value })}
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

export default Properties;
