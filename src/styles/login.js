/** Unified centered login screen styles. Theme references only. */
import { alpha, keyframes } from '@mui/material/styles';

const drift = keyframes`
  0%, 100% { transform: translate3d(0, 0, 0) scale(1); }
  50% { transform: translate3d(0, -18px, 0) scale(1.04); }
`;

export const login = {
  root: (theme) => ({
    position: 'relative',
    minHeight: '100dvh',
    width: '100%',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    px: { xs: 2, sm: 3 },
    py: { xs: 4, sm: 6 },
    overflow: 'hidden',
    bgcolor: theme.palette.mode === 'dark' ? '#070B19' : '#F6F7FC',
    '&::before': {
      content: '""',
      position: 'absolute',
      inset: 0,
      backgroundImage: `radial-gradient(${theme.palette.mode === 'dark' ? 'rgba(141,130,255,0.12)' : 'rgba(91,76,240,0.09)'} 1px, transparent 1px)`,
      backgroundSize: '26px 26px',
      maskImage: 'radial-gradient(ellipse 75% 70% at 50% 45%, #000 35%, transparent 100%)',
      WebkitMaskImage: 'radial-gradient(ellipse 75% 70% at 50% 45%, #000 35%, transparent 100%)',
      pointerEvents: 'none',
    },
  }),
  orb: (variant) => (theme) => ({
    position: 'absolute',
    borderRadius: '50%',
    filter: 'blur(90px)',
    pointerEvents: 'none',
    animation: `${drift} ${variant === 'a' ? 11 : 14}s ease-in-out infinite`,
    ...(variant === 'a'
      ? {
          width: { xs: 280, md: 480 },
          height: { xs: 280, md: 480 },
          top: { xs: -100, md: -160 },
          left: '18%',
          bgcolor: alpha(theme.palette.primary.main, theme.palette.mode === 'dark' ? 0.28 : 0.2),
        }
      : {
          width: { xs: 240, md: 420 },
          height: { xs: 240, md: 420 },
          bottom: { xs: -100, md: -160 },
          right: '16%',
          bgcolor: alpha(theme.palette.secondary.main, theme.palette.mode === 'dark' ? 0.24 : 0.18),
        }),
  }),
  themeToggle: (theme) => ({
    position: 'fixed',
    top: { xs: 14, sm: 22 },
    right: { xs: 14, sm: 22 },
    zIndex: 10,
    bgcolor: alpha(theme.palette.background.paper, 0.72),
    backdropFilter: 'blur(12px)',
    border: `1px solid ${theme.palette.surface.border}`,
    '&:hover': { bgcolor: theme.palette.background.paper },
  }),
  container: {
    position: 'relative',
    zIndex: 1,
    width: '100%',
    maxWidth: 440,
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: 2.5,
  },
  card: (theme) => ({
    width: '100%',
    bgcolor: theme.palette.mode === 'dark' ? 'rgba(16, 21, 45, 0.82)' : 'rgba(255, 255, 255, 0.92)',
    backdropFilter: 'blur(20px)',
    border: `1px solid ${theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.1)' : 'rgba(20,27,52,0.08)'}`,
    borderRadius: '24px',
    boxShadow:
      theme.palette.mode === 'dark'
        ? '0 24px 60px rgba(0, 0, 0, 0.55), 0 0 0 1px rgba(141,130,255,0.08)'
        : '0 20px 60px rgba(20, 27, 52, 0.08), 0 2px 10px rgba(91, 76, 240, 0.06)',
    p: { xs: 3, sm: 4.5 },
  }),
  brandWrap: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    textAlign: 'center',
    mb: 3,
  },
  brandMark: (theme) => ({
    width: 52,
    height: 52,
    borderRadius: '16px',
    display: 'grid',
    placeItems: 'center',
    mb: 1.75,
    background: theme.palette.brand.gradient,
    color: '#FFFFFF',
    boxShadow: '0 10px 26px rgba(91, 76, 240, 0.35)',
  }),
  cardTitle: { color: 'text.primary', letterSpacing: '-0.025em' },
  cardSub: { color: 'text.secondary', mt: 0.5 },
  field: (theme) => ({
    '& .MuiOutlinedInput-root': {
      borderRadius: '12px',
      bgcolor: theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.03)' : '#FAFBFD',
      transition: 'all 180ms ease',
      '& fieldset': { borderColor: theme.palette.surface.border },
      '&:hover fieldset': { borderColor: theme.palette.primary.light },
      '&.Mui-focused': {
        bgcolor: theme.palette.background.paper,
        boxShadow: `0 0 0 3px ${alpha(theme.palette.primary.main, 0.14)}`,
      },
      '&.Mui-focused fieldset': { borderColor: theme.palette.primary.main, borderWidth: '1.5px' },
    },
  }),
  submit: (theme) => ({
    mt: 2.5,
    py: 1.35,
    borderRadius: '12px',
    fontWeight: 700,
    fontSize: '0.95rem',
    textTransform: 'none',
    background: theme.palette.brand.gradient,
    boxShadow: '0 10px 24px rgba(91, 76, 240, 0.3)',
    transition: 'all 200ms ease',
    '&:hover': {
      boxShadow: '0 14px 28px rgba(91, 76, 240, 0.38)',
      transform: 'translateY(-1px)',
    },
  }),
  featuresRow: (theme) => ({
    mt: 3,
    pt: 2.5,
    borderTop: `1px solid ${theme.palette.surface.border}`,
    display: 'grid',
    gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
    gap: 1,
    textAlign: 'center',
  }),
  featureItem: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: 0.5,
  },
  featureIcon: (theme) => ({
    width: 30,
    height: 30,
    borderRadius: '9px',
    display: 'grid',
    placeItems: 'center',
    bgcolor: theme.palette.primary.soft,
    color: theme.palette.primary.main,
  }),
  alert: { mt: 2, borderRadius: 3 },
  footerNote: {
    textAlign: 'center',
    color: 'text.secondary',
    px: 2,
  },
};
