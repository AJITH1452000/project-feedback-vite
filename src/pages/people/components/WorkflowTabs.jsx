import { useEffect, useState } from 'react';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import MenuItem from '@mui/material/MenuItem';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { History, ShieldCheck } from 'lucide-react';
import { EmptyState, Pill } from '../../../components/common/index.jsx';
import { peopleSkills as peopleSkillStyles } from '../../../styles/peopleSkills.js';
import { HR_RECOMMENDATIONS } from '../peopleHelpers.js';

export { default as ImprovementPlansTab } from './ImprovementPlansTab.jsx';

export function HrReviewTab({ rows, plans, hrNotes, preselectedEmployee, currentUser, onSaveHrNote }) {
  const [employeeId, setEmployeeId] = useState(preselectedEmployee?.id || rows[0]?.id || '');
  const [recommendation, setRecommendation] = useState(HR_RECOMMENDATIONS[0]);
  const [followUp, setFollowUp] = useState('');
  const [evidence, setEvidence] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (preselectedEmployee?.id) setEmployeeId(preselectedEmployee.id);
  }, [preselectedEmployee]);

  const selected = rows.find((employee) => employee.id === Number(employeeId)) || null;
  const memberPlans = plans.filter((plan) => plan.employeeId === selected?.id);
  const authorized = currentUser?.role === 'hr' || currentUser?.role === 'manager';

  const handleSave = (event) => {
    event.preventDefault();
    if (!selected) return setError('Select an employee.');
    if (!followUp.trim()) return setError('Add follow-up actions.');
    setError('');
    onSaveHrNote({
      id: `hr-${Date.now()}`,
      employeeId: selected.id,
      employeeName: selected.name,
      recommendation,
      followUp: followUp.trim(),
      evidence: evidence.trim(),
      reviewer: currentUser?.name || 'HR Reviewer',
      date: new Date().toISOString().slice(0, 10),
    });
    setFollowUp('');
    setEvidence('');
  };

  if (!authorized) {
    return <Alert severity="info">HR Review is restricted to authorized HR and management reviewers.</Alert>;
  }

  return (
    <Box sx={peopleSkillStyles.root}>
      <Box sx={peopleSkillStyles.card}>
        <Box sx={peopleSkillStyles.cardHead}>
          <Typography variant="h3">HR Review</Typography>
          <Pill tone="primary">Human Review Required</Pill>
        </Box>
        <TextField
          select
          size="small"
          label="Employee"
          value={employeeId}
          onChange={(event) => setEmployeeId(Number(event.target.value))}
          sx={peopleSkillStyles.searchField}
        >
          {rows.map((employee) => (
            <MenuItem key={employee.id} value={employee.id}>
              {employee.name} · {employee.perf.label}
            </MenuItem>
          ))}
        </TextField>

        {selected && (
          <Box sx={peopleSkillStyles.hrGrid}>
            <Box sx={peopleSkillStyles.drawerSection}>
              <Typography variant="subtitle2">Employee Details</Typography>
              <Typography variant="body2">
                {selected.name} · {selected.designation} ({selected.department})
              </Typography>
              <Box sx={peopleSkillStyles.chipRow}>
                <Pill tone={selected.perf.tone} dot>
                  {selected.perf.label}
                </Pill>
                <Pill tone="neutral">{selected.reviewCount} reviews</Pill>
                <Pill tone="neutral">Avg: {selected.displayAvg}</Pill>
              </Box>
            </Box>
            <Box sx={peopleSkillStyles.drawerSection}>
              <Typography variant="subtitle2">Improvement Plan History ({memberPlans.length})</Typography>
              {memberPlans.length ? (
                memberPlans.map((plan) => (
                  <Typography key={plan.id} variant="body2" color="text.secondary">
                    {plan.startDate}: {plan.goal} ({plan.outcome || plan.status})
                  </Typography>
                ))
              ) : (
                <Typography variant="body2" color="text.secondary">
                  No improvement plans recorded.
                </Typography>
              )}
            </Box>
          </Box>
        )}

        <Box component="form" onSubmit={handleSave} noValidate sx={peopleSkillStyles.formGrid}>
          <TextField
            select
            size="small"
            label="HR Recommendation"
            value={recommendation}
            onChange={(event) => setRecommendation(event.target.value)}
          >
            {HR_RECOMMENDATIONS.map((rec) => (
              <MenuItem key={rec} value={rec}>
                {rec}
              </MenuItem>
            ))}
          </TextField>
          <TextField
            size="small"
            label="Supporting Evidence"
            value={evidence}
            onChange={(event) => setEvidence(event.target.value)}
          />
          <TextField
            size="small"
            label="Follow-up Actions"
            required
            value={followUp}
            onChange={(event) => setFollowUp(event.target.value)}
          />
          {error && (
            <Alert severity="error" sx={peopleSkillStyles.fullSpan}>
              {error}
            </Alert>
          )}
          <Box sx={[peopleSkillStyles.actionRow, peopleSkillStyles.fullSpan]}>
            <Button type="submit" variant="contained" startIcon={<ShieldCheck size={16} />}>
              Record HR Review
            </Button>
          </Box>
        </Box>
      </Box>

      <Box sx={peopleSkillStyles.card}>
        <Typography variant="h3">Recorded HR Recommendations ({hrNotes.length})</Typography>
        {hrNotes.length ? (
          hrNotes.map((note) => (
            <Box key={note.id} sx={peopleSkillStyles.planItem}>
              <Box sx={peopleSkillStyles.planMeta}>
                <Typography variant="subtitle2">{note.employeeName}</Typography>
                <Pill tone="info">{note.recommendation}</Pill>
              </Box>
              <Typography variant="body2">{note.followUp}</Typography>
              <Typography variant="caption" color="text.secondary">
                {note.reviewer} · {note.date}
              </Typography>
            </Box>
          ))
        ) : (
          <EmptyState
            icon={ShieldCheck}
            title="No HR reviews recorded"
            description="Save an authorized recommendation above."
          />
        )}
      </Box>
    </Box>
  );
}

export function CaseHistoryTab({ entries }) {
  return (
    <Box sx={peopleSkillStyles.card}>
      <Box sx={peopleSkillStyles.cardHead}>
        <Typography variant="h3">Case History</Typography>
        <Pill tone="primary">{entries.length} records</Pill>
      </Box>
      {entries.length ? (
        <Box sx={peopleSkillStyles.timeline}>
          {entries.map((entry) => (
            <Box key={entry.id} sx={peopleSkillStyles.timelineItem}>
              <Box sx={peopleSkillStyles.timelineDot(entry.tone || 'primary')} />
              <Box sx={peopleSkillStyles.planMeta}>
                <Typography variant="subtitle2">
                  {entry.employeeName} · {entry.category}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  {entry.date}
                </Typography>
              </Box>
              <Typography variant="body2" color="text.secondary">
                {entry.summary}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                By {entry.actor}
              </Typography>
            </Box>
          ))}
        </Box>
      ) : (
        <EmptyState
          icon={History}
          title="No case history yet"
          description="Reviews, plans, and HR actions appear here."
        />
      )}
    </Box>
  );
}
