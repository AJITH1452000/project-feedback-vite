import { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Alert, Checkbox, FormControlLabel, IconButton, InputAdornment, Link, TextField } from '@mui/material';
import { ArrowRight, Check, Eye, EyeOff, Lock, Mail, MessageSquareText, Pause, Play } from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import { homePathFor } from '../../config/navigation.js';
import './LoginPage.css';

const SLIDES = [
  { top: 'Better feedback.', bottom: 'Stronger teams.', body: 'Recognize great work and help your people grow.' },
  { top: 'Celebrate progress.', bottom: 'Recognize talent.', body: 'Make every contribution visible and meaningful.' },
  { top: 'Clear goals.', bottom: 'Real growth.', body: 'Turn project feedback into meaningful development.' },
];

const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function IllustrationPanel() {
  const panelRef = useRef(null);
  const [slide, setSlide] = useState(0);
  const [playing, setPlaying] = useState(true);
  const reduce =
    typeof window !== 'undefined' && typeof window.matchMedia === 'function'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false;

  useEffect(() => {
    if (!playing) return undefined;
    const id = setInterval(() => setSlide((s) => (s + 1) % SLIDES.length), 5500);
    return () => clearInterval(id);
  }, [playing]);

  const onMove = (e) => {
    if (reduce || !panelRef.current) return;
    const r = panelRef.current.getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width - 0.5) * 2;
    const y = ((e.clientY - r.top) / r.height - 0.5) * 2;
    panelRef.current.style.setProperty('--px', x.toFixed(3));
    panelRef.current.style.setProperty('--py', y.toFixed(3));
  };

  const onLeave = () => {
    panelRef.current?.style.setProperty('--px', 0);
    panelRef.current?.style.setProperty('--py', 0);
  };

  return (
    <section
      className="panel"
      ref={panelRef}
      onMouseMove={onMove}
      onMouseLeave={onLeave}
      aria-label="ProFeed highlights"
    >
      <div className="panel-top">
        <div className="logo">
          <span className="logo-mark">
            <MessageSquareText size={19} color="#fff" />
          </span>
          ProFeed
        </div>
      </div>

      <div className="stage">
        <svg
          viewBox="0 0 580 410"
          role="img"
          aria-label="Two overlapping speech bubbles: one with typing dots, one with five golden stars"
        >
          <defs>
            <linearGradient id="pfBubblePurple" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#B89BFF" />
              <stop offset="48%" stopColor="#8155FF" />
              <stop offset="100%" stopColor="#653CF0" />
            </linearGradient>
            <linearGradient id="pfBubbleGloss" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="rgba(255,255,255,0.38)" />
              <stop offset="100%" stopColor="rgba(255,255,255,0)" />
            </linearGradient>
            <linearGradient id="pfWhiteBubble" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="100%" stopColor="#F3F6FF" />
            </linearGradient>
            <linearGradient id="pfGold" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FFF7B2" />
              <stop offset="50%" stopColor="#FFE05A" />
              <stop offset="100%" stopColor="#F5BC00" />
            </linearGradient>
            <linearGradient id="pfTeal" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#46E5CE" />
              <stop offset="100%" stopColor="#0CA996" />
            </linearGradient>
            <radialGradient id="pfGroundShadow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="rgba(116, 98, 206, 0.34)" />
              <stop offset="72%" stopColor="rgba(116, 98, 206, 0.12)" />
              <stop offset="100%" stopColor="rgba(116, 98, 206, 0)" />
            </radialGradient>
            <filter id="pfSoftShadow" x="-18%" y="-18%" width="136%" height="145%">
              <feDropShadow dx="0" dy="18" stdDeviation="16" floodColor="#5B44D6" floodOpacity="0.24" />
            </filter>
            <filter id="pfWhiteShadow" x="-18%" y="-18%" width="136%" height="145%">
              <feDropShadow dx="0" dy="20" stdDeviation="18" floodColor="#2F3B66" floodOpacity="0.14" />
            </filter>
            <filter id="pfTealShadow" x="-30%" y="-30%" width="160%" height="170%">
              <feDropShadow dx="0" dy="10" stdDeviation="10" floodColor="#0FA996" floodOpacity="0.34" />
            </filter>
          </defs>

          {/* Decorative top arc & bottom dotted arc */}
          <path
            d="M110 88 C185 32 300 22 392 48"
            fill="none"
            stroke="rgba(255,255,255,0.72)"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <path
            d="M68 292 C190 364 380 356 496 270"
            fill="none"
            stroke="rgba(255,255,255,0.6)"
            strokeWidth="1.6"
            strokeDasharray="3 8"
            strokeLinecap="round"
          />

          {/* Subtle white sparkles & dots */}
          <g className="sparkle" style={{ animationDelay: '0.2s' }}>
            <path d="M40 30 Q40 42 52 42 Q40 42 40 54 Q40 42 28 42 Q40 42 40 30Z" fill="#FFFFFF" />
          </g>
          <g className="sparkle" style={{ animationDelay: '1.1s' }}>
            <path d="M518 148 Q518 156 526 156 Q518 156 518 164 Q518 156 510 156 Q518 156 518 148Z" fill="#FFFFFF" />
          </g>
          <circle cx="88" cy="128" r="3" fill="rgba(255,255,255,0.75)" />
          <circle cx="486" cy="24" r="3.5" fill="rgba(255,255,255,0.8)" />
          <circle cx="424" cy="340" r="3" fill="rgba(255,255,255,0.7)" />

          {/* Ground elliptical shadow */}
          <ellipse className="ground-shadow" cx="290" cy="386" rx="185" ry="15" fill="url(#pfGroundShadow)" />

          {/* Back purple speech bubble */}
          <g className="layer" style={{ '--d': 6 }}>
            <g className="float-purple" filter="url(#pfSoftShadow)">
              <path
                d="M90 74 H348 Q386 74 386 112 V206 Q386 244 348 244 H176 L130 296 L142 244 H90 Q52 244 52 206 V112 Q52 74 90 74Z"
                fill="url(#pfBubblePurple)"
                stroke="rgba(255,255,255,0.38)"
                strokeWidth="2.5"
              />
              {/* Glossy upper highlight */}
              <path
                d="M94 82 H344 Q374 82 376 110 V142 Q230 164 62 140 V110 Q62 82 94 82Z"
                fill="url(#pfBubbleGloss)"
              />
              {[150, 198, 246].map((cx, i) => (
                <circle
                  key={cx}
                  className="typing-dot"
                  style={{ animationDelay: `${i * 0.18}s` }}
                  cx={cx}
                  cy={152}
                  r={11.5}
                  fill="#FFFFFF"
                />
              ))}
            </g>
          </g>

          {/* Front pearl-white glass speech bubble with 5 3D golden stars */}
          <g className="layer" style={{ '--d': 13 }}>
            <g className="float-white" filter="url(#pfWhiteShadow)">
              <path
                d="M254 142 H502 Q538 142 538 178 V264 Q538 300 502 300 H448 L474 352 L396 300 H254 Q218 300 218 264 V178 Q218 142 254 142Z"
                fill="url(#pfWhiteBubble)"
                stroke="#FFFFFF"
                strokeWidth="3"
              />
              {/* Subtle soft cream shadow bar under stars */}
              <rect x="266" y="258" width="224" height="10" rx="5" fill="rgba(244, 232, 204, 0.55)" />
              {[-112, -56, 0, 56, 112].map((dx, i) => (
                <g key={dx} transform={`translate(${378 + dx} 214) scale(.95)`}>
                  <path
                    className="star"
                    style={{ animationDelay: `${i * 0.18}s` }}
                    d="M0-26 L7.6-9 L26-7.5 L12.4 4.6 L16.4 22.6 L0 13 L-16.4 22.6 L-12.4 4.6 L-26-7.5 L-7.6-9Z"
                    fill="url(#pfGold)"
                    stroke="#EAB308"
                    strokeWidth="1"
                    strokeLinejoin="round"
                  />
                  {/* Star top facet gloss */}
                  <path d="M0-22 L5.8-8.5 L18-7.4 L0-1Z" fill="rgba(255,255,255,0.35)" />
                </g>
              ))}
            </g>
          </g>

          {/* Floating teal circular success checkmark */}
          <g className="layer" style={{ '--d': 18 }}>
            <g className="float-check" filter="url(#pfTealShadow)">
              <circle cx="496" cy="86" r="29" fill="url(#pfTeal)" stroke="#FFFFFF" strokeWidth="3.5" />
              <path
                className="check"
                d="M483 87 L492.5 96.5 L510 76.5"
                fill="none"
                stroke="#FFFFFF"
                strokeWidth="5.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </g>
          </g>
        </svg>
      </div>

      <div className="copy">
        <div className="slides" aria-live="polite">
          {SLIDES.map((s, i) => (
            <div key={s.top} className={`slide ${i === slide ? 'on' : ''}`}>
              <h2>
                {s.top}
                <span>{s.bottom}</span>
              </h2>
              <p>{s.body}</p>
            </div>
          ))}
        </div>
        <div className="ctrl">
          <div className="dots" role="tablist">
            {SLIDES.map((s, i) => (
              <button
                key={s.top}
                type="button"
                className={i === slide ? 'on' : ''}
                onClick={() => setSlide(i)}
                aria-label={`Show slide ${i + 1}`}
              />
            ))}
          </div>
          <IconButton
            className="pp"
            size="small"
            onClick={() => setPlaying((p) => !p)}
            aria-label={playing ? 'Pause slideshow' : 'Play slideshow'}
          >
            {playing ? <Pause size={13} /> : <Play size={13} />}
          </IconButton>
        </div>
      </div>
    </section>
  );
}

