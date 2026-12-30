import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { CheckCircle2, XCircle } from 'lucide-react';
import { Pill, SectionCard } from '../../../components/common/index.jsx';
import { form, text } from '../../../styles/common.js';
import { feedbackExtras as feedbackExtraStyles } from '../../../styles/feedbackExtras.js';

export default function ManagerDecisionCard({
  workflow,
  decisionNote,
  error,
  renderGoals,
  onDecisionNoteChange,
  onClose,
  onReject,
  onAccept,
}) {
  const showOverallComment =
    !Array.isArray(workflow.goalEvaluations) || !workflow.goalEvaluations.length || workflow.employeeSummaryNote;

  return (
    <SectionCard
      title="Manager decision · Employee evaluation received"
      subtitle={`Review ${workflow.employeeName}'s evaluation for ${workflow.projectName}. Accept to unlock performance rating, or reject to return it.`}
      icon={CheckCircle2}
      action={
        <Pill tone="warning" dot>
          Step 3 · Decision
        </Pill>
      }
    >
      <Box sx={form.section}>
        {renderGoals(workflow)}
        {showOverallComment && (
          <Box>
            <Typography variant="caption" color="text.secondary">
              {workflow.employeeSummaryNote ? 'Employee overall comment' : 'Employee evaluation submitted'}
            </Typography>
            <Typography variant="body2" sx={[text.quote, feedbackExtraStyles.evalQuote]}>
              {workflow.employeeSummaryNote || workflow.employeeComment}
            </Typography>
          </Box>
        )}
        <TextField
          label="Rejection reason (used if rejecting)"
          multiline
          minRows={2}
          value={decisionNote}
          onChange={(e) => onDecisionNoteChange(e.target.value.slice(0, 500))}
          fullWidth
          placeholder="e.g. Please clarify your contribution to the deployment milestone."
        />
        {error && <Alert severity="error">{error}</Alert>}
        <Box sx={form.actions}>
          <Button variant="text" color="inherit" onClick={onClose}>
            Close
          </Button>
          <Box sx={form.actionGroup}>
            <Button variant="outlined" color="error" startIcon={<XCircle size={16} />} onClick={onReject}>
              Reject appraisal
            </Button>
            <Button variant="contained" color="success" startIcon={<CheckCircle2 size={16} />} onClick={onAccept}>
              Start appraisal
            </Button>
          </Box>
        </Box>
      </Box>
    </SectionCard>
  );
}
