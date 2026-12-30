import { useMemo, useState } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { alpha, useTheme } from '@mui/material/styles';
import { peopleSkills as peopleSkillStyles } from '../../../styles/peopleSkills.js';

const W = 720;
const H = 250;
const PAD = { top: 34, right: 24, bottom: 38, left: 24 };

function buildSmoothPath(points) {
  if (!points.length) return '';
  if (points.length === 1) return `M ${points[0].x} ${points[0].y}`;
  let d = `M ${points[0].x} ${points[0].y}`;
  for (let i = 0; i < points.length - 1; i += 1) {
    const p0 = points[i];
    const p1 = points[i + 1];
    const cx = (p0.x + p1.x) / 2;
    d += ` C ${cx} ${p0.y}, ${cx} ${p1.y}, ${p1.x} ${p1.y}`;
  }
  return d;
}

export default function PerformanceChart({ distribution, selectedInterval, onSelectInterval }) {
  const theme = useTheme();
  const [hovered, setHovered] = useState(null);

  const innerW = W - PAD.left - PAD.right;
  const innerH = H - PAD.top - PAD.bottom;
  const maxCount = useMemo(() => Math.max(2, ...distribution.map((d) => d.count)), [distribution]);

  const points = useMemo(() => {
    const step = innerW / Math.max(1, distribution.length);
    return distribution.map((d, i) => {
      const x = PAD.left + step * i + step / 2;
      const ratio = d.count / maxCount;
      const barH = Math.max(d.count > 0 ? 12 : 4, ratio * innerH);
      const y = PAD.top + innerH - barH;
      return { ...d, x, y, barH, barW: Math.min(44, step * 0.56) };
    });
  }, [distribution, innerW, innerH, maxCount]);

  const linePath = useMemo(() => buildSmoothPath(points), [points]);
  const areaPath = useMemo(() => {
    if (!points.length) return '';
    const baseY = PAD.top + innerH;
    return `${linePath} L ${points[points.length - 1].x} ${baseY} L ${points[0].x} ${baseY} Z`;
  }, [linePath, points, innerH]);

  const total = useMemo(() => distribution.reduce((sum, d) => sum + d.count, 0), [distribution]);
  const activeItem = hovered || (selectedInterval ? distribution.find((d) => d.key === selectedInterval) : null);

  const colorFor = (tone) => {
    if (tone === 'warning') return theme.palette.warning.main;
    if (tone === 'success') return theme.palette.success.main;
    return theme.palette.primary.main;
  };

  return (
    <Box sx={peopleSkillStyles.chartWrap}>
      <Box sx={peopleSkillStyles.chartHead}>
        <Box sx={peopleSkillStyles.legendRow}>
          <Box sx={peopleSkillStyles.legendItem}>
            <Box sx={peopleSkillStyles.legendDot('warning')} />
            <Typography variant="caption" color="text.secondary">
              Below Expectations
            </Typography>
          </Box>
          <Box sx={peopleSkillStyles.legendItem}>
            <Box sx={peopleSkillStyles.legendDot('primary')} />
            <Typography variant="caption" color="text.secondary">
              Meets Expectations
            </Typography>
          </Box>
          <Box sx={peopleSkillStyles.legendItem}>
            <Box sx={peopleSkillStyles.legendDot('success')} />
            <Typography variant="caption" color="text.secondary">
              Top Performers
            </Typography>
          </Box>
        </Box>
        <Box sx={[peopleSkillStyles.chartTooltip, !activeItem && peopleSkillStyles.chartTooltipHidden]}>
          <Typography variant="caption">
            {activeItem
              ? `${activeItem.label}: ${activeItem.count} ${activeItem.count === 1 ? 'employee' : 'employees'}${total ? ` (${Math.round((activeItem.count / total) * 100)}%)` : ''}`
              : '0–0: 0 employees'}
          </Typography>
        </Box>
      </Box>

      <Box
        component="svg"
        viewBox={`0 0 ${W} ${H}`}
        width="100%"
        role="img"
        aria-label="Performance distribution chart"
      >
        <defs>
          <linearGradient id="profeedBellArea" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={theme.palette.primary.main} stopOpacity="0.22" />
            <stop offset="100%" stopColor={theme.palette.primary.main} stopOpacity="0.02" />
          </linearGradient>
        </defs>

        {[0.25, 0.5, 0.75, 1].map((frac) => {
          const y = PAD.top + innerH - frac * innerH;
          return (
            <line
              key={frac}
              x1={PAD.left}
              x2={W - PAD.right}
              y1={y}
              y2={y}
              stroke={theme.palette.surface.border}
              strokeDasharray="4 4"
            />
          );
        })}

        {areaPath && <path d={areaPath} fill="url(#profeedBellArea)" />}

        {points.map((pt) => {
          const col = colorFor(pt.tone);
          const isSelected = selectedInterval === pt.key;
          const isHovered = hovered?.key === pt.key;
          return (
            <g
              key={pt.key}
              style={{ cursor: 'pointer' }}
              onClick={() => onSelectInterval?.(isSelected ? null : pt.key)}
              onMouseEnter={() => setHovered(pt)}
              onMouseLeave={() => setHovered(null)}
            >
              <rect
                x={pt.x - innerW / distribution.length / 2}
                y={PAD.top - 24}
                width={innerW / distribution.length}
                height={innerH + 46}
                fill="transparent"
              />
              <rect
                x={pt.x - pt.barW / 2}
                y={pt.y}
                width={pt.barW}
                height={pt.barH}
                rx={10}
                fill={alpha(col, isSelected ? 0.34 : isHovered ? 0.28 : 0.18)}
                stroke={isSelected || isHovered ? col : 'transparent'}
                strokeWidth={1.5}
              />
              <text
                x={pt.x}
                y={pt.y - 10}
                textAnchor="middle"
                fill={theme.palette.text.primary}
                fontSize="12"
                fontWeight="700"
              >
                {pt.count}
              </text>
              <text
                x={pt.x}
                y={H - 12}
                textAnchor="middle"
                fill={isSelected ? theme.palette.primary.main : theme.palette.text.secondary}
                fontSize="11"
                fontWeight={isSelected ? '700' : '500'}
              >
                {pt.label}
              </text>
            </g>
          );
        })}

        {linePath && (
          <path
            d={linePath}
            fill="none"
            stroke={theme.palette.primary.main}
            strokeWidth={3}
            strokeLinecap="round"
            style={{ pointerEvents: 'none' }}
          />
        )}

        {points.map((pt) => {
          const col = colorFor(pt.tone);
          const isSelected = selectedInterval === pt.key;
          return (
            <circle
              key={`dot-${pt.key}`}
              cx={pt.x}
              cy={pt.y}
              r={isSelected ? 6 : 4.5}
              fill={theme.palette.background.paper}
              stroke={col}
              strokeWidth={2.5}
              style={{ pointerEvents: 'none' }}
            />
          );
        })}
      </Box>
    </Box>
  );
}
