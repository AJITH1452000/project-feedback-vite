import { useCallback, useEffect, useRef, useState } from 'react';
import Box from '@mui/material/Box';
import {
  checkDraw,
  dotBounce,
  floatCheckBadge,
  floatLeftBubble,
  floatRightBubble,
  floatShadow,
  login as loginStyles,
  particleFloat,
  starActivate,
  twinkle,
  waveDrift,
} from '../../styles/login.js';

const STAR_INDICES = [0, 1, 2, 3, 4];

const PARTICLES = [
  { cx: 92, cy: 76, r: 5, fill: 'rgba(255,255,255,0.65)', delay: '0s', dur: '7s' },
  { cx: 404, cy: 84, r: 4, fill: 'rgba(16,170,165,0.38)', delay: '1.2s', dur: '8s' },
  { cx: 74, cy: 238, r: 3.5, fill: 'rgba(104,80,232,0.32)', delay: '0.6s', dur: '6.5s' },
  { cx: 416, cy: 214, r: 6, fill: 'rgba(255,255,255,0.55)', delay: '2s', dur: '9s' },
];

const SPARKLES = [
  { x: 112, y: 118, scale: 0.9, delay: '0.2s' },
  { x: 382, y: 108, scale: 1.05, delay: '1.1s' },
  { x: 344, y: 266, scale: 0.72, delay: '2.1s' },
];

function Sparkle({ x, y, scale = 1, delay = '0s' }) {
  return (
    <Box
      component="g"
      sx={{
        transformOrigin: `${x}px ${y}px`,
        animation: `${twinkle} 3.6s ease-in-out ${delay} infinite`,
        '@media (prefers-reduced-motion: reduce)': { animation: 'none' },
      }}
    >
      <path
        d={`M ${x} ${y - 9 * scale} Q ${x} ${y} ${x + 9 * scale} ${y} Q ${x} ${y} ${x} ${y + 9 * scale} Q ${x} ${y} ${x - 9 * scale} ${y} Q ${x} ${y} ${x} ${y - 9 * scale} Z`}
        fill="#FFFFFF"
        opacity="0.92"
      />
    </Box>
  );
}

/**
 * 3D-style animated employee feedback illustration with mouse parallax.
 */
