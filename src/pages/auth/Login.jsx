import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import IconButton from '@mui/material/IconButton';
import InputAdornment from '@mui/material/InputAdornment';
import TextField from '@mui/material/TextField';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import {
  ArrowRight, Eye, EyeOff, Lock, Mail, Moon, ShieldCheck, Sparkles, Sun, Target, Users,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import { useThemeMode } from '../../context/ThemeModeContext.jsx';
import { homePathFor } from '../../config/navigation.js';
import { login as s } from '../../styles/login.js';

const HIGHLIGHTS = [
  { icon: Target, label: '100% Goals' },
  { icon: Users, label: 'Two-Way Review' },
  { icon: ShieldCheck, label: 'Role-Based' },
];

export default function Login() {
  const { login } = useAuth();
  const { mode, toggleMode } = useThemeMode();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function submit(event) {
    event.preventDefault();
    if (!email.trim() || !password) {
      setError('Enter your work email and password.');
      return;
    }
    setBusy(true);
    setError('');
    try {
      const user = await login({ email: email.trim(), password });
      const from = location.state?.from;
      navigate(from && from !== '/login' ? from : homePathFor(user), { replace: true });
    } catch (err) {
      setError(err.message || 'Sign in failed. Please try again.');
      setBusy(false);
    }
  }

  return (
    <Box component="main" sx={s.root}>
      <Box sx={s.orb('a')} />
      <Box sx={s.orb('b')} />

      <Tooltip title={mode === 'dark' ? 'Light mode' : 'Dark mode'}>
        <IconButton sx={s.themeToggle} onClick={toggleMode} aria-label="Toggle color theme">
          {mode === 'dark' ? <Sun size={19} /> : <Moon size={19} />}
        </IconButton>
      </Tooltip>

      <Box sx={s.container}>
        <Box component="form" noValidate onSubmit={submit} sx={s.card}>
          <Box sx={s.brandWrap}>
            <Box sx={s.brandMark}><Sparkles size={26} /></Box>
            <Typography variant="h2" fontWeight={800} sx={s.cardTitle}>
              Sign in to ProFeed
            </Typography>
            <Typography variant="body2" sx={s.cardSub}>
              Performance & project feedback workspace
            </Typography>
          </Box>

          <Box display="flex" flexDirection="column" gap={2}>
            <TextField
              label="Work email"
              type="email"
              autoComplete="username"
              autoFocus
              fullWidth
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@company.com"
              sx={s.field}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Mail size={17} />
                  </InputAdornment>
                ),
              }}
            />

            <TextField
              label="Password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              fullWidth
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              sx={s.field}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Lock size={17} />
                  </InputAdornment>
                ),
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton
                      onClick={() => setShowPassword((v) => !v)}
                      edge="end"
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                    >
                      {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                    </IconButton>
                  </InputAdornment>
                ),
              }}
            />
          </Box>

          {error && (
            <Alert severity="error" sx={{ mt: 2, borderRadius: '12px' }}>
              {error}
            </Alert>
          )}

          <Button
            type="submit"
            fullWidth
            size="large"
            variant="contained"
            disabled={busy}
            sx={s.submit}
            endIcon={busy ? <CircularProgress size={18} color="inherit" /> : <ArrowRight size={18} />}
          >
            {busy ? 'Signing in…' : 'Sign in'}
          </Button>

          <Box sx={s.featuresRow}>
            {HIGHLIGHTS.map(({ icon: Icon, label }) => (
              <Box key={label} sx={s.featureItem}>
                <Box sx={s.featureIcon}><Icon size={15} /></Box>
                <Typography variant="caption" fontWeight={600} color="text.secondary">
                  {label}
                </Typography>
              </Box>
            ))}
          </Box>
        </Box>

        <Typography variant="caption" sx={s.footerNote}>
          © 2026 ProFeed · Need an account or password reset? Contact your manager or HR admin.
        </Typography>
      </Box>
    </Box>
  );
}
