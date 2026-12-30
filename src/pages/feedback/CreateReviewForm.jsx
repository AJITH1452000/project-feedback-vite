import { useEffect, useMemo, useState } from 'react';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';
import { useTheme } from '@mui/material/styles';
import { ClipboardList, Lock, RotateCcw, Save, Send, X } from 'lucide-react';
import FeedbackResult from '../../components/common/FeedbackResult.jsx';
import { Pill, SectionCard } from '../../components/common/index.jsx';
import { useData } from '../../context/DataContext.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { PROJECT_DURATIONS, REVIEWERS, REVIEW_PERIODS } from '../../data/constants.js';
import { findGoalTemplate } from '../../data/goalTemplates.js';
import { useReviewWorkflows } from '../../data/reviewWorkflow.js';
import { avg, findProject, findUser } from '../../data/selectors.js';
import { form, text } from '../../styles/common.js';
import GoalsSummary, { goalsToText, newGoal, rebalanceWeights } from './components/GoalsSummary.jsx';
import ManagerDecisionCard from './components/ManagerDecisionCard.jsx';
import ProgressReviewsList from './components/ProgressReviewsList.jsx';
import RatingDialog from './components/RatingDialog.jsx';
import ReviewDetailsFields from './components/ReviewDetailsFields.jsx';

const DRAFT_KEY = 'profeed-review-draft';
const EMPTY_SCORES = [0, 0, 0, 0];

const STATUS_META = {
  employee_pending: { label: 'Awaiting employee', tone: 'info', step: 2 },
  manager_review: { label: 'Ready for decision', tone: 'warning', step: 3 },
  accepted: { label: 'Accepted · Ready to rate', tone: 'success', step: 4 },
};

function readDraft() {
  try {
    return JSON.parse(sessionStorage.getItem(DRAFT_KEY) || 'null');
  } catch {
    return null;
  }
}

