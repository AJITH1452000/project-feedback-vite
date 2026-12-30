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
import { profile as ps } from '../../../styles/pages.js';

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
    <Box display="flex" flexDirection="column" gap={1.25}>
      <Box display="flex" alignItems="center" justifyContent="space-between" flexWrap="wrap" gap={1}>
        <Box minWidth={0}>
          <Typography variant="subtitle2">Goals</Typography>
          <Typography variant="caption" color={totalWeightage === 100 ? 'text.secondary' : weightTone === 'error' ? 'error.main' : 'warning.main'}>
            {totalWeightage === 100
              ? 'Total weightage balanced at 100%.'
              : totalWeightage < 100
                ? `Add ${100 - totalWeightage}% more weightage to reach 100%.`
                : `Reduce weightage by ${totalWeightage - 100}% to reach 100%.`}
          </Typography>
        </Box>
        <Box display="flex" alignItems="center" gap={1}>
          <Pill tone={weightTone} dot>{totalWeightage}% / 100%</Pill>
          <Button size="small" variant="outlined" startIcon={<Plus size={14} />} onClick={onAddGoal}>
            Add goal
          </Button>
        </Box>
      </Box>

      <LinearProgress
        variant="determinate"
        value={Math.min(100, totalWeightage)}
        color={weightTone}
        sx={{ height: 6, borderRadius: 999, mb: 0.5 }}
      />

      {goals.map((g, i) => (
        <Box
          key={g.id}
          sx={[
            ps.item,
            {
              display: 'flex',
              flexDirection: 'column',
              gap: 1.25,
              p: { xs: 1.5, sm: 1.75 },
              borderColor: 'surface.border',
            },
          ]}
        >
          <Box display="flex" alignItems="center" justifyContent="space-between" gap={1}>
            <Box display="inline-flex" alignItems="center" gap={1}>
              <Box
                sx={{
                  width: 22, height: 22, borderRadius: '50%', bgcolor: 'primary.soft', color: 'primary.main',
                  display: 'grid', placeItems: 'center', fontSize: '0.72rem', fontWeight: 700, flexShrink: 0,
                }}
              >
                {i + 1}
              </Box>
              <Typography variant="caption" fontWeight={700} color="text.secondary">Goal {i + 1}</Typography>
            </Box>
            {goals.length > 1 && (
              <Tooltip title="Remove goal (rebalances remaining to 100%)">
                <IconButton size="small" color="error" aria-label={`Remove goal ${i + 1}`} onClick={() => onRemoveGoal(g.id)}>
                  <Trash2 size={15} />
                </IconButton>
              </Tooltip>
            )}
          </Box>

          <Box sx={{ display: 'grid', gap: 1.25, gridTemplateColumns: { xs: '1fr', sm: 'minmax(0, 1fr) 136px' }, alignItems: 'start' }}>
            <TextField
              size="small"
              label="Goal description"
              required
              fullWidth
              value={g.description}
              onChange={(e) => onUpdateGoal(g.id, 'description', e.target.value.slice(0, 600))}
              error={triedSubmit && !g.description.trim()}
              placeholder="e.g. Deliver payment module refactoring"
              sx={{ '& .MuiInputBase-root': { bgcolor: 'background.paper' } }}
            />
            <TextField
              size="small"
              label="Weightage"
              required
              type="number"
              fullWidth
              value={g.weightage}
              onChange={(e) => {
                const raw = e.target.value;
                if (raw === '') return onUpdateGoal(g.id, 'weightage', '');
                const num = Math.max(0, Math.min(100, Number(raw)));
                return onUpdateGoal(g.id, 'weightage', Number.isNaN(num) ? '' : num);
              }}
              error={triedSubmit && (g.weightage === '' || Number(g.weightage) <= 0 || Number(g.weightage) > 100)}
              inputProps={{ min: 0, max: 100, step: 1, style: { textAlign: 'right', fontWeight: 700 } }}
              InputLabelProps={{ shrink: true }}
              InputProps={{ endAdornment: <InputAdornment position="end">%</InputAdornment> }}
              placeholder="0"
              sx={{
                '& .MuiInputBase-root': { bgcolor: 'background.paper' },
                '& input::-webkit-outer-spin-button, & input::-webkit-inner-spin-button': {
                  WebkitAppearance: 'none',
                  margin: 0,
                },
                '& input[type=number]': { MozAppearance: 'textfield' },
              }}
            />
          </Box>

          <TextField
            size="small"
            label="Expectation"
            required
            multiline
            minRows={2}
            fullWidth
            value={g.expectation}
            onChange={(e) => onUpdateGoal(g.id, 'expectation', e.target.value.slice(0, 400))}
            error={triedSubmit && !g.expectation.trim()}
            placeholder="e.g. Zero critical bugs in QA and 85%+ test coverage"
            sx={{ '& .MuiInputBase-root': { bgcolor: 'background.paper' } }}
          />
        </Box>
      ))}
    </Box>
  );
}
