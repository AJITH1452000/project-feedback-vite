import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Step from '@mui/material/Step';
import StepConnector, { stepConnectorClasses } from '@mui/material/StepConnector';
import StepLabel from '@mui/material/StepLabel';
import Stepper from '@mui/material/Stepper';
import Typography from '@mui/material/Typography';
import { styled } from '@mui/material/styles';
import { BellRing, Check, GitBranch, History, Plus } from 'lucide-react';
import { Pill, ScoreBadge, SectionCard, UserAvatar, toneForStatus } from '../../components/common/index.jsx';
import ResponsiveTable from '../../components/common/ResponsiveTable.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { RATING_PRINCIPLES } from '../../data/constants.js';
import { formatDate } from '../../data/selectors.js';
import { text } from '../../styles/common.js';
import { feedbackExtras as feedbackExtraStyles } from '../../styles/feedbackExtras.js';
import { feedback as feedbackStyles, people } from '../../styles/pages.js';

const STEPS = [
  { title: 'Manager fills review form', desc: 'Details, work examples and growth notes' },
  { title: 'Employee evaluation', desc: 'Employee adds comments, achievements and context' },
  { title: 'Start appraisal / Send back', desc: 'Review employee evaluation before rating' },
  { title: 'Performance rating & finalize', desc: 'Score the 4 areas, confirm discussion and save' },
];

const WorkflowConnector = styled(StepConnector)(({ theme }) => ({
  [`&.${stepConnectorClasses.alternativeLabel}`]: {
    top: 14,
    left: 'calc(-50% + 18px)',
    right: 'calc(50% + 18px)',
  },
  [`&.${stepConnectorClasses.active} .${stepConnectorClasses.line}`]: {
    background: theme.palette.brand.gradient,
  },
  [`&.${stepConnectorClasses.completed} .${stepConnectorClasses.line}`]: {
    background: theme.palette.brand.gradient,
  },
  [`& .${stepConnectorClasses.line}`]: {
    height: 3,
    border: 0,
    backgroundColor: theme.palette.surface.borderStrong,
    borderRadius: 999,
  },
}));

function WorkflowStepIcon({ active, completed, icon }) {
  return (
    <Box sx={feedbackExtraStyles.stepIcon(active, completed)}>
      {completed ? <Check size={14} /> : <Typography variant="caption">{icon}</Typography>}
    </Box>
  );
}

export function ReviewWorkflow({ currentStep = 1, showReminder = true }) {
  const { notify } = useToast();
  return (
    <Box sx={feedbackExtraStyles.workflowCard}>
      <Box sx={feedbackExtraStyles.workflowHead}>
        <Box sx={feedbackExtraStyles.workflowTitleRow}>
          <Box sx={feedbackExtraStyles.workflowIconBox}>
            <GitBranch size={16} />
          </Box>
          <Typography variant="subtitle1">Review workflow</Typography>
        </Box>
        {showReminder && (
          <Button
            size="small"
            variant="outlined"
            startIcon={<BellRing size={14} />}
            onClick={() => notify('Discussion reminder sent to the employee.')}
          >
            Send discussion reminder
          </Button>
        )}
      </Box>
      <Box sx={feedbackExtraStyles.workflowWrap}>
        <Stepper
          activeStep={Math.max(0, currentStep - 1)}
          alternativeLabel
          connector={<WorkflowConnector />}
          sx={feedbackExtraStyles.stepper}
        >
          {STEPS.map((step) => (
            <Step key={step.title}>
              <StepLabel StepIconComponent={WorkflowStepIcon}>
                <Typography variant="caption" color="text.primary">
                  {step.title}
                </Typography>
              </StepLabel>
            </Step>
          ))}
        </Stepper>
      </Box>
    </Box>
  );
}

export function ReviewHistory({ history, onNewReview }) {
  const columns = [
    {
      key: 'employee',
      label: 'Employee',
      primary: true,
      render: (record) => (
        <Box sx={people.memberCell}>
          <UserAvatar name={record.employee} size={32} />
          <Box minWidth={0}>
            <Typography variant="subtitle2" sx={text.ellipsis}>
              {record.employee}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              {record.role}
            </Typography>
          </Box>
        </Box>
      ),
    },
    { key: 'project', label: 'Project' },
    { key: 'period', label: 'Period' },
    { key: 'date', label: 'Date', render: (record) => formatDate(record.date) },
    {
      key: 'rating',
      label: 'Rating',
      render: (record) => (typeof record.rating === 'number' ? <ScoreBadge value={record.rating} /> : '—'),
    },
    {
      key: 'status',
      label: 'Status',
      render: (record) => (
        <Pill tone={toneForStatus(record.status)} dot>
          {record.status}
        </Pill>
      ),
    },
  ];
  return (
    <SectionCard
      title="Recent project reviews"
      subtitle={`${history.length} reviews in the audit trail`}
      icon={History}
      action={
        <Button variant="contained" startIcon={<Plus size={16} />} onClick={onNewReview}>
          New review
        </Button>
      }
    >
      <ResponsiveTable columns={columns} rows={history} emptyText="No reviews yet." />
    </SectionCard>
  );
}

export function RatingGuide() {
  return (
    <Box sx={feedbackExtraStyles.summaryStack}>
      <SectionCard
        title="Rating guide & review principles"
        subtitle="Use the same observable standards across employees and projects."
      >
        <Typography variant="body2" color="text.secondary">
          Rate each of the four dimensions on a 1–5 scale. The overall score is the average of the dimensions and is a
          discussion aid — the final outcome is always a human decision supported by concrete examples.
        </Typography>
      </SectionCard>
      {RATING_PRINCIPLES.map((principle) => (
        <Box key={principle.level} sx={feedbackStyles.principle(principle.level)}>
          <Box sx={feedbackStyles.principleLevel(principle.level)}>{principle.level}</Box>
          <Box>
            <Typography variant="h4">{principle.label}</Typography>
            <Typography variant="body2" color="text.secondary" mt={0.5}>
              {principle.desc}
            </Typography>
          </Box>
        </Box>
      ))}
    </Box>
  );
}
