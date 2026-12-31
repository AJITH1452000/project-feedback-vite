/**
 * Premium 2027 split-screen login styles.
 * Uses centralized ProFeed theme tokens alongside requested ambient mesh colors.
 */
import { alpha, keyframes } from '@mui/material/styles';
import { motion } from '../theme/tokens.js';

export const floatLeftBubble = keyframes`
  0%, 100% { transform: translate3d(0, 0, 0) rotate(-6deg); }
  50% { transform: translate3d(-4px, -13px, 0) rotate(-3deg); }
`;

export const floatRightBubble = keyframes`
  0%, 100% { transform: translate3d(0, 0, 0) rotate(5deg); }
  50% { transform: translate3d(5px, -10px, 0) rotate(2deg); }
`;

export const floatCheckBadge = keyframes`
  0%, 100% { transform: translate3d(0, 0, 0) scale(1); }
  50% { transform: translate3d(3px, -11px, 0) scale(1.03); }
`;

export const floatShadow = keyframes`
  0%, 100% { transform: translateX(-50%) scaleX(1); opacity: 0.34; }
  50% { transform: translateX(-50%) scaleX(0.9); opacity: 0.22; }
`;

export const dotBounce = keyframes`
  0%, 60%, 100% { transform: translateY(0); opacity: 0.6; }
  30% { transform: translateY(-7px); opacity: 1; }
`;

export const starActivate = keyframes`
  0%, 100% { transform: scale(1); filter: drop-shadow(0 2px 4px rgba(217, 119, 6, 0.25)); }
  10% { transform: scale(1.24) rotate(-6deg); filter: drop-shadow(0 0 12px rgba(251, 191, 36, 0.95)); }
  22% { transform: scale(1.04) rotate(0deg); filter: drop-shadow(0 4px 8px rgba(245, 158, 11, 0.55)); }
  65% { transform: scale(1); filter: drop-shadow(0 2px 4px rgba(217, 119, 6, 0.25)); }
`;

export const starLoadPulse = keyframes`
  0%, 100% { opacity: 0.32; transform: scale(0.82); }
  35% { opacity: 1; transform: scale(1.16); }
  70% { opacity: 0.45; transform: scale(0.9); }
`;

export const checkDraw = keyframes`
  0% { stroke-dashoffset: 32; }
  100% { stroke-dashoffset: 0; }
`;

export const twinkle = keyframes`
  0%, 100% { opacity: 0.28; transform: scale(0.75) rotate(0deg); }
  50% { opacity: 1; transform: scale(1.18) rotate(18deg); }
`;

export const waveDrift = keyframes`
  0%, 100% { transform: translateX(0) translateY(0); }
  50% { transform: translateX(-22px) translateY(8px); }
`;

export const meshBreath = keyframes`
  0%, 100% { transform: scale(1) translate(0, 0); opacity: 0.85; }
  50% { transform: scale(1.08) translate(12px, -10px); opacity: 1; }
`;

export const particleFloat = keyframes`
  0%, 100% { transform: translate3d(0, 0, 0); opacity: 0.45; }
  50% { transform: translate3d(6px, -16px, 0); opacity: 0.8; }
`;

export const livePulse = keyframes`
  0% { box-shadow: 0 0 0 0 rgba(16, 185, 129, 0.55); }
  70% { box-shadow: 0 0 0 8px rgba(16, 185, 129, 0); }
  100% { box-shadow: 0 0 0 0 rgba(16, 185, 129, 0); }
`;

export const fadeUpSlide = keyframes`
  0% { opacity: 0; transform: translateY(14px); }
  100% { opacity: 1; transform: translateY(0); }
`;

export const logoFloat = keyframes`
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-2px); }
`;

export const shimmerSweep = keyframes`
  0% { transform: translateX(-120%) skewX(-18deg); }
  100% { transform: translateX(220%) skewX(-18deg); }
`;

