import { useCallback, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import Box from '@mui/material/Box';
import Tab from '@mui/material/Tab';
import Tabs from '@mui/material/Tabs';
import { PageHeader } from '../../components/common/index.jsx';
import { useData } from '../../context/DataContext.jsx';
import { useReviewWorkflows } from '../../data/reviewWorkflow.js';
import CreateReviewForm from './CreateReviewForm.jsx';
import { RatingGuide, ReviewHistory, ReviewWorkflow } from './ReviewExtras.jsx';
import { page } from '../../styles/common.js';
import { feedback as feedbackStyles } from '../../styles/pages.js';

const TABS = [
  { value: 'create', label: 'Create review' },
  { value: 'progress', label: 'Progress reviews' },
  { value: 'history', label: 'Review history' },
  { value: 'guide', label: 'How ratings work' },
];

export default function Feedback() {
  const [params, setParams] = useSearchParams();
  const { history } = useData();
  const { items: workflows } = useReviewWorkflows();
  const [quote, setQuote] = useState('');
  const [editingWorkflow, setEditingWorkflow] = useState(null);
  const [workflowStep, setWorkflowStep] = useState(1);
  const tab = TABS.some((tabItem) => tabItem.value === params.get('tab')) ? params.get('tab') : 'create';

  const employee = Number(params.get('employee')) || null;
  const project = Number(params.get('project')) || null;
  const templateId = params.get('template') || null;
  const preset = useMemo(() => (employee ? { userId: employee, projectId: project } : null), [employee, project]);
  const clearQuote = useCallback(() => setQuote(''), []);
  const clearEditing = useCallback(() => setEditingWorkflow(null), []);

  const setTab = (value) => setParams(value === 'create' ? {} : { tab: value }, { replace: true });

  return (
    <Box sx={page.root}>
      <PageHeader eyebrow="People performance / project reviews" title="Employee Feedback" />

      <Tabs
        value={tab}
        onChange={(_event, nextTab) => setTab(nextTab)}
        variant="scrollable"
        allowScrollButtonsMobile
        sx={feedbackStyles.tabs}
      >
        {TABS.map((tabItem) => (
          <Tab
            key={tabItem.value}
            value={tabItem.value}
            label={
              tabItem.value === 'history'
                ? `${tabItem.label} (${history.length})`
                : tabItem.value === 'progress'
                  ? `${tabItem.label} (${workflows.length})`
                  : tabItem.label
            }
          />
        ))}
      </Tabs>

      {(tab === 'create' || tab === 'progress') && (
        <Box display="flex" flexDirection="column" gap={{ xs: 2, md: 2.5 }}>
          <ReviewWorkflow currentStep={workflowStep} showReminder={tab === 'progress'} />
          <CreateReviewForm
            mode={tab}
            preset={preset}
            templateId={templateId}
            injectedQuote={quote}
            editingWorkflow={editingWorkflow}
            onEditConsumed={clearEditing}
            onEditWorkflow={(item) => {
              setEditingWorkflow(item);
              setTab('create');
            }}
            onQuoteConsumed={clearQuote}
            onStageChange={setWorkflowStep}
            onSent={() => setTab('progress')}
            onSubmitted={() => {
              setWorkflowStep(1);
              setTab('history');
            }}
          />
        </Box>
      )}
      {tab === 'history' && <ReviewHistory history={history} onNewReview={() => setTab('create')} />}
      {tab === 'guide' && <RatingGuide />}
    </Box>
  );
}
