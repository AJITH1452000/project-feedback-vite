import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import Box from '@mui/material/Box';
import IconButton from '@mui/material/IconButton';
import Slide from '@mui/material/Slide';
import Snackbar from '@mui/material/Snackbar';
import Typography from '@mui/material/Typography';
import { alpha, keyframes, useTheme } from '@mui/material/styles';
import { X } from 'lucide-react';
import FeedbackResult from '../components/common/FeedbackResult.jsx';

const STYLE_KEY = 'profeed-toast-style';
const DURATION = 4000;

const readStyle = () => {
  try {
    const val = localStorage.getItem(STYLE_KEY);
    return val === 'animated' || val === 'toast' ? val : 'animated';
  } catch {
    return 'animated';
  }
};

const ToastContext = createContext({
  notify: () => {},
  toastStyle: 'animated',
  setToastStyle: () => {},
});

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

const META = {
  success: { label: 'Success', tone: 'success' },
  error: { label: 'Error', tone: 'error' },
  warning: { label: 'Heads up', tone: 'warning' },
  info: { label: 'Update', tone: 'primary' },
};

function AnimatedStatusIcon({ severity }) {
  if (severity === 'success') {
    const sparks = [
      ['-14px', '-14px', '#F5A524'],
      ['16px', '-12px', '#12A27A'],
      ['18px', '10px', '#F5A524'],
      ['-16px', '11px', '#6741F7'],
    ];
    return (
      <Box sx={{ position: 'relative', width: 40, height: 40, flexShrink: 0, display: 'grid', placeItems: 'center' }}>
        {sparks.map(([tx, ty, color], i) => (
          <Box
            key={i}
            sx={{
              position: 'absolute',
              width: 5,
              height: 5,
              borderRadius: '50%',
              bgcolor: color,
              '--tx': tx,
              '--ty': ty,
              animation: `${sparkBurst} 650ms cubic-bezier(0.22, 1, 0.36, 1) ${120 + i * 50}ms both`,
            }}
          />
        ))}
        <svg aria-hidden="true" viewBox="0 0 40 40" width="38" height="38">
          <circle cx="20" cy="20" r="18" fill="rgba(18, 162, 122, 0.12)" />
          <Box
            component="circle"
            cx="20" cy="20" r="18"
            fill="none" stroke="#12A27A" strokeWidth="2.5" strokeDasharray="113" strokeLinecap="round"
            sx={{ transformOrigin: 'center', transform: 'rotate(-90deg)', animation: `${drawCircle} 420ms ease-out both` }}
          />
          <Box
            component="path"
            d="M12.5 20.5L17.5 25.5L27.5 14.5"
            fill="none" stroke="#12A27A" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="30"
            sx={{ animation: `${drawCheck} 320ms ease-out 240ms both` }}
          />
        </svg>
      </Box>
    );
  }

  if (severity === 'error') {
    return (
      <Box sx={{ width: 40, height: 40, flexShrink: 0, display: 'grid', placeItems: 'center', animation: `${shake} 420ms ease-in-out both` }}>
        <svg aria-hidden="true" viewBox="0 0 40 40" width="38" height="38">
          <circle cx="20" cy="20" r="18" fill="rgba(224, 67, 106, 0.12)" stroke="#E0436A" strokeWidth="2.5" />
          <Box
            component="path"
            d="M14.5 14.5L25.5 25.5M25.5 14.5L14.5 25.5"
            fill="none" stroke="#E0436A" strokeWidth="2.8" strokeLinecap="round" strokeDasharray="32"
            sx={{ animation: `${drawCheck} 300ms ease-out 100ms both` }}
          />
        </svg>
      </Box>
    );
  }

  if (severity === 'warning') {
    return (
      <Box sx={{ width: 40, height: 40, flexShrink: 0, display: 'grid', placeItems: 'center', animation: `${pulse} 900ms ease-in-out infinite` }}>
        <svg aria-hidden="true" viewBox="0 0 40 40" width="38" height="38">
          <circle cx="20" cy="20" r="18" fill="rgba(224, 138, 18, 0.12)" stroke="#E08A12" strokeWidth="2.5" />
          <path d="M20 12.5V22" stroke="#E08A12" strokeWidth="2.8" strokeLinecap="round" />
          <circle cx="20" cy="27.2" r="1.8" fill="#E08A12" />
        </svg>
      </Box>
    );
  }

  return (
    <Box sx={{ width: 40, height: 40, flexShrink: 0, display: 'grid', placeItems: 'center', animation: `${spinIn} 420ms cubic-bezier(0.22, 1, 0.36, 1) both` }}>
      <svg aria-hidden="true" viewBox="0 0 40 40" width="38" height="38">
        <circle cx="20" cy="20" r="18" fill="rgba(91, 76, 240, 0.12)" stroke="#5B4CF0" strokeWidth="2.5" />
        <path d="M20 11Q21.5 18.5 29 20Q21.5 21.5 20 29Q18.5 21.5 11 20Q18.5 18.5 20 11Z" fill="#5B4CF0" />
      </svg>
    </Box>
  );
}

function SlideIn(props) {
  return <Slide {...props} direction="left" />;
}

