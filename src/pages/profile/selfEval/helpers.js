import { alpha } from '@mui/material/styles';

export const MIN_ACHIEVEMENT = 12;
export const MAX_ACHIEVEMENT = 1000;

export const RATING_SCALE = [
  { value: 1, label: 'Not Achieved' },
  { value: 2, label: 'Partially Achieved' },
  { value: 3, label: 'Fully Achieved' },
  { value: 4, label: 'Exceeded Goal' },
  { value: 5, label: 'Significantly Exceeded' },
];

const URL_REGEX = /^https?:\/\/[^\s/$.?#].[^\s]*$/i;

export function normalizeGoals(item) {
  if (Array.isArray(item?.goals) && item.goals.length > 0) {
    return item.goals.map((g, i) => ({
      id: g.id || `goal-${i}`,
      title: g.description || g.goal || `Goal ${i + 1}`,
      expectation: g.expectation || 'Demonstrate measurable progress aligned with project deliverables.',
      weightage: Number(g.weightage) || 0,
    }));
  }
  return [{
    id: 'overall-goal',
    title: 'Project deliverables & performance',
    expectation: item?.rationale || 'Summarize your key contributions, outcomes and reflections for this review period.',
    weightage: 100,
  }];
}

export function buildInitialDrafts(goals, item) {
  const map = {};
  const existing = Array.isArray(item?.goalEvaluations) ? item.goalEvaluations : [];
  goals.forEach((g, i) => {
    const found = existing.find((ev) => ev.id === g.id) || existing[i];
    map[g.id] = {
      rating: Number(found?.rating) || 0,
      achievements: found?.achievements ?? found?.comment ?? '',
      evidence: found?.evidence || '',
    };
  });
  return map;
}

export function validateEvidence(text = '') {
  const trimmed = text.trim();
  if (!trimmed) return '';
  const tokens = trimmed.split(/[\s,]+/).filter((t) => /^(https?:\/\/|www\.)/i.test(t));
  for (const token of tokens) {
    const candidate = /^www\./i.test(token) ? `https://${token}` : token;
    if (!URL_REGEX.test(candidate)) {
      return `Invalid URL format: "${token}". Include a full https:// link or plain reference ID.`;
    }
  }
  return '';
}

export function validateGoalEntry(entry) {
  const errs = {};
  if (!entry?.rating || entry.rating < 1 || entry.rating > 5) {
    errs.rating = 'Select a self-rating from 1 to 5.';
  }
  const len = (entry?.achievements || '').trim().length;
  if (len < MIN_ACHIEVEMENT) {
    errs.achievements = `Write at least ${MIN_ACHIEVEMENT} characters (${len}/${MIN_ACHIEVEMENT}).`;
  }
  const evidenceErr = validateEvidence(entry?.evidence || '');
  if (evidenceErr) errs.evidence = evidenceErr;
  return errs;
}

export const isGoalComplete = (entry) => Object.keys(validateGoalEntry(entry)).length === 0;

export function formatDateTime(iso) {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString('en-US', {
    month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit',
  });
}

export const cardSurface = (theme) => ({
  bgcolor: theme.palette.background.paper,
  border: `1px solid ${theme.palette.surface.border}`,
  borderRadius: '16px',
  boxShadow: theme.palette.mode === 'dark'
    ? '0 8px 24px rgba(0,0,0,0.28)'
    : '0 2px 10px rgba(25, 30, 56, 0.04)',
});

export const gradientBtn = (theme) => ({
  background: 'linear-gradient(135deg, #6754EB 0%, #4F65E8 100%)',
  color: '#FFFFFF',
  fontWeight: 600,
  textTransform: 'none',
  borderRadius: '10px',
  boxShadow: '0 6px 18px rgba(103, 84, 235, 0.28)',
  transition: 'all 200ms ease',
  '&:hover': {
    background: 'linear-gradient(135deg, #5A47DF 0%, #4258DC 100%)',
    boxShadow: '0 8px 22px rgba(103, 84, 235, 0.36)',
    transform: 'translateY(-1px)',
  },
  '&.Mui-disabled': {
    background: theme.palette.action.disabledBackground,
    color: theme.palette.action.disabled,
    boxShadow: 'none',
  },
});

export const fieldSx = (theme) => ({
  '& .MuiOutlinedInput-root': {
    borderRadius: '10px',
    bgcolor: theme.palette.background.paper,
    transition: 'all 200ms ease',
    '& fieldset': { borderColor: theme.palette.surface.border },
    '&:hover fieldset': { borderColor: alpha('#6754EB', 0.55) },
    '&.Mui-focused fieldset': { borderColor: '#6754EB', borderWidth: '1.5px' },
  },
});
