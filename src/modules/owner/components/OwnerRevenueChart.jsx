import { memo, useState } from 'react';
import { useTranslation } from 'react-i18next';

import {
  Box, Button, Paper, Table, TableBody, TableCell, TableHead, TableRow, Typography,
} from '@mui/material';

import { formatNumber, formatScaled, moneyUnit } from '@/utils';

const W = 560;
const H = 220;
const PAD = { top: 24, right: 12, bottom: 30, left: 12 };
const GAP = 14;

// گوشه‌ی بالای میله گرد (۴px)، پایه‌ی صاف روی خط صفر
const barPath = (x, y, w, h) => {
  const r = Math.min(4, w / 2, h);
  return `M${x},${y + h} V${y + r} Q${x},${y} ${x + r},${y} H${x + w - r} Q${x + w},${y} ${x + w},${y + r} V${y + h} Z`;
};

// ✅ درآمد خالص شش ماه اخیر (یک سری: بدون راهنما، عنوان نام سری است). ماه‌ها در تقویم فعال از سرور می‌آیند.
const OwnerRevenueChart = ({ points = [] }) => {
  const { t } = useTranslation();
  const [hover, setHover] = useState(null);
  const [showTable, setShowTable] = useState(false);

  const max = Math.max(1, ...points.map((p) => Math.max(0, p.netRevenue)));
  const innerW = W - PAD.left - PAD.right;
  const innerH = H - PAD.top - PAD.bottom;
  const barW = points.length ? (innerW - GAP * (points.length - 1)) / points.length : 0;
  const y = (v) => PAD.top + innerH - (Math.max(0, v) / max) * innerH;
  const ticks = [0, 0.5, 1].map((f) => f * max);
  const label = (p) => `${t(p.name)} ${formatNumber(p.year).replace(/[,٬]/g, '')}`;

  return (
    <Paper variant="outlined" sx={{ p: 2, height: '100%' }}>
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1 }}>
        <Typography variant="subtitle2" fontWeight={700}>{t('درآمد خالص شش ماه اخیر ({{unit}})', { unit: moneyUnit() })}</Typography>
        <Button size="small" onClick={() => setShowTable((v) => !v)}>
          {showTable ? t('نمایش نمودار') : t('نمایش جدول')}
        </Button>
      </Box>

      {showTable ? (
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>{t('ماه')}</TableCell>
              <TableCell align="right">{t('درآمد')}</TableCell>
              <TableCell align="right">{t('استرداد')}</TableCell>
              <TableCell align="right">{t('درآمد خالص')}</TableCell>
              <TableCell align="right">{t('مشتری جدید')}</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {points.map((p) => (
              <TableRow key={`${p.year}-${p.month}`}>
                <TableCell>{label(p)}</TableCell>
                <TableCell align="right">{formatScaled(p.revenue)}</TableCell>
                <TableCell align="right">{formatScaled(p.refunds)}</TableCell>
                <TableCell align="right">{formatScaled(p.netRevenue)}</TableCell>
                <TableCell align="right">{formatNumber(p.newCustomers)}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      ) : (
        <Box sx={{ position: 'relative' }} dir="ltr">
          <Box
            component="svg"
            viewBox={`0 0 ${W} ${H}`}
            role="img"
            aria-label={t('درآمد خالص شش ماه اخیر ({{unit}})', { unit: moneyUnit() })}
            sx={{ width: '100%', height: 'auto', display: 'block' }}
          >
            {ticks.map((v) => (
              <Box
                key={v}
                component="line"
                x1={PAD.left}
                x2={W - PAD.right}
                y1={y(v)}
                y2={y(v)}
                sx={{ stroke: (theme) => (theme.vars || theme).palette.divider, strokeWidth: 1 }}
              />
            ))}
            {/* فهرست میله‌ها چپ‌به‌راست زمانی است (قدیمی‌ترین چپ) حتی در صفحه‌ی راست‌چین */}
            {points.map((p, i) => {
              const x = PAD.left + i * (barW + GAP);
              const top = y(p.netRevenue);
              const h = Math.max(0, PAD.top + innerH - top);
              const last = i === points.length - 1;
              return (
                <g key={`${p.year}-${p.month}`}>
                  <Box
                    component="rect"
                    x={x - GAP / 2}
                    y={PAD.top}
                    width={barW + GAP}
                    height={innerH}
                    fill="transparent"
                    tabIndex={0}
                    aria-label={`${label(p)}: ${formatScaled(p.netRevenue)} ${moneyUnit()}`}
                    onMouseEnter={() => setHover(i)}
                    onMouseLeave={() => setHover(null)}
                    onFocus={() => setHover(i)}
                    onBlur={() => setHover(null)}
                    sx={{ outline: 'none', cursor: 'default' }}
                  />
                  {h > 0 && (
                    <Box
                      component="path"
                      d={barPath(x, top, barW, h)}
                      sx={{
                        fill: (theme) => (theme.vars || theme).palette.primary.main,
                        opacity: hover === null || hover === i ? 1 : 0.55,
                        pointerEvents: 'none',
                      }}
                    />
                  )}
                  {last && p.netRevenue > 0 && (
                    <Box
                      component="text"
                      x={x + barW / 2}
                      y={top - 6}
                      textAnchor="middle"
                      sx={{ fontSize: 11, fontWeight: 700, fill: (theme) => (theme.vars || theme).palette.text.primary }}
                    >
                      {formatScaled(p.netRevenue)}
                    </Box>
                  )}
                  <Box
                    component="text"
                    x={x + barW / 2}
                    y={H - 10}
                    textAnchor="middle"
                    sx={{ fontSize: 11, fill: (theme) => (theme.vars || theme).palette.text.secondary }}
                  >
                    {t(p.name)}
                  </Box>
                </g>
              );
            })}
          </Box>

          {hover !== null && points[hover] && (
            <Paper
              elevation={3}
              sx={{
                position: 'absolute',
                top: 0,
                left: `${((PAD.left + hover * (barW + GAP) + barW / 2) / W) * 100}%`,
                transform: 'translateX(-50%)',
                px: 1.25,
                py: 0.75,
                pointerEvents: 'none',
                whiteSpace: 'nowrap',
              }}
            >
              <Typography variant="caption" fontWeight={700} display="block">{label(points[hover])}</Typography>
              <Typography variant="caption" display="block">
                {t('درآمد خالص')}: {formatScaled(points[hover].netRevenue)} {moneyUnit()}
              </Typography>
              <Typography variant="caption" color="text.secondary" display="block">
                {t('مشتری جدید')}: {formatNumber(points[hover].newCustomers)}
              </Typography>
            </Paper>
          )}
        </Box>
      )}
    </Paper>
  );
};

export default memo(OwnerRevenueChart);
