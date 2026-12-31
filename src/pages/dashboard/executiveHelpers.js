/**
 * Pure calculation helpers for the ProFeed Executive Dashboard.
 * Ensures accurate, non-double-counted metrics across 100+ projects and 1,000+ assignments.
 */
import { daysUntil, findProject, findUser, reviewAvg, timeAgo } from '../../data/selectors.js';

export function getGreeting(now = new Date()) {
  const hour = now.getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

export function buildCycleOptions(cycles = []) {
  const currentYear = new Date().getFullYear();
  const currentQuarter = Math.floor(new Date().getMonth() / 3) + 1;
  const fallback = [{ id: 'all', label: `Q${currentQuarter} ${currentYear}`, cycle: null }];
  if (!Array.isArray(cycles) || !cycles.length) return fallback;
  return [
    { id: 'all', label: 'All Cycles', cycle: null },
    ...cycles.map((cycle) => ({
      id: String(cycle.id),
      label: cycle.period || cycle.name || cycle.label || cycle.title || `Cycle ${cycle.id}`,
      cycle,
    })),
  ];
}

export function filterReviewsByCycle(reviews = [], selectedCycle = null) {
  if (!selectedCycle) return reviews;
  const period = String(selectedCycle.period || '')
    .trim()
    .toLowerCase();
  const start = selectedCycle.start || '';
  const end = selectedCycle.end || '';
  return reviews.filter((review) => {
    const rPeriod = String(review.period || '')
      .trim()
      .toLowerCase();
    if (period && rPeriod && (rPeriod === period || rPeriod.includes(period))) return true;
    if (start && end && review.d) return review.d >= start && review.d <= end;
    return false;
  });
}

export function formatNumber(value) {
  const num = Number(value) || 0;
  return num.toLocaleString('en-US');
}

export function formatPct(value) {
  const num = Number(value) || 0;
  if (num === 0) return '0%';
  if (num >= 100) return '100%';
  return `${num.toFixed(1)}%`;
}

/**
 * Computes every dashboard metric from real workspace data without double-counting overdue reviews.
 * - Pending = Total Eligible Assignments - Completed Reviews (clamped ≥ 0)
 * - Overdue = Pending assignments whose project deadline has passed
 * - Upcoming = Pending assignments not yet overdue
 * - Completion % = (Completed / Total Eligible Assignments) × 100
 */
export function computeDashboardMetrics({ projects = [], users = [], reviews = [] }) {
  const activeProjects = projects.filter((project) => project.status !== 'archived' && project.status !== 'completed');
  const scopedProjects = activeProjects.length ? activeProjects : projects;

  const uniqueClients = new Set(
    scopedProjects.map((project) => String(project.c || project.client || '').trim()).filter(Boolean),
  ).size;

  const uniqueEmployeeIds = new Set();
  const assignmentKeys = new Set();
  const completedKeys = new Set();
  const pendingItems = [];

  reviews.forEach((review) => {
    if (review?.p != null && review?.u != null) {
      completedKeys.add(`${review.p}:${review.u}`);
    }
  });

  scopedProjects.forEach((project) => {
    const teamIds = Array.isArray(project.t) ? project.t : [];
    teamIds.forEach((memberId) => {
      uniqueEmployeeIds.add(String(memberId));
      const key = `${project.id}:${memberId}`;
      if (assignmentKeys.has(key)) return;
      assignmentKeys.add(key);

      if (!completedKeys.has(key)) {
        const daysLeft = project.e ? daysUntil(project.e) : null;
        const isOverdue = typeof daysLeft === 'number' && !Number.isNaN(daysLeft) && daysLeft < 0;
        const member = findUser(users, memberId);
        pendingItems.push({
          id: key,
          project,
          member,
          daysLeft,
          isOverdue,
          overdueDays: isOverdue ? Math.abs(daysLeft) : 0,
        });
      }
    });
  });

  // Sort oldest overdue first, then soonest upcoming deadline
  pendingItems.sort((first, second) => {
    if (first.isOverdue !== second.isOverdue) return first.isOverdue ? -1 : 1;
    if (first.isOverdue) return second.overdueDays - first.overdueDays;
    return (first.daysLeft ?? 9999) - (second.daysLeft ?? 9999);
  });

  const totalAssignments = assignmentKeys.size;
  const completedCount = [...assignmentKeys].filter((key) => completedKeys.has(key)).length;
  const pendingCount = Math.max(0, totalAssignments - completedCount);
  const overdueItems = pendingItems.filter((item) => item.isOverdue);
  const upcomingItems = pendingItems.filter((item) => !item.isOverdue);
  const overdueCount = overdueItems.length;
  const upcomingCount = Math.max(0, pendingCount - overdueCount);
  const completionPct = totalAssignments > 0 ? (completedCount / totalAssignments) * 100 : 0;

  const pendingProjectCount = new Set(pendingItems.map((item) => String(item.project.id))).size;
  const overdueProjectCount = new Set(overdueItems.map((item) => String(item.project.id))).size;

  const projectRows = scopedProjects
    .map((project) => {
      const teamIds = Array.isArray(project.t) ? project.t : [];
      const uniqueTeamIds = [...new Set(teamIds.map((id) => id))];
      const teamMembers = uniqueTeamIds.map((memberId) => findUser(users, memberId));
      const total = uniqueTeamIds.length;
      const done = uniqueTeamIds.filter((memberId) => completedKeys.has(`${project.id}:${memberId}`)).length;
      const pending = Math.max(0, total - done);
      const pct = total > 0 ? (done / total) * 100 : 0;
      const daysLeft = project.e ? daysUntil(project.e) : null;
      const hasOverdue = pending > 0 && typeof daysLeft === 'number' && !Number.isNaN(daysLeft) && daysLeft < 0;
      const overdueCountForProject = hasOverdue ? pending : 0;
      const upcomingCountForProject = hasOverdue ? 0 : pending;
      const status = pending === 0 && total > 0 ? 'completed' : hasOverdue ? 'overdue' : 'in_progress';
      const pendingMembers = teamMembers
        .filter((member) => !completedKeys.has(`${project.id}:${member.id}`))
        .map((member) => ({
          ...member,
          isOverdue: hasOverdue,
          overdueDays: hasOverdue ? Math.abs(daysLeft) : 0,
          daysLeft,
        }));

      return {
        id: project.id,
        project,
        name: project.n || 'Project',
        client: project.c || 'Internal',
        teamMembers,
        total,
        done,
        pending,
        overdueCount: overdueCountForProject,
        upcomingCount: upcomingCountForProject,
        pct,
        status,
        daysLeft,
        pendingMembers,
      };
    })
    .sort((first, second) => {
      const rank = { overdue: 0, in_progress: 1, completed: 2 };
      return rank[first.status] - rank[second.status] || first.pct - second.pct;
    });

  const recentFeedback = [...reviews]
    .sort(
      (first, second) =>
        String(second.createdAt || second.d || '').localeCompare(String(first.createdAt || first.d || '')) ||
        (Number(second.id) || 0) - (Number(first.id) || 0),
    )
    .slice(0, 3)
    .map((review) => {
      const member = findUser(users, review.u);
      const project = findProject(projects, review.p);
      const comment = review.comment || review.strengths || review.c || 'Feedback submitted for this review cycle.';
      return {
        id: review.id,
        member,
        project,
        rating: reviewAvg(review),
        comment,
        submittedLabel: timeAgo(review.createdAt || review.d),
      };
    });

  return {
    activeProjectCount: scopedProjects.length,
    uniqueClients,
    uniqueEmployees: uniqueEmployeeIds.size,
    totalAssignments,
    completedCount,
    pendingCount,
    overdueCount,
    upcomingCount,
    completionPct,
    pendingProjectCount,
    overdueProjectCount,
    pendingItems,
    overdueItems,
    upcomingItems,
    projectRows,
    recentFeedback,
  };
}
