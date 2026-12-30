import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import InputAdornment from '@mui/material/InputAdornment';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { ArrowRight, CheckCircle2, FileSpreadsheet, Search } from 'lucide-react';
import { FilterChips, PageHeader, Pill, SectionCard } from '../../components/common/index.jsx';
import ResponsiveTable from '../../components/common/ResponsiveTable.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { GOAL_TEMPLATES } from '../../data/goalTemplates.js';
import { page, text } from '../../styles/common.js';
import { projects as projectStyles } from '../../styles/pages.js';

export default function Templates() {
  const navigate = useNavigate();
  const { isManager } = useAuth();
  const [selectedId, setSelectedId] = useState(GOAL_TEMPLATES[0].id);
  const [query, setQuery] = useState('');

  const active = useMemo(() => GOAL_TEMPLATES.find((t) => t.id === selectedId) || GOAL_TEMPLATES[0], [selectedId]);

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return active.goals
      .map((g, i) => ({ id: `${active.id}-${i}`, index: i + 1, ...g }))
      .filter((g) => !q || `${g.goal} ${g.expectation} ${g.evidence}`.toLowerCase().includes(q));
  }, [active, query]);

  const totalWeightage = useMemo(() => active.goals.reduce((sum, g) => sum + g.weightage, 0), [active]);

  const columns = [
    {
      key: 'goal',
      label: 'Goal',
      primary: true,
      render: (r) => (
        <Box minWidth={180}>
          <Typography variant="subtitle2" sx={text.strong}>
            {r.index}. {r.goal}
          </Typography>
        </Box>
      ),
    },
    {
      key: 'expectation',
      label: 'Expectations for the quarter',
      render: (r) => (
        <Typography variant="body2" color="text.secondary">
          {r.expectation}
        </Typography>
      ),
    },
    {
      key: 'evidence',
      label: 'Evidence to review',
      render: (r) => (
        <Typography variant="body2" color="text.secondary">
          {r.evidence}
        </Typography>
      ),
    },
    {
      key: 'weightage',
      label: 'Weightage',
      align: 'right',
      render: (r) => <Pill tone="warning">{r.weightage}%</Pill>,
    },
  ];

  return (
    <Box sx={page.root}>
      <PageHeader
        eyebrow="Quarterly performance goals"
        title="Goal templates"
        description="Standard role-based quarterly goal templates totaling 100% weightage. Preview any role or load it directly into Project feedback."
        actions={
          isManager && (
            <Button
              variant="contained"
              endIcon={<ArrowRight size={16} />}
              onClick={() => navigate(`/feedback?template=${active.id}`)}
            >
              Use in Project feedback
            </Button>
          )
        }
      />

      <Box sx={projectStyles.toolbar}>
        <FilterChips
          label="Select role template"
          options={GOAL_TEMPLATES.map((t) => ({ value: t.id, label: t.role }))}
          value={selectedId}
          onChange={(id) => {
            setSelectedId(id);
            setQuery('');
          }}
        />
        <TextField
          size="small"
          placeholder="Search goal, expectation or evidence"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          sx={projectStyles.search}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <Search size={16} />
              </InputAdornment>
            ),
          }}
          inputProps={{ 'aria-label': 'Search template goals' }}
        />
      </Box>

      <SectionCard
        title={active.role}
        subtitle={`Quarterly performance goals · ${active.track} track · ${active.level} level`}
        icon={FileSpreadsheet}
        action={
          <Box display="flex" alignItems="center" gap={1} flexWrap="wrap">
            <Pill tone="info">{active.goals.length} goals</Pill>
            <Pill tone={totalWeightage === 100 ? 'success' : 'warning'} dot>
              Total weightage: {totalWeightage}%
            </Pill>
          </Box>
        }
        footer={
          <>
            <Typography variant="caption" color="text.secondary" display="inline-flex" alignItems="center" gap={0.75}>
              <CheckCircle2 size={14} /> Balanced template — total weightage equals {totalWeightage}%.
            </Typography>
            <Pill tone="primary">Total: {totalWeightage}%</Pill>
          </>
        }
      >
        <ResponsiveTable columns={columns} rows={rows} emptyText="No goals match your search." />
      </SectionCard>
    </Box>
  );
}
