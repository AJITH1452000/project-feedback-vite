/**
 * Theme-token style maps for the ProFeed Executive Dashboard.
 * Every color, radius, font, shadow and transition references the centralized MUI theme.
 */
import { alpha, keyframes } from '@mui/material/styles';
import { motion, radius } from '../theme/tokens.js';

export const dashFadeUp = keyframes`
  0% { opacity: 0; transform: translateY(10px); }
  100% { opacity: 1; transform: translateY(0); }
`;

export const detailFadeIn = keyframes`
  0% { opacity: 0.2; transform: translateX(6px); }
  100% { opacity: 1; transform: translateX(0); }
`;

export const starPop = keyframes`
  0% { transform: scale(0.8); opacity: 0.4; }
  60% { transform: scale(1.15); }
  100% { transform: scale(1); opacity: 1; }
`;

export const execPage = {
  root: {
    display: 'flex',
    flexDirection: 'column',
    gap: { xs: 2, md: 2.5 },
    minWidth: 0,
    pb: 3,
    animation: `${dashFadeUp} 320ms ease both`,
    '@media (prefers-reduced-motion: reduce)': { animation: 'none' },
  },
};

export const welcomeStyles = {
  root: {
    display: 'flex',
    alignItems: { xs: 'flex-start', md: 'center' },
    justifyContent: 'space-between',
    flexDirection: { xs: 'column', md: 'row' },
    gap: 2,
    pt: 0.25,
  },
  left: {
    minWidth: 0,
    display: 'flex',
    flexDirection: 'column',
    gap: 0.4,
  },
  title: {
    color: 'text.primary',
    letterSpacing: '-0.025em',
    fontWeight: 800,
    fontSize: { xs: '1.45rem', sm: '1.65rem', lg: '1.8rem' },
    lineHeight: 1.2,
  },
  subtitle: {
    color: 'text.secondary',
    fontSize: { xs: '0.86rem', sm: '0.92rem' },
  },
  actions: {
    display: 'flex',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 1.25,
    width: { xs: '100%', md: 'auto' },
    justifyContent: { xs: 'flex-start', sm: 'space-between', md: 'flex-end' },
  },
  cycleSelect: {
    minWidth: 158,
    '& .MuiOutlinedInput-root': (theme) => ({
      borderRadius: `${radius.pill}px`,
      bgcolor: theme.palette.background.paper,
      fontSize: '0.84rem',
      fontWeight: 600,
      '& fieldset': { borderColor: theme.palette.surface.borderStrong },
      '&:hover fieldset': { borderColor: theme.palette.primary.light },
    }),
  },
  ctaBtn: (theme) => ({
    borderRadius: `${radius.pill}px`,
    px: 2.5,
    py: 1,
    minHeight: 40,
    textTransform: 'none',
    fontWeight: 600,
    color: theme.palette.common.white,
    background: theme.palette.brand.gradient,
    boxShadow: theme.palette.shadow.brand,
    whiteSpace: 'nowrap',
    transition: `transform ${motion.fast}, box-shadow ${motion.fast}, filter ${motion.fast}`,
    '&:hover': {
      background: theme.palette.brand.gradient,
      filter: 'brightness(1.05)',
      boxShadow: theme.palette.shadow.lg,
      transform: 'translateY(-1px)',
    },
    '@media (prefers-reduced-motion: reduce)': { transition: 'none' },
  }),
};

