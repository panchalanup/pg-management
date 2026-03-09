import React, { useEffect, useState } from 'react';
import {
  Grid,
  Typography,
  Box,
  Alert,
  Button,
  Paper,
} from '@mui/material';
import {
  Business,
  Home,
  MeetingRoom,
  People,
  CheckCircle,
  Cancel,
  Celebration,
  TrendingUp,
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';
import { motion } from 'framer-motion';
import Layout from '../components/Layout';
import AnimatedStatCard from '../components/AnimatedStatCard';
import { DashboardSkeleton } from '../components/LoadingSkeleton';
import { useAuth } from '../context/AuthContext';
import { dashboardAPI } from '../services/api';
import { colors } from '../theme/colors';
import { useToast } from '../hooks/useToast';

const Dashboard = () => {
  const { isSuperAdmin, isPGOwner, user } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showWelcome, setShowWelcome] = useState(false);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = isSuperAdmin
          ? await dashboardAPI.getSuperAdminStats()
          : await dashboardAPI.getStats();
        setStats(response.data);
        
        // Show welcome message if new user (no properties)
        if (isPGOwner && response.data.totalProperties === 0) {
          setShowWelcome(true);
        }
      } catch (error) {
        console.error('Error fetching stats:', error);
        toast.error('Failed to load dashboard data');
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, [isSuperAdmin, isPGOwner, toast]);

  if (loading) {
    return (
      <Layout>
        <DashboardSkeleton />
      </Layout>
    );
  }

  // Prepare chart data
  const roomStatusData = [
    { name: 'Occupied', value: stats?.occupiedRooms || 0, color: colors.error.main },
    { name: 'Vacant', value: stats?.vacantRooms || 0, color: colors.success.main },
  ];

  const tenantStatusData = [
    { name: 'Active', value: stats?.activeTenants || 0, color: colors.success.main },
    { name: 'Inactive', value: (stats?.totalTenants || 0) - (stats?.activeTenants || 0), color: colors.grey[400] },
  ];

  const occupancyRate = stats?.totalRooms > 0 
    ? ((stats?.occupiedRooms / stats?.totalRooms) * 100).toFixed(1) 
    : 0;

  return (
    <Layout>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Box>
          <Typography variant="h4" gutterBottom sx={{ fontWeight: 700, mb: 0.5 }}>
            Welcome back, {user?.name?.split(' ')[0]}! 👋
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Here's what's happening with your PG management today
          </Typography>
        </Box>
      </Box>
      
      {showWelcome && (
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
        >
          <Alert
            severity="success"
            icon={<Celebration sx={{ fontSize: 28 }} />}
            onClose={() => setShowWelcome(false)}
            action={
              <Button
                color="inherit"
                size="small"
                onClick={() => navigate('/properties')}
                variant="contained"
                sx={{ bgcolor: 'white', color: 'success.main', '&:hover': { bgcolor: 'grey.100' } }}
              >
                Create Property
              </Button>
            }
            sx={{
              mb: 3,
              borderRadius: 3,
              border: '2px solid',
              borderColor: 'success.light',
              '& .MuiAlert-message': { width: '100%' },
            }}
          >
            <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
              Welcome, {user?.name}! 🎉
            </Typography>
            <Typography variant="body2">
              Let's get started by creating your first property. Click the button to begin managing your PG!
            </Typography>
          </Alert>
        </motion.div>
      )}

      <Grid container spacing={3}>
        {isSuperAdmin ? (
          <>
            <Grid item xs={12} sm={6} md={4}>
              <AnimatedStatCard
                title="Total Organizations"
                value={stats?.totalOrganizations || 0}
                icon={<Business />}
                color={colors.primary.main}
                delay={0}
              />
            </Grid>
            <Grid item xs={12} sm={6} md={4}>
              <AnimatedStatCard
                title="Active Organizations"
                value={stats?.activeOrganizations || 0}
                icon={<CheckCircle />}
                color={colors.success.main}
                delay={0.1}
              />
            </Grid>
            <Grid item xs={12} sm={6} md={4}>
              <AnimatedStatCard
                title="Total Users"
                value={stats?.totalUsers || 0}
                icon={<People />}
                color={colors.secondary.main}
                delay={0.2}
              />
            </Grid>
          </>
        ) : (
          <>
            <Grid item xs={12} sm={6} md={3}>
              <AnimatedStatCard
                title="Total Properties"
                value={stats?.totalProperties || 0}
                icon={<Home />}
                color={colors.primary.main}
                delay={0}
              />
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <AnimatedStatCard
                title="Total Rooms"
                value={stats?.totalRooms || 0}
                icon={<MeetingRoom />}
                color={colors.success.main}
                delay={0.1}
              />
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <AnimatedStatCard
                title="Occupied Rooms"
                value={stats?.occupiedRooms || 0}
                icon={<CheckCircle />}
                color={colors.secondary.main}
                delay={0.2}
              />
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <AnimatedStatCard
                title="Vacant Rooms"
                value={stats?.vacantRooms || 0}
                icon={<Cancel />}
                color={colors.error.main}
                delay={0.3}
              />
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <AnimatedStatCard
                title="Total Tenants"
                value={stats?.totalTenants || 0}
                icon={<People />}
                color={colors.info.main}
                delay={0.4}
              />
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <AnimatedStatCard
                title="Active Tenants"
                value={stats?.activeTenants || 0}
                icon={<CheckCircle />}
                color={colors.success.main}
                delay={0.5}
              />
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <AnimatedStatCard
                title="Occupancy Rate"
                value={`${occupancyRate}%`}
                icon={<TrendingUp />}
                color={colors.warning.main}
                delay={0.6}
              />
            </Grid>
          </>
        )}

        {/* Charts Section - Only for PG Owners */}
        {!isSuperAdmin && stats?.totalRooms > 0 && (
          <>
            <Grid item xs={12} md={6}>
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.7 }}
              >
                <Paper elevation={2} sx={{ p: 3, borderRadius: 3 }}>
                  <Typography variant="h6" gutterBottom sx={{ fontWeight: 600, mb: 3 }}>
                    Room Status Overview
                  </Typography>
                  <ResponsiveContainer width="100%" height={250}>
                    <PieChart>
                      <Pie
                        data={roomStatusData}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={({ name, value }) => `${name}: ${value}`}
                        outerRadius={80}
                        fill="#8884d8"
                        dataKey="value"
                      >
                        {roomStatusData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip />
                      <Legend />
                    </PieChart>
                  </ResponsiveContainer>
                </Paper>
              </motion.div>
            </Grid>

            <Grid item xs={12} md={6}>
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.8 }}
              >
                <Paper elevation={2} sx={{ p: 3, borderRadius: 3 }}>
                  <Typography variant="h6" gutterBottom sx={{ fontWeight: 600, mb: 3 }}>
                    Tenant Status
                  </Typography>
                  <ResponsiveContainer width="100%" height={250}>
                    <PieChart>
                      <Pie
                        data={tenantStatusData}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={({ name, value }) => `${name}: ${value}`}
                        outerRadius={80}
                        fill="#8884d8"
                        dataKey="value"
                      >
                        {tenantStatusData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip />
                      <Legend />
                    </PieChart>
                  </ResponsiveContainer>
                </Paper>
              </motion.div>
            </Grid>
          </>
        )}
      </Grid>
    </Layout>
  );
};

export default Dashboard;
