import { useEffect, useMemo, useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import CircularProgress from '@mui/material/CircularProgress';
import Divider from '@mui/material/Divider';
import Skeleton from '@mui/material/Skeleton';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { useTheme } from '@mui/material/styles';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Calendar,
  ChevronRight,
  Eye,
  FolderKanban,
  Link2,
  Lock,
  Save,
  Send,
  UserRound,
} from 'lucide-react';
import FeedbackResult from '../../components/common/FeedbackResult.jsx';
import { Pill } from '../../components/common/index.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { selfEval as selfEvalStyles } from '../../styles/selfEval.js';
import {
  MAX_ACHIEVEMENT,
  MIN_ACHIEVEMENT,
  RATING_SCALE,
  buildInitialDrafts,
  formatDateTime,
  isGoalComplete,
  normalizeGoals,
  validateGoalEntry,
} from './selfEval/helpers.js';
import GoalsSidebar from './selfEval/GoalsSidebar.jsx';
import OverallAssessmentCard from './selfEval/OverallAssessmentCard.jsx';
import { ReviewAllDialog, SubmitConfirmDialog } from './selfEval/ReviewDialogs.jsx';

export function SelfEvaluationSkeleton() {
  return (
    <Box sx={selfEvalStyles.skeletonWrap}>
      <Skeleton variant="rounded" height={116} sx={selfEvalStyles.skeletonHeader} />
      <Box sx={selfEvalStyles.skeletonGrid}>
        <Skeleton variant="rounded" height={420} sx={selfEvalStyles.skeletonPanel} />
        <Skeleton variant="rounded" height={560} sx={selfEvalStyles.skeletonPanel} />
      </Box>
    </Box>
  );
}

