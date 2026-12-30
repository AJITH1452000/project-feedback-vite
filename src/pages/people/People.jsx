import { useMemo, useState } from 'react';
import Box from '@mui/material/Box';
import InputAdornment from '@mui/material/InputAdornment';
import LinearProgress from '@mui/material/LinearProgress';
import MenuItem from '@mui/material/MenuItem';
import Tab from '@mui/material/Tab';
import Tabs from '@mui/material/Tabs';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { Search } from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import { useData } from '../../context/DataContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { REVIEW_PERIODS } from '../../data/constants.js';
import { peopleSkills as peopleSkillStyles } from '../../styles/peopleSkills.js';
import EmployeeDrawer from './components/EmployeeDrawer.jsx';
import OverviewTab from './components/OverviewTab.jsx';
import { BellCurveTab, StaffingRiskTab, TopPerformersTab } from './components/SecondaryTabs.jsx';
import { CaseHistoryTab, HrReviewTab, ImprovementPlansTab } from './components/WorkflowTabs.jsx';
import {
  CASE_STORAGE_KEY,
  HR_STORAGE_KEY,
  PIP_STORAGE_KEY,
  buildDistribution,
  buildEmployeeRows,
  deriveInitialTimeline,
  readJsonStorage,
  writeJsonStorage,
} from './peopleHelpers.js';

const TABS = [
  { key: 'overview', label: 'Overview' },
  { key: 'bell-curve', label: 'Bell Curve' },
  { key: 'top-performers', label: 'Top Performers' },
  { key: 'improvement-plans', label: 'Improvement Plans' },
  { key: 'hr-review', label: 'HR Review' },
  { key: 'case-history', label: 'Case History' },
  { key: 'staffing-risk', label: 'Staffing Risk' },
];

