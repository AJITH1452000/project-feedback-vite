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
import { alpha, useTheme } from '@mui/material/styles';
import {
  AlertCircle, ArrowLeft, ArrowRight, Calendar, ChevronRight, Eye,
  FolderKanban, Link2, Lock, Save, Send, Sparkles, UserRound,
} from 'lucide-react';
import FeedbackResult from '../../components/common/FeedbackResult.jsx';
import { Pill, UserAvatar } from '../../components/common/index.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import {
  MAX_ACHIEVEMENT, MIN_ACHIEVEMENT, RATING_SCALE, buildInitialDrafts,
  cardSurface, fieldSx, formatDateTime, gradientBtn, isGoalComplete,
  normalizeGoals, validateGoalEntry,
} from './selfEval/helpers.js';
import GoalsSidebar from './selfEval/GoalsSidebar.jsx';
import OverallAssessmentCard from './selfEval/OverallAssessmentCard.jsx';
import { ReviewAllDialog, SubmitConfirmDialog } from './selfEval/ReviewDialogs.jsx';

export function SelfEvaluationSkeleton() {
  return (
    <Box display="flex" flexDirection="column" gap={2.5}>
      <Skeleton variant="rounded" height={116} sx={{ borderRadius: 4 }} />
      <Box sx={{ display: 'grid', gap: 3, gridTemplateColumns: { xs: '1fr', lg: '32% minmax(0, 1fr)' } }}>
        <Skeleton variant="rounded" height={420} sx={{ borderRadius: 4 }} />
        <Skeleton variant="rounded" height={560} sx={{ borderRadius: 4 }} />
      </Box>
    </Box>
  );
}

