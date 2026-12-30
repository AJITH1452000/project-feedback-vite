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
    return item.goals.map((goal, index) => ({
      id: goal.id || `goal-${index}`,
      title: goal.description || goal.goal || `Goal ${index + 1}`,
      expectation: goal.expectation || 'Demonstrate measurable progress aligned with project deliverables.',
      weightage: Number(goal.weightage) || 0,
    }));
  }
  return [
    {
      id: 'overall-goal',
      title: 'Project deliverables & performance',
      expectation:
        item?.rationale || 'Summarize your key contributions, outcomes and reflections for this review period.',
      weightage: 100,
    },
  ];
}

export function buildInitialDrafts(goals, item) {
  const map = {};
  const existing = Array.isArray(item?.goalEvaluations) ? item.goalEvaluations : [];
  goals.forEach((goal, index) => {
    const found = existing.find((evaluation) => evaluation.id === goal.id) || existing[index];
    map[goal.id] = {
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
  const tokens = trimmed.split(/[\s,]+/).filter((token) => /^(https?:\/\/|www\.)/i.test(token));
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
  const parsedDate = new Date(iso);
  if (Number.isNaN(parsedDate.getTime())) return iso;
  return parsedDate.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}
