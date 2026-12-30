import { useState } from 'react';
import Box from '@mui/material/Box';
import Rating from '@mui/material/Rating';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { Pill } from '../../../components/common/index.jsx';
import { feedbackExtras as feedbackExtraStyles } from '../../../styles/feedbackExtras.js';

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

  const weights = list.map((goal) => Math.max(0, Number(goal.weightage) || 0));
  const sum = weights.reduce((acc, weight) => acc + weight, 0);

  if (sum <= 0) {
    const base = Math.floor(100 / list.length);
    const remainder = 100 - base * list.length;
    return list.map((goal, index) => ({ ...goal, weightage: base + (index < remainder ? 1 : 0) }));
  }

  const exact = weights.map((weight) => (weight / sum) * 100);
  const floored = exact.map((value) => Math.floor(value));
  const remainder = 100 - floored.reduce((acc, value) => acc + value, 0);

  const order = exact
    .map((value, index) => ({ index, frac: value - floored[index] }))
    .sort((left, right) => right.frac - left.frac);

  for (let step = 0; step < remainder; step += 1) {
    floored[order[step % order.length].index] += 1;
  }

  return list.map((goal, index) => ({ ...goal, weightage: floored[index] }));
}

export function goalsToText(goals = []) {
  return goals
    .filter((goal) => goal.description?.trim() || goal.expectation?.trim())
    .map(
      (goal, index) =>
        `${index + 1}. ${goal.description.trim()} (${goal.weightage}%) — Expectation: ${goal.expectation.trim()}`,
    )
    .join('\n');
}