export const kpiGridStyles = {
  grid: {
    display: 'grid',
    gridTemplateColumns: {
      xs: '1fr',
      sm: 'repeat(2, minmax(0, 1fr))',
      lg: 'repeat(4, minmax(0, 1fr))',
    },
    gap: { xs: 1.5, md: 2 },
  },
  card: (tone) => (theme) => {
    const palette = theme.palette[tone] || theme.palette.primary;
    return {
      position: 'relative',
      overflow: 'hidden',
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'space-between',
      gap: 1.75,
      p: { xs: 2, sm: 2.25, xl: 2.5 },
      minHeight: 146,
      borderRadius: '18px',
      bgcolor: theme.palette.background.paper,
      border: `1px solid ${theme.palette.surface.border}`,
      boxShadow: theme.palette.shadow.sm,
      cursor: 'pointer',
      textAlign: 'left',
      width: '100%',
      font: 'inherit',
      color: 'inherit',
      appearance: 'none',
      transition: `transform ${motion.base}, box-shadow ${motion.base}, border-color ${motion.base}`,
      '&:hover': {
        transform: 'translateY(-3px)',
        boxShadow: theme.palette.shadow.md,
        borderColor: alpha(palette.main, 0.45),
        '& .kpi-arrow': {
          color: palette.main,
          transform: 'translate(2px, -2px)',
        },
      },
      '&:focus-visible': {
        outline: `2px solid ${palette.main}`,
        outlineOffset: 2,
      },
      '@media (prefers-reduced-motion: reduce)': { transition: 'none' },
    };
  },
  topRow: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 1,
    width: '100%',
    position: 'relative',
    zIndex: 1,
  },
  titleWrap: {
    display: 'flex',
    alignItems: 'center',
    gap: 1.25,
    minWidth: 0,
  },
  iconBox: (tone) => (theme) => {
    const palette = theme.palette[tone] || theme.palette.primary;
    return {
      width: 34,
      height: 34,
      borderRadius: `${radius.md - 2}px`,
      bgcolor: palette.soft,
      color: palette.main,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      flexShrink: 0,
    };
  },
  titleText: {
    fontWeight: 600,
    fontSize: '0.86rem',
    color: 'text.secondary',
    whiteSpace: 'nowrap',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
  },
  arrowIcon: {
    color: 'text.disabled',
    flexShrink: 0,
    transition: `transform ${motion.fast}, color ${motion.fast}`,
  },
  valueRow: {
    position: 'relative',
    zIndex: 1,
    display: 'flex',
    flexDirection: 'column',
    gap: 0.65,
  },
  value: {
    color: 'text.primary',
    letterSpacing: '-0.03em',
    fontWeight: 800,
    fontSize: { xs: '1.75rem', sm: '1.95rem', xl: '2.1rem' },
    lineHeight: 1.05,
    fontVariantNumeric: 'tabular-nums',
  },
  metaRow: {
    display: 'flex',
    alignItems: 'center',
    gap: 0.75,
    flexWrap: 'wrap',
    minHeight: 22,
  },
  overdueBadge: (theme) => ({
    display: 'inline-flex',
    alignItems: 'center',
    px: 1,
    py: 0.2,
    borderRadius: `${radius.pill}px`,
    bgcolor: theme.palette.warning.soft,
    color: theme.palette.mode === 'dark' ? theme.palette.warning.light : theme.palette.warning.dark,
    fontSize: '0.72rem',
    fontWeight: 700,
    lineHeight: 1.3,
  }),
  positiveBadge: (theme) => ({
    display: 'inline-flex',
    alignItems: 'center',
    px: 1,
    py: 0.2,
    borderRadius: `${radius.pill}px`,
    bgcolor: theme.palette.success.soft,
    color: theme.palette.mode === 'dark' ? theme.palette.success.light : theme.palette.success.dark,
    fontSize: '0.72rem',
    fontWeight: 700,
    lineHeight: 1.3,
  }),
  watermark: (tone) => (theme) => {
    const palette = theme.palette[tone] || theme.palette.primary;
    return {
      position: 'absolute',
      right: -10,
      bottom: -14,
      color: palette.main,
      opacity: theme.palette.mode === 'dark' ? 0.09 : 0.055,
      pointerEvents: 'none',
      lineHeight: 0,
    };
  },
};

