import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';
import { ArrowRight, X } from 'lucide-react';
import DimensionRating from '../../../components/review/DimensionRating.jsx';
import { CORE_DIMENSIONS } from '../../../data/constants.js';
import { form } from '../../../styles/common.js';
import { feedbackExtras as feedbackExtraStyles } from '../../../styles/feedbackExtras.js';

export default function RatingDialog({
  workflow,
  scores,
  error,
  saving,
  renderGoals,
  onScoreChange,
  onClose,
  onSubmit,
}) {
  return (
    <Dialog open={Boolean(workflow)} onClose={() => !saving && onClose()} maxWidth="md" fullWidth>
      {workflow && (
        <Box component="form" onSubmit={onSubmit} noValidate>
          <DialogTitle>
            <Box display="flex" alignItems="center" justifyContent="space-between" gap={1.5}>
              <Box minWidth={0}>
                <Typography variant="h4">Performance rating · {workflow.employeeName}</Typography>
                <Typography variant="caption" color="text.secondary">
                  {workflow.projectName} · Evaluation accepted. Rate each area on a 1–5 scale and finalize.
                </Typography>
              </Box>
              <IconButton size="small" disabled={saving} onClick={onClose} aria-label="Close rating dialog">
                <X size={18} />
              </IconButton>
            </Box>
          </DialogTitle>
          <DialogContent dividers>
            <Box sx={form.section}>
              {renderGoals(workflow)}
              <Box sx={feedbackExtraStyles.dimsStack}>
                {CORE_DIMENSIONS.map((dimension, index) => (
                  <DimensionRating
                    key={dimension.id}
                    dimension={dimension}
                    value={scores[index]}
                    onChange={(scoreValue) => onScoreChange(index, scoreValue)}
                  />
                ))}
              </Box>
              {error && <Alert severity="error">{error}</Alert>}
            </Box>
          </DialogContent>
          <DialogActions>
            <Button variant="text" color="inherit" onClick={onClose} disabled={saving}>
              Close
            </Button>
            <Button
              type="submit"
              variant="contained"
              disabled={saving}
              endIcon={saving ? <CircularProgress size={16} color="inherit" /> : <ArrowRight size={16} />}
            >
              {saving ? 'Submitting…' : 'Submit final review'}
            </Button>
          </DialogActions>
        </Box>
      )}
    </Dialog>
  );
}
