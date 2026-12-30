import { useEffect, useState } from 'react';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import MenuItem from '@mui/material/MenuItem';
import Step from '@mui/material/Step';
import StepLabel from '@mui/material/StepLabel';
import Stepper from '@mui/material/Stepper';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { ClipboardCheck, FileText, MessageSquare, UserCheck } from 'lucide-react';
import { EmptyState, Pill } from '../../../components/common/index.jsx';
import { peopleSkills as peopleSkillStyles } from '../../../styles/peopleSkills.js';
import { IMPROVEMENT_WORKFLOW_STEPS, PROGRESS_OUTCOMES } from '../peopleHelpers.js';
import FinalOutcomeSection from './FinalOutcomeSection.jsx';
import ProgressReviewSection from './ProgressReviewSection.jsx';

const STAGE_TO_STEP = {
  'Manager Assessment': 3,
  'Employee Discussion': 4,
  Draft: 5,
  Active: 6,
  Completed: 7,
};

const STEP_TO_STAGE = {
  3: 'Manager Assessment',
  4: 'Employee Discussion',
  5: 'Draft',
  6: 'Active',
  7: 'Completed',
};

const NEXT_STAGE = {
  'Manager Assessment': 'Employee Discussion',
  'Employee Discussion': 'Draft',
  Draft: 'Active',
  Active: 'Completed',
};

const STATUS_TONE = {
  'Manager Assessment': 'warning',
  'Employee Discussion': 'info',
  Draft: 'primary',
  Active: 'success',
  Completed: 'success',
};

const STAGE_META = {
  'Manager Assessment': { heading: 'Manager Assessment', button: 'Save Manager Assessment' },
  'Employee Discussion': { heading: 'Employee Discussion', button: 'Save Employee Discussion' },
  Draft: { heading: 'Coaching / PIP Draft', button: 'Save Draft Plan' },
  Active: { heading: 'Progress Review', button: 'Save Progress Review' },
  Completed: { heading: 'Final Outcome', button: 'Save Final Outcome' },
};

const MANAGER_DECISIONS = ['Proceed to Coaching / PIP', 'Extend Monitoring', 'No Further Action', 'Refer to HR'];

const REVIEW_FREQUENCIES = ['Weekly', 'Bi-weekly', 'Monthly'];

const emptyPlanForm = (employee, managerName, status = 'Manager Assessment') => ({
  employeeId: employee?.id || '',
  employeeName: employee?.name || '',
  currentRating: employee?.reviewCount ? employee.displayAvg : '—',
  responsibleManager: managerName || '',
  startDate: new Date().toISOString().slice(0, 10),
  targetCompletionDate: '',
  reviewFrequency: 'Weekly',
  goal: '',
  target: '',
  trainingSupport: '',
  managerComments: '',
  discussionDate: new Date().toISOString().slice(0, 10),
  employeeComments: '',
  challenges: '',
  requiredSupport: '',
  managerDecision: '',
  checkInDate: new Date().toISOString().slice(0, 10),
  progressSummary: '',
  observedImprovements: '',
  remainingGaps: '',
  completionDate: new Date().toISOString().slice(0, 10),
  finalSummary: '',
  status,
  outcome: '',
});

