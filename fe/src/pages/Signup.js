import React, { useState } from 'react';
import {
  Container,
  Paper,
  TextField,
  Button,
  Typography,
  Box,
  Alert,
  Stepper,
  Step,
  StepLabel,
  Grid,
  Link,
  InputAdornment,
  IconButton,
  Divider,
} from '@mui/material';
import {
  PersonOutline,
  EmailOutlined,
  PhoneOutlined,
  LockOutlined,
  BusinessOutlined,
  LocationOnOutlined,
  Visibility,
  VisibilityOff,
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5154';

const Signup = () => {
  const navigate = useNavigate();
  const { updateUser } = useAuth();
  const [activeStep, setActiveStep] = useState(0);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  
  // User details
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [phone, setPhone] = useState('');
  
  // Organization details
  const [orgName, setOrgName] = useState('');
  const [orgAddress, setOrgAddress] = useState('');
  const [orgEmail, setOrgEmail] = useState('');
  const [orgPhone, setOrgPhone] = useState('');
  
  const steps = ['Personal Information', 'Organization Details'];
  
  const validateEmail = (email) => {
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!regex.test(email)) {
      return 'Please enter a valid email address';
    }
    return '';
  };
  
  const validatePhone = (phone) => {
    const regex = /^[+]?[(]?[0-9]{3}[)]?[-\s.]?[0-9]{3}[-\s.]?[0-9]{4,6}$/;
    if (!regex.test(phone)) {
      return 'Please enter a valid phone number';
    }
    return '';
  };
  
  const validatePassword = (pwd) => {
    if (pwd.length < 8) {
      return 'Password must be at least 8 characters long';
    }
    if (!/[A-Z]/.test(pwd)) {
      return 'Password must contain at least one uppercase letter';
    }
    if (!/[0-9]/.test(pwd)) {
      return 'Password must contain at least one number';
    }
    if (!/[!@#$%^&*(),.?":{}|<>]/.test(pwd)) {
      return 'Password must contain at least one special character';
    }
    return '';
  };
  
  const handleNext = () => {
    setError('');
    
    if (activeStep === 0) {
      // Validate personal information
      if (!name || !email || !password || !confirmPassword || !phone) {
        setError('Please fill in all fields');
        return;
      }
      
      // Email validation
      const emailError = validateEmail(email);
      if (emailError) {
        setError(emailError);
        return;
      }
      
      // Phone validation
      const phoneError = validatePhone(phone);
      if (phoneError) {
        setError(phoneError);
        return;
      }
      
      if (password !== confirmPassword) {
        setError('Passwords do not match');
        return;
      }
      
      const passwordError = validatePassword(password);
      if (passwordError) {
        setError(passwordError);
        return;
      }
      
      setActiveStep(1);
    } else {
      // Validate organization details
      if (!orgName || !orgAddress || !orgEmail || !orgPhone) {
        setError('Please fill in all organization details');
        return;
      }
      
      // Org email validation
      const orgEmailError = validateEmail(orgEmail);
      if (orgEmailError) {
        setError(orgEmailError);
        return;
      }
      
      // Org phone validation
      const orgPhoneError = validatePhone(orgPhone);
      if (orgPhoneError) {
        setError(orgPhoneError);
        return;
      }
      
      handleSignup();
    }
  };
  
  const handleBack = () => {
    setError('');
    setActiveStep(0);
  };
  
  const handleSignup = async () => {
    setLoading(true);
    setError('');
    
    try {
      const response = await axios.post(`${API_URL}/api/auth/signup`, {
        name,
        email,
        password,
        phone,
        organizationName: orgName,
        organizationAddress: orgAddress,
        organizationContactEmail: orgEmail,
        organizationContactPhone: orgPhone,
      });
      
      // Store token and update AuthContext
      localStorage.setItem('token', response.data.token);
      updateUser(response.data.user);
      
      // Redirect to dashboard
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Signup failed. Please try again.');
      setLoading(false);
    }
  };
  
  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        position: 'relative',
        overflow: 'hidden',
        py: 6,
        '&::before': {
          content: '""',
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundImage: 'url(https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?q=80&w=2070&auto=format&fit=crop)',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          filter: 'blur(4px)',
          transform: 'scale(1.1)',
          zIndex: 0,
        },
        '&::after': {
          content: '""',
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'linear-gradient(135deg, rgba(102, 126, 234, 0.85) 0%, rgba(118, 75, 162, 0.85) 50%, rgba(139, 92, 246, 0.8) 100%)',
          zIndex: 1,
          animation: 'pulse 4s ease-in-out infinite',
        },
        '@keyframes pulse': {
          '0%, 100%': { opacity: 1 },
          '50%': { opacity: 0.95 },
        },
      }}
    >
      <Container component="main" maxWidth="md" sx={{ position: 'relative', zIndex: 2 }}>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <Paper 
            elevation={0} 
            sx={{ 
              p: 6, 
              width: '100%',
              borderRadius: 5,
              background: '#ffffff',
              border: '1px solid rgba(255, 255, 255, 0.3)',
              boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1)',
            }}
          >
            <Typography 
              component="h1" 
              variant="h4" 
              align="center" 
              sx={{
                fontWeight: 800,
                background: 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                mb: 1,
                letterSpacing: '-0.02em',
              }}
            >
              Create Your PG Account
            </Typography>
            <Typography 
              variant="body2" 
              align="center" 
              color="text.secondary"
              sx={{
                fontWeight: 500,
                fontSize: '0.9375rem',
                mb: 4,
              }}
            >
              Sign up to start managing your property
            </Typography>
          
          <Stepper 
            activeStep={activeStep} 
            sx={{ 
              mt: 4, 
              mb: 4,
              '& .MuiStepLabel-root .Mui-completed': {
                color: 'primary.main',
              },
              '& .MuiStepLabel-root .Mui-active': {
                color: 'primary.main',
              },
              '& .MuiStepConnector-line': {
                borderTopWidth: 2,
              },
            }}
          >
            {steps.map((label) => (
              <Step key={label}>
                <StepLabel 
                  sx={{
                    '& .MuiStepLabel-label': {
                      fontWeight: 600,
                    }
                  }}
                >
                  {label}
                </StepLabel>
              </Step>
            ))}
          </Stepper>
          
          {error && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
            >
              <Alert 
                severity="error" 
                sx={{ 
                  mb: 3, 
                  borderRadius: 3,
                  border: '2px solid',
                  borderColor: 'error.light',
                  fontWeight: 500,
                }}
              >
                {error}
              </Alert>
            </motion.div>
          )}
          
          {activeStep === 0 && (
            <Box>
              <Typography 
                variant="h6" 
                sx={{
                  fontWeight: 700,
                  mb: 3,
                  color: 'slate.900',
                }}
              >
                Your Information
              </Typography>
              <Box>
                <TextField
                  required
                  fullWidth
                  label="Full Name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  sx={{
                    mb: 3,
                    '& .MuiOutlinedInput-root': {
                      backgroundColor: 'white',
                    },
                    '& input:-webkit-autofill': {
                      WebkitBoxShadow: '0 0 0 100px white inset !important',
                      WebkitTextFillColor: 'inherit !important',
                      transition: 'background-color 5000s ease-in-out 0s',
                    },
                  }}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <PersonOutline sx={{ color: 'primary.main' }} />
                      </InputAdornment>
                    ),
                  }}
                />
                <TextField
                  required
                  fullWidth
                  label="Email Address"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  sx={{
                    mb: 3,
                    '& .MuiOutlinedInput-root': {
                      backgroundColor: 'white',
                    },
                    '& input:-webkit-autofill': {
                      WebkitBoxShadow: '0 0 0 100px white inset !important',
                      WebkitTextFillColor: 'inherit !important',
                      transition: 'background-color 5000s ease-in-out 0s',
                    },
                  }}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <EmailOutlined sx={{ color: 'primary.main' }} />
                      </InputAdornment>
                    ),
                  }}
                />
                <TextField
                  required
                  fullWidth
                  label="Phone Number"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  sx={{
                    mb: 3,
                    '& .MuiOutlinedInput-root': {
                      backgroundColor: 'white',
                    },
                    '& input:-webkit-autofill': {
                      WebkitBoxShadow: '0 0 0 100px white inset !important',
                      WebkitTextFillColor: 'inherit !important',
                      transition: 'background-color 5000s ease-in-out 0s',
                    },
                  }}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <PhoneOutlined sx={{ color: 'primary.main' }} />
                      </InputAdornment>
                    ),
                  }}
                />
                
                <Divider sx={{ my: 3 }}>
                  <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600, fontSize: '0.8125rem' }}>
                    Security
                  </Typography>
                </Divider>
                
                <Grid container spacing={3}>
                  <Grid item xs={12} sm={6}>
                    <TextField
                      required
                      fullWidth
                      label="Password"
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      helperText="Min 8 chars, 1 uppercase, 1 number, 1 special char"
                      sx={{
                        '& .MuiOutlinedInput-root': {
                          backgroundColor: 'white',
                        },
                        '& input:-webkit-autofill': {
                          WebkitBoxShadow: '0 0 0 100px white inset !important',
                          WebkitTextFillColor: 'inherit !important',
                          transition: 'background-color 5000s ease-in-out 0s',
                        },
                      }}
                      InputProps={{
                        startAdornment: (
                          <InputAdornment position="start">
                            <LockOutlined sx={{ color: 'primary.main' }} />
                          </InputAdornment>
                        ),
                        endAdornment: (
                          <InputAdornment position="end">
                            <IconButton
                              onClick={() => setShowPassword(!showPassword)}
                              edge="end"
                              sx={{
                                '&:hover': {
                                  bgcolor: 'rgba(99, 102, 241, 0.08)',
                                }
                              }}
                            >
                              {showPassword ? <VisibilityOff /> : <Visibility />}
                            </IconButton>
                          </InputAdornment>
                        ),
                      }}
                    />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <TextField
                      required
                      fullWidth
                      label="Confirm Password"
                      type={showConfirmPassword ? 'text' : 'password'}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      sx={{
                        '& .MuiOutlinedInput-root': {
                          backgroundColor: 'white',
                        },
                        '& input:-webkit-autofill': {
                          WebkitBoxShadow: '0 0 0 100px white inset !important',
                          WebkitTextFillColor: 'inherit !important',
                          transition: 'background-color 5000s ease-in-out 0s',
                        },
                      }}
                      InputProps={{
                        startAdornment: (
                          <InputAdornment position="start">
                            <LockOutlined sx={{ color: 'primary.main' }} />
                          </InputAdornment>
                        ),
                        endAdornment: (
                          <InputAdornment position="end">
                            <IconButton
                              onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                              edge="end"
                              sx={{
                                '&:hover': {
                                  bgcolor: 'rgba(99, 102, 241, 0.08)',
                                }
                              }}
                            >
                              {showConfirmPassword ? <VisibilityOff /> : <Visibility />}
                            </IconButton>
                          </InputAdornment>
                        ),
                      }}
                    />
                  </Grid>
                </Grid>
              </Box>
            </Box>
          )}
          
          {activeStep === 1 && (
            <Box>
              <Typography 
                variant="h6"
                sx={{
                  fontWeight: 700,
                  mb: 3,
                  color: 'slate.900',
                }}
              >
                PG/Organization Details
              </Typography>
              <Box>
                <TextField
                  required
                  fullWidth
                  label="PG/Organization Name"
                  value={orgName}
                  onChange={(e) => setOrgName(e.target.value)}
                  sx={{
                    mb: 3,
                    '& .MuiOutlinedInput-root': {
                      backgroundColor: 'white',
                    },
                    '& input:-webkit-autofill': {
                      WebkitBoxShadow: '0 0 0 100px white inset !important',
                      WebkitTextFillColor: 'inherit !important',
                      transition: 'background-color 5000s ease-in-out 0s',
                    },
                  }}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <BusinessOutlined sx={{ color: 'primary.main' }} />
                      </InputAdornment>
                    ),
                  }}
                />
                <TextField
                  required
                  fullWidth
                  label="Address"
                  multiline
                  rows={2}
                  value={orgAddress}
                  onChange={(e) => setOrgAddress(e.target.value)}
                  sx={{
                    mb: 3,
                    '& .MuiOutlinedInput-root': {
                      backgroundColor: 'white',
                    },
                    '& textarea:-webkit-autofill': {
                      WebkitBoxShadow: '0 0 0 100px white inset !important',
                      WebkitTextFillColor: 'inherit !important',
                      transition: 'background-color 5000s ease-in-out 0s',
                    },
                  }}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <LocationOnOutlined sx={{ color: 'primary.main' }} />
                      </InputAdornment>
                    ),
                  }}
                />
                
                <Divider sx={{ my: 3 }}>
                  <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600, fontSize: '0.8125rem' }}>
                    Contact Information
                  </Typography>
                </Divider>
                
                <Grid container spacing={3}>
                  <Grid item xs={12} sm={6}>
                    <TextField
                      required
                      fullWidth
                      label="Contact Email"
                      type="email"
                      value={orgEmail}
                      onChange={(e) => setOrgEmail(e.target.value)}
                      sx={{
                        '& .MuiOutlinedInput-root': {
                          backgroundColor: 'white',
                        },
                        '& input:-webkit-autofill': {
                          WebkitBoxShadow: '0 0 0 100px white inset !important',
                          WebkitTextFillColor: 'inherit !important',
                          transition: 'background-color 5000s ease-in-out 0s',
                        },
                      }}
                      InputProps={{
                        startAdornment: (
                          <InputAdornment position="start">
                            <EmailOutlined sx={{ color: 'primary.main' }} />
                          </InputAdornment>
                        ),
                      }}
                    />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <TextField
                      required
                      fullWidth
                      label="Contact Phone"
                      value={orgPhone}
                      onChange={(e) => setOrgPhone(e.target.value)}
                      sx={{
                        '& .MuiOutlinedInput-root': {
                          backgroundColor: 'white',
                        },
                        '& input:-webkit-autofill': {
                          WebkitBoxShadow: '0 0 0 100px white inset !important',
                          WebkitTextFillColor: 'inherit !important',
                          transition: 'background-color 5000s ease-in-out 0s',
                        },
                      }}
                      InputProps={{
                        startAdornment: (
                          <InputAdornment position="start">
                            <PhoneOutlined sx={{ color: 'primary.main' }} />
                          </InputAdornment>
                        ),
                      }}
                    />
                  </Grid>
                </Grid>
              </Box>
            </Box>
          )}
          
          <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 5, gap: 2 }}>
            <Button
              disabled={activeStep === 0}
              onClick={handleBack}
              sx={{
                py: 1.5,
                px: 4,
                fontWeight: 600,
                borderRadius: 3,
              }}
            >
              Back
            </Button>
            <Button
              variant="contained"
              onClick={handleNext}
              disabled={loading}
              sx={{
                py: 1.5,
                px: 4,
                fontWeight: 700,
                borderRadius: 3,
                boxShadow: '0 10px 25px -5px rgba(99, 102, 241, 0.3)',
                '&:hover': {
                  boxShadow: '0 20px 25px -5px rgba(99, 102, 241, 0.4)',
                }
              }}
            >
              {activeStep === steps.length - 1 ? (loading ? 'Creating Account...' : 'Create Account') : 'Next'}
            </Button>
          </Box>
          
          <Box sx={{ mt: 4, textAlign: 'center' }}>
            <Typography 
              variant="body2"
              color="text.secondary"
              sx={{ fontWeight: 500 }}
            >
              Already have an account?{' '}
              <Link
                component="button"
                variant="body2"
                onClick={() => navigate('/login')}
                sx={{
                  cursor: 'pointer',
                  fontWeight: 700,
                  color: 'primary.main',
                  textDecoration: 'none',
                  transition: 'all 0.2s',
                  '&:hover': {
                    textDecoration: 'underline',
                    color: 'primary.dark',
                  },
                }}
              >
                Sign in
              </Link>
            </Typography>
          </Box>
        </Paper>
        
        <Typography
          variant="caption"
          sx={{
            display: 'block',
            textAlign: 'center',
            color: 'white',
            mt: 4,
            opacity: 0.9,
            fontWeight: 500,
            textShadow: '0 2px 4px rgba(0,0,0,0.2)',
          }}
        >
          © 2026 PG Management System. All rights reserved.
        </Typography>
      </motion.div>
    </Container>
    </Box>
  );
};

export default Signup;
