import { useState } from 'react';
import Box from '@mui/material/Box';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { Pill } from '../../../components/common/index.jsx';
import { selfEval as selfEvalStyles } from '../../../styles/selfEval.js';
import { RATING_SCALE } from './helpers.js';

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
  const [notes, setNotes] = useState('');

  return (
    <Box sx={selfEvalStyles.cardStack}>
      <Box sx={selfEvalStyles.overallHead}>
        <Box>
          <Typography variant="h4">Overall Self-Assessment</Typography>
        </Box>
        {manualOverallRating > 0 && (
          <Pill tone="primary" dot>
            Manual Rating: {manualOverallRating} / 5 ·{' '}
            {(RATING_SCALE.find((option) => option.value === manualOverallRating) || {}).label}
          </Pill>
        )}
      </Box>

      <TextField
        fullWidth
        multiline
        minRows={3}
        disabled={isReadOnly}
        value={notes}
        onChange={(event) => setNotes(event.target.value.slice(0, 1000))}
        sx={selfEvalStyles.fieldInput}
      />

      <Box sx={selfEvalStyles.overallGrid}>
        <Box>
          <Typography variant="subtitle2" mb={0.75}>
            Challenges Faced{' '}
            <Typography component="span" variant="caption" color="text.secondary">
              (Optional)
            </Typography>
          </Typography>
          <TextField
            fullWidth
            multiline
            minRows={3}
            disabled={isReadOnly}
            value={overallChallenges}
            onChange={(event) => onChallengesChange(event.target.value.slice(0, 1000))}
            placeholder="Blockers, dependencies, or technical constraints encountered across the quarter…"
            sx={selfEvalStyles.fieldInput}
          />
        </Box>
        <Box>
          <Typography variant="subtitle2" mb={0.75}>
            Project Suggestions{' '}
            <Typography component="span" variant="caption" color="text.secondary">
              (Optional)
            </Typography>
          </Typography>
          <TextField
            fullWidth
            multiline
            minRows={3}
            disabled={isReadOnly}
            value={overallImprovements}
            onChange={(event) => onImprovementsChange(event.target.value.slice(0, 1000))}
            placeholder="Improvement plans, skills to grow, or learning opportunities…"
            sx={selfEvalStyles.fieldInput}
          />
        </Box>
      </Box>

      <Box>
        <Box sx={selfEvalStyles.overallHead} mb={1.25}>
          <Typography variant="subtitle2">Overall Rating (Manual)</Typography>
          {allComplete && (
            <Typography variant="caption" color="text.secondary">
              Calculated weighted score reference:{' '}
              <b>
                {weightedScore.toFixed(2)} / 5 ({performancePct}%)
              </b>
            </Typography>
          )}
        </Box>
        <Box role="radiogroup" aria-label="Manual overall self rating" sx={selfEvalStyles.ratingGrid}>
          {RATING_SCALE.map((option) => {
            const selected = manualOverallRating === option.value;
            return (
              <Box
                key={option.value}
                component="button"
                type="button"
                role="radio"
                aria-checked={selected}
                disabled={isReadOnly}
                onClick={() => onManualRatingChange(option.value)}
                sx={selfEvalStyles.ratingCard(selected, isReadOnly)}
              >
                <Typography variant="h2" sx={selfEvalStyles.ratingNumber(selected)}>
                  {option.value}
                </Typography>
                <Typography variant="caption" sx={selfEvalStyles.ratingLabel(selected)}>
                  {option.label}
                </Typography>
              </Box>
            );
          })}
        </Box>
      </Box>
    </Box>
  );
}
