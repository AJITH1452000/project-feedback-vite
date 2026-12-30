import { useMemo, useState } from 'react';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import MenuItem from '@mui/material/MenuItem';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { Pill } from '../../../components/common/index.jsx';
import { peopleSkills as peopleSkillStyles } from '../../../styles/peopleSkills.js';
import { PROGRESS_OUTCOMES } from '../peopleHelpers.js';

const STATUS_TONE = {
  'On Track': 'success',
  Improving: 'info',
  'Needs Support': 'warning',
  'No Improvement': 'error',
  'Target Achieved': 'success',
};

const todayIso = () => new Date().toISOString().slice(0, 10);

export default function FinalOutcomeSection({ plan, currentUser, onFinalizeOutcome }) {
  const [decisionDate, setDecisionDate] = useState(plan?.decisionDate || todayIso());
  const [outcome, setOutcome] = useState(plan?.outcome || '');
  const [finalSummary, setFinalSummary] = useState(plan?.finalSummary || '');
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);

  const history = useMemo(
    () =>
      [...(Array.isArray(plan?.progressReviews) ? plan.progressReviews : [])].sort((a, b) =>
        String(b.reviewDate).localeCompare(String(a.reviewDate)),
      ),
    [plan?.progressReviews],
  );

  const latestReview = history[0] || null;
  const isFinalized = Boolean(plan?.finalizedAt || plan?.hrReviewPending);
  const isEligible = Boolean(
    plan && (plan.status === 'Completed' || plan.status === 'HR Review Pending') && history.length > 0,
  );

  const validate = () => {
    const next = {};
    const today = todayIso();
    if (!decisionDate) {
      next.decisionDate = 'Decision date is required.';
    } else {
      if (decisionDate > today) {
        next.decisionDate = 'Future decision dates are not allowed.';
      }
      if (latestReview?.reviewDate && decisionDate < latestReview.reviewDate) {
        next.decisionDate = `Decision date cannot be before ${latestReview.reviewDate}.`;
      }
    }
    if (!outcome) next.outcome = 'Select a final outcome.';
    if (!finalSummary.trim()) next.finalSummary = 'Enter a final summary.';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleConfirm = async () => {
    if (saving || isFinalized) return;
    setConfirmOpen(false);
    setSaving(true);
    try {
      await onFinalizeOutcome(plan.id, {
        decisionDate,
        outcome,
        finalSummary: finalSummary.trim(),
        decidedBy: currentUser?.name || 'Manager',
      });
    } finally {
      setSaving(false);
    }
  };

  if (!plan || !isEligible) {
    return (
      <Box sx={peopleSkillStyles.card}>
        <Typography variant="h3">Final Outcome</Typography>
        <Alert severity="info">Complete at least one progress review and click Complete Final Review in Step 7.</Alert>
      </Box>
    );
  }

  return (
    <Box sx={peopleSkillStyles.root}>
      {/* Final Outcome Form */}
      <Box sx={peopleSkillStyles.card}>
        <Box sx={peopleSkillStyles.cardHead}>
          <Typography variant="h3">Final Outcome</Typography>
          {isFinalized && (
            <Pill tone={plan.hrReviewPending ? 'warning' : 'success'} dot>
              {plan.hrReviewPending ? 'HR Review Pending' : `Finalized · ${plan.outcome}`}
            </Pill>
          )}
        </Box>

        <Box sx={peopleSkillStyles.formGrid}>
          {/* Row 1 */}
          <TextField size="small" label="Employee" value={plan.employeeName || '—'} InputProps={{ readOnly: true }} />
          <TextField
            size="small"
            label="Measurable Target"
            value={plan.target || '—'}
            InputProps={{ readOnly: true }}
          />
          <TextField
            size="small"
            label="Final Result"
            value={latestReview?.currentResult || '—'}
            InputProps={{ readOnly: true }}
          />

          {/* Row 2 */}
          <Box sx={peopleSkillStyles.pairGrid}>
            <TextField
              size="small"
              type="date"
              label="Decision Date"
              required
              InputLabelProps={{ shrink: true }}
              inputProps={{ max: todayIso(), min: latestReview?.reviewDate || undefined }}
              value={decisionDate}
              onChange={(e) => {
                setDecisionDate(e.target.value);
                setErrors((cur) => ({ ...cur, decisionDate: undefined }));
              }}
              error={Boolean(errors.decisionDate)}
              helperText={errors.decisionDate}
              disabled={isFinalized}
            />
            <TextField
              select
              size="small"
              label="Final Outcome"
              required
              value={outcome}
              onChange={(e) => {
                setOutcome(e.target.value);
                setErrors((cur) => ({ ...cur, outcome: undefined }));
              }}
              error={Boolean(errors.outcome)}
              helperText={errors.outcome}
              disabled={isFinalized}
            >
              {PROGRESS_OUTCOMES.map((o) => (
                <MenuItem key={o} value={o}>
                  {o}
                </MenuItem>
              ))}
            </TextField>
          </Box>

          {/* Row 3 */}
          <TextField
            size="small"
            label="Final Summary"
            required
            multiline
            minRows={3}
            sx={peopleSkillStyles.fullSpan}
            value={finalSummary}
            onChange={(e) => {
              setFinalSummary(e.target.value);
              setErrors((cur) => ({ ...cur, finalSummary: undefined }));
            }}
            error={Boolean(errors.finalSummary)}
            helperText={errors.finalSummary}
            disabled={isFinalized}
          />
        </Box>

        {!isFinalized && (
          <Box sx={peopleSkillStyles.actionRow}>
            <Button
              variant="contained"
              disabled={saving}
              startIcon={saving ? <CircularProgress size={14} color="inherit" /> : undefined}
              onClick={() => {
                if (validate()) setConfirmOpen(true);
              }}
            >
              {saving ? 'Saving...' : 'Save Final Outcome'}
            </Button>
          </Box>
        )}
      </Box>

      {/* Progress Review Summary */}
      <Box sx={peopleSkillStyles.card}>
        <Box sx={peopleSkillStyles.cardHead}>
          <Typography variant="h3">Progress Review Summary</Typography>
          <Pill tone="primary">{history.length}</Pill>
        </Box>
        <Box sx={peopleSkillStyles.tableScroll}>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>Check-in Date</TableCell>
                <TableCell>Current Result</TableCell>
                <TableCell>Progress Status</TableCell>
                <TableCell>Manager Comments</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {history.map((item) => (
                <TableRow key={item.id} hover>
                  <TableCell>{item.reviewDate}</TableCell>
                  <TableCell>{item.currentResult}</TableCell>
                  <TableCell>
                    <Pill tone={STATUS_TONE[item.progressStatus] || 'primary'} dot>
                      {item.progressStatus}
                    </Pill>
                  </TableCell>
                  <TableCell>{item.managerComments || '—'}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Box>
      </Box>

      <Dialog open={confirmOpen} onClose={() => setConfirmOpen(false)} maxWidth="xs" fullWidth>
        <DialogTitle>Confirm Final Outcome</DialogTitle>
        <DialogContent>
          <Typography variant="body2" color="text.secondary">
            Save <strong>{outcome}</strong> for {plan.employeeName}?
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button variant="text" onClick={() => setConfirmOpen(false)}>
            Cancel
          </Button>
          <Button variant="contained" onClick={handleConfirm}>
            Confirm
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
