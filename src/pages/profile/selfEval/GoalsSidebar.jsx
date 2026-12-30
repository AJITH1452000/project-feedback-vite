import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import LinearProgress from '@mui/material/LinearProgress';
import Typography from '@mui/material/Typography';
import { CheckCircle2, Circle, ClipboardCheck } from 'lucide-react';
import { f1 } from '../../../data/selectors.js';
import { selfEval as selfEvalStyles } from '../../../styles/selfEval.js';
import { isGoalComplete } from './helpers.js';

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
    <Box sx={selfEvalStyles.sidebar}>
      <Box sx={selfEvalStyles.sidebarHead}>
        <Box sx={selfEvalStyles.sidebarTitleRow}>
          <ClipboardCheck size={18} />
          <Typography variant="h4" color="text.primary">
            My Goals
          </Typography>
        </Box>
        <Chip size="small" label={`${completedCount} / ${goals.length}`} sx={selfEvalStyles.countChip(allComplete)} />
      </Box>

      <Box sx={selfEvalStyles.progressBox}>
        <Box sx={selfEvalStyles.progressHead}>
          <Typography variant="caption" color="text.secondary">
            {completedCount} of {goals.length} goals completed
          </Typography>
          <Typography variant="caption" sx={allComplete ? selfEvalStyles.successText : selfEvalStyles.accentText}>
            {completionPct}%
          </Typography>
        </Box>
        <LinearProgress variant="determinate" value={completionPct} sx={selfEvalStyles.progressBar(allComplete)} />
        <Box sx={selfEvalStyles.progressFoot}>
          <Typography variant="caption" color="text.secondary">
            Weighted Self-Rating
          </Typography>
          <Typography variant="subtitle2" color={allComplete ? 'text.primary' : 'text.secondary'}>
            {allComplete ? `${f1(weightedScore)} / 5 (${performancePct}%)` : 'Complete all goals'}
          </Typography>
        </Box>
      </Box>

      <Box sx={selfEvalStyles.goalList}>
        {goals.map((goal, index) => {
          const active = index === selectedIndex;
          const complete = isGoalComplete(entries[goal.id]);
          return (
            <Box
              key={goal.id}
              component="button"
              type="button"
              onClick={() => onSelect(index)}
              sx={selfEvalStyles.goalBtn(active)}
            >
              <Box sx={selfEvalStyles.goalIconWrap(complete, active)}>
                {complete ? <CheckCircle2 size={18} /> : <Circle size={18} />}
              </Box>
              <Box minWidth={0} flex={1}>
                <Box sx={selfEvalStyles.goalTopRow}>
                  <Typography variant="caption" color={active ? 'primary.main' : 'text.secondary'}>
                    Goal {index + 1}
                  </Typography>
                  <Chip size="small" label={`${goal.weightage}%`} sx={selfEvalStyles.goalWeightChip(active)} />
                </Box>
                <Typography variant="subtitle2" sx={selfEvalStyles.goalTitleClamp}>
                  {goal.title}
                </Typography>
                <Typography variant="caption" sx={selfEvalStyles.goalStatus(complete)}>
                  {complete ? `Completed · ${entries[goal.id]?.rating}/5` : 'Pending'}
                </Typography>
              </Box>
            </Box>
          );
        })}
      </Box>
    </Box>
  );
}
