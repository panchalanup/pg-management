import React from 'react';
import { Card, CardContent, Typography, Box } from '@mui/material';
import { motion } from 'framer-motion';

const AnimatedStatCard = ({ title, value, icon, color, gradient, delay = 0 }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay, ease: [0.4, 0, 0.2, 1] }}
      whileHover={{ 
        y: -8, 
        scale: 1.02,
        transition: { duration: 0.3, ease: [0.4, 0, 0.2, 1] } 
      }}
    >
      <Card
        sx={{
          background: gradient || `linear-gradient(135deg, ${color}08 0%, ${color}18 100%)`,
          border: `2px solid ${color}25`,
          position: 'relative',
          overflow: 'hidden',
          borderRadius: 4,
          boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px -1px rgba(0, 0, 0, 0.1)',
          transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
          '&:hover': {
            boxShadow: `0 10px 25px -5px ${color}30, 0 8px 10px -6px rgba(0, 0, 0, 0.1)`,
            borderColor: color,
          },
          '&::before': {
            content: '""',
            position: 'absolute',
            top: 0,
            right: 0,
            width: '120px',
            height: '120px',
            background: `radial-gradient(circle, ${color}15 0%, transparent 70%)`,
            borderRadius: '50%',
            transform: 'translate(30%, -30%)',
          },
          '&::after': {
            content: '""',
            position: 'absolute',
            bottom: -20,
            left: -20,
            width: '80px',
            height: '80px',
            background: `radial-gradient(circle, ${color}10 0%, transparent 70%)`,
            borderRadius: '50%',
          },
        }}
      >
        <CardContent sx={{ p: 3 }}>
          <Box display="flex" justifyContent="space-between" alignItems="flex-start">
            <Box flex={1}>
              <Typography
                variant="body2"
                color="text.secondary"
                gutterBottom
                sx={{ 
                  fontWeight: 700, 
                  textTransform: 'uppercase', 
                  letterSpacing: '0.08em',
                  fontSize: '0.8125rem',
                  mb: 1.5,
                }}
              >
                {title}
              </Typography>
              <motion.div
                initial={{ scale: 0.5, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ 
                  duration: 0.5, 
                  delay: delay + 0.2,
                  ease: [0.4, 0, 0.2, 1]
                }}
              >
                <Typography 
                  variant="h3" 
                  sx={{ 
                    fontWeight: 800, 
                    color: color, 
                    mt: 0.5,
                    letterSpacing: '-0.02em',
                    fontSize: '2.5rem',
                  }}
                >
                  {value}
                </Typography>
              </motion.div>
            </Box>
            <motion.div
              initial={{ scale: 0, rotate: -180 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ 
                duration: 0.6, 
                delay: delay + 0.1,
                ease: [0.4, 0, 0.2, 1]
              }}
            >
              <Box
                sx={{
                  color: color,
                  fontSize: 56,
                  opacity: 0.9,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  background: `${color}15`,
                  borderRadius: 3,
                  p: 1.5,
                  transition: 'all 0.3s ease',
                  '&:hover': {
                    transform: 'rotate(10deg) scale(1.1)',
                    opacity: 1,
                  },
                }}
              >
                {icon}
              </Box>
            </motion.div>
          </Box>
        </CardContent>
      </Card>
    </motion.div>
  );
};

export default AnimatedStatCard;
