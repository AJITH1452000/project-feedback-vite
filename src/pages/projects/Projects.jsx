import { Fragment, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import AvatarGroup from '@mui/material/AvatarGroup';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Collapse from '@mui/material/Collapse';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import IconButton from '@mui/material/IconButton';
import InputAdornment from '@mui/material/InputAdornment';
import LinearProgress from '@mui/material/LinearProgress';
import MenuItem from '@mui/material/MenuItem';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import TextField from '@mui/material/TextField';
import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import {
  Activity,
  Building2,
  ChevronDown,
  ChevronUp,
  Folder,
  FolderPlus,
  LayoutGrid,
  List,
  MoreHorizontal,
  Pencil,
  Search,
  Star,
  Tag,
  Trash2,
  User,
  UserPlus,
  Users,
} from 'lucide-react';
import ProjectDialog from '../../components/project/ProjectDialog.jsx';
import { useData } from '../../context/DataContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { useAddProjectMember, useRemoveProjectMember } from '../../hooks/queries/projects.js';
import {
  EmptyState,
  FilterChips,
  PageHeader,
  Pill,
  ScoreBadge,
  UserAvatar,
  toneForPriority,
} from '../../components/common/index.jsx';
import { findUser, formatDate, initials, projectStats } from '../../data/selectors.js';
import { grid, page, text } from '../../styles/common.js';
import { projects as projectStyles } from '../../styles/pages.js';

const PRIORITIES = ['All', 'High', 'Medium', 'Low'];

export default function Projects() {
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const { projects, users, reviews } = useData();
  const { notify } = useToast();
  const addMember = useAddProjectMember();
  const removeMember = useRemoveProjectMember();
  const [priority, setPriority] = useState('All');
  const [viewMode, setViewMode] = useState('grid'); // grid | list
  const [expandedId, setExpandedId] = useState(null);
  const [teamProjectId, setTeamProjectId] = useState(null);
  const [createOpen, setCreateOpen] = useState(params.get('new') === '1');
  const [editProject, setEditProject] = useState(null);
  const [memberProject, setMemberProject] = useState(null);
  const [selectedEmployeeId, setSelectedEmployeeId] = useState('');
  const [assignedRole, setAssignedRole] = useState('MEMBER');
  const [removeTarget, setRemoveTarget] = useState(null);
  const query = params.get('q') || '';
  const addingMember = addMember.isPending;
  const removingMember = removeMember.isPending;

  const availableEmployees = useMemo(() => {
    if (!memberProject) return [];
    const assigned = new Set(memberProject.t || []);
    return users.filter((u) => !assigned.has(u.id));
  }, [memberProject, users]);

  const openAddMember = (project) => {
    setMemberProject(project);
    setSelectedEmployeeId('');
    setAssignedRole('MEMBER');
  };

  async function submitAddMember(event) {
    event.preventDefault();
    if (!memberProject || !selectedEmployeeId) return;
    try {
      await addMember.mutateAsync({
        projectId: memberProject.id,
        employeeId: Number(selectedEmployeeId),
        assignedRole: assignedRole.trim() || 'MEMBER',
        startDate: memberProject.s || null,
        endDate: memberProject.e || null,
      });
      notify('Team member added.');
      setMemberProject(null);
    } catch (err) {
      notify(err.message || 'Could not add team member.', 'error');
    }
  }

  async function confirmRemoveMember() {
    if (!removeTarget) return;
    try {
      await removeMember.mutateAsync({
        projectId: removeTarget.project.id,
        employeeId: removeTarget.member.id,
      });
      notify(`${removeTarget.member.n} removed from ${removeTarget.project.n}.`);
      setRemoveTarget(null);
    } catch (err) {
      notify(err.message || 'Could not remove team member.', 'error');
    }
  }

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return projects
      .filter((p) => priority === 'All' || p.pr === priority)
      .filter(
        (p) =>
          !q ||
          `${p.n} ${p.c}`.toLowerCase().includes(q) ||
          p.t.some((id) => findUser(users, id).n.toLowerCase().includes(q)),
      );
  }, [projects, users, priority, query]);

  const setQuery = (value) => setParams(value ? { q: value } : {}, { replace: true });

  const teamProject = useMemo(
    () => (teamProjectId != null ? projects.find((p) => p.id === teamProjectId) || null : null),
    [projects, teamProjectId],
  );

  const toggleExpand = (id) => setExpandedId((cur) => (cur === id ? null : id));

  return (
    <Box sx={page.root}>
      <PageHeader
        eyebrow="Delivery portfolio"
        title="Projects & delivery teams"
        description="Staff allocations, timeline health and review coverage for every client engagement."
      />

      <Box sx={projectStyles.toolbar}>
        <FilterChips
          label="Filter by priority"
          options={PRIORITIES.map((p) => ({ value: p, label: p === 'All' ? `All (${projects.length})` : p }))}
          value={priority}
          onChange={setPriority}
        />
        <Box
          display="flex"
          alignItems="center"
          gap={1.5}
          sx={{ width: { xs: '100%', md: 'auto' }, flexWrap: { xs: 'wrap', sm: 'nowrap' } }}
        >
          <TextField
            size="small"
            placeholder="Search project, client or member"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            sx={[projectStyles.search, { flex: 1 }]}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <Search size={16} />
                </InputAdornment>
              ),
            }}
            inputProps={{ 'aria-label': 'Search projects' }}
          />
          <ToggleButtonGroup
            size="small"
            exclusive
            value={viewMode}
            onChange={(_e, next) => {
              if (next) setViewMode(next);
            }}
            aria-label="Projects view mode"
            sx={{ flexShrink: 0 }}
          >
            <Tooltip title="Grid view">
              <ToggleButton value="grid" aria-label="Grid view">
                <LayoutGrid size={16} />
              </ToggleButton>
            </Tooltip>
            <Tooltip title="List view">
              <ToggleButton value="list" aria-label="List view">
                <List size={16} />
              </ToggleButton>
            </Tooltip>
          </ToggleButtonGroup>
          <Button
            variant="contained"
            startIcon={<FolderPlus size={16} />}
            onClick={() => setCreateOpen(true)}
            sx={{ flexShrink: 0, whiteSpace: 'nowrap' }}
          >
            New project
          </Button>
        </Box>
      </Box>

      {filtered.length ? (
        viewMode === 'list' ? (
          <TableContainer sx={projectStyles.tableWrap}>
            <Table sx={projectStyles.table} aria-label="Projects table">
              <TableHead>
                <TableRow sx={projectStyles.headRow}>
                  <TableCell sx={projectStyles.headCell}>
                    <Box component="span" sx={projectStyles.headInner}>
                      <Folder size={15} /> Project
                    </Box>
                  </TableCell>
                  <TableCell sx={projectStyles.headCell}>
                    <Box component="span" sx={projectStyles.headInner}>
                      <Tag size={15} /> Client
                    </Box>
                  </TableCell>
                  <TableCell sx={projectStyles.headCell}>
                    <Box component="span" sx={projectStyles.headInner}>
                      <User size={15} /> Lead
                    </Box>
                  </TableCell>
                  <TableCell sx={projectStyles.headCell}>
                    <Box component="span" sx={projectStyles.headInner}>
                      <Users size={15} /> Members
                    </Box>
                  </TableCell>
                  <TableCell sx={projectStyles.headCell}>
                    <Box component="span" sx={projectStyles.headInner}>
                      <Activity size={15} /> Progress
                    </Box>
                  </TableCell>
                  <TableCell sx={projectStyles.headCell} align="right" width={124}>
                    Actions
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filtered.map((p, index) => {
                  const stats = projectStats(p, reviews);
                  const totalMembers = p.t.length;
                  const reviewedMembers = new Set(stats.reviews.map((r) => r.u)).size;
                  const pct = totalMembers ? Math.round((reviewedMembers / totalMembers) * 100) : 0;
                  const lead = totalMembers ? findUser(users, p.t[0]) : null;
                  const isExpanded = expandedId === p.id;
                  const hasAnyReviews = stats.count > 0;
                  const isComplete = totalMembers > 0 && reviewedMembers >= totalMembers;

                  return (
                    <Fragment key={p.id}>
                      <TableRow sx={projectStyles.bodyRow(isExpanded)} onClick={() => toggleExpand(p.id)}>
                        <TableCell sx={projectStyles.cell}>
                          <Box sx={projectStyles.projectCell}>
                            <Box sx={projectStyles.monogram(index)}>{initials(p.n)}</Box>
                            <Box minWidth={0}>
                              <Box sx={projectStyles.titleRow}>
                                <Typography variant="subtitle2" sx={text.ellipsis}>
                                  {p.n}
                                </Typography>
                                {stats.avg ? <ScoreBadge value={stats.avg} /> : null}
                              </Box>
                              <Typography variant="caption" color="text.secondary" display="block" sx={text.ellipsis}>
                                {formatDate(p.s)} → {formatDate(p.e)}
                              </Typography>
                            </Box>
                          </Box>
                        </TableCell>

                        <TableCell sx={projectStyles.cell}>
                          <Typography variant="subtitle2" sx={text.ellipsis}>
                            {p.c}
                          </Typography>
                          <Box mt={0.25} display="flex" alignItems="center" gap={0.75}>
                            <Pill tone={toneForPriority(p.pr)} dot>
                              {p.pr}
                            </Pill>
                          </Box>
                        </TableCell>

                        <TableCell sx={projectStyles.cell}>
                          {lead ? (
                            <Box sx={projectStyles.leadCell}>
                              <UserAvatar name={lead.n} size={32} />
                              <Typography variant="body2" sx={text.ellipsis}>
                                {lead.n}
                              </Typography>
                            </Box>
                          ) : (
                            <Typography variant="body2" color="text.secondary">
                              —
                            </Typography>
                          )}
                        </TableCell>

                        <TableCell sx={projectStyles.cell}>
                          {totalMembers ? (
                            <Tooltip title={p.t.map((id) => findUser(users, id).n).join(', ')}>
                              <Box display="inline-flex">
                                <AvatarGroup max={4} sx={projectStyles.avatarGroup}>
                                  {p.t.map((id) => {
                                    const member = findUser(users, id);
                                    return <UserAvatar key={id} name={member.n} size={32} />;
                                  })}
                                </AvatarGroup>
                              </Box>
                            </Tooltip>
                          ) : (
                            <Typography variant="body2" color="text.secondary">
                              No members
                            </Typography>
                          )}
                        </TableCell>

                        <TableCell sx={projectStyles.cell}>
                          <Box sx={projectStyles.progressWrap}>
                            {hasAnyReviews ? (
                              <>
                                <Box sx={projectStyles.progressHead}>
                                  <Typography variant="caption" color="text.secondary">
                                    {reviewedMembers} of {totalMembers} done
                                  </Typography>
                                  <Typography variant="subtitle2" color="text.primary">
                                    {pct}%
                                  </Typography>
                                </Box>
                                <LinearProgress
                                  variant="determinate"
                                  value={pct}
                                  sx={projectStyles.progressBar(isComplete)}
                                />
                              </>
                            ) : (
                              <Typography variant="body2" color="text.secondary">
                                No ratings yet
                              </Typography>
                            )}
                          </Box>
                        </TableCell>

                        <TableCell sx={projectStyles.cell} align="right" onClick={(e) => e.stopPropagation()}>
                          <Box display="inline-flex" alignItems="center" gap={0.5}>
                            <Tooltip title="Edit project">
                              <IconButton
                                size="small"
                                aria-label={`Edit ${p.n}`}
                                onClick={() => setEditProject(p)}
                              >
                                <Pencil size={15} />
                              </IconButton>
                            </Tooltip>
                            <Tooltip title="Add member">
                              <IconButton
                                size="small"
                                aria-label={`Add member to ${p.n}`}
                                onClick={() => openAddMember(p)}
                              >
                                <UserPlus size={16} />
                              </IconButton>
                            </Tooltip>
                            <Tooltip title={isExpanded ? 'Hide team' : 'View team'}>
                              <IconButton
                                size="small"
                                aria-label={isExpanded ? `Collapse ${p.n}` : `Expand ${p.n}`}
                                onClick={() => toggleExpand(p.id)}
                              >
                                {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                              </IconButton>
                            </Tooltip>
                          </Box>
                        </TableCell>
                      </TableRow>

                      <TableRow>
                        <TableCell colSpan={6} sx={{ p: 0, border: 'none' }}>
                          <Collapse in={isExpanded} timeout="auto" unmountOnExit>
                            <Box sx={projectStyles.expandCell}>
                              <Box sx={projectStyles.expandInner}>
                                <Box
                                  display="flex"
                                  alignItems="center"
                                  justifyContent="space-between"
                                  flexWrap="wrap"
                                  gap={1}
                                >
                                  <Typography variant="overline" color="text.secondary">
                                    Team ({p.t.length})
                                  </Typography>
                                  <Button
                                    size="small"
                                    variant="text"
                                    startIcon={<UserPlus size={14} />}
                                    onClick={() => openAddMember(p)}
                                    sx={{ minWidth: 0, textTransform: 'none', py: 0.25, px: 0.75 }}
                                  >
                                    Add member
                                  </Button>
                                </Box>
                                <Box sx={projectStyles.expandRoster}>
                                  {p.t.map((id) => {
                                    const member = findUser(users, id);
                                    const count = stats.reviews.filter((r) => r.u === id).length;
                                    return (
                                      <Box key={id} sx={projectStyles.member}>
                                        <UserAvatar name={member.n} size={30} />
                                        <Box sx={projectStyles.memberText}>
                                          <Typography variant="subtitle2" sx={text.ellipsis}>
                                            {member.n}
                                          </Typography>
                                          <Typography
                                            variant="caption"
                                            color="text.secondary"
                                            component="div"
                                            sx={text.ellipsis}
                                          >
                                            {member.t}
                                          </Typography>
                                        </Box>
                                        <Box sx={projectStyles.memberActions}>
                                          <Pill tone={count ? 'success' : 'warning'}>
                                            {count ? `${count} done` : 'Pending'}
                                          </Pill>
                                          <Box display="inline-flex" alignItems="center" gap={0.5}>
                                            <Button
                                              size="small"
                                              variant="outlined"
                                              sx={projectStyles.reviewBtn}
                                              startIcon={<Star size={14} />}
                                              onClick={() => navigate(`/feedback?employee=${id}&project=${p.id}`)}
                                            >
                                              Give feedback
                                            </Button>
                                            <Tooltip title="Remove member">
                                              <IconButton
                                                size="small"
                                                color="error"
                                                aria-label={`Remove ${member.n} from ${p.n}`}
                                                onClick={() => setRemoveTarget({ project: p, member })}
                                              >
                                                <Trash2 size={15} />
                                              </IconButton>
                                            </Tooltip>
                                          </Box>
                                        </Box>
                                      </Box>
                                    );
                                  })}
                                </Box>
                              </Box>
                            </Box>
                          </Collapse>
                        </TableCell>
                      </TableRow>
                    </Fragment>
                  );
                })}
              </TableBody>
            </Table>
          </TableContainer>
        ) : (
          <Box sx={grid.cards}>
            {filtered.map((p, index) => {
              const stats = projectStats(p, reviews);
              const totalMembers = p.t.length;
              const reviewedMembers = new Set(stats.reviews.map((r) => r.u)).size;
              const pendingMembers = Math.max(0, totalMembers - reviewedMembers);
              const pct = totalMembers ? Math.round((reviewedMembers / totalMembers) * 100) : 0;
              const lead = totalMembers ? findUser(users, p.t[0]) : null;
              const hasAnyReviews = stats.count > 0;
              const isComplete = totalMembers > 0 && reviewedMembers >= totalMembers;

              return (
                <Box key={p.id} component="article" sx={projectStyles.card} onClick={() => setTeamProjectId(p.id)}>
                  <Box sx={projectStyles.cardHead}>
                    <Box display="flex" alignItems="center" gap={1.5} minWidth={0} flex={1}>
                      <Box sx={projectStyles.monogram(index)}>{initials(p.n)}</Box>
                      <Box minWidth={0} flex={1}>
                        <Typography variant="h4" sx={text.ellipsis}>
                          {p.n}
                        </Typography>
                        {stats.avg ? (
                          <Box sx={projectStyles.cardChips}>
                            <ScoreBadge value={stats.avg} />
                          </Box>
                        ) : null}
                      </Box>
                    </Box>
                    <Box sx={projectStyles.cardActions} onClick={(e) => e.stopPropagation()}>
                      <Tooltip title="Edit project">
                        <IconButton size="small" aria-label={`Edit ${p.n}`} onClick={() => setEditProject(p)}>
                          <Pencil size={15} />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Add member">
                        <IconButton size="small" aria-label={`Add member to ${p.n}`} onClick={() => openAddMember(p)}>
                          <UserPlus size={16} />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Team & feedback">
                        <IconButton
                          size="small"
                          aria-label={`View team for ${p.n}`}
                          onClick={() => setTeamProjectId(p.id)}
                        >
                          <MoreHorizontal size={16} />
                        </IconButton>
                      </Tooltip>
                    </Box>
                  </Box>

                  <Box sx={projectStyles.clientTag}>
                    <Building2 size={13} />
                    <Typography variant="caption" color="text.secondary" component="span">
                      Client:
                    </Typography>
                    <Typography variant="subtitle2" color="primary.main" sx={text.ellipsis} component="span">
                      {p.c}
                    </Typography>
                  </Box>

                  <Typography variant="caption" color="text.secondary" sx={text.ellipsis}>
                    {formatDate(p.s)} → {formatDate(p.e)}
                  </Typography>

                  <Box>
                    <Box sx={projectStyles.progressHead}>
                      <Typography variant="caption" color="text.secondary">
                        Progress
                      </Typography>
                      <Typography variant="subtitle2" color={hasAnyReviews ? 'text.primary' : 'text.secondary'}>
                        {hasAnyReviews ? `${pct}%` : '—'}
                      </Typography>
                    </Box>
                    <LinearProgress
                      variant="determinate"
                      value={hasAnyReviews ? pct : 0}
                      sx={projectStyles.progressBar(isComplete)}
                    />
                    {totalMembers ? (
                      <Box sx={projectStyles.cardStats}>
                        <Box component="span" sx={projectStyles.cardStatItem(reviewedMembers ? 'success' : 'neutral')}>
                          {reviewedMembers} done
                        </Box>
                        <Box component="span" sx={projectStyles.cardStatItem(pendingMembers ? 'warning' : 'neutral')}>
                          {pendingMembers} pending
                        </Box>
                        {stats.flags > 0 && (
                          <Box component="span" sx={projectStyles.cardStatItem('error')}>
                            {stats.flags} flagged
                          </Box>
                        )}
                      </Box>
                    ) : (
                      <Typography variant="caption" color="text.secondary" display="block" mt={0.75}>
                        No members yet
                      </Typography>
                    )}
                  </Box>

                  <Box sx={projectStyles.cardFooter}>
                    {lead ? (
                      <Box sx={projectStyles.cardLead}>
                        <UserAvatar name={lead.n} size={32} />
                        <Box minWidth={0}>
                          <Typography variant="subtitle2" sx={text.ellipsis}>
                            {lead.n}
                          </Typography>
                          <Typography variant="caption" color="text.secondary" lineHeight={1.2} display="block">
                            Lead
                          </Typography>
                        </Box>
                      </Box>
                    ) : (
                      <Typography variant="caption" color="text.secondary">
                        No lead assigned
                      </Typography>
                    )}
                    {totalMembers ? (
                      <Tooltip title={p.t.map((id) => findUser(users, id).n).join(', ')}>
                        <Box display="inline-flex" flexShrink={0}>
                          <AvatarGroup max={4} sx={projectStyles.avatarGroup}>
                            {p.t.map((id) => {
                              const member = findUser(users, id);
                              return <UserAvatar key={id} name={member.n} size={32} />;
                            })}
                          </AvatarGroup>
                        </Box>
                      </Tooltip>
                    ) : null}
                  </Box>
                </Box>
              );
            })}
          </Box>
        )
      ) : (
        <EmptyState
          title="No projects match"
          description="Try another priority, clear your search, or create a new project."
        />
      )}

      <ProjectDialog
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        onCreated={() => {
          setPriority('All');
          setQuery('');
        }}
      />

      <ProjectDialog
        open={Boolean(editProject)}
        project={editProject}
        onClose={() => setEditProject(null)}
      />

      <Dialog open={Boolean(teamProject)} onClose={() => setTeamProjectId(null)} fullWidth maxWidth="sm">
        {teamProject &&
          (() => {
            const stats = projectStats(teamProject, reviews);
            return (
              <>
                <DialogTitle sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1.5 }}>
                  <Box minWidth={0}>
                    <Typography variant="h4" sx={text.ellipsis}>
                      {teamProject.n} · Team ({teamProject.t.length})
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {teamProject.c} · {formatDate(teamProject.s)} → {formatDate(teamProject.e)}
                    </Typography>
                  </Box>
                  <Box display="flex" alignItems="center" gap={1} flexShrink={0}>
                    <Button
                      size="small"
                      variant="outlined"
                      startIcon={<Pencil size={14} />}
                      onClick={() => setEditProject(teamProject)}
                      sx={{ flexShrink: 0, textTransform: 'none' }}
                    >
                      Edit
                    </Button>
                    <Button
                      size="small"
                      variant="outlined"
                      startIcon={<UserPlus size={14} />}
                      onClick={() => openAddMember(teamProject)}
                      sx={{ flexShrink: 0, textTransform: 'none' }}
                    >
                      Add member
                    </Button>
                  </Box>
                </DialogTitle>
                <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 1.25 }}>
                  {teamProject.t.length ? (
                    teamProject.t.map((id) => {
                      const member = findUser(users, id);
                      const count = stats.reviews.filter((r) => r.u === id).length;
                      return (
                        <Box key={id} sx={projectStyles.member}>
                          <UserAvatar name={member.n} size={32} />
                          <Box sx={projectStyles.memberText}>
                            <Typography variant="subtitle2" sx={text.ellipsis}>
                              {member.n}
                            </Typography>
                            <Typography variant="caption" color="text.secondary" component="div" sx={text.ellipsis}>
                              {member.t}
                            </Typography>
                          </Box>
                          <Box sx={projectStyles.memberActions}>
                            <Pill tone={count ? 'success' : 'warning'}>{count ? `${count} done` : 'Pending'}</Pill>
                            <Box display="inline-flex" alignItems="center" gap={0.5}>
                              <Button
                                size="small"
                                variant="outlined"
                                sx={projectStyles.reviewBtn}
                                startIcon={<Star size={14} />}
                                onClick={() => {
                                  setTeamProjectId(null);
                                  navigate(`/feedback?employee=${id}&project=${teamProject.id}`);
                                }}
                              >
                                Give feedback
                              </Button>
                              <Tooltip title="Remove member">
                                <IconButton
                                  size="small"
                                  color="error"
                                  aria-label={`Remove ${member.n} from ${teamProject.n}`}
                                  onClick={() => setRemoveTarget({ project: teamProject, member })}
                                >
                                  <Trash2 size={15} />
                                </IconButton>
                              </Tooltip>
                            </Box>
                          </Box>
                        </Box>
                      );
                    })
                  ) : (
                    <Typography variant="body2" color="text.secondary" py={2} textAlign="center">
                      No team members assigned yet.
                    </Typography>
                  )}
                </DialogContent>
                <DialogActions sx={{ px: 3, pb: 2.5 }}>
                  <Button onClick={() => setTeamProjectId(null)}>Close</Button>
                </DialogActions>
              </>
            );
          })()}
      </Dialog>

      <Dialog
        open={Boolean(memberProject)}
        onClose={addingMember ? undefined : () => setMemberProject(null)}
        fullWidth
        maxWidth="xs"
      >
        <Box component="form" onSubmit={submitAddMember}>
          <DialogTitle>Add team member · {memberProject?.n}</DialogTitle>
          <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 1 }}>
            <TextField
              select
              label="Team member"
              required
              fullWidth
              value={selectedEmployeeId}
              onChange={(e) => setSelectedEmployeeId(e.target.value)}
            >
              {availableEmployees.length ? (
                availableEmployees.map((u) => (
                  <MenuItem key={u.id} value={u.id}>
                    {u.n} · {u.t}
                  </MenuItem>
                ))
              ) : (
                <MenuItem disabled value="">
                  All users are already assigned
                </MenuItem>
              )}
            </TextField>
            <TextField
              label="Assigned role"
              fullWidth
              value={assignedRole}
              onChange={(e) => setAssignedRole(e.target.value)}
              placeholder="MEMBER"
            />
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 2.5 }}>
            <Button onClick={() => setMemberProject(null)} disabled={addingMember}>
              Cancel
            </Button>
            <Button type="submit" variant="contained" disabled={addingMember || !selectedEmployeeId}>
              {addingMember ? 'Adding…' : 'Add member'}
            </Button>
          </DialogActions>
        </Box>
      </Dialog>

      <Dialog
        open={Boolean(removeTarget)}
        onClose={removingMember ? undefined : () => setRemoveTarget(null)}
        fullWidth
        maxWidth="xs"
      >
        <DialogTitle>Remove team member?</DialogTitle>
        <DialogContent>
          <Typography variant="body2" color="text.secondary">
            Remove <strong>{removeTarget?.member?.n}</strong> from <strong>{removeTarget?.project?.n}</strong>?
          </Typography>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2.5 }}>
          <Button onClick={() => setRemoveTarget(null)} disabled={removingMember}>
            Cancel
          </Button>
          <Button variant="contained" color="error" onClick={confirmRemoveMember} disabled={removingMember}>
            {removingMember ? 'Removing…' : 'Remove'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