export const login = {
  root: (theme) => ({
    minHeight: '100dvh',
    width: '100%',
    display: 'flex',
    bgcolor: theme.palette.background.paper,
    p: { xs: 0, md: '18px' },
    gap: { xs: 0, md: '18px' },
    overflowX: 'hidden',
    boxSizing: 'border-box',
  }),

  /* ----------------------- Left illustration panel ----------------------- */
  visualPane: {
    display: { xs: 'none', md: 'flex' },
    flex: { md: '0 0 calc(50% - 9px)', lg: '0 0 calc(54% - 9px)' },
    minWidth: 0,
    minHeight: 'calc(100dvh - 36px)',
    borderRadius: '28px',
    position: 'relative',
    overflow: 'hidden',
    flexDirection: 'column',
    justifyContent: 'space-between',
    p: { md: 3, lg: 4 },
    background: 'linear-gradient(145deg, #EEE8FF 0%, #E6E5FF 48%, #D6F8F7 100%)',
    boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.85), 0 18px 48px rgba(91, 76, 240, 0.08)',
  },
  meshOrbA: {
    position: 'absolute',
    width: '62%',
    height: '62%',
    top: '-14%',
    left: '-10%',
    borderRadius: '50%',
    background: 'radial-gradient(circle, rgba(189,162,255,0.55) 0%, rgba(189,162,255,0) 72%)',
    filter: 'blur(38px)',
    pointerEvents: 'none',
    animation: `${meshBreath} 11s ease-in-out infinite`,
    '@media (prefers-reduced-motion: reduce)': { animation: 'none' },
  },
  meshOrbB: {
    position: 'absolute',
    width: '58%',
    height: '58%',
    bottom: '-12%',
    right: '-8%',
    borderRadius: '50%',
    background: 'radial-gradient(circle, rgba(154,232,235,0.62) 0%, rgba(154,232,235,0) 72%)',
    filter: 'blur(42px)',
    pointerEvents: 'none',
    animation: `${meshBreath} 14s ease-in-out infinite reverse`,
    '@media (prefers-reduced-motion: reduce)': { animation: 'none' },
  },
  pillBadge: {
    position: 'relative',
    zIndex: 3,
    alignSelf: 'flex-start',
    display: 'inline-flex',
    alignItems: 'center',
    gap: 1,
    px: 1.75,
    py: 0.75,
    borderRadius: '999px',
    bgcolor: 'rgba(255, 255, 255, 0.68)',
    backdropFilter: 'blur(12px)',
    border: '1px solid rgba(255, 255, 255, 0.85)',
    boxShadow: '0 6px 20px rgba(23, 28, 53, 0.06)',
    color: '#171C35',
    fontSize: '0.78rem',
    fontWeight: 700,
    letterSpacing: '0.01em',
  },
  pillDot: {
    width: 8,
    height: 8,
    borderRadius: '50%',
    bgcolor: '#10B981',
    animation: `${livePulse} 2.2s ease-out infinite`,
    '@media (prefers-reduced-motion: reduce)': { animation: 'none' },
  },

  illustrationStage: {
    position: 'relative',
    zIndex: 2,
    flex: 1,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: { md: 270, lg: 330 },
    py: 1,
    perspective: '1200px',
  },
  parallaxInner: {
    position: 'relative',
    width: '100%',
    maxWidth: 480,
    height: { md: 280, lg: 325 },
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    transition: 'transform 260ms cubic-bezier(0.22, 1, 0.36, 1)',
    willChange: 'transform',
    '@media (prefers-reduced-motion: reduce)': {
      transform: 'none !important',
      transition: 'none',
    },
  },

  /* ------------------------------ Carousel ------------------------------- */
  carouselWrap: {
    position: 'relative',
    zIndex: 3,
    width: '100%',
    maxWidth: 460,
    mx: 'auto',
    textAlign: 'center',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: 1.5,
  },
  slideContent: {
    minHeight: { md: 108, lg: 120 },
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    animation: `${fadeUpSlide} 460ms cubic-bezier(0.22, 1, 0.36, 1) both`,
    '@media (prefers-reduced-motion: reduce)': { animation: 'none' },
  },
  slideLine1: {
    color: '#171C35',
    fontWeight: 800,
    fontSize: { md: '1.55rem', lg: '1.95rem', xl: '2.15rem' },
    lineHeight: 1.14,
    letterSpacing: '-0.03em',
  },
  slideLine2: {
    fontWeight: 800,
    fontSize: { md: '1.55rem', lg: '1.95rem', xl: '2.15rem' },
    lineHeight: 1.18,
    letterSpacing: '-0.03em',
    background: 'linear-gradient(90deg, #6850E8 0%, #896BFF 42%, #10AAA5 100%)',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
  },
  slideDesc: {
    color: '#4B536E',
    fontSize: { md: '0.86rem', lg: '0.94rem' },
    lineHeight: 1.5,
    mt: 1,
    maxWidth: 360,
  },
  carouselFooter: {
    position: 'relative',
    width: '100%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 32,
  },
  dotsRow: {
    display: 'flex',
    alignItems: 'center',
    gap: 0.9,
  },
  dotBtn: (active) => ({
    border: 0,
    p: 0,
    cursor: 'pointer',
    height: 8,
    width: active ? 28 : 8,
    borderRadius: '999px',
    bgcolor: active ? '#6850E8' : 'rgba(104, 80, 232, 0.25)',
    transition: 'width 260ms ease, background-color 220ms ease',
    '&:hover': { bgcolor: active ? '#6850E8' : 'rgba(104, 80, 232, 0.45)' },
    '&:focus-visible': { outline: '2px solid #6850E8', outlineOffset: 3 },
  }),
  playToggle: {
    position: 'absolute',
    right: 0,
    width: 30,
    height: 30,
    borderRadius: '50%',
    bgcolor: 'rgba(255,255,255,0.68)',
    backdropFilter: 'blur(8px)',
    border: '1px solid rgba(255,255,255,0.9)',
    color: '#4B536E',
    '&:hover': { bgcolor: 'rgba(255,255,255,0.92)', color: '#6850E8' },
  },

  /* --------------------------- Right form pane --------------------------- */
  formPane: (theme) => ({
    flex: { xs: '1 1 100%', md: '0 0 calc(50% - 9px)', lg: '0 0 calc(46% - 9px)' },
    minWidth: 0,
    minHeight: { xs: '100dvh', md: 'calc(100dvh - 36px)' },
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'space-between',
    px: { xs: 3, sm: 5, md: 4.5, lg: 6 },
    py: { xs: 3, md: 2.5 },
    bgcolor: theme.palette.background.paper,
    position: 'relative',
  }),
  brandBar: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 1.5,
  },
  brandLink: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: 1.25,
  },
  brandMark: (theme) => ({
    width: 38,
    height: 38,
    borderRadius: '12px',
    display: 'grid',
    placeItems: 'center',
    background: theme.palette.brand.gradient,
    color: '#FFFFFF',
    boxShadow: '0 8px 20px rgba(104, 80, 232, 0.28)',
    animation: `${logoFloat} 4.2s ease-in-out infinite`,
    '@media (prefers-reduced-motion: reduce)': { animation: 'none' },
  }),
  brandName: {
    fontWeight: 800,
    fontSize: '1.1rem',
    letterSpacing: '-0.02em',
    color: 'text.primary',
  },
  formCenter: {
    width: '100%',
    maxWidth: 410,
    mx: 'auto',
    my: 'auto',
    py: { xs: 4, md: 2 },
  },
  heading: {
    fontWeight: 800,
    fontSize: { xs: '1.9rem', sm: '2.15rem', lg: '2.3rem' },
    letterSpacing: '-0.03em',
    lineHeight: 1.15,
    color: 'text.primary',
  },
  headingDot: (theme) => ({
    color: theme.palette.primary.main,
  }),
  subtitle: {
    color: 'text.secondary',
    fontSize: '0.94rem',
    mt: 0.75,
    mb: { xs: 3, md: 3.25 },
  },
  fieldGroup: {
    display: 'flex',
    flexDirection: 'column',
    gap: 0.75,
  },
  label: {
    fontSize: '0.84rem',
    fontWeight: 600,
    color: 'text.primary',
  },
  field: (theme) => ({
    '& .MuiOutlinedInput-root': {
      height: 53,
      borderRadius: '12px',
      bgcolor: theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.03)' : '#F8F9FC',
      transition: 'border-color 250ms ease, box-shadow 250ms ease, background-color 250ms ease',
      '& fieldset': { borderColor: theme.palette.mode === 'dark' ? theme.palette.surface.border : '#E2E6F0' },
      '&:hover fieldset': { borderColor: theme.palette.primary.light },
      '&.Mui-focused': {
        bgcolor: theme.palette.background.paper,
        boxShadow: `0 0 0 4px ${alpha(theme.palette.primary.main, 0.14)}`,
      },
      '&.Mui-focused fieldset': { borderColor: theme.palette.primary.main, borderWidth: '1.5px' },
      '&.Mui-error.Mui-focused': {
        boxShadow: `0 0 0 4px ${alpha(theme.palette.error.main, 0.12)}`,
      },
    },
    '& .MuiInputAdornment-root': { color: 'text.secondary' },
  }),
  optionsRow: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 1,
    mt: 0.25,
  },
  rememberLabel: {
    ml: -1,
    '& .MuiFormControlLabel-label': {
      fontSize: '0.84rem',
      color: 'text.secondary',
      fontWeight: 500,
    },
  },
  forgotBtn: (theme) => ({
    p: 0,
    minWidth: 0,
    minHeight: 0,
    fontSize: '0.84rem',
    fontWeight: 600,
    color: theme.palette.primary.main,
    textTransform: 'none',
    '&:hover': { bgcolor: 'transparent', textDecoration: 'underline' },
  }),
  submit: (isSuccess) => ({
    position: 'relative',
    overflow: 'hidden',
    mt: 2.25,
    height: 54,
    borderRadius: '12px',
    fontWeight: 700,
    fontSize: '0.96rem',
    textTransform: 'none',
    color: '#FFFFFF',
    background: isSuccess
      ? 'linear-gradient(135deg, #079E83 0%, #10AAA5 100%)'
      : 'linear-gradient(135deg, #6850E8 0%, #896BFF 45%, #10AAA5 100%)',
    boxShadow: isSuccess
      ? '0 10px 26px rgba(16, 170, 165, 0.34)'
      : '0 12px 26px rgba(104, 80, 232, 0.3)',
    transition: `transform ${motion.fast}, box-shadow ${motion.fast}, background 260ms ease`,
    '&::after': {
      content: '""',
      position: 'absolute',
      top: 0,
      left: 0,
      width: '45%',
      height: '100%',
      background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.28), transparent)',
      transform: 'translateX(-140%) skewX(-18deg)',
      pointerEvents: 'none',
    },
    '&:hover:not(:disabled)': {
      transform: 'translateY(-1.5px)',
      boxShadow: '0 16px 32px rgba(104, 80, 232, 0.38)',
      '&::after': { animation: `${shimmerSweep} 750ms ease` },
      '& .login-arrow': { transform: 'translateX(4px)' },
    },
    '&:disabled': {
      color: '#FFFFFF',
      opacity: isSuccess ? 1 : 0.9,
    },
    '& .login-arrow': { transition: `transform ${motion.fast}` },
    '@media (prefers-reduced-motion: reduce)': {
      transition: 'none',
      '&:hover:not(:disabled)::after': { animation: 'none' },
    },
  }),
  starLoader: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: 0.4,
    mr: 1,
    '& svg': {
      animation: `${starLoadPulse} 1.2s ease-in-out infinite`,
    },
    '@media (prefers-reduced-motion: reduce)': {
      '& svg': { animation: 'none', opacity: 0.9 },
    },
  },
  successCheckSvg: {
    '& path': {
      strokeDasharray: 32,
      strokeDashoffset: 32,
      animation: `${checkDraw} 380ms cubic-bezier(0.22, 1, 0.36, 1) forwards`,
    },
  },
  alert: {
    mt: 1.75,
    borderRadius: '12px',
    fontSize: '0.84rem',
  },
  footer: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 2,
    pt: 1,
  },
  footerText: {
    color: 'text.secondary',
    fontSize: '0.8rem',
  },
  helpBtn: {
    p: 0,
    minWidth: 0,
    minHeight: 0,
    fontSize: '0.8rem',
    fontWeight: 600,
    color: 'text.secondary',
    textTransform: 'none',
    '&:hover': { bgcolor: 'transparent', color: 'primary.main' },
  },
};
