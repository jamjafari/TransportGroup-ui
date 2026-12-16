import { memo } from 'react';
import { useTranslation } from 'react-i18next';

import { Alert, Box, Chip, CircularProgress, Grid, Paper, Stack, Typography } from '@mui/material';

import { AppJalaliDatePicker } from '@/components';

import { PERIOD_PRESETS } from '../utils/analytics';

// ✅ قاب مشترک صفحه‌های تحلیل: عنوان، انتخاب بازه، وضعیت بارگذاری/خطا
const AnalyticsPageShell = ({ title, subtitle, period, loading, error, actions, children, hidePeriod = false, header = null }) => {
  const { t } = useTranslation();
  const disabled = error?.reason === 'AI_ANALYTICS_DISABLED';

  return (
    <Paper elevation={0} sx={{ p: { xs: 2, md: 3 }, borderRadius: 2, border: '1px solid', borderColor: 'divider' }}>
      <Stack spacing={2.5}>
        <Stack direction={{ xs: 'column', md: 'row' }} spacing={2} justifyContent="space-between" alignItems={{ md: 'center' }}>
          <Stack spacing={0.5}>
            <Typography variant="pageTitle">{t(title)}</Typography>
            {subtitle && (
              <Typography variant="pageSubtitle" color="text.secondary">
                {t(subtitle)}
              </Typography>
            )}
          </Stack>
          {actions}
        </Stack>

        {!hidePeriod && period && (
          <Grid container spacing={2} alignItems="center">
            <Grid size={{ xs: 12, md: 6 }}>
              <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                {PERIOD_PRESETS.map((p) => (
                  <Chip
                    key={p.id}
                    label={t(p.label)}
                    color={period.preset === p.id ? 'primary' : 'default'}
                    variant={period.preset === p.id ? 'filled' : 'outlined'}
                    onClick={() => period.choosePreset(p.id)}
                  />
                ))}
              </Stack>
            </Grid>
            <Grid size={{ xs: 6, md: 3 }}>
              <AppJalaliDatePicker size="small" label="از تاریخ" value={period.range.from} onChange={period.setFrom} />
            </Grid>
            <Grid size={{ xs: 6, md: 3 }}>
              <AppJalaliDatePicker size="small" label="تا تاریخ" value={period.range.to} onChange={period.setTo} />
            </Grid>
          </Grid>
        )}

        {header}

        {error && (
          <Alert severity={disabled ? 'info' : 'error'}>
            {disabled ? t('تحلیل هوشمند برای سازمان شما فعال نیست.') : error.message}
          </Alert>
        )}

        {loading && (
          <Box display="flex" justifyContent="center" py={6}>
            <CircularProgress />
          </Box>
        )}

        {!loading && !error && children}
      </Stack>
    </Paper>
  );
};

export default memo(AnalyticsPageShell);
