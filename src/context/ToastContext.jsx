import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import Box from '@mui/material/Box';
import IconButton from '@mui/material/IconButton';
import Slide from '@mui/material/Slide';
import Snackbar from '@mui/material/Snackbar';
import Typography from '@mui/material/Typography';
import { alpha, useTheme } from '@mui/material/styles';
import { X } from 'lucide-react';
import FeedbackResult from '../components/common/FeedbackResult.jsx';
import { TOAST_DURATION, toastUi as toastStyles } from '../styles/toast.js';

const STYLE_KEY = 'profeed-toast-style';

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

const META = {
  success: { label: 'Success', tone: 'success' },
  error: { label: 'Error', tone: 'error' },
  warning: { label: 'Heads up', tone: 'warning' },
  info: { label: 'Update', tone: 'primary' },
};

function AnimatedStatusIcon({ severity }) {
  const theme = useTheme();
  const successColor = theme.palette.success.main;
  const errorColor = theme.palette.error.main;
  const warningColor = theme.palette.warning.main;
  const primaryColor = theme.palette.primary.main;

  if (severity === 'success') {
    const sparks = [
      ['-14px', '-14px', 'star'],
      ['16px', '-12px', 'success'],
      ['18px', '10px', 'star'],
      ['-16px', '11px', 'primary'],
    ];
    return (
      <Box sx={toastStyles.iconWrap}>
        {sparks.map(([tx, ty, tone], i) => (
          <Box key={i} sx={toastStyles.spark(tx, ty, tone, 120 + i * 50)} />
        ))}
        <svg aria-hidden="true" viewBox="0 0 40 40" width="38" height="38">
          <circle cx="20" cy="20" r="18" fill={alpha(successColor, 0.12)} />
          <Box
            component="circle"
            cx="20"
            cy="20"
            r="18"
            fill="none"
            stroke={successColor}
            strokeWidth="2.5"
            strokeDasharray="113"
            strokeLinecap="round"
            sx={toastStyles.circleDraw}
          />
          <Box
            component="path"
            d="M12.5 20.5L17.5 25.5L27.5 14.5"
            fill="none"
            stroke={successColor}
            strokeWidth="2.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeDasharray="30"
            sx={toastStyles.checkDraw(240)}
          />
        </svg>
      </Box>
    );
  }

  if (severity === 'error') {
    return (
      <Box sx={toastStyles.errorWrap}>
        <svg aria-hidden="true" viewBox="0 0 40 40" width="38" height="38">
          <circle cx="20" cy="20" r="18" fill={alpha(errorColor, 0.12)} stroke={errorColor} strokeWidth="2.5" />
          <Box
            component="path"
            d="M14.5 14.5L25.5 25.5M25.5 14.5L14.5 25.5"
            fill="none"
            stroke={errorColor}
            strokeWidth="2.8"
            strokeLinecap="round"
            strokeDasharray="32"
            sx={toastStyles.checkDraw(100)}
          />
        </svg>
      </Box>
    );
  }

  if (severity === 'warning') {
    return (
      <Box sx={toastStyles.warnWrap}>
        <svg aria-hidden="true" viewBox="0 0 40 40" width="38" height="38">
          <circle cx="20" cy="20" r="18" fill={alpha(warningColor, 0.12)} stroke={warningColor} strokeWidth="2.5" />
          <path d="M20 12.5V22" stroke={warningColor} strokeWidth="2.8" strokeLinecap="round" />
          <circle cx="20" cy="27.2" r="1.8" fill={warningColor} />
        </svg>
      </Box>
    );
  }

  return (
    <Box sx={toastStyles.infoWrap}>
      <svg aria-hidden="true" viewBox="0 0 40 40" width="38" height="38">
        <circle cx="20" cy="20" r="18" fill={alpha(primaryColor, 0.12)} stroke={primaryColor} strokeWidth="2.5" />
        <path d="M20 11Q21.5 18.5 29 20Q21.5 21.5 20 29Q18.5 21.5 11 20Q18.5 18.5 20 11Z" fill={primaryColor} />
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
    try {
      localStorage.setItem(STYLE_KEY, mode);
    } catch {
      /* ignore */
    }
  }, []);

  const notify = useCallback(
    (message, severity = 'success', options = {}) => {
      const sev = META[severity] ? severity : 'info';
      if (toastStyle === 'animated' && (sev === 'success' || sev === 'error')) {
        setToast(null);
        setResultModal({
          status: sev,
          rating: Number.isInteger(options.rating) ? options.rating : sev === 'success' ? 5 : 1,
          title: options.title || (sev === 'success' ? 'Done!' : 'Something went wrong'),
          message,
          key: Date.now(),
        });
        return;
      }
      setResultModal(null);
      setToast({ message, severity: sev, key: Date.now() });
    },
    [toastStyle],
  );

  const closeToast = useCallback((_, reason) => {
    if (reason !== 'clickaway') setToast(null);
  }, []);

  const value = useMemo(() => ({ notify, toastStyle, setToastStyle }), [notify, toastStyle, setToastStyle]);
  const meta = toast ? META[toast.severity] || META.info : META.info;

  return (
    <ToastContext.Provider value={value}>
      {children}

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

      <Snackbar
        key={toast?.key}
        open={Boolean(toast)}
        autoHideDuration={TOAST_DURATION}
        onClose={closeToast}
        TransitionComponent={SlideIn}
        anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
        sx={toastStyles.snackbar}
      >
        {toast ? (
          <Box
            role={toast.severity === 'error' ? 'alert' : 'status'}
            aria-live={toast.severity === 'error' ? 'assertive' : 'polite'}
            sx={toastStyles.card(meta.tone)}
          >
            <AnimatedStatusIcon severity={toast.severity} />
            <Box flex={1} minWidth={0}>
              <Typography variant="overline" sx={toastStyles.label(meta.tone)}>
                {meta.label}
              </Typography>
              <Typography variant="body2" color="text.primary" sx={toastStyles.message}>
                {toast.message}
              </Typography>
            </Box>
            <IconButton
              size="small"
              aria-label="Dismiss notification"
              onClick={() => setToast(null)}
              sx={toastStyles.closeBtn}
            >
              <X size={16} />
            </IconButton>
            <Box sx={toastStyles.progress(meta.tone, toast.severity === 'success')} />
          </Box>
        ) : (
          <span />
        )}
      </Snackbar>
    </ToastContext.Provider>
  );
}

export const useToast = () => useContext(ToastContext);
