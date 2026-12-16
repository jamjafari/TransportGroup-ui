import { memo } from 'react';
import { useTranslation } from 'react-i18next';

import { Box, Paper, Stack, Typography } from '@mui/material';
import TimerOutlinedIcon from '@mui/icons-material/TimerOutlined';
import SpeedIcon from '@mui/icons-material/Speed';
import FlagOutlinedIcon from '@mui/icons-material/FlagOutlined';

import { formatNumber } from '@/utils';

import { durationText } from '../utils/missionPace';

const time = (value, lang) =>
  value
    ? new Date(value).toLocaleTimeString(lang?.startsWith('en') ? 'en-GB' : 'fa-IR', { hour: '2-digit', minute: '2-digit' })
    : '—';


const Item = ({ icon, label, value, hint, large }) => (
  <Stack spacing={0.25} alignItems="center" sx={{ flex: 1, minWidth: 0, textAlign: 'center' }}>
    <Stack direction="row" spacing={0.5} alignItems="center" sx={{ color: 'text.secondary' }}>
      {icon}
      <Typography variant="caption" noWrap>
        {label}
      </Typography>
    </Stack>
    <Typography variant={large ? 'h6' : 'subtitle2'} fontWeight={800} noWrap sx={{ lineHeight: 1.2 }}>
      {value}
    </Typography>
    {hint && (
      <Typography variant="caption" color="text.secondary" noWrap>
        {hint}
      </Typography>
    )}
  </Stack>
);

// ✅ نسخه‌ی «نقشه‌ی کامل»: فقط سه عدد در یک ردیف شفاف — میانگین سرعت وسط و درشت، سپری‌شده و باقی‌مانده دو طرف.
// پس‌زمینه نیمه‌شفاف (نقشه زیرش دیده می‌شود) و سایه‌ی متن برای خوانایی روی هر رنگ نقشه.
const MinimalValue = ({ label, value, unit, strong }) => (
  <Box sx={{ flex: strong ? 1.3 : 1, minWidth: 0, textAlign: 'center' }}>
    <Typography variant={strong ? 'h6' : 'subtitle2'} fontWeight={800} noWrap sx={{ lineHeight: 1.15 }}>
      {value}
      {unit && (
        <Typography component="span" variant="caption" fontWeight={700} sx={{ ms: 0.5, fontSize: 11 }}>
          {unit}
        </Typography>
      )}
    </Typography>
    <Typography variant="caption" noWrap component="div" sx={{ fontSize: 10.5, opacity: 0.85 }}>
      {label}
    </Typography>
  </Box>
);

// کوتاه برای عرض گوشی: «۴۵ دقیقه» / «۱ س ۳۳ د»
const shortDuration = (minutes, t) => {
  if (minutes == null) return '—';
  if (minutes < 60) return t('{{m}} دقیقه', { m: formatNumber(minutes) });
  return t('{{h}} س {{m}} د', { h: formatNumber(Math.floor(minutes / 60)), m: formatNumber(minutes % 60) });
};

const MinimalOverlay = ({ pace, target, t, dir }) => {
  const waiting = !pace.ready;
  return (
    <Box
      dir={dir}
      aria-live="polite"
      sx={(theme) => ({
        display: 'flex',
        alignItems: 'center',
        gap: 1,
        px: 1.25,
        py: 0.5,
        borderRadius: 2,
        color: 'text.primary',
        bgcolor: 'rgba(255, 255, 255, 0.35)',
        backdropFilter: 'blur(2px)',
        textShadow: '0 0 3px rgba(255, 255, 255, 0.95)',
        ...theme.applyStyles('dark', {
          bgcolor: 'rgba(18, 18, 18, 0.35)',
          textShadow: '0 0 3px rgba(0, 0, 0, 0.95)',
        }),
      })}
    >
      <MinimalValue
        label={t('سپری‌شده')}
        value={pace.reason === 'notStarted' ? '—' : shortDuration(pace.elapsedMinutes, t)}
      />
      <MinimalValue
        strong
        label={t('میانگین سرعت')}
        value={waiting ? '…' : formatNumber(Math.round(pace.averageKmh))}
        unit={waiting ? null : t('ک‌م/س')}
      />
      <MinimalValue
        label={target === 'origin' ? t('تا مبدأ') : t('تا مقصد')}
        value={waiting || pace.remainingMinutes == null ? '…' : shortDuration(pace.remainingMinutes, t)}
      />
    </Box>
  );
};

