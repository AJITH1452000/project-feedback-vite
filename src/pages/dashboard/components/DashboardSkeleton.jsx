import Box from '@mui/material/Box';
import Skeleton from '@mui/material/Skeleton';
import { execPage, kpiGridStyles, overviewRowStyles } from '../../../styles/executiveDashboard.js';

export default function DashboardSkeleton() {
  return (
    <Box sx={execPage.root} aria-busy="true" aria-label="Loading dashboard">
      {/* Welcome skeleton */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2 }}>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.75 }}>
          <Skeleton variant="text" width={240} height={34} />
          <Skeleton variant="text" width={300} height={20} />
        </Box>
        <Box sx={{ display: 'flex', gap: 1.25 }}>
          <Skeleton variant="rounded" width={155} height={40} sx={{ borderRadius: 999 }} />
          <Skeleton variant="rounded" width={150} height={40} sx={{ borderRadius: 999 }} />
        </Box>
      </Box>

      {/* 4 KPI cards */}
      <Box sx={kpiGridStyles.grid}>
        {[0, 1, 2, 3].map((idx) => (
          <Skeleton key={idx} variant="rounded" height={146} sx={{ borderRadius: '18px' }} />
        ))}
      </Box>

      {/* 60:40 Overview + Needs Attention */}
      <Box sx={overviewRowStyles.split}>
        <Skeleton variant="rounded" height={340} sx={{ borderRadius: '20px' }} />
        <Skeleton variant="rounded" height={340} sx={{ borderRadius: '20px' }} />
      </Box>

      {/* Project Workspace */}
      <Skeleton variant="rounded" height={420} sx={{ borderRadius: '20px' }} />

      {/* Recent Feedback */}
      <Skeleton variant="rounded" height={180} sx={{ borderRadius: '20px' }} />
    </Box>
  );
}
