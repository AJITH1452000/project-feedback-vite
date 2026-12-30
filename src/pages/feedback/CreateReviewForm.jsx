import { useEffect, useMemo, useState } from 'react';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Checkbox from '@mui/material/Checkbox';
import CircularProgress from '@mui/material/CircularProgress';
import FormControlLabel from '@mui/material/FormControlLabel';
import MenuItem from '@mui/material/MenuItem';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { useTheme } from '@mui/material/styles';
import {
  ArrowRight, CheckCircle2, ClipboardList, Clock, Eye, Lock, RotateCcw,
  Save, Send, Sparkles, Star, XCircle,
} from 'lucide-react';
import FeedbackResult from '../../components/common/FeedbackResult.jsx';
import DimensionRating from '../../components/review/DimensionRating.jsx';
import { Pill, SectionCard, UserAvatar } from '../../components/common/index.jsx';
import { useData } from '../../context/DataContext.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { CORE_DIMENSIONS, FLAGS, PROJECT_DURATIONS, REVIEWERS, REVIEW_PERIODS } from '../../data/constants.js';
import { findGoalTemplate } from '../../data/goalTemplates.js';
import { useReviewWorkflows } from '../../data/reviewWorkflow.js';
import { avg, f1, findProject, findUser, ratingLabel } from '../../data/selectors.js';
import { analyzeFeedback } from '../../services/api.js';
import { form, grid, text } from '../../styles/common.js';
import { feedback as s, people, profile as ps } from '../../styles/pages.js';
import GoalsSummary, { goalsToText, newGoal, rebalanceWeights } from './components/GoalsSummary.jsx';
import ReviewGoalsEditor from './components/ReviewGoalsEditor.jsx';

const DRAFT_KEY = 'profeed-review-draft';
const EMPTY_SCORES = [0, 0, 0, 0];
const MIN_TEXT = 12;
const clampScore = (n) => (typeof n === 'number' ? Math.max(1, Math.min(5, Math.round(n))) : null);

const STATUS_META = {
  employee_pending: { label: 'Awaiting employee', tone: 'info', step: 2 },
  manager_review: { label: 'Ready for decision', tone: 'warning', step: 3 },
  accepted: { label: 'Accepted · Ready to rate', tone: 'success', step: 4 },
};

function readDraft() {
  try { return JSON.parse(sessionStorage.getItem(DRAFT_KEY) || 'null'); } catch { return null; }
}

