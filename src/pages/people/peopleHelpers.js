/** Pure helpers, classification rules, and persisted workflow state for People & Skills. */
import { avg, reviewAvg } from '../../data/selectors.js';

export const PIP_STORAGE_KEY = 'profeed-people-pips-v1';
export const HR_STORAGE_KEY = 'profeed-people-hr-v1';
export const CASE_STORAGE_KEY = 'profeed-people-cases-v1';

export const PERFORMANCE_INTERVALS = [
  { key: '1.0-1.5', label: '1.0–1.5', min: 1.0, max: 1.5, inclusiveMax: false, tone: 'warning' },
  { key: '1.5-2.0', label: '1.5–2.0', min: 1.5, max: 2.0, inclusiveMax: false, tone: 'warning' },
  { key: '2.0-2.5', label: '2.0–2.5', min: 2.0, max: 2.5, inclusiveMax: false, tone: 'warning' },
  { key: '2.5-3.0', label: '2.5–3.0', min: 2.5, max: 3.0, inclusiveMax: false, tone: 'warning' },
  { key: '3.0-3.5', label: '3.0–3.5', min: 3.0, max: 3.5, inclusiveMax: false, tone: 'primary' },
  { key: '3.5-4.0', label: '3.5–4.0', min: 3.5, max: 4.0, inclusiveMax: false, tone: 'primary' },
  { key: '4.0-4.5', label: '4.0–4.5', min: 4.0, max: 4.5, inclusiveMax: false, tone: 'success' },
  { key: '4.5-5.0', label: '4.5–5.0', min: 4.5, max: 5.0, inclusiveMax: true, tone: 'success' },
];

export const IMPROVEMENT_WORKFLOW_STEPS = [
  'Project Feedback',
  'Employee Rating',
  'Performance Classification',
  'Manager Assessment',
  'Employee Discussion',
  'Coaching / PIP',
  'Progress Review',
  'Final Outcome',
];

export const PROGRESS_OUTCOMES = ['Goals Achieved', 'Extend Improvement Plan', 'Additional Support', 'Refer to HR'];

export const HR_RECOMMENDATIONS = [
  'Additional Training',
  'Revised Improvement Plan',
  'Reassignment Review',
  'Return to Regular Reviews',
  'Separate Exit Consideration',
];

export const PLAN_STATUSES = ['Manager Assessment', 'Employee Discussion', 'Draft', 'Active', 'Completed'];

export const PERFORMANCE_FILTER_OPTIONS = [
  { value: 'All', label: 'All Performance' },
  { value: 'Top Group', label: 'Top Performers (4.00–5.00)' },
  { value: 'Outstanding', label: 'Outstanding (4.50–5.00)' },
  { value: 'Top Performer', label: 'Top Performer (4.00–4.49)' },
  { value: 'Meets Expectations', label: 'Meets Expectations (3.00–3.99)' },
  { value: 'Below Group', label: 'Below Expectations (< 3.00)' },
  { value: 'Below Expectations', label: 'Below Expectations (2.00–2.99)' },
  { value: 'Critical', label: 'Critical (1.00–1.99)' },
  { value: 'Not Reviewed', label: 'Not Reviewed' },
];

/** Exact classification using unrounded average rating. */
export function classifyPerformance(rating, reviewCount) {
  if (!reviewCount) {
    return { label: 'Not Reviewed', tone: 'neutral', group: 'Not Reviewed' };
  }
  if (rating >= 4.5) {
    return { label: 'Outstanding', tone: 'success', group: 'Top Group' };
  }
  if (rating >= 4.0) {
    return { label: 'Top Performer', tone: 'info', group: 'Top Group' };
  }
  if (rating >= 3.0) {
    return { label: 'Meets Expectations', tone: 'primary', group: 'Meets Expectations' };
  }
  if (rating >= 2.0) {
    return { label: 'Below Expectations', tone: 'warning', group: 'Below Group' };
  }
  return { label: 'Critical', tone: 'error', group: 'Below Group' };
}

export function buildEmployeeRows(users, reviews, projects) {
  return users.map((u) => {
    const memberReviews = reviews.filter((r) => r.u === u.id);
    const reviewCount = memberReviews.length;
    const rawAvg = reviewCount ? avg(memberReviews.map(reviewAvg)) : 0;
    const perf = classifyPerformance(rawAvg, reviewCount);
    const memberProjects = projects.filter((p) => p.t.includes(u.id));
    const concerns = memberReviews.reduce((sum, r) => sum + (Array.isArray(r.f) ? r.f.length : 0), 0);
    const staffingStatus = !reviewCount ? 'Unassessed' : concerns > 0 ? 'Review Required' : 'No Reported Concerns';
    return {
      user: u,
      id: u.id,
      name: u.n,
      designation: u.t,
      department: u.dept || 'General',
      reviewCount,
      rawAvg,
      displayAvg: reviewCount ? rawAvg.toFixed(1) : '—',
      perf,
      projects: memberProjects,
      projectIds: memberProjects.map((p) => p.id),
      reviews: memberReviews,
      concerns,
      staffingStatus,
    };
  });
}

export function buildDistribution(rows) {
  const reviewed = rows.filter((r) => r.reviewCount > 0);
  return PERFORMANCE_INTERVALS.map((interval) => {
    const count = reviewed.filter((r) =>
      interval.inclusiveMax
        ? r.rawAvg >= interval.min && r.rawAvg <= interval.max
        : r.rawAvg >= interval.min && r.rawAvg < interval.max,
    ).length;
    return { ...interval, count };
  });
}

export function matchesInterval(row, intervalKey) {
  if (!intervalKey || !row.reviewCount) return false;
  const interval = PERFORMANCE_INTERVALS.find((i) => i.key === intervalKey);
  if (!interval) return false;
  return interval.inclusiveMax
    ? row.rawAvg >= interval.min && row.rawAvg <= interval.max
    : row.rawAvg >= interval.min && row.rawAvg < interval.max;
}

export function readJsonStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export function writeJsonStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* ignore storage quota issues */
  }
}

export function deriveInitialTimeline(rows, plans, hrNotes) {
  const entries = [];
  rows.forEach((row) => {
    row.reviews.forEach((r) => {
      const score = reviewAvg(r).toFixed(1);
      entries.push({
        id: `rev-${r.id}`,
        date: r.d || new Date().toISOString().slice(0, 10),
        employeeName: row.name,
        category: 'Project Rating',
        tone: Number(score) >= 4 ? 'success' : Number(score) >= 3 ? 'primary' : 'warning',
        summary: `Completed review rated ${score} / 5 (${row.perf.label}).`,
        actor: r.by || 'Manager',
      });
    });
  });
  plans.forEach((p) => {
    entries.push({
      id: `plan-${p.id}`,
      date: p.startDate || p.createdAt?.slice(0, 10) || new Date().toISOString().slice(0, 10),
      employeeName: p.employeeName,
      category: `Improvement Plan · ${p.status}`,
      tone: p.status === 'Completed' ? 'success' : 'warning',
      summary: p.goal || 'Documented improvement plan created.',
      actor: p.responsibleManager || 'Manager',
    });
  });
  hrNotes.forEach((h) => {
    entries.push({
      id: `hr-${h.id}`,
      date: h.date || new Date().toISOString().slice(0, 10),
      employeeName: h.employeeName,
      category: 'HR Recommendation',
      tone: 'info',
      summary: `${h.recommendation}${h.followUp ? ` — ${h.followUp}` : ''}`,
      actor: h.reviewer || 'HR Team',
    });
  });
  return entries.sort((a, b) => String(b.date).localeCompare(String(a.date)));
}