const fieldSx = {
  '& .MuiOutlinedInput-root': {
    height: 48,
    borderRadius: '11px',
    background: 'rgba(255, 255, 255, 0.92)',
    fontFamily: 'inherit',
    fontSize: '0.92rem',
    transition: 'box-shadow 0.2s ease, border-color 0.2s ease, background 0.2s ease',
    '& fieldset': { borderColor: '#E4E5F0' },
    '&:hover fieldset': { borderColor: '#BDA2FF' },
    '&.Mui-focused fieldset': { borderColor: '#6F52FF', borderWidth: 1.5 },
    '&.Mui-focused': { boxShadow: '0 0 0 3px rgba(111,82,255,.14)', background: '#FFFFFF' },
  },
  '& .MuiInputAdornment-root': { color: '#7D829C' },
  '& .MuiFormHelperText-root': { mx: 0.5, mt: 0.4, fontSize: '0.75rem' },
};

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const timerRef = useRef(null);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(false);
  const [showPw, setShowPw] = useState(false);
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState('');
  const [infoMsg, setInfoMsg] = useState('');
  const [status, setStatus] = useState('idle'); // idle | loading | ok

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const validate = () => {
    const e = {};
    if (!email.trim()) e.email = 'Please enter your work email.';
    else if (!emailRe.test(email.trim())) e.email = 'Enter a valid email address.';
    if (!password) e.password = 'Please enter your password.';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (ev) => {
    ev.preventDefault();
    if (status !== 'idle') return;
    setApiError('');
    setInfoMsg('');
    if (!validate()) return;
    setStatus('loading');
    try {
      const user = await login({ email: email.trim(), password, remember });
      setStatus('ok');
      setPassword('');
      const from = location.state?.from;
      const target = from && from !== '/login' ? from : homePathFor(user);
      timerRef.current = setTimeout(() => {
        navigate(target, { replace: true });
      }, 900);
    } catch (err) {
      setStatus('idle');
      setApiError(err?.message || 'Something went wrong. Please try again.');
      setPassword('');
    }
  };

  const handleForgotPassword = () => {
    setApiError('');
    setInfoMsg('To reset your password, contact your ProFeed workspace administrator or HR team.');
  };

  const handleHelp = () => {
    setApiError('');
    setInfoMsg('Need help signing in? Contact your manager or HR administrator.');
  };

  return (
    <div className="pf-login">
      <div className="mesh" aria-hidden="true" />
      <svg className="waves" viewBox="0 0 1200 160" preserveAspectRatio="none" aria-hidden="true">
        <path
          d="M0,84 C200,26 420,132 660,80 C860,36 1040,70 1200,52 L1200,160 L0,160 Z"
          fill="rgba(255,255,255,0.34)"
        />
        <path
          d="M0,112 C240,150 480,62 760,108 C940,136 1080,102 1200,96 L1200,160 L0,160 Z"
          fill="rgba(205,244,244,0.42)"
        />
        <path
          d="M0,134 C280,102 580,152 860,126 C1020,112 1120,122 1200,120 L1200,160 L0,160 Z"
          fill="rgba(255,255,255,0.36)"
        />
      </svg>

      <IllustrationPanel />

      <section className="side">
        <div className="mobile-logo">
          <span className="logo-mark">
            <MessageSquareText size={19} color="#fff" />
          </span>
          ProFeed
        </div>

        <div className="main">
          <form className="form" onSubmit={handleSubmit} noValidate>
            <h1>
              Welcome back<span className="accent"></span>
            </h1>
            <p className="sub">Sign in to your ProFeed workspace.</p>

            {apiError && (
              <Alert severity="error" sx={{ mb: 2, borderRadius: '11px' }}>
                {apiError}
              </Alert>
            )}

            {infoMsg && !apiError && (
              <Alert severity="info" sx={{ mb: 2, borderRadius: '11px' }} onClose={() => setInfoMsg('')}>
                {infoMsg}
              </Alert>
            )}

            <div className="field-group">
              <label className="field-label" htmlFor="login-email">
                Work Email
              </label>
              <TextField
                id="login-email"
                fullWidth
                placeholder="you@company.com"
                type="email"
                autoComplete="username"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (errors.email) setErrors((prev) => ({ ...prev, email: '' }));
                }}
                error={!!errors.email}
                helperText={errors.email || undefined}
                sx={fieldSx}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Mail size={18} />
                    </InputAdornment>
                  ),
                }}
              />
            </div>

            <div className="field-group">
              <label className="field-label" htmlFor="login-password">
                Password
              </label>
              <TextField
                id="login-password"
                fullWidth
                placeholder="Enter your password"
                type={showPw ? 'text' : 'password'}
                autoComplete="current-password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (errors.password) setErrors((prev) => ({ ...prev, password: '' }));
                }}
                error={!!errors.password}
                helperText={errors.password || undefined}
                sx={fieldSx}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Lock size={18} />
                    </InputAdornment>
                  ),
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton
                        onClick={() => setShowPw((s) => !s)}
                        aria-label={showPw ? 'Hide password' : 'Show password'}
                        edge="end"
                        size="small"
                      >
                        {showPw ? <EyeOff size={18} /> : <Eye size={18} />}
                      </IconButton>
                    </InputAdornment>
                  ),
                }}
              />
            </div>

            <div className="opts">
              <FormControlLabel
                control={
                  <Checkbox
                    size="small"
                    checked={remember}
                    onChange={(e) => setRemember(e.target.checked)}
                    sx={{ color: '#C9C7DF', '&.Mui-checked': { color: '#6F52FF' } }}
                  />
                }
                label="Keep me signed in"
                sx={{ '& .MuiFormControlLabel-label': { fontSize: '13px', color: '#4E5470' } }}
              />
              <Link component="button" type="button" underline="none" onClick={handleForgotPassword} className="forgot">
                Forgot password?
              </Link>
            </div>

            <button
              type="submit"
              className={`btn ${status}`}
              disabled={status !== 'idle'}
              aria-busy={status === 'loading'}
            >
              {status === 'idle' && (
                <>
                  Sign in <ArrowRight className="arrow" size={18} />
                </>
              )}
              {status === 'loading' && (
                <span className="loading">
                  <span className="stars" aria-hidden="true">
                    {[0, 1, 2, 3, 4].map((i) => (
                      <span key={i} style={{ animationDelay: `${i * 0.12}s` }}>
                        ★
                      </span>
                    ))}
                  </span>
                  Signing in...
                </span>
              )}
              {status === 'ok' && (
                <>
                  <Check size={20} /> Signed in
                </>
              )}
            </button>
          </form>
        </div>

        <footer>
          <span>&copy; {new Date().getFullYear()} ProFeed</span>
          <Link component="button" type="button" underline="none" onClick={handleHelp} className="help">
            Need help?
          </Link>
        </footer>
      </section>
    </div>
  );
}