export function ToastProvider({ children }) {
  const theme = useTheme();
  const [toastStyle, setToastStyleState] = useState(readStyle);
  const [toast, setToast] = useState(null);
  const [resultModal, setResultModal] = useState(null);

  const setToastStyle = useCallback((next) => {
    const mode = next === 'toast' ? 'toast' : 'animated';
    setToastStyleState(mode);
    try { localStorage.setItem(STYLE_KEY, mode); } catch { /* ignore */ }
  }, []);

  const notify = useCallback((message, severity = 'success', options = {}) => {
    const sev = META[severity] ? severity : 'info';
    if (toastStyle === 'animated' && (sev === 'success' || sev === 'error')) {
      setToast(null);
      setResultModal({
        status: sev,
        rating: Number.isInteger(options.rating) ? options.rating : (sev === 'success' ? 5 : 1),
        title: options.title || (sev === 'success' ? 'Done!' : 'Something went wrong'),
        message,
        key: Date.now(),
      });
      return;
    }
    setResultModal(null);
    setToast({ message, severity: sev, key: Date.now() });
  }, [toastStyle]);

  const closeToast = useCallback((_, reason) => {
    if (reason !== 'clickaway') setToast(null);
  }, []);

  const value = useMemo(() => ({ notify, toastStyle, setToastStyle }), [notify, toastStyle, setToastStyle]);
  const meta = toast ? (META[toast.severity] || META.info) : META.info;

  return (
    <ToastContext.Provider value={value}>
      {children}

      {/* New style: Animated FeedbackResult modal (for success / error) */}
      {resultModal && (
        <FeedbackResult
          key={resultModal.key}
          status={resultModal.status}
          rating={resultModal.rating}
          title={resultModal.title}
          message={resultModal.message}
          theme={theme.palette.mode === 'dark' ? 'dark' : 'light'}
          onClose={() => setResultModal(null)}
        />
      )}

      {/* Old/compact style: Animated top-right toast */}
      <Snackbar
        key={toast?.key}
        open={Boolean(toast)}
        autoHideDuration={DURATION}
        onClose={closeToast}
        TransitionComponent={SlideIn}
        anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
        sx={{
          top: { xs: 14, sm: 20 },
          right: { xs: 14, sm: 20 },
          left: { xs: 14, sm: 'auto' },
          zIndex: (t) => t.zIndex.modal + 100,
        }}
      >
        {toast ? (
          <Box
            role={toast.severity === 'error' ? 'alert' : 'status'}
            aria-live={toast.severity === 'error' ? 'assertive' : 'polite'}
            sx={(t) => {
              const color = t.palette[meta.tone].main;
              return {
                position: 'relative', overflow: 'hidden', display: 'flex', alignItems: 'center', gap: 1.5,
                minWidth: { xs: '100%', sm: 320 }, maxWidth: { xs: '100%', sm: 420 },
                px: 2, py: 1.5, borderRadius: '16px',
                bgcolor: t.palette.mode === 'dark' ? 'rgba(16, 17, 37, 0.94)' : 'rgba(255, 255, 255, 0.96)',
                backdropFilter: 'blur(18px)',
                border: `1.5px solid ${alpha(color, t.palette.mode === 'dark' ? 0.45 : 0.28)}`,
                boxShadow: t.palette.mode === 'dark'
                  ? `0 20px 48px rgba(0, 0, 0, 0.55), 0 0 0 1px ${alpha(color, 0.14)}`
                  : `0 18px 42px rgba(20, 27, 52, 0.12), 0 4px 12px ${alpha(color, 0.14)}`,
              };
            }}
          >
            <AnimatedStatusIcon severity={toast.severity} />
            <Box flex={1} minWidth={0}>
              <Typography
                variant="caption"
                fontWeight={800}
                sx={(t) => ({
                  display: 'block', lineHeight: 1.2, letterSpacing: '0.04em',
                  textTransform: 'uppercase', fontSize: '0.68rem', color: t.palette[meta.tone].main,
                })}
              >
                {meta.label}
              </Typography>
              <Typography variant="body2" fontWeight={600} color="text.primary" sx={{ mt: 0.25, lineHeight: 1.35, wordBreak: 'break-word' }}>
                {toast.message}
              </Typography>
            </Box>
            <IconButton size="small" aria-label="Dismiss notification" onClick={() => setToast(null)} sx={{ color: 'text.secondary', flexShrink: 0, '&:hover': { color: 'text.primary' } }}>
              <X size={16} />
            </IconButton>
            <Box
              sx={(t) => ({
                position: 'absolute', left: 0, right: 0, bottom: 0, height: 3,
                bgcolor: alpha(t.palette[meta.tone].main, 0.12),
                '&::after': {
                  content: '""', display: 'block', height: '100%', width: '100%', transformOrigin: 'left center',
                  background: toast.severity === 'success' ? 'linear-gradient(90deg, #12A27A 0%, #F5A524 100%)' : t.palette[meta.tone].main,
                  animation: `${shrink} ${DURATION}ms linear forwards`,
                },
              })}
            />
          </Box>
        ) : <span />}
      </Snackbar>
    </ToastContext.Provider>
  );
}

export const useToast = () => useContext(ToastContext);