export default function FeedbackIllustration() {
  const stageRef = useRef(null);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return undefined;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const handler = (event) => setReducedMotion(event.matches);
    mq.addEventListener?.('change', handler);
    return () => mq.removeEventListener?.('change', handler);
  }, []);

  const handleMove = useCallback(
    (event) => {
      if (reducedMotion || !stageRef.current) return;
      const rect = stageRef.current.getBoundingClientRect();
      const nx = (event.clientX - rect.left) / rect.width - 0.5;
      const ny = (event.clientY - rect.top) / rect.height - 0.5;
      setOffset({ x: nx * 16, y: ny * 12 });
    },
    [reducedMotion],
  );

  const handleLeave = useCallback(() => setOffset({ x: 0, y: 0 }), []);

  return (
    <Box
      ref={stageRef}
      sx={loginStyles.illustrationStage}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      aria-hidden="true"
    >
      {/* Flowing translucent ambient wave behind illustration */}
      <Box
        component="svg"
        viewBox="0 0 600 180"
        preserveAspectRatio="none"
        sx={{
          position: 'absolute',
          bottom: -14,
          left: -24,
          width: 'calc(100% + 48px)',
          height: 150,
          opacity: 0.45,
          pointerEvents: 'none',
          animation: `${waveDrift} 13s ease-in-out infinite`,
          '@media (prefers-reduced-motion: reduce)': { animation: 'none' },
        }}
      >
        <path
          d="M0,90 C120,145 240,35 360,95 C460,142 540,65 600,90 L600,180 L0,180 Z"
          fill="rgba(255,255,255,0.55)"
        />
        <path
          d="M0,120 C140,70 280,165 420,105 C500,72 560,118 600,110 L600,180 L0,180 Z"
          fill="rgba(154,232,235,0.32)"
        />
      </Box>

      <Box
        sx={{
          ...loginStyles.parallaxInner,
          transform: `translate3d(${offset.x}px, ${offset.y}px, 0) rotateY(${offset.x * 0.25}deg) rotateX(${-offset.y * 0.25}deg)`,
        }}
      >
        {/* Background decorative curves, particles & sparkles */}
        <Box
          component="svg"
          viewBox="0 0 480 330"
          sx={{ position: 'absolute', inset: 0, width: '100%', height: '100%', overflow: 'visible' }}
        >
          <defs>
            <linearGradient id="pfCurve" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="rgba(104,80,232,0.22)" />
              <stop offset="100%" stopColor="rgba(16,170,165,0.26)" />
            </linearGradient>
            <radialGradient id="pfShadow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="rgba(48, 38, 128, 0.26)" />
              <stop offset="100%" stopColor="rgba(48, 38, 128, 0)" />
            </radialGradient>
            <linearGradient id="pfGold" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FDE68A" />
              <stop offset="45%" stopColor="#FBBF24" />
              <stop offset="100%" stopColor="#D97706" />
            </linearGradient>
          </defs>

          {/* Fine curved lines */}
          <path
            d="M42,205 C90,90 250,42 426,138"
            fill="none"
            stroke="url(#pfCurve)"
            strokeWidth="1.5"
            strokeDasharray="6 6"
          />
          <path d="M88,266 C188,308 320,290 408,196" fill="none" stroke="rgba(255,255,255,0.65)" strokeWidth="1.5" />

          {/* Floating particles */}
          {PARTICLES.map((p, idx) => (
            <Box
              component="circle"
              key={idx}
              cx={p.cx}
              cy={p.cy}
              r={p.r}
              fill={p.fill}
              sx={{
                animation: `${particleFloat} ${p.dur} ease-in-out ${p.delay} infinite`,
                '@media (prefers-reduced-motion: reduce)': { animation: 'none' },
              }}
            />
          ))}

          {/* White twinkling sparkles */}
          {SPARKLES.map((s, idx) => (
            <Sparkle key={idx} x={s.x} y={s.y} scale={s.scale} delay={s.delay} />
          ))}
        </Box>

        {/* Soft elliptical shadow below illustration */}
        <Box
          sx={{
            position: 'absolute',
            bottom: 18,
            left: '50%',
            width: 290,
            height: 28,
            borderRadius: '50%',
            background: 'radial-gradient(ellipse at center, rgba(64,51,180,0.28) 0%, rgba(64,51,180,0) 72%)',
            animation: `${floatShadow} 5.6s ease-in-out infinite`,
            '@media (prefers-reduced-motion: reduce)': { animation: 'none' },
          }}
        />

        {/* FIRST SPEECH BUBBLE — Large purple 3D gradient bubble with typing dots */}
        <Box
          sx={{
            position: 'absolute',
            left: { md: '6%', lg: '8%' },
            top: { md: '14%', lg: '13%' },
            width: { md: 230, lg: 262 },
            height: { md: 132, lg: 148 },
            borderRadius: '34px 34px 34px 10px',
            background: 'linear-gradient(145deg, #9880FF 0%, #6850E8 55%, #4A35C6 100%)',
            boxShadow:
              '0 26px 48px rgba(74, 53, 198, 0.34), inset 0 2px 3px rgba(255,255,255,0.45), inset 0 -6px 14px rgba(32,20,104,0.24)',
            border: '1px solid rgba(255,255,255,0.28)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 1.5,
            animation: `${floatLeftBubble} 5.6s ease-in-out infinite`,
            '@media (prefers-reduced-motion: reduce)': { animation: 'none', transform: 'rotate(-6deg)' },
            '&::before': {
              content: '""',
              position: 'absolute',
              top: 10,
              left: 20,
              right: 28,
              height: '28%',
              borderRadius: '999px',
              background: 'linear-gradient(180deg, rgba(255,255,255,0.34) 0%, rgba(255,255,255,0) 100%)',
              pointerEvents: 'none',
            },
          }}
        >
          {/* Tail */}
          <Box
            sx={{
              position: 'absolute',
              bottom: -14,
              left: 26,
              width: 28,
              height: 28,
              borderRadius: '6px',
              background: 'linear-gradient(145deg, #5A43D8 0%, #4A35C6 100%)',
              transform: 'rotate(24deg) skewX(-18deg)',
              boxShadow: '6px 10px 18px rgba(74,53,198,0.22)',
              zIndex: -1,
            }}
          />

          {/* Three bouncing white typing dots */}
          {[0, 1, 2].map((dotIdx) => (
            <Box
              key={dotIdx}
              sx={{
                width: { md: 13, lg: 15 },
                height: { md: 13, lg: 15 },
                borderRadius: '50%',
                bgcolor: '#FFFFFF',
                boxShadow: '0 3px 8px rgba(20, 14, 70, 0.25)',
                animation: `${dotBounce} 1.5s ease-in-out ${dotIdx * 180}ms infinite`,
                '@media (prefers-reduced-motion: reduce)': { animation: 'none' },
              }}
            />
          ))}
        </Box>

        {/* SECOND SPEECH BUBBLE — Pearl-white frosted glass with 5 3D golden stars */}
        <Box
          sx={{
            position: 'absolute',
            right: { md: '6%', lg: '8%' },
            bottom: { md: '19%', lg: '20%' },
            width: { md: 248, lg: 284 },
            height: { md: 112, lg: 126 },
            borderRadius: '32px 32px 10px 32px',
            background:
              'linear-gradient(145deg, rgba(255,255,255,0.94) 0%, rgba(246,248,255,0.88) 65%, rgba(235,244,252,0.86) 100%)',
            backdropFilter: 'blur(18px)',
            border: '1.5px solid rgba(255,255,255,0.95)',
            boxShadow:
              '0 28px 52px rgba(23, 28, 53, 0.14), 0 8px 18px rgba(104, 80, 232, 0.1), inset 0 2px 4px rgba(255,255,255,1)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: { md: 0.75, lg: 1 },
            px: 2.25,
            zIndex: 2,
            animation: `${floatRightBubble} 5.9s ease-in-out infinite`,
            '@media (prefers-reduced-motion: reduce)': { animation: 'none', transform: 'rotate(5deg)' },
          }}
        >
          {/* Bubble tail */}
          <Box
            sx={{
              position: 'absolute',
              bottom: -12,
              right: 28,
              width: 24,
              height: 24,
              borderRadius: '5px',
              background: 'rgba(241,246,254,0.94)',
              borderRight: '1px solid rgba(255,255,255,0.95)',
              borderBottom: '1px solid rgba(255,255,255,0.95)',
              transform: 'rotate(-20deg) skewX(16deg)',
              boxShadow: '4px 10px 18px rgba(23,28,53,0.08)',
              zIndex: -1,
            }}
          />

          {/* Exactly five 3D golden stars */}
          {STAR_INDICES.map((idx) => (
            <Box
              component="svg"
              key={idx}
              viewBox="0 0 36 36"
              sx={{
                width: { md: 32, lg: 37 },
                height: { md: 32, lg: 37 },
                flexShrink: 0,
                transformOrigin: 'center',
                animation: `${starActivate} 5s ease-in-out ${idx * 180}ms infinite`,
                '@media (prefers-reduced-motion: reduce)': { animation: 'none' },
              }}
            >
              <path
                d="M18 3.2 L22.45 12.2 L32.4 13.65 L25.2 20.66 L26.9 30.58 L18 25.9 L9.1 30.58 L10.8 20.66 L3.6 13.65 L13.55 12.2 Z"
                fill="url(#pfGold)"
                stroke="#F59E0B"
                strokeWidth="0.6"
                strokeLinejoin="round"
              />
              {/* Glossy gold highlight facet */}
              <path
                d="M18 4.8 L21.4 12.3 L28.2 13.4 L18 17.6 Z"
                fill="rgba(255,255,255,0.42)"
              />
            </Box>
          ))}
        </Box>

        {/* FLOATING TEAL CIRCULAR SUCCESS CHECKMARK */}
        <Box
          sx={{
            position: 'absolute',
            right: { md: '11%', lg: '14%' },
            top: { md: '10%', lg: '10%' },
            width: { md: 58, lg: 66 },
            height: { md: 58, lg: 66 },
            borderRadius: '50%',
            background: 'linear-gradient(145deg, #2DD4BF 0%, #10AAA5 58%, #079E83 100%)',
            boxShadow:
              '0 18px 34px rgba(16, 170, 165, 0.36), 0 0 0 6px rgba(16, 170, 165, 0.14), inset 0 2px 3px rgba(255,255,255,0.45)',
            display: 'grid',
            placeItems: 'center',
            zIndex: 3,
            animation: `${floatCheckBadge} 5.2s ease-in-out infinite`,
            '@media (prefers-reduced-motion: reduce)': { animation: 'none' },
          }}
        >
          <Box
            component="svg"
            viewBox="0 0 28 28"
            sx={{
              width: { md: 28, lg: 31 },
              height: { md: 28, lg: 31 },
              '& path': {
                strokeDasharray: 32,
                strokeDashoffset: 32,
                animation: `${checkDraw} 700ms cubic-bezier(0.22, 1, 0.36, 1) 250ms forwards`,
                '@media (prefers-reduced-motion: reduce)': {
                  strokeDashoffset: 0,
                  animation: 'none',
                },
              },
            }}
          >
            <path
              d="M6.5 14.5 L11.8 19.6 L21.8 9"
              fill="none"
              stroke="#FFFFFF"
              strokeWidth="3.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </Box>
        </Box>
      </Box>
    </Box>
  );
}
