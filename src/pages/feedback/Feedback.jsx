import { useCallback, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import Box from '@mui/material/Box';
import Tab from '@mui/material/Tab';
import Tabs from '@mui/material/Tabs';
import Typography from '@mui/material/Typography';
import { Info } from 'lucide-react';
import { PageHeader } from '../../components/common/index.jsx';
import { useData } from '../../context/DataContext.jsx';
import CreateReviewForm from './CreateReviewForm.jsx';
import { RatingGuide, ReviewHistory, ReviewWorkflow } from './ReviewExtras.jsx';
import { page } from '../../styles/common.js';
import { feedback as s } from '../../styles/pages.js';

const TABS = [
  { value: 'create', label: 'Create review' },
  { value: 'history', label: 'Review history' },
  { value: 'guide', label: 'How ratings work' },
];

export default function Feedback() {
  const [params, setParams] = useSearchParams();
  const { history } = useData();
  const [quote, setQuote] = useState('');
  const [workflowStep, setWorkflowStep] = useState(1);
  const tab = TABS.some((t) => t.value === params.get('tab')) ? params.get('tab') : 'create';

  const employee = Number(params.get('employee')) || null;
  const project = Number(params.get('project')) || null;
  const templateId = params.get('template') || null;
  const preset = useMemo(() => (employee ? { userId: employee, projectId: project } : null), [employee, project]);
  const clearQuote = useCallback(() => setQuote(''), []);

  const setTab = (value) => setParams(value === 'create' ? {} : { tab: value }, { replace: true });

  return (
    <Box sx={page.root}>
      <PageHeader eyebrow="People performance / project reviews" title="Project feedback" description="Recognize contributions while the work is still fresh — with evidence, not just a score." />

      <Tabs value={tab} onChange={(_, v) => setTab(v)} variant="scrollable" allowScrollButtonsMobile sx={s.tabs}>
        {TABS.map((t) => <Tab key={t.value} value={t.value} label={t.value === 'history' ? `${t.label} (${history.length})` : t.label} />)}
      </Tabs>

      {tab === 'create' && (
        <Box display="flex" flexDirection="column" gap={{ xs: 2, md: 2.5 }}>
          <Box sx={[s.banner, { mb: 0 }]}>
            <Box sx={s.bannerIcon}><Info size={18} /></Box>
            <Box>
              <Typography variant="subtitle2">Review the evidence, not just the score.</Typography>
              <Typography variant="caption" color="text.secondary">
                Manager fills the form first → Employee submits their evaluation → Manager accepts or rejects → Performance rating unlocks.
              </Typography>
            </Box>
          </Box>
          <ReviewWorkflow currentStep={workflowStep} />
          <CreateReviewForm
            preset={preset}
            templateId={templateId}
            injectedQuote={quote}
            onQuoteConsumed={clearQuote}
            onStageChange={setWorkflowStep}
            onSubmitted={() => { setWorkflowStep(1); setTab('history'); }}
          />
        </Box>
      )}
      {tab === 'history' && <ReviewHistory history={history} onNewReview={() => setTab('create')} />}
      {tab === 'guide' && <RatingGuide />}
    </Box>
  );
}