export default function ImprovementPlansTab({
  rows,
  plans,
  preselectedEmployee,
  currentUser,
  onSavePlan,
  onAddProgressReview,
  onFinalizeOutcome,
  onUpdateStage,
  onUpdateOutcome,
}) {
  const [form, setForm] = useState(() => emptyPlanForm(preselectedEmployee, currentUser?.name));
  const [selectedPlanId, setSelectedPlanId] = useState(() => plans[0]?.id || null);
  const [error, setError] = useState('');

  useEffect(() => {
    if (preselectedEmployee) {
      setForm(emptyPlanForm(preselectedEmployee, currentUser?.name));
    }
  }, [preselectedEmployee, currentUser?.name]);

  const activePlan = plans.find((p) => p.id === selectedPlanId) || null;
  const activeStep = STAGE_TO_STEP[form.status] ?? 3;
  const isEmployeeLocked = form.status !== 'Manager Assessment' && Boolean(form.employeeId);
  const meta = STAGE_META[form.status] || STAGE_META['Manager Assessment'];

  const counts = {
    assessment: plans.filter((p) => p.status === 'Manager Assessment').length,
    discussion: plans.filter((p) => p.status === 'Employee Discussion').length,
    draft: plans.filter((p) => p.status === 'Draft').length,
    active: plans.filter((p) => p.status === 'Active').length,
  };

  const setField = (key, value) => {
    setError('');
    setForm((cur) => ({ ...cur, [key]: value }));
  };

  const handleEmployeeChange = (id) => {
    const emp = rows.find((r) => r.id === Number(id));
    setForm((cur) => ({
      ...cur,
      employeeId: emp?.id || '',
      employeeName: emp?.name || '',
      currentRating: emp?.reviewCount ? emp.displayAvg : '—',
    }));
  };

  const loadPlanIntoForm = (plan, stageOverride) => {
    setSelectedPlanId(plan.id);
    setError('');
    setForm((cur) => ({
      ...cur,
      employeeId: plan.employeeId,
      employeeName: plan.employeeName,
      currentRating: plan.currentRating || '—',
      status: stageOverride || plan.status,
    }));
  };

  const handleStepClick = (index) => {
    const targetStage = STEP_TO_STAGE[index];
    if (!targetStage) return;
    if (targetStage !== 'Manager Assessment' && activePlan) {
      loadPlanIntoForm(activePlan, targetStage);
      return;
    }
    setField('status', targetStage);
  };

  const submitPlan = (e) => {
    e.preventDefault();
    if (!form.employeeId) return setError('Select an employee.');

    if (form.status === 'Employee Discussion') {
      if (!form.discussionDate) return setError('Select a discussion date.');
      if (!form.employeeComments.trim()) return setError('Enter employee comments.');
      if (!form.managerDecision) return setError('Select a manager decision.');
    } else if (form.status === 'Active') {
      if (!form.checkInDate) return setError('Select a check-in date.');
      if (!form.progressSummary.trim()) return setError('Enter a progress summary.');
    } else if (form.status === 'Completed') {
      if (!form.completionDate) return setError('Select a completion date.');
      if (!form.outcome) return setError('Select a final outcome.');
      if (!form.finalSummary.trim()) return setError('Enter a final summary.');
    } else {
      if (!form.goal.trim()) return setError('Enter an improvement goal.');
      if (!form.target.trim()) return setError('Enter a measurable target.');
      if (!form.managerComments.trim()) return setError('Document manager comments.');
    }

    setError('');
    const newId = `pip-${Date.now()}`;
    const summaryGoal =
      form.goal.trim() ||
      form.progressSummary.trim() ||
      form.finalSummary.trim() ||
      form.employeeComments.trim() ||
      meta.heading;

    onSavePlan({
      ...form,
      goal: summaryGoal,
      id: newId,
      createdAt: new Date().toISOString(),
    });
    setSelectedPlanId(newId);
    setForm(emptyPlanForm(null, currentUser?.name, form.status));
  };

  const summaryCards = [
    { label: 'Manager Assessment', count: counts.assessment, tone: 'warning', icon: ClipboardCheck },
    { label: 'Employee Discussion', count: counts.discussion, tone: 'info', icon: MessageSquare },
    { label: 'Draft Plans', count: counts.draft, tone: 'primary', icon: FileText },
    { label: 'Active Plans', count: counts.active, tone: 'success', icon: UserCheck },
  ];

  return (
    <Box sx={peopleSkillStyles.root}>
      <Box sx={peopleSkillStyles.summaryGrid}>
        {summaryCards.map((c) => {
          const Icon = c.icon;
          return (
            <Box key={c.label} sx={peopleSkillStyles.summaryCard(c.tone, false)}>
              <Box sx={peopleSkillStyles.summaryCardTop}>
                <Typography variant="subtitle2" color="text.secondary">
                  {c.label}
                </Typography>
                <Box sx={peopleSkillStyles.summaryIcon(c.tone)}>
                  <Icon size={18} />
                </Box>
              </Box>
              <Typography variant="kpi">{c.count}</Typography>
            </Box>
          );
        })}
      </Box>

      <Box sx={peopleSkillStyles.card}>
        <Box sx={peopleSkillStyles.cardHead}>
          <Typography variant="h3">Improvement Workflow</Typography>
          <Pill tone={STATUS_TONE[form.status] || 'primary'} dot>
            {activePlan ? `${activePlan.employeeName} · ${form.status}` : form.status}
          </Pill>
        </Box>
        <Box sx={peopleSkillStyles.workflowWrap}>
          <Stepper alternativeLabel activeStep={activeStep} sx={peopleSkillStyles.stepper}>
            {IMPROVEMENT_WORKFLOW_STEPS.map((label, index) => (
              <Step
                key={label}
                onClick={() => handleStepClick(index)}
                sx={STEP_TO_STAGE[index] ? peopleSkillStyles.rowPointer : undefined}
              >
                <StepLabel>
                  <Typography variant="caption">{label}</Typography>
                </StepLabel>
              </Step>
            ))}
          </Stepper>
        </Box>
      </Box>

      {form.status === 'Active' ? (
        <ProgressReviewSection
          plan={activePlan}
          currentUser={currentUser}
          onSaveReview={onAddProgressReview}
          onCompleteFinal={(planId) => {
            const target = plans.find((p) => p.id === planId);
            if (target) loadPlanIntoForm(target, 'Completed');
            onUpdateStage(planId, 'Completed');
          }}
        />
      ) : form.status === 'Completed' ? (
        <FinalOutcomeSection
          plan={activePlan}
          currentUser={currentUser}
          onFinalizeOutcome={(planId, payload) => {
            const target = plans.find((p) => p.id === planId);
            onFinalizeOutcome(planId, payload);
            if (payload.outcome === 'Extend Improvement Plan' || payload.outcome === 'Additional Support') {
              if (target) {
                setSelectedPlanId(target.id);
                setForm((cur) => ({
                  ...cur,
                  employeeId: target.employeeId,
                  employeeName: target.employeeName,
                  currentRating: target.currentRating || '—',
                  startDate: target.startDate || cur.startDate,
                  targetCompletionDate: '',
                  reviewFrequency: target.reviewFrequency || 'Weekly',
                  goal: target.goal || '',
                  target: target.target || '',
                  trainingSupport: target.trainingSupport || '',
                  managerComments: payload.finalSummary,
                  status: 'Draft',
                }));
              }
            }
          }}
        />
      ) : (
        <Box component="form" onSubmit={submitPlan} noValidate sx={peopleSkillStyles.card}>
          <Typography variant="h3">{meta.heading}</Typography>
          <Box sx={peopleSkillStyles.formGrid}>
            {isEmployeeLocked ? (
              <TextField
                size="small"
                label="Employee"
                value={form.employeeName}
                InputProps={{ readOnly: true }}
                helperText={`Current rating: ${form.currentRating}`}
              />
            ) : (
              <TextField
                select
                size="small"
                label="Employee"
                required
                value={form.employeeId}
                onChange={(e) => handleEmployeeChange(e.target.value)}
                helperText={form.employeeId ? `Current rating: ${form.currentRating}` : undefined}
              >
                {rows.map((r) => (
                  <MenuItem key={r.id} value={r.id}>
                    {r.name} ({r.perf.label})
                  </MenuItem>
                ))}
              </TextField>
            )}

            {form.status === 'Employee Discussion' && (
              <>
                <TextField
                  size="small"
                  type="date"
                  label="Discussion Date"
                  required
                  InputLabelProps={{ shrink: true }}
                  value={form.discussionDate}
                  onChange={(e) => setField('discussionDate', e.target.value)}
                />
                <TextField
                  size="small"
                  label="Employee Comments"
                  required
                  multiline
                  minRows={2}
                  sx={peopleSkillStyles.fullSpan}
                  value={form.employeeComments}
                  onChange={(e) => setField('employeeComments', e.target.value)}
                />
                <Box sx={peopleSkillStyles.pairGrid}>
                  <TextField
                    size="small"
                    label="Challenges"
                    multiline
                    minRows={2}
                    value={form.challenges}
                    onChange={(e) => setField('challenges', e.target.value)}
                  />
                  <TextField
                    size="small"
                    label="Required Support"
                    multiline
                    minRows={2}
                    value={form.requiredSupport}
                    onChange={(e) => setField('requiredSupport', e.target.value)}
                  />
                </Box>
                <TextField
                  select
                  size="small"
                  label="Manager Decision"
                  required
                  value={form.managerDecision}
                  onChange={(e) => setField('managerDecision', e.target.value)}
                >
                  {MANAGER_DECISIONS.map((dec) => (
                    <MenuItem key={dec} value={dec}>
                      {dec}
                    </MenuItem>
                  ))}
                </TextField>
              </>
            )}

            {form.status === 'Manager Assessment' && (
              <>
                <TextField
                  size="small"
                  type="date"
                  label="Assessment Date"
                  InputLabelProps={{ shrink: true }}
                  value={form.startDate}
                  onChange={(e) => setField('startDate', e.target.value)}
                />
                <TextField
                  size="small"
                  label="Key Concern / Goal"
                  required
                  value={form.goal}
                  onChange={(e) => setField('goal', e.target.value)}
                />
                <TextField
                  size="small"
                  label="Expected Target"
                  required
                  value={form.target}
                  onChange={(e) => setField('target', e.target.value)}
                  sx={peopleSkillStyles.twoSpan}
                />
                <TextField
                  size="small"
                  label="Manager Comments"
                  required
                  multiline
                  minRows={2}
                  sx={peopleSkillStyles.fullSpan}
                  value={form.managerComments}
                  onChange={(e) => setField('managerComments', e.target.value)}
                />
              </>
            )}

            {form.status === 'Draft' && (
              <>
                <TextField
                  size="small"
                  type="date"
                  label="Start Date"
                  InputLabelProps={{ shrink: true }}
                  value={form.startDate}
                  onChange={(e) => setField('startDate', e.target.value)}
                />
                <TextField
                  size="small"
                  type="date"
                  label="Target Date"
                  InputLabelProps={{ shrink: true }}
                  value={form.targetCompletionDate}
                  onChange={(e) => setField('targetCompletionDate', e.target.value)}
                />
                <TextField
                  select
                  size="small"
                  label="Review Frequency"
                  value={form.reviewFrequency}
                  onChange={(e) => setField('reviewFrequency', e.target.value)}
                >
                  {REVIEW_FREQUENCIES.map((freq) => (
                    <MenuItem key={freq} value={freq}>
                      {freq}
                    </MenuItem>
                  ))}
                </TextField>
                <TextField
                  size="small"
                  label="Improvement Goal"
                  required
                  value={form.goal}
                  onChange={(e) => setField('goal', e.target.value)}
                />
                <TextField
                  size="small"
                  label="Measurable Target"
                  required
                  value={form.target}
                  onChange={(e) => setField('target', e.target.value)}
                />
                <TextField
                  size="small"
                  label="Training & Support"
                  value={form.trainingSupport}
                  onChange={(e) => setField('trainingSupport', e.target.value)}
                  sx={peopleSkillStyles.fullSpan}
                />
                <TextField
                  size="small"
                  label="Manager Comments"
                  required
                  multiline
                  minRows={2}
                  sx={peopleSkillStyles.fullSpan}
                  value={form.managerComments}
                  onChange={(e) => setField('managerComments', e.target.value)}
                />
              </>
            )}

            {form.status === 'Completed' && (
              <>
                <TextField
                  size="small"
                  type="date"
                  label="Completion Date"
                  required
                  InputLabelProps={{ shrink: true }}
                  value={form.completionDate}
                  onChange={(e) => setField('completionDate', e.target.value)}
                />
                <TextField
                  select
                  size="small"
                  label="Final Outcome"
                  required
                  value={form.outcome}
                  onChange={(e) => setField('outcome', e.target.value)}
                  sx={peopleSkillStyles.twoSpan}
                >
                  {PROGRESS_OUTCOMES.map((o) => (
                    <MenuItem key={o} value={o}>
                      {o}
                    </MenuItem>
                  ))}
                </TextField>
                <TextField
                  size="small"
                  label="Final Summary"
                  required
                  multiline
                  minRows={2}
                  sx={peopleSkillStyles.fullSpan}
                  value={form.finalSummary}
                  onChange={(e) => setField('finalSummary', e.target.value)}
                />
              </>
            )}
          </Box>
          {error && <Alert severity="error">{error}</Alert>}
          <Box sx={peopleSkillStyles.actionRow}>
            <Button type="submit" variant="contained">
              {meta.button}
            </Button>
          </Box>
        </Box>
      )}

      {form.status !== 'Active' && form.status !== 'Completed' && (
        <Box sx={peopleSkillStyles.card}>
          <Typography variant="h3">Recorded Plans ({plans.length})</Typography>
          {plans.length ? (
            plans.map((p) => {
              const nextStage = NEXT_STAGE[p.status];
              const isSelected = activePlan?.id === p.id;
              return (
                <Box
                  key={p.id}
                  sx={[
                    peopleSkillStyles.planItem,
                    peopleSkillStyles.rowPointer,
                    isSelected && peopleSkillStyles.planItemActive,
                  ]}
                  onClick={() => loadPlanIntoForm(p)}
                >
                  <Box sx={peopleSkillStyles.planMeta}>
                    <Box>
                      <Typography variant="subtitle2">
                        {p.employeeName} · Rating {p.currentRating}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        Manager: {p.responsibleManager || '—'} · Start: {p.startDate || '—'}
                        {p.targetCompletionDate ? ` · Target: ${p.targetCompletionDate}` : ''}
                      </Typography>
                    </Box>
                    <Box sx={peopleSkillStyles.chipRow} onClick={(e) => e.stopPropagation()}>
                      <Pill tone={STATUS_TONE[p.status] || 'primary'} dot>
                        {p.status}
                      </Pill>
                      {p.status === 'Completed' && (
                        <TextField
                          select
                          size="small"
                          label="Outcome"
                          value={p.outcome || ''}
                          onChange={(e) => {
                            setSelectedPlanId(p.id);
                            onUpdateOutcome(p.id, e.target.value);
                          }}
                          sx={peopleSkillStyles.filterSelect}
                        >
                          {PROGRESS_OUTCOMES.map((o) => (
                            <MenuItem key={o} value={o}>
                              {o}
                            </MenuItem>
                          ))}
                        </TextField>
                      )}
                    </Box>
                  </Box>
                  <Box sx={peopleSkillStyles.planMeta}>
                    <Box>
                      <Typography variant="body2">{p.goal}</Typography>
                      {p.target && (
                        <Typography variant="caption" color="text.secondary">
                          Target: {p.target}
                        </Typography>
                      )}
                      {p.managerDecision && (
                        <Typography variant="caption" color="text.secondary" display="block">
                          Decision: {p.managerDecision}
                        </Typography>
                      )}
                    </Box>
                    {nextStage && (
                      <Button
                        size="small"
                        variant="contained"
                        onClick={(e) => {
                          e.stopPropagation();
                          loadPlanIntoForm(p, nextStage);
                          onUpdateStage(p.id, nextStage);
                        }}
                      >
                        Move to {nextStage}
                      </Button>
                    )}
                  </Box>
                </Box>
              );
            })
          ) : (
            <EmptyState
              icon={ClipboardCheck}
              title="No improvement plans yet"
              description="Create a documented plan above."
            />
          )}
        </Box>
      )}
    </Box>
  );
}