export const overviewRowStyles = {
  split: {
    display: 'grid',
    gridTemplateColumns: { xs: '1fr', lg: 'minmax(0, 60fr) minmax(0, 40fr)' },
    gap: { xs: 2, md: 2.5 },
    alignItems: 'stretch',
  },
  card: (theme) => ({
    borderRadius: '20px',
    bgcolor: theme.palette.background.paper,
    border: `1px solid ${theme.palette.surface.border}`,
    boxShadow: theme.palette.shadow.sm,
    p: { xs: 2.25, sm: 2.75 },
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'space-between',
    gap: 2.25,
    minWidth: 0,
  }),
  cardHeader: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 1.25,
    flexWrap: 'wrap',
  },
  donutGrid: {
    display: 'grid',
    gridTemplateColumns: { xs: '1fr', sm: '220px minmax(0, 1fr)' },
    gap: { xs: 2.5, sm: 3.25 },
    alignItems: 'center',
    my: 'auto',
  },
  donutWrap: {
    position: 'relative',
    width: 220,
    height: 220,
    mx: 'auto',
    flexShrink: 0,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  donutCenter: {
    position: 'absolute',
    inset: 0,
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    textAlign: 'center',
    pointerEvents: 'none',
    px: 4,
  },
  donutTooltip: (theme) => ({
    position: 'absolute',
    bottom: -6,
    left: '50%',
    transform: 'translateX(-50%)',
    bgcolor: theme.palette.tooltip.bg,
    color: theme.palette.tooltip.text,
    px: 1.25,
    py: 0.4,
    borderRadius: `${radius.pill}px`,
    fontSize: '0.72rem',
    fontWeight: 600,
    whiteSpace: 'nowrap',
    boxShadow: theme.palette.shadow.md,
    pointerEvents: 'none',
    zIndex: 2,
  }),
  breakdown: {
    display: 'flex',
    flexDirection: 'column',
    gap: 1.85,
    minWidth: 0,
  },
  totalBlock: {
    display: 'flex',
    flexDirection: 'column',
    gap: 0.35,
  },
  totalValue: {
    fontWeight: 800,
    fontSize: { xs: '1.8rem', sm: '2.05rem' },
    lineHeight: 1.05,
    letterSpacing: '-0.03em',
    fontVariantNumeric: 'tabular-nums',
  },
  segmentedBar: (theme) => ({
    display: 'flex',
    height: 10,
    width: '100%',
    borderRadius: `${radius.pill}px`,
    overflow: 'hidden',
    bgcolor: theme.palette.surface.muted,
    gap: '3px',
  }),
  segment: (pct, tone) => (theme) => ({
    width: `${Math.max(0, pct)}%`,
    height: '100%',
    borderRadius: `${radius.pill}px`,
    background:
      tone === 'primary'
        ? theme.palette.brand.gradient
        : theme.palette[tone]?.main || theme.palette.primary.main,
    transition: `width 700ms cubic-bezier(0.22, 1, 0.36, 1)`,
    '@media (prefers-reduced-motion: reduce)': { transition: 'none' },
  }),
  legendList: {
    display: 'flex',
    flexDirection: 'column',
    gap: 1.25,
  },
  legendRow: (active) => (theme) => ({
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 1,
    px: 1.25,
    py: 0.75,
    mx: -1.25,
    borderRadius: `${radius.md}px`,
    bgcolor: active ? theme.palette.surface.hover : 'transparent',
    transition: `background ${motion.fast}`,
    cursor: 'default',
  }),
  legendLabel: {
    display: 'flex',
    alignItems: 'center',
    gap: 1,
    minWidth: 0,
  },
  dot: (tone) => (theme) => ({
    width: 10,
    height: 10,
    borderRadius: '50%',
    bgcolor: theme.palette[tone]?.main || theme.palette.primary.main,
    flexShrink: 0,
  }),
  insightStrip: (theme) => ({
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 1.5,
    flexWrap: 'wrap',
    px: 2,
    py: 1.25,
    borderRadius: `${radius.md + 2}px`,
    bgcolor: theme.palette.primary.soft,
    border: `1px solid ${alpha(theme.palette.primary.main, 0.16)}`,
  }),
  insightTextWrap: {
    display: 'flex',
    alignItems: 'center',
    gap: 1,
    minWidth: 0,
  },
};

export const attentionStyles = {
  tabs: (theme) => ({
    minHeight: 38,
    borderBottom: `1px solid ${theme.palette.surface.border}`,
    '& .MuiTab-root': {
      minHeight: 38,
      minWidth: 0,
      py: 0.75,
      px: 1.25,
      fontSize: '0.82rem',
      fontWeight: 600,
      textTransform: 'none',
    },
  }),
  list: {
    display: 'flex',
    flexDirection: 'column',
    gap: 1.1,
    flex: 1,
    justifyContent: 'flex-start',
  },
  row: (theme) => ({
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 1.25,
    p: 1.25,
    borderRadius: `${radius.md + 2}px`,
    border: `1px solid ${theme.palette.surface.border}`,
    bgcolor: theme.palette.surface.subtle,
    transition: `border-color ${motion.fast}, background ${motion.fast}, transform ${motion.fast}`,
    '&:hover': {
      borderColor: alpha(theme.palette.primary.main, 0.35),
      bgcolor: theme.palette.surface.hover,
    },
  }),
  rowLeft: {
    display: 'flex',
    alignItems: 'center',
    gap: 1.25,
    minWidth: 0,
    flex: 1,
  },
  rowMeta: {
    display: 'flex',
    alignItems: 'center',
    gap: 0.75,
    flexWrap: 'wrap',
    minWidth: 0,
  },
  reviewBtn: {
    borderRadius: `${radius.pill}px`,
    minHeight: 30,
    px: 1.5,
    fontSize: '0.76rem',
    fontWeight: 600,
    flexShrink: 0,
  },
  footer: (theme) => ({
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 1.25,
    flexWrap: 'wrap',
    pt: 1.25,
    borderTop: `1px solid ${theme.palette.surface.border}`,
  }),
};

