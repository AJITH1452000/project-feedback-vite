import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Divider from '@mui/material/Divider';
import Drawer from '@mui/material/Drawer';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';
import { ClipboardList, ShieldCheck, Star, X } from 'lucide-react';
import { Pill, UserAvatar } from '../../../components/common/index.jsx';
import { findProject, formatDate, reviewAvg } from '../../../data/selectors.js';
import { peopleSkills as peopleSkillStyles } from '../../../styles/peopleSkills.js';

export default function EmployeeDrawer({ employee, projects, onClose, onStartPlan, onOpenHr }) {
  return (
    <Drawer
      anchor="right"
      open={Boolean(employee)}
      onClose={onClose}
      PaperProps={{ sx: peopleSkillStyles.drawerPaper }}
    >
      {employee && (
        <>
          <Box sx={peopleSkillStyles.drawerHeader}>
            <Box sx={peopleSkillStyles.memberRow}>
              <UserAvatar name={employee.name} size={46} />
              <Box minWidth={0}>
                <Typography variant="h4">{employee.name}</Typography>
                <Typography variant="body2" color="text.secondary">
                  {employee.designation} · {employee.department}
                </Typography>
              </Box>
            </Box>
            <IconButton size="small" onClick={onClose} aria-label="Close details drawer">
              <X size={18} />
            </IconButton>
          </Box>

          <Box sx={peopleSkillStyles.drawerSection}>
            <Box sx={peopleSkillStyles.cardHead}>
              <Box>
                <Typography variant="caption" color="text.secondary">
                  Average Rating
                </Typography>
                <Box sx={peopleSkillStyles.ratingInline} mt={0.25}>
                  <Box sx={peopleSkillStyles.starColor}>
                    <Star size={18} fill="currentColor" />
                  </Box>
                  <Typography variant="h3">{employee.displayAvg}</Typography>
                </Box>
              </Box>
              <Pill tone={employee.perf.tone} dot>
                {employee.perf.label}
              </Pill>
            </Box>
            <Box sx={peopleSkillStyles.chipRow}>
              <Pill tone="neutral">{employee.reviewCount} completed reviews</Pill>
              <Pill tone={employee.concerns > 0 ? 'warning' : 'success'}>
                {employee.concerns} reported {employee.concerns === 1 ? 'concern' : 'concerns'}
              </Pill>
            </Box>
          </Box>

          <Box sx={peopleSkillStyles.drawerSection}>
            <Typography variant="subtitle2">Assigned Projects ({employee.projects.length})</Typography>
            {employee.projects.length ? (
              <Box sx={peopleSkillStyles.chipRow}>
                {employee.projects.map((p) => (
                  <Pill key={p.id} tone="primary">
                    {p.n}
                  </Pill>
                ))}
              </Box>
            ) : (
              <Typography variant="body2" color="text.secondary">
                No active project assignments.
              </Typography>
            )}
          </Box>

          <Box sx={peopleSkillStyles.drawerSection}>
            <Typography variant="subtitle2">Completed Reviews ({employee.reviews.length})</Typography>
            {employee.reviews.length ? (
              employee.reviews.slice(0, 6).map((r) => (
                <Box key={r.id}>
                  <Box sx={peopleSkillStyles.cardHead}>
                    <Typography variant="subtitle2">{findProject(projects, r.p).n}</Typography>
                    <Box sx={peopleSkillStyles.ratingInline}>
                      <Box sx={peopleSkillStyles.starColor}>
                        <Star size={13} fill="currentColor" />
                      </Box>
                      <Typography variant="subtitle2">{reviewAvg(r).toFixed(1)}</Typography>
                    </Box>
                  </Box>
                  <Typography variant="caption" color="text.secondary" display="block">
                    {r.by} · {formatDate(r.d)}
                  </Typography>
                  {r.note && (
                    <Typography variant="body2" color="text.secondary" mt={0.5}>
                      {r.note}
                    </Typography>
                  )}
                  <Divider sx={{ mt: 1 }} />
                </Box>
              ))
            ) : (
              <Typography variant="body2" color="text.secondary">
                No completed reviews yet.
              </Typography>
            )}
          </Box>

          <Box sx={peopleSkillStyles.actionRow} mt="auto">
            <Button variant="outlined" startIcon={<ShieldCheck size={16} />} onClick={() => onOpenHr?.(employee)}>
              HR Review
            </Button>
            <Button variant="contained" startIcon={<ClipboardList size={16} />} onClick={() => onStartPlan?.(employee)}>
              Improvement Plan
            </Button>
          </Box>
        </>
      )}
    </Drawer>
  );
}
