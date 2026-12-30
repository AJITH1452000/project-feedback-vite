import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import Typography from '@mui/material/Typography';
import { Clock, Edit3, FileText, Send } from 'lucide-react';
import { Pill } from '../../../components/common/index.jsx';
import { f1 } from '../../../data/selectors.js';
import { selfEval as selfEvalStyles } from '../../../styles/selfEval.js';
import { isGoalComplete } from './helpers.js';

export function ReviewAllDialog({
  open,
  onClose,
  goals,
  entries,
  isReadOnly,
  completedCount,
  completionPct,
  allComplete,
  weightedScore,
  performancePct,
  submitting,
  onEditGoal,
  onSubmit,
}) {
  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="md">
      <DialogTitle sx={selfEvalStyles.dialogTitle}>
        <Box sx={selfEvalStyles.dialogTitleRow}>
          <FileText size={20} />
          <Box>
            <Typography variant="h4" color="text.primary">
              Review All Evaluations
            </Typography>
            <Typography variant="caption" color="text.secondary">
              {completedCount} of {goals.length} completed ({completionPct}%)
            </Typography>
          </Box>
        </Box>
        <Pill tone={allComplete ? 'success' : 'warning'} dot>
          {allComplete ? `${f1(weightedScore)} / 5 (${performancePct}%)` : 'Incomplete'}
        </Pill>
      </DialogTitle>
      <DialogContent dividers sx={selfEvalStyles.dialogContent}>
        {goals.map((goal, index) => {
          const entry = entries[goal.id] || {};
          const complete = isGoalComplete(entry);
          const weightedPts = ((Number(entry.rating) || 0) * goal.weightage) / 100;
          return (
            <Box key={goal.id} sx={selfEvalStyles.dialogItem(complete)}>
              <Box sx={selfEvalStyles.dialogItemHead}>
                <Box minWidth={0} flex={1}>
                  <Typography variant="subtitle2">
                    {index + 1}. {goal.title}
                  </Typography>
                  <Box sx={selfEvalStyles.dialogPills}>
                    <Pill tone="primary">Weightage: {goal.weightage}%</Pill>
                    <Pill tone={entry.rating ? 'success' : 'warning'}>
                      Rating: {entry.rating ? `${entry.rating} / 5` : 'Pending'}
                    </Pill>
                    <Pill tone="info">Weighted Score: {weightedPts.toFixed(2)}</Pill>
                  </Box>
                </Box>
                {!isReadOnly && (
                  <Button
                    size="small"
                    variant="outlined"
                    startIcon={<Edit3 size={14} />}
                    onClick={() => onEditGoal(index)}
                  >
                    Edit
                  </Button>
                )}
              </Box>
              <Typography variant="body2" color="text.secondary" mt={1.25}>
                <b>Achievements:</b> {entry.achievements?.trim() || 'Not provided yet.'}
              </Typography>
              {entry.evidence?.trim() && (
                <Typography variant="caption" color="text.secondary" display="block" mt={0.75}>
                  <b>Supporting evidence:</b> {entry.evidence}
                </Typography>
              )}
            </Box>
          );
        })}
      </DialogContent>
      <DialogActions sx={selfEvalStyles.dialogActions}>
        <Typography variant="caption" color="text.secondary" sx={selfEvalStyles.dialogMeta}>
          <Clock size={14} /> Overall Weighted Score:{' '}
          <b>{allComplete ? `${f1(weightedScore)} / 5 (${performancePct}%)` : 'Complete all goals to calculate'}</b>
        </Typography>
        <Box sx={selfEvalStyles.actionGroup}>
          <Button onClick={onClose}>Close</Button>
          {!isReadOnly && (
            <Button variant="contained" disabled={submitting} onClick={onSubmit} sx={selfEvalStyles.primaryBtn}>
              Submit Evaluation to Manager
            </Button>
          )}
        </Box>
      </DialogActions>
    </Dialog>
  );
}

export function SubmitConfirmDialog({
  open,
  onClose,
  goalCount,
  weightedScore,
  performancePct,
  submitting,
  onConfirm,
}) {
  return (
    <Dialog open={open} onClose={submitting ? undefined : onClose} maxWidth="xs" fullWidth>
      <DialogTitle>Submit Self-Evaluation?</DialogTitle>
      <DialogContent>
        <Typography variant="body2" color="text.secondary">
          You are submitting <b>{goalCount} goals</b> with an overall weighted self-rating of{' '}
          <b>
            {f1(weightedScore)} / 5 ({performancePct}%)
          </b>
          . After submission, your evaluation becomes read-only while awaiting manager review.
        </Typography>
      </DialogContent>
      <DialogActions sx={selfEvalStyles.confirmActions}>
        <Button onClick={onClose} disabled={submitting}>
          Cancel
        </Button>
        <Button
          variant="contained"
          disabled={submitting}
          startIcon={submitting ? <CircularProgress size={14} color="inherit" /> : <Send size={15} />}
          onClick={onConfirm}
          sx={selfEvalStyles.primaryBtn}
        >
          {submitting ? 'Submitting…' : 'Confirm & Submit'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
