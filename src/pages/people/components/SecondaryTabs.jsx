import { useMemo } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Typography from '@mui/material/Typography';
import { ShieldCheck, Star, Trophy } from 'lucide-react';
import { EmptyState, Pill, UserAvatar } from '../../../components/common/index.jsx';
import { peopleSkills as peopleSkillStyles } from '../../../styles/peopleSkills.js';
import { matchesInterval } from '../peopleHelpers.js';
import PerformanceChart from './PerformanceChart.jsx';

export function BellCurveTab({ rows, distribution, selectedInterval, onSelectInterval, onSelectEmployee }) {
  const reviewedCount = useMemo(() => rows.filter((r) => r.reviewCount > 0).length, [rows]);
  const visible = useMemo(
    () =>
      selectedInterval
        ? rows.filter((r) => matchesInterval(r, selectedInterval)).sort((a, b) => b.rawAvg - a.rawAvg)
        : rows.filter((r) => r.reviewCount > 0).sort((a, b) => b.rawAvg - a.rawAvg),
    [rows, selectedInterval],
  );

  return (
    <Box sx={peopleSkillStyles.root}>
      <Box sx={peopleSkillStyles.card}>
        <Box sx={peopleSkillStyles.cardHead}>
          <Typography variant="h3">Performance Distribution Curve</Typography>
          <Pill tone="primary">{reviewedCount} reviewed</Pill>
        </Box>
        <PerformanceChart
          distribution={distribution}
          selectedInterval={selectedInterval}
          onSelectInterval={onSelectInterval}
        />
        <Box sx={peopleSkillStyles.intervalGrid}>
          {distribution.map((item) => (
            <Box
              key={item.key}
              component="button"
              type="button"
              onClick={() => onSelectInterval(selectedInterval === item.key ? null : item.key)}
              sx={peopleSkillStyles.intervalCard(item.tone, selectedInterval === item.key)}
            >
              <Typography variant="caption" color="text.secondary" display="block">
                {item.label}
              </Typography>
              <Typography variant="h4">{item.count}</Typography>
            </Box>
          ))}
        </Box>
      </Box>

      <Box sx={peopleSkillStyles.card}>
        <Box sx={peopleSkillStyles.cardHead}>
          <Typography variant="h3">
            {selectedInterval ? `Employees in ${selectedInterval}` : 'Reviewed Employees'} ({visible.length})
          </Typography>
          {selectedInterval && (
            <Button size="small" variant="outlined" onClick={() => onSelectInterval(null)}>
              Show all
            </Button>
          )}
        </Box>
        {visible.length ? (
          <Box sx={peopleSkillStyles.tableScroll}>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Team Member</TableCell>
                  <TableCell align="center">Reviews</TableCell>
                  <TableCell align="center">Average Rating</TableCell>
                  <TableCell align="right">Performance</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {visible.map((row) => (
                  <TableRow key={row.id} hover>
                    <TableCell>
                      <Box sx={peopleSkillStyles.memberRow}>
                        <UserAvatar name={row.name} size={34} />
                        <Box minWidth={0}>
                          <Box
                            component="button"
                            type="button"
                            onClick={() => onSelectEmployee(row)}
                            sx={peopleSkillStyles.clickableName}
                          >
                            <Typography variant="subtitle2">{row.name}</Typography>
                          </Box>
                          <Typography variant="caption" color="text.secondary" display="block">
                            {row.designation}
                          </Typography>
                        </Box>
                      </Box>
                    </TableCell>
                    <TableCell align="center">{row.reviewCount}</TableCell>
                    <TableCell align="center">
                      <Box sx={peopleSkillStyles.ratingInline}>
                        <Box sx={peopleSkillStyles.starColor}>
                          <Star size={14} fill="currentColor" />
                        </Box>
                        <Typography variant="subtitle2">{row.displayAvg}</Typography>
                      </Box>
                    </TableCell>
                    <TableCell align="right">
                      <Pill tone={row.perf.tone} dot>
                        {row.perf.label}
                      </Pill>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Box>
        ) : (
          <EmptyState icon={Trophy} title="No employees in this interval" description="Select another rating band." />
        )}
      </Box>
    </Box>
  );
}

export function TopPerformersTab({ rows, onSelectEmployee }) {
  const topRows = useMemo(
    () => rows.filter((r) => r.perf.group === 'Top Group').sort((a, b) => b.rawAvg - a.rawAvg),
    [rows],
  );

  return (
    <Box sx={peopleSkillStyles.card}>
      <Box sx={peopleSkillStyles.cardHead}>
        <Typography variant="h3">Top Performers (4.00–5.00)</Typography>
        <Pill tone="success">{topRows.length} employees</Pill>
      </Box>
      {topRows.length ? (
        <Box sx={peopleSkillStyles.topGrid}>
          {topRows.map((row) => (
            <Box key={row.id} sx={peopleSkillStyles.performerCard} onClick={() => onSelectEmployee(row)}>
              <Box sx={peopleSkillStyles.cardHead}>
                <Box sx={peopleSkillStyles.memberRow}>
                  <UserAvatar name={row.name} size={42} />
                  <Box minWidth={0}>
                    <Typography variant="subtitle2" noWrap>
                      {row.name}
                    </Typography>
                    <Typography variant="caption" color="text.secondary" noWrap display="block">
                      {row.designation}
                    </Typography>
                  </Box>
                </Box>
                <Box sx={peopleSkillStyles.ratingInline}>
                  <Box sx={peopleSkillStyles.starColor}>
                    <Star size={15} fill="currentColor" />
                  </Box>
                  <Typography variant="h4">{row.displayAvg}</Typography>
                </Box>
              </Box>
              <Box sx={peopleSkillStyles.chipRow}>
                <Pill tone={row.perf.tone} dot>
                  {row.perf.label}
                </Pill>
                <Pill tone="neutral">{row.reviewCount} reviews</Pill>
                <Pill tone="neutral">{row.projects.length} projects</Pill>
              </Box>
            </Box>
          ))}
        </Box>
      ) : (
        <EmptyState
          icon={Trophy}
          title="No top performers yet"
          description="Employees with average rating 4.00 or higher appear here."
        />
      )}
    </Box>
  );
}

export function StaffingRiskTab({ rows, onSelectEmployee }) {
  const sorted = useMemo(() => [...rows].sort((a, b) => b.concerns - a.concerns || a.rawAvg - b.rawAvg), [rows]);

  const statusTone = (status) => {
    if (status === 'Review Required') return 'warning';
    if (status === 'No Reported Concerns') return 'success';
    return 'neutral';
  };

  return (
    <Box sx={peopleSkillStyles.card}>
      <Box sx={peopleSkillStyles.cardHead}>
        <Typography variant="h3">Staffing Risk</Typography>
        <Pill tone="primary">{sorted.length} employees</Pill>
      </Box>
      {sorted.length ? (
        <Box sx={peopleSkillStyles.tableScroll}>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>Team Member</TableCell>
                <TableCell align="center">Projects</TableCell>
                <TableCell align="center">Average Rating</TableCell>
                <TableCell align="center">Reported Concerns</TableCell>
                <TableCell align="right">Staffing Status</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {sorted.map((row) => (
                <TableRow key={row.id} hover>
                  <TableCell>
                    <Box sx={peopleSkillStyles.memberRow}>
                      <UserAvatar name={row.name} size={34} />
                      <Box minWidth={0}>
                        <Box
                          component="button"
                          type="button"
                          onClick={() => onSelectEmployee(row)}
                          sx={peopleSkillStyles.clickableName}
                        >
                          <Typography variant="subtitle2">{row.name}</Typography>
                        </Box>
                        <Typography variant="caption" color="text.secondary" display="block">
                          {row.designation}
                        </Typography>
                      </Box>
                    </Box>
                  </TableCell>
                  <TableCell align="center">{row.projects.length}</TableCell>
                  <TableCell align="center">
                    {row.reviewCount ? (
                      <Box sx={peopleSkillStyles.ratingInline}>
                        <Box sx={peopleSkillStyles.starColor}>
                          <Star size={14} fill="currentColor" />
                        </Box>
                        <Typography variant="subtitle2">{row.displayAvg}</Typography>
                      </Box>
                    ) : (
                      <Typography variant="caption" color="text.secondary">
                        —
                      </Typography>
                    )}
                  </TableCell>
                  <TableCell align="center">
                    <Typography variant="body2" color={row.concerns > 0 ? 'warning.main' : 'text.secondary'}>
                      {row.concerns}
                    </Typography>
                  </TableCell>
                  <TableCell align="right">
                    <Pill tone={statusTone(row.staffingStatus)} dot>
                      {row.staffingStatus}
                    </Pill>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Box>
      ) : (
        <EmptyState
          icon={ShieldCheck}
          title="No employees found"
          description="Adjust filters to view staffing status."
        />
      )}
    </Box>
  );
}
