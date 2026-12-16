import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { Box, Button, Stack, Table, TableBody, TableCell, TableHead, TableRow, Typography } from '@mui/material';
import { useTheme } from '@mui/material/styles';

import { formatScaled, moneyUnit } from '@/utils';

import { monthLabel } from '../monthLabel';

// رنگ‌های دو سری با اعتبارسنجی پالت (آبی/نارنجی) برای حالت روشن و تیره
const COLORS = {
  light: { mine: '#1565C0', network: '#F47230' },
  dark: { mine: '#2370CD', network: '#E76624' },
};

const W = 640;
const H = 220;
const PAD = { top: 18, right: 12, bottom: 30, left: 62 };
const PLOT_W = W - PAD.left - PAD.right;
const PLOT_H = H - PAD.top - PAD.bottom;
const BAR_MAX = 24;
const GAP = 2;

// ستون با گوشه‌ی گرد در سرِ داده و لبه‌ی صاف روی خط پایه
const barPath = (x, y, w, h) => {
  const r = Math.min(4, w / 2, h);
  if (h <= 0) return '';
  return `M${x},${y + r} Q${x},${y} ${x + r},${y} H${x + w - r} Q${x + w},${y} ${x + w},${y + r} V${y + h} H${x} Z`;
};

// ✅ مقایسه‌ی پورسانت ماهانه‌ی بازاریاب با میانگین همه‌ی بازاریابان فعال
const CommissionComparisonChart = ({ points = [] }) => {
  const { t } = useTranslation();
  const theme = useTheme();
  const mode = theme.palette.mode === 'dark' ? 'dark' : 'light';
  const color = COLORS[mode];
  const palette = (theme.vars || theme).palette;
  const grid = palette.divider;
  const text = palette.text.secondary;
  const surface = palette.background.paper;

  const [hover, setHover] = useState(null);
  const [showTable, setShowTable] = useState(false);

  const max = Math.max(1, ...points.map((p) => Math.max(p.myCommission, p.networkAverage)));
  const scale = (v) => (v / max) * PLOT_H;
  const slot = PLOT_W / Math.max(1, points.length);
  const barW = Math.min(BAR_MAX, (slot - 16 - GAP) / 2);
  const groupW = barW * 2 + GAP;

  const ticks = [0, 0.25, 0.5, 0.75, 1].map((p) => Math.round(max * p));
  const active = hover == null ? null : points[hover];

  return (
    <Stack spacing={1.5}>
      <Stack direction="row" spacing={2} flexWrap="wrap" useFlexGap alignItems="center">
        <Stack direction="row" spacing={0.75} alignItems="center">
          <Box sx={{ width: 10, height: 10, borderRadius: '2px', bgcolor: color.mine }} />
          <Typography variant="caption" sx={{ color: text }}>{t('پورسانت من')}</Typography>
        </Stack>
        <Stack direction="row" spacing={0.75} alignItems="center">
          <Box sx={{ width: 10, height: 10, borderRadius: '2px', bgcolor: color.network }} />
          <Typography variant="caption" sx={{ color: text }}>{t('میانگین همه بازاریابان')}</Typography>
        </Stack>
        <Box sx={{ flexGrow: 1 }} />
        <Typography variant="caption" sx={{ color: text }}>
          {active
            ? `${monthLabel(active, t)} — ${t('من')}: ${formatScaled(active.myCommission)} · ${t('میانگین')}: ${formatScaled(active.networkAverage)} ${moneyUnit()}`
            : t('برای جزئیات، روی ستون‌ها بروید.')}
        </Typography>
        <Button size="small" onClick={() => setShowTable((v) => !v)}>
          {showTable ? t('بستن جدول') : t('نمایش جدول')}
        </Button>
      </Stack>

      <Box dir="ltr" sx={{ position: 'relative' }}>
        <Box component="svg" viewBox={`0 0 ${W} ${H}`} sx={{ width: '100%', height: 'auto', display: 'block' }}>
          {/* واحد محور عمودی (مثلاً «میلیون تومان») */}
          <text x={4} y={10} textAnchor="start" fontSize="10" fill={text}>{moneyUnit()}</text>
          {ticks.map((tick) => {
            const y = PAD.top + PLOT_H - scale(tick);
            return (
              <g key={tick}>
                <line x1={PAD.left} x2={W - PAD.right} y1={y} y2={y} stroke={grid} strokeWidth="1" />
                <text x={PAD.left - 8} y={y + 4} textAnchor="end" fontSize="11" fill={text}>
                  {formatScaled(tick, { decimals: 1 })}
                </text>
              </g>
            );
          })}

          {points.map((point, index) => {
            const groupX = PAD.left + index * slot + (slot - groupW) / 2;
            const baseY = PAD.top + PLOT_H;
            const mineH = scale(point.myCommission);
            const netH = scale(point.networkAverage);
            const isHover = hover === index;
            return (
              <g key={point.month}
                onMouseEnter={() => setHover(index)}
                onMouseLeave={() => setHover(null)}
                onFocus={() => setHover(index)}
                onBlur={() => setHover(null)}
                tabIndex={0}
                role="img"
                aria-label={`${monthLabel(point, t)}: ${t('پورسانت من')} ${formatScaled(point.myCommission)}, ${t('میانگین')} ${formatScaled(point.networkAverage)} ${moneyUnit()}`}
              >
                {/* ناحیه‌ی هدف بزرگ‌تر از ستون برای هاور و کیبورد */}
                <rect x={PAD.left + index * slot} y={PAD.top} width={slot} height={PLOT_H}
                  fill="transparent" stroke="none" />
                <path d={barPath(groupX, baseY - mineH, barW, mineH)} fill={color.mine}
                  opacity={hover == null || isHover ? 1 : 0.45}
                  stroke={surface} strokeWidth={isHover ? 2 : 0} />
                <path d={barPath(groupX + barW + GAP, baseY - netH, barW, netH)} fill={color.network}
                  opacity={hover == null || isHover ? 1 : 0.45}
                  stroke={surface} strokeWidth={isHover ? 2 : 0} />
                <text x={PAD.left + index * slot + slot / 2} y={H - 10} textAnchor="middle" fontSize="11" fill={text}>
                  {monthLabel(point, t, false)}
                </text>
              </g>
            );
          })}

          <line x1={PAD.left} x2={W - PAD.right} y1={PAD.top + PLOT_H} y2={PAD.top + PLOT_H}
            stroke={text} strokeWidth="1" />
        </Box>
      </Box>

      {showTable && (
        <Box sx={{ overflowX: 'auto' }}>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>{t('ماه')}</TableCell>
                <TableCell align="left">{t('پورسانت من')} ({moneyUnit()})</TableCell>
                <TableCell align="left">{t('میانگین همه بازاریابان')} ({moneyUnit()})</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {points.map((point) => (
                <TableRow key={point.month}>
                  <TableCell>{monthLabel(point, t)}</TableCell>
                  <TableCell>{formatScaled(point.myCommission)}</TableCell>
                  <TableCell>{formatScaled(point.networkAverage)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Box>
      )}
    </Stack>
  );
};

export default CommissionComparisonChart;
