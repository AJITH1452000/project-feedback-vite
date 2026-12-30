/** Projects page styles (grid cards, compact table view, member roster). Theme references only. */
import { alpha } from '@mui/material/styles';

export const projects = {
  toolbar: (theme) => ({
    display: 'flex', flexDirection: { xs: 'column', md: 'row' }, gap: 1.5,
    alignItems: { xs: 'stretch', md: 'center' }, justifyContent: 'space-between',
    p: { xs: 1.5, sm: 2 }, mb: { xs: 2, md: 2.5 }, borderRadius: theme.tokens.radius.lg,
    bgcolor: theme.palette.background.paper, border: `1px solid ${theme.palette.surface.border}`,
  }),
  search: { width: { xs: '100%', md: 320 } },
  card: (theme) => ({
    bgcolor: theme.palette.background.paper,
    border: `1px solid ${theme.palette.surface.border}`,
    borderRadius: theme.tokens.radius.lg,
    p: { xs: 2, sm: 2.25 },
    display: 'flex', flexDirection: 'column', gap: 1.75,
    boxShadow: theme.palette.shadow.sm,
    transition: `all ${theme.tokens.motion.base}`,
    minWidth: 0, height: '100%', cursor: 'pointer',
    '&:hover': { transform: 'translateY(-2px)', boxShadow: theme.palette.shadow.md, borderColor: theme.palette.primary.light },
  }),
  cardHead: { display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 1.25 },
  cardChips: { display: 'flex', flexWrap: 'wrap', gap: 0.6, mt: 0.75 },
  clientTag: (theme) => ({
    display: 'inline-flex', alignItems: 'center', gap: 0.65, px: 1, py: 0.35,
    borderRadius: theme.tokens.radius.sm,
    bgcolor: alpha(theme.palette.primary.main, theme.palette.mode === 'dark' ? 0.16 : 0.08),
    border: `1px solid ${alpha(theme.palette.primary.main, 0.28)}`,
    color: theme.palette.primary.main, fontSize: '0.73rem', fontWeight: 600, maxWidth: '100%', alignSelf: 'flex-start',
  }),
  cardActions: { display: 'inline-flex', alignItems: 'center', gap: 0.25, flexShrink: 0, mt: -0.25, mr: -0.5 },
  cardStats: { display: 'flex', flexWrap: 'wrap', alignItems: 'center', columnGap: 1.5, rowGap: 0.5, mt: 0.75 },
  cardStatItem: (tone) => (theme) => ({
    display: 'inline-flex', alignItems: 'center', gap: 0.6, fontSize: '0.73rem', fontWeight: 500,
    color: tone === 'error' ? theme.palette.error.main : theme.palette.text.secondary,
    '&::before': {
      content: '""', width: 6, height: 6, borderRadius: '50%',
      bgcolor: tone && theme.palette[tone] ? theme.palette[tone].main : theme.palette.text.disabled,
    },
  }),
  cardFooter: (theme) => ({
    mt: 'auto', pt: 1.5, borderTop: `1px solid ${theme.palette.surface.border}`,
    display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1.5,
  }),
  cardLead: { display: 'flex', alignItems: 'center', gap: 1.25, minWidth: 0 },
  projectIcon: (index) => (theme) => {
    const color = theme.palette.avatar[index % theme.palette.avatar.length];
    return { width: 44, height: 44, borderRadius: theme.tokens.radius.md, display: 'grid', placeItems: 'center', flexShrink: 0, bgcolor: alpha(color, 0.14), color };
  },
  meta: { display: 'flex', flexWrap: 'wrap', gap: 1, color: 'text.secondary' },
  metaItem: (theme) => ({
    display: 'inline-flex', alignItems: 'center', gap: 0.75, px: 1, py: 0.5, borderRadius: theme.tokens.radius.sm,
    bgcolor: theme.palette.surface.subtle, border: `1px solid ${theme.palette.surface.border}`, fontSize: '0.74rem',
  }),
  progressHead: { display: 'flex', justifyContent: 'space-between', mb: 0.75 },
  progress: { height: 8 },
  rosterTitle: { color: 'text.secondary' },
  roster: { display: 'flex', flexDirection: 'column', gap: 1 },
  member: (theme) => ({
    display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 1, p: 1.25, borderRadius: theme.tokens.radius.md,
    border: `1px solid ${theme.palette.surface.border}`, bgcolor: theme.palette.surface.subtle, minWidth: 0,
  }),
  memberText: { flex: '1 1 180px', minWidth: 0 },
  memberActions: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 0.75, width: '100%', flexShrink: 0 },
  reviewBtn: { minHeight: 30, px: 1.25, fontSize: '0.74rem' },

  tableWrap: (theme) => ({
    bgcolor: theme.palette.background.paper, border: `1px solid ${theme.palette.surface.border}`,
    borderRadius: theme.tokens.radius.lg, boxShadow: theme.palette.shadow.sm, overflowX: 'auto',
  }),
  table: { minWidth: 820, borderCollapse: 'collapse' },
  headRow: (theme) => ({ bgcolor: theme.palette.surface.subtle, borderBottom: `1px solid ${theme.palette.surface.border}` }),
  headCell: (theme) => ({
    position: 'relative', py: 1.5, px: 2.25, color: theme.palette.text.secondary,
    fontSize: '0.78rem', fontWeight: 600, textTransform: 'none', letterSpacing: 0, whiteSpace: 'nowrap',
    borderBottom: `1px solid ${theme.palette.surface.border}`,
    '& + &::before': { content: '""', position: 'absolute', left: 0, top: '28%', bottom: '28%', width: '1px', bgcolor: theme.palette.surface.borderStrong },
  }),
  headInner: { display: 'inline-flex', alignItems: 'center', gap: 0.85 },
  bodyRow: (expanded) => (theme) => ({
    cursor: 'pointer', transition: `background-color ${theme.tokens.motion.fast}`,
    bgcolor: expanded ? theme.palette.surface.subtle : 'transparent',
    '&:hover': { bgcolor: theme.palette.surface.hover },
    '& > td': { borderBottom: expanded ? 'none' : `1px solid ${theme.palette.surface.border}` },
    '&:last-of-type > td': { borderBottom: 'none' },
  }),
  cell: { py: 2, px: 2.25, verticalAlign: 'middle' },
  projectCell: { display: 'flex', alignItems: 'center', gap: 1.5, minWidth: 220 },
  monogram: (index) => (theme) => {
    const color = theme.palette.avatar[index % theme.palette.avatar.length];
    return {
      width: 40, height: 40, borderRadius: theme.tokens.radius.md, display: 'grid', placeItems: 'center', flexShrink: 0,
      bgcolor: alpha(color, theme.palette.mode === 'dark' ? 0.18 : 0.12), color,
      fontFamily: theme.tokens.fonts.heading, fontWeight: 800, fontSize: '0.78rem', letterSpacing: '0.02em',
      border: `1px solid ${alpha(color, 0.22)}`,
    };
  },
  titleRow: { display: 'inline-flex', alignItems: 'center', gap: 0.75, maxWidth: '100%' },
  leadCell: { display: 'flex', alignItems: 'center', gap: 1.25, minWidth: 140 },
  avatarGroup: (theme) => ({
    justifyContent: 'flex-end', display: 'inline-flex',
    '& .MuiAvatar-root': { width: 32, height: 32, fontSize: '0.72rem', fontWeight: 700, border: `2px solid ${theme.palette.background.paper}`, ml: -1 },
    '& .MuiAvatar-root:last-of-type': { ml: 0 },
    '& .MuiAvatarGroup-avatar': { bgcolor: theme.palette.primary.soft, color: theme.palette.primary.main, fontFamily: theme.tokens.fonts.heading },
  }),
  progressWrap: { minWidth: 170, maxWidth: 240 },
  progressBar: (done) => (theme) => ({
    height: 6, borderRadius: theme.tokens.radius.pill, bgcolor: theme.palette.surface.muted,
    '& .MuiLinearProgress-bar': { borderRadius: theme.tokens.radius.pill, bgcolor: done ? theme.palette.success.main : theme.palette.primary.main },
  }),
  expandCell: (theme) => ({ py: 0, px: 2.25, bgcolor: theme.palette.surface.subtle, borderBottom: `1px solid ${theme.palette.surface.border}` }),
  expandInner: { py: 2, pl: { xs: 0, md: 6.5 }, pr: 1, display: 'flex', flexDirection: 'column', gap: 1.25 },
  expandRoster: { display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, minmax(0, 1fr))', xl: 'repeat(3, minmax(0, 1fr))' }, gap: 1.25 },
};
