import React from 'react';
import { Box, Typography, Button, Paper } from '@mui/material';
import { motion } from 'framer-motion';

const EmptyState = ({ icon, title, description, actionLabel, onAction }) => {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5 }}
    >
      <Paper
        elevation={0}
        sx={{
          p: 8,
          textAlign: 'center',
          background: 'linear-gradient(135deg, rgba(8,145,178,0.03) 0%, rgba(6,182,212,0.05) 100%)',
          border: '2px dashed',
          borderColor: 'primary.light',
          borderRadius: 4,
          position: 'relative',
          overflow: 'hidden',
          '&::before': {
            content: '""',
            position: 'absolute',
            top: '-50%',
            left: '-50%',
            width: '200%',
            height: '200%',
            background: 'radial-gradient(circle, rgba(8,145,178,0.05) 1px, transparent 1px)',
            backgroundSize: '30px 30px',
          },
        }}
      >
        <Box sx={{ position: 'relative', zIndex: 1 }}>
          {icon && (
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ duration: 0.5, delay: 0.2, type: 'spring', stiffness: 200 }}
            >
              <Box
                sx={{
                  fontSize: 80,
                  color: 'primary.main',
                  mb: 3,
                  opacity: 0.8,
                  display: 'inline-flex',
                  p: 3,
                  borderRadius: '50%',
                  background: 'linear-gradient(135deg, rgba(8,145,178,0.1) 0%, rgba(6,182,212,0.15) 100%)',
                }}
              >
                {icon}
              </Box>
            </motion.div>
          )}
          <Typography
            variant="h5"
            gutterBottom
            sx={{ fontWeight: 700, color: 'text.primary', mb: 2 }}
          >
            {title}
          </Typography>
          <Typography
            variant="body1"
            color="text.secondary"
            sx={{ mb: 4, maxWidth: 500, mx: 'auto', lineHeight: 1.7 }}
          >
            {description}
          </Typography>
          {actionLabel && onAction && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.4 }}
            >
              <Button
                variant="contained"
                size="large"
                onClick={onAction}
                sx={{
                  px: 4,
                  py: 1.5,
                  fontSize: '1rem',
                  fontWeight: 600,
                  boxShadow: '0 4px 14px rgba(8,145,178,0.3)',
                  '&:hover': {
                    boxShadow: '0 6px 20px rgba(8,145,178,0.4)',
                  },
                }}
              >
                {actionLabel}
              </Button>
            </motion.div>
          )}
        </Box>
      </Paper>
    </motion.div>
  );
};

export default EmptyState;
