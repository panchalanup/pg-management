import React, { useState } from 'react';
import {
  Box,
  Paper,
  Typography,
  IconButton,
  Chip,
  Collapse,
  Badge,
} from '@mui/material';
import { Filter, ChevronDown, ChevronUp, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const FilterPanel = ({ 
  title = "Filters", 
  children, 
  activeFilters = [], 
  onClearFilter,
  onClearAll,
  resultCount,
  totalCount 
}) => {
  const [expanded, setExpanded] = useState(true);
  const activeFilterCount = activeFilters.length;

  return (
    <Paper
      elevation={0}
      sx={{
        mb: 3,
        borderRadius: 4,
        overflow: 'hidden',
        border: '2px solid',
        borderColor: activeFilterCount > 0 ? 'primary.main' : 'grey.200',
        background: activeFilterCount > 0 
          ? 'linear-gradient(135deg, rgba(99, 102, 241, 0.03) 0%, rgba(139, 92, 246, 0.06) 100%)'
          : 'white',
        transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
        boxShadow: activeFilterCount > 0 
          ? '0 4px 6px -1px rgba(99, 102, 241, 0.1), 0 2px 4px -2px rgba(99, 102, 241, 0.1)'
          : '0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px -1px rgba(0, 0, 0, 0.1)',
      }}
    >
      {/* Header */}
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          p: 2.5,
          cursor: 'pointer',
          background: activeFilterCount > 0 
            ? 'linear-gradient(135deg, rgba(99, 102, 241, 0.08) 0%, rgba(139, 92, 246, 0.10) 100%)'
            : 'transparent',
          transition: 'all 0.2s ease',
          '&:hover': {
            background: activeFilterCount > 0 
              ? 'linear-gradient(135deg, rgba(99, 102, 241, 0.12) 0%, rgba(139, 92, 246, 0.14) 100%)'
              : 'rgba(99, 102, 241, 0.04)',
          },
        }}
        onClick={() => setExpanded(!expanded)}
      >
        <Box display="flex" alignItems="center" gap={2}>
          <Badge 
            badgeContent={activeFilterCount} 
            color="primary"
            sx={{
              '& .MuiBadge-badge': {
                fontWeight: 700,
                fontSize: '0.75rem',
              }
            }}
          >
            <Filter 
              size={22} 
              color={activeFilterCount > 0 ? '#6366f1' : '#64748b'}
              strokeWidth={2.5}
            />
          </Badge>
          <Typography variant="h6" fontWeight={700} sx={{ fontSize: '1.125rem' }}>
            {title}
          </Typography>
          {resultCount !== undefined && totalCount !== undefined && (
            <Chip
              label={`${resultCount} of ${totalCount}`}
              size="small"
              sx={{
                fontWeight: 700,
                fontSize: '0.8125rem',
                background: 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)',
                color: 'white',
                height: 28,
                boxShadow: '0 2px 4px rgba(99, 102, 241, 0.2)',
              }}
            />
          )}
        </Box>
        <IconButton 
          size="small"
          sx={{
            transition: 'transform 0.2s ease',
            '&:hover': {
              bgcolor: 'rgba(99, 102, 241, 0.08)',
            }
          }}
        >
          {expanded ? <ChevronUp size={22} /> : <ChevronDown size={22} />}
        </IconButton>
      </Box>

      {/* Filter Controls */}
      <Collapse in={expanded}>
        <Box sx={{ p: 3, pt: 1 }}>
          {children}
        </Box>
      </Collapse>

      {/* Active Filters Chips */}
      <AnimatePresence>
        {activeFilterCount > 0 && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
          >
            <Box
              sx={{
                p: 3,
                pt: 1.5,
                display: 'flex',
                flexWrap: 'wrap',
                gap: 1.5,
                alignItems: 'center',
                borderTop: '1px solid',
                borderColor: 'grey.200',
                bgcolor: 'grey.50',
              }}
            >
              <Typography 
                variant="caption" 
                color="text.secondary" 
                sx={{
                  fontWeight: 700,
                  fontSize: '0.8125rem',
                  textTransform: 'uppercase',
                  letterSpacing: '0.05em',
                }}
              >
                Active Filters:
              </Typography>
              {activeFilters.map((filter, index) => (
                <motion.div
                  key={index}
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  exit={{ scale: 0 }}
                  transition={{ duration: 0.2 }}
                >
                  <Chip
                    label={`${filter.label}: ${filter.value}`}
                    onDelete={() => onClearFilter(filter.key)}
                    deleteIcon={<X size={16} />}
                    size="small"
                    sx={{
                      background: 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)',
                      color: 'white',
                      fontWeight: 600,
                      fontSize: '0.8125rem',
                      height: 32,
                      px: 1.5,
                      boxShadow: '0 2px 4px rgba(99, 102, 241, 0.2)',
                      '& .MuiChip-deleteIcon': {
                        color: 'rgba(255,255,255,0.8)',
                        transition: 'all 0.2s',
                        '&:hover': {
                          color: 'white',
                          transform: 'scale(1.1)',
                        },
                      },
                    }}
                  />
                </motion.div>
              ))}
              {activeFilterCount > 1 && (
                <Chip
                  label="Clear All"
                  onClick={onClearAll}
                  size="small"
                  variant="outlined"
                  color="error"
                  sx={{ 
                    fontWeight: 700,
                    fontSize: '0.8125rem',
                    height: 32,
                    borderWidth: 2,
                    '&:hover': {
                      borderWidth: 2,
                      bgcolor: 'error.light',
                      color: 'white',
                    }
                  }}
                />
              )}
            </Box>
          </motion.div>
        )}
      </AnimatePresence>
    </Paper>
  );
};

export default FilterPanel;