export default function GoalsSummary({
  goals,
  goalEvaluations = [],
  manualOverallRating = 0,
  overallChallenges = '',
  overallImprovements = '',
}) {
  const [overallNote, setOverallNote] = useState('');
  const [appraisalComments, setAppraisalComments] = useState({});
  const [appraisalRatings, setAppraisalRatings] = useState({});
  if (!Array.isArray(goals) || !goals.length) return null;

  const calculatedBreakdown = goals.map((goal, index) => {
    const evaluation = goalEvaluations.find((entry) => entry.id === goal.id) || goalEvaluations[index];
    const weight = Number(goal.weightage) || 0;
    const empRating = Number(evaluation?.rating) || 0;
    const points = (empRating * weight) / 100;
    return { id: goal.id || String(index), title: goal.description, weight, empRating, points };
  });
  const totalWeightedRating = calculatedBreakdown.reduce((sum, item) => sum + item.points, 0);
  const hasAnyEmpRating = calculatedBreakdown.some((item) => item.empRating > 0);

  return (
    <Box sx={feedbackExtraStyles.summaryStack}>
      <Box sx={feedbackExtraStyles.summaryHead}>
        <Typography variant="subtitle2">Goal-by-goal evaluation ({goals.length})</Typography>
      </Box>

      {goals.map((goal, index) => {
        const evaluation = goalEvaluations.find((entry) => entry.id === goal.id) || goalEvaluations[index];
        const rating = Number(evaluation?.rating) || 0;
        const achievementText = evaluation?.achievements || evaluation?.comment || '';
        const goalKey = goal.id || String(index);
        return (
          <Box key={goal.id || index} sx={feedbackExtraStyles.summaryCard}>
            <Box sx={feedbackExtraStyles.summaryCardTop}>
              <Box sx={feedbackExtraStyles.summaryGoalMain}>
                <Box sx={feedbackExtraStyles.goalBadge}>
                  <Typography variant="caption">{index + 1}</Typography>
                </Box>
                <Box minWidth={0}>
                  <Typography variant="subtitle2">{goal.description}</Typography>
                  <Typography variant="caption" color="text.secondary" display="block" mt={0.25}>
                    <b>Expectation:</b> {goal.expectation}
                  </Typography>
                </Box>
              </Box>
            </Box>

            {evaluation && (achievementText || evaluation.evidence || rating > 0) && (
              <Box sx={feedbackExtraStyles.achievementBox}>
                <Box sx={feedbackExtraStyles.achievementHead}>
                  <Typography variant="overline" sx={feedbackExtraStyles.achievementLabel}>
                    Employee Comments
                  </Typography>
                  {rating > 0 && (
                    <Pill tone={rating >= 4 ? 'success' : rating === 3 ? 'info' : 'warning'}>{rating} / 5</Pill>
                  )}
                </Box>
                {achievementText && (
                  <Typography variant="body2" color="text.primary">
                    {achievementText}
                  </Typography>
                )}
                {evaluation.evidence && (
                  <Typography variant="caption" color="text.secondary">
                    <b>Supporting evidence:</b> {evaluation.evidence}
                  </Typography>
                )}
              </Box>
            )}
            <Box sx={feedbackExtraStyles.achievementHead}>
              <Typography variant="caption" color="text.secondary">
                Appraiser rating
              </Typography>
              <Box sx={feedbackExtraStyles.pillGroup}>
                <Rating
                  size="small"
                  precision={0.1}
                  value={appraisalRatings[goalKey] || 0}
                  onChange={(_event, newValue) =>
                    setAppraisalRatings((current) => ({ ...current, [goalKey]: newValue || 0 }))
                  }
                />
                {appraisalRatings[goalKey] > 0 && (
                  <Pill
                    tone={
                      appraisalRatings[goalKey] >= 4 ? 'success' : appraisalRatings[goalKey] >= 3 ? 'info' : 'warning'
                    }
                  >
                    {Number(appraisalRatings[goalKey]).toFixed(1)} / 5
                  </Pill>
                )}
              </Box>
            </Box>
            <TextField
              size="small"
              label="Appraiser comments"
              fullWidth
              multiline
              minRows={2}
              value={appraisalComments[goalKey] || ''}
              onChange={(event) =>
                setAppraisalComments((current) => ({ ...current, [goalKey]: event.target.value.slice(0, 1000) }))
              }
              placeholder="Enter appraiser comments for this goal…"
              sx={feedbackExtraStyles.inputPaper}
            />
          </Box>
        );
      })}

      {(overallChallenges || overallImprovements || manualOverallRating > 0 || hasAnyEmpRating) && (
        <Box sx={feedbackExtraStyles.overallCard}>
          <Box sx={feedbackExtraStyles.summaryHead}>
            <Typography variant="subtitle2">Overall Self-Assessment</Typography>
            {hasAnyEmpRating && (
              <Box sx={feedbackExtraStyles.pillGroup}>
                <Rating size="small" precision={0.1} value={totalWeightedRating} readOnly />
                <Pill tone={totalWeightedRating >= 4 ? 'success' : totalWeightedRating >= 3 ? 'info' : 'warning'} dot>
                  {totalWeightedRating.toFixed(1)} / 5
                </Pill>
              </Box>
            )}
          </Box>
          {(overallChallenges || overallImprovements) && (
            <Box sx={feedbackExtraStyles.overallGrid(Boolean(overallChallenges && overallImprovements))}>
              {overallChallenges && (
                <Box sx={feedbackExtraStyles.overallSubCard}>
                  <Typography variant="subtitle2" color="text.secondary" mb={0.5}>
                    Challenges Faced
                  </Typography>
                  <Typography variant="body2" color="text.primary">
                    {overallChallenges}
                  </Typography>
                </Box>
              )}
              {overallImprovements && (
                <Box sx={feedbackExtraStyles.overallSubCard}>
                  <Typography variant="subtitle2" color="text.secondary" mb={0.5}>
                    Project Suggestions
                  </Typography>
                  <Typography variant="body2" color="text.primary">
                    {overallImprovements}
                  </Typography>
                </Box>
              )}
            </Box>
          )}
          <TextField
            fullWidth
            multiline
            minRows={2}
            value={overallNote}
            onChange={(event) => setOverallNote(event.target.value.slice(0, 1000))}
            sx={feedbackExtraStyles.inputPaper}
          />
        </Box>
      )}
    </Box>
  );
}
