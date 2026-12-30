import { useState } from 'react';
import Box from '@mui/material/Box';
import Tab from '@mui/material/Tab';
import Tabs from '@mui/material/Tabs';
import Typography from '@mui/material/Typography';
import { ClipboardCheck, MessageSquareText, ShieldAlert, Star } from 'lucide-react';
import { EmptyState, Pill, SectionCard, StatCard, UserAvatar } from '../../components/common/index.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { useData } from '../../context/DataContext.jsx';
import { useReviewWorkflows } from '../../data/reviewWorkflow.js';
import { avg, f1, findProject, ratingLabel, reviewAvg } from '../../data/selectors.js';
import { grid, page } from '../../styles/common.js';
import { profile as profileStyles } from '../../styles/pages.js';
import SelfEvaluationWorkspace from './SelfEvaluationWorkspace.jsx';

export default function MyPerformance() {
  const { user } = useAuth();
  const { reviews, projects } = useData();
  const { items: workflows, update: updateWorkflow } = useReviewWorkflows();
  const [selectedWorkflowId, setSelectedWorkflowId] = useState(null);

  const mine = reviews.filter((r) => r.u === user.userId).sort((a, b) => b.d.localeCompare(a.d));
  const myIds = new Set([user.userId, user.id, user.employeeId].filter((v) => v != null).map(String));
  const myEmail = (user.email || '').trim().toLowerCase();
  const myName = (user.name || '').trim().toLowerCase();
  const pending = workflows.filter((w) => {
    if (w.userId != null && myIds.has(String(w.userId))) return true;
    if (myEmail && w.employeeEmail && w.employeeEmail.trim().toLowerCase() === myEmail) return true;
    if (myName && w.employeeName && w.employeeName.trim().toLowerCase() === myName) return true;
    return false;
  });

  const activeWorkflow = pending.find((w) => w.id === selectedWorkflowId) || pending[0] || null;
  const actionCount = pending.filter((w) => w.status === 'employee_pending').length;
  const myAvg = mine.length ? avg(mine.map(reviewAvg)) : 0;
  const myFlags = mine.reduce((n, r) => n + r.f.length, 0);
  const myProjects = projects.filter((p) => p.t.includes(user.userId));

  return (
    <Box sx={page.root}>
      <Box sx={profileStyles.hero}>
        <UserAvatar name={user.name} size={72} />
        <Box flex={1} minWidth={0}>
          <Typography variant="overline" color="primary.main">
            My performance profile
          </Typography>
          <Typography variant="h1">{user.name}</Typography>
          <Typography variant="body2" color="text.secondary">
            {user.title} · {user.track || 'Member'} track · {myProjects.length} active project
            {myProjects.length === 1 ? '' : 's'}
          </Typography>
        </Box>
        {mine.length > 0 && (
          <Pill tone={myAvg >= 4 ? 'success' : myAvg >= 3 ? 'info' : 'warning'} dot>
            {ratingLabel(myAvg)}
          </Pill>
        )}
      </Box>

      <Box sx={page.stack}>
        <Box sx={grid.kpis}>
          <StatCard
            label="Reviews received"
            value={mine.length}
            icon={MessageSquareText}
            tone="primary"
            footer="Continuous feedback"
          />
          <StatCard
            label="Overall rating"
            value={mine.length ? f1(myAvg) : '—'}
            scale="/ 5"
            icon={Star}
            tone="success"
            footer={mine.length ? ratingLabel(myAvg) : 'Awaiting first review'}
          />
          <StatCard
            label="Pending evaluations"
            value={actionCount}
            icon={ClipboardCheck}
            tone={actionCount ? 'warning' : 'info'}
            footer={actionCount ? 'Action needed from you' : 'All caught up'}
          />
          <StatCard
            label="Focus areas / flags"
            value={myFlags}
            icon={ShieldAlert}
            tone={myFlags ? 'warning' : 'success'}
            footer={myFlags ? 'Improvement identified' : 'No obstacles noted'}
          />
        </Box>

        {/* Redesigned Enterprise Two-Column Self-Evaluation Workspace */}
        {pending.length > 0 ? (
          <Box display="flex" flexDirection="column" gap={2}>
            {pending.length > 1 && (
              <Tabs
                value={activeWorkflow.id}
                onChange={(_e, id) => setSelectedWorkflowId(id)}
                variant="scrollable"
                allowScrollButtonsMobile
              >
                {pending.map((w) => (
                  <Tab key={w.id} value={w.id} label={`${w.projectName || 'Project'} · ${w.period || 'Review'}`} />
                ))}
              </Tabs>
            )}
            <SelfEvaluationWorkspace
              workflow={activeWorkflow}
              project={findProject(projects, activeWorkflow.projectId)}
              user={user}
              onSaveDraft={(id, payload) => updateWorkflow(id, payload)}
              onSubmitEvaluation={(id, payload) => updateWorkflow(id, { ...payload, status: 'manager_review' })}
            />
          </Box>
        ) : (
          <SectionCard
            title="Quarterly Self-Evaluation"
            subtitle="Complete your goal-by-goal self-evaluation when assigned by your manager."
            icon={ClipboardCheck}
            action={<Pill tone="neutral">None pending</Pill>}
          >
            <EmptyState
              icon={ClipboardCheck}
              title="No pending evaluations"
              description="When your manager sends a project review form for your evaluation, it will appear right here."
            />
          </SectionCard>
        )}
      </Box>
    </Box>
  );
}
