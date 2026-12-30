import { useTheme } from '@mui/material/styles';
import RatingLoader from './RatingLoader.jsx';

/** Branded Suspense fallback. `fullScreen` for app boot, otherwise inside the shell. */
export default function PageLoader({ fullScreen = false, label = 'Loading workspace' }) {
  const theme = useTheme();
  const cleanLabel = typeof label === 'string' ? label.replace(/[.…]+$/, '') : label;

  return (
    <RatingLoader
      label={cleanLabel}
      theme={theme.palette.mode === 'dark' ? 'dark' : 'light'}
      section={!fullScreen}
    />
  );
}
