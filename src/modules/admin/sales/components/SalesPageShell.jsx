import { useTranslation } from 'react-i18next';

import { Alert, CircularProgress, Paper, Stack, Typography } from '@mui/material';

// ✅ قاب مشترک صفحه‌های بخش فروش: عنوان، زیرعنوان، دکمه‌ها، بارگذاری و خطا
const SalesPageShell = ({ title, titleText, subtitle, actions, loading, error, children }) => {
  const { t } = useTranslation();

  return (
    <Paper elevation={0} sx={{ p: { xs: 2, md: 3 }, borderRadius: 2, border: '1px solid', borderColor: 'divider' }}>
      <Stack spacing={2.5}>
        <Stack direction={{ xs: 'column', md: 'row' }} spacing={2} justifyContent="space-between" alignItems={{ md: 'center' }}>
          <Stack spacing={0.5}>
            <Typography variant="pageTitle">{titleText ?? t(title)}</Typography>
            {subtitle && (
              <Typography variant="pageSubtitle" color="text.secondary">
                {t(subtitle)}
              </Typography>
            )}
          </Stack>
          {actions && (
            <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
              {actions}
            </Stack>
          )}
        </Stack>
        {loading && <CircularProgress size={28} />}
        {error && <Alert severity="error">{error.message}</Alert>}
        {children}
      </Stack>
    </Paper>
  );
};

export default SalesPageShell;
