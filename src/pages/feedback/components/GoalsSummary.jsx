import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { Pill } from '../../../components/common/index.jsx';
import { ratingLabel } from '../../../data/selectors.js';

export const ACHIEVEMENT_LABELS = {
  1: 'Not Achieved',
  2: 'Partially Achieved',
  3: 'Fully Achieved',
  4: 'Exceeded Goal',
  5: 'Significantly Exceeded',
};

export const newGoal = (weightage = '') => ({
  id: `g-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
  description: '',
  expectation: '',
  weightage,
});

export function rebalanceWeights(list) {
  if (!list.length) return list;
  if (list.length === 1) return [{ ...list[0], weightage: 100 }];

  const weights = list.map((g) => Math.max(0, Number(g.weightage) || 0));
  const sum = weights.reduce((a, b) => a + b, 0);

  if (sum <= 0) {
    const base = Math.floor(100 / list.length);
    const rem = 100 - base * list.length;
    return list.map((g, i) => ({ ...g, weightage: base + (i < rem ? 1 : 0) }));
  }

  const exact = weights.map((w) => (w / sum) * 100);
  const floored = exact.map((v) => Math.floor(v));
  const remainder = 100 - floored.reduce((a, b) => a + b, 0);

  const order = exact
    .map((v, i) => ({ i, frac: v - floored[i] }))
    .sort((a, b) => b.frac - a.frac);

  for (let k = 0; k < remainder; k += 1) {
    floored[order[k % order.length].i] += 1;
  }

  return list.map((g, i) => ({ ...g, weightage: floored[i] }));
}

export function goalsToText(goals = []) {
  return goals
    .filter((g) => g.description?.trim() || g.expectation?.trim())
    .map((g, i) => `${i + 1}. ${g.description.trim()} (${g.weightage}%) — Expectation: ${g.expectation.trim()}`)
    .join('\n');
}

export default function GoalsSummary({
  goals,
  goalEvaluations = [],
  selfScore = null,
  manualOverallRating = 0,
  overallChallenges = '',
  overallImprovements = '',
}) {
  if (!Array.isArray(goals) || !goals.length) return null;
  const total = goals.reduce((sum, g) => sum + (Number(g.weightage) || 0), 0);
  const perfPct = selfScore > 0 ? Math.round((selfScore / 5) * 100) : 0;

  return (
    <Box display="flex" flexDirection="column" gap={1.5}>
      <Box display="flex" alignItems="center" justifyContent="space-between" gap={1} flexWrap="wrap">
        <Typography variant="subtitle2" fontWeight={700}>Goal-by-goal evaluation ({goals.length})</Typography>
        <Box display="flex" alignItems="center" gap={0.75} flexWrap="wrap">
          {selfScore > 0 && (
            <Pill tone="success" dot>Weighted Self-Rating: {Number(selfScore).toFixed(2)} / 5 ({perfPct}%)</Pill>
          )}
          {manualOverallRating > 0 && (
            <Pill tone="info">Manual Rating: {manualOverallRating} / 5</Pill>
          )}
          <Pill tone={total === 100 ? 'success' : 'warning'}>Total {total}%</Pill>
        </Box>
      </Box>

      {goals.map((g, i) => {
        const ev = goalEvaluations.find((e) => e.id === g.id) || goalEvaluations[i];
        const rating = Number(ev?.rating) || 0;
        const pts = ((rating * (Number(g.weightage) || 0)) / 100).toFixed(2);
        const achievementText = ev?.achievements || ev?.comment || '';
        return (
          <Box
            key={g.id || i}
            sx={(theme) => ({
              p: { xs: 1.5, sm: 2 },
              borderRadius: '12px',
              bgcolor: theme.palette.surface.subtle,
              border: `1px solid ${theme.palette.surface.border}`,
              display: 'flex',
              flexDirection: 'column',
              gap: 1.25,
            })}
          >
            <Box display="flex" alignItems="flex-start" justifyContent="space-between" gap={1.5} flexWrap="wrap">
              <Box display="flex" alignItems="flex-start" gap={1.25} flex={1} minWidth={200}>
                <Box
                  sx={{
                    width: 24, height: 24, mt: 0.1, borderRadius: '50%',
                    bgcolor: 'primary.soft', color: 'primary.main', display: 'grid', placeItems: 'center',
                    fontSize: '0.75rem', fontWeight: 700, flexShrink: 0,
                  }}
                >
                  {i + 1}
                </Box>
                <Box minWidth={0}>
                  <Typography variant="subtitle2" fontWeight={700}>{g.description}</Typography>
                  <Typography variant="caption" color="text.secondary" display="block" mt={0.25}>
                    <b>Expectation:</b> {g.expectation}
                  </Typography>
                </Box>
              </Box>
              <Box display="flex" alignItems="center" gap={0.75} flexShrink={0}>
                <Pill tone="primary">{g.weightage}%</Pill>
                {rating > 0 && (
                  <Pill tone={rating >= 4 ? 'success' : rating === 3 ? 'info' : 'warning'}>
                    {rating} / 5 · {ACHIEVEMENT_LABELS[rating] || ratingLabel(rating)}
                  </Pill>
                )}
              </Box>
            </Box>

            {ev && (achievementText || ev.evidence || rating > 0) && (
              <Box
                sx={(theme) => ({
                  p: 1.5, borderRadius: '10px', bgcolor: theme.palette.background.paper,
                  border: `1px solid ${theme.palette.surface.border}`, borderLeft: '3px solid #6754EB',
                  display: 'flex', flexDirection: 'column', gap: 0.75,
                })}
              >
                <Box display="flex" justifyContent="space-between" alignItems="center" flexWrap="wrap" gap={0.75}>
                  <Typography variant="caption" fontWeight={700} sx={{ color: '#6754EB' }}>
                    EMPLOYEE ACHIEVEMENT
                  </Typography>
                  {rating > 0 && (
                    <Typography variant="caption" fontWeight={600} color="text.secondary">
                      Weighted contribution: <b>{pts} pts</b>
                    </Typography>
                  )}
                </Box>
                {achievementText && (
                  <Typography variant="body2" color="text.primary" sx={{ lineHeight: 1.55 }}>{achievementText}</Typography>
                )}
                {ev.evidence && (
                  <Typography variant="caption" color="text.secondary">
                    <b>Supporting evidence:</b> {ev.evidence}
                  </Typography>
                )}
              </Box>
            )}
          </Box>
        );
      })}

      {(overallChallenges || overallImprovements || manualOverallRating > 0) && (
        <Box
          sx={(theme) => ({
            p: 2, borderRadius: '12px', bgcolor: theme.palette.surface.subtle,
            border: `1px solid ${theme.palette.surface.border}`, display: 'flex', flexDirection: 'column', gap: 1.5,
          })}
        >
          <Typography variant="subtitle2" fontWeight={700}>Overall Self-Assessment</Typography>
          <Box sx={{ display: 'grid', gap: 1.5, gridTemplateColumns: { xs: '1fr', md: overallChallenges && overallImprovements ? '1fr 1fr' : '1fr' } }}>
            {overallChallenges && (
              <Box sx={(theme) => ({ p: 1.5, borderRadius: '10px', bgcolor: theme.palette.background.paper, border: `1px solid ${theme.palette.surface.border}` })}>
                <Typography variant="caption" color="text.secondary" fontWeight={700} display="block" mb={0.5}>Challenges Faced</Typography>
                <Typography variant="body2" color="text.primary">{overallChallenges}</Typography>
              </Box>
            )}
            {overallImprovements && (
              <Box sx={(theme) => ({ p: 1.5, borderRadius: '10px', bgcolor: theme.palette.background.paper, border: `1px solid ${theme.palette.surface.border}` })}>
                <Typography variant="caption" color="text.secondary" fontWeight={700} display="block" mb={0.5}>Areas of Improvement</Typography>
                <Typography variant="body2" color="text.primary">{overallImprovements}</Typography>
              </Box>
            )}
          </Box>
          {manualOverallRating > 0 && (
            <Box display="flex" alignItems="center" gap={1}>
              <Typography variant="caption" color="text.secondary" fontWeight={600}>Employee Manual Overall Rating:</Typography>
              <Pill tone="primary" dot>{manualOverallRating} / 5 · {ACHIEVEMENT_LABELS[manualOverallRating] || ratingLabel(manualOverallRating)}</Pill>
            </Box>
          )}
        </Box>
      )}
    </Box>
  );
}