export const workspacePanelStyles = {
  shell: (theme) => ({
    borderRadius: '20px',
    bgcolor: theme.palette.background.paper,
    border: `1px solid ${theme.palette.surface.border}`,
    boxShadow: theme.palette.shadow.sm,
    overflow: 'hidden',
    display: 'flex',
    flexDirection: 'column',
  }),
  header: (theme) => ({
    display: 'flex',
    alignItems: { xs: 'flex-start', xl: 'center' },
    justifyContent: 'space-between',
    flexDirection: { xs: 'column', xl: 'row' },
    gap: 1.75,
    p: { xs: 2, sm: 2.5 },
    borderBottom: `1px solid ${theme.palette.surface.border}`,
  }),
  headerLeft: {
    display: 'flex',
    alignItems: 'center',
    gap: 1.25,
    flexWrap: 'wrap',
  },
  headerControls: {
    display: 'flex',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 1.25,
    width: { xs: '100%', xl: 'auto' },
  },
  search: {
    minWidth: { xs: '100%', sm: 220 },
    '& .MuiOutlinedInput-root': (theme) => ({
      borderRadius: `${radius.pill}px`,
      bgcolor: theme.palette.surface.subtle,
      minHeight: 36,
      fontSize: '0.84rem',
    }),
  },
  split: {
    display: 'grid',
    gridTemplateColumns: { xs: '1fr', lg: 'minmax(0, 62fr) minmax(0, 38fr)' },
    alignItems: 'stretch',
  },
  tableSide: (theme) => ({
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'space-between',
    minWidth: 0,
    borderRight: { lg: `1px solid ${theme.palette.surface.border}` },
    borderBottom: { xs: `1px solid ${theme.palette.surface.border}`, lg: 'none' },
  }),
  tableRow: (selected) => (theme) => ({
    cursor: 'pointer',
    bgcolor: selected ? theme.palette.primary.soft : 'transparent',
    transition: `background ${motion.fast}`,
    '& td:first-of-type': {
      boxShadow: selected ? `inset 3px 0 0 ${theme.palette.primary.main}` : 'none',
    },
    '&:hover': {
      bgcolor: selected ? theme.palette.primary.soft : theme.palette.surface.hover,
    },
  }),
  projectIcon: (tone = 'primary') => (theme) => {
    const palette = theme.palette[tone] || theme.palette.primary;
    return {
      width: 34,
      height: 34,
      borderRadius: `${radius.md - 2}px`,
      bgcolor: palette.soft,
      color: palette.main,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      flexShrink: 0,
    };
  },
  avatarStack: {
    display: 'flex',
    alignItems: 'center',
    '& > *:not(:first-of-type)': {
      ml: -1,
    },
  },
  stackedAvatar: (theme) => ({
    borderRadius: '50%',
    border: `2px solid ${theme.palette.background.paper}`,
    display: 'flex',
  }),
  moreAvatar: (theme) => ({
    width: 28,
    height: 28,
    borderRadius: '50%',
    border: `2px solid ${theme.palette.background.paper}`,
    bgcolor: theme.palette.surface.muted,
    color: theme.palette.text.secondary,
    fontSize: '0.68rem',
    fontWeight: 700,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  }),
  segmentedMiniBar: (theme) => ({
    display: 'flex',
    height: 6,
    width: 96,
    borderRadius: `${radius.pill}px`,
    bgcolor: theme.palette.surface.muted,
    overflow: 'hidden',
    gap: '2px',
  }),
  progressFill: (pct, tone) => (theme) => ({
    height: '100%',
    width: `${Math.max(0, Math.min(100, pct))}%`,
    bgcolor: theme.palette[tone]?.main || theme.palette.primary.main,
    borderRadius: `${radius.pill}px`,
    transition: `width ${motion.slow}`,
  }),
  paginationRow: (theme) => ({
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 1,
    px: 2.25,
    py: 1.25,
    borderTop: `1px solid ${theme.palette.surface.border}`,
  }),
  detailSide: (theme) => ({
    p: { xs: 2.25, sm: 2.75 },
    display: 'flex',
    flexDirection: 'column',
    gap: 2,
    minWidth: 0,
    bgcolor: theme.palette.mode === 'dark' ? alpha(theme.palette.surface.subtle, 0.5) : alpha(theme.palette.surface.subtle, 0.65),
  }),
  detailAnimated: {
    display: 'flex',
    flexDirection: 'column',
    gap: 2,
    animation: `${detailFadeIn} 240ms ease both`,
    '@media (prefers-reduced-motion: reduce)': { animation: 'none' },
  },
  statStrip: {
    display: 'grid',
    gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
    gap: 1.15,
  },
  miniStat: (theme) => ({
    p: 1.25,
    borderRadius: `${radius.md}px`,
    bgcolor: theme.palette.background.paper,
    border: `1px solid ${theme.palette.surface.border}`,
    display: 'flex',
    flexDirection: 'column',
    gap: 0.25,
  }),
  gradientTrack: (theme) => ({
    height: 8,
    width: '100%',
    borderRadius: `${radius.pill}px`,
    bgcolor: theme.palette.surface.muted,
    overflow: 'hidden',
  }),
  gradientFill: (pct) => (theme) => ({
    height: '100%',
    width: `${Math.max(0, Math.min(100, pct))}%`,
    background: theme.palette.brand.gradient,
    borderRadius: `${radius.pill}px`,
    transition: `width ${motion.slow}`,
    '@media (prefers-reduced-motion: reduce)': { transition: 'none' },
  }),
  pendingRow: (theme) => ({
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 1,
    p: 1,
    borderRadius: `${radius.md}px`,
    bgcolor: theme.palette.background.paper,
    border: `1px solid ${theme.palette.surface.border}`,
  }),
};