export default function SelfEvaluationWorkspace({
  workflow,
  project,
  user,
  onSaveDraft,
  onSubmitEvaluation,
}) {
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
  const [resultStatus, setResultStatus] = useState('idle'); // idle | success | error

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
    () => goals.filter((g) => isGoalComplete(entries[g.id])).length,
    [goals, entries],
  );
  const completionPct = goals.length ? Math.round((completedCount / goals.length) * 100) : 0;
  const allComplete = completedCount === goals.length && goals.length > 0;

  const weightedScore = useMemo(() => goals.reduce((sum, g) => {
    const rating = Number(entries[g.id]?.rating) || 0;
    return sum + (rating * g.weightage) / 100;
  }, 0), [goals, entries]);
  const performancePct = Math.round((weightedScore / 5) * 100);

  const activeErrors = useMemo(() => {
    const raw = validateGoalEntry(activeEntry);
    const t = touched[activeGoal.id] || {};
    return {
      rating: t.rating ? raw.rating : '',
      achievements: t.achievements ? raw.achievements : '',
      evidence: t.evidence ? raw.evidence : '',
    };
  }, [activeEntry, activeGoal.id, touched]);

  const buildPayload = () => {
    const goalEvaluations = goals.map((g) => {
      const e = entries[g.id] || {};
      return {
        id: g.id,
        rating: Number(e.rating) || 0,
        achievements: (e.achievements || '').trim(),
        comment: (e.achievements || '').trim(),
        evidence: (e.evidence || '').trim(),
        weightedScore: Number((((Number(e.rating) || 0) * g.weightage) / 100).toFixed(2)),
      };
    });
    const summaryLines = goals.map((g, i) => {
      const ev = goalEvaluations[i];
      return `${i + 1}. ${g.title} (${g.weightage}%) — Self-rating: ${ev.rating}/5\n   ${ev.achievements}`;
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
    mutationFn: async () => onSubmitEvaluation(workflow.id, {
      ...buildPayload(),
      rejectionNote: '',
      submittedAt: new Date().toISOString(),
    }),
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
    setEntries((cur) => ({ ...cur, [goalId]: { ...cur[goalId], [field]: value } }));
    setTouched((cur) => ({ ...cur, [goalId]: { ...cur[goalId], [field]: true } }));
  };

  const touchGoal = (goalId) => {
    setTouched((cur) => ({ ...cur, [goalId]: { rating: true, achievements: true, evidence: true } }));
  };

  const handleOpenConfirm = () => {
    const firstIncomplete = goals.findIndex((g) => !isGoalComplete(entries[g.id]));
    if (firstIncomplete !== -1) {
      const nextTouched = {};
      goals.forEach((g) => { nextTouched[g.id] = { rating: true, achievements: true, evidence: true }; });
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

  const statusMeta = workflow.status === 'employee_pending'
    ? (completedCount > 0 ? { label: 'In Progress', tone: 'warning' } : { label: 'Pending', tone: 'info' })
    : workflow.status === 'manager_review'
      ? { label: 'Awaiting Manager Review', tone: 'info' }
      : { label: 'Accepted', tone: 'success' };

  const projectName = project?.n || workflow.projectName || 'Project';
  const reportingManager = project?.c || workflow.client || workflow.reviewerName || 'Manager';
  const achievementLen = (activeEntry.achievements || '').length;

  return (
    <Box display="flex" flexDirection="column" gap={3}>
      {/* Page Header */}
      <Box sx={(theme) => ({ ...cardSurface(theme), p: { xs: 2, sm: 3 } })}>
        <Box display="flex" flexDirection={{ xs: 'column', md: 'row' }} justifyContent="space-between" gap={2.5} alignItems={{ xs: 'flex-start', md: 'center' }}>
          <Box minWidth={0} flex={1}>
            <Box display="inline-flex" alignItems="center" gap={0.5} mb={0.75} color="text.secondary">
              <Typography variant="caption" fontWeight={600}>My Reviews</Typography>
              <ChevronRight size={14} />
              <Typography variant="caption" fontWeight={700} sx={{ color: '#6754EB' }}>{projectName}</Typography>
            </Box>

            <Box display="flex" alignItems="center" gap={1.5} flexWrap="wrap">
              <Typography variant="h2" fontWeight={700} sx={{ fontSize: { xs: '1.35rem', sm: '1.65rem' }, letterSpacing: '-0.02em' }}>
                Quarterly Self-Evaluation
              </Typography>
              <Pill tone={statusMeta.tone} dot>{statusMeta.label}</Pill>
            </Box>

            <Box display="flex" flexWrap="wrap" alignItems="center" columnGap={2.5} rowGap={0.75} mt={1.25} color="text.secondary">
              <Box display="inline-flex" alignItems="center" gap={0.75}>
                <FolderKanban size={15} />
                <Typography variant="caption">Project: <b>{projectName}</b></Typography>
              </Box>
              <Box display="inline-flex" alignItems="center" gap={0.75}>
                <Calendar size={15} />
                <Typography variant="caption">Period: <b>{workflow.period || 'Q4 2026'}</b></Typography>
              </Box>
              <Box display="inline-flex" alignItems="center" gap={0.75}>
                <UserRound size={15} />
                <Typography variant="caption">Reporting Manager / Client: <b>{reportingManager}</b></Typography>
              </Box>
            </Box>
          </Box>

          <Box
            sx={(theme) => ({
              display: 'flex', alignItems: 'center', gap: 1.5, px: 2, py: 1.25, borderRadius: '12px',
              bgcolor: theme.palette.surface.subtle, border: `1px solid ${theme.palette.surface.border}`, flexShrink: 0,
            })}
          >
            <UserAvatar name={user?.name || workflow.employeeName} size={42} />
            <Box minWidth={0}>
              <Typography variant="subtitle2" fontWeight={700} noWrap>{user?.name || workflow.employeeName}</Typography>
              <Typography variant="caption" color="text.secondary" noWrap display="block">{user?.title || workflow.role || 'Team Member'}</Typography>
            </Box>
          </Box>
        </Box>

        {workflow.rejectionNote && !isReadOnly && (
          <Alert severity="warning" icon={<AlertCircle size={18} />} sx={{ mt: 2, borderRadius: '10px' }}>
            <strong>Returned by manager:</strong> {workflow.rejectionNote}
          </Alert>
        )}
        {isReadOnly && (
          <Alert severity="info" icon={<Lock size={18} />} sx={{ mt: 2, borderRadius: '10px' }}>
            <strong>{statusMeta.label}.</strong>{' '}
            {workflow.submittedAt ? `Submitted on ${formatDateTime(workflow.submittedAt)}. ` : ''}
            All responses are now read-only. Manager ratings and confidential feedback remain hidden until officially released.
          </Alert>
        )}
      </Box>

      {/* Two-Column Layout */}
      <Box sx={{ display: 'grid', gap: 3, alignItems: 'start', gridTemplateColumns: { xs: '1fr', lg: 'minmax(290px, 32%) minmax(0, 68%)' } }}>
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

        <Box sx={(theme) => ({ ...cardSurface(theme), p: { xs: 2, sm: 3 }, display: 'flex', flexDirection: 'column', gap: 3 })}>
          <Box>
            <Box display="flex" alignItems="center" justifyContent="space-between" flexWrap="wrap" gap={1} mb={1}>
              <Typography variant="overline" fontWeight={700} sx={{ color: '#6754EB', letterSpacing: '0.06em' }}>
                Goal {selectedIndex + 1} of {goals.length}
              </Typography>
              <Chip
                label={`Weightage: ${activeGoal.weightage}%`}
                size="small"
                sx={{ fontWeight: 700, bgcolor: alpha('#6754EB', 0.1), color: '#6754EB', border: `1px solid ${alpha('#6754EB', 0.25)}` }}
              />
            </Box>
            <Typography variant="h3" fontWeight={700} sx={{ fontSize: { xs: '1.15rem', sm: '1.35rem' }, mb: 1.75 }}>
              {activeGoal.title}
            </Typography>

            <Box
              sx={(theme) => ({
                p: 2, borderRadius: '12px',
                bgcolor: theme.palette.mode === 'dark' ? alpha('#6754EB', 0.08) : '#F6F7FC',
                border: `1px solid ${theme.palette.surface.border}`, borderLeft: '3px solid #6754EB',
              })}
            >
              <Box display="inline-flex" alignItems="center" gap={0.75} mb={0.5}>
                <Sparkles size={14} color="#6754EB" />
                <Typography variant="caption" fontWeight={700} color="text.secondary" sx={{ textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                  Manager-Defined Expectations (Read-only)
                </Typography>
              </Box>
              <Typography variant="body2" color="text.primary" sx={{ lineHeight: 1.6 }}>{activeGoal.expectation}</Typography>
            </Box>
          </Box>

          {/* Self-Rating */}
          <Box>
            <Box display="flex" alignItems="center" justifyContent="space-between" mb={1.25}>
              <Typography variant="subtitle2" fontWeight={700}>Self-Rating <Box component="span" color="error.main">*</Box></Typography>
              {activeEntry.rating > 0 && (
                <Typography variant="caption" fontWeight={700} sx={{ color: '#6754EB' }}>
                  Weighted contribution: {(((activeEntry.rating * activeGoal.weightage) / 100)).toFixed(2)} pts
                </Typography>
              )}
            </Box>

            <Box
              role="radiogroup"
              aria-label="Self rating"
              sx={{ display: 'grid', gap: 1.25, gridTemplateColumns: { xs: 'repeat(2, minmax(0, 1fr))', sm: 'repeat(5, minmax(0, 1fr))' } }}
            >
              {RATING_SCALE.map((r) => {
                const selected = activeEntry.rating === r.value;
                return (
                  <Box
                    key={r.value}
                    component="button"
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    disabled={isReadOnly}
                    onClick={() => updateField(activeGoal.id, 'rating', r.value)}
                    onKeyDown={(e) => handleRatingKeyDown(e, r.value)}
                    sx={(theme) => ({
                      font: 'inherit', cursor: isReadOnly ? 'default' : 'pointer', textAlign: 'center',
                      p: { xs: 1.25, sm: 1.5 }, borderRadius: '12px',
                      border: `1.5px solid ${selected ? '#6754EB' : theme.palette.surface.border}`,
                      bgcolor: selected ? alpha('#6754EB', theme.palette.mode === 'dark' ? 0.2 : 0.08) : theme.palette.background.paper,
                      transition: 'all 200ms ease', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 0.4,
                      '&:hover': !isReadOnly ? { borderColor: '#6754EB', transform: 'translateY(-2px)', boxShadow: '0 6px 14px rgba(103, 84, 235, 0.14)' } : {},
                      '&:focus-visible': { outline: '2px solid #6754EB', outlineOffset: 2 },
                    })}
                  >
                    <Typography sx={{ fontSize: '1.5rem', fontWeight: 800, lineHeight: 1.1, color: selected ? '#6754EB' : 'text.primary' }}>{r.value}</Typography>
                    <Typography variant="caption" fontWeight={700} color={selected ? '#6754EB' : 'text.primary'} lineHeight={1.25}>{r.label}</Typography>
                  </Box>
                );
              })}
            </Box>
            {activeErrors.rating && <Typography variant="caption" color="error.main" display="block" mt={0.75}>{activeErrors.rating}</Typography>}
          </Box>

          {/* Evaluation Text Fields */}
          <Box display="flex" flexDirection="column" gap={2.25}>
            <Box>
              <Box display="flex" justifyContent="space-between" alignItems="center" mb={0.75}>
                <Typography variant="subtitle2" fontWeight={700}>A. What did I achieve? <Box component="span" color="error.main">*</Box></Typography>
                <Typography variant="caption" color={achievementLen < MIN_ACHIEVEMENT && touched[activeGoal.id]?.achievements ? 'error.main' : 'text.secondary'}>
                  {achievementLen} / {MAX_ACHIEVEMENT}
                </Typography>
              </Box>
              <TextField
                fullWidth multiline minRows={4} disabled={isReadOnly}
                value={activeEntry.achievements}
                onChange={(e) => updateField(activeGoal.id, 'achievements', e.target.value.slice(0, MAX_ACHIEVEMENT))}
                onBlur={() => setTouched((c) => ({ ...c, [activeGoal.id]: { ...c[activeGoal.id], achievements: true } }))}
                error={Boolean(activeErrors.achievements)}
                helperText={activeErrors.achievements || 'Minimum 12 characters describing measurable outcomes.'}
                placeholder="Describe your contribution, measurable achievements, results and challenges faced."
                sx={fieldSx}
              />
            </Box>

            <Box>
              <Box display="inline-flex" alignItems="center" gap={0.75} mb={0.75}>
                <Link2 size={14} />
                <Typography variant="subtitle2" fontWeight={700}>B. Supporting Evidence</Typography>
                <Typography variant="caption" color="text.secondary">(Optional)</Typography>
              </Box>
              <TextField
                fullWidth disabled={isReadOnly}
                value={activeEntry.evidence}
                onChange={(e) => updateField(activeGoal.id, 'evidence', e.target.value.slice(0, 500))}
                onBlur={() => setTouched((c) => ({ ...c, [activeGoal.id]: { ...c[activeGoal.id], evidence: true } }))}
                error={Boolean(activeErrors.evidence)}
                helperText={activeErrors.evidence || 'Enter Jira ticket IDs, Bitbucket PR links, documents or report references.'}
                placeholder="e.g. JIRA-1042, https://bitbucket.org/org/repo/pull-requests/12"
                sx={fieldSx}
              />
            </Box>
          </Box>

          <Divider />

          {/* Action Buttons */}
          <Box display="flex" justifyContent="space-between" alignItems="center" flexWrap="wrap" gap={1.5}>
            <Box display="flex" gap={1} flexWrap="wrap">
              <Button variant="outlined" startIcon={<ArrowLeft size={16} />} disabled={selectedIndex === 0}
                onClick={() => setSelectedIndex((i) => Math.max(0, i - 1))} sx={{ borderRadius: '10px', textTransform: 'none' }}>
                Previous Goal
              </Button>
              {!isReadOnly && (
                <Button variant="outlined" startIcon={draftMutation.isPending ? <CircularProgress size={14} /> : <Save size={16} />}
                  disabled={draftMutation.isPending || submitMutation.isPending} onClick={() => draftMutation.mutate()}
                  sx={{ borderRadius: '10px', textTransform: 'none' }}>
                  Save Draft
                </Button>
              )}
            </Box>

            <Box display="flex" gap={1} flexWrap="wrap">
              <Button variant="outlined" startIcon={<Eye size={16} />} onClick={() => setReviewOpen(true)} sx={{ borderRadius: '10px', textTransform: 'none' }}>
                Review All
              </Button>
              {selectedIndex < goals.length - 1 ? (
                <Button variant="contained" endIcon={<ArrowRight size={16} />}
                  onClick={() => { touchGoal(activeGoal.id); setSelectedIndex((i) => Math.min(goals.length - 1, i + 1)); }} sx={gradientBtn}>
                  Next Goal
                </Button>
              ) : (
                !isReadOnly && (
                  <Button variant="contained" disabled={submitMutation.isPending}
                    endIcon={submitMutation.isPending ? <CircularProgress size={16} color="inherit" /> : <Send size={16} />}
                    onClick={handleOpenConfirm} sx={gradientBtn}>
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
        onEditGoal={(i) => { setSelectedIndex(i); setReviewOpen(false); }}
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
        message={resultStatus === 'success'
          ? 'Your manager can now review your goals and self-rating.'
          : 'Your ratings and comments are still here. Please try again.'}
        onRetry={() => { setResultStatus('idle'); submitMutation.mutate(); }}
        onClose={() => setResultStatus('idle')}
      />
    </Box>
  );
}
