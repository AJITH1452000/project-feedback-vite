import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import Typography from '@mui/material/Typography';
import { alpha } from '@mui/material/styles';
import { Clock, Edit3, FileText, Send } from 'lucide-react';
import { Pill } from '../../../components/common/index.jsx';
import { f1 } from '../../../data/selectors.js';
import { gradientBtn, isGoalComplete } from './helpers.js';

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
      <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 2 }}>
        <Box display="flex" alignItems="center" gap={1.25}>
          <FileText size={20} color="#6754EB" />
          <Box>
            <Typography variant="h4" fontWeight={700}>Review All Evaluations</Typography>
            <Typography variant="caption" color="text.secondary">
              {completedCount} of {goals.length} completed ({completionPct}%)
            </Typography>
          </Box>
        </Box>
        <Pill tone={allComplete ? 'success' : 'warning'} dot>
          {allComplete ? `${f1(weightedScore)} / 5 (${performancePct}%)` : 'Incomplete'}
        </Pill>
      </DialogTitle>
      <DialogContent dividers sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
        {goals.map((g, i) => {
          const ev = entries[g.id] || {};
          const complete = isGoalComplete(ev);
          const wScore = ((Number(ev.rating) || 0) * g.weightage) / 100;
          return (
            <Box
              key={g.id}
              sx={(theme) => ({
                p: 2,
                borderRadius: '12px',
                border: `1px solid ${complete ? theme.palette.surface.border : alpha('#E08A12', 0.45)}`,
                bgcolor: theme.palette.surface.subtle,
              })}
            >
              <Box display="flex" justifyContent="space-between" alignItems="flex-start" gap={1.5} flexWrap="wrap">
                <Box minWidth={0} flex={1}>
                  <Typography variant="subtitle2" fontWeight={700}>{i + 1}. {g.title}</Typography>
                  <Box display="flex" flexWrap="wrap" gap={1} mt={0.75}>
                    <Pill tone="primary">Weightage: {g.weightage}%</Pill>
                    <Pill tone={ev.rating ? 'success' : 'warning'}>
                      Rating: {ev.rating ? `${ev.rating} / 5` : 'Pending'}
                    </Pill>
                    <Pill tone="info">Weighted Score: {wScore.toFixed(2)}</Pill>
                  </Box>
                </Box>
                {!isReadOnly && (
                  <Button
                    size="small"
                    variant="outlined"
                    startIcon={<Edit3 size={14} />}
                    onClick={() => onEditGoal(i)}
                    sx={{ borderRadius: '8px', textTransform: 'none' }}
                  >
                    Edit
                  </Button>
                )}
              </Box>
              <Typography variant="body2" color="text.secondary" mt={1.25}>
                <b>Achievements:</b> {ev.achievements?.trim() || 'Not provided yet.'}
              </Typography>
              {ev.evidence?.trim() && (
                <Typography variant="caption" color="text.secondary" display="block" mt={0.75}>
                  <b>Supporting evidence:</b> {ev.evidence}
                </Typography>
              )}
            </Box>
          );
        })}
      </DialogContent>
      <DialogActions sx={{ px: 3, py: 2, justifyContent: 'space-between', flexWrap: 'wrap', gap: 1 }}>
        <Typography variant="caption" color="text.secondary" display="inline-flex" alignItems="center" gap={0.75}>
          <Clock size={14} /> Overall Weighted Score: <b>{allComplete ? `${f1(weightedScore)} / 5 (${performancePct}%)` : 'Complete all goals to calculate'}</b>
        </Typography>
        <Box display="flex" gap={1}>
          <Button onClick={onClose} sx={{ textTransform: 'none' }}>Close</Button>
          {!isReadOnly && (
            <Button variant="contained" disabled={submitting} onClick={onSubmit} sx={gradientBtn}>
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
          <b>{f1(weightedScore)} / 5 ({performancePct}%)</b>. After submission, your evaluation becomes read-only while awaiting manager review.
        </Typography>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2.5 }}>
        <Button onClick={onClose} disabled={submitting} sx={{ textTransform: 'none' }}>
          Cancel
        </Button>
        <Button
          variant="contained"
          disabled={submitting}
          startIcon={submitting ? <CircularProgress size={14} color="inherit" /> : <Send size={15} />}
          onClick={onConfirm}
          sx={gradientBtn}
        >
          {submitting ? 'Submitting…' : 'Confirm & Submit'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
