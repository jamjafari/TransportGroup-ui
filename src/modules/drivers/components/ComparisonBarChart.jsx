import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { Box, Button, Stack, Table, TableBody, TableCell, TableHead, TableRow, Typography } from '@mui/material';
import { useTheme } from '@mui/material/styles';

import { formatNumber, formatScaled } from '@/utils';

// همان پالت اعتبارسنجی‌شده‌ی نمودار مقایسه‌ی بازاریاب (آبی/نارنجی) برای حالت روشن و تیره
const COLORS = {
  light: { mine: '#1565C0', fleet: '#F47230' },
  dark: { mine: '#2370CD', fleet: '#E76624' },
};

const W = 360;
const H = 190;
const PAD = { top: 14, right: 8, bottom: 28, left: 44 };
const PLOT_W = W - PAD.left - PAD.right;
const PLOT_H = H - PAD.top - PAD.bottom;
const GAP = 2;

// عدد گرد برای محور و جزئیات (حداکثر یک رقم اعشار)
const rounded = (value) => formatNumber(value, { maximumFractionDigits: 1 });

const barPath = (x, y, w, h) => {
  const r = Math.min(4, w / 2, h);
  if (h <= 0) return '';
  return `M${x},${y + r} Q${x},${y} ${x + r},${y} H${x + w - r} Q${x + w},${y} ${x + w},${y + r} V${y + h} H${x} Z`;
};

// ✅ مقایسه‌ی ماهانه‌ی خودروی راننده با میانگین ناوگان (دو سری، ستونی، یک محور)؛ مقدار ندارد ⇐ ستون نمایش داده نمی‌شود
// money ⇐ مقادیر مبلغ‌اند: محور و جزئیات با ضریب واحد پول (مثلاً میلیون تومان)؛ نام واحد را فراخوان زیر نمودار می‌نویسد
const ComparisonBarChart = ({ points = [], mineLabel, fleetLabel, money = false, format }) => {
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

  const max = Math.max(1, ...points.map((p) => Math.max(p.mine ?? 0, p.fleet ?? 0)));
  const scale = (v) => ((v ?? 0) / max) * PLOT_H;
  const slot = PLOT_W / Math.max(1, points.length);
  const barW = Math.max(4, Math.min(16, (slot - 10 - GAP) / 2));
  const groupW = barW * 2 + GAP;
  const ticks = [0, 0.5, 1].map((p) => max * p);
  const active = hover == null ? null : points[hover];
  const valueText = format ?? (money ? (v) => formatScaled(v) : rounded);
  const tickText = money ? (v) => formatScaled(v) : rounded;
  const show = (v) => (v == null ? '—' : valueText(v));

  return (
    <Stack spacing={1}>
      <Stack direction="row" spacing={1.5} flexWrap="wrap" useFlexGap alignItems="center">
        <Stack direction="row" spacing={0.5} alignItems="center">
          <Box sx={{ width: 10, height: 10, borderRadius: '2px', bgcolor: color.mine }} />
          <Typography variant="caption" sx={{ color: text }}>{mineLabel}</Typography>
        </Stack>
        <Stack direction="row" spacing={0.5} alignItems="center">
          <Box sx={{ width: 10, height: 10, borderRadius: '2px', bgcolor: color.fleet }} />
          <Typography variant="caption" sx={{ color: text }}>{fleetLabel}</Typography>
        </Stack>
        <Box sx={{ flexGrow: 1 }} />
        <Button size="small" onClick={() => setShowTable((v) => !v)}>
          {showTable ? t('بستن جدول') : t('نمایش جدول')}
        </Button>
      </Stack>

      <Typography variant="caption" sx={{ color: text, minHeight: 18 }}>
        {active ? `${active.label} — ${mineLabel}: ${show(active.mine)} · ${fleetLabel}: ${show(active.fleet)}` : t('برای جزئیات، روی ستون‌ها بزنید.')}
      </Typography>

      <Box dir="ltr">
        <Box component="svg" viewBox={`0 0 ${W} ${H}`} sx={{ width: '100%', height: 'auto', display: 'block' }}>
          {ticks.map((tick) => {
            const y = PAD.top + PLOT_H - scale(tick);
            return (
              <g key={tick}>
                <line x1={PAD.left} x2={W - PAD.right} y1={y} y2={y} stroke={grid} strokeWidth="1" />
                <text x={PAD.left - 6} y={y + 4} textAnchor="end" fontSize="10" fill={text}>{tickText(tick)}</text>
              </g>
            );
          })}
          {points.map((point, index) => {
            const groupX = PAD.left + index * slot + (slot - groupW) / 2;
            const baseY = PAD.top + PLOT_H;
            const mineH = scale(point.mine);
            const fleetH = scale(point.fleet);
            const isHover = hover === index;
            return (
              <g key={`${point.label}-${index}`}
                onMouseEnter={() => setHover(index)}
                onMouseLeave={() => setHover(null)}
                onClick={() => setHover(index)}
                onFocus={() => setHover(index)}
                onBlur={() => setHover(null)}
                tabIndex={0}
                role="img"
                aria-label={`${point.label}: ${mineLabel} ${show(point.mine)}, ${fleetLabel} ${show(point.fleet)}`}
              >
                <rect x={PAD.left + index * slot} y={PAD.top} width={slot} height={PLOT_H} fill="transparent" />
                <path d={barPath(groupX, baseY - mineH, barW, mineH)} fill={color.mine}
                  opacity={hover == null || isHover ? 1 : 0.45} stroke={surface} strokeWidth={isHover ? 2 : 0} />
                <path d={barPath(groupX + barW + GAP, baseY - fleetH, barW, fleetH)} fill={color.fleet}
                  opacity={hover == null || isHover ? 1 : 0.45} stroke={surface} strokeWidth={isHover ? 2 : 0} />
                <text x={PAD.left + index * slot + slot / 2} y={H - 9} textAnchor="middle" fontSize="10" fill={text}>
                  {point.label}
                </text>
              </g>
            );
          })}
          <line x1={PAD.left} x2={W - PAD.right} y1={PAD.top + PLOT_H} y2={PAD.top + PLOT_H} stroke={text} strokeWidth="1" />
        </Box>
      </Box>

      {showTable && (
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>{t('ماه')}</TableCell>
              <TableCell>{mineLabel}</TableCell>
              <TableCell>{fleetLabel}</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {points.map((point, index) => (
              <TableRow key={`${point.label}-${index}`}>
                <TableCell>{point.label}</TableCell>
                <TableCell>{show(point.mine)}</TableCell>
                <TableCell>{show(point.fleet)}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
    </Stack>
  );
};

export default ComparisonBarChart;