export default function CreateReviewForm({ preset, templateId, injectedQuote, onQuoteConsumed, onStageChange, onSubmitted }) {
  const theme = useTheme();
  const { users, projects, addReview, settings } = useData();
  const { user } = useAuth();
  const { notify } = useToast();
  const { items: workflows, create: createWorkflow, update: updateWorkflow, remove: removeWorkflow } = useReviewWorkflows();
  const draft = useMemo(readDraft, []);

  const [activeId, setActiveId] = useState(null);
  const activeWorkflow = useMemo(
    () => (activeId ? workflows.find((w) => w.id === activeId) || null : null),
    [workflows, activeId],
  );

  const firstId = [preset?.userId, draft?.userId].find((id) => users.some((u) => u.id === id)) || users[0]?.id || '';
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
  const [ai, setAi] = useState({ status: 'idle', result: null, error: '' });
  const [triedSubmit, setTriedSubmit] = useState(false);

  useEffect(() => {
    onStageChange?.(activeWorkflow ? (STATUS_META[activeWorkflow.status]?.step || 1) : 1);
  }, [activeWorkflow, onStageChange]);

  useEffect(() => {
    if (!userId && users.length) { setUserId(users[0].id); setRole(users[0].t); }
  }, [users, userId]);

  const totalWeightage = useMemo(
    () => goals.reduce((sum, g) => sum + (g.weightage === '' ? 0 : Number(g.weightage) || 0), 0),
    [goals],
  );
  const weightTone = totalWeightage === 100 ? 'success' : totalWeightage > 100 ? 'error' : 'warning';
  const activeRationale = activeWorkflow ? (activeWorkflow.rationale || goalsToText(activeWorkflow.goals)) : goalsToText(goals);
  const activeGrowth = activeWorkflow ? activeWorkflow.growth : '';
  const aiReady = activeRationale.trim().length >= MIN_TEXT;
  const memberProjects = useMemo(() => projects.filter((p) => p.t.includes(userId)), [projects, userId]);

  useEffect(() => {
    if (preset?.userId) {
      setUserId(preset.userId);
      setRole(findUser(users, preset.userId).t);
      setProjectId(preset.projectId || projects.find((p) => p.t.includes(preset.userId))?.id || '');
    }
  }, [preset, users, projects]);

  useEffect(() => {
    if (!projectId || !memberProjects.some((p) => p.id === projectId)) setProjectId(memberProjects[0]?.id || '');
  }, [memberProjects, projectId]);

  useEffect(() => {
    if (!templateId) return;
    const tpl = findGoalTemplate(templateId);
    if (!tpl) return;
    setActiveId(null);
    setGoals(tpl.goals.map((g, i) => ({
      id: `tpl-${tpl.id}-${i}-${Date.now()}`,
      description: g.goal,
      expectation: g.expectation,
      weightage: g.weightage,
    })));
    setError('');
    setTriedSubmit(false);
    notify(`Loaded "${tpl.role}" template (100% weightage).`, 'info');
  }, [templateId, notify]);

  useEffect(() => {
    if (!injectedQuote) return;
    setGoals((cur) => cur.map((g, i) => (
      i === 0
        ? { ...g, description: g.description.includes(injectedQuote) ? g.description : `${g.description ? `${g.description}\n` : ''}• “${injectedQuote}”` }
        : g
    )));
    onQuoteConsumed?.();
  }, [injectedQuote, onQuoteConsumed]);

  const rated = scores.filter(Boolean);
  const overall = rated.length ? avg(rated) : 0;
  const suggestions = ai.result ? [ai.result.delivery, ai.result.overallRating, ai.result.collaboration, ai.result.overallRating]
    .map((x) => (x ? { score: clampScore(x.score), rationale: x.rationale } : null)) : [];

  const changeUser = (id) => { setUserId(id); setRole(findUser(users, id).t); };
  const setScore = (i, v) => setScores((cur) => cur.map((x, j) => (j === i ? v : x)));
  const updateGoal = (id, key, value) => setGoals((cur) => cur.map((g) => (g.id === id ? { ...g, [key]: value } : g)));
  const addGoalRow = () => {
    const remaining = Math.max(0, 100 - totalWeightage);
    setGoals((cur) => [...cur, newGoal(totalWeightage > 0 && remaining > 0 ? remaining : '')]);
  };
  const removeGoalRow = (id) => {
    setGoals((cur) => (cur.length <= 1 ? cur : rebalanceWeights(cur.filter((g) => g.id !== id))));
    setError('');
  };

  function resetForm() {
    setGoals([newGoal('')]); setError(''); setTriedSubmit(false);
    try { sessionStorage.removeItem(DRAFT_KEY); } catch { /* ignore */ }
    notify('Review form reset.', 'info');
  }

  function resetRatingState() {
    setScores(EMPTY_SCORES); setFlags([]); setDiscussed(false); setDecisionNote('');
    setError(''); setTriedSubmit(false); setAi({ status: 'idle', result: null, error: '' });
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
    if (goals.some((g) => !g.description.trim())) return setError('Enter a goal description for every row.');
    if (goals.some((g) => !g.expectation.trim())) return setError('Enter an expectation for every goal.');
    if (goals.some((g) => g.weightage === '' || Number(g.weightage) <= 0 || Number(g.weightage) > 100)) {
      return setError('Every goal must have a weightage between 1% and 100%.');
    }
    if (totalWeightage !== 100) return setError(`Overall weightage must equal exactly 100% (currently ${totalWeightage}%).`);

    const cleanedGoals = goals.map((g) => ({
      id: g.id, description: g.description.trim(), expectation: g.expectation.trim(), weightage: Number(g.weightage),
    }));
    const employee = findUser(users, userId);
    const project = findProject(projects, projectId);
    createWorkflow({
      userId, employeeName: employee.n, employeeEmail: employee.email || '',
      projectId, projectName: project.n, client: project.c,
      duration, period: period.split(' — ')[0], by, role,
      reviewerName: user?.name || 'Manager',
      goals: cleanedGoals, rationale: goalsToText(cleanedGoals), growth: '',
    });
    try { sessionStorage.removeItem(DRAFT_KEY); } catch { /* ignore */ }
    setGoals([newGoal('')]); setError(''); setTriedSubmit(false);
    notify(`Sent to ${employee.n}. Waiting for employee evaluation on /me.`);
  }

  const openWorkflow = (item) => { setActiveId(item.id); resetRatingState(); };

  function acceptEvaluation() {
    if (!activeWorkflow) return;
    updateWorkflow(activeWorkflow.id, { status: 'accepted', rejectionNote: '' });
    setDecisionNote(''); setError('');
    notify('Evaluation accepted. Performance rating is now unlocked.');
  }

  function rejectEvaluation() {
    if (!activeWorkflow) return;
    const reason = decisionNote.trim() || 'Please add more context and resubmit your evaluation.';
    updateWorkflow(activeWorkflow.id, { status: 'employee_pending', rejectionNote: reason });
    setDecisionNote(''); setActiveId(null); setError('');
    notify('Evaluation rejected and returned to the employee.', 'warning');
  }

  async function suggest() {
    if (!aiReady) return;
    setAi({ status: 'loading', result: null, error: '' });
    try {
      const result = await analyzeFeedback({ strengths: activeRationale.trim(), developmentAreas: (activeGrowth || '').trim() });
      setAi({ status: 'done', result, error: '' });
    } catch (err) {
      setAi({ status: 'error', result: null, error: err.message });
    }
  }

  async function submitFinal(event) {
    event.preventDefault();
    if (!activeWorkflow || activeWorkflow.status !== 'accepted') return undefined;
    setTriedSubmit(true);
    if (scores.some((v) => !v)) return setError(`Give a rating for all four areas — ${scores.filter((v) => !v).length} still missing.`);
    if (settings?.safeguardRequired && activeRationale.includes('“') && !discussed) {
      return setError('Review settings require confirming the evidence context and discussion before submitting AI-sourced quotes.');
    }
    setSaving(true); setError('');
    try {
      const note = [activeRationale, activeWorkflow.growth && `Growth actions: ${activeWorkflow.growth}`].filter(Boolean).join('\n\n');
      await addReview({
        review: { p: activeWorkflow.projectId, u: activeWorkflow.userId, by: activeWorkflow.by, s: scores, f: flags, note },
        meta: {
          period: activeWorkflow.period, duration: activeWorkflow.duration, role: activeWorkflow.role,
          reviewer: user?.name || activeWorkflow.reviewerName,
          employeeComment: activeWorkflow.employeeComment || '', discussed, goals: activeWorkflow.goals || [],
        },
      });
      const finalScore = Math.round(avg(scores));
      removeWorkflow(activeWorkflow.id);
      setActiveId(null); resetRatingState();
      setResultModal({
        status: 'success',
        rating: finalScore,
        message: `Final review saved for ${activeWorkflow.employeeName}.`,
      });
    } catch (err) {
      setResultModal({
        status: 'error',
        rating: Math.round(avg(scores.filter(Boolean))) || 0,
        message: err.message || 'Your ratings and comments are still here.',
      });
    } finally {
      setSaving(false);
    }
  }

  const renderGoals = (wf) => (
    Array.isArray(wf.goals) && wf.goals.length ? (
      <GoalsSummary
        goals={wf.goals}
        goalEvaluations={wf.goalEvaluations}
        selfScore={wf.selfScore}
        manualOverallRating={wf.manualOverallRating}
        overallChallenges={wf.overallChallenges}
        overallImprovements={wf.overallImprovements}
      />
    ) : (
      <Box>
        <Typography variant="caption" color="text.secondary" fontWeight={600}>Manager notes sent</Typography>
        <Typography variant="body2" sx={text.quote}>{wf.rationale}</Typography>
      </Box>
    )
  );

  return (
    <Box sx={form.section}>
      {workflows.length > 0 && (
        <SectionCard title="In-progress reviews" subtitle="Track evaluations sent to employees, accept or reject responses, and complete final ratings."
          icon={Clock} action={<Pill tone="primary">{workflows.length} active</Pill>}>
          <Box sx={ps.stream}>
            {workflows.map((item) => {
              const meta = STATUS_META[item.status] || STATUS_META.employee_pending;
              const isSelected = activeId === item.id;
              return (
                <Box key={item.id} onClick={() => openWorkflow(item)}
                  sx={[ps.item, { cursor: 'pointer', transition: 'border-color 160ms ease' }, isSelected && { borderColor: 'primary.main' }, { '&:hover': { borderColor: 'primary.light' } }]}>
                  <Box sx={ps.itemHead}>
                    <Box sx={people.memberCell}>
                      <UserAvatar name={item.employeeName} size={34} />
                      <Box minWidth={0}>
                        <Typography variant="subtitle2" sx={text.ellipsis}>{item.employeeName}</Typography>
                        <Typography variant="caption" color="text.secondary" sx={text.ellipsis}>{item.projectName} · {item.client} · {item.period}</Typography>
                      </Box>
                    </Box>
                    <Box display="flex" alignItems="center" gap={1} flexWrap="wrap" onClick={(e) => e.stopPropagation()}>
                      <Pill tone={meta.tone} dot>{meta.label}</Pill>
                      {item.status === 'manager_review' && <Button size="small" variant="contained" onClick={() => openWorkflow(item)}>Accept / Reject</Button>}
                      {item.status === 'accepted' && <Button size="small" variant="contained" color="success" startIcon={<Star size={14} />} onClick={() => openWorkflow(item)}>Rate now</Button>}
                      {item.status === 'employee_pending' && (
                        <>
                          <Button size="small" variant="outlined" startIcon={<Eye size={14} />} onClick={() => openWorkflow(item)}>View</Button>
                          <Button size="small" variant="text" color="inherit" onClick={() => removeWorkflow(item.id)}>Cancel</Button>
                        </>
                      )}
                    </Box>
                  </Box>
                </Box>
              );
            })}
          </Box>
        </SectionCard>
      )}

      {activeWorkflow?.status === 'employee_pending' && (
        <SectionCard title={`Feedback sent · ${activeWorkflow.employeeName}`}
          subtitle={`${activeWorkflow.projectName} · ${activeWorkflow.client} · ${activeWorkflow.period} · Waiting for employee evaluation on /me.`}
          icon={Eye} action={<Pill tone="info" dot>Step 2 · Awaiting employee</Pill>}>
          <Box sx={form.section}>
            {renderGoals(activeWorkflow)}
            {activeWorkflow.rejectionNote && <Alert severity="warning"><strong>Previously returned to employee:</strong> {activeWorkflow.rejectionNote}</Alert>}
            <Alert severity="info">The employee will see these goals under <strong>My performance (/me)</strong> and submit their self-evaluation. Once submitted, <strong>Accept / Reject</strong> will appear here.</Alert>
            <Box sx={form.actions}>
              <Button variant="text" color="inherit" onClick={() => setActiveId(null)}>Close</Button>
              <Button variant="outlined" color="error" onClick={() => { removeWorkflow(activeWorkflow.id); setActiveId(null); notify('Pending review cancelled.', 'info'); }}>Cancel review</Button>
            </Box>
          </Box>
        </SectionCard>
      )}

      {activeWorkflow?.status === 'manager_review' && (
        <SectionCard title="Manager decision · Employee evaluation received"
          subtitle={`Review ${activeWorkflow.employeeName}'s evaluation for ${activeWorkflow.projectName}. Accept to unlock performance rating, or reject to return it.`}
          icon={CheckCircle2} action={<Pill tone="warning" dot>Step 3 · Decision</Pill>}>
          <Box sx={form.section}>
            {renderGoals(activeWorkflow)}
            {(!Array.isArray(activeWorkflow.goalEvaluations) || !activeWorkflow.goalEvaluations.length || activeWorkflow.employeeSummaryNote) && (
              <Box>
                <Typography variant="caption" color="text.secondary" fontWeight={600}>
                  {activeWorkflow.employeeSummaryNote ? 'Employee overall comment' : 'Employee evaluation submitted'}
                </Typography>
                <Typography variant="body2" sx={[text.quote, { borderLeftColor: 'success.main' }]}>{activeWorkflow.employeeSummaryNote || activeWorkflow.employeeComment}</Typography>
              </Box>
            )}
            <TextField label="Rejection reason (used if rejecting)" multiline minRows={2} value={decisionNote}
              onChange={(e) => setDecisionNote(e.target.value.slice(0, 500))} fullWidth placeholder="e.g. Please clarify your contribution to the deployment milestone." />
            {error && <Alert severity="error">{error}</Alert>}
            <Box sx={form.actions}>
              <Button variant="text" color="inherit" onClick={() => setActiveId(null)}>Close</Button>
              <Box sx={form.actionGroup}>
                <Button variant="outlined" color="error" startIcon={<XCircle size={16} />} onClick={rejectEvaluation}>Reject & return to employee</Button>
                <Button variant="contained" color="success" startIcon={<CheckCircle2 size={16} />} onClick={acceptEvaluation}>Accept & unlock rating</Button>
              </Box>
            </Box>
          </Box>
        </SectionCard>
      )}

      {activeWorkflow?.status === 'accepted' && (
        <Box component="form" onSubmit={submitFinal} noValidate>
          <SectionCard title={`Performance rating · ${activeWorkflow.employeeName}`}
            subtitle={`${activeWorkflow.projectName} · Evaluation accepted. Rate each area on a 1–5 scale and finalize.`}
            icon={Star} action={<Pill tone="success" dot>Step 4 · Unlocked</Pill>}>
            <Box sx={form.section}>
              {renderGoals(activeWorkflow)}
              <Box sx={s.aiBox}>
                <Box sx={s.aiHead}>
                  <Box>
                    <Typography variant="subtitle2" display="flex" alignItems="center" gap={0.75}><Sparkles size={15} /> AI rating suggestions (optional)</Typography>
                    <Typography variant="caption" color="text.secondary">The AI reads the goals above and suggests a rating for each area. You decide — or just rate below yourself.</Typography>
                  </Box>
                  <Button size="small" variant="outlined" onClick={suggest} disabled={!aiReady || ai.status === 'loading'}
                    startIcon={ai.status === 'loading' ? <CircularProgress size={14} /> : <Sparkles size={14} />}>
                    {ai.status === 'loading' ? 'Analyzing…' : 'Suggest ratings'}
                  </Button>
                </Box>
                {ai.status === 'done' && <Alert severity="info">{ai.result.summary || 'Suggestions ready — click an “AI” chip on an area to apply it.'}</Alert>}
                {ai.status === 'error' && <Alert severity="warning">Couldn’t get suggestions: {ai.error} You can still rate each area yourself.</Alert>}
              </Box>
              <Box display="flex" flexDirection="column" gap={1.25}>
                {CORE_DIMENSIONS.map((dim, i) => <DimensionRating key={dim.id} dimension={dim} value={scores[i]} onChange={(v) => setScore(i, v)} suggestion={suggestions[i]} />)}
              </Box>
              <Box sx={s.overall(overall > 0)}>
                <Box sx={s.overallBadge}>{overall ? f1(overall) : '—'}</Box>
                <Box>
                  <Typography variant="subtitle2">{overall ? `Overall ${f1(overall)} / 5 · ${ratingLabel(overall)}` : 'Overall rating pending'}</Typography>
                  <Typography variant="caption" color="text.secondary">Average of the four areas — a discussion aid, not an automatic decision.</Typography>
                </Box>
              </Box>
              <Box>
                <Typography variant="subtitle2" sx={text.label}>Delivery flags</Typography>
                <Box sx={s.flagGrid}>
                  {FLAGS.map((flag) => (
                    <FormControlLabel key={flag} label={<Typography variant="body2">{flag}</Typography>}
                      control={<Checkbox size="small" checked={flags.includes(flag)} onChange={(e) => setFlags((cur) => (e.target.checked ? [...cur, flag] : cur.filter((x) => x !== flag)))} />} />
                  ))}
                </Box>
              </Box>
              <Box sx={form.checkRow}>
                <Checkbox size="small" checked={discussed} onChange={(e) => setDiscussed(e.target.checked)} inputProps={{ 'aria-label': 'Feedback discussed' }} />
                <Typography variant="body2" color="text.secondary">Feedback has been discussed with the employee and their perspective considered.</Typography>
              </Box>
              {error && <Alert severity="error">{error}</Alert>}
              <Box sx={form.actions}>
                <Button variant="text" color="inherit" onClick={() => setActiveId(null)} disabled={saving}>Close</Button>
                <Button type="submit" variant="contained" disabled={saving} endIcon={saving ? <CircularProgress size={16} color="inherit" /> : <ArrowRight size={16} />}>
                  {saving ? 'Submitting…' : 'Submit final review'}
                </Button>
              </Box>
            </Box>
          </SectionCard>
        </Box>
      )}

      {!activeWorkflow && (
        <Box component="form" onSubmit={sendToEmployee} noValidate sx={form.section}>
          <SectionCard title="Review details" subtitle="Set goal description, expectation and weightage totaling 100%, then send to the employee."
            icon={ClipboardList} action={<Pill tone="neutral" dot>Step 1 · Manager form</Pill>}>
            <Box sx={form.section}>
              <Box sx={grid.form2}>
                <TextField select label="Employee" value={userId} onChange={(e) => changeUser(Number(e.target.value))} fullWidth>
                  {users.map((u) => <MenuItem key={u.id} value={u.id}>{u.n} — {u.t}</MenuItem>)}
                </TextField>
                <TextField select label="Project" value={projectId} onChange={(e) => setProjectId(Number(e.target.value))} fullWidth
                  helperText={memberProjects.length ? `${memberProjects.length} assigned project(s)` : 'Not assigned to any project'}>
                  {memberProjects.map((p) => <MenuItem key={p.id} value={p.id}>{p.n} · {p.c}</MenuItem>)}
                </TextField>
                <TextField select label="Project duration" value={duration} onChange={(e) => setDuration(e.target.value)} fullWidth>
                  {PROJECT_DURATIONS.map((d) => <MenuItem key={d} value={d}>{d}</MenuItem>)}
                </TextField>
                <TextField select label="Review period" value={period} onChange={(e) => setPeriod(e.target.value)} fullWidth>
                  {REVIEW_PERIODS.map((p) => <MenuItem key={p} value={p}>{p}</MenuItem>)}
                </TextField>
                <TextField select label="Reviewer" value={by} onChange={(e) => setBy(e.target.value)} fullWidth>
                  {REVIEWERS.map((r) => <MenuItem key={r} value={r}>{r}</MenuItem>)}
                </TextField>
                <TextField label="Role on project" value={role} onChange={(e) => setRole(e.target.value.slice(0, 80))} fullWidth />
              </Box>
              <Typography variant="caption" color="text.secondary">
                {duration === PROJECT_DURATIONS[0] ? 'Long-running project: quarterly reviews plus a final review at completion.' : 'Short engagement: a single closure review is usually enough.'}
              </Typography>
              <ReviewGoalsEditor
                goals={goals} totalWeightage={totalWeightage} weightTone={weightTone}
                triedSubmit={triedSubmit} onAddGoal={addGoalRow} onUpdateGoal={updateGoal} onRemoveGoal={removeGoalRow}
              />
              {error && <Alert severity="error">{error}</Alert>}
              <Box sx={form.actions}>
                <Button variant="text" color="inherit" startIcon={<RotateCcw size={16} />} onClick={resetForm}>Reset</Button>
                <Box sx={form.actionGroup}>
                  <Button variant="outlined" startIcon={<Save size={16} />} onClick={saveDraft}>Save draft</Button>
                  <Button type="submit" variant="contained" endIcon={<Send size={16} />}>Send to employee</Button>
                </Box>
              </Box>
            </Box>
          </SectionCard>
          <SectionCard title="Performance rating" subtitle="Locked until the employee submits their evaluation on their login and you accept it." icon={Lock} action={<Pill tone="neutral">Locked</Pill>}>
            <Alert severity="info">After you click <strong>Send to employee</strong>, the employee logs in and submits their evaluation under <strong>My performance</strong>. Once you accept their evaluation in <strong>In-progress reviews</strong>, the 1–5 performance ratings will unlock here.</Alert>
          </SectionCard>
        </Box>
      )}

      <FeedbackResult
        status={resultModal.status}
        rating={resultModal.rating}
        message={resultModal.message || undefined}
        theme={theme.palette.mode === 'dark' ? 'dark' : 'light'}
        onRetry={resultModal.status === 'error' ? () => setResultModal({ status: 'idle', rating: 0, message: '' }) : undefined}
        onClose={() => {
          const wasOk = resultModal.status === 'success';
          setResultModal({ status: 'idle', rating: 0, message: '' });
          if (wasOk) onSubmitted?.();
        }}
      />
    </Box>
  );
}
