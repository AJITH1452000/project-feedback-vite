import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import LinearProgress from '@mui/material/LinearProgress';
import Typography from '@mui/material/Typography';
import {
  ArrowRight,
  BellRing,
  CheckCircle2,
  Clock,
  Download,
  FolderKanban,
  FolderPlus,
  MessageSquareText,
  PieChart,
  Plus,
  UserCheck,
  UserPlus,
  Users,
} from 'lucide-react';
import { useData } from '../../context/DataContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { Pill, ScoreBadge, SectionCard, StatCard, UserAvatar, EmptyState } from '../../components/common/index.jsx';
import QuickReviewDialog from '../../components/review/QuickReviewDialog.jsx';
import {
  avg,
  daysUntil,
  downloadJson,
  f1,
  findProject,
  findUser,
  formatDate,
  pendingAssignments,
  ratingDistribution,
  reviewAvg,
  totalAssignments,
} from '../../data/selectors.js';
import { card, grid, page } from '../../styles/common.js';
import { dashboard as dashboardStyles } from '../../styles/pages.js';

const DIST_TONE = { 5: 'success', 4: 'primary', 3: 'info', 2: 'warning', 1: 'error' };

export default function Dashboard() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { notify } = useToast();
  const { projects, users, reviews } = useData();
  const [dialog, setDialog] = useState({ open: false, userId: null, projectId: null });

  const pending = useMemo(
    () => pendingAssignments(projects, users, reviews).sort((a, b) => daysUntil(a.project.e) - daysUntil(b.project.e)),
    [projects, users, reviews],
  );
  const total = totalAssignments(projects);
  const completedCount = Math.max(0, total - pending.length);
  const assignedEmployeeCount = useMemo(() => {
    const ids = new Set();
    projects.forEach((p) => (Array.isArray(p.t) ? p.t : []).forEach((id) => ids.add(String(id))));
    return ids.size;
  }, [projects]);
  const clientCount = useMemo(
    () => new Set(projects.map((project) => project.c).filter(Boolean)).size,
    [projects],
  );
  const overallAvg = reviews.length ? avg(reviews.map(reviewAvg)) : 0;
  const coverage = total ? Math.round((completedCount / total) * 100) : 0;
  const distribution = useMemo(() => ratingDistribution(reviews), [reviews]);
  const recent = useMemo(
    () => [...reviews].sort((a, b) => b.d.localeCompare(a.d) || b.id - a.id).slice(0, 3),
    [reviews],
  );

  const gettingStarted = !projects.length;
  const rate = (userId = null, projectId = null) => setDialog({ open: true, userId, projectId });
  const exportAudit = () => {
    downloadJson({ exportedAt: new Date().toISOString(), reviews }, `profeed-ratings-${Date.now()}.json`);
    notify('Audit log and employee ratings exported.');
  };

  return (
    <Box sx={page.root}>
      <Box sx={dashboardStyles.hero}>
        <Box sx={dashboardStyles.heroOrb} />
        <Box sx={dashboardStyles.heroOrb2} />
        <Box sx={dashboardStyles.heroBody}>
          <Typography variant="overline" sx={dashboardStyles.heroEyebrow}>
            People performance · multi-project workspace
          </Typography>
          <Typography variant="h1" sx={dashboardStyles.heroTitle}>
            Good to see you, {user?.name?.split(' ')[0] || 'there'} ✨
          </Typography>
          <Typography sx={dashboardStyles.heroText}>
            {gettingStarted
              ? !users.length
                ? 'Your workspace is empty. Start by adding your team members — then create a project and assign them.'
                : 'Your team is ready. Create a project and assign people to start collecting feedback.'
              : pending.length
                ? `${pending.length} assignments still need a rating. Keep feedback timely while the work is fresh.`
                : 'Every assignment has a current rating. Great job keeping feedback timely.'}
          </Typography>
        </Box>
        <Box sx={dashboardStyles.heroActions}>
          {gettingStarted ? (
            <>
              {!users.length && (
                <Button variant="contained" startIcon={<UserPlus size={16} />} onClick={() => navigate('/users')}>
                  Add team members
                </Button>
              )}
              <Button
                variant={users.length ? 'contained' : 'outlined'}
                sx={users.length ? undefined : dashboardStyles.heroGhostBtn}
                startIcon={<FolderPlus size={16} />}
                onClick={() => navigate('/projects?new=1')}
                disabled={!users.length}
              >
                New project
              </Button>
            </>
          ) : (
            <>
              <Button
                variant="outlined"
                sx={dashboardStyles.heroGhostBtn}
                startIcon={<Download size={16} />}
                onClick={exportAudit}
              >
                Export audit
              </Button>
              <Button variant="contained" startIcon={<Plus size={16} />} onClick={() => rate()}>
                Give project feedback
              </Button>
            </>
          )}
        </Box>
      </Box>

      <Box sx={page.stack}>
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: {
              xs: '1fr',
              sm: 'repeat(2, minmax(0, 1fr))',
              md: 'repeat(3, minmax(0, 1fr))',
              lg: 'repeat(5, minmax(0, 1fr))',
            },
            gap: { xs: 1.5, md: 2 },
          }}
        >
          <StatCard
            label="Active projects"
            value={projects.length}
            icon={FolderKanban}
            tone="primary"
            footer={`Across ${clientCount} client${clientCount === 1 ? '' : 's'}`}
          />
          <StatCard
            label="Employees"
            value={users.length}
            icon={Users}
            tone="secondary"
            footer="Total team members"
          />
          <StatCard
            label="Assigned employees"
            value={assignedEmployeeCount}
            icon={UserCheck}
            tone="info"
            footer="On active projects"
          />
          <StatCard
            label="Completed reviews"
            value={completedCount}
            icon={CheckCircle2}
            tone="success"
            footer={`${coverage}% of ${total} assignments`}
          />
          <StatCard
            label="Pending reviews"
            value={pending.length}
            icon={Clock}
            tone="warning"
            trend={`${coverage}% covered`}
            footer="Unrated assignments"
          />
        </Box>

        <SectionCard
          fill
          title="Needs attention"
          subtitle="Most urgent unrated assignments."
          icon={BellRing}
          action={
            <Pill tone={pending.length ? 'warning' : 'success'} dot>
              {pending.length ? `${pending.length} pending` : 'All clear'}
            </Pill>
          }
          footer={
            <>
              <Typography variant="caption" color="text.secondary">
                Showing {Math.min(3, pending.length)} of {pending.length}
              </Typography>
              <Button
                size="small"
                startIcon={<BellRing size={14} />}
                disabled={!pending.length}
                onClick={() => notify('Review reminders sent to project managers & leads.')}
              >
                Send reminders
              </Button>
            </>
          }
        >
          {pending.length ? (
            pending.slice(0, 3).map((item) => {
              const days = daysUntil(item.project.e);
              const tone = days < 0 ? 'error' : days < 30 ? 'warning' : 'info';
              return (
                <Box key={item.id} sx={[card.listItem, dashboardStyles.row]}>
                  <UserAvatar name={item.member.n} size={34} />
                  <Box sx={dashboardStyles.itemBody}>
                    <Typography variant="subtitle2" sx={dashboardStyles.itemTitle}>
                      {item.member.n}
                    </Typography>
                    <Typography variant="caption" sx={dashboardStyles.itemSub}>
                      {item.project.n} ·{' '}
                      <Box component="span" sx={dashboardStyles.status(tone)}>
                        {days < 0 ? 'overdue' : days < 30 ? `due in ${days}d` : 'checkpoint due'}
                      </Box>
                    </Typography>
                  </Box>
                  <Button
                    size="small"
                    sx={dashboardStyles.rateBtn}
                    variant={tone === 'info' ? 'outlined' : 'contained'}
                    onClick={() => rate(item.member.id, item.project.id)}
                  >
                    Give feedback
                  </Button>
                </Box>
              );
            })
          ) : (
            <EmptyState title="Nothing pending" description="All assignments have at least one rating." />
          )}
        </SectionCard>

        <Box sx={grid.two}>
          <SectionCard
            fill
            title="Recent feedback"
            subtitle="Latest submitted reviews."
            icon={MessageSquareText}
            footer={
              <>
                <Typography variant="caption" color="text.secondary">
                  Showing {recent.length} of {reviews.length}
                </Typography>
                <Button
                  size="small"
                  endIcon={<ArrowRight size={14} />}
                  onClick={() => navigate('/feedback?tab=history')}
                >
                  Review history
                </Button>
              </>
            }
          >
            {recent.map((r) => {
              const member = findUser(users, r.u);
              return (
                <Box key={r.id} sx={[card.listItem, dashboardStyles.row]}>
                  <UserAvatar name={member.n} size={34} />
                  <Box sx={dashboardStyles.itemBody}>
                    <Typography variant="subtitle2" sx={dashboardStyles.itemTitle}>
                      {member.n}
                    </Typography>
                    <Typography variant="caption" sx={dashboardStyles.itemSub}>
                      {findProject(projects, r.p).n} · {formatDate(r.d)}
                    </Typography>
                  </Box>
                  <ScoreBadge value={reviewAvg(r)} />
                </Box>
              );
            })}
          </SectionCard>

          <SectionCard
            fill
            title="Rating distribution"
            subtitle="Reviews across the 1–5 rubric."
            icon={PieChart}
            footer={
              <>
                <Typography variant="caption" color="text.secondary">
                  Average {f1(overallAvg)} / 5 · {coverage}% rated
                </Typography>
                <Button size="small" endIcon={<ArrowRight size={14} />} onClick={() => navigate('/reports')}>
                  Full reports
                </Button>
              </>
            }
          >
            {distribution.map((b) => {
              const pct = reviews.length ? (b.count / reviews.length) * 100 : 0;
              return (
                <Box key={b.level} sx={dashboardStyles.distRow}>
                  <Typography variant="subtitle2">{b.level} ★</Typography>
                  <LinearProgress
                    variant="determinate"
                    value={pct}
                    sx={dashboardStyles.distBar(DIST_TONE[b.level])}
                    aria-label={`${b.level} stars: ${b.count}`}
                  />
                  <Typography variant="body2" color="text.secondary" textAlign="right">
                    {b.count}
                  </Typography>
                </Box>
              );
            })}
          </SectionCard>
        </Box>
      </Box>

      <QuickReviewDialog
        open={dialog.open}
        initialUserId={dialog.userId}
        initialProjectId={dialog.projectId}
        onClose={() => setDialog((d) => ({ ...d, open: false }))}
      />
    </Box>
  );
}
