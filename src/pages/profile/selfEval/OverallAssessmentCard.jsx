import Box from '@mui/material/Box';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { alpha } from '@mui/material/styles';
import { Pill } from '../../../components/common/index.jsx';
import { RATING_SCALE, cardSurface, fieldSx } from './helpers.js';

export default function OverallAssessmentCard({
  isReadOnly,
  overallChallenges,
  overallImprovements,
  manualOverallRating,
  onChallengesChange,
  onImprovementsChange,
  onManualRatingChange,
  allComplete,
  weightedScore,
  performancePct,
}) {
  return (
    <Box sx={(theme) => ({ ...cardSurface(theme), p: { xs: 2, sm: 3 }, display: 'flex', flexDirection: 'column', gap: 2.5 })}>
      <Box display="flex" justifyContent="space-between" alignItems="center" flexWrap="wrap" gap={1}>
        <Box>
          <Typography variant="h4" fontWeight={700}>Overall Self-Assessment</Typography>
          <Typography variant="caption" color="text.secondary">
            Share overall challenges, improvement areas, and your manual overall self-rating across all goals.
          </Typography>
        </Box>
        {manualOverallRating > 0 && (
          <Pill tone="primary" dot>
            Manual Rating: {manualOverallRating} / 5 · {(RATING_SCALE.find((r) => r.value === manualOverallRating) || {}).label}
          </Pill>
        )}
      </Box>

      <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' } }}>
        <Box>
          <Typography variant="subtitle2" fontWeight={700} mb={0.75}>
            Overall Challenges Faced <Typography component="span" variant="caption" color="text.secondary">(Optional)</Typography>
          </Typography>
          <TextField
            fullWidth
            multiline
            minRows={3}
            disabled={isReadOnly}
            value={overallChallenges}
            onChange={(e) => onChallengesChange(e.target.value.slice(0, 1000))}
            placeholder="Blockers, dependencies, or technical constraints encountered across the quarter…"
            sx={fieldSx}
          />
        </Box>
        <Box>
          <Typography variant="subtitle2" fontWeight={700} mb={0.75}>
            Overall Areas of Improvement <Typography component="span" variant="caption" color="text.secondary">(Optional)</Typography>
          </Typography>
          <TextField
            fullWidth
            multiline
            minRows={3}
            disabled={isReadOnly}
            value={overallImprovements}
            onChange={(e) => onImprovementsChange(e.target.value.slice(0, 1000))}
            placeholder="Improvement plans, skills to grow, or learning opportunities…"
            sx={fieldSx}
          />
        </Box>
      </Box>

      <Box>
        <Box display="flex" alignItems="center" justifyContent="space-between" flexWrap="wrap" gap={1} mb={1.25}>
          <Typography variant="subtitle2" fontWeight={700}>Overall Rating (Manual)</Typography>
          {allComplete && (
            <Typography variant="caption" color="text.secondary">
              Calculated weighted score reference: <b>{weightedScore.toFixed(2)} / 5 ({performancePct}%)</b>
            </Typography>
          )}
        </Box>
        <Box
          role="radiogroup"
          aria-label="Manual overall self rating"
          sx={{
            display: 'grid',
            gap: 1.25,
            gridTemplateColumns: { xs: 'repeat(2, minmax(0, 1fr))', sm: 'repeat(5, minmax(0, 1fr))' },
          }}
        >
          {RATING_SCALE.map((r) => {
            const selected = manualOverallRating === r.value;
            return (
              <Box
                key={r.value}
                component="button"
                type="button"
                role="radio"
                aria-checked={selected}
                disabled={isReadOnly}
                onClick={() => onManualRatingChange(r.value)}
                sx={(theme) => ({
                  font: 'inherit',
                  cursor: isReadOnly ? 'default' : 'pointer',
                  textAlign: 'center',
                  p: { xs: 1.25, sm: 1.5 },
                  borderRadius: '12px',
                  border: `1.5px solid ${selected ? '#6754EB' : theme.palette.surface.border}`,
                  bgcolor: selected
                    ? alpha('#6754EB', theme.palette.mode === 'dark' ? 0.2 : 0.08)
                    : theme.palette.background.paper,
                  transition: 'all 200ms ease',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: 0.4,
                  '&:hover': !isReadOnly ? {
                    borderColor: '#6754EB',
                    transform: 'translateY(-2px)',
                    boxShadow: '0 6px 14px rgba(103, 84, 235, 0.14)',
                  } : {},
                })}
              >
                <Typography sx={{ fontSize: '1.5rem', fontWeight: 800, lineHeight: 1.1, color: selected ? '#6754EB' : 'text.primary' }}>
                  {r.value}
                </Typography>
                <Typography variant="caption" fontWeight={700} color={selected ? '#6754EB' : 'text.primary'} lineHeight={1.25}>
                  {r.label}
                </Typography>
              </Box>
            );
          })}
        </Box>
      </Box>
    </Box>
  );
}
