import { useEffect, useId, useState } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { useTheme } from '@mui/material/styles';
import AnimatedNumber from './AnimatedNumber.jsx';
import { formatNumber, formatPct } from '../executiveHelpers.js';
import { overviewRowStyles } from '../../../styles/executiveDashboard.js';

const SIZE = 220;
const CENTER = SIZE / 2;
const RADIUS = 80;
const STROKE = 18;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;
const GAP = 10;

export default function FeedbackDonutChart({
  total = 0,
  completed = 0,
  upcoming = 0,
  overdue = 0,
  completionPct = 0,
  activeSegment = null,
  onHoverSegment,
}) {
  const theme = useTheme();
  const gradientId = useId().replace(/:/g, '');
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const id = requestAnimationFrame(() => setMounted(true));
    return () => cancelAnimationFrame(id);
  }, []);

  const rawSegments = [
    {
      key: 'completed',
      label: 'Completed',
      count: completed,
      color: `url(#${gradientId})`,
      tone: 'primary',
    },
    {
      key: 'upcoming',
      label: 'Upcoming',
      count: upcoming,
      color: theme.palette.secondary.main,
      tone: 'secondary',
    },
    {
      key: 'overdue',
      label: 'Overdue',
      count: overdue,
      color: theme.palette.warning.main,
      tone: 'warning',
    },
  ].filter((seg) => seg.count > 0);

  const visibleCount = rawSegments.length;
  const usableGap = visibleCount > 1 ? GAP : 0;

  let cumulativeOffset = 0;
  const computedSegments =
    total > 0
      ? rawSegments.map((seg) => {
          const share = seg.count / total;
          const rawLen = share * CIRCUMFERENCE;
          const drawLen = Math.max(4, rawLen - usableGap);
          const startOffset = cumulativeOffset;
          cumulativeOffset += rawLen;
          return {
            ...seg,
            sharePct: share * 100,
            drawLen,
            startOffset,
          };
        })
      : [];

  const hovered = computedSegments.find((seg) => seg.key === activeSegment);

  // Subtle outer dotted circular markings (48 dots)
  const ticks = Array.from({ length: 48 }, (_, index) => {
    const angle = (index / 48) * 360 - 90;
    const rad = (angle * Math.PI) / 180;
    const outerR = RADIUS + STROKE / 2 + 12;
    return {
      key: index,
      cx: CENTER + Math.cos(rad) * outerR,
      cy: CENTER + Math.sin(rad) * outerR,
    };
  });

  return (
    <Box
      sx={overviewRowStyles.donutWrap}
      role="img"
      aria-label={`Feedback completion ${formatPct(completionPct)}: ${completed} completed, ${upcoming} upcoming, ${overdue} overdue out of ${total} total review assignments`}
    >
      <svg width={SIZE} height={SIZE} viewBox={`0 0 ${SIZE} ${SIZE}`} style={{ overflow: 'visible' }}>
        <defs>
          <linearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={theme.palette.primary.light} />
            <stop offset="100%" stopColor={theme.palette.primary.main} />
          </linearGradient>
        </defs>

        {/* Subtle outer dotted markings */}
        <g aria-hidden="true">
          {ticks.map((tick) => (
            <circle
              key={tick.key}
              cx={tick.cx}
              cy={tick.cy}
              r={tick.key % 4 === 0 ? 1.7 : 1.05}
              fill={theme.palette.surface.borderStrong}
              opacity={tick.key % 4 === 0 ? 0.9 : 0.45}
            />
          ))}
        </g>

        {/* Thin inner circular border */}
        <circle
          cx={CENTER}
          cy={CENTER}
          r={RADIUS - STROKE / 2 - 8}
          fill="none"
          stroke={theme.palette.surface.border}
          strokeWidth={1}
          aria-hidden="true"
        />

        {/* Background track */}
        <circle
          cx={CENTER}
          cy={CENTER}
          r={RADIUS}
          fill="none"
          stroke={theme.palette.surface.muted}
          strokeWidth={STROKE}
        />

        {/* Animated rounded segments */}
        <g transform={`rotate(-90 ${CENTER} ${CENTER})`}>
          {computedSegments.map((seg) => {
            const isActive = activeSegment === seg.key;
            const isDimmed = Boolean(activeSegment && !isActive);
            const targetDashArray = mounted ? `${seg.drawLen} ${CIRCUMFERENCE}` : `0 ${CIRCUMFERENCE}`;
            return (
              <circle
                key={seg.key}
                cx={CENTER}
                cy={CENTER}
                r={RADIUS}
                fill="none"
                stroke={seg.color}
                strokeWidth={isActive ? STROKE + 4 : STROKE}
                strokeLinecap="round"
                strokeDasharray={targetDashArray}
                strokeDashoffset={-(seg.startOffset + usableGap / 2)}
                opacity={isDimmed ? 0.35 : 1}
                style={{
                  cursor: 'pointer',
                  transition: 'stroke-dasharray 760ms cubic-bezier(0.22, 1, 0.36, 1), stroke-width 180ms ease, opacity 180ms ease',
                }}
                onMouseEnter={() => onHoverSegment?.(seg.key)}
                onMouseLeave={() => onHoverSegment?.(null)}
              />
            );
          })}
        </g>
      </svg>

      {/* Center content */}
      <Box sx={overviewRowStyles.donutCenter}>
        <Typography
          sx={{
            fontWeight: 800,
            fontSize: '1.85rem',
            lineHeight: 1.05,
            letterSpacing: '-0.03em',
            color: 'text.primary',
            fontVariantNumeric: 'tabular-nums',
          }}
        >
          <AnimatedNumber value={completionPct} decimals={completionPct > 0 && completionPct < 100 ? 1 : 0} suffix="%" />
        </Typography>
        <Typography variant="caption" sx={{ fontWeight: 700, color: 'text.secondary', mt: 0.35 }}>
          Completed
        </Typography>
        <Typography variant="caption" sx={{ color: 'text.disabled', fontSize: '0.72rem', mt: 0.15 }}>
          {formatNumber(completed)} / {formatNumber(total)}
        </Typography>
      </Box>

      {/* Hover tooltip */}
      {hovered && (
        <Box sx={overviewRowStyles.donutTooltip}>
          {hovered.label}: {formatNumber(hovered.count)} ({formatPct(hovered.sharePct)})
        </Box>
      )}
    </Box>
  );
}
