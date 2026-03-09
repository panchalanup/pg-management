import React, { useState, useRef, useEffect } from 'react';
import {
  AppBar,
  Box,
  Toolbar,
  Typography,
  Button,
  Container,
  Drawer,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  ListItemButton,
  Avatar,
  Divider,
  IconButton,
  Menu,
  MenuItem,
  Badge,
} from '@mui/material';
import {
  Dashboard as DashboardIcon,
  Business as BusinessIcon,
  Home as HomeIcon,
  MeetingRoom as RoomIcon,
  People as PeopleIcon,
  PersonAdd as PersonAddIcon,
  Person as PersonIcon,
  Settings as SettingsIcon,
  ExitToApp as LogoutIcon,
  KeyboardArrowDown,
  NotificationsNoneOutlined as NotificationsIcon,
  Search as SearchIcon,
} from '@mui/icons-material';
import { useNavigate, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import CommandPalette from './CommandPalette';

const drawerWidth = 270;

const Layout = ({ children }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout, isSuperAdmin, isPGOwner, isStaff } = useAuth();
  const [anchorEl, setAnchorEl] = useState(null);
  const [commandPaletteOpen, setCommandPaletteOpen] = useState(false);
  const hasAnimated = useRef(false);

  useEffect(() => {
    const down = (e) => {
      if (e.key === 'k' && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setCommandPaletteOpen(true);
      }
    };
    document.addEventListener('keydown', down);
    return () => document.removeEventListener('keydown', down);
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/login');
    setAnchorEl(null);
  };

  const handleMenuOpen = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const getInitials = (name) => {
    if (!name) return 'U';
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .substring(0, 2);
  };

  const isActive = (path) => location.pathname === path;

  const menuSections = [
    {
      label: 'HOME',
      items: [
        { text: 'Dashboard', icon: <DashboardIcon />, path: '/dashboard', roles: ['all'] },
      ]
    },
    {
      label: 'MANAGEMENT',
      items: [
        { text: 'Organizations', icon: <BusinessIcon />, path: '/organizations', roles: ['SuperAdmin'] },
        { text: 'Properties', icon: <HomeIcon />, path: '/properties', roles: ['PGOwner'] },
        { text: 'Rooms', icon: <RoomIcon />, path: '/rooms', roles: ['PGOwner', 'Staff'] },
        { text: 'Tenants', icon: <PeopleIcon />, path: '/tenants', roles: ['PGOwner', 'Staff'] },
        { text: 'Users', icon: <PersonAddIcon />, path: '/users', roles: ['SuperAdmin', 'PGOwner'] },
      ]
    },
    {
      label: 'SETTINGS',
      items: [
        { text: 'Profile', icon: <PersonIcon />, path: '/profile', roles: ['all'] },
        { text: 'Settings', icon: <SettingsIcon />, path: '/settings/organization', roles: ['PGOwner'] },
      ]
    }
  ];

  const menuItems = [
    { text: 'Dashboard', icon: <DashboardIcon />, path: '/dashboard', roles: ['all'] },
    { text: 'Organizations', icon: <BusinessIcon />, path: '/organizations', roles: ['SuperAdmin'] },
    { text: 'Properties', icon: <HomeIcon />, path: '/properties', roles: ['PGOwner'] },
    { text: 'Rooms', icon: <RoomIcon />, path: '/rooms', roles: ['PGOwner', 'Staff'] },
    { text: 'Tenants', icon: <PeopleIcon />, path: '/tenants', roles: ['PGOwner', 'Staff'] },
    { text: 'Users', icon: <PersonAddIcon />, path: '/users', roles: ['SuperAdmin', 'PGOwner'] },
    { text: 'Profile', icon: <PersonIcon />, path: '/profile', roles: ['all'] },
    { text: 'Settings', icon: <SettingsIcon />, path: '/settings/organization', roles: ['PGOwner'] },
  ];

  const filteredMenuItems = menuItems.filter(
    (item) => item.roles.includes('all') || item.roles.includes(user?.roleName)
  );

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh' }}>
      <AppBar
        position="fixed"
        elevation={0}
        sx={{
          zIndex: (theme) => theme.zIndex.drawer + 1,
          background: 'rgba(255, 255, 255, 0.8)',
          backdropFilter: 'blur(20px)',
          WebkitBackdropFilter: 'blur(20px)',
          borderBottom: '1px solid',
          borderColor: 'rgba(0, 0, 0, 0.06)',
          boxShadow: '0 1px 3px rgba(0, 0, 0, 0.05)',
        }}
      >
        <Toolbar sx={{ minHeight: '64px !important', px: 3 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <Box
              component="img"
              src="/logo.png"
              alt="PG Management"
              sx={{ height: 32, display: { xs: 'none', sm: 'block' } }}
              onError={(e) => {
                e.target.style.display = 'none';
              }}
            />
            <Typography
              variant="h6"
              component="div"
              sx={{
                background: 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                fontWeight: 800,
                letterSpacing: '-0.01em',
                fontSize: '1.125rem',
              }}
            >
              PG Management
            </Typography>
          </Box>

          <Box sx={{ flexGrow: 1, display: 'flex', justifyContent: 'center', px: 4 }}>
            <Box
              onClick={() => setCommandPaletteOpen(true)}
              sx={{
                display: { xs: 'none', md: 'flex' },
                alignItems: 'center',
                gap: 1.5,
                px: 3,
                py: 1.25,
                maxWidth: 480,
                width: '100%',
                background: 'rgba(255, 255, 255, 0.6)',
                backdropFilter: 'blur(10px)',
                border: '1px solid',
                borderColor: 'rgba(99, 102, 241, 0.15)',
                borderRadius: '10px',
                cursor: 'pointer',
                transition: 'all 0.2s ease',
                '&:hover': {
                  background: 'rgba(255, 255, 255, 0.8)',
                  borderColor: 'rgba(99, 102, 241, 0.3)',
                  boxShadow: '0 4px 12px rgba(99, 102, 241, 0.1)',
                },
              }}
            >
              <SearchIcon sx={{ fontSize: 20, color: '#9CA3AF' }} />
              <Typography
                sx={{
                  fontSize: '0.875rem',
                  color: '#9CA3AF',
                  flexGrow: 1,
                  fontWeight: 500,
                }}
              >
                Search...
              </Typography>
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 0.5,
                  px: 1.5,
                  py: 0.5,
                  background: 'rgba(99, 102, 241, 0.08)',
                  borderRadius: '6px',
                  fontSize: '0.75rem',
                  fontWeight: 600,
                  color: '#6366f1',
                }}
              >
                <span>⌘</span>
                <span>K</span>
              </Box>
            </Box>
          </Box>

          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <Button
              onClick={handleMenuOpen}
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 1,
                textTransform: 'none',
                color: 'text.primary',
                minWidth: 'auto',
                p: 0,
              }}
              endIcon={<KeyboardArrowDown sx={{ ml: -0.5 }} />}
            >
              <Avatar
                sx={{
                  width: 40,
                  height: 40,
                  background: 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)',
                  fontWeight: 700,
                  fontSize: '0.9375rem',
                  border: '2px solid',
                  borderColor: 'rgba(99, 102, 241, 0.1)',
                  boxShadow: '0 2px 8px rgba(99, 102, 241, 0.3)',
                  transition: 'all 0.3s ease',
                  '&:hover': {
                    boxShadow: '0 4px 12px rgba(99, 102, 241, 0.4)',
                    transform: 'scale(1.05)',
                  },
                }}
              >
                {getInitials(user?.name)}
              </Avatar>
              <Typography variant="body2" sx={{ display: { xs: 'none', sm: 'block' }, fontWeight: 600, ml: 1 }}>
                {user?.name}
              </Typography>
            </Button>
          </Box>

          <Menu
            anchorEl={anchorEl}
            open={Boolean(anchorEl)}
            onClose={handleMenuClose}
            transformOrigin={{ horizontal: 'right', vertical: 'top' }}
            anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
            PaperProps={{
              elevation: 3,
              sx: {
                mt: 1,
                minWidth: 200,
                borderRadius: 2,
              },
            }}
          >
            <Box sx={{ px: 3, py: 2, borderBottom: 1, borderColor: 'divider', bgcolor: 'grey.50' }}>
              <Typography variant="subtitle2" fontWeight={700} color="slate.900">
                {user?.name}
              </Typography>
              <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 500 }}>
                {user?.email}
              </Typography>
            </Box>
            <MenuItem
              onClick={() => {
                navigate('/profile');
                handleMenuClose();
              }}
              sx={{
                py: 1.5,
                px: 2,
                '&:hover': {
                  bgcolor: 'rgba(99, 102, 241, 0.08)',
                },
              }}
            >
              <ListItemIcon>
                <PersonIcon fontSize="small" sx={{ color: '#6366f1' }} />
              </ListItemIcon>
              <Typography variant="body2" sx={{ fontWeight: 500, color: '#1F2937' }}>
                Profile Settings
              </Typography>
            </MenuItem>
            {isPGOwner && (
              <MenuItem
                onClick={() => {
                  navigate('/settings/organization');
                  handleMenuClose();
                }}
                sx={{
                  py: 1.5,
                  px: 2,
                  '&:hover': {
                    bgcolor: 'rgba(99, 102, 241, 0.08)',
                  },
                }}
              >
                <ListItemIcon>
                  <SettingsIcon fontSize="small" sx={{ color: '#6366f1' }} />
                </ListItemIcon>
                <Typography variant="body2" sx={{ fontWeight: 500, color: '#1F2937' }}>
                  Organization Settings
                </Typography>
              </MenuItem>
            )}
            <Divider sx={{ my: 1 }} />
            <MenuItem 
              onClick={handleLogout}
              sx={{
                py: 1.5,
                px: 2,
                '&:hover': {
                  bgcolor: 'rgba(239, 68, 68, 0.08)',
                },
              }}
            >
              <ListItemIcon>
                <LogoutIcon fontSize="small" sx={{ color: '#EF4444' }} />
              </ListItemIcon>
              <Typography variant="body2" sx={{ fontWeight: 500, color: '#EF4444' }}>
                Logout
              </Typography>
            </MenuItem>
          </Menu>
        </Toolbar>
      </AppBar>

      <Drawer
        variant="permanent"
        sx={{
          width: drawerWidth,
          flexShrink: 0,
          [`& .MuiDrawer-paper`]: {
            width: drawerWidth,
            boxSizing: 'border-box',
            borderRight: '1px solid',
            borderColor: 'rgba(0, 0, 0, 0.06)',
            background: '#FFFFFF',
            boxShadow: '4px 0 20px rgba(0, 0, 0, 0.04)',
          },
        }}
      >
        <Toolbar sx={{ minHeight: '64px !important' }} />
        <Box sx={{ overflow: 'auto', py: 3 }}>
          {menuSections.map((section, sectionIndex) => {
            const filteredItems = section.items.filter(
              (item) => item.roles.includes('all') || item.roles.includes(user?.roleName)
            );

            if (filteredItems.length === 0) return null;

            return (
              <Box key={section.label} sx={{ mb: 2.5 }}>
                <Typography
                  variant="caption"
                  sx={{
                    px: 2,
                    py: 1,
                    mb: 0.5,
                    display: 'block',
                    color: '#9CA3AF',
                    fontWeight: 700,
                    fontSize: '0.6875rem',
                    letterSpacing: '0.8px',
                    textTransform: 'uppercase',
                  }}
                >
                  {section.label}
                </Typography>
                <List sx={{ px: 0, pt: 0 }}>
                  {filteredItems.map((item, index) => {
                    const active = isActive(item.path);
                    return (
                      <ListItem key={item.text} disablePadding sx={{ mb: 0.5 }}>
                        <ListItemButton
                          onClick={() => navigate(item.path)}
                          selected={active}
                          sx={{
                            borderRadius: '8px',
                            mx: 1,
                            py: 1.25,
                            px: 2,
                            minHeight: 48,
                            display: 'flex',
                            flexDirection: 'row',
                            alignItems: 'center',
                            justifyContent: 'flex-start',
                            transition: 'all 0.2s ease',
                            position: 'relative',
                            '&.Mui-selected': {
                              bgcolor: '#ECF2FF',
                              borderLeft: '4px solid #5D87FF',
                              transform: 'scale(1.02)',
                              boxShadow: '0 2px 8px rgba(93, 135, 255, 0.1)',
                              '&:hover': {
                                bgcolor: '#E8EFFE',
                                boxShadow: '0 4px 12px rgba(93, 135, 255, 0.15)',
                              },
                            },
                            '&:not(.Mui-selected)': {
                              bgcolor: 'transparent',
                              '&:hover': {
                                bgcolor: '#F6F9FC',
                                transform: 'translateX(2px)',
                              },
                            },
                          }}
                        >
                            <ListItemIcon
                              sx={{
                                minWidth: 40,
                                color: active ? '#5D87FF' : '#5A6C7D',
                                transition: 'transform 0.2s ease',
                                '.Mui-selected &': {
                                  transform: 'scale(1.1)',
                                },
                              }}
                            >
                              {item.icon}
                            </ListItemIcon>
                          <ListItemText
                            primary={item.text}
                            primaryTypographyProps={{
                              fontSize: '0.875rem',
                              fontWeight: active ? 600 : 500,
                              color: active ? '#5D87FF' : '#2A3547',
                            }}
                          />
                        </ListItemButton>
                      </ListItem>
                    );
                  })}
                </List>
              </Box>
            );
          })}
        </Box>

        <Box 
          sx={{ 
            mt: 'auto', 
            p: 2, 
            borderTop: '1px solid', 
            borderColor: 'rgba(0, 0, 0, 0.08)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            width: '100%',
          }}
        >
          <Typography 
            variant="caption" 
            sx={{ 
              color: '#6B7280', 
              display: 'block', 
              textAlign: 'center',
              fontWeight: 600,
              fontSize: '0.6875rem',
            }}
          >
            © 2026
          </Typography>
          <Typography 
            variant="caption" 
            sx={{ 
              color: '#9CA3AF', 
              display: 'block', 
              textAlign: 'center',
              fontSize: '0.625rem',
              mt: 0.5,
            }}
          >
            v1.0.0
          </Typography>
        </Box>
      </Drawer>

      <Box component="main" sx={{ flexGrow: 1, p: 3, bgcolor: '#F9FAFB' }}>
        <Toolbar />
        <Container maxWidth="xl">
          {children}
        </Container>
      </Box>

      <CommandPalette open={commandPaletteOpen} setOpen={setCommandPaletteOpen} />
    </Box>
  );
};

export default Layout;
