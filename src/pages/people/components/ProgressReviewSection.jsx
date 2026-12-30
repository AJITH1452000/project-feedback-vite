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

const STATUS_OPTIONS = [
  { value: 'On Track', tone: 'success' },
  { value: 'Improving', tone: 'info' },
  { value: 'Needs Support', tone: 'warning' },
  { value: 'No Improvement', tone: 'error' },
  { value: 'Target Achieved', tone: 'success' },
];

const STATUS_TONE = Object.fromEntries(STATUS_OPTIONS.map((o) => [o.value, o.tone]));

const todayIso = () => new Date().toISOString().slice(0, 10);

export default function ProgressReviewSection({ plan, currentUser, onSaveReview, onCompleteFinal }) {
  const [checkInDate, setCheckInDate] = useState(todayIso);
  const [progressStatus, setProgressStatus] = useState('');
  const [currentResult, setCurrentResult] = useState('');
  const [managerComments, setManagerComments] = useState('');
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);

  const isActivePlan = Boolean(plan && plan.status === 'Active');
  const isAuthorized = currentUser?.role === 'manager' || currentUser?.role === 'hr';

  const history = useMemo(
    () =>
      isActivePlan
        ? [...(Array.isArray(plan?.progressReviews) ? plan.progressReviews : [])].sort((a, b) =>
            String(b.reviewDate).localeCompare(String(a.reviewDate)),
          )
        : [],
    [isActivePlan, plan?.progressReviews],
  );

  const isDirty = Boolean(progressStatus || currentResult.trim() || managerComments.trim());

  const validate = () => {
    const next = {};
    const today = todayIso();
    if (!isActivePlan) {
      next.form = 'Step 7 is available only for an active plan.';
    }
    if (!checkInDate) {
      next.checkInDate = 'Check-in date is required.';
    } else {
      if (checkInDate > today) {
        next.checkInDate = 'Future-dated reviews are not allowed.';
      }
      if (plan?.startDate && checkInDate < plan.startDate) {
        next.checkInDate = `Check-in date cannot be before ${plan.startDate}.`;
      }
      if (plan?.targetCompletionDate && checkInDate > plan.targetCompletionDate) {
        next.checkInDate = `Check-in date cannot be after ${plan.targetCompletionDate}.`;
      }
      if (history.some((r) => r.reviewDate === checkInDate)) {
        next.checkInDate = 'A review already exists for this date.';
      }
    }
    if (!progressStatus) next.progressStatus = 'Select a progress status.';
    if (!currentResult.trim()) next.currentResult = 'Enter the current result.';
    if (!managerComments.trim()) next.managerComments = 'Enter manager comments.';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSave = async () => {
    if (!validate() || saving) return;
    setSaving(true);
    try {
      await onSaveReview(plan.id, {
        id: `pr-${Date.now()}`,
        reviewDate: checkInDate,
        progressStatus,
        currentResult: currentResult.trim(),
        managerComments: managerComments.trim(),
        reviewedBy: currentUser?.name || 'Manager',
        createdAt: new Date().toISOString(),
      });
      setProgressStatus('');
      setCurrentResult('');
      setManagerComments('');
      setErrors({});
    } finally {
      setSaving(false);
    }
  };

  const canComplete = isActivePlan && isAuthorized && history.length > 0 && !isDirty;

  if (!isActivePlan) {
    return (
      <Box sx={peopleSkillStyles.card}>
        <Typography variant="h3">Active Plan Details</Typography>
        <Alert severity="info">
          No active plan available. Complete Start Plan in Step 6 to begin progress reviews.
        </Alert>
      </Box>
    );
  }

  return (
    <Box sx={peopleSkillStyles.root}>
      {/* Active Plan Details */}
      <Box sx={peopleSkillStyles.card}>
        <Typography variant="h3">Active Plan Details</Typography>
        <Box sx={peopleSkillStyles.formGrid}>
          <TextField
            size="small"
            label="Employee Name"
            value={plan.employeeName || '—'}
            InputProps={{ readOnly: true }}
          />
          <TextField
            size="small"
            label="Measurable Target"
            value={plan.target || '—'}
            InputProps={{ readOnly: true }}
          />
          <TextField
            size="small"
            label="Review Frequency"
            value={plan.reviewFrequency || 'Weekly'}
            InputProps={{ readOnly: true }}
          />
          <TextField size="small" label="Start Date" value={plan.startDate || '—'} InputProps={{ readOnly: true }} />
          <TextField
            size="small"
            label="Target Date"
            value={plan.targetCompletionDate || '—'}
            InputProps={{ readOnly: true }}
          />
        </Box>
      </Box>

      {/* Progress Review Form */}
      <Box sx={peopleSkillStyles.card}>
        <Typography variant="h3">Progress Review</Typography>
        {errors.form && <Alert severity="error">{errors.form}</Alert>}

        <Box sx={peopleSkillStyles.formGrid}>
          <TextField
            size="small"
            type="date"
            label="Check-in Date"
            required
            InputLabelProps={{ shrink: true }}
            inputProps={{ max: todayIso() }}
            value={checkInDate}
            onChange={(e) => {
              setCheckInDate(e.target.value);
              setErrors((cur) => ({ ...cur, checkInDate: undefined }));
            }}
            error={Boolean(errors.checkInDate)}
            helperText={errors.checkInDate}
          />
          <TextField
            select
            size="small"
            label="Progress Status"
            required
            value={progressStatus}
            onChange={(e) => {
              setProgressStatus(e.target.value);
              setErrors((cur) => ({ ...cur, progressStatus: undefined }));
            }}
            error={Boolean(errors.progressStatus)}
            helperText={errors.progressStatus}
          >
            {STATUS_OPTIONS.map((opt) => (
              <MenuItem key={opt.value} value={opt.value}>
                <Pill tone={opt.tone} dot>
                  {opt.value}
                </Pill>
              </MenuItem>
            ))}
          </TextField>
          <TextField
            size="small"
            label="Current Result"
            required
            value={currentResult}
            onChange={(e) => {
              setCurrentResult(e.target.value);
              setErrors((cur) => ({ ...cur, currentResult: undefined }));
            }}
            error={Boolean(errors.currentResult)}
            helperText={errors.currentResult}
          />
          <TextField
            size="small"
            label="Manager Comments"
            required
            multiline
            minRows={3}
            sx={peopleSkillStyles.fullSpan}
            value={managerComments}
            onChange={(e) => {
              setManagerComments(e.target.value);
              setErrors((cur) => ({ ...cur, managerComments: undefined }));
            }}
            error={Boolean(errors.managerComments)}
            helperText={errors.managerComments}
          />
        </Box>

        <Box sx={peopleSkillStyles.actionRow}>
          <Button
            variant="outlined"
            disabled={saving}
            onClick={handleSave}
            startIcon={saving ? <CircularProgress size={14} /> : undefined}
          >
            {saving ? 'Saving...' : 'Save Progress Review'}
          </Button>
          <Button variant="contained" disabled={!canComplete} onClick={() => setConfirmOpen(true)}>
            Complete Final Review
          </Button>
        </Box>
      </Box>

      {/* Progress Review History */}
      <Box sx={peopleSkillStyles.card}>
        <Box sx={peopleSkillStyles.cardHead}>
          <Typography variant="h3">Progress Review History</Typography>
          <Pill tone="primary">{history.length}</Pill>
        </Box>
        {history.length ? (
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
        ) : (
          <Typography variant="body2" color="text.secondary">
            No progress reviews yet
          </Typography>
        )}
      </Box>

      <Dialog open={confirmOpen} onClose={() => setConfirmOpen(false)} maxWidth="xs" fullWidth>
        <DialogTitle>Complete Final Review</DialogTitle>
        <DialogContent>
          <Typography variant="body2" color="text.secondary">
            Mark Step 7 complete for {plan.employeeName} and move to Step 8 – Final Outcome?
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button variant="text" onClick={() => setConfirmOpen(false)}>
            Cancel
          </Button>
          <Button
            variant="contained"
            onClick={() => {
              setConfirmOpen(false);
              onCompleteFinal(plan.id);
            }}
          >
            Confirm
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