export const recentStripStyles = {
  card: (theme) => ({
    borderRadius: '20px',
    bgcolor: theme.palette.background.paper,
    border: `1px solid ${theme.palette.surface.border}`,
    boxShadow: theme.palette.shadow.sm,
    p: { xs: 2.25, sm: 2.75 },
    display: 'flex',
    flexDirection: 'column',
    gap: 2,
  }),
  header: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 1,
    flexWrap: 'wrap',
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: { xs: '1fr', md: 'repeat(3, minmax(0, 1fr))' },
    gap: { xs: 2, md: 0 },
  },
  entry: (showDivider) => (theme) => ({
    display: 'flex',
    flexDirection: 'column',
    gap: 1.15,
    px: { md: 2.5 },
    py: { xs: 0.75, md: 0.25 },
    borderRight: { md: showDivider ? `1px solid ${theme.palette.surface.border}` : 'none' },
    borderBottom: {
      xs: showDivider ? `1px solid ${theme.palette.surface.border}` : 'none',
      md: 'none',
    },
    pb: { xs: showDivider ? 2 : 0, md: 0.25 },
    '&:first-of-type': { pl: { md: 0 } },
    '&:last-of-type': { pr: { md: 0 } },
    minWidth: 0,
  }),
  entryHead: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 1,
  },
  author: {
    display: 'flex',
    alignItems: 'center',
    gap: 1.25,
    minWidth: 0,
  },
  stars: (theme) => ({
    display: 'inline-flex',
    alignItems: 'center',
    gap: 0.25,
    color: theme.palette.star,
    flexShrink: 0,
    '& svg': {
      transition: `transform ${motion.fast}`,
      animation: `${starPop} 360ms ease both`,
    },
    '&:hover svg': {
      transform: 'scale(1.12)',
    },
    '@media (prefers-reduced-motion: reduce)': {
      '& svg': { animation: 'none', transition: 'none' },
    },
  }),
  comment: {
    color: 'text.secondary',
    display: '-webkit-box',
    WebkitLineClamp: 2,
    WebkitBoxOrient: 'vertical',
    overflow: 'hidden',
    lineHeight: 1.5,
  },
};