export default function CreateReviewForm({
  mode = 'create',
  preset,
  templateId,
  injectedQuote,
  editingWorkflow,
  onEditConsumed,
  onQuoteConsumed,
  onStageChange,
  onSent,
  onSubmitted,
}) {
  const theme = useTheme();
  const { users, projects, addReview, settings } = useData();
  const { user } = useAuth();
  const { notify } = useToast();
  const {
    items: workflows,
    create: createWorkflow,
    update: updateWorkflow,
    remove: removeWorkflow,
  } = useReviewWorkflows();
  const draft = useMemo(readDraft, []);

  const [activeId, setActiveId] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const activeWorkflow = useMemo(
    () => (activeId ? workflows.find((workflow) => workflow.id === activeId) || null : null),
    [workflows, activeId],
  );

  const firstId =
    [preset?.userId, draft?.userId].find((id) => users.some((member) => member.id === id)) || users[0]?.id || '';
  const [userId, setUserId] = useState(firstId);
  const [projectId, setProjectId] = useState(preset?.projectId || draft?.projectId || '');
  const [duration, setDuration] = useState(draft?.duration || PROJECT_DURATIONS[0]);
  const [period, setPeriod] = useState(draft?.period || REVIEW_PERIODS[0]);
  const [by, setBy] = useState(draft?.by || REVIEWERS[0]);
  const [role, setRole] = useState(draft?.role || (firstId ? findUser(users, firstId).t : ''));
  const [goals, setGoals] = useState(Array.isArray(draft?.goals) && draft.goals.length ? draft.goals : [newGoal('')]);

  const [decisionNote, setDecisionNote] = useState('');
  const [scores, setScores] = useState(EMPTY_SCORES);
  const [flags, setFlags] = useState([]);
  const [discussed, setDiscussed] = useState(false);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [resultModal, setResultModal] = useState({ status: 'idle', rating: 0, message: '' });
  const [triedSubmit, setTriedSubmit] = useState(false);

  useEffect(() => {
    if (mode === 'create') {
      setActiveId(null);
      setEditingId(null);
    }
  }, [mode]);

  useEffect(() => {
    if (mode === 'progress') {
      const target = activeWorkflow || workflows[0] || null;
      onStageChange?.(target ? STATUS_META[target.status]?.step || 1 : 1);
      return;
    }
    onStageChange?.(activeWorkflow ? STATUS_META[activeWorkflow.status]?.step || 1 : 1);
  }, [mode, activeWorkflow, workflows, onStageChange]);

  useEffect(() => {
    if (!userId && users.length) {
      setUserId(users[0].id);
      setRole(users[0].t);
    }
  }, [users, userId]);

  const totalWeightage = useMemo(
    () => goals.reduce((sum, goal) => sum + (goal.weightage === '' ? 0 : Number(goal.weightage) || 0), 0),
    [goals],
  );
  const weightTone = totalWeightage === 100 ? 'success' : totalWeightage > 100 ? 'error' : 'warning';
  const activeRationale = activeWorkflow
    ? activeWorkflow.rationale || goalsToText(activeWorkflow.goals)
    : goalsToText(goals);
  const memberProjects = useMemo(() => projects.filter((project) => project.t.includes(userId)), [projects, userId]);

  useEffect(() => {
    if (preset?.userId) {
      setUserId(preset.userId);
      setRole(findUser(users, preset.userId).t);
      setProjectId(preset.projectId || projects.find((project) => project.t.includes(preset.userId))?.id || '');
    }
  }, [preset, users, projects]);

  useEffect(() => {
    if (!projectId || !memberProjects.some((project) => project.id === projectId)) {
      setProjectId(memberProjects[0]?.id || '');
    }
  }, [memberProjects, projectId]);

  useEffect(() => {
    if (!editingWorkflow) return;
    setActiveId(null);
    if (editingWorkflow.userId) setUserId(editingWorkflow.userId);
    if (editingWorkflow.projectId) setProjectId(editingWorkflow.projectId);
    if (editingWorkflow.duration) setDuration(editingWorkflow.duration);
    if (editingWorkflow.period) {
      const matched = REVIEW_PERIODS.find((periodOption) => periodOption.startsWith(editingWorkflow.period));
      setPeriod(matched || editingWorkflow.period);
    }
    if (editingWorkflow.by) setBy(editingWorkflow.by);
    if (editingWorkflow.role) setRole(editingWorkflow.role);
    if (Array.isArray(editingWorkflow.goals) && editingWorkflow.goals.length) {
      setGoals(editingWorkflow.goals.map((goal) => ({ ...goal })));
    }
    setError('');
    setTriedSubmit(false);
    onEditConsumed?.();
  }, [editingWorkflow, onEditConsumed]);

  useEffect(() => {
    if (!templateId) return;
    const template = findGoalTemplate(templateId);
    if (!template) return;
    setActiveId(null);
    setGoals(
      template.goals.map((goal, index) => ({
        id: `tpl-${template.id}-${index}-${Date.now()}`,
        description: goal.goal,
        expectation: goal.expectation,
        weightage: goal.weightage,
      })),
    );
    setError('');
    setTriedSubmit(false);
    notify(`Loaded "${template.role}" template (100% weightage).`, 'info');
  }, [templateId, notify]);

  useEffect(() => {
    if (!injectedQuote) return;
    setGoals((currentGoals) =>
      currentGoals.map((goal, index) =>
        index === 0
          ? {
              ...goal,
              description: goal.description.includes(injectedQuote)
                ? goal.description
                : `${goal.description ? `${goal.description}\n` : ''}• “${injectedQuote}”`,
            }
          : goal,
      ),
    );
    onQuoteConsumed?.();
  }, [injectedQuote, onQuoteConsumed]);

  const changeUser = (id) => {
    setUserId(id);
    setRole(findUser(users, id).t);
  };
  const setScore = (targetIndex, scoreValue) =>
    setScores((currentScores) =>
      currentScores.map((currentScore, scoreIndex) => (scoreIndex === targetIndex ? scoreValue : currentScore)),
    );
  const updateGoal = (id, key, value) =>
    setGoals((currentGoals) => currentGoals.map((goal) => (goal.id === id ? { ...goal, [key]: value } : goal)));
  const addGoalRow = () => {
    const remaining = Math.max(0, 100 - totalWeightage);
    setGoals((currentGoals) => [...currentGoals, newGoal(totalWeightage > 0 && remaining > 0 ? remaining : '')]);
  };
  const removeGoalRow = (id) => {
    setGoals((currentGoals) =>
      currentGoals.length <= 1 ? currentGoals : rebalanceWeights(currentGoals.filter((goal) => goal.id !== id)),
    );
    setError('');
  };

  function resetForm() {
    setGoals([newGoal('')]);
    setError('');
    setTriedSubmit(false);
    try {
      sessionStorage.removeItem(DRAFT_KEY);
    } catch {
      /* ignore */
    }
    notify('Review form reset.', 'info');
  }

  function resetRatingState() {
    setScores(EMPTY_SCORES);
    setFlags([]);
    setDiscussed(false);
    setDecisionNote('');
    setError('');
    setTriedSubmit(false);
  }

  function saveDraft() {
    try {
      sessionStorage.setItem(DRAFT_KEY, JSON.stringify({ userId, projectId, duration, period, by, role, goals }));
      notify('Draft saved in this browser tab.', 'info');
    } catch {
      notify('Could not save the draft in this browser.', 'warning');
    }
  }

  function sendToEmployee(event) {
    event.preventDefault();
    setTriedSubmit(true);
    if (!userId) return setError('Add team members first (People & access), then assign them to a project.');
    if (!projectId) return setError('Choose a project this person is assigned to.');
    if (goals.some((goal) => !goal.description.trim())) return setError('Enter a goal description for every row.');
    if (goals.some((goal) => !goal.expectation.trim())) return setError('Enter an expectation for every goal.');
    if (goals.some((goal) => goal.weightage === '' || Number(goal.weightage) <= 0 || Number(goal.weightage) > 100)) {
      return setError('Every goal must have a weightage between 1% and 100%.');
    }
    if (totalWeightage !== 100)
      return setError(`Overall weightage must equal exactly 100% (currently ${totalWeightage}%).`);

    const cleanedGoals = goals.map((goal) => ({
      id: goal.id,
      description: goal.description.trim(),
      expectation: goal.expectation.trim(),
      weightage: Number(goal.weightage),
    }));
    const employee = findUser(users, userId);
    const project = findProject(projects, projectId);
    const payload = {
      userId,
      employeeName: employee.n,
      employeeEmail: employee.email || '',
      projectId,
      projectName: project.n,
      client: project.c,
      duration,
      period: period.split(' — ')[0],
      by,
      role,
      reviewerName: user?.name || 'Manager',
      goals: cleanedGoals,
      rationale: goalsToText(cleanedGoals),
      growth: '',
    };
    if (editingId) {
      updateWorkflow(editingId, payload);
      setEditingId(null);
      setError('');
      setTriedSubmit(false);
      notify(`Updated review for ${employee.n}.`);
      return undefined;
    }
    createWorkflow(payload);
    try {
      sessionStorage.removeItem(DRAFT_KEY);
    } catch {
      /* ignore */
    }
    setGoals([newGoal('')]);
    setError('');
    setTriedSubmit(false);
    notify(`Sent to ${employee.n}. Waiting for employee evaluation on /me.`);
    onSent?.();
  }

  const openWorkflow = (item) => {
    setActiveId(item.id);
    resetRatingState();
  };

  function acceptEvaluation() {
    if (!activeWorkflow) return;
    updateWorkflow(activeWorkflow.id, { status: 'accepted', rejectionNote: '' });
    setDecisionNote('');
    setError('');
    notify('Evaluation accepted. Performance rating is now unlocked.');
  }

  function rejectEvaluation() {
    if (!activeWorkflow) return;
    const reason = decisionNote.trim() || 'Please add more context and resubmit your evaluation.';
    updateWorkflow(activeWorkflow.id, { status: 'employee_pending', rejectionNote: reason });
    setDecisionNote('');
    setActiveId(null);
    setError('');
    notify('Evaluation rejected and returned to the employee.', 'warning');
  }

  async function submitFinal(event) {
    event.preventDefault();
    if (!activeWorkflow || activeWorkflow.status !== 'accepted') return undefined;
    setTriedSubmit(true);
    if (scores.some((scoreValue) => !scoreValue))
      return setError(
        `Give a rating for all four areas — ${scores.filter((scoreValue) => !scoreValue).length} still missing.`,
      );
    if (settings?.safeguardRequired && activeRationale.includes('“') && !discussed) {
      return setError(
        'Review settings require confirming the evidence context and discussion before submitting AI-sourced quotes.',
      );
    }
    setSaving(true);
    setError('');
    try {
      const note = [activeRationale, activeWorkflow.growth && `Growth actions: ${activeWorkflow.growth}`]
        .filter(Boolean)
        .join('\n\n');
      await addReview({
        review: {
          p: activeWorkflow.projectId,
          u: activeWorkflow.userId,
          by: activeWorkflow.by,
          s: scores,
          f: flags,
          note,
        },
        meta: {
          period: activeWorkflow.period,
          duration: activeWorkflow.duration,
          role: activeWorkflow.role,
          reviewer: user?.name || activeWorkflow.reviewerName,
          employeeComment: activeWorkflow.employeeComment || '',
          discussed,
          goals: activeWorkflow.goals || [],
        },
      });
      const finalScore = Math.round(avg(scores));
      removeWorkflow(activeWorkflow.id);
      setActiveId(null);
      resetRatingState();
      setResultModal({
        status: 'success',
        rating: finalScore,
        message: `Final review saved for ${activeWorkflow.employeeName}.`,
      });
    } catch (submitError) {
      setResultModal({
        status: 'error',
        rating: Math.round(avg(scores.filter(Boolean))) || 0,
        message: submitError.message || 'Your ratings and comments are still here.',
      });
    } finally {
      setSaving(false);
    }
  }

  const renderGoals = (workflow) =>
    Array.isArray(workflow.goals) && workflow.goals.length ? (
      <GoalsSummary
        goals={workflow.goals}
        goalEvaluations={workflow.goalEvaluations}
        selfScore={workflow.selfScore}
        manualOverallRating={workflow.manualOverallRating}
        overallChallenges={workflow.overallChallenges}
        overallImprovements={workflow.overallImprovements}
      />
    ) : (
      <Box>
        <Typography variant="caption" color="text.secondary">
          Manager notes sent
        </Typography>
        <Typography variant="body2" sx={text.quote}>
          {workflow.rationale}
        </Typography>
      </Box>
    );

  const closeEditDialog = () => {
    setEditingId(null);
    setError('');
    setTriedSubmit(false);
  };

  const reviewFieldsBody = (
    <ReviewDetailsFields
      users={users}
      memberProjects={memberProjects}
      userId={userId}
      projectId={projectId}
      duration={duration}
      period={period}
      by={by}
      role={role}
      goals={goals}
      totalWeightage={totalWeightage}
      weightTone={weightTone}
      triedSubmit={triedSubmit}
      error={error}
      onUserChange={changeUser}
      onProjectChange={setProjectId}
      onDurationChange={setDuration}
      onPeriodChange={setPeriod}
      onReviewerChange={setBy}
      onRoleChange={setRole}
      onAddGoal={addGoalRow}
      onUpdateGoal={updateGoal}
      onRemoveGoal={removeGoalRow}
    />
  );

  return (
    <Box sx={form.section}>
      {mode === 'progress' && (
        <ProgressReviewsList
          workflows={workflows}
          activeId={activeId}
          onOpen={openWorkflow}
          onEdit={(item) => {
            setActiveId(null);
            setEditingId(item.id);
            if (item.userId) setUserId(item.userId);
            if (item.projectId) setProjectId(item.projectId);
            if (item.duration) setDuration(item.duration);
            if (item.period) {
              const matched = REVIEW_PERIODS.find((periodOption) => periodOption.startsWith(item.period));
              setPeriod(matched || item.period);
            }
            if (item.by) setBy(item.by);
            if (item.role) setRole(item.role);
            if (Array.isArray(item.goals) && item.goals.length) {
              setGoals(item.goals.map((goal) => ({ ...goal })));
            }
            setError('');
            setTriedSubmit(false);
          }}
          onStartAppraisal={(item) => {
            updateWorkflow(item.id, { status: 'accepted', rejectionNote: '' });
            setActiveId(item.id);
            resetRatingState();
          }}
          onSendBack={(item) => {
            updateWorkflow(item.id, {
              status: 'employee_pending',
              rejectionNote: 'Please add more context and resubmit your evaluation.',
            });
            if (activeId === item.id) setActiveId(null);
            notify(`Evaluation sent back to ${item.employeeName}.`, 'warning');
          }}
        />
      )}

      {activeWorkflow?.status === 'manager_review' && (
        <ManagerDecisionCard
          workflow={activeWorkflow}
          decisionNote={decisionNote}
          error={error}
          renderGoals={renderGoals}
          onDecisionNoteChange={setDecisionNote}
          onClose={() => setActiveId(null)}
          onReject={rejectEvaluation}
          onAccept={acceptEvaluation}
        />
      )}

      <RatingDialog
        workflow={activeWorkflow?.status === 'accepted' ? activeWorkflow : null}
        scores={scores}
        error={error}
        saving={saving}
        renderGoals={renderGoals}
        onScoreChange={setScore}
        onClose={() => setActiveId(null)}
        onSubmit={submitFinal}
      />

      {mode === 'create' && !activeWorkflow && (
        <Box component="form" onSubmit={sendToEmployee} noValidate sx={form.section}>
          <SectionCard
            title="Review details"
            subtitle="Set goal description, expectation and weightage totaling 100%, then send to the employee."
            icon={ClipboardList}
            action={
              <Pill tone="neutral" dot>
                Step 1 · Manager form
              </Pill>
            }
          >
            <Box sx={form.section}>
              {reviewFieldsBody}
              <Box sx={form.actions}>
                <Button variant="text" color="inherit" startIcon={<RotateCcw size={16} />} onClick={resetForm}>
                  Reset
                </Button>
                <Box sx={form.actionGroup}>
                  <Button variant="outlined" startIcon={<Save size={16} />} onClick={saveDraft}>
                    Save draft
                  </Button>
                  <Button type="submit" variant="contained" endIcon={<Send size={16} />}>
                    Send to employee
                  </Button>
                </Box>
              </Box>
            </Box>
          </SectionCard>
          <SectionCard
            title="Performance rating"
            subtitle="Locked until the employee submits their evaluation on their login and you accept it."
            icon={Lock}
            action={<Pill tone="neutral">Locked</Pill>}
          >
            <Alert severity="info">
              After you click <strong>Send to employee</strong>, the employee logs in and submits their evaluation under{' '}
              <strong>My performance</strong>. Once you accept their evaluation in <strong>In-progress reviews</strong>,
              the 1–5 performance ratings will unlock here.
            </Alert>
          </SectionCard>
        </Box>
      )}

      <Dialog open={Boolean(editingId)} onClose={closeEditDialog} maxWidth="md" fullWidth>
        <Box component="form" onSubmit={sendToEmployee} noValidate>
          <DialogTitle>
            <Box display="flex" alignItems="center" justifyContent="space-between" gap={1}>
              <Typography variant="h4">Edit review details</Typography>
              <IconButton size="small" onClick={closeEditDialog} aria-label="Close edit dialog">
                <X size={18} />
              </IconButton>
            </Box>
          </DialogTitle>
          <DialogContent dividers>{reviewFieldsBody}</DialogContent>
          <DialogActions>
            <Button variant="text" color="inherit" onClick={closeEditDialog}>
              Cancel
            </Button>
            <Button type="submit" variant="contained" endIcon={<Send size={16} />}>
              Save changes
            </Button>
          </DialogActions>
        </Box>
      </Dialog>

      <FeedbackResult
        status={resultModal.status}
        rating={resultModal.rating}
        message={resultModal.message || undefined}
        theme={theme.palette.mode === 'dark' ? 'dark' : 'light'}
        onRetry={
          resultModal.status === 'error' ? () => setResultModal({ status: 'idle', rating: 0, message: '' }) : undefined
        }
        onClose={() => {
          const wasOk = resultModal.status === 'success';
          setResultModal({ status: 'idle', rating: 0, message: '' });
          if (wasOk) onSubmitted?.();
        }}
      />
    </Box>
  );
}
