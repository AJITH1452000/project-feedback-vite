import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import MenuItem from '@mui/material/MenuItem';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { PROJECT_DURATIONS, REVIEWERS, REVIEW_PERIODS } from '../../../data/constants.js';
import { form, grid } from '../../../styles/common.js';
import ReviewGoalsEditor from './ReviewGoalsEditor.jsx';

export default function ReviewDetailsFields({
  users,
  memberProjects,
  userId,
  projectId,
  duration,
  period,
  by,
  role,
  goals,
  totalWeightage,
  weightTone,
  triedSubmit,
  error,
  onUserChange,
  onProjectChange,
  onDurationChange,
  onPeriodChange,
  onReviewerChange,
  onRoleChange,
  onAddGoal,
  onUpdateGoal,
  onRemoveGoal,
}) {
  return (
    <Box sx={form.section}>
      <Box sx={grid.form2}>
        <TextField
          select
          label="Employee"
          value={userId}
          onChange={(event) => onUserChange(Number(event.target.value))}
          fullWidth
        >
          {users.map((member) => (
            <MenuItem key={member.id} value={member.id}>
              {member.n} — {member.t}
            </MenuItem>
          ))}
        </TextField>
        <TextField
          select
          label="Project"
          value={projectId}
          onChange={(event) => onProjectChange(Number(event.target.value))}
          fullWidth
          helperText={
            memberProjects.length ? `${memberProjects.length} assigned project(s)` : 'Not assigned to any project'
          }
        >
          {memberProjects.map((project) => (
            <MenuItem key={project.id} value={project.id}>
              {project.n} · {project.c}
            </MenuItem>
          ))}
        </TextField>
        <TextField
          select
          label="Project duration"
          value={duration}
          onChange={(event) => onDurationChange(event.target.value)}
          fullWidth
        >
          {PROJECT_DURATIONS.map((durationOption) => (
            <MenuItem key={durationOption} value={durationOption}>
              {durationOption}
            </MenuItem>
          ))}
        </TextField>
        <TextField
          select
          label="Review period"
          value={period}
          onChange={(event) => onPeriodChange(event.target.value)}
          fullWidth
        >
          {REVIEW_PERIODS.map((periodOption) => (
            <MenuItem key={periodOption} value={periodOption}>
              {periodOption}
            </MenuItem>
          ))}
        </TextField>
        <TextField
          select
          label="Reviewer"
          value={by}
          onChange={(event) => onReviewerChange(event.target.value)}
          fullWidth
        >
          {REVIEWERS.map((reviewer) => (
            <MenuItem key={reviewer} value={reviewer}>
              {reviewer}
            </MenuItem>
          ))}
        </TextField>
        <TextField
          label="Role on project"
          value={role}
          onChange={(event) => onRoleChange(event.target.value.slice(0, 80))}
          fullWidth
        />
      </Box>
      <Typography variant="caption" color="text.secondary">
        {duration === PROJECT_DURATIONS[0]
          ? 'Long-running project: quarterly reviews plus a final review at completion.'
          : 'Short engagement: a single closure review is usually enough.'}
      </Typography>
      <ReviewGoalsEditor
        goals={goals}
        totalWeightage={totalWeightage}
        weightTone={weightTone}
        triedSubmit={triedSubmit}
        onAddGoal={onAddGoal}
        onUpdateGoal={onUpdateGoal}
        onRemoveGoal={onRemoveGoal}
      />
      {error && <Alert severity="error">{error}</Alert>}
    </Box>
  );
}
