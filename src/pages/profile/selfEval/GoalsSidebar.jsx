import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import LinearProgress from '@mui/material/LinearProgress';
import Typography from '@mui/material/Typography';
import { alpha } from '@mui/material/styles';
import { CheckCircle2, Circle, ClipboardCheck } from 'lucide-react';
import { f1 } from '../../../data/selectors.js';
import { cardSurface, isGoalComplete } from './helpers.js';

export default function GoalsSidebar({
  goals,
  entries,
  selectedIndex,
  onSelect,
  completedCount,
  completionPct,
  allComplete,
  weightedScore,
  performancePct,
}) {
  return (
    <Box sx={(theme) => ({ ...cardSurface(theme), p: { xs: 2, sm: 2.5 }, position: { lg: 'sticky' }, top: { lg: 84 } })}>
      <Box display="flex" alignItems="center" justifyContent="space-between" mb={2}>
        <Box display="flex" alignItems="center" gap={1}>
          <ClipboardCheck size={18} color="#6754EB" />
          <Typography variant="h4" fontWeight={700}>My Goals</Typography>
        </Box>
        <Chip
          size="small"
          label={`${completedCount} / ${goals.length}`}
          sx={{
            fontWeight: 700,
            bgcolor: allComplete ? alpha('#10B981', 0.14) : alpha('#6754EB', 0.1),
            color: allComplete ? '#10B981' : '#6754EB',
          }}
        />
      </Box>

      <Box
        sx={(theme) => ({
          p: 1.75,
          mb: 2,
          borderRadius: '12px',
          bgcolor: theme.palette.surface.subtle,
          border: `1px solid ${theme.palette.surface.border}`,
        })}
      >
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={0.75}>
          <Typography variant="caption" fontWeight={600} color="text.secondary">
            {completedCount} of {goals.length} goals completed
          </Typography>
          <Typography variant="caption" fontWeight={700} color={allComplete ? '#10B981' : '#6754EB'}>
            {completionPct}%
          </Typography>
        </Box>
        <LinearProgress
          variant="determinate"
          value={completionPct}
          sx={(theme) => ({
            height: 7,
            borderRadius: 999,
            bgcolor: theme.palette.surface.muted,
            '& .MuiLinearProgress-bar': {
              borderRadius: 999,
              background: allComplete ? '#10B981' : 'linear-gradient(90deg, #6754EB 0%, #4F65E8 100%)',
            },
          })}
        />
        <Box display="flex" justifyContent="space-between" alignItems="center" mt={1.5}>
          <Typography variant="caption" color="text.secondary">Weighted Self-Rating</Typography>
          <Typography variant="subtitle2" fontWeight={700} color={allComplete ? 'text.primary' : 'text.secondary'}>
            {allComplete ? `${f1(weightedScore)} / 5 (${performancePct}%)` : 'Complete all goals'}
          </Typography>
        </Box>
      </Box>

      <Box
        sx={{
          display: 'flex',
          flexDirection: { xs: 'row', lg: 'column' },
          gap: 1.25,
          overflowX: { xs: 'auto', lg: 'visible' },
          pb: { xs: 1, lg: 0 },
          '&::-webkit-scrollbar': { height: 6 },
          '&::-webkit-scrollbar-thumb': { borderRadius: 999, bgcolor: 'surface.borderStrong' },
        }}
      >
        {goals.map((g, i) => {
          const active = i === selectedIndex;
          const complete = isGoalComplete(entries[g.id]);
          return (
            <Box
              key={g.id}
              component="button"
              type="button"
              onClick={() => onSelect(i)}
              sx={(theme) => ({
                width: { xs: 250, lg: '100%' },
                flexShrink: 0,
                textAlign: 'left',
                font: 'inherit',
                cursor: 'pointer',
                p: 1.5,
                borderRadius: '12px',
                border: `1.5px solid ${active ? '#6754EB' : theme.palette.surface.border}`,
                bgcolor: active
                  ? alpha('#6754EB', theme.palette.mode === 'dark' ? 0.16 : 0.06)
                  : theme.palette.background.paper,
                transition: 'all 200ms ease',
                display: 'flex',
                alignItems: 'flex-start',
                gap: 1.25,
                '&:hover': {
                  borderColor: active ? '#6754EB' : alpha('#6754EB', 0.45),
                  bgcolor: active
                    ? alpha('#6754EB', theme.palette.mode === 'dark' ? 0.18 : 0.08)
                    : theme.palette.surface.subtle,
                },
              })}
            >
              <Box mt={0.25} flexShrink={0}>
                {complete
                  ? <CheckCircle2 size={18} color="#10B981" />
                  : <Circle size={18} color={active ? '#6754EB' : '#9CA3AF'} />}
              </Box>
              <Box minWidth={0} flex={1}>
                <Box display="flex" alignItems="center" justifyContent="space-between" gap={1} mb={0.25}>
                  <Typography variant="caption" fontWeight={700} color={active ? '#6754EB' : 'text.secondary'}>
                    Goal {i + 1}
                  </Typography>
                  <Chip
                    size="small"
                    label={`${g.weightage}%`}
                    sx={(theme) => ({
                      height: 20,
                      fontSize: '0.68rem',
                      fontWeight: 700,
                      bgcolor: theme.palette.surface.muted,
                      color: active ? '#6754EB' : theme.palette.text.secondary,
                    })}
                  />
                </Box>
                <Typography
                  variant="subtitle2"
                  fontWeight={active ? 700 : 600}
                  sx={{
                    display: '-webkit-box',
                    WebkitLineClamp: 2,
                    WebkitBoxOrient: 'vertical',
                    overflow: 'hidden',
                    lineHeight: 1.35,
                  }}
                >
                  {g.title}
                </Typography>
                <Typography variant="caption" color={complete ? '#10B981' : 'text.secondary'} display="block" mt={0.5}>
                  {complete ? `Completed · ${entries[g.id]?.rating}/5` : 'Pending'}
                </Typography>
              </Box>
            </Box>
          );
        })}
      </Box>
    </Box>
  );
}