export default function SelfEvaluationWorkspace({ workflow, project, onSaveDraft, onSubmitEvaluation }) {
  const theme = useTheme();
  const { notify } = useToast();
  const goals = useMemo(() => normalizeGoals(workflow), [workflow]);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [entries, setEntries] = useState(() => buildInitialDrafts(goals, workflow));
  const [overallChallenges, setOverallChallenges] = useState(workflow.overallChallenges || '');
  const [overallImprovements, setOverallImprovements] = useState(workflow.overallImprovements || '');
  const [manualOverallRating, setManualOverallRating] = useState(Number(workflow.manualOverallRating) || 0);
  const [touched, setTouched] = useState({});
  const [reviewOpen, setReviewOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [resultStatus, setResultStatus] = useState('idle');

  const isReadOnly = workflow.status !== 'employee_pending';

  useEffect(() => {
    setEntries(buildInitialDrafts(goals, workflow));
    setOverallChallenges(workflow.overallChallenges || '');
    setOverallImprovements(workflow.overallImprovements || '');
    setManualOverallRating(Number(workflow.manualOverallRating) || 0);
    setSelectedIndex(0);
    setTouched({});
  }, [workflow.id]);

  const activeGoal = goals[selectedIndex] || goals[0];
  const activeEntry = entries[activeGoal.id] || { rating: 0, achievements: '', evidence: '' };

  const completedCount = useMemo(
    () => goals.filter((goal) => isGoalComplete(entries[goal.id])).length,
    [goals, entries],
  );
  const completionPct = goals.length ? Math.round((completedCount / goals.length) * 100) : 0;
  const allComplete = completedCount === goals.length && goals.length > 0;

  const weightedScore = useMemo(
    () => goals.reduce((sum, goal) => sum + ((Number(entries[goal.id]?.rating) || 0) * goal.weightage) / 100, 0),
    [goals, entries],
  );
  const performancePct = Math.round((weightedScore / 5) * 100);

  const activeErrors = useMemo(() => {
    const raw = validateGoalEntry(activeEntry);
    const goalTouched = touched[activeGoal.id] || {};
    return {
      rating: goalTouched.rating ? raw.rating : '',
      achievements: goalTouched.achievements ? raw.achievements : '',
      evidence: goalTouched.evidence ? raw.evidence : '',
    };
  }, [activeEntry, activeGoal.id, touched]);

  const buildPayload = () => {
    const goalEvaluations = goals.map((goal) => {
      const entry = entries[goal.id] || {};
      return {
        id: goal.id,
        rating: Number(entry.rating) || 0,
        achievements: (entry.achievements || '').trim(),
        comment: (entry.achievements || '').trim(),
        evidence: (entry.evidence || '').trim(),
        weightedScore: Number((((Number(entry.rating) || 0) * goal.weightage) / 100).toFixed(2)),
      };
    });
    const summaryLines = goals.map((goal, index) => {
      const evaluation = goalEvaluations[index];
      return `${index + 1}. ${goal.title} (${goal.weightage}%) — Self-rating: ${evaluation.rating}/5\n   ${evaluation.achievements}`;
    });
    return {
      goalEvaluations,
      overallChallenges: overallChallenges.trim(),
      overallImprovements: overallImprovements.trim(),
      manualOverallRating: Number(manualOverallRating) || 0,
      selfScore: Number(weightedScore.toFixed(2)),
      employeeComment: summaryLines.join('\n'),
    };
  };

  const draftMutation = useMutation({
    mutationFn: async () => onSaveDraft(workflow.id, buildPayload()),
    onSuccess: () => notify('Draft saved.', 'info'),
    onError: (err) => notify(err?.message || 'Could not save draft.', 'error'),
  });

  const submitMutation = useMutation({
    mutationFn: async () =>
      onSubmitEvaluation(workflow.id, { ...buildPayload(), rejectionNote: '', submittedAt: new Date().toISOString() }),
    onSuccess: () => {
      setConfirmOpen(false);
      setReviewOpen(false);
      setResultStatus('success');
    },
    onError: () => {
      setConfirmOpen(false);
      setResultStatus('error');
    },
  });

  const updateField = (goalId, field, value) => {
    if (isReadOnly) return;
    setEntries((currentEntries) => ({ ...currentEntries, [goalId]: { ...currentEntries[goalId], [field]: value } }));
    setTouched((currentTouched) => ({ ...currentTouched, [goalId]: { ...currentTouched[goalId], [field]: true } }));
  };

  const touchGoal = (goalId) => {
    setTouched((currentTouched) => ({
      ...currentTouched,
      [goalId]: { rating: true, achievements: true, evidence: true },
    }));
  };

  const handleOpenConfirm = () => {
    const firstIncomplete = goals.findIndex((goal) => !isGoalComplete(entries[goal.id]));
    if (firstIncomplete !== -1) {
      const nextTouched = {};
      goals.forEach((goal) => {
        nextTouched[goal.id] = { rating: true, achievements: true, evidence: true };
      });
      setTouched(nextTouched);
      setSelectedIndex(firstIncomplete);
      setReviewOpen(false);
      return;
    }
    setConfirmOpen(true);
  };

  const handleRatingKeyDown = (event, currentVal) => {
    if (isReadOnly) return;
    if (event.key === 'ArrowRight' || event.key === 'ArrowUp') {
      event.preventDefault();
      updateField(activeGoal.id, 'rating', Math.min(5, (currentVal || 0) + 1));
    } else if (event.key === 'ArrowLeft' || event.key === 'ArrowDown') {
      event.preventDefault();
      updateField(activeGoal.id, 'rating', Math.max(1, (currentVal || 2) - 1));
    }
  };

  const statusMeta =
    workflow.status === 'employee_pending'
      ? completedCount > 0
        ? { label: 'In Progress', tone: 'warning' }
        : { label: 'Pending', tone: 'info' }
      : workflow.status === 'manager_review'
        ? { label: 'Awaiting Manager Review', tone: 'info' }
        : { label: 'Accepted', tone: 'success' };

  const projectName = project?.n || workflow.projectName || 'Project';
  const reportingManager = project?.c || workflow.client || workflow.reviewerName || 'Manager';
  const achievementLen = (activeEntry.achievements || '').length;

  return (
    <Box sx={selfEvalStyles.pageStack}>
      <Box sx={selfEvalStyles.card}>
        <Box sx={selfEvalStyles.headerRow}>
          <Box minWidth={0} flex={1}>
            <Box sx={selfEvalStyles.breadcrumb}>
              <Typography variant="caption">My Reviews</Typography>
              <ChevronRight size={14} />
              <Typography variant="caption" sx={selfEvalStyles.breadcrumbActive}>
                {projectName}
              </Typography>
            </Box>

            <Box sx={selfEvalStyles.titleRow}>
              <Typography variant="h2">Quarterly Self-Evaluation</Typography>
              <Pill tone={statusMeta.tone} dot>
                {statusMeta.label}
              </Pill>
            </Box>

            <Box sx={selfEvalStyles.metaRow}>
              <Box sx={selfEvalStyles.metaItem}>
                <FolderKanban size={15} />
                <Typography variant="caption">
                  Project: <b>{projectName}</b>
                </Typography>
              </Box>
              <Box sx={selfEvalStyles.metaItem}>
                <Calendar size={15} />
                <Typography variant="caption">
                  Period: <b>{workflow.period || 'Q4 2026'}</b>
                </Typography>
              </Box>
              <Box sx={selfEvalStyles.metaItem}>
                <UserRound size={15} />
                <Typography variant="caption">
                  Reporting Manager / Client: <b>{reportingManager}</b>
                </Typography>
              </Box>
            </Box>
          </Box>
        </Box>

        {workflow.rejectionNote && !isReadOnly && (
          <Alert severity="warning" icon={<AlertCircle size={18} />} sx={selfEvalStyles.alertBox}>
            <strong>Returned by manager:</strong> {workflow.rejectionNote}
          </Alert>
        )}
        {isReadOnly && (
          <Alert severity="info" icon={<Lock size={18} />} sx={selfEvalStyles.alertBox}>
            <strong>{statusMeta.label}.</strong>{' '}
            {workflow.submittedAt ? `Submitted on ${formatDateTime(workflow.submittedAt)}. ` : ''}
            All responses are now read-only. Manager ratings and confidential feedback remain hidden until officially
            released.
          </Alert>
        )}
      </Box>

      <Box sx={selfEvalStyles.twoCol}>
        <GoalsSidebar
          goals={goals}
          entries={entries}
          selectedIndex={selectedIndex}
          onSelect={setSelectedIndex}
          completedCount={completedCount}
          completionPct={completionPct}
          allComplete={allComplete}
          weightedScore={weightedScore}
          performancePct={performancePct}
        />

        <Box sx={selfEvalStyles.cardStack}>
          <Box>
            <Box sx={selfEvalStyles.overallHead} mb={1}>
              <Typography variant="overline" sx={selfEvalStyles.eyebrow}>
                Goal {selectedIndex + 1} of {goals.length}
              </Typography>
              <Chip label={`Weightage: ${activeGoal.weightage}%`} size="small" sx={selfEvalStyles.weightChip} />
            </Box>
            <Typography variant="h3">{activeGoal.title}</Typography>
          </Box>

          <Box>
            <Box sx={selfEvalStyles.ratingHead}>
              <Typography variant="subtitle2">
                Self-Rating{' '}
                <Box component="span" sx={selfEvalStyles.required}>
                  *
                </Box>
              </Typography>
              {activeEntry.rating > 0 && (
                <Typography variant="caption" sx={selfEvalStyles.accentText}>
                  Weighted contribution: {((activeEntry.rating * activeGoal.weightage) / 100).toFixed(2)} pts
                </Typography>
              )}
            </Box>

            <Box role="radiogroup" aria-label="Self rating" sx={selfEvalStyles.ratingGrid}>
              {RATING_SCALE.map((option) => {
                const selected = activeEntry.rating === option.value;
                return (
                  <Box
                    key={option.value}
                    component="button"
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    disabled={isReadOnly}
                    onClick={() => updateField(activeGoal.id, 'rating', option.value)}
                    onKeyDown={(event) => handleRatingKeyDown(event, option.value)}
                    sx={selfEvalStyles.ratingCard(selected, isReadOnly)}
                  >
                    <Typography variant="h2" sx={selfEvalStyles.ratingNumber(selected)}>
                      {option.value}
                    </Typography>
                    <Typography variant="caption" sx={selfEvalStyles.ratingLabel(selected)}>
                      {option.label}
                    </Typography>
                  </Box>
                );
              })}
            </Box>
            {activeErrors.rating && (
              <Typography variant="caption" sx={selfEvalStyles.errorCaption}>
                {activeErrors.rating}
              </Typography>
            )}
          </Box>

          <Box sx={selfEvalStyles.fieldsStack}>
            <Box>
              <Box sx={selfEvalStyles.fieldHead}>
                <Typography variant="subtitle2">
                  A. What did I achieve?{' '}
                  <Box component="span" sx={selfEvalStyles.required}>
                    *
                  </Box>
                </Typography>
                <Typography
                  variant="caption"
                  color={
                    achievementLen < MIN_ACHIEVEMENT && touched[activeGoal.id]?.achievements
                      ? 'error.main'
                      : 'text.secondary'
                  }
                >
                  {achievementLen} / {MAX_ACHIEVEMENT}
                </Typography>
              </Box>
              <TextField
                fullWidth
                multiline
                minRows={4}
                disabled={isReadOnly}
                value={activeEntry.achievements}
                onChange={(event) =>
                  updateField(activeGoal.id, 'achievements', event.target.value.slice(0, MAX_ACHIEVEMENT))
                }
                onBlur={() =>
                  setTouched((currentTouched) => ({
                    ...currentTouched,
                    [activeGoal.id]: { ...currentTouched[activeGoal.id], achievements: true },
                  }))
                }
                error={Boolean(activeErrors.achievements)}
                helperText={activeErrors.achievements || 'Minimum 12 characters describing measurable outcomes.'}
                placeholder="Describe your contribution, measurable achievements, results and challenges faced."
                sx={selfEvalStyles.fieldInput}
              />
            </Box>

            <Box>
              <Box sx={selfEvalStyles.fieldLabelRow}>
                <Link2 size={14} />
                <Typography variant="subtitle2">B. Supporting Evidence</Typography>
                <Typography variant="caption" color="text.secondary">
                  (Optional)
                </Typography>
              </Box>
              <TextField
                fullWidth
                disabled={isReadOnly}
                value={activeEntry.evidence}
                onChange={(event) => updateField(activeGoal.id, 'evidence', event.target.value.slice(0, 500))}
                onBlur={() =>
                  setTouched((currentTouched) => ({
                    ...currentTouched,
                    [activeGoal.id]: { ...currentTouched[activeGoal.id], evidence: true },
                  }))
                }
                error={Boolean(activeErrors.evidence)}
                helperText={
                  activeErrors.evidence || 'Enter Jira ticket IDs, Bitbucket PR links, documents or report references.'
                }
                placeholder="e.g. JIRA-1042, https://bitbucket.org/org/repo/pull-requests/12"
                sx={selfEvalStyles.fieldInput}
              />
            </Box>
          </Box>

          <Divider />

          <Box sx={selfEvalStyles.actionsRow}>
            <Box sx={selfEvalStyles.actionGroup}>
              <Button
                variant="outlined"
                startIcon={<ArrowLeft size={16} />}
                disabled={selectedIndex === 0}
                onClick={() => setSelectedIndex((currentIndex) => Math.max(0, currentIndex - 1))}
              >
                Previous Goal
              </Button>
              {!isReadOnly && (
                <Button
                  variant="outlined"
                  startIcon={draftMutation.isPending ? <CircularProgress size={14} /> : <Save size={16} />}
                  disabled={draftMutation.isPending || submitMutation.isPending}
                  onClick={() => draftMutation.mutate()}
                >
                  Save Draft
                </Button>
              )}
            </Box>

            <Box sx={selfEvalStyles.actionGroup}>
              <Button variant="outlined" startIcon={<Eye size={16} />} onClick={() => setReviewOpen(true)}>
                Review All
              </Button>
              {selectedIndex < goals.length - 1 ? (
                <Button
                  variant="contained"
                  endIcon={<ArrowRight size={16} />}
                  onClick={() => {
                    touchGoal(activeGoal.id);
                    setSelectedIndex((currentIndex) => Math.min(goals.length - 1, currentIndex + 1));
                  }}
                  sx={selfEvalStyles.primaryBtn}
                >
                  Next Goal
                </Button>
              ) : (
                !isReadOnly && (
                  <Button
                    variant="contained"
                    disabled={submitMutation.isPending}
                    endIcon={
                      submitMutation.isPending ? <CircularProgress size={16} color="inherit" /> : <Send size={16} />
                    }
                    onClick={handleOpenConfirm}
                    sx={selfEvalStyles.primaryBtn}
                  >
                    {submitMutation.isPending ? 'Submitting…' : 'Submit Evaluation to Manager'}
                  </Button>
                )
              )}
            </Box>
          </Box>
        </Box>
      </Box>

      <OverallAssessmentCard
        isReadOnly={isReadOnly}
        overallChallenges={overallChallenges}
        overallImprovements={overallImprovements}
        manualOverallRating={manualOverallRating}
        onChallengesChange={setOverallChallenges}
        onImprovementsChange={setOverallImprovements}
        onManualRatingChange={setManualOverallRating}
        allComplete={allComplete}
        weightedScore={weightedScore}
        performancePct={performancePct}
      />

      <ReviewAllDialog
        open={reviewOpen}
        onClose={() => setReviewOpen(false)}
        goals={goals}
        entries={entries}
        isReadOnly={isReadOnly}
        completedCount={completedCount}
        completionPct={completionPct}
        allComplete={allComplete}
        weightedScore={weightedScore}
        performancePct={performancePct}
        submitting={submitMutation.isPending}
        onEditGoal={(goalIndex) => {
          setSelectedIndex(goalIndex);
          setReviewOpen(false);
        }}
        onSubmit={handleOpenConfirm}
      />

      <SubmitConfirmDialog
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        goalCount={goals.length}
        weightedScore={weightedScore}
        performancePct={performancePct}
        submitting={submitMutation.isPending}
        onConfirm={() => submitMutation.mutate()}
      />

      <FeedbackResult
        status={resultStatus}
        rating={manualOverallRating || Math.round(weightedScore)}
        theme={theme.palette.mode === 'dark' ? 'dark' : 'light'}
        title={resultStatus === 'success' ? 'Self-evaluation submitted' : 'Evaluation not sent'}
        message={
          resultStatus === 'success'
            ? 'Your manager can now review your goals and self-rating.'
            : 'Your ratings and comments are still here. Please try again.'
        }
        onRetry={() => {
          setResultStatus('idle');
          submitMutation.mutate();
        }}
        onClose={() => setResultStatus('idle')}
      />
    </Box>
  );
}
