import { useMemo, useState } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import InputAdornment from '@mui/material/InputAdornment';
import Pagination from '@mui/material/Pagination';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { Clock, Pencil, Search } from 'lucide-react';
import { EmptyState, FilterChips, Pill, SectionCard, UserAvatar } from '../../../components/common/index.jsx';
import { text } from '../../../styles/common.js';
import { feedbackExtras as feedbackExtraStyles } from '../../../styles/feedbackExtras.js';
import { people } from '../../../styles/pages.js';

const PAGE_SIZE = 10;

const STATUS_META = {
  employee_pending: { label: 'Awaiting employee', tone: 'info' },
  manager_review: { label: 'Ready for decision', tone: 'warning' },
  accepted: { label: 'Accepted · Ready to rate', tone: 'success' },
};

export default function ProgressReviewsList({ workflows, activeId, onOpen, onEdit, onStartAppraisal, onSendBack }) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [page, setPage] = useState(1);

  const counts = useMemo(
    () => ({
      pending: workflows.filter((workflow) => workflow.status === 'employee_pending').length,
      review: workflows.filter((workflow) => workflow.status === 'manager_review').length,
      accepted: workflows.filter((workflow) => workflow.status === 'accepted').length,
    }),
    [workflows],
  );

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    return workflows.filter((workflow) => {
      if (statusFilter !== 'All' && workflow.status !== statusFilter) return false;
      if (
        query &&
        !`${workflow.employeeName} ${workflow.projectName} ${workflow.client} ${workflow.period}`
          .toLowerCase()
          .includes(query)
      ) {
        return false;
      }
      return true;
    });
  }, [workflows, search, statusFilter]);

  const pageCount = Math.ceil(filtered.length / PAGE_SIZE);
  const currentPage = Math.min(page, Math.max(1, pageCount));
  const paged = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  return (
    <SectionCard
      title="In-progress reviews"
      subtitle="Track evaluations sent to employees, accept or reject responses, and complete final ratings."
      icon={Clock}
      action={<Pill tone="primary">{workflows.length} active</Pill>}
    >
      {workflows.length > 0 ? (
        <>
          <Box sx={feedbackExtraStyles.queueToolbar}>
            <TextField
              size="small"
              placeholder="Search employee or project..."
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                setPage(1);
              }}
              sx={feedbackExtraStyles.queueSearch}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Search size={15} />
                  </InputAdornment>
                ),
              }}
            />
            <FilterChips
              label="Filter by status"
              value={statusFilter}
              onChange={(val) => {
                setStatusFilter(val);
                setPage(1);
              }}
              options={[
                { value: 'All', label: `All (${workflows.length})` },
                { value: 'employee_pending', label: `Awaiting (${counts.pending})` },
                { value: 'manager_review', label: `Decision (${counts.review})` },
                { value: 'accepted', label: `Ready to rate (${counts.accepted})` },
              ]}
            />
          </Box>

          {paged.length > 0 ? (
            <Box sx={feedbackExtraStyles.queueTableWrap}>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>Employee</TableCell>
                    <TableCell>Project</TableCell>
                    <TableCell>Period</TableCell>
                    <TableCell>Status</TableCell>
                    <TableCell align="right">Action</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {paged.map((item) => {
                    const meta = STATUS_META[item.status] || STATUS_META.employee_pending;
                    const isSelected = activeId === item.id;
                    return (
                      <TableRow
                        key={item.id}
                        hover
                        sx={feedbackExtraStyles.queueRow(isSelected)}
                        onClick={() => onOpen(item)}
                      >
                        <TableCell>
                          <Box sx={people.memberCell}>
                            <UserAvatar name={item.employeeName} size={32} />
                            <Box minWidth={0}>
                              <Typography variant="subtitle2" sx={text.ellipsis}>
                                {item.employeeName}
                              </Typography>
                              {item.role && (
                                <Typography variant="caption" color="text.secondary" sx={text.ellipsis}>
                                  {item.role}
                                </Typography>
                              )}
                            </Box>
                          </Box>
                        </TableCell>
                        <TableCell>
                          <Typography variant="body2" sx={text.ellipsis}>
                            {item.projectName}
                          </Typography>
                          <Typography variant="caption" color="text.secondary" sx={text.ellipsis}>
                            {item.client}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Typography variant="body2">{item.period}</Typography>
                        </TableCell>
                        <TableCell>
                          <Pill tone={meta.tone} dot>
                            {meta.label}
                          </Pill>
                        </TableCell>
                        <TableCell align="right" onClick={(event) => event.stopPropagation()}>
                          {item.status === 'manager_review' && (
                            <Box sx={feedbackExtraStyles.queueActions} justifyContent="flex-end">
                              <Button
                                size="small"
                                variant="contained"
                                color="success"
                                onClick={() => onStartAppraisal(item)}
                              >
                                Start appraisal
                              </Button>
                              <Button size="small" variant="outlined" color="error" onClick={() => onSendBack(item)}>
                                Send back
                              </Button>
                            </Box>
                          )}
                          {item.status === 'employee_pending' && (
                            <Button
                              size="small"
                              variant="outlined"
                              startIcon={<Pencil size={14} />}
                              onClick={() => onEdit(item)}
                            >
                              Edit
                            </Button>
                          )}
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </Box>
          ) : (
            <EmptyState
              icon={Search}
              title="No matching reviews"
              description="Try adjusting your search or status filter."
            />
          )}

          {pageCount > 1 && (
            <Box sx={feedbackExtraStyles.queuePagination}>
              <Typography variant="caption" color="text.secondary">
                Showing {(currentPage - 1) * PAGE_SIZE + 1}–{Math.min(currentPage * PAGE_SIZE, filtered.length)} of{' '}
                {filtered.length}
              </Typography>
              <Pagination
                count={pageCount}
                page={currentPage}
                onChange={(_event, nextPage) => setPage(nextPage)}
                color="primary"
                size="small"
              />
            </Box>
          )}
        </>
      ) : (
        <EmptyState
          icon={Clock}
          title="No progress reviews yet"
          description="Send a review form from Create review to track it here."
        />
      )}
    </SectionCard>
  );
}