export default function People() {
  const { users, reviews, projects } = useData();
  const { user } = useAuth();
  const { notify } = useToast();

  const [tab, setTab] = useState('overview');
  const [period, setPeriod] = useState('All Periods');
  const [search, setSearch] = useState('');
  const [department, setDepartment] = useState('All');
  const [projectId, setProjectId] = useState('All');
  const [summaryFilter, setSummaryFilter] = useState('All');
  const [selectedInterval, setSelectedInterval] = useState(null);
  const [selectedEmployee, setSelectedEmployee] = useState(null);
  const [preselectedEmployee, setPreselectedEmployee] = useState(null);

  const [plans, setPlans] = useState(() => readJsonStorage(PIP_STORAGE_KEY, []));
  const [hrNotes, setHrNotes] = useState(() => readJsonStorage(HR_STORAGE_KEY, []));
  const [extraCases, setExtraCases] = useState(() => readJsonStorage(CASE_STORAGE_KEY, []));

  const allRows = useMemo(() => buildEmployeeRows(users, reviews, projects), [users, reviews, projects]);

  const departments = useMemo(
    () => Array.from(new Set(allRows.map((r) => r.department).filter(Boolean))).sort(),
    [allRows],
  );

  const filteredRows = useMemo(() => {
    const q = search.trim().toLowerCase();
    return allRows.filter((r) => {
      if (q && !`${r.name} ${r.designation} ${r.department}`.toLowerCase().includes(q)) return false;
      if (department !== 'All' && r.department !== department) return false;
      if (projectId !== 'All' && !r.projectIds.includes(Number(projectId))) return false;
      return true;
    });
  }, [allRows, search, department, projectId]);

  const distribution = useMemo(() => buildDistribution(filteredRows), [filteredRows]);

  const reviewedCount = useMemo(() => filteredRows.filter((r) => r.reviewCount > 0).length, [filteredRows]);
  const coveragePct = filteredRows.length ? Math.round((reviewedCount / filteredRows.length) * 100) : 0;

  const timelineEntries = useMemo(() => {
    const derived = deriveInitialTimeline(filteredRows, plans, hrNotes);
    return [...extraCases, ...derived].sort((a, b) => String(b.date).localeCompare(String(a.date)));
  }, [filteredRows, plans, hrNotes, extraCases]);

  const appendCase = (entry) => {
    setExtraCases((cur) => {
      const next = [entry, ...cur];
      writeJsonStorage(CASE_STORAGE_KEY, next);
      return next;
    });
  };

  const handleSavePlan = (plan) => {
    setPlans((cur) => {
      const next = [plan, ...cur];
      writeJsonStorage(PIP_STORAGE_KEY, next);
      return next;
    });
    appendCase({
      id: `case-${Date.now()}`,
      date: plan.startDate || new Date().toISOString().slice(0, 10),
      employeeName: plan.employeeName,
      category: `Improvement Plan · ${plan.status}`,
      tone: 'warning',
      summary: plan.goal,
      actor: plan.responsibleManager || user?.name || 'Manager',
    });
    notify(`Improvement plan saved for ${plan.employeeName}.`);
  };

  const handleAddProgressReview = (planId, review) => {
    const target = plans.find((p) => p.id === planId);
    setPlans((cur) => {
      const next = cur.map((p) =>
        p.id === planId
          ? {
              ...p,
              progressReviews: [review, ...(Array.isArray(p.progressReviews) ? p.progressReviews : [])],
              nextCheckInDate: review.nextCheckInDate || p.nextCheckInDate,
            }
          : p,
      );
      writeJsonStorage(PIP_STORAGE_KEY, next);
      return next;
    });
    if (target) {
      appendCase({
        id: `pr-case-${Date.now()}`,
        date: review.reviewDate,
        employeeName: target.employeeName,
        category: `Progress Review · ${review.progressStatus}`,
        tone:
          review.progressStatus === 'No Improvement'
            ? 'error'
            : review.progressStatus === 'Needs Support'
              ? 'warning'
              : 'success',
        summary: `${review.currentResult} — ${review.managerComments || review.progressSummary || ''}`,
        actor: review.reviewedBy,
      });
      notify(`Progress review saved for ${target.employeeName}.`);
    }
  };

  const handleUpdateStage = (planId, status) => {
    const target = plans.find((p) => p.id === planId);
    setPlans((cur) => {
      const next = cur.map((p) => (p.id === planId ? { ...p, status } : p));
      writeJsonStorage(PIP_STORAGE_KEY, next);
      return next;
    });
    if (target) {
      appendCase({
        id: `stage-${Date.now()}`,
        date: new Date().toISOString().slice(0, 10),
        employeeName: target.employeeName,
        category: `Stage · ${status}`,
        tone: status === 'Completed' ? 'success' : status === 'Employee Discussion' ? 'info' : 'primary',
        summary: `Plan moved from ${target.status} to ${status}.`,
        actor: user?.name || 'Manager',
      });
      notify(`${target.employeeName} moved to ${status}.`);
    }
  };

  const handleFinalizeOutcome = (planId, { decisionDate, outcome, finalSummary, decidedBy }) => {
    const target = plans.find((p) => p.id === planId);
    const isReopen = outcome === 'Extend Improvement Plan' || outcome === 'Additional Support';
    const isHr = outcome === 'Refer to HR';

    setPlans((cur) => {
      const next = cur.map((p) => {
        if (p.id !== planId) return p;
        if (isReopen) {
          return {
            ...p,
            status: 'Draft',
            outcome,
            finalSummary,
            decisionDate,
            decidedBy,
          };
        }
        return {
          ...p,
          status: isHr ? 'HR Review Pending' : 'Completed',
          hrReviewPending: isHr,
          outcome,
          finalSummary,
          decisionDate,
          decidedBy,
          finalizedAt: new Date().toISOString(),
        };
      });
      writeJsonStorage(PIP_STORAGE_KEY, next);
      return next;
    });

    if (target) {
      appendCase({
        id: `final-${Date.now()}`,
        date: decisionDate,
        employeeName: target.employeeName,
        category: `Final Outcome · ${outcome}`,
        tone: outcome === 'Goals Achieved' ? 'success' : isHr ? 'warning' : 'info',
        summary: finalSummary,
        actor: decidedBy,
      });
      if (isHr) {
        setPreselectedEmployee({ id: target.employeeId, name: target.employeeName });
        notify(`${target.employeeName} referred to HR Review.`, 'warning');
      } else if (isReopen) {
        notify(`${target.employeeName} returned to Step 6 (${outcome}).`);
      } else {
        notify(`Final outcome saved for ${target.employeeName}.`);
      }
    }
  };

  const handleUpdateOutcome = (planId, outcome) => {
    const target = plans.find((p) => p.id === planId);
    setPlans((cur) => {
      const next = cur.map((p) =>
        p.id === planId ? { ...p, outcome, status: outcome === 'Goals Achieved' ? 'Completed' : p.status } : p,
      );
      writeJsonStorage(PIP_STORAGE_KEY, next);
      return next;
    });
    if (target) {
      appendCase({
        id: `out-${Date.now()}`,
        date: new Date().toISOString().slice(0, 10),
        employeeName: target.employeeName,
        category: 'Plan Outcome',
        tone: outcome === 'Goals Achieved' ? 'success' : 'info',
        summary: `Outcome updated to ${outcome}.`,
        actor: user?.name || 'Manager',
      });
    }
    notify(`Outcome updated to ${outcome}.`);
  };

  const handleSaveHrNote = (note) => {
    setHrNotes((cur) => {
      const next = [note, ...cur];
      writeJsonStorage(HR_STORAGE_KEY, next);
      return next;
    });
    notify(`HR recommendation recorded for ${note.employeeName}.`);
  };

  const openPlanFor = (emp) => {
    setPreselectedEmployee(emp);
    setSelectedEmployee(null);
    setTab('improvement-plans');
  };

  const openHrFor = (emp) => {
    setPreselectedEmployee(emp);
    setSelectedEmployee(null);
    setTab('hr-review');
  };

  return (
    <Box sx={peopleSkillStyles.root}>
      <Box sx={peopleSkillStyles.headerCard}>
        <Box sx={peopleSkillStyles.headerTop}>
          <Typography variant="h2">Employee & Skills</Typography>
          <Box sx={peopleSkillStyles.coverageWrap}>
            <Box sx={peopleSkillStyles.coverageRow}>
              <Typography variant="caption" color="text.secondary">
                Review Coverage
              </Typography>
              <Typography variant="subtitle2">
                {reviewedCount} / {filteredRows.length} ({coveragePct}%)
              </Typography>
            </Box>
            <LinearProgress variant="determinate" value={coveragePct} sx={peopleSkillStyles.coverageBar} />
          </Box>
        </Box>

        <Box sx={peopleSkillStyles.filtersGrid}>
          <TextField
            size="small"
            placeholder="Search employee..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <Search size={16} />
                </InputAdornment>
              ),
            }}
          />
          <TextField
            select
            size="small"
            label="Review Period"
            value={period}
            onChange={(e) => setPeriod(e.target.value)}
          >
            <MenuItem value="All Periods">All Periods</MenuItem>
            {REVIEW_PERIODS.map((p) => (
              <MenuItem key={p} value={p}>
                {p}
              </MenuItem>
            ))}
          </TextField>
          <TextField
            select
            size="small"
            label="Department"
            value={department}
            onChange={(e) => setDepartment(e.target.value)}
          >
            <MenuItem value="All">All Departments</MenuItem>
            {departments.map((d) => (
              <MenuItem key={d} value={d}>
                {d}
              </MenuItem>
            ))}
          </TextField>
          <TextField
            select
            size="small"
            label="Project"
            value={projectId}
            onChange={(e) => setProjectId(e.target.value)}
          >
            <MenuItem value="All">All Projects</MenuItem>
            {projects.map((p) => (
              <MenuItem key={p.id} value={String(p.id)}>
                {p.n}
              </MenuItem>
            ))}
          </TextField>
        </Box>
      </Box>

      <Box sx={peopleSkillStyles.tabsBar}>
        <Tabs
          value={tab}
          onChange={(_, val) => setTab(val)}
          variant="scrollable"
          scrollButtons="auto"
          aria-label="People and Skills sections"
        >
          {TABS.map((t) => (
            <Tab key={t.key} value={t.key} label={t.label} sx={peopleSkillStyles.tab} />
          ))}
        </Tabs>
      </Box>

      {tab === 'overview' && (
        <OverviewTab
          rows={filteredRows}
          distribution={distribution}
          summaryFilter={summaryFilter}
          onSummaryFilter={setSummaryFilter}
          selectedInterval={selectedInterval}
          onSelectInterval={setSelectedInterval}
          onViewAllTop={() => setTab('top-performers')}
          onSelectEmployee={setSelectedEmployee}
        />
      )}

      {tab === 'bell-curve' && (
        <BellCurveTab
          rows={filteredRows}
          distribution={distribution}
          selectedInterval={selectedInterval}
          onSelectInterval={setSelectedInterval}
          onSelectEmployee={setSelectedEmployee}
        />
      )}

      {tab === 'top-performers' && <TopPerformersTab rows={filteredRows} onSelectEmployee={setSelectedEmployee} />}

      {tab === 'improvement-plans' && (
        <ImprovementPlansTab
          rows={allRows}
          plans={plans}
          preselectedEmployee={preselectedEmployee}
          currentUser={user}
          onSavePlan={handleSavePlan}
          onAddProgressReview={handleAddProgressReview}
          onFinalizeOutcome={handleFinalizeOutcome}
          onUpdateStage={handleUpdateStage}
          onUpdateOutcome={handleUpdateOutcome}
        />
      )}

      {tab === 'hr-review' && (
        <HrReviewTab
          rows={allRows}
          plans={plans}
          hrNotes={hrNotes}
          preselectedEmployee={preselectedEmployee}
          currentUser={user}
          onSaveHrNote={handleSaveHrNote}
        />
      )}

      {tab === 'case-history' && <CaseHistoryTab entries={timelineEntries} />}

      {tab === 'staffing-risk' && <StaffingRiskTab rows={filteredRows} onSelectEmployee={setSelectedEmployee} />}

      <EmployeeDrawer
        employee={selectedEmployee}
        projects={projects}
        onClose={() => setSelectedEmployee(null)}
        onStartPlan={openPlanFor}
        onOpenHr={openHrFor}
      />
    </Box>
  );
}
