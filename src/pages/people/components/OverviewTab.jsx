import { useMemo, useState } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import InputAdornment from '@mui/material/InputAdornment';
import MenuItem from '@mui/material/MenuItem';
import Pagination from '@mui/material/Pagination';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import TableSortLabel from '@mui/material/TableSortLabel';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { ArrowRight, CheckCircle2, Clock, LifeBuoy, Search, Star, Trophy } from 'lucide-react';
import { EmptyState, Pill, UserAvatar } from '../../../components/common/index.jsx';
import { peopleSkills as peopleSkillStyles } from '../../../styles/peopleSkills.js';
import { PERFORMANCE_FILTER_OPTIONS, matchesInterval } from '../peopleHelpers.js';
import PerformanceChart from './PerformanceChart.jsx';

const PAGE_SIZE = 8;

export default function OverviewTab({
  rows,
  distribution,
  summaryFilter,
  onSummaryFilter,
  selectedInterval,
  onSelectInterval,
  onViewAllTop,
  onSelectEmployee,
}) {
  const [tableSearch, setTableSearch] = useState('');
  const [perfFilter, setPerfFilter] = useState('All');
  const [sortBy, setSortBy] = useState('avg');
  const [sortDir, setSortDir] = useState('desc');
  const [page, setPage] = useState(1);

  const counts = useMemo(() => {
    const top = rows.filter((r) => r.perf.group === 'Top Group').length;
    const meets = rows.filter((r) => r.perf.group === 'Meets Expectations').length;
    const below = rows.filter((r) => r.perf.group === 'Below Group').length;
    const unreviewed = rows.filter((r) => r.reviewCount === 0).length;
    return { top, meets, below, unreviewed };
  }, [rows]);

  const topFive = useMemo(
    () =>
      rows
        .filter((r) => r.reviewCount > 0)
        .sort((a, b) => b.rawAvg - a.rawAvg)
        .slice(0, 5),
    [rows],
  );

  const activeFilter = perfFilter !== 'All' ? perfFilter : summaryFilter;

  const filtered = useMemo(() => {
    const q = tableSearch.trim().toLowerCase();
    return rows
      .filter((r) => {
        if (q && !`${r.name} ${r.designation} ${r.department}`.toLowerCase().includes(q)) return false;
        if (selectedInterval && !matchesInterval(r, selectedInterval)) return false;
        if (activeFilter === 'Top Group') return r.perf.group === 'Top Group';
        if (activeFilter === 'Below Group') return r.perf.group === 'Below Group';
        if (activeFilter && activeFilter !== 'All') return r.perf.label === activeFilter;
        return true;
      })
      .sort((a, b) => {
        const mult = sortDir === 'asc' ? 1 : -1;
        if (sortBy === 'name') return a.name.localeCompare(b.name) * mult;
        if (sortBy === 'reviews') return (a.reviewCount - b.reviewCount) * mult;
        if (sortBy === 'performance') return a.perf.label.localeCompare(b.perf.label) * mult;
        return (a.rawAvg - b.rawAvg) * mult;
      });
  }, [rows, tableSearch, activeFilter, selectedInterval, sortBy, sortDir]);

  const pageCount = Math.ceil(filtered.length / PAGE_SIZE);
  const currentPage = Math.min(page, Math.max(1, pageCount));
  const paged = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  const toggleSort = (key) => {
    if (sortBy === key) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortBy(key);
      setSortDir(key === 'name' || key === 'performance' ? 'asc' : 'desc');
    }
    setPage(1);
  };

  const summaryCards = [
    { key: 'Top Group', label: 'Top Performers', range: '4.00–5.00', count: counts.top, tone: 'success', icon: Trophy },
    {
      key: 'Meets Expectations',
      label: 'Meets Expectations',
      range: '3.00–3.99',
      count: counts.meets,
      tone: 'primary',
      icon: CheckCircle2,
    },
    {
      key: 'Below Group',
      label: 'Below Expectations',
      range: 'Below 3.00',
      count: counts.below,
      tone: 'warning',
      icon: LifeBuoy,
    },
    {
      key: 'Not Reviewed',
      label: 'Not Reviewed',
      range: 'No reviews',
      count: counts.unreviewed,
      tone: 'neutral',
      icon: Clock,
    },
  ];

  const handleCardClick = (key) => {
    setPerfFilter('All');
    onSelectInterval(null);
    onSummaryFilter(summaryFilter === key ? 'All' : key);
    setPage(1);
  };

  return (
    <Box sx={peopleSkillStyles.root}>
      <Box sx={peopleSkillStyles.summaryGrid}>
        {summaryCards.map((card) => {
          const Icon = card.icon;
          const active = summaryFilter === card.key && perfFilter === 'All';
          return (
            <Box
              key={card.key}
              component="button"
              type="button"
              onClick={() => handleCardClick(card.key)}
              sx={peopleSkillStyles.summaryCard(card.tone, active)}
            >
              <Box sx={peopleSkillStyles.summaryCardTop}>
                <Box>
                  <Typography variant="subtitle2" color="text.secondary">
                    {card.label}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    {card.range}
                  </Typography>
                </Box>
                <Box sx={peopleSkillStyles.summaryIcon(card.tone)}>
                  <Icon size={20} />
                </Box>
              </Box>
              <Typography variant="kpi">{card.count}</Typography>
            </Box>
          );
        })}
      </Box>

      <Box sx={peopleSkillStyles.overviewSplit}>
        <Box sx={peopleSkillStyles.card}>
          <Box sx={peopleSkillStyles.cardHead}>
            <Typography variant="h3">Performance Distribution</Typography>
            {selectedInterval && (
              <Button size="small" variant="text" onClick={() => onSelectInterval(null)}>
                Clear interval
              </Button>
            )}
          </Box>
          <PerformanceChart
            distribution={distribution}
            selectedInterval={selectedInterval}
            onSelectInterval={(val) => {
              onSelectInterval(val);
              setPage(1);
            }}
          />
        </Box>

        <Box sx={peopleSkillStyles.card}>
          <Box sx={peopleSkillStyles.cardHead}>
            <Typography variant="h3">Top Performers</Typography>
            <Pill tone="success">{counts.top}</Pill>
          </Box>
          <Box sx={peopleSkillStyles.topList}>
            {topFive.length ? (
              topFive.map((item) => (
                <Box key={item.id} sx={peopleSkillStyles.topRow} onClick={() => onSelectEmployee(item)}>
                  <Box sx={peopleSkillStyles.memberRow}>
                    <UserAvatar name={item.name} size={36} />
                    <Box minWidth={0}>
                      <Typography variant="subtitle2" noWrap>
                        {item.name}
                      </Typography>
                      <Typography variant="caption" color="text.secondary" noWrap display="block">
                        {item.designation}
                      </Typography>
                    </Box>
                  </Box>
                  <Box sx={peopleSkillStyles.ratingInline}>
                    <Box sx={peopleSkillStyles.starColor}>
                      <Star size={14} fill="currentColor" />
                    </Box>
                    <Typography variant="subtitle2">{item.displayAvg}</Typography>
                  </Box>
                </Box>
              ))
            ) : (
              <EmptyState
                icon={Trophy}
                title="No rated employees"
                description="Complete reviews to populate top performers."
              />
            )}
          </Box>
          <Button variant="outlined" fullWidth endIcon={<ArrowRight size={15} />} onClick={onViewAllTop}>
            View All Top Performers
          </Button>
        </Box>
      </Box>

      <Box sx={peopleSkillStyles.card}>
        <Box sx={peopleSkillStyles.tableControls}>
          <Box>
            <Typography variant="h3">Employee Performance</Typography>
            <Typography variant="caption" color="text.secondary">
              {filtered.length} {filtered.length === 1 ? 'employee' : 'employees'}
            </Typography>
          </Box>
          <Box sx={peopleSkillStyles.tableFilters}>
            <TextField
              size="small"
              placeholder="Search employee..."
              value={tableSearch}
              onChange={(e) => {
                setTableSearch(e.target.value);
                setPage(1);
              }}
              sx={peopleSkillStyles.searchField}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Search size={15} />
                  </InputAdornment>
                ),
              }}
            />
            <TextField
              select
              size="small"
              label="Performance"
              value={perfFilter}
              onChange={(e) => {
                setPerfFilter(e.target.value);
                onSummaryFilter('All');
                setPage(1);
              }}
              sx={peopleSkillStyles.filterSelect}
            >
              {PERFORMANCE_FILTER_OPTIONS.map((opt) => (
                <MenuItem key={opt.value} value={opt.value}>
                  {opt.label}
                </MenuItem>
              ))}
            </TextField>
          </Box>
        </Box>

        {paged.length ? (
          <Box sx={peopleSkillStyles.tableScroll}>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>
                    <TableSortLabel
                      active={sortBy === 'name'}
                      direction={sortBy === 'name' ? sortDir : 'asc'}
                      onClick={() => toggleSort('name')}
                    >
                      Team Member
                    </TableSortLabel>
                  </TableCell>
                  <TableCell align="center">
                    <TableSortLabel
                      active={sortBy === 'reviews'}
                      direction={sortBy === 'reviews' ? sortDir : 'desc'}
                      onClick={() => toggleSort('reviews')}
                    >
                      Reviews
                    </TableSortLabel>
                  </TableCell>
                  <TableCell align="center">
                    <TableSortLabel
                      active={sortBy === 'avg'}
                      direction={sortBy === 'avg' ? sortDir : 'desc'}
                      onClick={() => toggleSort('avg')}
                    >
                      Average Rating
                    </TableSortLabel>
                  </TableCell>
                  <TableCell align="right">
                    <TableSortLabel
                      active={sortBy === 'performance'}
                      direction={sortBy === 'performance' ? sortDir : 'asc'}
                      onClick={() => toggleSort('performance')}
                    >
                      Performance
                    </TableSortLabel>
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {paged.map((row) => (
                  <TableRow key={row.id} hover>
                    <TableCell>
                      <Box sx={peopleSkillStyles.memberRow}>
                        <UserAvatar name={row.name} size={36} />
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
                    <TableCell align="center">
                      <Typography variant="body2">{row.reviewCount}</Typography>
                    </TableCell>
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
          <EmptyState icon={Search} title="No matching employees" description="Try adjusting your search or filter." />
        )}

        {pageCount > 1 && (
          <Box sx={peopleSkillStyles.paginationRow}>
            <Typography variant="caption" color="text.secondary">
              Page {currentPage} of {pageCount}
            </Typography>
            <Pagination
              count={pageCount}
              page={currentPage}
              onChange={(_, p) => setPage(p)}
              color="primary"
              size="small"
            />
          </Box>
        )}
      </Box>
    </Box>
  );
}
