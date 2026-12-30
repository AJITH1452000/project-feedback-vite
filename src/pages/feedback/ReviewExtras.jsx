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
import { feedback as s, people } from '../../styles/pages.js';

const STEPS = [
  { title: 'Manager fills review form', desc: 'Details, work examples and growth notes' },
  { title: 'Employee evaluation', desc: 'Employee adds comments, achievements and context' },
  { title: 'Manager accepts or rejects', desc: 'Review employee evaluation before rating' },
  { title: 'Performance rating & finalize', desc: 'Score the 4 areas, confirm discussion and save' },
];

const WorkflowConnector = styled(StepConnector)(({ theme }) => ({
  [`&.${stepConnectorClasses.alternativeLabel}`]: {
    top: 17,
    left: 'calc(-50% + 22px)',
    right: 'calc(50% + 22px)',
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
    <Box
      sx={(theme) => ({
        width: 34,
        height: 34,
        borderRadius: '50%',
        display: 'grid',
        placeItems: 'center',
        fontWeight: 700,
        fontSize: '0.82rem',
        transition: 'all 200ms ease',
        ...(completed || active
          ? {
            background: theme.palette.brand.gradient,
            color: theme.palette.primary.contrastText,
            boxShadow: active ? theme.palette.shadow.brand : 'none',
          }
          : {
            bgcolor: theme.palette.surface.muted,
            color: theme.palette.text.secondary,
            border: `1.5px solid ${theme.palette.surface.borderStrong}`,
          }),
      })}
    >
      {completed ? <Check size={16} /> : icon}
    </Box>
  );
}

export function ReviewWorkflow({ currentStep = 1 }) {
  const { notify } = useToast();
  return (
    <SectionCard
      title="Review workflow"
      subtitle="Keep feedback timely and auditable."
      icon={GitBranch}
      action={(
        <Button size="small" variant="outlined" startIcon={<BellRing size={15} />} onClick={() => notify('Discussion reminder sent to the employee.')}>
          Send discussion reminder
        </Button>
      )}
    >
      <Box sx={{ width: '100%', overflowX: 'auto', py: 0.5 }}>
        <Stepper
          activeStep={Math.max(0, currentStep - 1)}
          alternativeLabel
          connector={<WorkflowConnector />}
          sx={{ minWidth: 560 }}
        >
          {STEPS.map((step) => (
            <Step key={step.title}>
              <StepLabel StepIconComponent={WorkflowStepIcon}>
                <Typography variant="subtitle2" fontWeight={700} color="text.primary">
                  {step.title}
                </Typography>
                <Typography variant="caption" color="text.secondary" display="block" mt={0.25}>
                  {step.desc}
                </Typography>
              </StepLabel>
            </Step>
          ))}
        </Stepper>
      </Box>
    </SectionCard>
  );
}

export function ReviewHistory({ history, onNewReview }) {
  const columns = [
    { key: 'employee', label: 'Employee', primary: true, render: (h) => (
      <Box sx={people.memberCell}>
        <UserAvatar name={h.employee} size={32} />
        <Box minWidth={0}>
          <Typography variant="subtitle2" sx={text.ellipsis}>{h.employee}</Typography>
          <Typography variant="caption" color="text.secondary">{h.role}</Typography>
        </Box>
      </Box>
    ) },
    { key: 'project', label: 'Project' },
    { key: 'period', label: 'Period' },
    { key: 'date', label: 'Date', render: (h) => formatDate(h.date) },
    { key: 'rating', label: 'Rating', render: (h) => (typeof h.rating === 'number' ? <ScoreBadge value={h.rating} /> : '—') },
    { key: 'status', label: 'Status', render: (h) => <Pill tone={toneForStatus(h.status)} dot>{h.status}</Pill> },
  ];
  return (
    <SectionCard title="Recent project reviews" subtitle={`${history.length} reviews in the audit trail`} icon={History}
      action={<Button variant="contained" startIcon={<Plus size={16} />} onClick={onNewReview}>New review</Button>}>
      <ResponsiveTable columns={columns} rows={history} emptyText="No reviews yet." />
    </SectionCard>
  );
}

export function RatingGuide() {
  return (
    <Box display="flex" flexDirection="column" gap={1.5}>
      <SectionCard title="Rating guide & review principles" subtitle="Use the same observable standards across employees and projects.">
        <Typography variant="body2" color="text.secondary">
          Rate each of the four dimensions on a 1–5 scale. The overall score is the average of the dimensions and is a discussion aid — the final outcome is always a human decision supported by concrete examples.
        </Typography>
      </SectionCard>
      {RATING_PRINCIPLES.map((p) => (
        <Box key={p.level} sx={s.principle(p.level)}>
          <Box sx={s.principleLevel(p.level)}>{p.level}</Box>
          <Box>
            <Typography variant="h4">{p.label}</Typography>
            <Typography variant="body2" color="text.secondary" mt={0.5}>{p.desc}</Typography>
          </Box>
        </Box>
      ))}
    </Box>
  );
}