/**
 * ✅ روی نقشه‌ی اپ راننده: زمان سپری‌شده، میانگین سرعت و زمان باقی‌مانده تا مقصد (بر اساس میانگین سرعت).
 * size="large" برای مانیتور خودرو. pace از useMissionPace (هر ۵ دقیقه).
 */
const MissionPaceOverlay = ({ pace, target = 'destination', large = false, note = null, variant = 'card' }) => {
  const { t, i18n } = useTranslation();
  if (!pace) return null;
  if (variant === 'minimal') return <MinimalOverlay pace={pace} target={target} t={t} dir={i18n.dir?.() ?? 'rtl'} />;

  const iconSx = { fontSize: large ? 20 : 16 };
  const waiting = !pace.ready;
  const remainingLabel = target === 'origin' ? t('تا مبدأ') : t('تا مقصد');

  return (
    <Paper
      elevation={4}
      dir={i18n.dir?.() ?? 'rtl'}
      sx={{ px: 1.25, py: large ? 1.25 : 0.75, borderRadius: 2, opacity: 0.96 }}
      aria-live="polite"
    >
      {pace.reason === 'notStarted' ? (
        <Typography variant="caption" component="div" textAlign="center">
          {t('محاسبه‌ی میانگین سرعت پس از شروع حرکت آغاز می‌شود.')}
        </Typography>
      ) : (
        <>
          <Stack direction="row" spacing={1} divider={<Box sx={{ width: '1px', bgcolor: 'divider', alignSelf: 'stretch' }} />}>
            <Item
              large={large}
              icon={<TimerOutlinedIcon sx={iconSx} />}
              label={t('سپری‌شده')}
              value={durationText(pace.elapsedMinutes, t)}
            />
            <Item
              large={large}
              icon={<SpeedIcon sx={iconSx} />}
              label={t('میانگین سرعت')}
              value={waiting ? '…' : t('{{v}} کیلومتر بر ساعت', { v: formatNumber(Math.round(pace.averageKmh)) })}
              hint={pace.traveledKm != null ? t('{{km}} کیلومتر طی شده', { km: formatNumber(pace.traveledKm, { maximumFractionDigits: 1 }) }) : null}
            />
            <Item
              large={large}
              icon={<FlagOutlinedIcon sx={iconSx} />}
              label={remainingLabel}
              value={waiting || pace.remainingMinutes == null ? '…' : durationText(pace.remainingMinutes, t)}
              hint={pace.arrivalAt ? t('رسیدن حدود {{time}}', { time: time(pace.arrivalAt, i18n.language) }) : null}
            />
          </Stack>
          <Typography variant="caption" color="text.secondary" component="div" textAlign="center" sx={{ mt: 0.5, fontSize: large ? 12 : 10.5 }}>
            {note
              ? note
              : waiting
              ? t('میانگین سرعت پس از ۵ دقیقه و ۱ کیلومتر حرکت محاسبه می‌شود.')
              : pace.remainingMinutes == null
                ? t('خودرو تقریباً ایستاده است؛ زمان باقی‌مانده با حرکت دوباره محاسبه می‌شود.')
                : t('بر اساس میانگین سرعت · به‌روزرسانی هر ۵ دقیقه · آخرین: {{time}}', { time: time(pace.computedAt, i18n.language) })}
          </Typography>
        </>
      )}
    </Paper>
  );
};

export default memo(MissionPaceOverlay);
