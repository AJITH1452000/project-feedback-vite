import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import IconButton from '@mui/material/IconButton';
import InputAdornment from '@mui/material/InputAdornment';
import LinearProgress from '@mui/material/LinearProgress';
import TextField from '@mui/material/TextField';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import { Plus, Trash2 } from 'lucide-react';
import { Pill } from '../../../components/common/index.jsx';
import { feedbackExtras as feedbackExtraStyles } from '../../../styles/feedbackExtras.js';

export default function ReviewGoalsEditor({
  goals,
  totalWeightage,
  weightTone,
  triedSubmit,
  onAddGoal,
  onUpdateGoal,
  onRemoveGoal,
}) {
  return (
    <Box sx={feedbackExtraStyles.editorStack}>
      <Box sx={feedbackExtraStyles.editorHead}>
        <Box minWidth={0}>
          <Typography variant="subtitle2">Goals</Typography>
          <Typography
            variant="caption"
            color={totalWeightage === 100 ? 'text.secondary' : weightTone === 'error' ? 'error.main' : 'warning.main'}
          >
            {totalWeightage === 100
              ? 'Total weightage balanced at 100%.'
              : totalWeightage < 100
                ? `Add ${100 - totalWeightage}% more weightage to reach 100%.`
                : `Reduce weightage by ${totalWeightage - 100}% to reach 100%.`}
          </Typography>
        </Box>
        <Box sx={feedbackExtraStyles.editorActions}>
          <Pill tone={weightTone} dot>
            {totalWeightage}% / 100%
          </Pill>
          <Button size="small" variant="outlined" startIcon={<Plus size={14} />} onClick={onAddGoal}>
            Add goal
          </Button>
        </Box>
      </Box>

      <LinearProgress
        variant="determinate"
        value={Math.min(100, totalWeightage)}
        color={weightTone}
        sx={feedbackExtraStyles.editorProgress}
      />

      {goals.map((goal, index) => (
        <Box key={goal.id} sx={feedbackExtraStyles.goalCard}>
          <Box sx={feedbackExtraStyles.goalCardHead}>
            <Box sx={feedbackExtraStyles.goalBadgeRow}>
              <Box sx={feedbackExtraStyles.goalBadge}>
                <Typography variant="caption">{index + 1}</Typography>
              </Box>
              <Typography variant="subtitle2" color="text.secondary">
                Goal {index + 1}
              </Typography>
            </Box>
            {goals.length > 1 && (
              <Tooltip title="Remove goal (rebalances remaining to 100%)">
                <IconButton
                  size="small"
                  color="error"
                  aria-label={`Remove goal ${index + 1}`}
                  onClick={() => onRemoveGoal(goal.id)}
                >
                  <Trash2 size={15} />
                </IconButton>
              </Tooltip>
            )}
          </Box>

          <Box sx={feedbackExtraStyles.goalTopGrid}>
            <TextField
              size="small"
              label="Goal description"
              required
              fullWidth
              value={goal.description}
              onChange={(event) => onUpdateGoal(goal.id, 'description', event.target.value.slice(0, 600))}
              error={triedSubmit && !goal.description.trim()}
              placeholder="e.g. Deliver payment module refactoring"
              sx={feedbackExtraStyles.inputPaper}
            />
            <TextField
              size="small"
              label="Weightage"
              required
              type="number"
              fullWidth
              value={goal.weightage}
              onChange={(event) => {
                const raw = event.target.value;
                if (raw === '') return onUpdateGoal(goal.id, 'weightage', '');
                const num = Math.max(0, Math.min(100, Number(raw)));
                return onUpdateGoal(goal.id, 'weightage', Number.isNaN(num) ? '' : num);
              }}
              error={
                triedSubmit && (goal.weightage === '' || Number(goal.weightage) <= 0 || Number(goal.weightage) > 100)
              }
              inputProps={{ min: 0, max: 100, step: 1 }}
              InputLabelProps={{ shrink: true }}
              InputProps={{ endAdornment: <InputAdornment position="end">%</InputAdornment> }}
              placeholder="0"
              sx={feedbackExtraStyles.weightInput}
            />
          </Box>

          <TextField
            size="small"
            label="Expectation"
            required
            multiline
            minRows={2}
            fullWidth
            value={goal.expectation}
            onChange={(event) => onUpdateGoal(goal.id, 'expectation', event.target.value.slice(0, 400))}
            error={triedSubmit && !goal.expectation.trim()}
            placeholder="e.g. Zero critical bugs in QA and 85%+ test coverage"
            sx={feedbackExtraStyles.inputPaper}
          />
        </Box>
      ))}
    </Box>
  );
}
