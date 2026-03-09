import React from 'react';
import { Box, Card, CardContent, Grid } from '@mui/material';
import Skeleton from 'react-loading-skeleton';
import 'react-loading-skeleton/dist/skeleton.css';

export const StatCardSkeleton = () => (
  <Card>
    <CardContent>
      <Box display="flex" justifyContent="space-between" alignItems="center">
        <Box flex={1}>
          <Skeleton width={100} height={20} />
          <Skeleton width={80} height={40} style={{ marginTop: 8 }} />
        </Box>
        <Skeleton circle width={50} height={50} />
      </Box>
    </CardContent>
  </Card>
);

export const TableSkeleton = ({ rows = 5, columns = 6 }) => (
  <Box>
    {[...Array(rows)].map((_, i) => (
      <Box key={i} display="flex" gap={2} mb={2}>
        {[...Array(columns)].map((_, j) => (
          <Skeleton key={j} width="100%" height={40} />
        ))}
      </Box>
    ))}
  </Box>
);

export const DashboardSkeleton = () => (
  <Box>
    <Skeleton width={200} height={40} style={{ marginBottom: 24 }} />
    <Grid container spacing={3}>
      {[1, 2, 3, 4].map((i) => (
        <Grid item xs={12} sm={6} md={3} key={i}>
          <StatCardSkeleton />
        </Grid>
      ))}
    </Grid>
  </Box>
);

const LoadingSkeleton = {
  StatCardSkeleton,
  TableSkeleton,
  DashboardSkeleton,
};

export default LoadingSkeleton;
