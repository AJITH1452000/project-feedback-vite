/** Toast notification styles. Theme references only. */
import { alpha, keyframes } from '@mui/material/styles';

export const TOAST_DURATION = 4000;

const shrink = keyframes`
  from { transform: scaleX(1); }
  to { transform: scaleX(0); }
`;
const drawCircle = keyframes`
  from { stroke-dashoffset: 113; }
  to { stroke-dashoffset: 0; }
`;
const drawCheck = keyframes`
  from { stroke-dashoffset: 30; }
  to { stroke-dashoffset: 0; }
`;
const shake = keyframes`
  0%, 100% { transform: translateX(0); }
  20%, 60% { transform: translateX(-3px); }
  40%, 80% { transform: translateX(3px); }
`;
const pulse = keyframes`
  0%, 100% { transform: scale(1); }
  50% { transform: scale(1.08); }
`;
const sparkBurst = keyframes`
  0% { transform: translate(0, 0) scale(0); opacity: 0; }
  35% { opacity: 1; }
  100% { transform: translate(var(--tx), var(--ty)) scale(1); opacity: 0; }
`;
const spinIn = keyframes`
  0% { transform: rotate(-90deg) scale(0.4); opacity: 0; }
  70% { transform: rotate(12deg) scale(1.08); opacity: 1; }
  100% { transform: rotate(0deg) scale(1); opacity: 1; }
`;

export const toastUi = {
  snackbar: {
    top: { xs: 14, sm: 20 },
    right: { xs: 14, sm: 20 },
    left: { xs: 14, sm: 'auto' },
    zIndex: (theme) => theme.zIndex.modal + 100,
  },
  card: (tone) => (theme) => {
    const color = theme.palette[tone].main;
    return {
      position: 'relative',
      overflow: 'hidden',
      display: 'flex',
      alignItems: 'center',
      gap: 1.5,
      minWidth: { xs: '100%', sm: 320 },
      maxWidth: { xs: '100%', sm: 420 },
      px: 2,
      py: 1.5,
      borderRadius: theme.tokens.radius.lg,
      bgcolor: theme.palette.background.paper,
      backdropFilter: 'blur(18px)',
      border: `1.5px solid ${alpha(color, 0.35)}`,
      boxShadow: theme.palette.shadow.lg,
    };
  },
  iconWrap: { position: 'relative', width: 40, height: 40, flexShrink: 0, display: 'grid', placeItems: 'center' },
  errorWrap: {
    width: 40,
    height: 40,
    flexShrink: 0,
    display: 'grid',
    placeItems: 'center',
    animation: `${shake} 420ms ease-in-out both`,
  },
  warnWrap: {
    width: 40,
    height: 40,
    flexShrink: 0,
    display: 'grid',
    placeItems: 'center',
    animation: `${pulse} 900ms ease-in-out infinite`,
  },
  infoWrap: {
    width: 40,
    height: 40,
    flexShrink: 0,
    display: 'grid',
    placeItems: 'center',
    animation: `${spinIn} 420ms cubic-bezier(0.22, 1, 0.36, 1) both`,
  },
  spark: (tx, ty, tone, delay) => (theme) => ({
    position: 'absolute',
    width: 5,
    height: 5,
    borderRadius: '50%',
    bgcolor: tone === 'star' ? theme.palette.star : theme.palette[tone].main,
    '--tx': tx,
    '--ty': ty,
    animation: `${sparkBurst} 650ms cubic-bezier(0.22, 1, 0.36, 1) ${delay}ms both`,
  }),
  circleDraw: {
    transformOrigin: 'center',
    transform: 'rotate(-90deg)',
    animation: `${drawCircle} 420ms ease-out both`,
  },
  checkDraw: (delay) => ({ animation: `${drawCheck} 320ms ease-out ${delay}ms both` }),
  label: (tone) => ({ display: 'block', color: `${tone}.main`, textTransform: 'uppercase' }),
  message: { mt: 0.25, wordBreak: 'break-word' },
  closeBtn: { color: 'text.secondary', flexShrink: 0, '&:hover': { color: 'text.primary' } },
  progress: (tone, isSuccess) => (theme) => ({
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: 3,
    bgcolor: alpha(theme.palette[tone].main, 0.12),
    '&::after': {
      content: '""',
      display: 'block',
      height: '100%',
      width: '100%',
      transformOrigin: 'left center',
      background: isSuccess ? theme.palette.brand.gradient : theme.palette[tone].main,
      animation: `${shrink} ${TOAST_DURATION}ms linear forwards`,
    },
  }),
};
